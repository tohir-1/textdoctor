/**
 * Document text extraction
 * TXT – native
 * PDF – PDF.js (CDN)
 * DOCX – Mammoth.js (CDN)
 */

const MAX_SIZE = 5 * 1024 * 1024; // 5 MB

export async function extractTextFromFile(file) {
  if (!file) throw new Error('Fayl tanlanmagan');
  if (file.size > MAX_SIZE) throw new Error('Fayl juda katta (max 5 MB)');

  const name = file.name.toLowerCase();
  const type = file.type || '';

  if (name.endsWith('.txt') || type === 'text/plain') {
    return await readAsText(file);
  }
  if (name.endsWith('.pdf') || type === 'application/pdf') {
    return await extractPdf(file);
  }
  if (name.endsWith('.docx') || type.includes('wordprocessingml')) {
    return await extractDocx(file);
  }
  throw new Error('Qo‘llab-quvvatlanmaydigan format. TXT, PDF yoki DOCX yuklang.');
}

function readAsText(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Faylni o‘qib bo‘lmadi'));
    reader.readAsText(file, 'UTF-8');
  });
}

function readAsArrayBuffer(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('Faylni o‘qib bo‘lmadi'));
    reader.readAsArrayBuffer(file);
  });
}

async function extractPdf(file) {
  // Load PDF.js from CDN if needed
  if (!window.pdfjsLib) {
    await loadScript('https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js');
    window.pdfjsLib.GlobalWorkerOptions.workerSrc =
      'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
  }
  const buffer = await readAsArrayBuffer(file);
  const pdf = await window.pdfjsLib.getDocument({ data: buffer }).promise;
  const parts = [];
  const maxPages = Math.min(pdf.numPages, 50); // safety limit
  for (let i = 1; i <= maxPages; i++) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    const strings = content.items.map((item) => item.str);
    parts.push(strings.join(' '));
  }
  return parts.join('\n\n').trim();
}

async function extractDocx(file) {
  if (!window.mammoth) {
    await loadScript('https://cdnjs.cloudflare.com/ajax/libs/mammoth/1.6.0/mammoth.browser.min.js');
  }
  const buffer = await readAsArrayBuffer(file);
  const result = await window.mammoth.extractRawText({ arrayBuffer: buffer });
  return (result.value || '').trim();
}

function loadScript(src) {
  return new Promise((resolve, reject) => {
    if (document.querySelector(`script[src="${src}"]`)) {
      resolve();
      return;
    }
    const s = document.createElement('script');
    s.src = src;
    s.onload = resolve;
    s.onerror = () => reject(new Error('Kutubxonani yuklab bo‘lmadi: ' + src));
    document.head.appendChild(s);
  });
}
