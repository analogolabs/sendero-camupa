import { S } from '../i18n.js';
import { url, store, clamp, smooth, mmss, reduceMotion } from '../config.js';
import { ARROW, BACK, PLAY, num, figura, foto, fotoImg, credito, esc } from '../ui.js';
import { Escena, fmt, pintarFiguras } from '../escena.js';
import * as Saberes from './saberes.js';
import * as Player from '../player.js';

const marcarVisitada = id => { const v = new Set(store.json('sc-vis', [])); v.add(id); store.set('sc-vis', JSON.stringify([...v])); };
/* primera frase a la vista; el resto, a pedido */
const partir = t => { const m = t.match(/^(.+?[.!?])\s+(?=\S)(.*)$/s); return m ? [m[1], m[2]] : [t, '']; };
const ABAJO = '<svg class="ln" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M6 13l6 6 6-6"/></svg>';

export function ficha(id, est) {
  const { T, DATA } = S, E = DATA.especies, i = E.findIndex(x => x.id === id), e = E[i], prev = E[i - 1], next = E[i + 1];
  const nEst = est || e.estacion, n = e.etapas.length;
  const beats = [{ ch: 0, intro: true }]; e.etapas.forEach((t, k) => { beats.push({ ch: k }); if (foto(t.detalle)) beats.push({ ch: k, foto: true }); });
  const titFoto = f => T.partes[f.tipo] || f.tipo;
  const reconocer = (e.reconocer || []).map(r => ({ ...r, f: foto(r.foto) })).filter(r => r.f);
  const pie = id2 => reconocer.find(r => r.foto === id2)?.pie || '';
  const etiqueta = ([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`;

  const html = `<article class="ficha" data-id="${e.id}">
  <section class="story" id="story" style="--n:${beats.length}" aria-label="${esc(T.canvasAlt(e.nombre))}">
    ${beats.map((_, j) => `<i class="tope" style="--j:${j}" aria-hidden="true"></i>`).join('')}
    <div class="pin en-intro" data-b="0">
      <div class="cab">
        <div class="cab-intro">
          <div class="cab-nombre">${num(nEst)}<div><p class="eyebrow">${T.estacion(nEst, E.length)}</p><h1>${e.nombre}</h1><p class="cient"><i>${e.cientifico}</i></p></div></div>
          ${Saberes.cabecera(e)}
        </div>
        <div class="cab-etapa"><div><p class="cab-especie">${num(nEst)} ${e.nombre}</p><p class="lectura" aria-live="polite"><b id="ro-a"></b> <span id="ro-h"></span></p></div>
          <button type="button" class="btn ghost compacto js-play" data-narra aria-label="${T.escuchar}">${PLAY}<span class="js-lbl">${T.escuchar}</span></button></div>
      </div>
      <div class="escena-caja">
        <div class="escena" id="escena" role="img" aria-label="${esc(T.canvasAlt(e.nombre))}"></div>
        <div class="marcas" id="marcas"><div class="nota" id="nota" role="note" hidden></div></div>
        ${e.etapas.map((t, k) => { const f = foto(t.detalle); return f ? `<figure class="detalle" data-i="${k}" hidden>${fotoImg(f, pie(f.id), '(min-width:900px) 55vw, 100vw')}<figcaption><b>${titFoto(f)}</b> ${pie(f.id)}<small>${f.del_sendero ? T.fotoSendero : T.fotoRef}</small>${credito(f)}</figcaption></figure>` : ''; }).join('')}
      </div>
      <nav class="rail" id="rail" aria-label="${T.riel}">${e.etapas.map((t, k) => `<button type="button" data-k="${k}" aria-label="${T.verEtapa(k === 0 ? T.hoy : t.etiqueta)}"><i aria-hidden="true"></i><span>${k === 0 ? T.hoy : t.etiqueta}</span></button>`).join('')}</nav>
      <div class="copy">
        <div class="slide intro" data-b="0">
          <p class="frase">${e.frase}</p>
          <div class="acciones"><button type="button" class="btn js-play" data-narra data-main>${PLAY}<span class="js-lbl">${T.escuchar}</span><span class="js-dur"></span></button></div>
          <button type="button" class="pista js-crecer"><span class="t-m">${T.desliza}</span><span class="t-pc">${T.deslizaPc}</span>${ABAJO}</button></div>
        ${e.etapas.map((t, k) => { const [a, b] = partir(t.texto), bs = beats.map((x, j) => x.ch === k && !x.intro ? j : -1).filter(j => j >= 0); return `<article class="slide" data-b="${bs.join(',')}" data-i="${k}">
          <div class="mini-escena escena"></div>
          <h3>${t.titulo}</h3><p>${a}${b ? `<span class="resto"> ${b}</span>` : ''}</p>
          <div class="slide-pie"><p class="dato">${t.dato}</p>${b ? `<button type="button" class="mas-texto" aria-expanded="false">${T.leerMas}</button>` : ''}</div></article>`; }).join('')}
      </div>
    </div>
  </section>
  <ol class="sr" aria-label="${T.etapasSr}">${e.etapas.map(t => `<li><b>${t.titulo}</b>. ${t.texto} ${t.dato}</li>`).join('')}</ol>
  <audio id="au" preload="metadata" src="${url(e.audio)}"></audio>

  <div class="wrap ficha-cuerpo">
    ${Saberes.modulo(e)}
    <section class="modulo" aria-labelledby="rec-t"><h2 id="rec-t">${T.reconocer}</h2>
      <div class="lede">${e.lede.map(p => `<p>${p}</p>`).join('')}</div>
      <p class="marca-pend">${T.fotosRef}</p>
      <ul class="fotos">${reconocer.map(r => `<li><figure>${fotoImg(r.f, r.pie, '(min-width:1100px) 360px, (min-width:700px) 46vw, 100vw')}<figcaption><b>${titFoto(r.f)}</b><span>${r.pie}</span>${credito(r.f)}</figcaption></figure></li>`).join('')}</ul>
      <p class="aviso">${T.porValidarFoto} <a href="${url('creditos')}" data-link>${T.verCreditos}</a></p></section>
    <section class="modulo" aria-labelledby="dat-t"><h2 id="dat-t">${T.datos}</h2>
      <p class="hoja-txt">${e.ciencia_texto}</p>
      <dl class="etiquetas">${[...e.ciencia, [T.familia, e.familia], [T.otros, e.otros], [T.porte, T.porteV[e.porte] || '']].filter(x => x[1]).map(etiqueta).join('')}</dl>
      <p class="aviso">${T.porValidar}</p></section>
    <section class="modulo" aria-labelledby="vis-t"><h2 id="vis-t">${T.visita}</h2><div class="visita">${e.visita.map(([k, v]) => `<div><h3>${k}</h3><p>${v}</p></div>`).join('')}</div></section>
    <section class="modulo comu" aria-labelledby="com-t"><h2 id="com-t">${e.comunidad_titulo}</h2>${e.comunidad.map(p => `<p>${p}</p>`).join('')}
      <dl class="etiquetas"><div><dt>${T.sembradoPor}</dt><dd>${T.comunidadNombre} · ${e.siembra?.anio || ''}</dd></div></dl>
      <details class="transc"><summary>${T.transc} · ${e.audio_titulo}</summary><p>${e.transcripcion}</p></details></section>
    <section class="modulo siguiente" aria-labelledby="sig-t"><h2 id="sig-t">${T.sigueSendero}</h2>
      ${next ? `<a class="tarjeta sig-card" href="${url('e/' + next.id)}" data-link data-e="${next.id}">${num(next.estacion)}<div><p class="eyebrow">${T.sig}</p><h3>${next.nombre}</h3><p class="cient"><i>${next.cientifico}</i></p></div><div class="thumb">${figura(next.id, next.etapas.length - 1, next.nombre)}</div></a>`
        : `<p>${T.ultima}</p>`}
      <div class="sig-links">${prev ? `<a class="btn ghost" href="${url('e/' + prev.id)}" data-link data-vt="atras">${BACK}${T.ant}: ${prev.nombre}</a>` : ''}<a class="btn ghost" href="${url('mapa')}" data-link>${T.verMapa}</a><a class="btn ghost" href="${url('catalogo')}" data-link>${T.verCat}</a></div>
    </section>
    <p class="aviso">${DATA.aviso}</p>
  </div></article>`;

  return { title: `${e.nombre} · ${T.estacion(nEst, E.length)}`, html, bind: root => bind(root, e, beats) };
}

function bind(root, e, beats) {
  const { T } = S, cleanups = [], fin = () => cleanups.forEach(f => f());
  marcarVisitada(e.id);
  const $ = s => root.querySelector(s), $$ = s => [...root.querySelectorAll(s)];
  const story = $('#story'), pin = story.querySelector('.pin'), au = $('#au'), reduce = reduceMotion();
  pintarFiguras(root);

  /* audio: la narración y las voces en lengua propia comparten reproductor */
  const narracion = { id: e.id, title: e.audio_titulo, transcript: e.transcripcion, src: url(e.audio) };
  const pistas = Saberes.pistas(e);
  Player.attach(au, narracion);
  const playBtns = $$('.js-play'), dur = $('.js-dur');
  const sync = st => {
    for (const b of playBtns) {
      const narra = b.hasAttribute('data-narra'), activo = st.playing && st.id === (narra ? e.id : b.dataset.track);
      b.classList.toggle('sonando', activo);
      const l = b.querySelector('.js-lbl'); if (!l) continue;
      const txt = activo ? T.pausar : narra ? (b.hasAttribute('data-main') && st.saved > 5 ? T.continuar(mmss(st.saved)) : T.escuchar) : b.dataset.label;
      l.textContent = txt; if (narra) b.setAttribute('aria-label', txt);
    }
    if (dur) dur.textContent = st.dur && !(st.saved > 5) ? `· ${mmss(st.dur)}` : '';
  };
  playBtns.forEach(b => b.onclick = () => Player.play(b.hasAttribute('data-narra') ? narracion : pistas.get(b.dataset.track)));
  cleanups.push(Player.onState(sync)); sync(Player.state());
  au.addEventListener('error', () => { const id = Player.state().id; playBtns.filter(b => id === e.id ? b.hasAttribute('data-narra') : b.dataset.track === id).forEach(b => { b.disabled = true; const l = b.querySelector('.js-lbl'); if (l) l.textContent = T.audioNo; }); });

  /* enlaces a los saberes desde la primera pantalla */
  $$('.js-saberes').forEach(b => b.onclick = () => {
    const v = b.dataset.voz && $(`#voz-${CSS.escape(b.dataset.voz)}`), dest = v || $('#saberes');
    if (v) v.querySelector('details').open = true;
    dest.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); $('#saberes').focus({ preventScroll: true });
  });

  /* movimiento reducido: etapas apiladas, cada una con su escena quieta */
  if (reduce) {
    document.body.classList.add('reduce'); cleanups.push(() => document.body.classList.remove('reduce'));
    const quietas = [new Escena($('#escena'), e)];
    $$('.mini-escena').forEach((el, k) => quietas.push(new Escena(el, e)));
    quietas.forEach((q, j) => q.set(Math.max(0, j - 1)));
    cleanups.push(() => quietas.forEach(q => q.destroy()));
    $('.js-crecer').onclick = () => $('.slide[data-i="0"]').scrollIntoView();
    $$('.mas-texto').forEach(b => b.remove());
    return fin;
  }

  const slides = [...story.querySelectorAll('.slide')], detalles = $$('.detalle'), railBtns = $$('#rail button');
  const split = () => matchMedia('(min-width:900px)').matches;
  const N = beats.length, caja = $('.escena-caja'), mk = $('#marcas'), nota = $('#nota');

  /* marcas tocables: un botón real por detalle (objetivo 48 px) sobre el punto que la escena calcula; nota corta anclada */
  const marcas = e.etapas.flatMap((t, i) => (t.marcas || []).map((m, j) => ({ i, j, t: m.t })));
  nota.insertAdjacentHTML('beforebegin', marcas.map(m => `<button type="button" class="marca" data-m="${m.i}:${m.j}" aria-expanded="false" aria-label="${m.t}" hidden><b aria-hidden="true"></b><i aria-hidden="true">${m.j + 1}</i></button>`).join(''));
  const mBtn = {}; mk.querySelectorAll('.marca').forEach(b => mBtn[b.dataset.m] = b);
  let abierta = null, pos = {}, fijo = null;
  const hoverOk = matchMedia('(hover:hover)');
  let sinAbrir = false;   // al devolver el foco tras Esc, el focusin no debe reabrir la nota
  const cerrar = devolver => { if (!abierta) return; const b = mBtn[abierta]; b.setAttribute('aria-expanded', 'false'); nota.hidden = true; abierta = null; if (devolver) { sinAbrir = true; b.focus(); sinAbrir = false; } };
  const colocar = () => {
    if (!abierta) return;
    const p = pos[abierta]; if (!p) return soltar();
    const W = mk.clientWidth, H = mk.clientHeight, w = nota.offsetWidth, h = nota.offsetHeight;
    const x = clamp(p.x - w / 2, 8, Math.max(8, W - 8 - w)), abajo = p.y - 28 - h < 4;
    const y = abajo ? Math.min(p.y + 28, H - h - 4) : p.y - 28 - h;
    nota.style.transform = `translate(${Math.round(x)}px,${Math.round(y)}px)`;
    nota.style.setProperty('--ax', clamp(p.x - x, 14, w - 14).toFixed(0) + 'px');
    nota.classList.toggle('arriba', !abajo);
  };
  const abrir = id => {
    if (abierta && abierta !== id) mBtn[abierta].setAttribute('aria-expanded', 'false');
    abierta = id; mBtn[id].setAttribute('aria-expanded', 'true');
    nota.textContent = marcas.find(x => `${x.i}:${x.j}` === id).t; nota.hidden = false; colocar();
  };
  const soltar = devolver => { fijo = null; cerrar(devolver); };
  mk.addEventListener('click', ev => { const b = ev.target.closest('.marca'); if (!b) return; const id = b.dataset.m; if (fijo === id) soltar(); else { fijo = id; abrir(id); } });
  mk.addEventListener('mouseover', ev => { const b = ev.target.closest('.marca'); if (b && hoverOk.matches && !fijo) abrir(b.dataset.m); });
  mk.addEventListener('mouseout', ev => { if (ev.target.closest('.marca') && hoverOk.matches && !fijo && !ev.relatedTarget?.closest?.('.marca')) cerrar(); });
  mk.addEventListener('focusin', ev => { const b = ev.target.closest('.marca'); if (b && !sinAbrir && b.matches(':focus-visible') && !fijo) abrir(b.dataset.m); });
  mk.addEventListener('focusout', ev => { if (!fijo && ev.target.closest('.marca') && !ev.relatedTarget?.closest?.('.marca')) cerrar(); });
  const fuera = ev => { if (abierta && !ev.target.closest('.marca,.nota')) soltar(); };
  const esc2 = ev => { if (ev.key !== 'Escape') return; if (abierta) soltar(true); else leer(null); };
  document.addEventListener('pointerdown', fuera); addEventListener('keydown', esc2);
  cleanups.push(() => { document.removeEventListener('pointerdown', fuera); removeEventListener('keydown', esc2); });

  let enFoto = false, enIntro = false;
  const onMarks = (k, list, { W, H, rotulo }) => {
    pos = {};
    const puestos = [];
    // en la entrada la planta va limpia: las marcas aparecen en el primer paso, junto a su texto
    for (const q of enFoto || enIntro ? [] : list) {
      const id = k + ':' + q.j, lado = q.x < W / 2 ? -1 : 1;
      let x = clamp(q.x, 26, W - 26), y = clamp(q.y, 26, H - 26);
      // dos detalles muy juntos no pueden pisarse: el segundo se aparta (áreas de 48 px sin solaparse)
      for (let t = 0; t < 10 && puestos.some(o => Math.abs(o.x - x) < 49 && Math.abs(o.y - y) < 49); t++) { x = clamp(x + lado * 26, 26, W - 26); if (x === 26 || x === W - 26) y = clamp(y - 26, 26, H - 26); }
      // tampoco tapan el rótulo «Antes: … m»
      if (rotulo && x + 18 > rotulo.x && y + 18 > rotulo.y && y - 18 < rotulo.y + rotulo.h) x = clamp(rotulo.x - 20, 26, W - 26);
      puestos.push({ x, y }); pos[id] = { x, y, dx: q.x - x, dy: q.y - y };
    }
    for (const id in mBtn) {
      const p = pos[id], b = mBtn[id];
      b.hidden = !p;
      if (p) {
        b.style.transform = `translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px)`;
        // si el botón se apartó para no pisar a otro, una línea lo une con el rasgo que señala
        const d = Math.hypot(p.dx, p.dy), guia = b.firstElementChild;
        guia.style.width = d > 16 ? d.toFixed(0) + 'px' : '0'; guia.style.rotate = Math.atan2(p.dy, p.dx).toFixed(3) + 'rad';
      } else if (abierta === id) soltar();
    }
    colocar();
  };
  const escena = new Escena($('#escena'), e, { onMarks });
  cleanups.push(() => escena.destroy());

  /* «Leer más»: el texto completo ocupa la escena solo cuando se pide */
  const leer = s => {
    slides.forEach(x => { const on = x === s; x.classList.toggle('abierta', on); const b = x.querySelector('.mas-texto'); if (b) { b.setAttribute('aria-expanded', on); b.textContent = on ? T.cerrarTexto : T.leerMas; } });
    pin.classList.toggle('leyendo', !!s);
  };
  $$('.mas-texto').forEach(b => b.onclick = () => { const s = b.closest('.slide'); leer(s.classList.contains('abierta') ? null : s); });

  /* En teléfonos el texto vive en un recuadro de alto fijo: si una etapa no cabe, se reduce un poco su letra (hasta 90 %). */
  const fit = () => {
    const s = slides.find(x => x.classList.contains('on')); if (!s || s.classList.contains('abierta')) return;
    let k = 1; s.style.removeProperty('--fit'); while (s.scrollHeight > s.clientHeight + 1 && k > .9) { k -= .025; s.style.setProperty('--fit', k.toFixed(3)); }
  };
  addEventListener('resize', fit); cleanups.push(() => removeEventListener('resize', fit));

  /* un paso, un cambio: encabezado, escena, riel y texto salen del mismo número de paso */
  let actual = -1;
  const mostrar = b => {
    if (b === actual) return; actual = b;
    const { ch: k, intro, foto: conFoto } = beats[b], t = e.etapas[k];
    leer(null); soltar();
    pin.dataset.b = b; pin.classList.toggle('en-intro', !!intro); pin.classList.toggle('en-foto', !!conFoto);
    $('#ro-a').textContent = k === 0 ? T.hoy : T.edad(t.anios); $('#ro-h').textContent = T.alto(fmt(t.altura));
    slides.forEach(el => el.classList.toggle('on', el.dataset.b.split(',').includes(String(b))));
    detalles.forEach(el => el.hidden = !(conFoto && +el.dataset.i === k));
    enFoto = !!conFoto; enIntro = !!intro;
    railBtns.forEach((x, j) => j === k ? x.setAttribute('aria-current', 'step') : x.removeAttribute('aria-current'));
    if (split()) { escena.fijar(); escena.set(k); escena.pintar(); }
    requestAnimationFrame(fit);
  };
  // en teléfono la escena empieza bajo la cabecera y se queda con toda la pantalla mientras crece
  const barH = () => split() ? document.querySelector('.top').offsetHeight : 0;
  const metrics = () => { const r = story.getBoundingClientRect(); return { top: scrollY + r.top, tot: Math.max(1, r.height - pin.offsetHeight), r }; };
  let pending = false;
  const upd = () => { pending = false; const { r, tot } = metrics();
    const inmersa = r.bottom > innerHeight * .75; const f = clamp((barH() - r.top) / tot) * (N - 1); mostrar(Math.round(f));
    if (split()) { if (escena.fl) { escena.fijar(); escena.set(beats[actual].ch); escena.pintar(); } }
    else { const i = Math.min(N - 2, Math.floor(f)), ka = beats[i].ch, kb = beats[i + 1].ch; escena.fluir(ka, kb, ka === kb ? 0 : smooth(f - i)); }
    document.body.classList.toggle('en-escena', inmersa && !enIntro && !split()); };
  cleanups.push(() => document.body.classList.remove('en-escena'));
  const on = () => { if (!pending) { pending = true; requestAnimationFrame(upd); } };
  addEventListener('scroll', on, { passive: true }); addEventListener('resize', on);
  cleanups.push(() => { removeEventListener('scroll', on); removeEventListener('resize', on); });

  /* el riel de edad es indicador y control */
  const goBeat = b => { const { top, tot } = metrics(); scrollTo({ top: top - barH() + (b / (N - 1)) * tot + 1, behavior: 'smooth' }); };
  const bIdx = k => beats.findIndex(b => b.ch === k && !b.foto && !b.intro);
  railBtns.forEach(btn => btn.onclick = () => { const k = +btn.dataset.k; goBeat(k === 0 ? 0 : bIdx(k)); });
  $('.js-crecer').onclick = () => goBeat(1);
  const key = ev => {
    if (!['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp'].includes(ev.key) || ev.target.closest('input,textarea,select,[contenteditable]')) return;
    if (ev.target.closest('#rail') || (split() && ['ArrowRight', 'ArrowLeft'].includes(ev.key))) {
      const cur = railBtns.findIndex(b => b.getAttribute('aria-current')), d = ev.key === 'ArrowRight' || ev.key === 'ArrowDown' ? 1 : -1, k = clamp(cur + d, 0, e.etapas.length - 1);
      if (k !== cur) { ev.preventDefault(); goBeat(k === 0 ? 0 : bIdx(k)); }
    }
  };
  addEventListener('keydown', key); cleanups.push(() => removeEventListener('keydown', key));
  // el encabezado cambia de alto entre la entrada y las etapas: la escena se vuelve a medir sola (ResizeObserver)
  upd();
  return fin;
}
