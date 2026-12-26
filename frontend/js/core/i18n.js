/**
 * Simple i18n system for TextDoctor
 */
import CONFIG from './config.js';

const STORAGE_KEY = 'td_lang';
let currentLang = localStorage.getItem(STORAGE_KEY) || CONFIG.DEFAULTS.uiLang;
let dictionaries = {};

function getLocalesBase() {
  // Works both when site root is /frontend/ and when frontend is document root
  const path = window.location.pathname;
  if (path.includes('/app/') || path.includes('/admin/')) {
    return '../locales/';
  }
  // If opened as .../frontend/index.html or .../frontend/
  if (path.includes('/frontend')) {
    return path.endsWith('/') || path.endsWith('.html')
      ? path.replace(/\/[^/]*$/, '/locales/').replace(/\/frontend\/.*/, '/frontend/locales/')
      : 'locales/';
  }
  return 'locales/';
}

export async function loadLocales() {
  const langs = CONFIG.UI_LANGUAGES;
  const base = getLocalesBase();
  // Prefer simple relative paths that work for most local servers
  const candidates = (lang) => [
    `locales/${lang}.json`,
    `../locales/${lang}.json`,
    `/locales/${lang}.json`,
    `/frontend/locales/${lang}.json`
  ];
  await Promise.all(
    langs.map(async (lang) => {
      for (const url of candidates(lang)) {
        try {
          const res = await fetch(url);
          if (res.ok) {
            dictionaries[lang] = await res.json();
            return;
          }
        } catch (e) { /* try next */ }
      }
      console.warn(`Locale ${lang} failed to load`);
    })
  );
}

export function getLang() {
  return currentLang;
}

export function setLang(lang) {
  if (!CONFIG.UI_LANGUAGES.includes(lang)) return;
  currentLang = lang;
  localStorage.setItem(STORAGE_KEY, lang);
  document.documentElement.lang = lang;
  window.dispatchEvent(new CustomEvent('langchange', { detail: lang }));
  applyTranslations();
}

export function t(key, params = {}) {
  const dict = dictionaries[currentLang] || dictionaries.en || {};
  let text = key.split('.').reduce((o, k) => (o && o[k] !== undefined ? o[k] : null), dict);
  if (text === null || text === undefined) {
    // fallback to English
    const en = dictionaries.en || {};
    text = key.split('.').reduce((o, k) => (o && o[k] !== undefined ? o[k] : null), en) || key;
  }
  // simple interpolation {{name}}
  Object.keys(params).forEach((k) => {
    text = String(text).replace(new RegExp(`{{${k}}}`, 'g'), params[k]);
  });
  return text;
}

export function applyTranslations() {
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    const attr = el.getAttribute('data-i18n-attr');
    const value = t(key);
    if (attr) {
      el.setAttribute(attr, value);
    } else {
      el.textContent = value;
    }
  });
  document.querySelectorAll('[data-i18n-html]').forEach((el) => {
    el.innerHTML = t(el.getAttribute('data-i18n-html'));
  });
}

export function initI18n() {
  document.documentElement.lang = currentLang;
  return loadLocales().then(() => applyTranslations());
}
