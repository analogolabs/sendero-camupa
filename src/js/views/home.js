import { S } from '../i18n.js';
import { ARROW, num, figura } from '../ui.js';
import { card } from './catalogo.js';
import { esBoceto } from '../escena.js';
import { url } from '../config.js';

export function home() {
  const { T, DATA } = S, s = DATA.sendero, E = DATA.especies;
  const dia = E[Math.floor(Date.now() / 864e5) % E.length];
  return { title: null, html: `
  <section class="hero"><div class="wrap hero-in">
    <div class="hero-primera">
      <div class="hero-cab">
        <p class="eyebrow">${T.homeKicker}</p>
        <h1>${s.titular}</h1>
      </div>
      <a class="hero-arte" href="${url('e/' + dia.id)}" data-link data-e="${dia.id}" aria-label="${T.dia}: ${dia.nombre}">
        ${figura(dia.id, dia.etapas.length - 1, dia.nombre)}
        <span class="leyenda">${num(dia.estacion)}<span>${T.dia}: <b>${dia.nombre}</b> · <i>${dia.cientifico}</i>${esBoceto(dia.id) ? `<small>${T.boceto}</small>` : ''}</span></span>
      </a>
      <div class="ctas"><a class="btn" href="${url('e/' + E[0].id)}" data-link>${T.cta1}${ARROW}</a><a class="btn ghost" href="${url('catalogo')}" data-link>${T.cta2}</a></div>
    </div>
    <p class="intro">${s.intro}</p>
  </div></section>
  <section class="wrap sec"><h2 class="sec-t">${T.especies}</h2><div class="grid">${E.map((e, i) => card(e, i)).join('')}</div></section>
  <section class="wrap sec"><h2 class="sec-t">${T.como}</h2>
    <ol class="pasos">${s.pasos.map(([t, d]) => `<li><div><b>${t}</b><span>${d}</span></div></li>`).join('')}</ol>
    <p class="aviso">${DATA.aviso}</p></section>`, bind: () => {} };
}
