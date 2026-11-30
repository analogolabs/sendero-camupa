/* Saberes propios: voces de sabedoras y sabedores. Solo llegan aquí los datos autorizados (ver saberes-filtro.js).
   Todas las voces tienen la misma jerarquía y el orden de los datos. Nada se rellena con texto de ejemplo. */
import { S } from '../i18n.js';
import { url } from '../config.js';
import { PLAY, esc } from '../ui.js';

export const voces = id => S.SABERES?.especies?.[id] || [];
export const apartado = () => {
  const a = S.SABERES?.apartado || {};
  return { nombre: a.nombre?.[S.lang] || a.nombre?.es || S.T.saberes, acordado: !!a.acordado };
};
/* texto traducible: si falta el idioma de la interfaz se muestra el que haya, marcado con su lang */
const trad = o => { if (!o) return null; const l = o[S.lang] ? S.lang : ['es', 'en', 'de'].find(x => o[x]); return l ? { l, t: o[l] } : null; };
const parrafo = o => { const x = trad(o); return x ? `<p${x.l === S.lang ? '' : ` lang="${x.l}"`}>${esc(x.t)}</p>` : null; };
const propia = (txt, v) => `<span class="propia" lang="${esc(v.lengua.etiqueta)}" dir="auto">${esc(txt)}</span>`;
const lenguaPueblo = v => [v.lengua.nombre, v.pueblo].filter(Boolean).map(esc).join(' · ');
const fecha = f => { const d = new Date(f + 'T12:00:00'); return isNaN(d) ? esc(f) : d.toLocaleDateString(S.lang === 'es' ? 'es-CO' : S.lang, { day: 'numeric', month: 'long', year: 'numeric' }); };
const quien = v => v.sabedor || v.pueblo || S.T.sinNombre;

/* pistas de audio de la especie, para el reproductor */
export function pistas(e) {
  const m = new Map();
  voces(e.id).forEach((v, i) => {
    const base = v.id || `${e.id}-voz-${i + 1}`, nombre = v.nombre || quien(v);
    if (v.pronunciacion) m.set(`${base}-pron`, { id: `${base}-pron`, title: `${S.T.vPron}: ${nombre}`, src: url(v.pronunciacion.audio), transcript: v.nombre, lang: v.lengua.etiqueta });
    for (const r of v.relatos) if (r.audio) m.set(`${base}-${r.id}`, { id: `${base}-${r.id}`, title: `${trad(r.titulo)?.t || S.T.vHist} · ${quien(v)}`, src: url(r.audio), transcript: r.texto_propio, lang: v.lengua.etiqueta });
  });
  return m;
}
const idVoz = (e, v, i) => v.id || `${e.id}-voz-${i + 1}`;
const boton = (track, etiqueta, texto) => `<button type="button" class="btn ghost js-play" data-track="${esc(track)}" data-label="${esc(texto)}" aria-label="${esc(etiqueta)}">${PLAY}<span class="js-lbl">${esc(texto)}</span></button>`;
const sinBoton = (texto, id) => `<button type="button" class="btn ghost" disabled aria-describedby="${id}">${PLAY}<span>${esc(texto)}</span></button>`;

/* Franja de la primera pantalla: el nombre en lengua propia, visible y audible, con el mismo tamaño para todas las voces. */
export function cabecera(e) {
  const { T } = S, V = voces(e.id), con = V.map((v, i) => [v, i]).filter(([v]) => v.nombre || v.pronunciacion);
  let cuerpo;
  if (!con.length) cuerpo = `<div class="voz-chip vacia"><button type="button" class="redondo" disabled aria-label="${T.sinGrabC}" aria-describedby="vc-nota">${PLAY}</button>
    <span><b>${T.vNombre}</b><small id="vc-nota">${T.porRecoger}</small></span></div>`;
  else cuerpo = `<ul class="tira" data-n="${Math.min(con.length, 3)}">${con.map(([v, i]) => {
    const id = idVoz(e, v, i), sub = lenguaPueblo(v) || esc(quien(v));
    const dentro = `<span><b>${v.nombre ? propia(v.nombre, v) : T.vPron}</b><small>${sub}</small></span>`;
    return `<li>${v.pronunciacion ? `<button type="button" class="voz-chip js-play" data-track="${esc(id)}-pron" aria-label="${esc(`${T.escucharPron}: ${v.nombre || quien(v)}`)}"><i class="redondo">${PLAY}</i>${dentro}</button>`
      : `<button type="button" class="voz-chip js-saberes" data-voz="${esc(id)}"><i class="redondo mudo" aria-hidden="true">–</i>${dentro}</button>`}</li>`;
  }).join('')}</ul>`;
  return `<div class="voces-cab${con.length > 1 ? ' varias' : ''}"><button type="button" class="enlace js-saberes">${esc(apartado().nombre)}${con.length > 1 ? ` · ${T.nVoces(con.length)}` : ''}<svg class="ln" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M6 13l6 6 6-6"/></svg></button>${cuerpo}</div>`;
}

