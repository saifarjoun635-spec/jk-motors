import { useEffect, useMemo, useState } from "react";
import { Download, Search, Phone, MessageCircle, Mail, Trash2, Loader2, Save, ChevronRight } from "lucide-react";
import { api } from "@/lib/api";
import { Card, PageTitle, Badge, Btn, Drawer, Empty, LEAD_STATUS, LEAD_SOURCES, fmtDateTime, todayStr, waLink, downloadCsv, inputCls } from "./shared";

function Detail({ lead, onClose, onChanged, onDeleted }) {
  const [notes, setNotes] = useState(lead.admin_notes || "");
  const [busy, setBusy] = useState("");
  const [err, setErr] = useState("");

  const patch = async (body, key) => {
    setBusy(key);
    setErr("");
    try {
      const r = await api("admin/leads", { method: "PATCH", body: { id: lead.id, ...body } });
      onChanged(r.item);
    } catch (e) {
      setErr(e.message);
    } finally {
      setBusy("");
    }
  };

  const remove = async () => {
    if (!window.confirm(`Supprimer définitivement la demande de ${lead.name} ?`)) return;
    setBusy("delete");
    try {
      await api(`admin/leads?id=${lead.id}`, { method: "DELETE" });
      onDeleted(lead.id);
    } catch (e) {
      setErr(e.message);
      setBusy("");
    }
  };

  const reply = `Bonjour ${lead.name}, merci pour votre demande à JK Motors${lead.vehicle ? ` concernant : ${lead.vehicle}` : ""}. `;

  return (
    <Drawer
      open
      onClose={onClose}
      title={
        <div>
          <p className="overline mb-2">{LEAD_SOURCES[lead.source] || lead.source} · {fmtDateTime(lead.created_at)}</p>
          <p className="font-serif text-3xl leading-tight">{lead.name}</p>
          <div className="mt-2"><Badge status={lead.status} map={LEAD_STATUS} /></div>
        </div>
      }
    >
      <dl className="grid grid-cols-2 gap-px bg-white/5 border border-white/5 text-sm">
        {[
          ["Courriel", lead.email || "—"],
          ["Téléphone", lead.phone || "—"],
          ["Véhicule recherché", lead.vehicle || "—"],
          ["Budget", lead.budget || "—"],
        ].map(([k, v]) => (
          <div key={k} className="bg-surface-900 p-3">
            <dt className="text-[10px] tracking-[0.2em] uppercase text-neutral-500">{k}</dt>
            <dd className="mt-1 break-words">{v}</dd>
          </div>
        ))}
      </dl>
      {lead.message && <p className="mt-4 text-sm text-neutral-300 bg-surface-800 border border-white/5 p-4 whitespace-pre-wrap">{lead.message}</p>}

      <div className="flex flex-wrap gap-2 mt-5">
        {lead.phone && <a href={`tel:${lead.phone}`} className="inline-flex items-center gap-2 px-3 py-2 text-sm border border-white/15 hover:border-brand-gold hover:text-brand-gold"><Phone className="w-4 h-4" /> Appeler</a>}
        {lead.phone && <a href={waLink(lead.phone, reply)} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 px-3 py-2 text-sm border border-[#25D366]/40 text-[#25D366] hover:bg-[#25D366] hover:text-black"><MessageCircle className="w-4 h-4" /> WhatsApp</a>}
        {lead.email && (
          <a
            href={`mailto:${lead.email}?subject=${encodeURIComponent("Votre demande — JK Motors")}&body=${encodeURIComponent(reply)}`}
            onClick={() => lead.status === "nouveau" && patch({ status: "en_cours" }, "auto")}
            className="inline-flex items-center gap-2 px-3 py-2 text-sm border border-white/15 hover:border-brand-gold hover:text-brand-gold"
          >
            <Mail className="w-4 h-4" /> Répondre par courriel
          </a>
        )}
      </div>

      <p className="text-[10px] tracking-[0.25em] uppercase text-neutral-500 mt-8 mb-3">Suivi</p>
      <div className="grid grid-cols-4 gap-2">
        {Object.entries(LEAD_STATUS).map(([id, s]) => (
          <button
            key={id}
            disabled={busy !== "" || lead.status === id}
            onClick={() => patch({ status: id }, id)}
            data-testid={`lead-status-${id}`}
            className={`px-2 py-2 text-sm border transition-colors ${lead.status === id ? s.cls : "border-white/10 text-neutral-300 hover:border-white/30"}`}
          >
            {busy === id ? <Loader2 className="w-4 h-4 animate-spin mx-auto" /> : s.label}
          </button>
        ))}
      </div>

      <p className="text-[10px] tracking-[0.25em] uppercase text-neutral-500 mt-8 mb-3">Notes internes</p>
      <textarea rows={5} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Prix proposé, relance prévue, véhicule trouvé…" className={`${inputCls} resize-none`} />
      <div className="flex items-center justify-between mt-3">
        <Btn variant="gold" disabled={busy !== "" || notes === (lead.admin_notes || "")} onClick={() => patch({ admin_notes: notes }, "notes")}>
          {busy === "notes" ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />} Enregistrer
        </Btn>
        <Btn variant="danger" disabled={busy !== ""} onClick={remove}><Trash2 className="w-4 h-4" /> Supprimer</Btn>
      </div>
      {err && <p className="text-sm text-red-400 mt-4">{err}</p>}
    </Drawer>
  );
}

export default function Leads({ onUnauthorized }) {
  const [all, setAll] = useState(null);
  const [status, setStatus] = useState("");
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api("admin/leads")
      .then((r) => setAll(r.items))
      .catch((e) => (e.status === 401 ? onUnauthorized() : setError(e.message)));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const counts = useMemo(() => {
    const c = { "": all?.length || 0 };
    (all || []).forEach((l) => (c[l.status] = (c[l.status] || 0) + 1));
    return c;
  }, [all]);

  const items = useMemo(() => {
    const s = q.trim().toLowerCase();
    return (all || []).filter(
      (l) =>
        (!status || l.status === status) &&
        (!s || [l.name, l.email, l.phone, l.vehicle, l.message].some((v) => (v || "").toLowerCase().includes(s)))
    );
  }, [all, status, q]);

  const changed = (l) => {
    setAll((list) => list.map((x) => (x.id === l.id ? l : x)));
    setOpen(l);
  };
  const deleted = (id) => {
    setAll((list) => list.filter((x) => x.id !== id));
    setOpen(null);
  };

  const exportCsv = () =>
    downloadCsv(`demandes-jk-motors-${todayStr()}.csv`, items, [
      { label: "Reçue le", value: (r) => fmtDateTime(r.created_at) },
      { label: "Statut", value: (r) => LEAD_STATUS[r.status]?.label || r.status },
      { label: "Source", value: (r) => LEAD_SOURCES[r.source] || r.source },
      { label: "Nom", value: "name" },
      { label: "Courriel", value: "email" },
      { label: "Téléphone", value: "phone" },
      { label: "Véhicule", value: "vehicle" },
      { label: "Budget", value: "budget" },
      { label: "Message", value: "message" },
      { label: "Notes", value: "admin_notes" },
    ]);

  const tab = (on) => `px-4 py-2.5 text-sm border-b-2 transition-colors whitespace-nowrap ${on ? "border-brand-gold text-brand-gold" : "border-transparent text-neutral-400 hover:text-white"}`;

  return (
    <div data-testid="admin-leads">
      <PageTitle eyebrow="Devis · contact · véhicules" title="Demandes">
        <Btn onClick={exportCsv} disabled={!items.length}><Download className="w-4 h-4" /> Export CSV</Btn>
      </PageTitle>

      <div className="flex overflow-x-auto border-b border-white/5 mb-4">
        <button className={tab(status === "")} onClick={() => setStatus("")}>Toutes <span className="text-neutral-500">({counts[""]})</span></button>
        {Object.entries(LEAD_STATUS).map(([id, s]) => (
          <button key={id} className={tab(status === id)} onClick={() => setStatus(id)}>
            {s.label} <span className="text-neutral-500">({counts[id] || 0})</span>
          </button>
        ))}
      </div>
      <div className="relative mb-5">
        <Search className="w-4 h-4 text-neutral-500 absolute left-3 top-1/2 -translate-y-1/2" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Rechercher un nom, un véhicule, un message…" className={`${inputCls} pl-9`} />
      </div>

      {error && <p className="text-red-400 text-sm mb-4">{error}</p>}
      {all === null ? (
        <Loader2 className="w-6 h-6 text-brand-gold animate-spin" />
      ) : items.length === 0 ? (
        <Card><Empty>Aucune demande.</Empty></Card>
      ) : (
        <Card>
          <ul className="divide-y divide-white/5">
            {items.map((l) => (
              <li key={l.id}>
                <button onClick={() => setOpen(l)} className="w-full text-left px-5 py-4 hover:bg-white/[0.02] transition-colors flex items-center gap-4" data-testid="lead-row">
                  <span className={`w-2 h-2 rounded-full shrink-0 ${LEAD_STATUS[l.status]?.dot}`} />
                  <span className="flex-1 min-w-0">
                    <span className="flex items-center gap-3">
                      <span className={`truncate ${l.status === "nouveau" ? "font-semibold" : ""}`}>{l.name}</span>
                      {l.vehicle && <span className="text-sm text-brand-gold truncate hidden sm:inline">{l.vehicle}</span>}
                    </span>
                    <span className="block text-sm text-neutral-500 truncate mt-0.5">{l.message || l.email || l.phone}</span>
                  </span>
                  <span className="hidden md:block text-xs text-neutral-500 shrink-0">{LEAD_SOURCES[l.source] || l.source}</span>
                  <span className="text-xs text-neutral-500 shrink-0 w-28 text-right">{fmtDateTime(l.created_at)}</span>
                  <Badge status={l.status} map={LEAD_STATUS} />
                  <ChevronRight className="w-4 h-4 text-neutral-600 shrink-0" />
                </button>
              </li>
            ))}
          </ul>
          <p className="px-5 py-3 text-xs text-neutral-500 border-t border-white/5">{items.length} demande(s)</p>
        </Card>
      )}

      {open && <Detail key={open.id + open.status} lead={open} onClose={() => setOpen(null)} onChanged={changed} onDeleted={deleted} />}
    </div>
  );
}
