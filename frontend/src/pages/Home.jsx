import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowRight,
  ShieldCheck,
  Eye,
  Award,
  Car,
  Handshake,
  Ship,
  Cog,
  Wrench,
  Quote,
  Star,
  MapPin,
  Droplet,
  CircleDot,
  Disc,
  Gauge,
  BatteryCharging,
  Snowflake,
  Thermometer,
  Settings2,
  Truck,
  House,
  CheckCircle2,
  CalendarCheck,
} from "lucide-react";
import { useI18n } from "@/i18n/I18nProvider";
import { SectionHeader } from "@/components/SectionHeader";
import { CONTACT } from "@/i18n/translations";

const HERO_IMAGE =
  "https://images.unsplash.com/photo-1617814076231-2c58846db944?crop=entropy&cs=srgb&fm=jpg&q=85&w=2400";
const BRIDGE_IMAGE =
  "https://images.pexels.com/photos/28185415/pexels-photo-28185415.jpeg?auto=compress&cs=tinysrgb&w=1800";

// Photo de présentation (sans visage) : peut être remplacée par une photo professionnelle de JK Motors
// (déposer le fichier dans /public, ex. "/jk-motors-equipe.jpg", puis mettre ce chemin ici).
const INTRO_IMAGE =
  "https://images.pexels.com/photos/4756887/pexels-photo-4756887.jpeg?auto=compress&cs=tinysrgb&w=1800";
const MECHANIC_IMAGE =
  "https://images.pexels.com/photos/4315570/pexels-photo-4315570.jpeg?auto=compress&cs=tinysrgb&w=1800";

const MECHANIC_ICONS = {
  vidange: Droplet,
  pneus: CircleDot,
  freins: Disc,
  diagnostic: Gauge,
  moteur: Cog,
  batterie: BatteryCharging,
  clim: Snowflake,
  suspension: Car,
  refroidissement: Thermometer,
  general: Settings2,
  depannage: Truck,
};

const SERVICE_ICONS = {
  achat: Car,
  vente: Handshake,
  import: Ship,
  pieces: Cog,
  service: Wrench,
};

const TESTIMONIALS = [
  {
    name: "Patrick M.",
    role: { fr: "Client · Kinshasa", en: "Client · Kinshasa" },
    quote: {
      fr: "J'ai reçu mon Range Rover à Kinshasa exactement comme convenu. Jonathan a tenu sa parole sur chaque détail.",
      en: "I received my Range Rover in Kinshasa exactly as agreed. Jonathan held his word on every detail.",
    },
  },
  {
    name: "Aïcha B.",
    role: { fr: "Cliente · Montréal", en: "Client · Montréal" },
    quote: {
      fr: "Achat d'un GLE chez JK Motors. Service haut de gamme, papiers en règle, livraison à domicile. Rien à dire.",
      en: "Bought a GLE at JK Motors. Top-tier service, clean paperwork, home delivery. Flawless.",
    },
  },
  {
    name: "Olivier K.",
    role: { fr: "Client · Pointe-Noire", en: "Client · Pointe-Noire" },
    quote: {
      fr: "Import depuis le Canada en 38 jours. Suivi quotidien sur WhatsApp. Je recommande sans hésiter.",
      en: "Import from Canada in 38 days. Daily WhatsApp updates. I recommend without hesitation.",
    },
  },
];

