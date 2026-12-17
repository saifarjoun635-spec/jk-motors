import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Droplet, CircleDot, Disc, Gauge, Cog, BatteryCharging, Snowflake, Car, Thermometer, Settings2, Truck,
  HelpCircle, Warehouse, House, CheckCircle2, ArrowRight, Loader2, CalendarDays, Clock, MapPin, Wrench,
} from "lucide-react";
import { useI18n } from "@/i18n/I18nProvider";
import { CONTACT } from "@/i18n/translations";
import { SectionHeader } from "@/components/SectionHeader";
import { api } from "@/lib/api";

const ICONS = {
  vidange: Droplet, pneus: CircleDot, freins: Disc, diagnostic: Gauge, moteur: Cog, batterie: BatteryCharging,
  clim: Snowflake, suspension: Car, refroidissement: Thermometer, general: Settings2, depannage: Truck, autre: HelpCircle,
};

const inputCls =
  "w-full bg-transparent border-b border-white/15 focus:border-brand-gold py-3 outline-none transition-colors placeholder:text-neutral-700 text-base";
const labelCls = "text-[10px] tracking-[0.3em] uppercase text-neutral-500 mb-2 block";

function fmtDate(d, lang, opts) {
  const [y, m, day] = d.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, day, 12)).toLocaleDateString(lang === "fr" ? "fr-CA" : "en-CA", { timeZone: "UTC", ...opts });
}

const Step = ({ n, title, children, done }) => (
  <section className="border-t border-white/5 pt-10 pb-12">
    <div className="flex items-center gap-4 mb-8">
      <span className={`font-serif text-4xl leading-none ${done ? "text-brand-gold" : "text-brand-gold/40"}`}>{n}</span>
      <h2 className="font-serif text-2xl sm:text-3xl tracking-tight">{title}</h2>
      {done && <CheckCircle2 className="w-5 h-5 text-brand-gold" />}
    </div>
    {children}
  </section>
);

