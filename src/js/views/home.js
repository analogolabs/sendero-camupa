import { S } from '../i18n.js';
import { ARROW, sello } from '../ui.js';
import { card } from './catalogo.js';
import { Tree } from '../tree.js';
import { url, store } from '../config.js';

export function home() {
  const { T, DATA } = S, s = DATA.sendero, E = DATA.especies;
  const dia = E[Math.floor(Date.now() / 864e5) % E.length];
  return { title: null, html: `
  <section class="hero"><div class="wrap hero-in">
    <div class="hero-txt">
      <p class="eyebrow imp" style="--i:0">${T.homeKicker}</p>
      <h1 class="imp" style="--i:1">${titular(s.titular)}</h1>
      <p class="intro imp" style="--i:2">${s.intro}</p>
      <div class="ctas imp" style="--i:3"><a class="btn" href="${url('e/' + E[0].id)}" data-link>${T.cta1}${ARROW}</a><a class="btn ghost" href="${url('catalogo')}" data-link>${T.cta2}</a></div>
    </div>
    <a class="hero-arte imp" style="--i:2;text-decoration:none" href="${url('e/' + dia.id)}" data-link aria-label="${T.dia}: ${dia.nombre}">
      <canvas data-mini="${dia.id}" aria-hidden="true"></canvas>${sello(dia.estacion, T.estacionS, 104, 'cae')}
      <span class="leyenda">${T.dia}: <b>${dia.nombre}</b> · <i>${dia.cientifico}</i></span>
    </a>
  </div></section>
  <section class="wrap sec"><h2 class="sec-t">${T.especies}</h2><div class="grid">${E.map((e, i) => card(e, i)).join('')}</div></section>
  <section class="wrap sec" style="padding-top:0"><h2 class="sec-t">${T.como}</h2>
    <ol class="pasos">${s.pasos.map(([t, d]) => `<li><div><b>${t}</b><span>${d}</span></div></li>`).join('')}</ol>
    <p class="aviso">${DATA.aviso}</p></section>`, bind: () => {} };
}
/* Resalta la última palabra del titular en cursiva achiote */
function titular(t) { const w = t.split(' '); if (w.length < 3) return t; const last = w.pop(); return `${w.join(' ')} <em>${last}</em>`; }
