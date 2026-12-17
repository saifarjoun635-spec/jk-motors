import { useEffect, useState } from "react";
import { NavLink, Link, useLocation } from "react-router-dom";
import { Menu, X, Globe } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Logo } from "./Logo";
import { useI18n } from "@/i18n/I18nProvider";

export const Navbar = () => {
  const { t, lang, setLang } = useI18n();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const links = [
    { to: "/", label: t.nav.home, testid: "nav-link-home" },
    { to: "/catalogue", label: t.nav.catalogue, testid: "nav-link-catalogue" },
    { to: "/services", label: t.nav.services, testid: "nav-link-services" },
    { to: "/rendez-vous", label: t.nav.booking, testid: "nav-link-booking" },
    { to: "/a-propos", label: t.nav.about, testid: "nav-link-about" },
    { to: "/journal", label: t.nav.blog, testid: "nav-link-blog" },
    { to: "/contact", label: t.nav.contact, testid: "nav-link-contact" },
  ];

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        scrolled ? "glass-dark gold-border-bottom" : "bg-transparent"
      }`}
      data-testid="site-navbar"
    >
      <div className="mx-auto max-w-[1400px] px-6 md:px-10 h-28 flex items-center justify-between">
        <Logo />

        <nav className="hidden lg:flex items-center gap-1" aria-label="Primary">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.to === "/"}
              data-testid={l.testid}
              className={({ isActive }) =>
                `relative px-4 py-2 text-sm tracking-wide transition-colors ${
                  isActive ? "text-brand-gold" : "text-neutral-300 hover:text-white"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span>{l.label}</span>
                  {isActive && (
                    <motion.span
                      layoutId="nav-underline"
                      className="absolute left-3 right-3 -bottom-0.5 h-px bg-brand-gold"
                    />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setLang(lang === "fr" ? "en" : "fr")}
            data-testid="lang-toggle"
            aria-label="Toggle language"
            className="hidden sm:flex items-center gap-2 text-xs tracking-[0.2em] uppercase border border-white/10 px-3 py-2 hover:border-brand-gold hover:text-brand-gold transition-colors"
          >
            <Globe className="w-3.5 h-3.5" />
            <span className={lang === "fr" ? "text-brand-gold" : ""}>FR</span>
            <span className="text-neutral-600">/</span>
            <span className={lang === "en" ? "text-brand-gold" : ""}>EN</span>
          </button>

          <Link
            to="/contact"
            data-testid="nav-cta-quote"
            className="hidden md:inline-flex items-center px-5 py-2.5 bg-brand-gold text-black text-sm font-semibold tracking-wide hover:bg-brand-gold-light transition-colors"
          >
            {t.nav.quote}
          </Link>

          <button
            type="button"
            className="lg:hidden p-2 text-white"
            onClick={() => setOpen((o) => !o)}
            data-testid="mobile-menu-toggle"
            aria-label="Toggle menu"
          >
            {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25 }}
            className="lg:hidden glass-dark border-t border-white/5 overflow-hidden"
            data-testid="mobile-menu"
          >
            <div className="px-6 py-6 flex flex-col gap-1">
              {links.map((l) => (
                <NavLink
                  key={l.to}
                  to={l.to}
                  end={l.to === "/"}
                  data-testid={`${l.testid}-mobile`}
                  className={({ isActive }) =>
                    `px-2 py-3 text-base border-b border-white/5 ${
                      isActive ? "text-brand-gold" : "text-neutral-200"
                    }`
                  }
                >
                  {l.label}
                </NavLink>
              ))}
              <div className="flex items-center gap-3 pt-4">
                <button
                  onClick={() => setLang(lang === "fr" ? "en" : "fr")}
                  data-testid="lang-toggle-mobile"
                  className="flex-1 flex items-center justify-center gap-2 text-xs tracking-[0.2em] uppercase border border-white/10 px-3 py-3 hover:border-brand-gold hover:text-brand-gold transition-colors"
                >
                  <Globe className="w-3.5 h-3.5" />
                  <span className={lang === "fr" ? "text-brand-gold" : ""}>FR</span>
                  <span className="text-neutral-600">/</span>
                  <span className={lang === "en" ? "text-brand-gold" : ""}>EN</span>
                </button>
                <Link
                  to="/contact"
                  data-testid="nav-cta-quote-mobile"
                  className="flex-1 inline-flex items-center justify-center px-5 py-3 bg-brand-gold text-black text-sm font-semibold tracking-wide"
                >
                  {t.nav.quote}
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};

export default Navbar;
