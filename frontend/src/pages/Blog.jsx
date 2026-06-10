import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { useI18n } from "@/i18n/I18nProvider";
import { blogPosts } from "@/data/blog";
import { SectionHeader } from "@/components/SectionHeader";
import { ArrowUpRight } from "lucide-react";

const dateFmt = (d, lang) =>
  new Date(d).toLocaleDateString(lang === "fr" ? "fr-CA" : "en-CA", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });

export default function Blog() {
  const { t, lang } = useI18n();
  const [hero, ...rest] = blogPosts;

  return (
    <div className="pt-32 pb-24 bg-surface-900" data-testid="page-blog">
      <div className="mx-auto max-w-[1400px] px-6 md:px-10">
        <SectionHeader eyebrow="JK Motors · Journal" title={t.blog.title} sub={t.blog.sub} />

        {/* Featured */}
        <Link
          to={`/journal/${hero.id}`}
          data-testid={`blog-hero-${hero.id}`}
          className="block mt-16 group"
        >
          <motion.article
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-8 border border-white/5 hover:border-brand-gold/40 transition-colors bg-surface-800 overflow-hidden"
          >
            <div className="lg:col-span-7 relative aspect-[16/10] overflow-hidden bg-black">
              <img
                src={hero.cover}
                alt=""
                className="w-full h-full object-cover transition-transform duration-[1400ms] group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-black/40 to-transparent" />
            </div>
            <div className="lg:col-span-5 p-8 md:p-12 flex flex-col justify-center">
              <div className="flex items-center gap-3 text-[10px] tracking-[0.25em] uppercase text-neutral-500">
                <span className="text-brand-gold">{hero.category[lang]}</span>
                <span>·</span>
                <span>{dateFmt(hero.date, lang)}</span>
                <span>·</span>
                <span>{hero.readingTime} {t.blog.readingTime}</span>
              </div>
              <h3 className="font-serif text-3xl sm:text-4xl mt-5 leading-tight">{hero.title[lang]}</h3>
              <p className="text-neutral-400 mt-4 leading-relaxed">{hero.excerpt[lang]}</p>
              <span className="mt-8 inline-flex items-center gap-2 text-brand-gold text-xs tracking-[0.2em] uppercase">
                {t.common.readMore} <ArrowUpRight className="w-4 h-4" />
              </span>
            </div>
          </motion.article>
        </Link>

        {/* Grid */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-6">
          {rest.map((p, i) => (
            <Link key={p.id} to={`/journal/${p.id}`} data-testid={`blog-card-${p.id}`} className="group">
              <motion.article
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                className="bg-surface-800 border border-white/5 hover:border-brand-gold/40 transition-colors h-full flex flex-col"
              >
                <div className="relative aspect-[16/10] overflow-hidden bg-black">
                  <img src={p.cover} alt="" className="w-full h-full object-cover transition-transform duration-[1400ms] group-hover:scale-105" />
                </div>
                <div className="p-7 flex flex-col flex-1">
                  <div className="flex items-center gap-3 text-[10px] tracking-[0.25em] uppercase text-neutral-500">
                    <span className="text-brand-gold">{p.category[lang]}</span>
                    <span>·</span>
                    <span>{dateFmt(p.date, lang)}</span>
                  </div>
                  <h3 className="font-serif text-2xl mt-3 leading-tight">{p.title[lang]}</h3>
                  <p className="text-neutral-400 mt-3 text-sm leading-relaxed">{p.excerpt[lang]}</p>
                  <span className="mt-6 inline-flex items-center gap-2 text-brand-gold text-xs tracking-[0.2em] uppercase">
                    {t.common.readMore} <ArrowUpRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </motion.article>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
