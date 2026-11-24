import { S } from '../i18n.js';
import { url, store, norm } from '../config.js';
import { ilusImg } from '../ui.js';

const visitadas = () => new Set(store.json('sc-vis', []));
export function card(e, i = 0) {
  const { T } = S, v = visitadas().has(e.id);
  const alto = e.etapas.at(-1).dato.split('·')[0].trim();
  return `<a class="card imp${v ? ' visitada' : ''}" style="--i:${i}" href="${url('e/' + e.id)}" data-link data-id="${e.id}">
    <div class="etiqueta etiqueta-doble"><div class="pad">
      <div class="n" aria-hidden="true">${e.estacion}</div>
      <div><h3>${e.nombre}</h3><div class="lat">${e.cientifico}</div><div class="dato">${T.estacion(e.estacion, S.DATA.especies.length)} · ${alto}</div>
        <div class="vis"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="square"><path d="M4 12l5 5L20 6"/></svg>${T.visitada}</div></div>
      <div class="thumb"><canvas data-mini="${e.id}" role="img" aria-label="${e.nombre}, ${T.adulta}"></canvas>${ilusImg(e.id)}</div>
    </div></div></a>`;
}
export function catalogo() {
  const { T, DATA } = S, E = DATA.especies, umbral = S.BASE.config?.umbralFiltros ?? 12, busca = E.length > umbral;
  return { title: T.catT, html: `<div class="wrap">
    <div class="pagina-t"><p class="eyebrow">${T.n(E.length)}</p><h1>${T.catT}</h1><p>${T.catP}</p></div>
    ${busca ? `<div class="buscar"><label class="sr" for="q">${T.buscar}</label><input id="q" type="search" placeholder="${T.buscar}" autocomplete="off"></div>` : ''}
    <div class="grid" id="lista" style="padding-bottom:var(--s8)">${E.map((e, i) => card(e, i)).join('')}</div>
    <p class="aviso" id="vacio" hidden>${T.sinRes}</p></div>`,
  bind(root) {
    const q = root.querySelector('#q'); if (!q) return;
    q.oninput = () => {
      const k = norm(q.value); let n = 0;
      root.querySelectorAll('.card').forEach(c => { const e = E.find(x => x.id === c.dataset.id); const ok = !k || norm([e.nombre, e.cientifico, e.otros].join(' ')).includes(k); c.hidden = !ok; if (ok) n++; });
      root.querySelector('#vacio').hidden = n > 0;
    };
  } };
}