export default function Home() {
  const { t, lang } = useI18n();

  return (
    <div data-testid="page-home">
      {/* HERO */}
      <section className="relative min-h-[100vh] flex items-end overflow-hidden">
        <div className="absolute inset-0">
          <motion.img
            initial={{ scale: 1.15 }}
            animate={{ scale: 1 }}
            transition={{ duration: 2.4, ease: [0.22, 1, 0.36, 1] }}
            src={HERO_IMAGE}
            alt=""
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-surface-900 via-black/65 to-black/70" />
          <div className="absolute inset-0 bg-gradient-to-r from-surface-900/85 via-surface-900/30 to-transparent" />
        </div>

        <div className="relative mx-auto max-w-[1400px] w-full px-6 md:px-10 pb-24 pt-44">
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="overline mb-6"
          >
            {t.home.eyebrow} · Canada ↔ Afrique
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.4 }}
            className="font-serif tracking-tighter text-6xl sm:text-7xl lg:text-8xl xl:text-[9rem] leading-[0.95] font-medium max-w-5xl"
          >
            <span className="block">{t.home.heroTitle1}</span>
            <span className="block text-shine italic">{t.home.heroTitle2}</span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.7 }}
            className="text-neutral-300 text-base sm:text-lg max-w-xl mt-8 leading-relaxed"
          >
            {t.home.heroSub}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.9 }}
            className="flex flex-wrap gap-4 mt-10"
          >
            <Link
              to="/rendez-vous"
              data-testid="hero-cta-appointment"
              className="group inline-flex items-center gap-3 px-7 py-4 bg-brand-gold text-black font-semibold hover:bg-brand-gold-light transition-colors"
            >
              {t.home.heroCta1}
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </Link>
            <Link
              to="/catalogue"
              data-testid="hero-cta-catalogue"
              className="inline-flex items-center gap-3 px-7 py-4 border border-white/20 hover:border-brand-gold hover:text-brand-gold transition-colors"
            >
              {t.home.heroCta2}
            </Link>
          </motion.div>

          {/* Hero meta strip */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 1.1 }}
            className="mt-20 grid grid-cols-2 md:grid-cols-4 gap-px bg-white/5 border-y border-white/5"
          >
            {[
              { v: "200+", l: lang === "fr" ? "Véhicules livrés" : "Vehicles delivered" },
              { v: "12", l: lang === "fr" ? "Pays desservis" : "Countries served" },
              { v: "97%", l: lang === "fr" ? "Satisfaction" : "Satisfaction" },
              { v: "24/7", l: "WhatsApp" },
            ].map((s) => (
              <div key={s.l} className="bg-surface-900/70 px-5 py-5">
                <p className="font-serif text-3xl text-brand-gold leading-none">{s.v}</p>
                <p className="text-[10px] tracking-[0.25em] uppercase text-neutral-500 mt-2">{s.l}</p>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* INTRO / PRÉSENTATION */}
      <section className="py-28 bg-surface-900 border-t border-white/5" data-testid="home-intro-section">
        <div className="mx-auto max-w-[1400px] px-6 md:px-10 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          <motion.figure
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.8 }}
            className="lg:col-span-6 relative aspect-[4/3] overflow-hidden border border-white/5 bg-surface-800"
          >
            <img src={INTRO_IMAGE} alt="JK Motors" loading="lazy" className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
            <figcaption className="absolute bottom-0 left-0 right-0 p-6 text-[10px] tracking-[0.3em] uppercase text-brand-gold">
              {t.home.intro.caption}
            </figcaption>
          </motion.figure>
          <div className="lg:col-span-6">
            <SectionHeader eyebrow={t.home.intro.eyebrow} title={t.home.intro.title} sub={t.home.intro.sub} />
            <ul className="mt-8 space-y-3">
              {t.home.intro.points.map((p) => (
                <li key={p} className="flex items-start gap-3 text-neutral-300">
                  <CheckCircle2 className="w-4 h-4 text-brand-gold mt-1 shrink-0" />
                  <span>{p}</span>
                </li>
              ))}
            </ul>
            <Link
              to="/a-propos"
              data-testid="intro-cta-about"
              className="inline-flex items-center gap-3 mt-10 text-xs tracking-[0.25em] uppercase text-brand-gold hover:gap-4 transition-all"
            >
              {t.home.intro.cta}
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* MÉCANIQUE */}
      <section className="py-28 bg-black border-t border-white/5 relative overflow-hidden" data-testid="home-mechanic-section">
        <div className="absolute -top-40 -right-40 w-[600px] h-[600px] rounded-full bg-brand-gold/[0.04] blur-3xl pointer-events-none" />
        <div className="mx-auto max-w-[1400px] px-6 md:px-10 relative">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-8 mb-14">
            <SectionHeader eyebrow={t.home.mechanic.eyebrow} title={t.home.mechanic.title} sub={t.home.mechanic.sub} />
            <Link
              to="/rendez-vous"
              data-testid="mechanic-cta-appointment"
              className="hidden md:inline-flex items-center gap-3 text-xs tracking-[0.25em] uppercase text-brand-gold hover:gap-4 transition-all"
            >
              {t.home.mechanic.cta}
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-white/5 border border-white/5">
            {t.home.mechanic.list.map((m, i) => {
              const Icon = MECHANIC_ICONS[m.id];
              return (
                <motion.div
                  key={m.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-60px" }}
                  transition={{ duration: 0.5, delay: (i % 4) * 0.06 }}
                  className="bg-surface-900 p-5 sm:p-7 md:p-8 group hover:bg-surface-800 transition-colors"
                  data-testid={`mechanic-item-${m.id}`}
                >
                  <Link to={`/rendez-vous?service=${m.id}`} className="block h-full">
                    <Icon className="w-6 h-6 sm:w-7 sm:h-7 text-brand-gold mb-4 sm:mb-5 group-hover:scale-110 transition-transform" strokeWidth={1.4} />
                    <h3 className="font-serif text-lg sm:text-xl leading-tight group-hover:text-brand-gold transition-colors">{m.t}</h3>
                  </Link>
                </motion.div>
              );
            })}
            <Link
              to="/rendez-vous"
              data-testid="mechanic-grid-cta"
              className="bg-brand-gold text-black p-5 sm:p-7 md:p-8 flex flex-col justify-between group hover:bg-brand-gold-light transition-colors"
            >
              <CalendarCheck className="w-7 h-7 mb-5" strokeWidth={1.4} />
              <span className="font-serif text-lg sm:text-xl leading-tight inline-flex items-center gap-3">
                {t.home.mechanic.cta}
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </span>
            </Link>
          </div>

          {/* Mécanique à domicile */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.8 }}
            className="mt-10 relative overflow-hidden border border-brand-gold/30 bg-surface-800 grid grid-cols-1 lg:grid-cols-12"
            data-testid="mechanic-home-service"
          >
            <div className="lg:col-span-5 relative min-h-[260px]">
              <img src={MECHANIC_IMAGE} alt="" loading="lazy" className="absolute inset-0 w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-r from-transparent to-surface-800/90 hidden lg:block" />
              <div className="absolute inset-0 bg-gradient-to-t from-surface-800 to-transparent lg:hidden" />
            </div>
            <div className="lg:col-span-7 p-8 md:p-12">
              <p className="overline mb-4">{t.home.mechanic.home.badge}</p>
              <div className="flex items-center gap-4 mb-4">
                <House className="w-7 h-7 text-brand-gold shrink-0" strokeWidth={1.4} />
                <h3 className="font-serif text-3xl sm:text-4xl tracking-tight leading-tight">{t.home.mechanic.home.t}</h3>
              </div>
              <p className="text-neutral-300 leading-relaxed max-w-xl">{t.home.mechanic.home.d}</p>
              <Link
                to="/rendez-vous?lieu=domicile"
                data-testid="mechanic-home-cta"
                className="inline-flex items-center gap-3 mt-8 px-7 py-4 border border-brand-gold/60 text-brand-gold hover:bg-brand-gold hover:text-black transition-colors"
              >
                {t.home.mechanic.home.cta}
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* PILLARS */}
      <section className="py-28 bg-surface-900 border-t border-white/5">
        <div className="mx-auto max-w-[1400px] px-6 md:px-10">
          <SectionHeader
            eyebrow="Confiance · Transparence · Qualité"
            title={t.home.pillars.title}
          />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-px bg-white/5 mt-16 border border-white/5">
            {[
              { ...t.home.pillars.confiance, Icon: ShieldCheck },
              { ...t.home.pillars.transparence, Icon: Eye },
              { ...t.home.pillars.qualite, Icon: Award },
            ].map((p, i) => (
              <motion.div
                key={p.t}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-80px" }}
                transition={{ duration: 0.6, delay: i * 0.1 }}
                className="bg-surface-900 p-10 md:p-12 group hover:bg-surface-800 transition-colors"
              >
                <p.Icon className="w-8 h-8 text-brand-gold mb-6 group-hover:scale-110 transition-transform" strokeWidth={1.4} />
                <h3 className="font-serif text-3xl mb-3">{p.t}</h3>
                <p className="text-neutral-400 leading-relaxed text-sm">{p.d}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* SERVICES BENTO */}
      <section className="py-28 bg-surface-900 border-t border-white/5">
        <div className="mx-auto max-w-[1400px] px-6 md:px-10">
          <SectionHeader
            eyebrow={t.home.services.eyebrow}
            title={t.home.services.title}
            sub={t.home.services.sub}
          />

          <div className="grid grid-cols-1 md:grid-cols-12 gap-5 mt-16">
            {t.services.list.map((s, i) => {
              const Icon = SERVICE_ICONS[s.id];
              const spans = [
                "md:col-span-5 md:row-span-2",
                "md:col-span-7",
                "md:col-span-4",
                "md:col-span-3",
                "md:col-span-12",
              ];
              const tall = i === 0;
              return (
                <motion.div
                  key={s.id}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-60px" }}
                  transition={{ duration: 0.55, delay: i * 0.07 }}
                  className={`${spans[i]} relative overflow-hidden border border-white/5 hover:border-brand-gold/40 bg-surface-800 p-8 md:p-10 group transition-colors`}
                  data-testid={`service-card-${s.id}`}
                >
                  <Icon className="w-7 h-7 text-brand-gold mb-6" strokeWidth={1.4} />
                  <h3 className={`font-serif ${tall ? "text-4xl" : "text-2xl"} mb-3 leading-tight`}>{s.t}</h3>
                  <p className="text-neutral-400 text-sm leading-relaxed max-w-md">{s.d}</p>
                  <Link
                    to="/services"
                    className="inline-flex items-center gap-2 mt-6 text-xs tracking-[0.2em] uppercase text-brand-gold hover:gap-3 transition-all"
                    data-testid={`service-link-${s.id}`}
                  >
                    {t.common.learnMore}
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                  {tall && (
                    <div className="absolute -bottom-10 -right-10 w-64 h-64 rounded-full bg-brand-gold/5 blur-3xl pointer-events-none" />
                  )}
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* TRANSPORT / LOGISTICS */}
      <section className="py-28 bg-black border-t border-white/5 relative overflow-hidden" data-testid="home-transport-section">
        <div className="absolute -top-40 -left-40 w-[600px] h-[600px] rounded-full bg-brand-gold/[0.04] blur-3xl pointer-events-none" />
        <div className="mx-auto max-w-[1400px] px-6 md:px-10 relative">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-8 mb-14">
            <SectionHeader
              eyebrow={t.home.transport.eyebrow}
              title={t.home.transport.title}
              sub={t.home.transport.sub}
            />
            <Link
              to="/contact"
              data-testid="transport-cta-quote"
              className="hidden md:inline-flex items-center gap-3 text-xs tracking-[0.25em] uppercase text-brand-gold hover:gap-4 transition-all"
            >
              {t.home.transport.cta}
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Hero strip image */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.8 }}
            className="relative aspect-[21/9] overflow-hidden border border-white/5 bg-surface-800"
          >
            <img
              src="https://images.pexels.com/photos/2226458/pexels-photo-2226458.jpeg?auto=compress&cs=tinysrgb&w=2000"
              alt=""
              className="w-full h-full object-cover"
              loading="lazy"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />
            <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/10 to-transparent" />

            <div className="absolute bottom-0 left-0 right-0 p-8 md:p-12 grid grid-cols-2 md:grid-cols-4 gap-px bg-white/5 mx-6 md:mx-12 mb-6 md:mb-10 max-w-3xl border border-white/10">
              {t.home.transport.stats.map((s) => (
                <div key={s.l} className="bg-black/70 backdrop-blur-md px-5 py-5">
                  <p className="font-serif text-3xl text-brand-gold leading-none">{s.v}</p>
                  <p className="text-[10px] tracking-[0.25em] uppercase text-neutral-300 mt-2">{s.l}</p>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Steps timeline */}
          <div className="mt-16 grid grid-cols-1 md:grid-cols-5 gap-px bg-white/5 border border-white/5">
            {t.home.transport.steps.map((step, i) => (
              <motion.div
                key={step.n}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.5, delay: i * 0.08 }}
                className="bg-surface-900 p-7 group hover:bg-surface-800 transition-colors relative"
                data-testid={`transport-step-${step.n}`}
              >
                <p className="font-serif text-5xl text-brand-gold/30 leading-none mb-4 group-hover:text-brand-gold/60 transition-colors">
                  {step.n}
                </p>
                <h4 className="font-serif text-xl mb-2 leading-tight">{step.t}</h4>
                <p className="text-neutral-400 text-sm leading-relaxed">{step.d}</p>
                {i < t.home.transport.steps.length - 1 && (
                  <div className="hidden md:block absolute top-9 -right-4 w-8 h-px bg-brand-gold/30" />
                )}
              </motion.div>
            ))}
          </div>

          {/* Gallery */}
          <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-3">
            {[
              {
                src: "https://images.pexels.com/photos/93398/pexels-photo-93398.jpeg?auto=compress&cs=tinysrgb&w=1400",
                label: lang === "fr" ? "Acheminement Canada" : "Canadian transport",
              },
              {
                src: "https://images.pexels.com/photos/1427107/pexels-photo-1427107.jpeg?auto=compress&cs=tinysrgb&w=1400",
                label: lang === "fr" ? "Mise en conteneur" : "Container loading",
              },
              {
                src: "https://images.pexels.com/photos/3057960/pexels-photo-3057960.jpeg?auto=compress&cs=tinysrgb&w=1400",
                label: lang === "fr" ? "Fret transatlantique" : "Transatlantic freight",
              },
            ].map((g, i) => (
              <motion.figure
                key={g.label}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.55, delay: i * 0.1 }}
                className="relative aspect-[4/3] overflow-hidden border border-white/5 group bg-surface-800"
                data-testid={`transport-gallery-${i}`}
              >
                <img
                  src={g.src}
                  alt=""
                  loading="lazy"
                  className="w-full h-full object-cover grayscale-[20%] transition-transform duration-[1400ms] group-hover:scale-110 group-hover:grayscale-0"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-transparent" />
                <figcaption className="absolute bottom-0 left-0 right-0 p-5">
                  <div className="flex items-center gap-2 text-[10px] tracking-[0.3em] uppercase">
                    <Ship className="w-3.5 h-3.5 text-brand-gold" />
                    <span className="text-brand-gold">{g.label}</span>
                  </div>
                </figcaption>
              </motion.figure>
            ))}
          </div>
        </div>
      </section>

      {/* BRIDGE */}
      <section className="relative py-32 overflow-hidden border-t border-white/5">
        <div className="absolute inset-0">
          <img src={BRIDGE_IMAGE} alt="" className="w-full h-full object-cover opacity-40" />
          <div className="absolute inset-0 bg-gradient-to-r from-surface-900 via-surface-900/85 to-surface-900/30" />
        </div>
        <div className="relative mx-auto max-w-[1400px] px-6 md:px-10 grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-7">
            <p className="overline mb-6">{t.home.bridge.eyebrow}</p>
            <h2 className="font-serif text-4xl sm:text-5xl lg:text-6xl leading-[1.05] tracking-tight max-w-2xl">
              {t.home.bridge.title}
            </h2>
            <p className="text-neutral-300 max-w-xl mt-6 leading-relaxed text-base sm:text-lg">
              {t.home.bridge.sub}
            </p>
            <Link
              to="/a-propos"
              data-testid="bridge-cta-about"
              className="inline-flex items-center gap-3 mt-10 px-7 py-4 border border-brand-gold/60 text-brand-gold hover:bg-brand-gold hover:text-black transition-colors"
            >
              {t.home.bridge.cta}
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="lg:col-span-5">
            <ul className="space-y-px bg-white/5 border border-white/5">
              {[
                { c: "Longueuil, Québec", l: lang === "fr" ? "Siège & inventaire" : "HQ & inventory" },
                { c: "Montréal", l: lang === "fr" ? "Port d'expédition" : "Departure port" },
                { c: "Pointe-Noire · Douala · Matadi", l: lang === "fr" ? "Ports d'arrivée" : "Arrival ports" },
                { c: "Kinshasa · Lubumbashi", l: lang === "fr" ? "Hubs de livraison" : "Delivery hubs" },
              ].map((row) => (
                <li key={row.c} className="bg-surface-900/90 px-6 py-5 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <MapPin className="w-4 h-4 text-brand-gold" />
                    <span className="font-medium">{row.c}</span>
                  </div>
                  <span className="text-xs uppercase tracking-[0.2em] text-neutral-500 text-right">{row.l}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="py-28 bg-surface-900 border-t border-white/5">
        <div className="mx-auto max-w-[1400px] px-6 md:px-10">
          <SectionHeader eyebrow={t.home.testimonials.eyebrow} title={t.home.testimonials.title} align="center" className="mx-auto" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-16">
            {TESTIMONIALS.map((tt, i) => (
              <motion.figure
                key={tt.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.5, delay: i * 0.08 }}
                className="p-8 bg-surface-800 border border-white/5 hover:border-brand-gold/30 transition-colors"
                data-testid={`testimonial-${i}`}
              >
                <Quote className="w-7 h-7 text-brand-gold mb-5" strokeWidth={1.2} />
                <blockquote className="text-neutral-200 leading-relaxed text-base">&ldquo;{tt.quote[lang]}&rdquo;</blockquote>
                <figcaption className="mt-6 pt-5 border-t border-white/5 flex items-center justify-between">
                  <div>
                    <p className="font-semibold">{tt.name}</p>
                    <p className="text-xs text-neutral-500 mt-0.5">{tt.role[lang]}</p>
                  </div>
                  <div className="flex gap-0.5 text-brand-gold">
                    {[...Array(5)].map((_, k) => (
                      <Star key={k} className="w-3.5 h-3.5 fill-brand-gold" />
                    ))}
                  </div>
                </figcaption>
              </motion.figure>
            ))}
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="py-28 border-t border-white/5 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-surface-900 via-black to-surface-900 pointer-events-none" />
        <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[900px] h-[900px] rounded-full bg-brand-gold/[0.05] blur-3xl pointer-events-none" />
        <div className="relative mx-auto max-w-[900px] px-6 md:px-10 text-center">
          <p className="overline mb-6">JK Motors</p>
          <h2 className="font-serif text-5xl sm:text-6xl lg:text-7xl tracking-tight leading-[1.05]">
            {t.home.finalCta.title}
          </h2>
          <p className="text-neutral-400 max-w-xl mx-auto mt-6 leading-relaxed">
            {t.home.finalCta.sub}
          </p>
          <div className="flex flex-wrap justify-center gap-4 mt-10">
            <a
              href={`https://wa.me/${CONTACT.whatsappAfriqueNum}?text=${encodeURIComponent("Bonjour JK Motors,")}`}
              target="_blank"
              rel="noreferrer"
              data-testid="final-cta-whatsapp"
              className="inline-flex items-center gap-3 px-7 py-4 bg-[#25D366] text-black font-semibold hover:bg-[#1da851] transition-colors"
            >
              {t.common.whatsappAfrique}
              <ArrowRight className="w-4 h-4" />
            </a>
            <Link
              to="/contact"
              data-testid="final-cta-quote"
              className="inline-flex items-center gap-3 px-7 py-4 bg-brand-gold text-black font-semibold hover:bg-brand-gold-light transition-colors"
            >
              {t.common.requestQuote}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
