import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, Leaf, X } from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import { toast } from "sonner";
import CONDITIONS_DATA from "../data/dummy_conditions.json";

function HomePage() {
  const location = useLocation();
  const [searchMode, setSearchMode] = useState(location.state?.searchMode ?? false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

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
      toast.error("Please enter at least 2 characters");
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
          toast.info("Nature has many secrets, but we couldn't find that one.");
        }
      } catch (error) {
        console.error("Search error:", error);
        toast.error("Search failed. Please try again.");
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
      {/* Background: Gloomy Forest */}
      <div
        className="absolute inset-0 bg-cover bg-center z-0"
        style={{
          backgroundImage: "url('https://images.unsplash.com/photo-1448375240586-882707db888b?crop=entropy&cs=srgb&fm=jpg&q=90&w=1920')"
        }}
      >
        {/* Multi-layer dark overlay for depth */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-[#0a1a0f]/60 to-black/80"></div>
        <div className="absolute inset-0 bg-[#0d2015]/30"></div>
      </div>

      {/* Content */}
      <div className="relative z-10">
        <AnimatePresence mode="wait">
          {!searchMode ? (
            <motion.div
              key="landing"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.6 }}
              className="flex flex-col items-center justify-center min-h-screen px-6 relative"
            >
              {/* Natural Medicine Centerpiece Image */}
              <motion.div
                initial={{ opacity: 0, scale: 0.85 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 1.2, ease: "easeOut" }}
                className="absolute inset-0 flex items-center justify-center pointer-events-none"
                style={{ zIndex: 0 }}
              >
                <div className="relative w-full max-w-2xl mx-auto">
                  <img
                    src="/medicine-centerpiece.jpg"
                    alt="Natural medicine herbs and bottles"
                    className="w-full h-96 object-cover"
                    style={{
                      maskImage: 'radial-gradient(ellipse 75% 65% at 50% 50%, black 25%, transparent 80%)',
                      WebkitMaskImage: 'radial-gradient(ellipse 75% 65% at 50% 50%, black 25%, transparent 80%)',
                      opacity: 0.45,
                      filter: 'saturate(1.3) brightness(0.75)'
                    }}
                  />
                  {/* Glow ring */}
                  <div
                    className="absolute inset-0"
                    style={{
                      background: 'radial-gradient(ellipse 65% 55% at 50% 50%, rgba(46,100,62,0.18) 0%, transparent 70%)'
                    }}
                  />
                </div>
              </motion.div>

              {/* Content sits above image overlay */}
              <div className="relative z-10 flex flex-col items-center">
                {/* Logo/Icon */}
                <motion.div
                  initial={{ scale: 0, rotate: -180 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
                  className="mb-8"
                >
                  <div className="w-20 h-20 rounded-full bg-primary/20 backdrop-blur-md flex items-center justify-center border-2 border-primary/40">
                    <Leaf className="w-10 h-10 text-white" strokeWidth={1.5} />
                  </div>
                </motion.div>

                {/* Title */}
                <motion.h1
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4, duration: 0.8 }}
                  className="text-4xl sm:text-5xl lg:text-6xl font-heading text-white text-center mb-2 tracking-tight"
                  style={{ textShadow: '0 2px 24px rgba(0,0,0,0.8), 0 0 60px rgba(46,100,62,0.3)' }}
                >
                  Health and Wealth
                </motion.h1>
                <motion.p
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5, duration: 0.8 }}
                  className="text-xl sm:text-2xl font-heading text-white/70 text-center mb-4 italic tracking-wide"
                  style={{ textShadow: '0 1px 12px rgba(0,0,0,0.9)' }}
                >
                  The Encyclopedia of Natural Medicine
                </motion.p>

                <motion.p
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.6, duration: 0.8 }}
                  className="text-lg sm:text-xl text-white/75 text-center mb-12 max-w-2xl"
                  style={{ textShadow: '0 1px 12px rgba(0,0,0,0.9)' }}
                >
                  Explore natural treatments and holistic remedies for 80+ health conditions
                </motion.p>

                {/* CTA Button */}
                <motion.button
                  data-testid="begin-search-button"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.8, duration: 0.8 }}
                  whileHover={{ scale: 1.05, boxShadow: "0 10px 40px rgba(46, 79, 62, 0.5)" }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setSearchMode(true)}
                  className="px-10 py-5 bg-primary text-white rounded-full font-heading text-lg shadow-soft hover:bg-primary/90 border border-primary/40 backdrop-blur-sm flex items-center gap-3"
                >
                  <Search className="w-5 h-5" />
                  Begin Your Search
                </motion.button>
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
                    <Search className="w-6 h-6 text-muted-foreground flex-shrink-0" />
                    <input
                      data-testid="search-input"
                      type="text"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      onKeyPress={handleKeyPress}
                      placeholder="Search for a condition (e.g., Acne, Diabetes, Anxiety)..."
                      className="flex-1 bg-transparent border-none outline-none text-lg placeholder:text-muted-foreground text-foreground"
                      autoFocus
                    />
                    <button
                      data-testid="search-button"
                      onClick={() => handleSearch(query)}
                      disabled={loading}
                      className="px-6 py-3 bg-primary text-white rounded-full hover:bg-primary/90 font-medium shadow-sm disabled:opacity-50"
                    >
                      {loading ? "Searching..." : "Search"}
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
                      animate={{ rotate: 360 }}
                      transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                    >
                      <Leaf className="w-12 h-12 text-primary" />
                    </motion.div>
                  </div>
                )}

                {!loading && results.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="grid grid-cols-1 md:grid-cols-2 gap-6"
                  >
                    {results.map((result, index) => (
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
                          {result.condition_name}
                        </h3>
                        <p className="text-sm text-muted-foreground line-clamp-3">
                          {result.quick_review.substring(0, 150)}...
                        </p>
                        <p className="text-xs text-accent font-mono mt-3">
                          Match: {Math.round(result.match_score * 100)}%
                        </p>
                      </motion.div>
                    ))}
                  </motion.div>
                )}

                {!loading && results.length === 0 && query && (
                  <div className="text-center py-20">
                    <p className="text-xl text-white/80 font-heading italic">
                      Nature has many secrets, but we couldn't find that one.
                    </p>
                    <button
                      onClick={() => setQuery("")}
                      className="mt-6 px-6 py-3 bg-white/20 backdrop-blur-md text-white rounded-full hover:bg-white/30"
                    >
                      Try Another Search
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
