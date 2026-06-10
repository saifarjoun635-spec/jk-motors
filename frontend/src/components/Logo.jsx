import { Link } from "react-router-dom";

export const Logo = ({ className = "" }) => {
  return (
    <Link to="/" data-testid="brand-logo" aria-label="JK Motors home" className={`flex items-baseline gap-2 group ${className}`}>
      <span className="font-serif text-3xl sm:text-4xl font-medium tracking-tight leading-none">
        <span className="text-gold-gradient">JK</span>
        <span className="text-white"> Motors</span>
      </span>
      <span className="hidden sm:inline text-[10px] tracking-[0.32em] uppercase text-brand-gold/70 font-sans">— La route commence ici</span>
    </Link>
  );
};

export default Logo;
