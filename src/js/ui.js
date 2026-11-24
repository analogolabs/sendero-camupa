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
let uid = 0;
/* Sello circular de estación: doble filete, «ESTACIÓN» en curva y número grande */
export function sello(n, word = 'ESTACIÓN', size = 104, cls = '') {
  const id = 'sp' + (++uid);
  return `<svg class="sello ${cls}" width="${size}" height="${size}" viewBox="0 0 100 100" role="img" aria-label="${word} ${n}">
    <circle cx="50" cy="50" r="47" fill="none" stroke="currentColor" stroke-width="2.4"/><circle cx="50" cy="50" r="42" fill="none" stroke="currentColor" stroke-width="1"/>
    <defs><path id="${id}" d="M50 50m-34 0a34 34 0 1 1 68 0"/></defs>
    <text><textPath href="#${id}" startOffset="50%" text-anchor="middle">${word.toUpperCase()}</textPath></text>
    <text class="num" x="50" y="68" text-anchor="middle">${n}</text></svg>`;
}
export const netIcon = on => on
  ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 18v-3M9 18v-7M14 18V7M19 18V4"/></svg>'
  : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 18v-3M9 18v-7M14 18V7M19 18V4"/><path d="M3 3l18 18"/></svg>';
/* Imagen final solo si figura en ilus/manifest.json (contrato ilus/<especie>/<tipo>.webp); si no, nada: queda la maqueta (canvas) */
export const ilusImg = (id, tipo = 'habito') => S.ILUS?.[id]?.includes(tipo)
  ? `<img src="${url(`ilus/${id}/${tipo}.webp`)}" alt="" loading="lazy" decoding="async" onerror="this.remove()">` : '';
