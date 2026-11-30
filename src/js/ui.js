import { url } from './config.js';
import { S } from './i18n.js';
export const ic = (d, cls = 'ln') => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
export const ARROW = ic('M5 12h14M13 6l6 6-6 6');
export const BACK = ic('M19 12H5M11 6l-6 6 6 6');
export const PLAY = `<svg class="pl" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z"/></svg><svg class="pa" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h3.6v14H7zM13.4 5H17v14h-3.4z"/></svg>`;
export const ICONS = {
  sendero: 'M5 21c0-6 6-5 6-10S6 9 6 4M13 21c0-5 6-4 6-9',
  catalogo: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
  mapa: 'M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14',
  mas: 'M4 7h16M4 12h16M4 17h10'
};
/* número de estación: confirma «estoy frente a este árbol» */
export const num = (n, label) => `<span class="num"${label ? ` role="img" aria-label="${label} ${n}"` : ' aria-hidden="true"'}>${n}</span>`;
export const netIcon = on => on
  ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 18v-3M9 18v-7M14 18V7M19 18V4"/></svg>'
  : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 18v-3M9 18v-7M14 18V7M19 18V4"/><path d="M3 3l18 18"/></svg>';
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
/* ilustración de una etapa (la rellena escena.pintarFiguras) */
export const figura = (id, k, alt) => `<div class="fig ilus" data-fig="${id}:${k}" role="img" aria-label="${esc(alt)}"></div>`;

/* fotografías de referencia (data: fotos/fotos.json) */
export const foto = id => S.FOTOS?.find(f => f.id === id);
export const fotoImg = (f, alt, sizes) => `<img${f.alto > f.ancho ? ' class="alta"' : ''} src="${url(`fotos/${f.id}-480.webp`)}" srcset="${url(`fotos/${f.id}-480.webp`)} 480w, ${url(`fotos/${f.id}-960.webp`)} ${f.ancho}w" sizes="${sizes}" width="${f.ancho}" height="${f.alto}" alt="${esc(alt)}" loading="lazy" decoding="async">`;
export const credito = f => `<span class="credito"><a href="${esc(f.fuente)}" target="_blank" rel="noopener">${esc(f.autor)}</a>${f.licencia_url ? `<a href="${esc(f.licencia_url)}" target="_blank" rel="noopener license">${esc(f.licencia)}</a>` : `<span>${esc(f.licencia)}</span>`}</span>`;
