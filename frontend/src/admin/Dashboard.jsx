import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid, BarChart, Bar, Cell,
} from "recharts";
import { CalendarCheck, CalendarClock, AlertCircle, House, Inbox, TrendingUp, Percent, ArrowRight, Loader2, RefreshCw } from "lucide-react";
import { api } from "@/lib/api";
import { Card, PageTitle, Badge, APPT_STATUS, LEAD_STATUS, SERVICE_LABELS, LEAD_SOURCES, fmtDate, fmtDateTime, Empty, Btn } from "./shared";

const GOLD = "#D4AF37";
const tooltipStyle = { background: "#111", border: "1px solid rgba(255,255,255,0.1)", fontSize: 12, color: "#fff" };

const Kpi = ({ Icon, label, value, hint, to, accent }) => {
  const body = (
    <Card className={`p-5 h-full transition-colors ${to ? "hover:border-brand-gold/40" : ""} ${accent ? "border-brand-gold/30" : ""}`}>
      <div className="flex items-center justify-between mb-4">
        <p className="text-[10px] tracking-[0.25em] uppercase text-neutral-500">{label}</p>
        <Icon className="w-4 h-4 text-brand-gold" strokeWidth={1.6} />
      </div>
      <p className="font-serif text-4xl leading-none">{value ?? "—"}</p>
      {hint && <p className="text-xs text-neutral-500 mt-2">{hint}</p>}
    </Card>
  );
  return to ? <Link to={to}>{body}</Link> : body;
};

