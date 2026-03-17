import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, Leaf, X } from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import { toast } from "sonner";
import CONDITIONS_DATA from "../data/dummy_conditions.json";
import { useLanguage } from "../context/LanguageContext";
import { t } from "../translations";
import LanguageToggle from "../components/LanguageToggle";
import { useTranslatedResults } from "../hooks/useTranslatedCondition";

function HomePage() {
  const location = useLocation();
  const [searchMode, setSearchMode] = useState(location.state?.searchMode ?? false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { language } = useLanguage();
  const translatedResults = useTranslatedResults(results, language);

  // Simple fuzzy match function
  const fuzzyMatch = (query, text) => {
    const queryLower = query.toLowerCase().trim();
    const textLower = text.toLowerCase().trim();

    if (queryLower === textLower) return 1.0;
    if (textLower.includes(queryLower)) return 0.9;

    // Simple overlap score
    let matches = 0;
    const queryWords = queryLower.split(/\s+/);
    queryWords.forEach(word => {
      if (textLower.includes(word)) matches++;
    });

    return matches / queryWords.length;
  };

  const handleSearch = async (searchQuery) => {
    if (!searchQuery || searchQuery.trim().length < 2) {
      toast.error(t(language, "searchError"));
      return;
    }

    setLoading(true);
    // Simulate slight delay for natural feel
    setTimeout(() => {
      try {
        const searchResults = [];
        Object.entries(CONDITIONS_DATA).forEach(([name, data]) => {
          const score = fuzzyMatch(searchQuery, name);
          if (score > 0.4) {
            searchResults.push({
              condition_name: name,
              quick_review: data["Quick Review"] || "",
              treatment_summary: data["Treatment Summary"] || "",
              match_score: score
            });
          }
        });

        // Sort by score
        searchResults.sort((a, b) => b.match_score - a.match_score);
        const limitedResults = searchResults.slice(0, 20);

        setResults(limitedResults);

        if (limitedResults.length === 0) {
          toast.info(t(language, "noResults"));
        }
      } catch (error) {
        console.error("Search error:", error);
        toast.error(t(language, "searchFailed"));
      } finally {
        setLoading(false);
      }
    }, 300);
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter") {
      handleSearch(query);
    }
  };

  const handleConditionClick = (conditionName) => {
    navigate(`/condition/${encodeURIComponent(conditionName)}`);
  };

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Language Toggle — fixed top-right */}
      <div className="fixed top-4 right-4 z-50">
        <LanguageToggle />
      </div>

      {/* Background: Gloomy Forest - Lightened */}
      <div
        className="absolute inset-0 bg-cover bg-center z-0"
        style={{
          backgroundImage: "url('https://images.unsplash.com/photo-1448375240586-882707db888b?crop=entropy&cs=srgb&fm=jpg&q=90&w=1920')"
        }}
      >
        {/* Multi-layer dark overlay for depth - Lightened opacity */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-[#0a1a0f]/40 to-black/60"></div>
        <div className="absolute inset-0 bg-[#0d2015]/20"></div>
      </div>

      {/* Content */}
      <div className="relative z-10 h-screen overflow-hidden">
        <AnimatePresence mode="wait">
          {!searchMode ? (
            <motion.div
              key="landing"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.8 }}
              className="flex flex-col items-center justify-between h-full px-6 py-12 relative"
            >
              {/* Content stack */}
              <div className="relative z-10 flex flex-col items-center w-full max-w-5xl h-full justify-evenly">
                <motion.div
                  initial={{ opacity: 0, y: -30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2, duration: 1.2, ease: "easeOut" }}
                  className="flex flex-col items-center"
                >
                  <h1
                    className="text-7xl sm:text-8xl lg:text-[110px] font-heading text-white text-center tracking-[-0.04em] font-bold"
                    style={{
                      fontFamily: "'Outfit', sans-serif",
                      textShadow: '0 4px 50px rgba(0,0,0,0.6), 0 0 100px rgba(46,100,62,0.4)',
                    }}
                  >
                    {t(language, "appTitle")}
                  </h1>
                </motion.div>

                {/* Ayurvedic Medicine Centerpiece Image - Seamless Merge & Enhanced Visibility */}
                <motion.div
                  initial={{ opacity: 0, scale: 1.1 }}
                  animate={{
                    opacity: 1,
                    scale: 1,
                    y: [0, -10, 0]
                  }}
                  transition={{
                    opacity: { duration: 2, delay: 0.4 },
                    scale: { duration: 2, delay: 0.4 },
                    y: {
                      duration: 6,
                      repeat: Infinity,
                      ease: "easeInOut"
                    }
                  }}
                  className="relative w-full flex justify-center py-2"
                >
                  <div className="relative w-full max-w-4xl aspect-[21/9] lg:aspect-[4/1]">
                    <img
                      src="/medicine-centerpiece.jpg"
                      alt="Natural medicine herbs and bottles"
                      className="w-full h-full object-cover"
                      style={{
                        maskImage: 'radial-gradient(ellipse 70% 85% at 50% 50%, black 20%, transparent 95%)',
                        WebkitMaskImage: 'radial-gradient(ellipse 70% 85% at 50% 50%, black 20%, transparent 95%)',
                        opacity: 0.85,
                        filter: 'saturate(1.3) brightness(0.95) contrast(1.05)',
                        mixBlendMode: 'screen'
                      }}
                    />
                    {/* Atmospheric Glow Overlay */}
                    <div className="absolute inset-0 bg-radial-gradient from-emerald-500/15 via-transparent to-transparent opacity-70 pointer-events-none" />
                  </div>
                </motion.div>

                {/* Bottom Section: Subtitle & CTA */}
                <div className="flex flex-col items-center space-y-6">
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.6, duration: 1 }}
                    className="flex flex-col items-center"
                  >
                    <p
                      className="text-2xl sm:text-3xl lg:text-4xl font-heading text-white text-center tracking-[0.2em] font-medium uppercase mb-3"
                      style={{
                        fontFamily: "'Outfit', sans-serif",
                        textShadow: '0 2px 20px rgba(0,0,0,0.8)'
                      }}
                    >
                      {t(language, "appSubtitle")}
                    </p>
                    <p className="text-base sm:text-lg text-white/50 text-center max-w-xl font-light tracking-tight uppercase">
                      {t(language, "appDescription")}
                    </p>
                  </motion.div>

                  <motion.button
                    data-testid="begin-search-button"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.8, duration: 1 }}
                    whileHover={{ scale: 1.02, boxShadow: "0 0 50px rgba(46, 79, 62, 0.4)" }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setSearchMode(true)}
                    className="px-14 py-4 bg-primary/80 hover:bg-primary text-white rounded-full font-heading text-xl tracking-wide border border-white/20 backdrop-blur-md transition-all duration-500"
                  >
                    {t(language, "beginSearch")}
                  </motion.button>
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="search"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.5 }}
              className="min-h-screen py-8 px-4 sm:px-6 lg:px-8"
            >
              {/* Search Header */}
              <div className="max-w-4xl mx-auto mb-8">
                <motion.div
                  layout
                  className="bg-white/80 backdrop-blur-xl border border-white/40 shadow-lg rounded-2xl p-6"
                >
                  <div className="flex items-center gap-4">
                    <input
                      data-testid="search-input"
                      type="text"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      onKeyPress={handleKeyPress}
                      placeholder={t(language, "searchPlaceholder")}
                      className="flex-1 bg-transparent border-none outline-none text-lg placeholder:text-muted-foreground text-foreground"
                      autoFocus
                    />
                    <button
                      data-testid="search-button"
                      onClick={() => handleSearch(query)}
                      disabled={loading}
                      className="px-6 py-3 bg-primary text-white rounded-full hover:bg-primary/90 font-medium shadow-sm disabled:opacity-50"
                    >
                      {loading ? t(language, "searching") : t(language, "searchButton")}
                    </button>
                    <button
                      data-testid="close-search-button"
                      onClick={() => {
                        setSearchMode(false);
                        setQuery("");
                        setResults([]);
                      }}
                      className="p-2 rounded-full hover:bg-muted"
                    >
                      <X className="w-5 h-5 text-muted-foreground" />
                    </button>
                  </div>
                </motion.div>
              </div>

              {/* Results */}
              <div className="max-w-6xl mx-auto">
                {loading && (
                  <div className="flex justify-center items-center py-20">
                    <motion.div
                      animate={{ opacity: [0.4, 1, 0.4] }}
                      transition={{ duration: 1.5, repeat: Infinity }}
                      className="text-primary font-heading text-xl tracking-widest uppercase"
                    >
                      {t(language, "searching")}
                    </motion.div>
                  </div>
                )}

                {!loading && results.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="grid grid-cols-1 md:grid-cols-2 gap-6"
                  >
                    {translatedResults.map((result, index) => (
                      <motion.div
                        key={index}
                        data-testid={`result-card-${index}`}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.05 }}
                        whileHover={{ y: -4 }}
                        onClick={() => handleConditionClick(result.condition_name)}
                        className="bg-card border border-border/60 hover:border-primary/30 p-6 rounded-xl shadow-sm hover:shadow-soft cursor-pointer"
                      >
                        <h3 className="text-xl font-heading text-foreground mb-3">
                          {result.condition_name_display || result.condition_name}
                        </h3>
                        <p className="text-sm text-muted-foreground line-clamp-3">
                          {result.quick_review.substring(0, 150)}...
                        </p>
                        <p className="text-xs text-accent font-mono mt-3">
                          {t(language, "matchScore")}: {Math.round(result.match_score * 100)}%
                        </p>
                      </motion.div>
                    ))}
                  </motion.div>
                )}

                {!loading && results.length === 0 && query && (
                  <div className="text-center py-20">
                    <p className="text-xl text-white/80 font-heading italic">
                      {t(language, "noResults")}
                    </p>
                    <button
                      onClick={() => setQuery("")}
                      className="mt-6 px-6 py-3 bg-white/20 backdrop-blur-md text-white rounded-full hover:bg-white/30"
                    >
                      {t(language, "tryAnotherSearch")}
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

export default HomePage;
