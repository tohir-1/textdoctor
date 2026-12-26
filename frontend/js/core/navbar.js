/**
 * Shared public navbar – injects consistent header on public pages
 */
export function renderPublicNav(active = '') {
  const links = [
    { href: 'index.html', label: 'Bosh sahifa', id: 'home' },
    { href: 'index.html#features', label: 'Imkoniyatlar', id: 'features' },
    { href: 'app/checker.html', label: 'Tekshiruv', id: 'checker' },
    { href: 'app/translator.html', label: 'Tarjima', id: 'translator' },
    { href: 'app/rewriter.html', label: 'Qayta yozish', id: 'rewriter' },
  ];

  const navLinks = links.map(l => {
    const cls = l.id === active ? 'active' : '';
    return `<a href="${l.href}" class="${cls}">${l.label}</a>`;
  }).join('\n        ');

  return `
  <nav class="public-nav" id="navbar">
    <div class="nav-inner">
      <a href="index.html" class="logo">
        <span class="logo-icon">🩺</span>
        <span>TextDoctor</span>
      </a>
      <div class="nav-links">
        ${navLinks}
      </div>
      <div class="nav-actions">
        <div class="lang-selector">
          <button class="lang-btn" id="langBtn" aria-label="Language">
            <span id="langLabel">UZ</span>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9l6 6 6-6"/></svg>
          </button>
          <div class="lang-dropdown" id="langDropdown">
            <button class="lang-option" data-lang="uz">Oʻzbek</button>
            <button class="lang-option" data-lang="en">English</button>
            <button class="lang-option" data-lang="ru">Русский</button>
          </div>
        </div>
        <button class="theme-toggle" id="themeToggle" aria-label="Toggle theme">🌓</button>
        <a href="app/checker.html" class="btn btn-primary btn-sm">Matnni tekshirish</a>
      </div>
    </div>
  </nav>`;
}

export function initNavControls() {
  const themeBtn = document.getElementById('themeToggle');
  if (themeBtn) {
    themeBtn.addEventListener('click', async () => {
      const { toggleTheme } = await import('./theme.js');
      toggleTheme();
    });
  }

  const langBtn = document.getElementById('langBtn');
  const langDropdown = document.getElementById('langDropdown');
  if (langBtn && langDropdown) {
    langBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      langDropdown.classList.toggle('open');
    });
    document.querySelectorAll('.lang-option').forEach(btn => {
      btn.addEventListener('click', async () => {
        const { setLang, getLang } = await import('./i18n.js');
        setLang(btn.dataset.lang);
        const label = document.getElementById('langLabel');
        if (label) label.textContent = btn.dataset.lang.toUpperCase();
        langDropdown.classList.remove('open');
      });
    });
    document.addEventListener('click', () => langDropdown.classList.remove('open'));
  }
}
