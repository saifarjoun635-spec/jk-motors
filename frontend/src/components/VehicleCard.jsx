import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowUpRight, Gauge, Calendar, Fuel } from "lucide-react";
import { useI18n } from "@/i18n/I18nProvider";

const fieldLang = (v, lang) => (typeof v === "string" ? v : v?.[lang] ?? "");

export const VehicleCard = ({ vehicle, index = 0 }) => {
  const { t, lang } = useI18n();
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.5, delay: 0.05 * (index % 6) }}
      className="group relative bg-surface-800 border border-white/5 hover:border-brand-gold/40 transition-all duration-500 hover:-translate-y-1 hover:shadow-[0_20px_60px_-20px_rgba(212,175,55,0.25)]"
      data-testid={`vehicle-card-${vehicle.id}`}
    >
      <Link to={`/catalogue/${vehicle.id}`} className="block">
        <div className="relative aspect-[16/10] overflow-hidden bg-black">
          <img
            src={vehicle.image}
            alt={vehicle.name}
            loading="lazy"
            className="w-full h-full object-cover transition-transform duration-[1400ms] group-hover:scale-110"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />
          <div className="absolute top-4 left-4 flex flex-wrap gap-2">
            {vehicle.badges[lang].map((b) => (
              <span key={b} className="text-[10px] tracking-[0.2em] uppercase font-semibold px-2.5 py-1 bg-brand-gold text-black">
                {b}
              </span>
            ))}
          </div>
          <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between">
            <div>
              <p className="text-[10px] tracking-[0.3em] uppercase text-brand-gold/80 mb-1">{vehicle.brand}</p>
              <h3 className="font-serif text-2xl leading-tight">{vehicle.name}</h3>
            </div>
            <span className="rounded-full bg-white/10 backdrop-blur-md border border-white/20 p-2 group-hover:bg-brand-gold group-hover:text-black group-hover:border-brand-gold transition-colors">
              <ArrowUpRight className="w-4 h-4" />
            </span>
          </div>
        </div>

        <div className="p-6 grid grid-cols-3 gap-4 text-xs text-neutral-400 border-t border-white/5">
          <div className="flex items-center gap-2">
            <Calendar className="w-3.5 h-3.5 text-brand-gold" />
            <span>{vehicle.year}</span>
          </div>
          <div className="flex items-center gap-2">
            <Gauge className="w-3.5 h-3.5 text-brand-gold" />
            <span>{vehicle.km.toLocaleString(lang === "fr" ? "fr-CA" : "en-CA")} km</span>
          </div>
          <div className="flex items-center gap-2">
            <Fuel className="w-3.5 h-3.5 text-brand-gold" />
            <span>{fieldLang(vehicle.fuel, lang)}</span>
          </div>
        </div>

        <div className="px-6 pb-6 flex items-center justify-between text-sm">
          <span className="text-neutral-500">{fieldLang(vehicle.type, lang)}</span>
          <span className="text-brand-gold tracking-wide">{fieldLang(vehicle.price, lang)}</span>
        </div>
      </Link>
    </motion.div>
  );
};

export default VehicleCard;
