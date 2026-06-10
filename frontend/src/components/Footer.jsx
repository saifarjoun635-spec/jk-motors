import { Link } from "react-router-dom";
import { Mail, Phone, MapPin, MessageCircle } from "lucide-react";
import { useI18n } from "@/i18n/I18nProvider";
import { CONTACT } from "@/i18n/translations";

export const Footer = () => {
  const { t } = useI18n();
  const year = new Date().getFullYear();

  return (
    <footer className="relative bg-surface-900 border-t border-white/5 pt-24 pb-10 overflow-hidden" data-testid="site-footer">
      {/* Watermark */}
      <div aria-hidden className="absolute -bottom-12 left-0 right-0 select-none pointer-events-none">
        <div className="font-serif text-[18vw] leading-none tracking-tighter text-white/[0.03] text-center whitespace-nowrap">
          JK MOTORS
        </div>
      </div>

      <div className="relative mx-auto max-w-[1400px] px-6 md:px-10 grid grid-cols-1 md:grid-cols-12 gap-12">
        <div className="md:col-span-5">
          <div className="font-serif text-3xl mb-3">
            <span className="text-gold-gradient">JK</span> Motors
          </div>
          <p className="text-neutral-400 max-w-md leading-relaxed mb-6 text-sm">
            {t.footer.tagline}
          </p>
          <p className="overline mb-3">{t.footer.newsletter}</p>
          <p className="text-neutral-500 text-xs mb-4 max-w-sm">{t.footer.newsletterSub}</p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const v = e.currentTarget.email.value;
              if (v) window.location.href = `mailto:${CONTACT.email}?subject=Newsletter%20JK%20Motors&body=Bonjour,%20je%20souhaite%20m'inscrire%20à%20la%20newsletter%20avec%20l'adresse%20:%20${encodeURIComponent(v)}`;
            }}
            className="flex border border-white/10 focus-within:border-brand-gold transition-colors"
            data-testid="footer-newsletter-form"
          >
            <input
              type="email"
              name="email"
              required
              placeholder={t.footer.yourEmail}
              className="flex-1 bg-transparent px-4 py-3 text-sm focus:outline-none placeholder:text-neutral-600"
              data-testid="footer-newsletter-input"
            />
            <button
              type="submit"
              className="bg-brand-gold text-black text-xs font-semibold tracking-[0.2em] uppercase px-5 hover:bg-brand-gold-light transition-colors"
              data-testid="footer-newsletter-submit"
            >
              {t.footer.subscribe}
            </button>
          </form>
        </div>

        <div className="md:col-span-3">
          <p className="overline mb-4">{t.footer.navigation}</p>
          <ul className="space-y-3 text-sm">
            <li><Link to="/catalogue" className="text-neutral-300 hover:text-brand-gold transition-colors" data-testid="footer-link-catalogue">{t.nav.catalogue}</Link></li>
            <li><Link to="/services" className="text-neutral-300 hover:text-brand-gold transition-colors" data-testid="footer-link-services">{t.nav.services}</Link></li>
            <li><Link to="/a-propos" className="text-neutral-300 hover:text-brand-gold transition-colors" data-testid="footer-link-about">{t.nav.about}</Link></li>
            <li><Link to="/journal" className="text-neutral-300 hover:text-brand-gold transition-colors" data-testid="footer-link-blog">{t.nav.blog}</Link></li>
            <li><Link to="/contact" className="text-neutral-300 hover:text-brand-gold transition-colors" data-testid="footer-link-contact">{t.nav.contact}</Link></li>
          </ul>
        </div>

        <div className="md:col-span-4">
          <p className="overline mb-4">{t.footer.contact}</p>
          <ul className="space-y-4 text-sm">
            <li className="flex items-start gap-3">
              <Phone className="w-4 h-4 text-brand-gold mt-1 shrink-0" />
              <a href={`tel:${CONTACT.phoneCanadaTel}`} className="text-neutral-300 hover:text-brand-gold transition-colors" data-testid="footer-phone-canada">
                {CONTACT.phoneCanada} <span className="text-neutral-600">· Canada</span>
              </a>
            </li>
            <li className="flex items-start gap-3">
              <MessageCircle className="w-4 h-4 text-brand-gold mt-1 shrink-0" />
              <a href={`https://wa.me/${CONTACT.whatsappAfriqueNum}`} target="_blank" rel="noreferrer" className="text-neutral-300 hover:text-brand-gold transition-colors" data-testid="footer-whatsapp-afrique">
                {CONTACT.whatsappAfrique} <span className="text-neutral-600">· WhatsApp Afrique</span>
              </a>
            </li>
            <li className="flex items-start gap-3">
              <Mail className="w-4 h-4 text-brand-gold mt-1 shrink-0" />
              <a href={`mailto:${CONTACT.email}`} className="text-neutral-300 hover:text-brand-gold transition-colors break-all" data-testid="footer-email">
                {CONTACT.email}
              </a>
            </li>
            <li className="flex items-start gap-3">
              <MapPin className="w-4 h-4 text-brand-gold mt-1 shrink-0" />
              <span className="text-neutral-300">{CONTACT.city}</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="relative mt-16 pt-8 border-t border-white/5 mx-auto max-w-[1400px] px-6 md:px-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-xs text-neutral-500">
        <p>© {year} JK Motors. {t.footer.rights}</p>
        <p className="tracking-[0.3em] uppercase text-brand-gold/70">
          Confiance · Transparence · Qualité
        </p>
      </div>
    </footer>
  );
};

export default Footer;
