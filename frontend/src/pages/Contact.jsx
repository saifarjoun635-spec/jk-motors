import { useState } from "react";
import { motion } from "framer-motion";
import { Phone, Mail, MessageCircle, MapPin, Clock, ArrowRight, Send, Loader2, CheckCircle2 } from "lucide-react";
import { api } from "@/lib/api";
import { useI18n } from "@/i18n/I18nProvider";
import { CONTACT } from "@/i18n/translations";
import { SectionHeader } from "@/components/SectionHeader";

const initial = { name: "", email: "", phone: "", vehicle: "", budget: "", message: "", website: "" };

export default function Contact() {
  const { t, lang } = useI18n();
  const [form, setForm] = useState(initial);
  const [state, setState] = useState("idle"); // idle | sending | sent | error

  const update = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const buildBody = () => {
    return [
      `Nom : ${form.name}`,
      `Courriel : ${form.email}`,
      `Téléphone : ${form.phone}`,
      `Véhicule recherché : ${form.vehicle}`,
      `Budget : ${form.budget}`,
      "",
      "Message :",
      form.message,
    ].join("\n");
  };

  const subject = `Demande de devis — ${form.name || "JK Motors"}`;

  const onSubmit = async (e) => {
    e.preventDefault();
    if (state === "sending") return;
    setState("sending");
    try {
      await api("leads", { method: "POST", body: { ...form, source: "contact", lang } });
      setState("sent");
      setForm(initial);
    } catch {
      setState("error");
    }
  };

  const onEmail = (e) => {
    e.preventDefault();
    window.location.href = `mailto:${CONTACT.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(buildBody())}`;
  };

  const onWhatsapp = (e) => {
    e.preventDefault();
    window.open(
      `https://wa.me/${CONTACT.whatsappAfriqueNum}?text=${encodeURIComponent(buildBody())}`,
      "_blank",
      "noopener"
    );
  };

  return (
    <div className="pt-32 pb-24 bg-surface-900" data-testid="page-contact">
      <div className="mx-auto max-w-[1400px] px-6 md:px-10">
        <SectionHeader eyebrow="JK Motors" title={t.contact.title} sub={t.contact.sub} />

        <div className="mt-20 grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Form */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-7"
          >
            <p className="overline mb-4">{t.contact.formTitle}</p>
            <h2 className="font-serif text-3xl sm:text-4xl tracking-tight leading-tight">{t.contact.formSub}</h2>

            {state === "sent" ? (
              <div className="mt-10 border border-brand-gold/30 bg-surface-800 p-10" data-testid="contact-sent">
                <CheckCircle2 className="w-9 h-9 text-brand-gold mb-5" strokeWidth={1.4} />
                <p className="font-serif text-3xl tracking-tight">{t.contact.sentTitle}</p>
                <p className="text-neutral-400 mt-3">{t.contact.sentSub}</p>
                <button onClick={() => setState("idle")} className="mt-8 inline-flex items-center gap-3 px-6 py-3 border border-white/20 hover:border-brand-gold hover:text-brand-gold transition-colors">
                  {t.contact.sendAnother}
                </button>
              </div>
            ) : (
            <form onSubmit={onSubmit} className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6" data-testid="contact-form">
              {[
                { k: "name", label: t.contact.name, ph: t.contact.placeholderName, type: "text", req: true, full: false },
                { k: "email", label: t.contact.email, ph: t.contact.placeholderEmail, type: "email", req: true, full: false },
                { k: "phone", label: t.contact.phone, ph: t.contact.placeholderPhone, type: "tel", req: false, full: false },
                { k: "vehicle", label: t.contact.vehicle, ph: t.contact.placeholderVehicle, type: "text", req: false, full: false },
                { k: "budget", label: t.contact.budget, ph: t.contact.placeholderBudget, type: "text", req: false, full: true },
              ].map((f) => (
                <div key={f.k} className={f.full ? "md:col-span-2" : ""}>
                  <label className="text-[10px] tracking-[0.3em] uppercase text-neutral-500 mb-2 block">{f.label}{f.req ? " *" : ""}</label>
                  <input
                    type={f.type}
                    value={form[f.k]}
                    onChange={update(f.k)}
                    required={f.req}
                    placeholder={f.ph}
                    data-testid={`contact-input-${f.k}`}
                    className="w-full bg-transparent border-b border-white/15 focus:border-brand-gold py-3 outline-none transition-colors placeholder:text-neutral-700 text-base"
                  />
                </div>
              ))}

              <div className="md:col-span-2">
                <label className="text-[10px] tracking-[0.3em] uppercase text-neutral-500 mb-2 block">{t.contact.message} *</label>
                <textarea
                  value={form.message}
                  onChange={update("message")}
                  required
                  rows={5}
                  placeholder={t.contact.placeholderMessage}
                  data-testid="contact-input-message"
                  className="w-full bg-transparent border-b border-white/15 focus:border-brand-gold py-3 outline-none transition-colors placeholder:text-neutral-700 resize-none text-base"
                />
              </div>

              <input type="text" tabIndex={-1} autoComplete="off" value={form.website} onChange={update("website")} className="hidden" aria-hidden="true" />

              <div className="md:col-span-2 pt-4">
                <button
                  type="submit"
                  disabled={state === "sending"}
                  data-testid="contact-submit"
                  className="w-full inline-flex items-center justify-center gap-3 px-6 py-4 bg-brand-gold text-black font-semibold hover:bg-brand-gold-light transition-colors disabled:opacity-60"
                >
                  {state === "sending" ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                  {state === "sending" ? t.contact.sending : t.contact.send}
                </button>
                {state === "error" && <p className="text-sm text-red-400 mt-3" data-testid="contact-error">{t.contact.error}</p>}
              </div>

              <div className="md:col-span-2 flex flex-col sm:flex-row sm:items-center gap-3">
                <span className="text-xs text-neutral-500">{t.contact.orDirect}</span>
                <button
                  type="button"
                  onClick={onWhatsapp}
                  data-testid="contact-submit-whatsapp"
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 border border-[#25D366]/50 text-[#25D366] text-sm hover:bg-[#25D366] hover:text-black transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  {t.common.sendOnWhatsapp}
                </button>
                <button
                  type="button"
                  onClick={onEmail}
                  data-testid="contact-submit-email"
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 border border-white/15 text-neutral-300 text-sm hover:border-brand-gold hover:text-brand-gold transition-colors"
                >
                  <Mail className="w-4 h-4" />
                  {t.common.sendByEmail}
                </button>
              </div>

              <p className="md:col-span-2 text-xs text-neutral-500 leading-relaxed">{t.contact.privacy}</p>
            </form>
            )}
          </motion.div>

          {/* Side info */}
          <motion.aside
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="lg:col-span-5"
          >
            <div className="bg-surface-800 border border-white/5 p-8 md:p-10">
              <p className="overline mb-4">{CONTACT.role}</p>
              <p className="font-serif text-4xl leading-tight mb-1">{CONTACT.founder}</p>
              <p className="text-xs text-neutral-500 tracking-[0.25em] uppercase mb-8">JK Motors · Founder</p>

              <ul className="space-y-5">
                <li className="flex items-start gap-4">
                  <Phone className="w-4 h-4 text-brand-gold mt-1 shrink-0" />
                  <div>
                    <p className="text-[10px] tracking-[0.3em] uppercase text-neutral-500">Canada</p>
                    <a href={`tel:${CONTACT.phoneCanadaTel}`} data-testid="contact-side-phone" className="text-base hover:text-brand-gold transition-colors">
                      {CONTACT.phoneCanada}
                    </a>
                  </div>
                </li>
                <li className="flex items-start gap-4">
                  <MessageCircle className="w-4 h-4 text-brand-gold mt-1 shrink-0" />
                  <div>
                    <p className="text-[10px] tracking-[0.3em] uppercase text-neutral-500">WhatsApp Afrique</p>
                    <a href={`https://wa.me/${CONTACT.whatsappAfriqueNum}`} target="_blank" rel="noreferrer" data-testid="contact-side-whatsapp" className="text-base hover:text-brand-gold transition-colors">
                      {CONTACT.whatsappAfrique}
                    </a>
                  </div>
                </li>
                <li className="flex items-start gap-4">
                  <Mail className="w-4 h-4 text-brand-gold mt-1 shrink-0" />
                  <div>
                    <p className="text-[10px] tracking-[0.3em] uppercase text-neutral-500">Email</p>
                    <a href={`mailto:${CONTACT.email}`} data-testid="contact-side-email" className="text-base hover:text-brand-gold transition-colors break-all">
                      {CONTACT.email}
                    </a>
                  </div>
                </li>
                <li className="flex items-start gap-4">
                  <MapPin className="w-4 h-4 text-brand-gold mt-1 shrink-0" />
                  <div>
                    <p className="text-[10px] tracking-[0.3em] uppercase text-neutral-500">{t.contact.address}</p>
                    <p className="text-base">{t.contact.addressValue}</p>
                  </div>
                </li>
                <li className="flex items-start gap-4">
                  <Clock className="w-4 h-4 text-brand-gold mt-1 shrink-0" />
                  <div>
                    <p className="text-[10px] tracking-[0.3em] uppercase text-neutral-500">{t.contact.hours}</p>
                    <p className="text-base">{t.contact.hoursValue}</p>
                  </div>
                </li>
              </ul>
            </div>

            <div className="mt-6 p-6 border border-brand-gold/30 bg-gradient-to-br from-surface-800 to-surface-900">
              <p className="text-sm text-neutral-300 leading-relaxed">
                <span className="text-brand-gold font-semibold">Confiance · Transparence · Qualité.</span><br />
                Une réponse en moins de 24 h, garantie.
              </p>
              <a
                href={`https://wa.me/${CONTACT.whatsappAfriqueNum}`}
                target="_blank"
                rel="noreferrer"
                data-testid="contact-aside-cta"
                className="inline-flex items-center gap-2 mt-4 text-brand-gold text-xs tracking-[0.2em] uppercase hover:gap-3 transition-all"
              >
                {t.common.whatsappAfrique} <ArrowRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </motion.aside>
        </div>
      </div>
    </div>
  );
}
