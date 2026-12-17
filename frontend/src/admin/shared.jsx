// Éléments communs de l'espace admin JK Motors.
import { translations } from "@/i18n/translations";
import { useEffect } from "react";
import { X } from "lucide-react";

const fr = translations.fr;

export const SERVICE_LABELS = {
  ...Object.fromEntries(fr.home.mechanic.list.map((s) => [s.id, s.t])),
  autre: "Autre / à préciser",
};

export const APPT_STATUS = {
  en_attente: { label: "À confirmer", cls: "bg-amber-400/15 text-amber-300 border-amber-400/30", dot: "bg-amber-300" },
  confirme: { label: "Confirmé", cls: "bg-emerald-400/15 text-emerald-300 border-emerald-400/30", dot: "bg-emerald-300" },
  termine: { label: "Terminé", cls: "bg-sky-400/15 text-sky-300 border-sky-400/30", dot: "bg-sky-300" },
  annule: { label: "Annulé", cls: "bg-neutral-500/15 text-neutral-400 border-neutral-500/30", dot: "bg-neutral-500" },
  absent: { label: "Absent", cls: "bg-red-400/15 text-red-300 border-red-400/30", dot: "bg-red-300" },
};

export const LEAD_STATUS = {
  nouveau: { label: "Nouveau", cls: "bg-brand-gold/15 text-brand-gold border-brand-gold/40", dot: "bg-brand-gold" },
  en_cours: { label: "En cours", cls: "bg-sky-400/15 text-sky-300 border-sky-400/30", dot: "bg-sky-300" },
  gagne: { label: "Gagné", cls: "bg-emerald-400/15 text-emerald-300 border-emerald-400/30", dot: "bg-emerald-300" },
  perdu: { label: "Perdu", cls: "bg-neutral-500/15 text-neutral-400 border-neutral-500/30", dot: "bg-neutral-500" },
};

export const LEAD_SOURCES = { contact: "Formulaire contact", vehicule: "Fiche véhicule", transport: "Transport", autre: "Autre" };

export const Badge = ({ status, map }) => {
  const s = map[status] || { label: status, cls: "border-white/10 text-neutral-300" };
  return <span className={`inline-flex items-center px-2 py-0.5 text-[11px] tracking-wide border ${s.cls}`}>{s.label}</span>;
};

export function fmtDate(d, opts = { weekday: "short", day: "numeric", month: "short" }) {
  if (!d) return "";
  const [y, m, day] = d.slice(0, 10).split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, day, 12)).toLocaleDateString("fr-CA", { timeZone: "UTC", ...opts });
}

export function fmtDateTime(iso) {
  return new Date(iso).toLocaleString("fr-CA", {
    timeZone: "America/Toronto", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit",
  });
}

export function todayStr(offset = 0) {
  const d = new Date(Date.now() + offset * 86400000);
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Toronto", year: "numeric", month: "2-digit", day: "2-digit" }).format(d);
}

export function addDays(dateStr, n) {
  const [y, m, d] = dateStr.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10);
}

export function mondayOf(dateStr) {
  const [y, m, d] = dateStr.split("-").map(Number);
  const dow = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  return addDays(dateStr, -((dow + 6) % 7));
}

export const phoneDigits = (p) => (p || "").replace(/\D/g, "");
export const waLink = (p, text = "") => {
  let d = phoneDigits(p);
  if (d.length === 10) d = "1" + d;
  return `https://wa.me/${d}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
};

export function downloadCsv(filename, rows, columns) {
  const esc = (v) => {
    const s = v === null || v === undefined ? "" : String(v);
    return /[",\n;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const lines = [columns.map((c) => esc(c.label)).join(",")];
  for (const r of rows) lines.push(columns.map((c) => esc(typeof c.value === "function" ? c.value(r) : r[c.value])).join(","));
  const blob = new Blob(["\ufeff" + lines.join("\n")], { type: "text/csv;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

export const Card = ({ className = "", children }) => (
  <div className={`bg-surface-800 border border-white/5 ${className}`}>{children}</div>
);

export const PageTitle = ({ eyebrow, title, children }) => (
  <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-8">
    <div>
      {eyebrow && <p className="overline mb-2">{eyebrow}</p>}
      <h1 className="font-serif text-4xl tracking-tight">{title}</h1>
    </div>
    {children && <div className="flex flex-wrap gap-2">{children}</div>}
  </div>
);

export const Btn = ({ variant = "ghost", className = "", ...props }) => {
  const v = {
    gold: "bg-brand-gold text-black font-semibold hover:bg-brand-gold-light",
    ghost: "border border-white/15 text-neutral-200 hover:border-brand-gold hover:text-brand-gold",
    danger: "border border-red-400/30 text-red-300 hover:bg-red-400/10",
  }[variant];
  return <button className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm transition-colors disabled:opacity-40 ${v} ${className}`} {...props} />;
};

export const inputCls =
  "w-full [color-scheme:dark] bg-surface-900 border border-white/10 focus:border-brand-gold px-3 py-2.5 text-sm outline-none transition-colors placeholder:text-neutral-600";

export const Drawer = ({ open, onClose, title, children }) => {
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  return !open ? null : (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="absolute inset-0 bg-black/70" onClick={onClose} />
      <div className="relative w-full max-w-lg h-full overflow-y-auto bg-surface-900 border-l border-white/10 p-6 md:p-8" data-testid="admin-drawer">
        <div className="flex items-start justify-between gap-4 mb-6">
          <div>{title}</div>
          <button onClick={onClose} className="p-2 text-neutral-400 hover:text-white" aria-label="Fermer">
            <X className="w-5 h-5" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
};

export const Empty = ({ children }) => <p className="text-sm text-neutral-500 py-10 text-center">{children}</p>;
