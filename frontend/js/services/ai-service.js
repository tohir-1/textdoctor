/**
 * AI service – provider-independent
 * Uses local heuristics when no backend AI is configured.
 * In production, calls Supabase Edge Functions.
 */
import CONFIG from '../core/config.js';

async function callEdge(functionName, body) {
  if (!CONFIG.SUPABASE_URL) return null;
  try {
    const res = await fetch(`${CONFIG.SUPABASE_URL}/functions/v1/${functionName}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${CONFIG.SUPABASE_ANON_KEY}`
      },
      body: JSON.stringify(body)
    });
    if (!res.ok) return null;
    const data = await res.json();
    return data.result || data.text || data.translation || data.summary || null;
  } catch {
    return null;
  }
}

/** Simple local rewrite heuristics (demo) */
function localRewrite(text, style) {
  let result = text.trim();
  // Normalize multiple spaces
  result = result.replace(/[ \t]+/g, ' ');
  // Fix common spacing around punctuation
  result = result.replace(/\s+([.,!?;:])/g, '$1');
  result = result.replace(/([.,!?;:])([^\s\n])/g, '$1 $2');

  if (style === 'simple') {
    // Very light simplification markers
    result = result.replace(/\b(shuningdek|shuning uchun|shu sababli)\b/gi, 'va');
  }
  if (style === 'shorten') {
    const sentences = result.split(/(?<=[.!?])\s+/);
    if (sentences.length > 3) {
      result = sentences.slice(0, Math.ceil(sentences.length * 0.6)).join(' ');
    }
  }
  if (style === 'expand') {
    result = result + (result.endsWith('.') ? '' : '.') + ' Bu mavzu bo‘yicha qo‘shimcha ma’lumotlar ham muhimdir.';
  }
  if (style === 'professional') {
    result = result.charAt(0).toUpperCase() + result.slice(1);
  }

  // Add a note so user knows this is local demo mode
  return result + '\n\n— (Mahalliy demo rejim. To‘liq AI uchun Supabase Edge Function ulanishi kerak.)';
}

export async function rewriteText(text, style = 'clear') {
  if (!text?.trim()) throw new Error('Matn bo‘sh');
  if (text.length > CONFIG.MAX_TEXT_LENGTH) throw new Error('Matn juda uzun');

  const ai = await callEdge('ai-rewrite-text', { text, style });
  if (ai) return ai;
  return localRewrite(text, style);
}

export async function paraphraseText(text, tone = 'natural') {
  if (!text?.trim()) throw new Error('Matn bo‘sh');
  const ai = await callEdge('ai-paraphrase-text', { text, tone });
  if (ai) return ai;
  return localRewrite(text, 'clear') + '\n\n— (Parafraz demo)';
}

export async function summarizeText(text, mode = 'short') {
  if (!text?.trim()) throw new Error('Matn bo‘sh');
  const ai = await callEdge('ai-summarize-text', { text, mode });
  if (ai) return ai;

  // Local extractive summary
  const sentences = text.split(/(?<=[.!?…])\s+/).filter(s => s.trim().length > 10);
  if (sentences.length === 0) return text.slice(0, 200);

  let selected;
  if (mode === 'short') {
    selected = sentences.slice(0, Math.min(2, sentences.length));
  } else if (mode === 'detailed') {
    selected = sentences.slice(0, Math.min(5, sentences.length));
  } else if (mode === 'bullets') {
    selected = sentences.slice(0, Math.min(6, sentences.length)).map(s => '• ' + s.trim());
    return selected.join('\n') + '\n\n— (Mahalliy xulosa. AI ulanishi uchun backend kerak.)';
  } else {
    selected = sentences.slice(0, Math.min(3, sentences.length));
  }
  return selected.join(' ') + '\n\n— (Mahalliy xulosa. AI ulanishi uchun backend kerak.)';
}

export async function translateText(text, from, to) {
  if (!text?.trim()) throw new Error('Matn bo‘sh');
  if (from === to) return text;

  const ai = await callEdge('ai-translate-text', { text, from, to });
  if (ai) return ai;

  // Demo: return a clear message that real translation needs AI
  const langNames = {
    'uz-Latn': 'Oʻzbek (Lotin)',
    'uz-Cyrl': 'Ўзбек (Кирилл)',
    en: 'English',
    ru: 'Русский',
    auto: 'Avto'
  };
  return `[Demo tarjima]\n\nManba (${langNames[from] || from}):\n${text.slice(0, 300)}${text.length > 300 ? '...' : ''}\n\n→ ${langNames[to] || to}\n\nTo‘liq tarjima uchun AI provider (Supabase Edge Function) ulanishi kerak.`;
}

export async function changeTone(text, tone) {
  if (!text?.trim()) throw new Error('Matn bo‘sh');
  const ai = await callEdge('ai-change-tone', { text, tone });
  if (ai) return ai;
  return localRewrite(text, tone === 'formal' || tone === 'professional' ? 'professional' : 'clear');
}
