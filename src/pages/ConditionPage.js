import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, Leaf } from "lucide-react";
import { toast } from "sonner";
import CONDITIONS_DATA from "../data/dummy_conditions.json";
import { useLanguage } from "../context/LanguageContext";
import { t } from "../translations";
import LanguageToggle from "../components/LanguageToggle";
import { useTranslatedCondition } from "../hooks/useTranslatedCondition";

// Function to structure content for better readability
const structureContent = (content) => {
  if (!content) return [];
  const parts = content.split(/•/).filter(part => part.trim());
  const structured = [];
  parts.forEach((part) => {
    const trimmed = part.trim();
    const sectionMatch = trimmed.match(/^([A-Z][A-Z\s]+)\s+(.+)$/s);
    const titleCaseMatch = trimmed.match(/^([A-Z][a-zA-Z\s]+)\s*\n(.+)$/s);
    if (sectionMatch && sectionMatch[1].length < 50) {
      structured.push({ type: 'section', title: sectionMatch[1].trim(), content: sectionMatch[2].trim() });
    } else if (titleCaseMatch && titleCaseMatch[1].split(/\s+/).length <= 5) {
      structured.push({ type: 'section', title: titleCaseMatch[1].trim(), content: titleCaseMatch[2].trim() });
    } else {
      structured.push({ type: 'bullet', content: trimmed });
    }
  });
  return structured.length > 0 ? structured : [{ type: 'text', content }];
};

const parseTreatmentSummary = (content) => {
  if (!content) return [];
  const headers = [
    'Diet', 'Lifestyle', 'Nutritional Supplements', 'Botanical Medicines',
    'Physical Medicine', 'Topical Treatments', 'Other Considerations',
    'Exercise', 'Environment', 'Therapeutic Supplements', 'Counseling',
    'Acupuncture and Acupressure', 'Specialty Supplements', 'Specialty nutrients',
    'WARNING', 'IMPORTANT', 'NOTE'
  ];
  let matches = [];
  headers.forEach(header => {
    const regex = new RegExp(`(?:^|[\\.\\!\\?]\\s+)(${header})(?=[\\s\\n\\r][A-Z\\•\\:])`, 'g');
    let match;
    while ((match = regex.exec(content)) !== null) {
      matches.push({ title: match[1], index: match.index + (match[0].length - match[1].length) });
    }
  });
  matches.sort((a, b) => a.index - b.index);
  const filteredMatches = matches.filter((match, i) => i === 0 || match.index >= matches[i - 1].index + matches[i - 1].title.length);
  const sections = [];
  if (filteredMatches.length === 0) return [{ title: '', content }];
  if (filteredMatches[0].index > 0) {
    const intro = content.substring(0, filteredMatches[0].index).trim();
    if (intro) sections.push({ title: 'Introduction', content: intro });
  }
  for (let i = 0; i < filteredMatches.length; i++) {
    const current = filteredMatches[i];
    const next = filteredMatches[i + 1];
    sections.push({ title: current.title, content: content.substring(current.index + current.title.length, next ? next.index : content.length).trim() });
  }
  return sections;
};

