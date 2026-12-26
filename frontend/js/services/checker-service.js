/**
 * Text checking service
 * Uses local Uzbek rules + optional AI via Edge Function when configured.
 */
import CONFIG from '../core/config.js';
import { checkUzbekLatin, checkUzbekCyrillic } from '../utils/uzbek-normalizer.js';
import { detectLanguage } from '../utils/text-utils.js';

/**
 * Main entry: check text for the given language code
 * @param {string} text
 * @param {string} lang - uz-Latn | uz-Cyrl | en | ru
 */
export async function checkText(text, lang) {
  if (!text || !text.trim()) {
    return { language: lang, corrections: [], summary: { total: 0, spelling: 0, grammar: 0, punctuation: 0, style: 0 } };
  }

  if (text.length > CONFIG.MAX_TEXT_LENGTH) {
    throw new Error(`Matn juda uzun (maks. ${CONFIG.MAX_TEXT_LENGTH} belgi)`);
  }

  // Auto-detect if needed
  let language = lang || detectLanguage(text);
  if (language === 'unknown') language = 'uz-Latn';

  // Local rule engines for Uzbek
  if (language === 'uz-Latn') {
    const local = checkUzbekLatin(text);
    // Optionally merge with AI later
    return local;
  }
  if (language === 'uz-Cyrl') {
    return checkUzbekCyrillic(text);
  }

  // English / Russian – try AI endpoint, fallback to basic checks
  try {
    const aiResult = await callAiCheck(text, language);
    if (aiResult) return aiResult;
  } catch (e) {
    console.warn('AI check unavailable, using basic checks', e);
  }

  return basicLatinCheck(text, language);
}

async function callAiCheck(text, language) {
  if (!CONFIG.SUPABASE_URL) return null;
  const session = JSON.parse(localStorage.getItem('td_demo_user') || 'null');
  // In production: get real JWT from supabase.auth.getSession()
  const res = await fetch(`${CONFIG.SUPABASE_URL}/functions/v1/ai-check-text`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${CONFIG.SUPABASE_ANON_KEY}`
    },
    body: JSON.stringify({ text, language })
  });
  if (!res.ok) return null;
  const data = await res.json();
  return validateCorrectionSchema(data);
}

function validateCorrectionSchema(data) {
  if (!data || !Array.isArray(data.corrections)) {
    throw new Error('Invalid AI response schema');
  }
  return {
    language: data.language || 'unknown',
    corrections: data.corrections.map(c => ({
      original: String(c.original || ''),
      suggestion: String(c.suggestion || ''),
      category: c.category || 'style',
      start: Number(c.start) || 0,
      end: Number(c.end) || 0,
      explanation: c.explanation || '',
      confidence: typeof c.confidence === 'number' ? c.confidence : 0.7
    })),
    summary: data.summary || { total: data.corrections.length, spelling: 0, grammar: 0, punctuation: 0, style: 0 }
  };
}

/** Very basic fallback for EN/RU when AI is offline */
function basicLatinCheck(text, language) {
  const corrections = [];
  // Double spaces
  const spaceRe = /  +/g;
  let m;
  while ((m = spaceRe.exec(text)) !== null) {
    corrections.push({
      original: m[0],
      suggestion: ' ',
      category: 'punctuation',
      start: m.index,
      end: m.index + m[0].length,
      explanation: 'Extra space',
      confidence: 0.95
    });
  }
  // Repeated word
  const words = text.split(/(\s+)/);
  for (let i = 0; i < words.length - 2; i++) {
    if (words[i].toLowerCase() === words[i + 2].toLowerCase() && words[i].trim()) {
      const start = text.indexOf(words[i] + words[i + 1] + words[i + 2]);
      if (start >= 0) {
        corrections.push({
          original: words[i] + words[i + 1] + words[i + 2],
          suggestion: words[i],
          category: 'grammar',
          start,
          end: start + (words[i] + words[i + 1] + words[i + 2]).length,
          explanation: 'Repeated word',
          confidence: 0.8
        });
      }
    }
  }
  return {
    language,
    corrections,
    summary: {
      total: corrections.length,
      spelling: 0,
      grammar: corrections.filter(c => c.category === 'grammar').length,
      punctuation: corrections.filter(c => c.category === 'punctuation').length,
      style: 0
    }
  };
}
