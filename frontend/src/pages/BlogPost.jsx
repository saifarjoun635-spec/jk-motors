import { Link, useParams, Navigate } from "react-router-dom";
import { motion } from "framer-motion";
import { useI18n } from "@/i18n/I18nProvider";
import { getPostById, blogPosts } from "@/data/blog";
import { ArrowRight } from "lucide-react";

const dateFmt = (d, lang) =>
  new Date(d).toLocaleDateString(lang === "fr" ? "fr-CA" : "en-CA", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });

const renderParagraph = (text, k) => {
  // very simple bold parser for **...**
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return (
    <p key={k} className="text-neutral-300 leading-relaxed text-base sm:text-lg mb-6">
      {parts.map((p, i) =>
        p.startsWith("**") && p.endsWith("**") ? (
          <strong key={i} className="text-white font-semibold">
            {p.slice(2, -2)}
          </strong>
        ) : (
          <span key={i}>{p}</span>
        )
      )}
    </p>
  );
};

export default function BlogPost() {
  const { id } = useParams();
  const { t, lang } = useI18n();
  const post = getPostById(id);

  if (!post) return <Navigate to="/journal" replace />;

  const others = blogPosts.filter((p) => p.id !== post.id).slice(0, 2);

  return (
    <article className="pt-28 pb-24 bg-surface-900" data-testid="page-blog-post">
      <div className="mx-auto max-w-[920px] px-6 md:px-10">
        <Link to="/journal" data-testid="back-to-blog" className="text-sm text-neutral-400 hover:text-brand-gold transition-colors">
          {t.blog.backToBlog}
        </Link>

        <header className="mt-10">
          <div className="flex items-center gap-3 text-[10px] tracking-[0.25em] uppercase text-neutral-500">
            <span className="text-brand-gold">{post.category[lang]}</span>
            <span>·</span>
            <span>{dateFmt(post.date, lang)}</span>
            <span>·</span>
            <span>{post.readingTime} {t.blog.readingTime}</span>
          </div>
          <motion.h1
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="font-serif text-4xl sm:text-5xl lg:text-6xl tracking-tight mt-5 leading-[1.05]"
          >
            {post.title[lang]}
          </motion.h1>
        </header>

        <motion.div
          initial={{ opacity: 0, scale: 1.04 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.2 }}
          className="relative aspect-[16/9] overflow-hidden bg-black mt-10 mb-12"
        >
          <img src={post.cover} alt="" className="w-full h-full object-cover" />
        </motion.div>

        <div className="prose-invert">
          {post.body[lang].map((paragraph, i) => renderParagraph(paragraph, i))}
        </div>

        <div className="gold-divider my-16" />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {others.map((p) => (
            <Link key={p.id} to={`/journal/${p.id}`} data-testid={`related-post-${p.id}`} className="group">
              <div className="p-6 bg-surface-800 border border-white/5 hover:border-brand-gold/40 transition-colors">
                <p className="overline mb-2">{p.category[lang]}</p>
                <h4 className="font-serif text-xl leading-tight group-hover:text-brand-gold transition-colors">{p.title[lang]}</h4>
                <span className="mt-4 inline-flex items-center gap-2 text-brand-gold text-xs tracking-[0.2em] uppercase">
                  {t.common.readMore} <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </article>
  );
}
