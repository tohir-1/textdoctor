/**
 * Text utility functions
 */

export function countWords(text) {
  if (!text || !text.trim()) return 0;
  return text.trim().split(/\s+/).filter(Boolean).length;
}

export function countSentences(text) {
  if (!text || !text.trim()) return 0;
  const matches = text.match(/[^.!?…]+[.!?…]+/g);
  return matches ? matches.length : (text.trim() ? 1 : 0);
}

export function countParagraphs(text) {
  if (!text || !text.trim()) return 0;
  return text.split(/\n\s*\n/).filter(p => p.trim()).length;
}

export function averageWordsPerSentence(text) {
  const words = countWords(text);
  const sents = countSentences(text) || 1;
  return Math.round((words / sents) * 10) / 10;
}

/**
 * Detect likely language/script of text (heuristic)
 */
export function detectLanguage(text) {
  if (!text || text.length < 3) return 'unknown';
  const sample = text.slice(0, 500);

  // Cyrillic Uzbek specific letters
  if (/[ўғқҳ]/i.test(sample) || /[ЎҒҚҲ]/.test(sample)) return 'uz-Cyrl';
  // Russian (Cyrillic without Uzbek-specific)
  if (/[а-яёА-ЯЁ]/.test(sample) && !/[ўғқҳЎҒҚҲ]/.test(sample)) return 'ru';
  // Uzbek Latin markers
  if (/[oʻgʻOʻGʻo'g'O'G']/.test(sample) || /\b(va|bilan|uchun|qilish|boʻlish)\b/i.test(sample)) return 'uz-Latn';
  // Default Latin → English assumption (can be refined)
  if (/[a-zA-Z]/.test(sample)) return 'en';
  return 'unknown';
}

/**
 * Normalize Uzbek Latin apostrophe variants for comparison (does NOT mutate original)
 */
export function normalizeUzbekLatin(text) {
  return text
    .replace(/[''`´ʻʼ]/g, 'ʻ')  // unify apostrophe-like chars to U+02BB
    .replace(/Oʻ/g, 'Oʻ')
    .replace(/Gʻ/g, 'Gʻ')
    .replace(/oʻ/g, 'oʻ')
    .replace(/gʻ/g, 'gʻ');
}
