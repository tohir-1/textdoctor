/**
 * TextDoctor – Core application bootstrap
 */
import { initTheme } from './theme.js';
import { initI18n } from './i18n.js';
import CONFIG from './config.js';

export function showToast(message, type = 'info', duration = 4000) {
  const container = document.getElementById('toastContainer') || createToastContainer();
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.innerHTML = `
    <div style="flex:1;font-size:0.875rem">${message}</div>
    <button style="opacity:0.6;font-size:1.1rem;line-height:1" aria-label="Close">×</button>
  `;
  toast.querySelector('button').addEventListener('click', () => toast.remove());
  container.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transition = 'opacity 0.3s';
    setTimeout(() => toast.remove(), 300);
  }, duration);
}

function createToastContainer() {
  const el = document.createElement('div');
  el.id = 'toastContainer';
  el.className = 'toast-container';
  document.body.appendChild(el);
  return el;
}

export function copyToClipboard(text) {
  return navigator.clipboard.writeText(text).then(() => {
    showToast('Nusxa olindi / Copied', 'success');
  }).catch(() => {
    showToast('Nusxa olishda xato', 'error');
  });
}

export function formatNumber(n) {
  return new Intl.NumberFormat().format(n);
}

export function debounce(fn, ms = 300) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), ms);
  };
}

// Bootstrap
document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  initI18n();
});

export { CONFIG };
