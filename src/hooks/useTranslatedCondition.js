import { useState, useEffect, useRef } from "react";
import { translateToKannada } from "../translations/translateApi";

/**
 * Translates all fields of a condition object to Kannada.
 * Returns { translated, isTranslating }.
 * When language='en', returns the original object immediately.
 */
export function useTranslatedCondition(condition, language) {
  const [translated, setTranslated] = useState(condition);
  const [isTranslating, setIsTranslating] = useState(false);
  const cancelRef = useRef(false);

  useEffect(() => {
    if (!condition) return;
    if (language === "en") {
      setTranslated(condition);
      setIsTranslating(false);
      return;
    }

    cancelRef.current = false;
    setIsTranslating(true);

    const run = async () => {
      try {
        const [
          conditionName,
          quickReview,
          treatmentSummary,
          adultMed,
          childMed,
        ] = await Promise.all([
          translateToKannada(condition.condition_name),
          translateToKannada(condition.quick_review),
          translateToKannada(condition.treatment_summary),
          condition.prescribed_medication?.Adult
            ? translateToKannada(condition.prescribed_medication.Adult)
            : Promise.resolve(""),
          condition.prescribed_medication?.Child
            ? translateToKannada(condition.prescribed_medication.Child)
            : Promise.resolve(""),
        ]);

        if (cancelRef.current) return;

        setTranslated({
          ...condition,
          condition_name: conditionName,
          quick_review: quickReview,
          treatment_summary: treatmentSummary,
          prescribed_medication: condition.prescribed_medication
            ? { Adult: adultMed, Child: childMed }
            : null,
        });
      } catch (err) {
        console.warn("Translation failed, showing original");
        setTranslated(condition);
      } finally {
        if (!cancelRef.current) setIsTranslating(false);
      }
    };

    run();
    return () => { cancelRef.current = true; };
  }, [condition, language]);

  return { translated, isTranslating };
}

/**
 * Translates an array of search result condition names.
 */
export function useTranslatedResults(results, language) {
  const [translated, setTranslated] = useState(results);

  useEffect(() => {
    if (language === "en" || !results.length) {
      setTranslated(results);
      return;
    }

    let cancelled = false;
    Promise.all(
      results.map(async (r) => ({
        ...r,
        condition_name_display: await translateToKannada(r.condition_name),
      }))
    ).then((data) => {
      if (!cancelled) setTranslated(data);
    });

    return () => { cancelled = true; };
  }, [results, language]);

  return translated;
}
