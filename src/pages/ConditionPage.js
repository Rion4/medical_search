import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, Leaf } from "lucide-react";
import { toast } from "sonner";
import CONDITIONS_DATA from "../data/dummy_conditions.json";

// Function to structure content for better readability
const structureContent = (content) => {
  if (!content) return [];

  // Split by bullet points first
  const parts = content.split(/•/).filter(part => part.trim());

  const structured = [];

  parts.forEach((part, index) => {
    const trimmed = part.trim();

    // Check if this part contains section headers (all caps or title case followed by content)
    const sectionMatch = trimmed.match(/^([A-Z][A-Z\s]+)\s+(.+)$/s);
    const titleCaseMatch = trimmed.match(/^([A-Z][a-zA-Z\s]+)\s*\n(.+)$/s);

    if (sectionMatch && sectionMatch[1].length < 50) {
      // All caps header
      structured.push({
        type: 'section',
        title: sectionMatch[1].trim(),
        content: sectionMatch[2].trim()
      });
    } else if (titleCaseMatch && titleCaseMatch[1].split(/\s+/).length <= 5) {
      // Title case header
      structured.push({
        type: 'section',
        title: titleCaseMatch[1].trim(),
        content: titleCaseMatch[2].trim()
      });
    } else {
      // Regular bullet point
      structured.push({
        type: 'bullet',
        content: trimmed
      });
    }
  });

  return structured.length > 0 ? structured : [{ type: 'text', content }];
};

// Function to parse treatment summary into sections
const parseTreatmentSummary = (content) => {
  if (!content) return [];

  const headers = [
    'Diet', 'Lifestyle', 'Nutritional Supplements', 'Botanical Medicines',
    'Physical Medicine', 'Topical Treatments', 'Other Considerations',
    'Exercise', 'Environment', 'Therapeutic Supplements', 'Counseling',
    'Acupuncture and Acupressure', 'Specialty Supplements', 'Specialty nutrients',
    'WARNING', 'IMPORTANT', 'NOTE'
  ];

  // Find all header positions
  let matches = [];
  headers.forEach(header => {
    // Stricter regex:
    // 1. Must be preceded by start of string (^) OR sentence-ending punctuation followed by space ([\.\!\?]\s+)
    // 2. Case-sensitive match (no 'i' flag)
    // 3. Must be followed by space and either a Capitalized letter, a bullet, or a colon
    const regex = new RegExp(`(?:^|[\\.\\!\\?]\\s+)(${header})(?=[\\s\\n\\r][A-Z\\•\\:])`, 'g');
    let match;
    while ((match = regex.exec(content)) !== null) {
      matches.push({
        title: match[1],
        index: match.index + (match[0].length - match[1].length)
      });
    }
  });

  // Sort by appearance order
  matches.sort((a, b) => a.index - b.index);

  // Filter out overlapping matches
  const filteredMatches = matches.filter((match, i) => {
    return i === 0 || match.index >= matches[i - 1].index + matches[i - 1].title.length;
  });

  const sections = [];
  if (filteredMatches.length === 0) {
    return [{ title: '', content }];
  }

  // Handle leading content before any header
  if (filteredMatches[0].index > 0) {
    const intro = content.substring(0, filteredMatches[0].index).trim();
    if (intro) {
      sections.push({ title: 'Introduction', content: intro });
    }
  }

  // Build sections based on headers
  for (let i = 0; i < filteredMatches.length; i++) {
    const current = filteredMatches[i];
    const next = filteredMatches[i + 1];
    const sectionStart = current.index + current.title.length;
    const sectionEnd = next ? next.index : content.length;

    sections.push({
      title: current.title,
      content: content.substring(sectionStart, sectionEnd).trim()
    });
  }

  return sections;
};