function ConditionPage() {
  const { conditionName } = useParams();
  const navigate = useNavigate();
  const [condition, setCondition] = useState(null);
  const [loading, setLoading] = useState(true);
  const { language } = useLanguage();

  useEffect(() => {
    const fetchCondition = async () => {
      setLoading(true);
      try {
        const decodedName = decodeURIComponent(conditionName);
        const data = CONDITIONS_DATA[decodedName];
        if (data) {
          setCondition({
            condition_name: decodedName,
            quick_review: data["Quick Review"] || "",
            treatment_summary: data["Treatment Summary"] || "",
            prescribed_medication: data["Prescribed Medication"] || null,
            homeopathic_medication: data["Homeopathic Medication"] || null,
            ayurvedic_medication: data["Ayurvedic Medication"] || null,
            images: data["Images"] || null
          });
        } else {
          toast.error("Condition not found");
          navigate("/");
        }
      } catch (error) {
        console.error("Error loading condition:", error);
        toast.error("Failed to load condition details");
        navigate("/");
      } finally {
        setLoading(false);
      }
    };
    fetchCondition();
  }, [conditionName, navigate]); // eslint-disable-line react-hooks/exhaustive-deps

  // Translate all condition content when language is Kannada
  const { translated: cond, isTranslating } = useTranslatedCondition(condition, language);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary via-primary/95 to-primary/90 flex items-center justify-center">
        <motion.div
          animate={{ opacity: [0.4, 1, 0.4] }}
          transition={{ duration: 1.5, repeat: Infinity }}
          className="text-white font-heading text-2xl tracking-widest uppercase opacity-50"
        >
          {t(language, "searching")}
        </motion.div>
      </div>
    );
  }

  if (!cond) return null;

  const quickReviewStructured = structureContent(cond.quick_review);
  const treatmentSections = parseTreatmentSummary(cond.treatment_summary);

  // Define medication sections
  const medicationSections = [
    {
      id: 'allopathic',
      title: t(language, "conventionalMedication"),
      data: cond.prescribed_medication,
      color: 'blue'
    },
    {
      id: 'homeopathic',
      title: t(language, "homeopathicMedication"),
      data: cond.homeopathic_medication,
      color: 'emerald'
    },
    {
      id: 'ayurvedic',
      title: t(language, "ayurvedicMedication"),
      data: cond.ayurvedic_medication,
      color: 'orange'
    }
  ].filter(section => section.data); // Only show if data exists

  // Sort sections alphabetically by title
  const sortedMedSections = [...medicationSections].sort((a, b) =>
    a.title.localeCompare(b.title, language === 'kn' ? 'kn' : 'en')
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary via-primary/95 to-primary/90">
      {/* Language Toggle — fixed top-right */}
      <div className="fixed top-4 right-4 z-50">
        <LanguageToggle />
      </div>

      {/* Translating indicator */}
      {isTranslating && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 px-4 py-2 bg-black/50 backdrop-blur-md rounded-full text-white/80 text-xs">
          {language === 'kn' ? 'ಅನುವಾದಿಸಲಾಗುತ್ತಿದೆ…' : 'Translating…'}
        </div>
      )}

      {/* Header */}
      <div className="bg-white/10 backdrop-blur-sm border-b border-white/20">
        <div className="max-w-5xl mx-auto px-6 py-6">
          <button
            onClick={() => navigate("/", { state: { searchMode: true } })}
            className="flex items-center gap-2 text-white/80 hover:text-white mb-4 transition-colors"
            data-testid="back-button"
          >
            <ArrowLeft className="w-5 h-5" />
            {t(language, "backToSearch")}
          </button>
          <h1 className="text-4xl sm:text-5xl font-heading text-white" data-testid="condition-title">
            {cond.condition_name}
          </h1>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-5xl mx-auto px-6 py-12">

        {/* Clinical Imaging */}
        {cond.images && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="mb-12">
            <h2 className="text-sm font-mono uppercase tracking-wider mb-6 text-white/80">
              {t(language, "clinicalReference")}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="group">
                <div className="relative aspect-video rounded-2xl overflow-hidden bg-white/10 border border-white/20 transition-all duration-500 group-hover:scale-[1.02] group-hover:shadow-2xl">
                  <img
                    src={cond.images.Adult}
                    alt={`${cond.condition_name} Adult Reference`}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.target.style.display = 'none';
                      e.target.parentElement.innerHTML = `<div class="w-full h-full flex items-center justify-center text-white/20 italic">${t(language, "adultRefPending")}</div>`;
                    }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 flex items-end p-6">
                    <p className="text-white font-medium">{t(language, "adultReferenceCase")}</p>
                  </div>
                </div>
                <p className="mt-4 text-center text-white/60 text-sm font-medium uppercase tracking-widest">{t(language, "adultCase")}</p>
              </div>
              <div className="group">
                <div className="relative aspect-video rounded-2xl overflow-hidden bg-white/10 border border-white/20 transition-all duration-500 group-hover:scale-[1.02] group-hover:shadow-2xl">
                  <img
                    src={cond.images.Child}
                    alt={`${cond.condition_name} Child Reference`}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.target.style.display = 'none';
                      e.target.parentElement.innerHTML = `<div class="w-full h-full flex items-center justify-center text-white/20 italic">${t(language, "pediatricRefPending")}</div>`;
                    }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 flex items-end p-6">
                    <p className="text-white font-medium">{t(language, "pediatricReferenceCase")}</p>
                  </div>
                </div>
                <p className="mt-4 text-center text-white/60 text-sm font-medium uppercase tracking-widest">{t(language, "childCase")}</p>
              </div>
            </div>
          </motion.div>
        )}

        {/* Quick Review */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="mb-12">
          <h2 className="text-sm font-mono uppercase tracking-wider mb-6 text-white/80">{t(language, "quickReview")}</h2>
          <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-8 border border-white/20">
            {quickReviewStructured.map((item, index) => (
              <div key={index} className="mb-4 last:mb-0">
                {item.type === 'section' && (
                  <div>
                    <h3 className="text-xl font-heading text-white mb-3">{item.title}</h3>
                    <p className="text-white/90 leading-relaxed">{item.content}</p>
                  </div>
                )}
                {item.type === 'bullet' && (
                  <div className="flex gap-3">
                    <span className="text-white/60 mt-1 flex-shrink-0">•</span>
                    <p className="text-white/90 leading-relaxed">{item.content}</p>
                  </div>
                )}
                {item.type === 'text' && <p className="text-white/90 leading-relaxed">{item.content}</p>}
              </div>
            ))}
          </div>
        </motion.div>

        {/* Treatment Summary */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="mb-12">
          <h2 className="text-sm font-mono uppercase tracking-wider mb-6 text-white/80">{t(language, "treatmentSummary")}</h2>
          <div className="space-y-6">
            {treatmentSections.map((section, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 + index * 0.05 }}
                className="bg-white/10 backdrop-blur-sm rounded-2xl p-8 border border-white/20"
              >
                {section.title && (
                  <h3 className="text-2xl font-heading text-white mb-4">
                    {section.title === 'Introduction' ? t(language, "introduction") : section.title}
                  </h3>
                )}
                <div className="text-white/90 leading-relaxed whitespace-pre-wrap">
                  {section.content.split(/•/).filter(p => p.trim()).map((para, i) => (
                    <div key={i} className="mb-3 last:mb-0">
                      {section.content.includes('•') ? (
                        <div className="flex gap-3">
                          <span className="text-white/60 mt-1 flex-shrink-0">•</span>
                          <p>{para.trim()}</p>
                        </div>
                      ) : (
                        <p>{para.trim()}</p>
                      )}
                    </div>
                  ))}
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Medication Cards - Explicitly Ordered */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          {['allopathic', 'ayurvedic', 'homeopathic'].map((id) => {
            const section = medicationSections.find(s => s.id === id);
            if (!section) return null;
            return (
              <motion.div
                key={section.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className={`backdrop-blur-sm rounded-2xl p-6 border ${section.color === 'blue' ? 'bg-blue-500/10 border-blue-400/30' :
                  section.color === 'emerald' ? 'bg-emerald-500/10 border-emerald-400/30' :
                    'bg-orange-500/10 border-orange-400/30'
                  }`}
              >
                <h2 className="text-sm font-mono uppercase tracking-wider mb-4 text-white/80">{section.title}</h2>
                <div className="space-y-4">
                  <div>
                    <h3 className="text-lg font-heading text-white mb-1">{t(language, "adultDosage")}</h3>
                    <p className="text-white/90 leading-relaxed text-sm italic">{section.data.Adult}</p>
                  </div>
                  <div>
                    <h3 className="text-lg font-heading text-white mb-1">{t(language, "childDosage")}</h3>
                    <p className="text-white/90 leading-relaxed text-sm italic">{section.data.Child}</p>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Disclaimer Area */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          className="mb-12 pt-6 border-t border-white/10"
        >
          <p className="text-xs text-white/60 italic leading-relaxed text-center max-w-3xl mx-auto">
            {t(language, "disclaimer")}
          </p>
        </motion.div>
      </div>
    </div>
  );
}

export default ConditionPage;
