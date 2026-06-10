import { motion } from "framer-motion";

export const SectionHeader = ({ eyebrow, title, sub, align = "left", className = "" }) => {
  return (
    <div className={`${align === "center" ? "text-center mx-auto" : "text-left"} max-w-3xl ${className}`}>
      {eyebrow && (
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.5 }}
          className="overline mb-4"
        >
          {eyebrow}
        </motion.p>
      )}
      <motion.h2
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.6, delay: 0.05 }}
        className="font-serif text-4xl sm:text-5xl lg:text-6xl tracking-tight leading-[1.05] font-medium"
      >
        {title}
      </motion.h2>
      {sub && (
        <motion.p
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="text-neutral-400 text-base sm:text-lg leading-relaxed mt-5 max-w-2xl"
        >
          {sub}
        </motion.p>
      )}
    </div>
  );
};

export default SectionHeader;