function ConditionPage() {
  const { conditionName } = useParams();
  const navigate = useNavigate();
  const [condition, setCondition] = useState(null);
  const [loading, setLoading] = useState(true);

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
  }, [conditionName, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary via-primary/95 to-primary/90 flex items-center justify-center">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
        >
          <Leaf className="w-16 h-16 text-white" />
        </motion.div>
      </div>
    );
  }

  if (!condition) return null;

  const quickReviewStructured = structureContent(condition.quick_review);
  const treatmentSections = parseTreatmentSummary(condition.treatment_summary);

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary via-primary/95 to-primary/90">
      {/* Header */}
      <div className="bg-white/10 backdrop-blur-sm border-b border-white/20">
        <div className="max-w-5xl mx-auto px-6 py-6">
          <button
            onClick={() => navigate("/", { state: { searchMode: true } })}
            className="flex items-center gap-2 text-white/80 hover:text-white mb-4 transition-colors"
            data-testid="back-button"
          >
            <ArrowLeft className="w-5 h-5" />
            Back to Search
          </button>
          <h1 className="text-4xl sm:text-5xl font-heading text-white" data-testid="condition-title">
            {condition.condition_name}
          </h1>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-5xl mx-auto px-6 py-12">

        {/* Clinical Imaging Section — moved to top */}
        {condition.images && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="mb-12"
          >
            <h2 className="text-sm font-mono uppercase tracking-wider mb-6 text-white/80">
              Clinical Reference
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Adult Image */}
              <div className="group">
                <div className="relative aspect-video rounded-2xl overflow-hidden bg-white/10 border border-white/20 transition-all duration-500 group-hover:scale-[1.02] group-hover:shadow-2xl">
                  <img
                    src={condition.images.Adult}
                    alt={`${condition.condition_name} Adult Reference`}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.target.style.display = 'none';
                      e.target.parentElement.innerHTML = '<div class="w-full h-full flex items-center justify-center text-white/20 italic">Adult reference pending</div>';
                    }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 flex items-end p-6">
                    <p className="text-white font-medium">Adult Reference Case</p>
                  </div>
                </div>
                <p className="mt-4 text-center text-white/60 text-sm font-medium uppercase tracking-widest">Adult Case</p>
              </div>

              {/* Child Image */}
              <div className="group">
                <div className="relative aspect-video rounded-2xl overflow-hidden bg-white/10 border border-white/20 transition-all duration-500 group-hover:scale-[1.02] group-hover:shadow-2xl">
                  <img
                    src={condition.images.Child}
                    alt={`${condition.condition_name} Child Reference`}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.target.style.display = 'none';
                      e.target.parentElement.innerHTML = '<div class="w-full h-full flex items-center justify-center text-white/20 italic">Pediatric reference pending</div>';
                    }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 flex items-end p-6">
                    <p className="text-white font-medium">Pediatric Reference Case</p>
                  </div>
                </div>
                <p className="mt-4 text-center text-white/60 text-sm font-medium uppercase tracking-widest">Child Case</p>
              </div>
            </div>
          </motion.div>
        )}

        {/* Quick Review Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mb-12"
        >
          <h2 className="text-sm font-mono uppercase tracking-wider mb-6 text-white/80">
            Quick Review
          </h2>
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
                {item.type === 'text' && (
                  <p className="text-white/90 leading-relaxed">{item.content}</p>
                )}
              </div>
            ))}
          </div>
        </motion.div>

        {/* Treatment Summary Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mb-12"
        >
          <h2 className="text-sm font-mono uppercase tracking-wider mb-6 text-white/80">
            Treatment Summary
          </h2>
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
                  <h3 className="text-2xl font-heading text-white mb-4">{section.title}</h3>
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

        {/* Conventional Medication (Allopathic) Section */}
        {condition.prescribed_medication && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="mb-12"
          >
            <h2 className="text-sm font-mono uppercase tracking-wider mb-6 text-white/80">
              Conventional Medication (Allopathic)
            </h2>
            <div className="bg-blue-500/10 backdrop-blur-sm rounded-2xl p-8 border border-blue-400/30">
              <div className="space-y-6">
                <div>
                  <h3 className="text-xl font-heading text-white mb-2">Adult Dosage</h3>
                  <p className="text-white/90 leading-relaxed italic">
                    {condition.prescribed_medication.Adult}
                  </p>
                </div>
                <div>
                  <h3 className="text-xl font-heading text-white mb-2">Child Dosage</h3>
                  <p className="text-white/90 leading-relaxed italic">
                    {condition.prescribed_medication.Child}
                  </p>
                </div>
                <div className="pt-4 border-t border-white/10">
                  <p className="text-xs text-white/60 italic leading-relaxed">
                    Disclaimer: This provides standard pharmacological reference data for educational purposes.
                    The best medicine varies heavily based on a patient's exact medical history.
                    Pediatric dosages are almost exclusively weight-based. Always consult a licensed physician.
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </div>

    </div>
  );
}

export default ConditionPage;
