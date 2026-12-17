import { useEffect, useMemo, useState } from "react";
import { List, CalendarRange, ChevronLeft, ChevronRight, Download, Search, Phone, MessageCircle, Mail, Trash2, Loader2, MapPin, Save } from "lucide-react";
import { api } from "@/lib/api";
import {
  Card, PageTitle, Badge, Btn, Drawer, Empty, APPT_STATUS, SERVICE_LABELS, fmtDate, fmtDateTime, todayStr, addDays, mondayOf, waLink, downloadCsv, inputCls,
} from "./shared";

const PERIODS = [
  { id: "upcoming", label: "À venir" },
  { id: "today", label: "Aujourd'hui" },
  { id: "week", label: "Cette semaine" },
  { id: "past", label: "Passés" },
  { id: "all", label: "Tous" },
];

function periodRange(id) {
  const t = todayStr();
  if (id === "upcoming") return { from: t, order: "asc" };
  if (id === "today") return { from: t, to: t, order: "asc" };
  if (id === "week") { const m = mondayOf(t); return { from: m, to: addDays(m, 6), order: "asc" }; }
  if (id === "past") return { to: addDays(t, -1), order: "desc" };
  return { order: "desc" };
}

function Detail({ appt, onClose, onChanged, onDeleted }) {
  const [notes, setNotes] = useState(appt.admin_notes || "");
  const [date, setDate] = useState(appt.date);
  const [time, setTime] = useState(appt.time);
  const [busy, setBusy] = useState("");
  const [err, setErr] = useState("");

  const patch = async (body, key) => {
    setBusy(key);
    setErr("");
    try {
      const r = await api("admin/appointments", { method: "PATCH", body: { id: appt.id, ...body } });
      onChanged({ ...appt, ...r.item });
    } catch (e) {
      setErr(e.message);
    } finally {
      setBusy("");
    }
  };

  const remove = async () => {
    if (!window.confirm(`Supprimer définitivement le rendez-vous ${appt.reference} ?`)) return;
    setBusy("delete");
    try {
      await api(`admin/appointments?id=${appt.id}`, { method: "DELETE" });
      onDeleted(appt.id);
    } catch (e) {
      setErr(e.message);
      setBusy("");
    }
  };

  const service = SERVICE_LABELS[appt.service] || appt.service;
  const msg = `Bonjour ${appt.name}, ici JK Motors. Votre rendez-vous (${service}) du ${fmtDate(appt.date, { weekday: "long", day: "numeric", month: "long" })} à ${appt.time} est confirmé. À bientôt !`;

  return (
    <Drawer
      open
      onClose={onClose}
      title={
        <div>
          <p className="overline mb-2">{appt.reference}</p>
          <p className="font-serif text-3xl leading-tight">{appt.name}</p>
          <div className="mt-2"><Badge status={appt.status} map={APPT_STATUS} /></div>
        </div>
      }
    >
      <dl className="grid grid-cols-2 gap-px bg-white/5 border border-white/5 text-sm">
        {[
          ["Service", service],
          ["Lieu", appt.location === "domicile" ? "À domicile" : "Au garage"],
          ["Date", fmtDate(appt.date, { weekday: "long", day: "numeric", month: "long" })],
          ["Heure", appt.time],
          ["Téléphone", appt.phone],
          ["Courriel", appt.email || "—"],
          ["Véhicule", appt.vehicle || "—"],
          ["Reçu le", fmtDateTime(appt.created_at)],
        ].map(([k, v]) => (
          <div key={k} className="bg-surface-900 p-3">
            <dt className="text-[10px] tracking-[0.2em] uppercase text-neutral-500">{k}</dt>
            <dd className="mt-1 break-words">{v}</dd>
          </div>
        ))}
      </dl>
      {appt.address && (
        <a href={`https://maps.google.com/?q=${encodeURIComponent(appt.address)}`} target="_blank" rel="noreferrer" className="mt-3 flex items-start gap-2 text-sm text-brand-gold hover:underline">
          <MapPin className="w-4 h-4 mt-0.5 shrink-0" /> {appt.address}
        </a>
      )}
      {appt.message && <p className="mt-4 text-sm text-neutral-300 bg-surface-800 border border-white/5 p-4 whitespace-pre-wrap">{appt.message}</p>}

      <div className="flex flex-wrap gap-2 mt-5">
        <a href={`tel:${appt.phone}`} className="inline-flex items-center gap-2 px-3 py-2 text-sm border border-white/15 hover:border-brand-gold hover:text-brand-gold"><Phone className="w-4 h-4" /> Appeler</a>
        <a href={waLink(appt.phone, msg)} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 px-3 py-2 text-sm border border-[#25D366]/40 text-[#25D366] hover:bg-[#25D366] hover:text-black"><MessageCircle className="w-4 h-4" /> WhatsApp</a>
        {appt.email && (
          <a href={`mailto:${appt.email}?subject=${encodeURIComponent(`Votre rendez-vous JK Motors (${appt.reference})`)}&body=${encodeURIComponent(msg)}`} className="inline-flex items-center gap-2 px-3 py-2 text-sm border border-white/15 hover:border-brand-gold hover:text-brand-gold"><Mail className="w-4 h-4" /> Courriel</a>
        )}
      </div>

      <p className="text-[10px] tracking-[0.25em] uppercase text-neutral-500 mt-8 mb-3">Changer le statut</p>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
        {Object.entries(APPT_STATUS).map(([id, s]) => (
          <button
            key={id}
            disabled={busy !== "" || appt.status === id}
            onClick={() => patch({ status: id }, id)}
            data-testid={`appt-status-${id}`}
            className={`px-3 py-2 text-sm border transition-colors ${appt.status === id ? s.cls : "border-white/10 text-neutral-300 hover:border-white/30"}`}
          >
            {busy === id ? <Loader2 className="w-4 h-4 animate-spin mx-auto" /> : s.label}
          </button>
        ))}
      </div>

      <p className="text-[10px] tracking-[0.25em] uppercase text-neutral-500 mt-8 mb-3">Déplacer</p>
      <div className="flex gap-2">
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className={inputCls} />
        <input type="time" step={1800} value={time} onChange={(e) => setTime(e.target.value)} className={`${inputCls} w-32`} />
        <Btn disabled={busy !== "" || (date === appt.date && time === appt.time)} onClick={() => patch({ date, time }, "move")}>OK</Btn>
      </div>

      <p className="text-[10px] tracking-[0.25em] uppercase text-neutral-500 mt-8 mb-3">Notes internes</p>
      <textarea rows={4} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Pièces à commander, prix annoncé, kilométrage…" className={`${inputCls} resize-none`} data-testid="appt-notes" />
      <div className="flex items-center justify-between mt-3">
        <Btn variant="gold" disabled={busy !== "" || notes === (appt.admin_notes || "")} onClick={() => patch({ admin_notes: notes }, "notes")} data-testid="appt-save-notes">
          {busy === "notes" ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />} Enregistrer
        </Btn>
        <Btn variant="danger" disabled={busy !== ""} onClick={remove}><Trash2 className="w-4 h-4" /> Supprimer</Btn>
      </div>
      {err && <p className="text-sm text-red-400 mt-4">{err}</p>}
    </Drawer>
  );
}

function WeekView({ items, weekStart, onOpen }) {
  const days = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));
  const today = todayStr();
  const hours = useMemo(() => {
    const hs = new Set(["09:00", "10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00", "17:00", "18:00"]);
    items.forEach((a) => hs.add(a.time.slice(0, 2) + ":00"));
    return [...hs].sort();
  }, [items]);
  const byKey = useMemo(() => {
    const m = {};
    items.forEach((a) => {
      const k = `${a.date} ${a.time.slice(0, 2)}:00`;
      (m[k] = m[k] || []).push(a);
    });
    return m;
  }, [items]);

  return (
    <Card className="overflow-x-auto">
      <div className="min-w-[860px]">
        <div className="grid" style={{ gridTemplateColumns: "64px repeat(7, 1fr)" }}>
          <div />
          {days.map((d) => (
            <div key={d} className={`px-2 py-3 text-center border-l border-white/5 ${d === today ? "bg-brand-gold/10" : ""}`}>
              <p className="text-[10px] tracking-[0.2em] uppercase text-neutral-500">{fmtDate(d, { weekday: "short" })}</p>
              <p className={`font-serif text-2xl ${d === today ? "text-brand-gold" : ""}`}>{Number(d.slice(8))}</p>
            </div>
          ))}
          {hours.map((h) => (
            <div key={h} className="contents">
              <div className="text-xs text-neutral-500 px-2 py-2 border-t border-white/5 text-right">{h}</div>
              {days.map((d) => (
                <div key={d + h} className={`border-t border-l border-white/5 p-1 min-h-[52px] space-y-1 ${d === today ? "bg-brand-gold/[0.04]" : ""}`}>
                  {(byKey[`${d} ${h}`] || []).map((a) => (
                    <button
                      key={a.id}
                      onClick={() => onOpen(a)}
                      className={`w-full text-left px-2 py-1 text-[11px] leading-tight border ${APPT_STATUS[a.status]?.cls || ""} hover:brightness-125`}
                    >
                      <span className="block truncate font-semibold">{a.name}</span>
                      <span className="block truncate opacity-80">{a.location === "domicile" ? "🏠 " : ""}{SERVICE_LABELS[a.service] || a.service}</span>
                    </button>
                  ))}
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </Card>
  );
}

export default function Appointments({ onUnauthorized }) {
  const [view, setView] = useState("list");
  const [period, setPeriod] = useState("upcoming");
  const [status, setStatus] = useState("");
  const [location, setLocation] = useState("");
  const [q, setQ] = useState("");
  const [weekStart, setWeekStart] = useState(mondayOf(todayStr()));
  const [items, setItems] = useState(null);
  const [open, setOpen] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const params = new URLSearchParams();
    if (view === "week") {
      params.set("from", weekStart);
      params.set("to", addDays(weekStart, 6));
    } else {
      const r = periodRange(period);
      if (r.from) params.set("from", r.from);
      if (r.to) params.set("to", r.to);
      params.set("order", r.order);
      if (status) params.set("status", status);
      if (location) params.set("location", location);
      if (q.trim()) params.set("q", q.trim());
    }
    setItems(null);
    const id = setTimeout(() => {
      api(`admin/appointments?${params}`)
        .then((r) => { setItems(r.items); setError(""); })
        .catch((e) => (e.status === 401 ? onUnauthorized() : setError(e.message)));
    }, q ? 250 : 0);
    return () => clearTimeout(id);
  }, [view, period, status, location, q, weekStart]); // eslint-disable-line react-hooks/exhaustive-deps

  const changed = (a) => {
    setItems((list) => list.map((x) => (x.id === a.id ? a : x)));
    setOpen(a);
  };
  const deleted = (id) => {
    setItems((list) => list.filter((x) => x.id !== id));
    setOpen(null);
  };

  const exportCsv = () =>
    downloadCsv(`rendez-vous-jk-motors-${todayStr()}.csv`, items || [], [
      { label: "Référence", value: "reference" },
      { label: "Date", value: "date" },
      { label: "Heure", value: "time" },
      { label: "Statut", value: (r) => APPT_STATUS[r.status]?.label || r.status },
      { label: "Service", value: (r) => SERVICE_LABELS[r.service] || r.service },
      { label: "Lieu", value: (r) => (r.location === "domicile" ? "Domicile" : "Garage") },
      { label: "Adresse", value: "address" },
      { label: "Nom", value: "name" },
      { label: "Téléphone", value: "phone" },
      { label: "Courriel", value: "email" },
      { label: "Véhicule", value: "vehicle" },
      { label: "Message", value: "message" },
      { label: "Notes", value: "admin_notes" },
    ]);

  const chip = (on) => `px-3 py-2 text-xs tracking-wide border transition-colors ${on ? "border-brand-gold text-brand-gold bg-brand-gold/10" : "border-white/10 text-neutral-400 hover:text-white"}`;

  return (
    <div data-testid="admin-appointments">
      <PageTitle eyebrow="Mécanique" title="Rendez-vous">
        <div className="flex border border-white/10">
          <button onClick={() => setView("list")} className={`px-3 py-2 text-sm flex items-center gap-2 ${view === "list" ? "bg-brand-gold text-black" : "text-neutral-400"}`}><List className="w-4 h-4" /> Liste</button>
          <button onClick={() => setView("week")} className={`px-3 py-2 text-sm flex items-center gap-2 ${view === "week" ? "bg-brand-gold text-black" : "text-neutral-400"}`} data-testid="appt-view-week"><CalendarRange className="w-4 h-4" /> Semaine</button>
        </div>
        <Btn onClick={exportCsv} disabled={!items?.length}><Download className="w-4 h-4" /> Export CSV</Btn>
      </PageTitle>

      {view === "list" ? (
        <div className="flex flex-col gap-3 mb-5">
          <div className="flex flex-wrap gap-2">
            {PERIODS.map((p) => <button key={p.id} className={chip(period === p.id)} onClick={() => setPeriod(p.id)}>{p.label}</button>)}
          </div>
          <div className="flex flex-col md:flex-row gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-neutral-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Nom, téléphone, véhicule, référence…" className={`${inputCls} pl-9`} />
            </div>
            <select value={status} onChange={(e) => setStatus(e.target.value)} className={`${inputCls} md:w-48`}>
              <option value="">Tous les statuts</option>
              {Object.entries(APPT_STATUS).map(([id, s]) => <option key={id} value={id}>{s.label}</option>)}
            </select>
            <select value={location} onChange={(e) => setLocation(e.target.value)} className={`${inputCls} md:w-44`}>
              <option value="">Garage + domicile</option>
              <option value="garage">Au garage</option>
              <option value="domicile">À domicile</option>
            </select>
          </div>
        </div>
      ) : (
        <div className="flex items-center gap-3 mb-5">
          <Btn onClick={() => setWeekStart(addDays(weekStart, -7))} aria-label="Semaine précédente"><ChevronLeft className="w-4 h-4" /></Btn>
          <Btn onClick={() => setWeekStart(mondayOf(todayStr()))}>Aujourd'hui</Btn>
          <Btn onClick={() => setWeekStart(addDays(weekStart, 7))} aria-label="Semaine suivante"><ChevronRight className="w-4 h-4" /></Btn>
          <p className="font-serif text-xl ml-2">
            {fmtDate(weekStart, { day: "numeric", month: "short" })} – {fmtDate(addDays(weekStart, 6), { day: "numeric", month: "short", year: "numeric" })}
          </p>
        </div>
      )}

      {error && <p className="text-red-400 text-sm mb-4">{error}</p>}
      {items === null ? (
        <Loader2 className="w-6 h-6 text-brand-gold animate-spin" />
      ) : view === "week" ? (
        <WeekView items={items} weekStart={weekStart} onOpen={setOpen} />
      ) : items.length === 0 ? (
        <Card><Empty>Aucun rendez-vous pour ces filtres.</Empty></Card>
      ) : (
        <Card>
          <div className="hidden md:grid grid-cols-12 gap-3 px-5 py-3 text-[10px] tracking-[0.2em] uppercase text-neutral-500 border-b border-white/5">
            <span className="col-span-2">Date</span><span className="col-span-3">Client</span><span className="col-span-3">Service</span><span className="col-span-2">Lieu</span><span className="col-span-2 text-right">Statut</span>
          </div>
          <ul className="divide-y divide-white/5">
            {items.map((a) => (
              <li key={a.id}>
                <button onClick={() => setOpen(a)} className="w-full text-left grid grid-cols-2 md:grid-cols-12 gap-3 px-5 py-4 hover:bg-white/[0.02] transition-colors items-center" data-testid="appt-row">
                  <span className="md:col-span-2">
                    <span className="block text-sm">{fmtDate(a.date)}</span>
                    <span className="font-serif text-xl text-brand-gold">{a.time}</span>
                  </span>
                  <span className="md:col-span-3 min-w-0">
                    <span className="block truncate">{a.name}</span>
                    <span className="block text-xs text-neutral-500 truncate">{a.phone}{a.vehicle ? ` · ${a.vehicle}` : ""}</span>
                  </span>
                  <span className="md:col-span-3 text-sm text-neutral-300 truncate">{SERVICE_LABELS[a.service] || a.service}</span>
                  <span className="md:col-span-2 text-sm text-neutral-400">{a.location === "domicile" ? "🏠 Domicile" : "Garage"}</span>
                  <span className="md:col-span-2 md:text-right"><Badge status={a.status} map={APPT_STATUS} /></span>
                </button>
              </li>
            ))}
          </ul>
          <p className="px-5 py-3 text-xs text-neutral-500 border-t border-white/5">{items.length} rendez-vous</p>
        </Card>
      )}

      {open && <Detail key={open.id + open.status + open.date + open.time} appt={open} onClose={() => setOpen(null)} onChanged={changed} onDeleted={deleted} />}
    </div>
  );
}
