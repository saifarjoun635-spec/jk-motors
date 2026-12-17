import { useEffect, useState } from "react";
import { Loader2, Save, X, Plus, KeyRound, UserPlus } from "lucide-react";
import { api } from "@/lib/api";
import { Card, PageTitle, Btn, inputCls, fmtDate, todayStr } from "./shared";

const DAYS = [
  [1, "Lun"], [2, "Mar"], [3, "Mer"], [4, "Jeu"], [5, "Ven"], [6, "Sam"], [0, "Dim"],
];

const Section = ({ title, sub, children }) => (
  <Card className="p-6 md:p-8">
    <p className="font-serif text-2xl">{title}</p>
    {sub && <p className="text-sm text-neutral-500 mt-1">{sub}</p>}
    <div className="mt-6">{children}</div>
  </Card>
);

const Label = ({ children }) => <p className="text-[10px] tracking-[0.25em] uppercase text-neutral-500 mb-2">{children}</p>;

export default function SettingsPage({ onUnauthorized }) {
  const [s, setS] = useState(null);
  const [admins, setAdmins] = useState([]);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");
  const [blockDate, setBlockDate] = useState("");
  const [pw, setPw] = useState({ current: "", next: "" });
  const [pwMsg, setPwMsg] = useState("");
  const [na, setNa] = useState({ email: "", password: "" });
  const [naMsg, setNaMsg] = useState("");

  const load = () =>
    api("admin/settings")
      .then((r) => { setS(r.settings); setAdmins(r.admins); })
      .catch((e) => (e.status === 401 ? onUnauthorized() : setMsg(e.message)));
  useEffect(() => { load(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  if (!s) return <Loader2 className="w-6 h-6 text-brand-gold animate-spin" />;

  const set = (k, v) => setS((x) => ({ ...x, [k]: v }));
  const save = async () => {
    setSaving(true);
    setMsg("");
    try {
      const r = await api("admin/settings", { method: "PUT", body: s });
      setS(r.settings);
      setMsg("Réglages enregistrés.");
    } catch (e) {
      setMsg(e.message);
    } finally {
      setSaving(false);
    }
  };

  const toggleDay = (d) => set("open_days", s.open_days.includes(d) ? s.open_days.filter((x) => x !== d) : [...s.open_days, d]);
  const addBlocked = () => {
    if (!blockDate || s.blocked_dates.includes(blockDate)) return;
    set("blocked_dates", [...s.blocked_dates, blockDate].sort());
    setBlockDate("");
  };

  const changePw = async (e) => {
    e.preventDefault();
    setPwMsg("");
    try {
      await api("admin/auth", { method: "POST", body: { action: "password", current: pw.current, next: pw.next } });
      setPw({ current: "", next: "" });
      setPwMsg("Mot de passe modifié.");
    } catch (err) {
      setPwMsg(err.message);
    }
  };

  const addAdmin = async (e) => {
    e.preventDefault();
    setNaMsg("");
    try {
      await api("admin/auth", { method: "POST", body: { action: "add_admin", ...na } });
      setNa({ email: "", password: "" });
      setNaMsg("Accès ajouté.");
      load();
    } catch (err) {
      setNaMsg(err.message);
    }
  };

  const hours = Array.from({ length: 19 }, (_, i) => i + 5);
  const upcomingBlocked = s.blocked_dates.filter((d) => d >= todayStr());

  return (
    <div data-testid="admin-settings">
      <PageTitle eyebrow="Configuration" title="Réglages">
        <Btn variant="gold" onClick={save} disabled={saving} data-testid="settings-save">
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />} Enregistrer
        </Btn>
      </PageTitle>
      {msg && <p className={`text-sm mb-4 ${msg.includes("enregistrés") ? "text-emerald-300" : "text-red-400"}`}>{msg}</p>}

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-3">
        <Section title="Horaires de réservation" sub="Les créneaux proposés en ligne aux clients, par tranche d'une heure.">
          <Label>Jours ouverts</Label>
          <div className="flex flex-wrap gap-2 mb-6">
            {DAYS.map(([d, l]) => (
              <button key={d} onClick={() => toggleDay(d)} className={`w-14 py-2 text-sm border ${s.open_days.includes(d) ? "border-brand-gold bg-brand-gold/10 text-brand-gold" : "border-white/10 text-neutral-500"}`}>{l}</button>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Ouverture</Label>
              <select value={s.open_hour} onChange={(e) => set("open_hour", Number(e.target.value))} className={inputCls}>
                {hours.map((h) => <option key={h} value={h}>{h} h</option>)}
              </select>
            </div>
            <div>
              <Label>Fermeture</Label>
              <select value={s.close_hour} onChange={(e) => set("close_hour", Number(e.target.value))} className={inputCls}>
                {hours.map((h) => <option key={h} value={h}>{h} h</option>)}
              </select>
            </div>
            <div>
              <Label>Voitures par créneau</Label>
              <input type="number" min={1} max={10} value={s.slot_capacity} onChange={(e) => set("slot_capacity", Number(e.target.value))} className={inputCls} />
            </div>
            <div>
              <Label>Réservation jusqu'à (jours)</Label>
              <input type="number" min={1} max={180} value={s.booking_window_days} onChange={(e) => set("booking_window_days", Number(e.target.value))} className={inputCls} />
            </div>
          </div>
        </Section>

        <Section title="Service à domicile" sub="Désactivez-le temporairement si personne n'est disponible pour se déplacer.">
          <button
            onClick={() => set("home_service_enabled", !s.home_service_enabled)}
            className="flex items-center gap-4"
            data-testid="settings-home-toggle"
          >
            <span className={`w-12 h-7 rounded-full relative transition-colors ${s.home_service_enabled ? "bg-brand-gold" : "bg-white/10"}`}>
              <span className={`absolute top-1 w-5 h-5 rounded-full bg-black transition-all ${s.home_service_enabled ? "left-6" : "left-1"}`} />
            </span>
            <span>{s.home_service_enabled ? "Activé : les clients peuvent réserver à domicile" : "Désactivé : réservation au garage seulement"}</span>
          </button>

          <div className="mt-10">
            <Label>Jours fermés (congés, fériés)</Label>
            <div className="flex gap-2">
              <input type="date" min={todayStr()} value={blockDate} onChange={(e) => setBlockDate(e.target.value)} className={inputCls} />
              <Btn onClick={addBlocked}><Plus className="w-4 h-4" /> Ajouter</Btn>
            </div>
            <div className="flex flex-wrap gap-2 mt-4">
              {upcomingBlocked.length === 0 && <p className="text-sm text-neutral-500">Aucun jour fermé à venir.</p>}
              {upcomingBlocked.map((d) => (
                <span key={d} className="inline-flex items-center gap-2 pl-3 pr-1 py-1 text-sm border border-white/10">
                  {fmtDate(d, { weekday: "short", day: "numeric", month: "short" })}
                  <button onClick={() => set("blocked_dates", s.blocked_dates.filter((x) => x !== d))} className="p-1 text-neutral-500 hover:text-red-300" aria-label="Retirer"><X className="w-3.5 h-3.5" /></button>
                </span>
              ))}
            </div>
          </div>
        </Section>

        <Section title="Mon mot de passe">
          <form onSubmit={changePw} className="space-y-3 max-w-sm">
            <input type="password" autoComplete="current-password" placeholder="Mot de passe actuel" value={pw.current} onChange={(e) => setPw({ ...pw, current: e.target.value })} className={inputCls} required />
            <input type="password" autoComplete="new-password" minLength={8} placeholder="Nouveau mot de passe (8 caractères min.)" value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} className={inputCls} required />
            <Btn type="submit"><KeyRound className="w-4 h-4" /> Modifier</Btn>
            {pwMsg && <p className={`text-sm ${pwMsg.includes("modifié") ? "text-emerald-300" : "text-red-400"}`}>{pwMsg}</p>}
          </form>
        </Section>

        <Section title="Accès administrateurs" sub="Ajoutez un collègue qui pourra gérer les rendez-vous et les demandes.">
          <ul className="mb-6 space-y-1">
            {admins.map((a) => (
              <li key={a.email} className="text-sm flex justify-between border-b border-white/5 py-2">
                <span>{a.email}</span>
                <span className="text-neutral-500">depuis le {new Date(a.created_at).toLocaleDateString("fr-CA")}</span>
              </li>
            ))}
          </ul>
          <form onSubmit={addAdmin} className="space-y-3 max-w-sm">
            <input type="email" placeholder="Courriel" value={na.email} onChange={(e) => setNa({ ...na, email: e.target.value })} className={inputCls} required />
            <input type="password" autoComplete="new-password" minLength={8} placeholder="Mot de passe provisoire" value={na.password} onChange={(e) => setNa({ ...na, password: e.target.value })} className={inputCls} required />
            <Btn type="submit"><UserPlus className="w-4 h-4" /> Ajouter l'accès</Btn>
            {naMsg && <p className={`text-sm ${naMsg.includes("ajouté") ? "text-emerald-300" : "text-red-400"}`}>{naMsg}</p>}
          </form>
        </Section>
      </div>
    </div>
  );
}
