import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { useI18n } from "@/i18n/I18nProvider";
import { vehicles, getBrands, getTypes } from "@/data/vehicles";
import { VehicleCard } from "@/components/VehicleCard";
import { SectionHeader } from "@/components/SectionHeader";

export default function Catalogue() {
  const { t, lang } = useI18n();
  const [brand, setBrand] = useState("ALL");
  const [type, setType] = useState("ALL");

  const types = useMemo(() => getTypes(lang), [lang]);
  const brands = useMemo(() => getBrands(), []);

  const filtered = vehicles.filter((v) => {
    const vType = typeof v.type === "string" ? v.type : v.type[lang];
    if (brand !== "ALL" && v.brand !== brand) return false;
    if (type !== "ALL" && vType !== type) return false;
    return true;
  });

  return (
    <div className="pt-32 pb-24 bg-surface-900" data-testid="page-catalogue">
      <div className="mx-auto max-w-[1400px] px-6 md:px-10">
        <SectionHeader eyebrow="Inventaire" title={t.catalogue.title} sub={t.catalogue.sub} />

        {/* Filters */}
        <div className="mt-12 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="flex flex-wrap items-center gap-3">
            <p className="overline mr-2">{t.common.filterBy}</p>

            <div className="flex flex-wrap gap-2" data-testid="catalogue-filter-brand-group">
              <button
                onClick={() => setBrand("ALL")}
                data-testid="filter-brand-all"
                className={`text-xs tracking-[0.2em] uppercase px-3 py-2 border transition-colors ${
                  brand === "ALL"
                    ? "border-brand-gold text-brand-gold"
                    : "border-white/10 text-neutral-400 hover:text-white"
                }`}
              >
                {t.common.brand} — {t.common.all}
              </button>
              {brands.map((b) => (
                <button
                  key={b}
                  onClick={() => setBrand(b)}
                  data-testid={`filter-brand-${b.replace(/\s+/g, "-").toLowerCase()}`}
                  className={`text-xs tracking-[0.15em] uppercase px-3 py-2 border transition-colors ${
                    brand === b
                      ? "border-brand-gold text-brand-gold"
                      : "border-white/10 text-neutral-400 hover:text-white"
                  }`}
                >
                  {b}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2" data-testid="catalogue-filter-type-group">
          <button
            onClick={() => setType("ALL")}
            data-testid="filter-type-all"
            className={`text-xs tracking-[0.2em] uppercase px-3 py-2 border transition-colors ${
              type === "ALL"
                ? "border-brand-gold text-brand-gold"
                : "border-white/10 text-neutral-400 hover:text-white"
            }`}
          >
            {t.common.type} — {t.common.all}
          </button>
          {types.map((tp) => (
            <button
              key={tp}
              onClick={() => setType(tp)}
              data-testid={`filter-type-${tp.replace(/\s+/g, "-").toLowerCase()}`}
              className={`text-xs tracking-[0.15em] uppercase px-3 py-2 border transition-colors ${
                type === tp
                  ? "border-brand-gold text-brand-gold"
                  : "border-white/10 text-neutral-400 hover:text-white"
              }`}
            >
              {tp}
            </button>
          ))}
          {(brand !== "ALL" || type !== "ALL") && (
            <button
              onClick={() => {
                setBrand("ALL");
                setType("ALL");
              }}
              data-testid="filter-reset"
              className="text-xs tracking-[0.2em] uppercase px-3 py-2 border border-brand-gold/40 text-brand-gold hover:bg-brand-gold hover:text-black transition-colors ml-2"
            >
              {t.common.reset}
            </button>
          )}
        </div>

        <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6" data-testid="catalogue-grid">
          {filtered.map((v, i) => (
            <VehicleCard key={v.id} vehicle={v} index={i} />
          ))}
        </div>

        {filtered.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mt-20 p-16 text-center border border-white/10 bg-surface-800"
            data-testid="catalogue-empty"
          >
            <p className="font-serif text-3xl mb-3">{t.common.noResults}</p>
            <button
              onClick={() => {
                setBrand("ALL");
                setType("ALL");
              }}
              className="text-brand-gold text-sm tracking-[0.2em] uppercase mt-4"
            >
              {t.common.reset}
            </button>
          </motion.div>
        )}
      </div>
    </div>
  );
}
