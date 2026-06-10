import { useParams, Link, Navigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, Calendar, Gauge, Fuel, Cog, Palette, MessageCircle, Mail, CheckCircle2 } from "lucide-react";
import { getVehicleById } from "@/data/vehicles";
import { useI18n } from "@/i18n/I18nProvider";
import { CONTACT } from "@/i18n/translations";

const fieldLang = (v, lang) => (typeof v === "string" ? v : v?.[lang] ?? "");

export default function VehicleDetail() {
  const { id } = useParams();
  const { t, lang } = useI18n();
  const vehicle = getVehicleById(id);

  if (!vehicle) return <Navigate to="/catalogue" replace />;

  const subject = `Demande — ${vehicle.name}`;
  const body = `Bonjour Jonathan,\n\nJe suis intéressé par le véhicule suivant :\n\n• ${vehicle.name}\n• Année : ${vehicle.year}\n• Kilométrage : ${vehicle.km} km\n• Type : ${fieldLang(vehicle.type, lang)}\n• Couleur : ${fieldLang(vehicle.color, lang)}\n\nPouvez-vous me confirmer la disponibilité et m'envoyer plus de détails ?\n\nMerci.`;
  const mailto = `mailto:${CONTACT.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  const wa = `https://wa.me/${CONTACT.whatsappAfriqueNum}?text=${encodeURIComponent(`Bonjour JK Motors, je suis intéressé par ${vehicle.name} (${vehicle.year}) — ${vehicle.km} km.`)}`;

  const specs = [
    { Icon: Calendar, l: t.common.year, v: vehicle.year },
    { Icon: Gauge, l: "KM", v: `${vehicle.km.toLocaleString(lang === "fr" ? "fr-CA" : "en-CA")} km` },
    { Icon: Fuel, l: lang === "fr" ? "Carburant" : "Fuel", v: fieldLang(vehicle.fuel, lang) },
    { Icon: Cog, l: lang === "fr" ? "Transmission" : "Transmission", v: fieldLang(vehicle.transmission, lang) },
    { Icon: Palette, l: lang === "fr" ? "Couleur" : "Color", v: fieldLang(vehicle.color, lang) },
  ];

  return (
    <div className="pt-28 pb-24 bg-surface-900" data-testid="page-vehicle-detail">
      <div className="mx-auto max-w-[1400px] px-6 md:px-10">
        <Link
          to="/catalogue"
          data-testid="back-to-catalogue"
          className="inline-flex items-center gap-2 text-sm text-neutral-400 hover:text-brand-gold transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          {t.catalogue.title}
        </Link>

        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-7"
          >
            <div className="relative aspect-[16/11] overflow-hidden bg-black">
              <img src={vehicle.image} alt={vehicle.name} className="w-full h-full object-cover" />
              <div className="absolute top-5 left-5 flex flex-wrap gap-2">
                {vehicle.badges[lang].map((b) => (
                  <span key={b} className="text-[10px] tracking-[0.2em] uppercase font-semibold px-2.5 py-1 bg-brand-gold text-black">
                    {b}
                  </span>
                ))}
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="lg:col-span-5"
          >
            <p className="overline mb-3">{vehicle.brand}</p>
            <h1 className="font-serif text-4xl sm:text-5xl tracking-tight leading-[1.05]">{vehicle.name}</h1>
            <p className="text-neutral-300 leading-relaxed mt-5">{fieldLang(vehicle.summary, lang)}</p>

            <dl className="mt-8 grid grid-cols-2 gap-px bg-white/5 border border-white/5">
              {specs.map((s) => (
                <div key={s.l} className="bg-surface-800 px-5 py-5">
                  <dt className="text-[10px] tracking-[0.25em] uppercase text-neutral-500 flex items-center gap-2">
                    <s.Icon className="w-3.5 h-3.5 text-brand-gold" />
                    {s.l}
                  </dt>
                  <dd className="mt-1 text-base">{s.v}</dd>
                </div>
              ))}
              <div className="bg-surface-800 px-5 py-5 col-span-2 flex items-center justify-between">
                <dt className="text-[10px] tracking-[0.25em] uppercase text-neutral-500">Prix</dt>
                <dd className="text-brand-gold tracking-wide text-lg">{fieldLang(vehicle.price, lang)}</dd>
              </div>
            </dl>

            <div className="mt-8 space-y-2">
              {[
                lang === "fr" ? "Inspection 80 points incluse" : "80-point inspection included",
                lang === "fr" ? "Documents en règle, prêt à immatriculer" : "Clean paperwork, ready to register",
                lang === "fr" ? "Import / livraison à l'étranger possible" : "Export / overseas delivery available",
              ].map((line) => (
                <p key={line} className="flex items-center gap-3 text-sm text-neutral-300">
                  <CheckCircle2 className="w-4 h-4 text-brand-gold" />
                  {line}
                </p>
              ))}
            </div>

            <div className="mt-10 flex flex-col sm:flex-row gap-3">
              <a
                href={wa}
                target="_blank"
                rel="noreferrer"
                data-testid="vehicle-cta-whatsapp"
                className="flex-1 inline-flex items-center justify-center gap-3 px-6 py-4 bg-[#25D366] text-black font-semibold hover:bg-[#1da851] transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                {t.common.sendOnWhatsapp}
              </a>
              <a
                href={mailto}
                data-testid="vehicle-cta-email"
                className="flex-1 inline-flex items-center justify-center gap-3 px-6 py-4 bg-brand-gold text-black font-semibold hover:bg-brand-gold-light transition-colors"
              >
                <Mail className="w-4 h-4" />
                {t.common.sendByEmail}
              </a>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
