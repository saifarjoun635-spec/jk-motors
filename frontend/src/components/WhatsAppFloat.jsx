import { useState } from "react";
import { MessageCircle, X, Phone, Mail } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { CONTACT } from "@/i18n/translations";
import { useI18n } from "@/i18n/I18nProvider";

export const WhatsAppFloat = () => {
  const [open, setOpen] = useState(false);
  const { t } = useI18n();

  const waLink = `https://wa.me/${CONTACT.whatsappAfriqueNum}?text=${encodeURIComponent(
    "Bonjour JK Motors, je vous écris depuis votre site web. "
  )}`;
  const telLink = `tel:${CONTACT.phoneCanadaTel}`;
  const mailLink = `mailto:${CONTACT.email}?subject=${encodeURIComponent("Demande JK Motors")}`;

  return (
    <div className="fixed bottom-6 right-6 z-40" data-testid="whatsapp-float-container">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="absolute bottom-20 right-0 w-72 glass-dark border border-white/10 p-5 shadow-2xl"
          >
            <p className="overline mb-3">JK Motors</p>
            <p className="text-sm text-neutral-300 mb-4 leading-relaxed">
              {t.home.finalCta.sub}
            </p>
            <div className="flex flex-col gap-2">
              <a
                href={waLink}
                target="_blank"
                rel="noreferrer"
                data-testid="whatsapp-cta-popover"
                className="flex items-center gap-3 px-4 py-3 bg-[#25D366] hover:bg-[#1da851] text-black font-semibold text-sm transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                WhatsApp · Afrique
              </a>
              <a
                href={telLink}
                data-testid="phone-cta-popover"
                className="flex items-center gap-3 px-4 py-3 border border-white/10 hover:border-brand-gold hover:text-brand-gold text-sm transition-colors"
              >
                <Phone className="w-4 h-4" />
                {CONTACT.phoneCanada} · Canada
              </a>
              <a
                href={mailLink}
                data-testid="email-cta-popover"
                className="flex items-center gap-3 px-4 py-3 border border-white/10 hover:border-brand-gold hover:text-brand-gold text-sm transition-colors break-all"
              >
                <Mail className="w-4 h-4 shrink-0" />
                {CONTACT.email}
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label="Open contact options"
        data-testid="whatsapp-float-button"
        className="relative bg-[#25D366] hover:bg-[#1da851] text-white p-4 rounded-full shadow-[0_10px_40px_rgba(37,211,102,0.35)] transition-transform hover:scale-110"
      >
        {open ? <X className="w-6 h-6" /> : <MessageCircle className="w-6 h-6" />}
        {!open && (
          <span className="absolute inset-0 rounded-full bg-[#25D366] animate-ping opacity-30" />
        )}
      </button>
    </div>
  );
};

export default WhatsAppFloat;
