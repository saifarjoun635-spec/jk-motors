import { motion } from "framer-motion";
import { Car, Handshake, Ship, Cog, Wrench, CheckCircle2, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { useI18n } from "@/i18n/I18nProvider";
import { SectionHeader } from "@/components/SectionHeader";

const ICONS = {
  achat: Car,
  vente: Handshake,
  import: Ship,
  pieces: Cog,
  service: Wrench,
};

export default function Services() {
  const { t } = useI18n();

  return (
    <div className="pt-32 pb-24 bg-surface-900" data-testid="page-services">
      <div className="mx-auto max-w-[1400px] px-6 md:px-10">
        <SectionHeader eyebrow="JK Motors · Expertises" title={t.services.title} sub={t.services.sub} />

        <div className="mt-20 space-y-px bg-white/5 border border-white/5">
          {t.services.list.map((s, i) => {
            const Icon = ICONS[s.id];
            return (
              <motion.div
                key={s.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.5, delay: i * 0.05 }}
                className="bg-surface-900 p-10 md:p-14 grid grid-cols-1 md:grid-cols-12 gap-8 group hover:bg-surface-800 transition-colors"
                data-testid={`service-row-${s.id}`}
                id={s.id}
              >
                <div className="md:col-span-1">
                  <div className="w-14 h-14 border border-brand-gold/40 flex items-center justify-center group-hover:bg-brand-gold/10 transition-colors">
                    <Icon className="w-6 h-6 text-brand-gold" strokeWidth={1.4} />
                  </div>
                </div>
                <div className="md:col-span-5">
                  <p className="overline mb-3">0{i + 1}</p>
                  <h2 className="font-serif text-3xl sm:text-4xl tracking-tight leading-tight">{s.t}</h2>
                </div>
                <div className="md:col-span-6">
                  <p className="text-neutral-300 leading-relaxed text-base">{s.d}</p>
                  <ul className="mt-6 space-y-3">
                    {s.points.map((p) => (
                      <li key={p} className="flex items-start gap-3 text-sm text-neutral-300">
                        <CheckCircle2 className="w-4 h-4 text-brand-gold mt-0.5 shrink-0" />
                        <span>{p}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </motion.div>
            );
          })}
        </div>

        <div className="mt-20 p-12 md:p-16 border border-brand-gold/30 bg-gradient-to-br from-surface-800 to-surface-900 text-center">
          <p className="overline mb-4">JK Motors</p>
          <h3 className="font-serif text-3xl sm:text-4xl tracking-tight">
            {t.home.finalCta.title}
          </h3>
          <p className="text-neutral-400 max-w-xl mx-auto mt-4 text-sm">{t.home.finalCta.sub}</p>
          <Link
            to="/contact"
            data-testid="services-cta-contact"
            className="inline-flex items-center gap-3 mt-8 px-7 py-4 bg-brand-gold text-black font-semibold hover:bg-brand-gold-light transition-colors"
          >
            {t.common.requestQuote}
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
