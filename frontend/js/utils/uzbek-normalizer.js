/**
 * Uzbek language normalization layer
 * IMPORTANT: Never silently modify the original user text.
 * This module only produces normalized forms for matching / dictionary lookup.
 */

// Common apostrophe / modifier letter variants used for Oʻ and Gʻ
const APOSTROPHE_VARIANTS = /[''`´ʻʼʹ′]/g;

/**
 * Produce a normalized form of Uzbek Latin text for dictionary lookup.
 * Does NOT change the original string that the user sees.
 */
export function normalizeForLookup(text) {
  if (!text) return '';
  return text
    .replace(APOSTROPHE_VARIANTS, 'ʻ')
    .replace(/O[''`´ʻʼ]/gi, 'Oʻ')
    .replace(/G[''`´ʻʼ]/gi, 'Gʻ')
    .toLowerCase();
}

/**
 * Common Uzbek Latin spelling variants / frequent mistakes
 * (small seed dictionary – expand in production)
 */
export const UZBEK_LATIN_COMMON_ERRORS = {
  'oqituvchi': { suggestion: 'o‘qituvchi', category: 'spelling', explanation: 'O‘ harfi oʻ apostrofi bilan yoziladi' },
  'oqituvchisi': { suggestion: 'o‘qituvchisi', category: 'spelling', explanation: 'O‘ harfi oʻ apostrofi bilan yoziladi' },
  'bolish': { suggestion: 'bo‘lish', category: 'spelling', explanation: 'Bo‘lish so‘zida oʻ ishlatiladi' },
  'qilish': { suggestion: 'qilish', category: 'spelling', explanation: null }, // valid
  'borib keldim': { suggestion: 'bordim', category: 'grammar', explanation: '«borib keldim» o‘rniga «bordim» yoki «keldim» ishlatish maqsadga muvofiq' },
  'bugun': { suggestion: 'bugun', category: 'spelling', explanation: null },
  'maktabga': { suggestion: 'maktabga', category: 'spelling', explanation: null },
};

/**
 * Common Uzbek Cyrillic frequent mistakes (seed)
 */
export const UZBEK_CYRILLIC_COMMON_ERRORS = {
  'укитувчи': { suggestion: 'ўқитувчи', category: 'spelling', explanation: 'Ў ҳарфи билан ёзилади' },
  'болиш': { suggestion: 'бўлиш', category: 'spelling', explanation: 'Ў ҳарфи билан ёзилади' },
};

/**
 * Simple rule-based checker for Uzbek (demo / fallback when AI is unavailable)
 * Returns corrections with approximate positions.
 */
export function checkUzbekLatin(text) {
  const corrections = [];
  const lower = text.toLowerCase();

  // Check multi-word patterns first
  const multi = [
    { pattern: /borib\s+keldim/gi, suggestion: 'bordim', category: 'grammar', explanation: '«borib keldim» o‘rniga «bordim» yoki «keldim» ishlatish maqsadga muvofiq' },
    { pattern: /oqituvchi/gi, suggestion: 'o‘qituvchi', category: 'spelling', explanation: 'O‘ harfi oʻ (apostrof) bilan yoziladi' },
  ];

  multi.forEach(({ pattern, suggestion, category, explanation }) => {
    let match;
    const re = new RegExp(pattern.source, pattern.flags);
    while ((match = re.exec(text)) !== null) {
      corrections.push({
        original: match[0],
        suggestion,
        category,
        start: match.index,
        end: match.index + match[0].length,
        explanation,
        confidence: 0.85
      });
    }
  });

  // Repeated spaces
  const spaceRe = /  +/g;
  let m;
  while ((m = spaceRe.exec(text)) !== null) {
    corrections.push({
      original: m[0],
      suggestion: ' ',
      category: 'punctuation',
      start: m.index,
      end: m.index + m[0].length,
      explanation: 'Ortiqcha bo‘sh joy',
      confidence: 0.95
    });
  }

  return {
    language: 'uz-Latn',
    corrections,
    summary: {
      total: corrections.length,
      spelling: corrections.filter(c => c.category === 'spelling').length,
      grammar: corrections.filter(c => c.category === 'grammar').length,
      punctuation: corrections.filter(c => c.category === 'punctuation').length,
      style: 0
    }
  };
}

export function checkUzbekCyrillic(text) {
  const corrections = [];
  const re = /укитувчи/gi;
  let m;
  while ((m = re.exec(text)) !== null) {
    corrections.push({
      original: m[0],
      suggestion: 'ўқитувчи',
      category: 'spelling',
      start: m.index,
      end: m.index + m[0].length,
      explanation: 'Ў ҳарфи билан ёзилади',
      confidence: 0.9
    });
  }
  return {
    language: 'uz-Cyrl',
    corrections,
    summary: {
      total: corrections.length,
      spelling: corrections.length,
      grammar: 0,
      punctuation: 0,
      style: 0
    }
  };
}
