import { Link } from "react-router-dom";

export const Logo = ({ className = "", variant = "default" }) => {
  return (
    <Link
      to="/"
      data-testid="brand-logo"
      aria-label="JK Motors home"
      className={`flex items-center gap-3 group ${className}`}
    >
      <img
        src="/jk-motors-logo.png"
        alt="JK Motors — La route commence ici"
        className={`block w-auto ${variant === "large" ? "h-32 sm:h-40" : "h-20 sm:h-24"} transition-transform duration-500 group-hover:scale-[1.03]`}
      />
    </Link>
  );
};

export default Logo;