const fila = (k, v, vacio) => `<div class="campo${v ? '' : ' falta'}"><dt>${k}</dt><dd>${v || vacio}</dd></div>`;
function voz(e, v, i, n) {
  const { T } = S, id = idVoz(e, v, i), F = T.porRecoger, sig = parrafo(v.significado);
  const relatos = v.relatos.map(r => {
    const tit = trad(r.titulo);
    return `<div class="relato">${tit ? `<h4 lang="${tit.l}">${esc(tit.t)}</h4>` : ''}${r.audio ? boton(`${id}-${r.id}`, `${T.escucharRel}: ${tit?.t || quien(v)}`, T.escucharRel) : ''}
      ${r.texto_propio ? `<p class="propia" lang="${esc(v.lengua.etiqueta)}" dir="auto">${esc(r.texto_propio)}</p>` : ''}${parrafo(r.traduccion) || ''}${r.narra ? `<p class="menor">${T.narra}: ${esc(r.narra)}</p>` : ''}</div>`;
  }).join('');
  const cred = [[T.comparte, quien(v)], [T.pronuncia, v.pronunciacion?.pronuncia], [T.registra, v.registro.quien], [T.fecha, v.registro.fecha && fecha(v.registro.fecha)],
    [T.permisoP, fecha(v.permiso.persona)], [T.permisoI, `${esc(v.permiso.instancia.nombre)}, ${fecha(v.permiso.instancia.fecha)}`]].filter(x => x[1]);
  return `<li class="voz" id="voz-${esc(id)}">
    <div class="voz-cab"><h3>${v.nombre ? propia(v.nombre, v) : `<span class="falta">${T.vNombre}: ${F}</span>`}</h3><p class="menor">${lenguaPueblo(v) || F}</p>${sig ? `<div class="signif">${sig}</div>` : ''}
      ${v.pronunciacion ? boton(`${id}-pron`, `${T.escucharPron}: ${v.nombre || quien(v)}`, T.escucharPron) : `${sinBoton(T.sinGrabC, `sg-${esc(id)}`)}<p class="menor" id="sg-${esc(id)}">${T.sinGrabacion}</p>`}</div>
    <details${n === 1 ? ' open' : ''}><summary>${T.leerVoz}<span class="sr">: ${esc(v.nombre || quien(v))}</span></summary>
      <dl>${fila(T.vSaber, parrafo(v.saber), F)}${fila(T.vTerr, parrafo(v.territorio), F)}${fila(T.vUsos, parrafo(v.usos), F)}${fila(T.vHist, relatos, F)}</dl>
      <h4 class="cred-t">${T.vCred}</h4><dl class="cred">${cred.map(([k, x]) => `<div><dt>${k}</dt><dd>${k === T.comparte || k === T.pronuncia || k === T.registra ? esc(x) : x}</dd></div>`).join('')}</dl>
    </details></li>`;
}
export function modulo(e) {
  const { T } = S, V = voces(e.id), a = apartado(), F = T.porRecoger;
  const vacio = `<div class="voz vacia"><dl>${fila(T.vNombre, '', F)}${fila(T.vLengua, '', F)}
    <div class="campo falta"><dt>${T.vPron}</dt><dd>${F}${sinBoton(T.sinGrabC, 'sg-vacio')}<span class="menor" id="sg-vacio">${T.sinGrabacion}</span></dd></div>
    ${fila(T.vSaber, '', F)}${fila(T.vTerr, '', F)}${fila(T.vUsos, '', F)}${fila(T.vCred, '', F)}</dl></div>`;
  return `<section class="modulo saberes" id="saberes" aria-labelledby="saberes-t" tabindex="-1">
    <h2 id="saberes-t">${esc(a.nombre)}</h2>${a.acordado ? '' : `<p class="marca-pend">${T.porAcordar}</p>`}
    <p class="intro-m">${T.saberesIntro}</p>
    ${V.length ? `${V.length > 1 ? `<p class="menor">${T.nVoces(V.length)}</p>` : ''}<ol class="pila">${V.map((v, i) => voz(e, v, i, V.length)).join('')}</ol>` : vacio}
  </section>`;
}