export default function Dashboard({ onUnauthorized }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const load = () => {
    setLoading(true);
    api("admin/stats")
      .then((d) => { setData(d); setError(""); })
      .catch((e) => (e.status === 401 ? onUnauthorized() : setError(e.message)))
      .finally(() => setLoading(false));
  };
  useEffect(load, []); // eslint-disable-line react-hooks/exhaustive-deps

  if (error) return <p className="text-red-400 text-sm">{error}</p>;
  if (!data) return <Loader2 className="w-6 h-6 text-brand-gold animate-spin" />;

  const k = data.kpis;
  const serviceData = data.by_service.map((s) => ({ name: SERVICE_LABELS[s.service] || s.service, n: s.n }));
  const next14 = data.next_14_days.map((d) => ({ ...d, label: fmtDate(d.date, { weekday: "short", day: "numeric" }) }));

  return (
    <div data-testid="admin-dashboard">
      <PageTitle eyebrow={fmtDate(data.today, { weekday: "long", day: "numeric", month: "long", year: "numeric" })} title="Tableau de bord">
        <Btn onClick={load} disabled={loading}><RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} /> Actualiser</Btn>
      </PageTitle>

      <div className="grid grid-cols-2 lg:grid-cols-4 2xl:grid-cols-7 gap-3">
        <Kpi Icon={CalendarCheck} label="Aujourd'hui" value={k.appointments_today} hint="rendez-vous actifs" to="/admin/rendez-vous" />
        <Kpi Icon={CalendarClock} label="Cette semaine" value={k.appointments_week} hint="rendez-vous" to="/admin/rendez-vous" />
        <Kpi Icon={AlertCircle} label="À confirmer" value={k.pending_confirmation} hint="en attente de réponse" to="/admin/rendez-vous" accent={k.pending_confirmation > 0} />
        <Kpi Icon={House} label="À domicile" value={k.home_service_week} hint="cette semaine" />
        <Kpi Icon={Inbox} label="Nouvelles demandes" value={k.new_leads} hint="non traitées" to="/admin/demandes" accent={k.new_leads > 0} />
        <Kpi Icon={TrendingUp} label="Demandes du mois" value={k.leads_month} />
        <Kpi Icon={Percent} label="Conversion" value={k.conversion_rate === null ? "—" : `${k.conversion_rate} %`} hint="demandes gagnées / fermées" />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-3 mt-3">
        <Card className="p-6 xl:col-span-2">
          <div className="flex items-center justify-between mb-6">
            <p className="font-serif text-2xl">Activité · 30 derniers jours</p>
            <div className="flex gap-4 text-xs text-neutral-400">
              <span className="flex items-center gap-2"><span className="w-3 h-0.5 bg-brand-gold" /> Rendez-vous</span>
              <span className="flex items-center gap-2"><span className="w-3 h-0.5 bg-sky-300" /> Demandes</span>
            </div>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.trend_30d} margin={{ left: -20, right: 8, top: 4 }} barGap={1}>
                <CartesianGrid stroke="rgba(255,255,255,0.05)" vertical={false} />
                <XAxis dataKey="date" tickFormatter={(d) => fmtDate(d, { day: "numeric", month: "short" })} tick={{ fill: "#737373", fontSize: 11 }} axisLine={false} tickLine={false} interval={6} />
                <YAxis allowDecimals={false} tick={{ fill: "#737373", fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "rgba(255,255,255,0.03)" }} labelFormatter={(d) => fmtDate(d, { weekday: "long", day: "numeric", month: "long" })} />
                <Bar dataKey="rendezvous" name="Rendez-vous" fill={GOLD} maxBarSize={10} />
                <Bar dataKey="demandes" name="Demandes" fill="#7dd3fc" maxBarSize={10} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-6">
          <p className="font-serif text-2xl mb-6">Services demandés · 30 j</p>
          {serviceData.length === 0 ? (
            <Empty>Aucun rendez-vous pour l'instant.</Empty>
          ) : (
            <div style={{ height: Math.max(160, serviceData.length * 34) }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={serviceData} layout="vertical" margin={{ left: 0, right: 16 }}>
                  <XAxis type="number" hide allowDecimals={false} />
                  <YAxis type="category" dataKey="name" width={150} tick={{ fill: "#a3a3a3", fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "rgba(255,255,255,0.03)" }} />
                  <Bar dataKey="n" name="Rendez-vous" fill={GOLD} barSize={14} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-3 mt-3">
        <Card className="p-6 xl:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <p className="font-serif text-2xl">Prochains rendez-vous</p>
            <Link to="/admin/rendez-vous" className="text-xs tracking-[0.2em] uppercase text-brand-gold flex items-center gap-2">Tout voir <ArrowRight className="w-3.5 h-3.5" /></Link>
          </div>
          {data.upcoming.length === 0 ? (
            <Empty>Aucun rendez-vous à venir.</Empty>
          ) : (
            <ul className="divide-y divide-white/5">
              {data.upcoming.map((a) => (
                <li key={a.id} className="py-3 flex items-center gap-4">
                  <div className="w-20 shrink-0">
                    <p className="text-xs text-neutral-500">{fmtDate(a.date)}</p>
                    <p className="font-serif text-xl text-brand-gold">{a.time}</p>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="truncate">{a.name} <span className="text-neutral-500 text-sm">· {SERVICE_LABELS[a.service] || a.service}</span></p>
                    <p className="text-xs text-neutral-500">{a.location === "domicile" ? "À domicile" : "Au garage"} · {a.phone}</p>
                  </div>
                  <Badge status={a.status} map={APPT_STATUS} />
                </li>
              ))}
            </ul>
          )}
          <div className="mt-6">
            <p className="text-[10px] tracking-[0.25em] uppercase text-neutral-500 mb-3">Charge des 14 prochains jours</p>
            <div className="h-28">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={next14} margin={{ left: -28, right: 0 }}>
                  <XAxis dataKey="label" tick={{ fill: "#737373", fontSize: 10 }} axisLine={false} tickLine={false} interval={0} />
                  <YAxis allowDecimals={false} tick={{ fill: "#737373", fontSize: 10 }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "rgba(255,255,255,0.03)" }} />
                  <Bar dataKey="n" name="Rendez-vous" barSize={18}>
                    {next14.map((d, i) => <Cell key={d.date} fill={i === 0 ? GOLD : "rgba(212,175,55,0.45)"} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <p className="font-serif text-2xl">Dernières demandes</p>
            <Link to="/admin/demandes" className="text-xs tracking-[0.2em] uppercase text-brand-gold flex items-center gap-2">Tout voir <ArrowRight className="w-3.5 h-3.5" /></Link>
          </div>
          {data.recent_leads.length === 0 ? (
            <Empty>Aucune demande pour l'instant.</Empty>
          ) : (
            <ul className="divide-y divide-white/5">
              {data.recent_leads.map((l) => (
                <li key={l.id} className="py-3">
                  <div className="flex items-center justify-between gap-3">
                    <p className="truncate">{l.name}</p>
                    <Badge status={l.status} map={LEAD_STATUS} />
                  </div>
                  <p className="text-xs text-neutral-500 mt-1 truncate">{fmtDateTime(l.created_at)} · {LEAD_SOURCES[l.source] || l.source}{l.vehicle ? ` · ${l.vehicle}` : ""}</p>
                </li>
              ))}
            </ul>
          )}
          {data.leads_by_source.length > 0 && (
            <div className="mt-6 pt-5 border-t border-white/5">
              <p className="text-[10px] tracking-[0.25em] uppercase text-neutral-500 mb-3">Provenance · 30 j</p>
              {data.leads_by_source.map((s) => (
                <div key={s.source} className="flex items-center justify-between text-sm py-1">
                  <span className="text-neutral-300">{LEAD_SOURCES[s.source] || s.source}</span>
                  <span className="font-serif text-lg text-brand-gold">{s.n}</span>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
