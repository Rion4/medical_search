/**
 * Translates text to Kannada using Google's unofficial translate endpoint.
 * Results are cached in localStorage to avoid re-fetching.
 */

const CACHE_PREFIX = "kn_translation_v1_";
const MAX_CHUNK = 4500; // chars per request

function getCacheKey(text) {
  // Simple hash for cache key
  let hash = 0;
  for (let i = 0; i < Math.min(text.length, 200); i++) {
    hash = ((hash << 5) - hash) + text.charCodeAt(i);
    hash |= 0;
  }
  return CACHE_PREFIX + Math.abs(hash) + "_" + text.length;
}

async function translateChunk(text) {
  const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=kn&dt=t&q=${encodeURIComponent(text)}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error("Translation failed");
  const data = await res.json();
  // data[0] is an array of [translated, original, ...]
  return data[0].map(seg => seg[0]).join("");
}

export async function translateToKannada(text) {
  if (!text || text.trim().length === 0) return text;

  const cacheKey = getCacheKey(text);
  const cached = localStorage.getItem(cacheKey);
  if (cached) return cached;

  try {
    let result = "";
    if (text.length <= MAX_CHUNK) {
      result = await translateChunk(text);
    } else {
      // Split into sentence chunks to stay under limit
      const sentences = text.split(/(?<=[.!?।])\s+/);
      let chunk = "";
      const parts = [];
      for (const sentence of sentences) {
        if ((chunk + sentence).length > MAX_CHUNK) {
          if (chunk) parts.push(translateChunk(chunk));
          chunk = sentence;
        } else {
          chunk += (chunk ? " " : "") + sentence;
        }
      }
      if (chunk) parts.push(translateChunk(chunk));
      const translated = await Promise.all(parts);
      result = translated.join(" ");
    }

    localStorage.setItem(cacheKey, result);
    return result;
  } catch (err) {
    console.warn("Translation error:", err);
    return text; // graceful fallback to original
  }
}
