/**
 * TextDoctor – Global Configuration
 * Only public values are exposed to the browser.
 */
export const CONFIG = {
  APP_NAME: 'TextDoctor',
  VERSION: '1.0.0',
  TAGLINE: {
    en: 'Your Text. Perfected by AI.',
    uz: 'Matningizni mukammallashtiring.',
    ru: 'Ваш текст. Усовершенствованный ИИ.'
  },

  // Supabase (public anon key only)
  SUPABASE_URL: window.__ENV__?.SUPABASE_URL || '',
  SUPABASE_ANON_KEY: window.__ENV__?.SUPABASE_ANON_KEY || '',

  // Supported languages
  UI_LANGUAGES: ['uz', 'en', 'ru'],
  TEXT_LANGUAGES: [
    { code: 'uz-Latn', name: 'Oʻzbek (Lotin)', script: 'Latn' },
    { code: 'uz-Cyrl', name: 'Ўзбек (Кирилл)', script: 'Cyrl' },
    { code: 'en', name: 'English', script: 'Latn' },
    { code: 'ru', name: 'Русский', script: 'Cyrl' }
  ],

  // Limits
  MAX_TEXT_LENGTH: 15000,
  MAX_FILE_SIZE_MB: 5,
  ALLOWED_FILE_TYPES: ['.txt', '.pdf', '.docx'],

  // Feature flags
  FEATURES: {
    aiRewrite: true,
    aiParaphrase: true,
    aiSummarize: true,
    aiTranslate: true,
    documentUpload: true,
    personalDictionary: true
  },

  // Default preferences
  DEFAULTS: {
    theme: 'dark',
    uiLang: 'uz',
    textScript: 'Latn',
    defaultCheckLang: 'uz-Latn'
  }
};

export default CONFIG;
