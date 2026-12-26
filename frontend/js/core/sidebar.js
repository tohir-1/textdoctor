/**
 * Shared app sidebar – consistent navigation across all app pages
 */
export function getSidebarHTML(active = 'checker') {
  const items = [
    { section: 'Asosiy', links: [
      { id: 'dashboard', href: 'dashboard.html', icon: '📊', label: 'Boshqaruv' },
      { id: 'checker', href: 'checker.html', icon: '✏️', label: 'Tekshiruv' },
    ]},
    { section: 'AI vositalar', links: [
      { id: 'rewriter', href: 'rewriter.html', icon: '✨', label: 'Qayta yozish' },
      { id: 'translator', href: 'translator.html', icon: '🌐', label: 'Tarjima' },
      { id: 'summarizer', href: 'summarizer.html', icon: '📋', label: 'Qisqartirish' },
    ]},
    { section: 'Boshqa', links: [
      { id: 'document', href: 'document.html', icon: '📄', label: 'Hujjatlar' },
    ]},
  ];

  let html = `
    <aside class="sidebar" id="sidebar">
      <div class="sidebar-header">
        <a href="../index.html" class="logo">
          <span class="logo-icon">🩺</span>
          <span>TextDoctor</span>
        </a>
      </div>
      <nav class="sidebar-nav">`;

  for (const sec of items) {
    html += `<div class="sidebar-section"><div class="sidebar-section-title">${sec.section}</div>`;
    for (const link of sec.links) {
      const cls = link.id === active ? 'sidebar-link active' : 'sidebar-link';
      html += `<a href="${link.href}" class="${cls}">${link.icon} ${link.label}</a>\n`;
    }
    html += `</div>`;
  }

  html += `
      </nav>
    </aside>`;
  return html;
}

export function getAppHeaderHTML(title = 'TextDoctor') {
  return `
    <header class="app-header">
      <div class="flex items-center gap-3">
        <button class="btn btn-ghost btn-icon" id="sidebarToggle" aria-label="Menu">☰</button>
        <h1 style="font-size:1.125rem">${title}</h1>
      </div>
      <div class="flex items-center gap-3">
        <button class="theme-toggle" id="themeToggle" aria-label="Theme">🌓</button>
        <a href="../index.html" class="btn btn-ghost btn-sm">Bosh sahifa</a>
      </div>
    </header>`;
}

export function initSidebarControls() {
  document.getElementById('sidebarToggle')?.addEventListener('click', () => {
    document.getElementById('sidebar')?.classList.toggle('open');
  });
  document.getElementById('themeToggle')?.addEventListener('click', async () => {
    const { toggleTheme } = await import('./theme.js');
    toggleTheme();
  });
}