export default function RendezVous() {
  const { t, lang } = useI18n();
  const b = t.booking;
  const [params] = useSearchParams();

  const services = useMemo(
    () => [...t.home.mechanic.list, { id: "autre", t: b.other }],
    [t, b.other]
  );

  const [service, setService] = useState(() => {
    const s = params.get("service");
    return s && ICONS[s] ? s : "";
  });
  const [location, setLocation] = useState(params.get("lieu") === "domicile" ? "domicile" : "garage");
  const [address, setAddress] = useState("");
  const [days, setDays] = useState([]);
  const [homeEnabled, setHomeEnabled] = useState(true);
  const [date, setDate] = useState("");
  const [slots, setSlots] = useState(null);
  const [time, setTime] = useState("");
  const [form, setForm] = useState({ name: "", phone: "", email: "", vehicle: "", message: "", website: "" });
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(null);
  const [apiDown, setApiDown] = useState(false);

  useEffect(() => {
    api("availability?days=28")
      .then((r) => {
        setDays(r.days);
        setHomeEnabled(r.home_service_enabled);
        if (!r.home_service_enabled) setLocation("garage");
      })
      .catch(() => setApiDown(true));
  }, []);

  useEffect(() => {
    if (!date) return;
    setSlots(null);
    setTime("");
    api(`availability?date=${date}`)
      .then((r) => setSlots(r.slots || []))
      .catch(() => setSlots([]));
  }, [date]);

  const update = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const serviceLabel = services.find((s) => s.id === service)?.t;
  const canSubmit =
    service && date && time && form.name.trim() && form.phone.trim() && (location === "garage" || address.trim()) && !sending;

  const submit = async (e) => {
    e.preventDefault();
    if (!canSubmit) return;
    setSending(true);
    setError("");
    try {
      const r = await api("appointments", {
        method: "POST",
        body: { service, location, address, date, time, ...form, lang },
      });
      setDone({ reference: r.reference, service: serviceLabel, date, time, location });
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      setError(err.status === 409 || err.status === 400 ? err.message : b.error);
      if (err.status === 409) {
        api(`availability?date=${date}`).then((r) => setSlots(r.slots || [])).catch(() => {});
        setTime("");
      }
    } finally {
      setSending(false);
    }
  };

  const reset = () => {
    setDone(null);
    setService("");
    setDate("");
    setTime("");
    setSlots(null);
    setForm({ name: "", phone: "", email: "", vehicle: "", message: "", website: "" });
  };

  const waText = done
    ? `Bonjour JK Motors, j'ai demandé un rendez-vous (${done.reference}) : ${done.service}, ${fmtDate(done.date, "fr", { weekday: "long", day: "numeric", month: "long" })} à ${done.time}.`
    : "Bonjour JK Motors, je souhaite prendre rendez-vous.";

  return (
    <div className="pt-32 pb-24 bg-surface-900" data-testid="page-booking">
      <div className="mx-auto max-w-[1400px] px-6 md:px-10">
        <SectionHeader eyebrow={b.eyebrow} title={b.title} sub={b.sub} />

        <AnimatePresence mode="wait">
          {done ? (
            <motion.div
              key="done"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mt-16 max-w-2xl border border-brand-gold/30 bg-surface-800 p-10 md:p-14"
              data-testid="booking-success"
            >
              <CheckCircle2 className="w-10 h-10 text-brand-gold mb-6" strokeWidth={1.4} />
              <h2 className="font-serif text-4xl tracking-tight">{b.successTitle}</h2>
              <p className="text-neutral-300 mt-4 leading-relaxed">{b.successSub}</p>
              <dl className="mt-8 grid grid-cols-2 gap-px bg-white/5 border border-white/5">
                {[
                  [b.reference, done.reference],
                  [b.step1, done.service],
                  [b.step3, `${fmtDate(done.date, lang, { weekday: "short", day: "numeric", month: "short" })} · ${done.time}`],
                  [b.step2, done.location === "domicile" ? b.home : b.garage],
                ].map(([k, v]) => (
                  <div key={k} className="bg-surface-900 px-5 py-4">
                    <dt className="text-[10px] tracking-[0.25em] uppercase text-neutral-500">{k}</dt>
                    <dd className="font-serif text-xl mt-1 text-brand-gold">{v}</dd>
                  </div>
                ))}
              </dl>
              <div className="flex flex-wrap gap-3 mt-10">
                <a
                  href={`https://wa.me/${CONTACT.whatsappAfriqueNum}?text=${encodeURIComponent(waText)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-3 px-6 py-4 bg-[#25D366] text-black font-semibold hover:bg-[#1da851] transition-colors"
                >
                  {b.whatsapp}
                </a>
                <button
                  onClick={reset}
                  className="inline-flex items-center gap-3 px-6 py-4 border border-white/20 hover:border-brand-gold hover:text-brand-gold transition-colors"
                >
                  {b.newBooking}
                </button>
              </div>
            </motion.div>
          ) : (
            <motion.form
              key="form"
              onSubmit={submit}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="mt-16 grid grid-cols-1 lg:grid-cols-12 gap-12"
              data-testid="booking-form"
            >
              <div className="lg:col-span-8">
                {/* 01 Service */}
                <Step n="01" title={b.step1} done={!!service}>
                  <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-px bg-white/5 border border-white/5">
                    {services.map((s) => {
                      const Icon = ICONS[s.id];
                      const on = service === s.id;
                      return (
                        <button
                          type="button"
                          key={s.id}
                          onClick={() => setService(s.id)}
                          data-testid={`booking-service-${s.id}`}
                          className={`text-left p-5 transition-colors ${on ? "bg-brand-gold text-black" : "bg-surface-900 hover:bg-surface-800"}`}
                        >
                          <Icon className={`w-6 h-6 mb-4 ${on ? "text-black" : "text-brand-gold"}`} strokeWidth={1.4} />
                          <span className="font-serif text-lg leading-tight block">{s.t}</span>
                        </button>
                      );
                    })}
                  </div>
                </Step>

                {/* 02 Lieu */}
                <Step n="02" title={b.step2} done={location === "garage" || !!address.trim()}>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-px bg-white/5 border border-white/5">
                    {[
                      { id: "garage", Icon: Warehouse, t: b.garage, d: b.garageSub, disabled: false },
                      { id: "domicile", Icon: House, t: b.home, d: homeEnabled ? b.homeSub : b.homeOff, disabled: !homeEnabled },
                    ].map((o) => {
                      const on = location === o.id;
                      return (
                        <button
                          type="button"
                          key={o.id}
                          disabled={o.disabled}
                          onClick={() => setLocation(o.id)}
                          data-testid={`booking-location-${o.id}`}
                          className={`text-left p-6 flex items-start gap-4 transition-colors disabled:opacity-40 disabled:cursor-not-allowed ${
                            on ? "bg-surface-800 outline outline-1 outline-brand-gold" : "bg-surface-900 hover:bg-surface-800"
                          }`}
                        >
                          <o.Icon className="w-7 h-7 text-brand-gold shrink-0" strokeWidth={1.4} />
                          <span>
                            <span className="font-serif text-2xl block leading-tight">{o.t}</span>
                            <span className="text-xs tracking-[0.2em] uppercase text-neutral-500 mt-1 block">{o.d}</span>
                          </span>
                        </button>
                      );
                    })}
                  </div>
                  {location === "domicile" && (
                    <div className="mt-8">
                      <label className={labelCls}>{b.address} *</label>
                      <input value={address} onChange={(e) => setAddress(e.target.value)} placeholder={b.addressPh} className={inputCls} data-testid="booking-address" />
                    </div>
                  )}
                </Step>

                {/* 03 Date & heure */}
                <Step n="03" title={b.step3} done={!!date && !!time}>
                  {apiDown && <p className="text-sm text-red-400 mb-4">{b.error}</p>}
                  <p className={labelCls}>{b.pickDate}</p>
                  <div className="flex gap-2 overflow-x-auto pb-3 -mx-1 px-1" data-testid="booking-days">
                    {days.length === 0 && !apiDown && <span className="text-neutral-500 text-sm py-4">{b.loading}</span>}
                    {days.map((d) => {
                      const on = date === d.date;
                      return (
                        <button
                          type="button"
                          key={d.date}
                          disabled={!d.open}
                          onClick={() => setDate(d.date)}
                          className={`shrink-0 w-[74px] py-4 border text-center transition-colors disabled:opacity-25 disabled:cursor-not-allowed ${
                            on ? "bg-brand-gold text-black border-brand-gold" : "border-white/10 hover:border-brand-gold/60"
                          }`}
                        >
                          <span className="text-[10px] tracking-[0.2em] uppercase block">{fmtDate(d.date, lang, { weekday: "short" })}</span>
                          <span className="font-serif text-3xl leading-none block mt-1">{Number(d.date.slice(8))}</span>
                          <span className="text-[10px] uppercase block mt-1 opacity-70">{fmtDate(d.date, lang, { month: "short" })}</span>
                        </button>
                      );
                    })}
                  </div>

                  {date && (
                    <div className="mt-8">
                      <p className={labelCls}>{b.pickTime}</p>
                      {slots === null ? (
                        <p className="text-neutral-500 text-sm flex items-center gap-2"><Loader2 className="w-4 h-4 animate-spin" />{b.loading}</p>
                      ) : slots.filter((s) => s.available).length === 0 ? (
                        <p className="text-neutral-400 text-sm">{b.noSlots}</p>
                      ) : (
                        <div className="grid grid-cols-3 sm:grid-cols-5 gap-2" data-testid="booking-slots">
                          {slots.map((s) => (
                            <button
                              type="button"
                              key={s.time}
                              disabled={!s.available}
                              onClick={() => setTime(s.time)}
                              className={`py-3 border text-sm tracking-wide transition-colors disabled:opacity-25 disabled:line-through disabled:cursor-not-allowed ${
                                time === s.time ? "bg-brand-gold text-black border-brand-gold font-semibold" : "border-white/10 hover:border-brand-gold/60"
                              }`}
                            >
                              {s.time}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </Step>

                {/* 04 Coordonnées */}
                <Step n="04" title={b.step4} done={!!form.name.trim() && !!form.phone.trim()}>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
                    <div>
                      <label className={labelCls}>{b.name} *</label>
                      <input value={form.name} onChange={update("name")} required placeholder={t.contact.placeholderName} className={inputCls} data-testid="booking-name" />
                    </div>
                    <div>
                      <label className={labelCls}>{b.phone} *</label>
                      <input type="tel" value={form.phone} onChange={update("phone")} required placeholder={t.contact.placeholderPhone} className={inputCls} data-testid="booking-phone" />
                    </div>
                    <div>
                      <label className={labelCls}>{b.email}</label>
                      <input type="email" value={form.email} onChange={update("email")} placeholder={t.contact.placeholderEmail} className={inputCls} data-testid="booking-email" />
                    </div>
                    <div>
                      <label className={labelCls}>{b.vehicle}</label>
                      <input value={form.vehicle} onChange={update("vehicle")} placeholder={b.vehiclePh} className={inputCls} data-testid="booking-vehicle" />
                    </div>
                    <div className="md:col-span-2">
                      <label className={labelCls}>{b.message}</label>
                      <textarea value={form.message} onChange={update("message")} rows={3} className={`${inputCls} resize-none`} data-testid="booking-message" />
                    </div>
                    {/* Champ piège pour les robots, invisible pour les humains */}
                    <input type="text" tabIndex={-1} autoComplete="off" value={form.website} onChange={update("website")} className="hidden" aria-hidden="true" />
                  </div>
                </Step>
              </div>

              {/* Récapitulatif */}
              <aside className="lg:col-span-4">
                <div className="lg:sticky lg:top-36 bg-surface-800 border border-white/5 p-8">
                  <p className="overline mb-6">{b.summary}</p>
                  <ul className="space-y-5 text-sm">
                    {[
                      [Wrench, b.step1, serviceLabel],
                      [MapPin, b.step2, location === "domicile" ? `${b.home}${address ? ` · ${address}` : ""}` : `${b.garage} · ${b.garageSub}`],
                      [CalendarDays, b.pickDate, date && fmtDate(date, lang, { weekday: "long", day: "numeric", month: "long" })],
                      [Clock, b.pickTime, time],
                    ].map(([Icon, k, v]) => (
                      <li key={k} className="flex items-start gap-3">
                        <Icon className="w-4 h-4 text-brand-gold mt-0.5 shrink-0" />
                        <div>
                          <p className="text-[10px] tracking-[0.25em] uppercase text-neutral-500">{k}</p>
                          <p className={`mt-0.5 ${v ? "text-white" : "text-neutral-600"}`}>{v || b.notSelected}</p>
                        </div>
                      </li>
                    ))}
                  </ul>
                  {error && <p className="mt-6 text-sm text-red-400" data-testid="booking-error">{error}</p>}
                  <button
                    type="submit"
                    disabled={!canSubmit}
                    data-testid="booking-submit"
                    className="mt-8 w-full inline-flex items-center justify-center gap-3 px-6 py-4 bg-brand-gold text-black font-semibold hover:bg-brand-gold-light transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                    {sending ? b.sending : b.submit}
                    {!sending && <ArrowRight className="w-4 h-4" />}
                  </button>
                  <p className="text-[11px] text-neutral-500 mt-4">* {b.required}</p>
                </div>
              </aside>
            </motion.form>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
