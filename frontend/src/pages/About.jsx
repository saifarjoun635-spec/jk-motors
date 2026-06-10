import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { ShieldCheck, Eye, Award, ArrowRight, Quote } from "lucide-react";
import { useI18n } from "@/i18n/I18nProvider";
import { SectionHeader } from "@/components/SectionHeader";

const FOUNDER_PORTRAIT_BG =
  "https://images.unsplash.com/photo-1618866157430-b4d2e6a8800b?crop=entropy&cs=srgb&fm=jpg&q=85&w=1400";

const HARBOR =
  "https://images.pexels.com/photos/28185415/pexels-photo-28185415.jpeg?auto=compress&cs=tinysrgb&w=1800";

const VALUE_ICONS = [ShieldCheck, Eye, Award];

export default function About() {
  const { t } = useI18n();

  return (
    <div className="pt-32 pb-24 bg-surface-900" data-testid="page-about">
      <div className="mx-auto max-w-[1400px] px-6 md:px-10">
        <SectionHeader eyebrow="JK Motors" title={t.about.title} sub={t.about.sub} />

        {/* Founder card */}
        <div className="mt-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
            className="relative lg:col-span-5 aspect-[4/5] overflow-hidden border border-white/5"
            data-testid="founder-card"
          >
            <img src={FOUNDER_PORTRAIT_BG} alt="" className="w-full h-full object-cover opacity-80" />
            <div className="absolute inset-0 bg-gradient-to-t from-surface-900 via-surface-900/40 to-transparent" />
            <div className="absolute bottom-0 left-0 right-0 p-8">
              <p className="overline mb-3">{t.about.founderRole}</p>
              <p className="font-serif text-5xl leading-none">
                Jonathan <span className="text-shine">Ngonga</span>
              </p>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="lg:col-span-7 flex flex-col justify-center"
          >
            <Quote className="w-8 h-8 text-brand-gold mb-4" strokeWidth={1.3} />
            <p className="text-neutral-200 leading-relaxed text-lg max-w-2xl">{t.about.founderBio}</p>
            <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-px bg-white/5 border border-white/5 max-w-2xl">
              {t.about.stats.map((s) => (
                <div key={s.l} className="bg-surface-900 px-5 py-5">
                  <p className="font-serif text-3xl text-brand-gold leading-none">{s.v}</p>
                  <p className="text-[10px] tracking-[0.25em] uppercase text-neutral-500 mt-2">{s.l}</p>
                </div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Mission */}
        <div className="mt-32 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-5">
            <p className="overline mb-4">Mission</p>
            <h2 className="font-serif text-4xl sm:text-5xl tracking-tight leading-[1.05]">{t.about.missionTitle}</h2>
          </div>
          <div className="lg:col-span-7">
            <p className="text-neutral-300 leading-relaxed text-lg">{t.about.mission}</p>
          </div>
        </div>

        {/* Values */}
        <div className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-px bg-white/5 border border-white/5">
          {t.about.values.map((v, i) => {
            const Icon = VALUE_ICONS[i];
            return (
              <motion.div
                key={v.t}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                className="bg-surface-900 p-10 md:p-12"
                data-testid={`value-${i}`}
              >
                <Icon className="w-7 h-7 text-brand-gold mb-5" strokeWidth={1.4} />
                <h3 className="font-serif text-3xl mb-2">{v.t}</h3>
                <p className="text-neutral-400 leading-relaxed text-sm">{v.d}</p>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Harbor strip */}
      <section className="relative mt-32 py-32 overflow-hidden border-t border-white/5">
        <div className="absolute inset-0">
          <img src={HARBOR} alt="" className="w-full h-full object-cover opacity-30" />
          <div className="absolute inset-0 bg-gradient-to-r from-surface-900 via-surface-900/80 to-surface-900/20" />
        </div>
        <div className="relative mx-auto max-w-[1400px] px-6 md:px-10">
          <p className="overline mb-6">Canada ↔ Afrique</p>
          <h2 className="font-serif text-4xl sm:text-5xl lg:text-6xl tracking-tight leading-[1.05] max-w-3xl">
            Un pont automobile <span className="italic text-shine">discret</span>, méthodique, fiable.
          </h2>
          <Link
            to="/contact"
            data-testid="about-cta-contact"
            className="inline-flex items-center gap-3 mt-10 px-7 py-4 border border-brand-gold text-brand-gold hover:bg-brand-gold hover:text-black transition-colors"
          >
            {t.common.contactUs}
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
