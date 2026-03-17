import { motion } from "framer-motion";
import { useLanguage } from "../context/LanguageContext";

export default function LanguageToggle() {
  const { language, setLanguage } = useLanguage();
  const isKannada = language === "kn";

  return (
    <div
      className="flex items-center gap-1 bg-black/30 backdrop-blur-md border border-white/20 rounded-full p-1 select-none"
      style={{ boxShadow: "0 2px 16px rgba(0,0,0,0.3)" }}
    >
      {/* English pill */}
      <button
        onClick={() => setLanguage("en")}
        className="relative px-3 py-1 text-xs font-semibold rounded-full transition-colors duration-200 z-10"
        style={{
          color: !isKannada ? "#fff" : "rgba(255,255,255,0.5)",
          fontFamily: "inherit",
        }}
      >
        {!isKannada && (
          <motion.div
            layoutId="lang-pill"
            className="absolute inset-0 rounded-full bg-primary"
            style={{ zIndex: -1 }}
            transition={{ type: "spring", stiffness: 400, damping: 30 }}
          />
        )}
        English
      </button>

      {/* Kannada pill */}
      <button
        onClick={() => setLanguage("kn")}
        className="relative px-3 py-1 text-xs font-semibold rounded-full transition-colors duration-200 z-10"
        style={{
          color: isKannada ? "#fff" : "rgba(255,255,255,0.5)",
          fontFamily: "inherit",
        }}
      >
        {isKannada && (
          <motion.div
            layoutId="lang-pill"
            className="absolute inset-0 rounded-full bg-primary"
            style={{ zIndex: -1 }}
            transition={{ type: "spring", stiffness: 400, damping: 30 }}
          />
        )}
        ಕನ್ನಡ
      </button>
    </div>
  );
}
