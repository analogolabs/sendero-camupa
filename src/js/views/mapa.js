import { S } from '../i18n.js';
import { url, store } from '../config.js';
import { ARROW } from '../ui.js';

export function mapa() {
  const { T, DATA } = S, E = DATA.especies, vis = new Set(store.json('sc-vis', []));
  const est = e => { const [x, y] = e.mapa || [0, 0]; return `<g class="est${vis.has(e.id) ? ' visitada' : ''}" data-id="${e.id}" role="button" tabindex="0" aria-pressed="false" aria-label="${T.estacionS} ${e.estacion}, ${e.nombre}">
      <circle class="hit" cx="${x}" cy="${y}" r="30"/><circle class="anillo" cx="${x}" cy="${y}" r="23"/><circle class="base" cx="${x}" cy="${y}" r="17"/>
      <text class="n" x="${x}" y="${y + 6}">${e.estacion}</text><text class="nm" x="${x}" y="${y + 38}">${e.nombre}</text></g>`; };
  return { title: T.mapaT, html: `<div class="wrap"><div class="pagina-t"><p class="eyebrow">${T.estaciones(E.length)}</p><h1>${T.mapaT}</h1><p>${T.mapaP}</p></div>
    <div class="mapa-wrap"><svg class="mapa-svg" viewBox="0 0 360 260" role="group" aria-label="${T.mapaAlt}">
      <g class="curva"><path d="M-10 60C60 30 120 80 190 50S320 20 370 50"/><path d="M-10 100C70 70 130 130 200 92S320 70 370 98"/><path d="M-10 150C60 130 130 190 210 150S320 120 370 150"/><path d="M-10 210C80 190 150 240 230 205S330 190 370 215"/></g>
      <path class="sendero" d="M14 232C70 196 100 200 130 170S200 150 240 118S310 70 346 36"/>
      ${E.map(est).join('')}
      <text class="rotulo" x="14" y="250">${T.entrada.toUpperCase()}</text>
      <g transform="translate(330 28)"><path class="norte" d="M0-16L7 8 0 3-7 8z"/><text class="rotulo" y="22" text-anchor="middle">${T.norte}</text></g></svg>
    <div class="etiqueta hoja-est" id="hoja"><div class="pad"><p class="vacio">${T.toca}</p></div></div></div></div>`,
  bind(root) {
    const hoja = root.querySelector('#hoja .pad');
    const sel = id => {
      root.querySelectorAll('.est').forEach(g => g.setAttribute('aria-pressed', g.dataset.id === id));
      const e = E.find(x => x.id === id); if (!e) return;
      hoja.innerHTML = `<div><p class="eyebrow">${T.estacion(e.estacion, E.length)}</p><h2>${e.nombre}</h2><p class="lat" style="color:var(--tierra)">${e.cientifico}</p></div><a class="btn pequeno" href="${url('e/' + e.id)}" data-link>${T.abrir}${ARROW}</a>`;
    };
    root.querySelectorAll('.est').forEach(g => { g.onclick = () => sel(g.dataset.id); g.onkeydown = ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); sel(g.dataset.id); } }; });
  } };
}
