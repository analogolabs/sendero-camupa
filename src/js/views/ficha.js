import { S } from '../i18n.js';
import { url, store, clamp, lerp, smooth, mmss, LOC, reduceMotion } from '../config.js';
import { ARROW, BACK, PLAY, sello, ilusImg } from '../ui.js';
import { Tree } from '../tree.js';
import { Plates } from '../plates.js';
import * as Player from '../player.js';

const fmt = v => v.toLocaleString(LOC[S.lang], { maximumFractionDigits: 1 });
const marcarVisitada = id => { const v = new Set(store.json('sc-vis', [])); v.add(id); store.set('sc-vis', JSON.stringify([...v])); };

export function ficha(id, est) {
  const { T, DATA } = S, E = DATA.especies, i = E.findIndex(x => x.id === id), e = E[i], prev = E[i - 1], next = E[i + 1];
  const nEst = est || e.estacion;
  const beats = [{ ch: 0, intro: true }]; e.etapas.forEach((t, k) => { beats.push({ ch: k }); if (t.detalle) beats.push({ ch: k, plate: true }); });
  const bIdx = k => beats.findIndex(b => b.ch === k && !b.plate && !b.intro);
  const span = k => { const ks = beats.map((b, j) => (b.ch === k && !b.intro) ? j : -1).filter(j => j >= 0); return [ks[0], ks.at(-1)]; };
  const html = `<article class="ficha" data-id="${e.id}">
  <section class="story" id="story" style="--n:${beats.length}" aria-label="${T.canvasAlt(e.nombre)}">
    <div class="pin">
      <canvas id="cv" role="img" aria-label="${T.canvasAlt(e.nombre)}"></canvas>
      <div class="readout" aria-hidden="true"><b id="ro-a"></b><span id="ro-h"></span></div>
      ${e.etapas.map((t, k) => t.detalle ? `<figure class="plateov" data-i="${k}">${Plates.get(e.id, t.detalle, S.lang)}</figure>` : '').join('')}
      <button class="listen js-play" aria-label="${T.escuchar}">${PLAY}<span class="js-lbl">${T.escuchar}</span></button>
      <div class="copy" aria-live="polite">
        <div class="slide intro" data-b="0,0"><p class="eyebrow">${T.estacion(nEst, E.length)}</p><h1>${e.nombre}</h1><div class="cient lat">${e.cientifico} · ${e.familia}</div><p class="frase">${e.frase}</p>
          <div class="acciones"><button class="btn js-play" data-main>${PLAY}<span class="js-lbl">${T.escuchar}</span><span class="js-dur" style="opacity:.8;font-weight:500"></span></button><button class="btn ghost js-crecer">${T.verCrecer}<svg class="ln" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M6 13l6 6 6-6"/></svg></button></div></div>
        ${e.etapas.map((t, k) => `<article class="slide" data-b="${span(k).join(',')}" data-i="${k}"><h3>${t.titulo}</h3><p>${t.texto}</p><div class="dato">${t.dato}</div></article>`).join('')}
      </div>
      <div class="hint" id="hint"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M6 13l6 6 6-6"/></svg><span class="t-m">${T.desliza}</span><span class="t-pc">${T.deslizaPc}</span></div>
      <p class="tip" id="tip" aria-hidden="true">${T.marcasTip}</p>
      <nav class="rail" id="rail" aria-label="${T.riel}">${e.etapas.map((t, k) => `<button data-k="${k}" aria-label="${T.verEtapa(k === 0 ? T.hoy : t.etiqueta)}"><i></i><span>${k === 0 ? T.hoy : t.etiqueta}</span></button>`).join('')}</nav>
    </div>
  </section>
  <ol class="sr" aria-label="${T.etapasSr}">${e.etapas.map(t => `<li><b>${t.titulo}</b>. ${t.texto} ${t.dato}</li>`).join('')}</ol>
  <audio id="au" preload="metadata" src="${url(e.audio)}"></audio>

  <div class="wrap ficha-cuerpo">
    <div class="ficha-doble">
      <aside class="etiqueta etiqueta-doble colector imp" aria-label="${T.colector}"><div class="pad">
        <div class="fila"><div><p class="eyebrow">${T.colector}</p><h2 style="margin-top:8px">${e.nombre}</h2><p class="cient lat" style="margin-top:6px">${e.cientifico}</p></div>${sello(nEst, T.estacionS, 96, 'cae')}</div>
        <dl><div><dt>${T.familia}</dt><dd>${e.familia}</dd></div><div><dt>${T.otros}</dt><dd>${e.otros}</dd></div>
          <div><dt>${T.porte}</dt><dd>${T.porteV[e.porte] || ''}</dd></div>
          <div><dt>${T.sembradoPor}</dt><dd class="siembra"><mark>${T.comunidadNombre}</mark> · ${e.siembra?.anio || ''}</dd></div></dl></div></aside>
      <div class="lede">${e.lede.map(p => `<p>${p}</p>`).join('')}</div>
    </div>
    <section aria-label="${T.fichaSr} ${e.nombre}"><h2 class="sec-t">${T.ficha}</h2>
      <div class="ficha-doble"><div><p class="hoja-txt">${e.ciencia_texto}</p></div>
        <dl class="colector" style="max-width:none">${e.ciencia.map(([k, v]) => `<div style="display:grid;grid-template-columns:10rem 1fr;gap:12px;padding:10px 0;border-top:1px solid var(--filete);font:500 var(--t-s) var(--f-ui)"><dt style="font:700 var(--t-xs) var(--f-ui);letter-spacing:.08em;text-transform:uppercase;color:var(--tierra);padding-top:2px">${k}</dt><dd>${v}</dd></div>`).join('')}</dl></div>
      <p class="aviso">${T.porValidar}</p></section>
    <section><h2 class="sec-t">${T.visita}</h2><div class="visita">${e.visita.map(([k, v]) => `<div><h3>${k}</h3><p>${v}</p></div>`).join('')}</div></section>
  </div>
  <section class="comu"><div class="wrap"><h2>${e.comunidad_titulo}</h2><div class="txt">${e.comunidad.map(p => `<p>${p}</p>`).join('')}</div></div></section>
  <div class="wrap ficha-cuerpo">
    <details class="transc"><summary>${T.transc} · ${e.audio_titulo}</summary><p>${e.transcripcion}</p></details>
    <section class="siguiente"><h2 class="sec-t" style="margin-bottom:0">${T.sigueSendero}</h2>
      ${next ? `<a class="card sig-card" href="${url('e/' + next.id)}" data-link style="text-decoration:none"><div class="etiqueta etiqueta-doble"><div class="pad"><div><p class="kk">${T.sig} · ${next.estacion}</p><h3>${next.nombre}</h3><p class="lat" style="color:var(--tierra)">${next.cientifico}</p></div><div class="thumb"><canvas data-mini="${next.id}" aria-hidden="true"></canvas></div></div></div></a>`
        : `<p style="color:var(--tierra)">${T.ultima}</p>`}
      <div class="sig-links">${prev ? `<a class="btn ghost pequeno" href="${url('e/' + prev.id)}" data-link data-vt="atras">${BACK}${T.ant}: ${prev.nombre}</a>` : ''}<a class="btn ghost pequeno" href="${url('mapa')}" data-link>${T.verMapa}</a><a class="btn ghost pequeno" href="${url('catalogo')}" data-link>${T.verCat}</a></div>
    </section>
    <p class="aviso" style="margin:0">${DATA.aviso}</p>
  </div></article>`;

  return { title: `${e.nombre} · ${T.estacion(nEst, E.length)}`, html, bind: root => bind(root, e, beats, bIdx, span) };
}

function bind(root, e, beats, bIdx, span) {
  const { T } = S, cleanups = [];
  marcarVisitada(e.id);
  const story = root.querySelector('#story'), pin = story.querySelector('.pin'), cv = root.querySelector('#cv');
  const ro = root.querySelector('#ro-a'), rh = root.querySelector('#ro-h'), hint = root.querySelector('#hint'), tip = root.querySelector('#tip'), rail = root.querySelector('#rail');
  const slides = [...story.querySelectorAll('.slide')], plates = [...story.querySelectorAll('.plateov')], railBtns = [...rail.querySelectorAll('button')];
  const N = beats.length, au = root.querySelector('#au');

  /* audio */
  Player.attach(au, { id: e.id, title: e.audio_titulo, transcript: e.transcripcion });
  const playBtns = [...root.querySelectorAll('.js-play')], dur = root.querySelector('.js-dur');
  const sync = st => {
    playBtns.forEach(b => { const l = b.querySelector('.js-lbl'); const txt = st.playing ? T.pausar : (b.hasAttribute('data-main') && st.saved > 5 ? T.continuar(mmss(st.saved)) : T.escuchar); if (l) l.textContent = txt; b.setAttribute('aria-label', txt); });
    if (dur) dur.textContent = st.dur && !(playBtns[0].hasAttribute('data-main') && st.saved > 5) ? `· ${mmss(st.dur)}` : '';
  };
  playBtns.forEach(b => b.onclick = Player.toggle);
  cleanups.push(Player.onState(sync)); sync(Player.state());
  au.addEventListener('error', () => playBtns.forEach(b => { b.disabled = true; b.querySelector('.js-lbl').textContent = T.audioNo; }));

  /* movimiento reducido: etapas apiladas, sin escena fija */
  if (reduceMotion()) { document.body.classList.add('reduce'); cleanups.push(() => document.body.classList.remove('reduce')); root.querySelector('.js-crecer').onclick = () => root.querySelector('.slide[data-i="0"]').scrollIntoView(); return () => cleanups.forEach(f => f()); }

  const barH = document.querySelector('.top').offsetHeight;
  const split = () => matchMedia('(min-width:900px)').matches;
  const stage = new Tree.Stage(cv, e, { split: split() });
  const onMq = () => { stage.split = split(); stage.resize(); }; const mq = matchMedia('(min-width:900px)'); mq.addEventListener('change', onMq); cleanups.push(() => mq.removeEventListener('change', onMq));
  cleanups.push(() => stage.destroy());
  cleanups.push((() => { const f = () => stage.request(); addEventListener('sc-tema', f); return () => removeEventListener('sc-tema', f); })());
  /* En teléfonos el texto vive en un recuadro de alto fijo: si una etapa no cabe, se reduce su letra (hasta ~76 %) en vez de cortarla. */
  const fit = () => {
    if (split()) { slides.forEach(el => el.style.removeProperty('--fit')); return; }
    slides.forEach(el => { let k = 1; el.style.setProperty('--fit', 1); while (el.scrollHeight > el.clientHeight + 1 && k > .76) { k -= .04; el.style.setProperty('--fit', k.toFixed(2)); } });
  };
  addEventListener('resize', fit); cleanups.push(() => removeEventListener('resize', fit));
  let lastGy = 0;
  stage.onPlate = r => plates.forEach(el => { el.style.left = r.x + 'px'; el.style.top = r.y + 'px'; el.style.width = r.w + 'px'; el.style.setProperty('--fs', (9 * 320 / r.w).toFixed(1) + 'px'); });
  stage.onState = (s, gy) => {
    ro.textContent = s.anios < .3 ? T.hoy : T.edad(Math.round(s.anios)); rh.textContent = T.alto(fmt(s.h));
    if (gy !== lastGy) { lastGy = gy; pin.style.setProperty('--gy', gy + 'px'); pin.style.setProperty('--soil', (cv.clientHeight - gy) + 'px'); requestAnimationFrame(fit); }
  };

  /* marcas tocables: un botón real por detalle (objetivo 48 px) sobre el punto que el lienzo calcula; nota corta anclada */
  const mk = document.createElement('div'); mk.className = 'marcas';
  const marcas = e.etapas.flatMap((t, i) => (t.marcas || []).map((m, j) => ({ i, j, t: m.t, l: m.l })));
  mk.innerHTML = marcas.map((m, n) => `<button type="button" class="marca" data-m="${m.i}:${m.j}" aria-expanded="false" aria-label="${m.t}" hidden><i aria-hidden="true">${m.j + 1}</i></button>`).join('') + '<div class="nota" id="nota" role="note" hidden></div>';
  pin.insertBefore(mk, root.querySelector('.hint'));
  const mBtn = {}; mk.querySelectorAll('.marca').forEach(b => mBtn[b.dataset.m] = b);
  const nota = mk.querySelector('#nota'); let abierta = null, pos = {};
  const hoverOk = matchMedia('(hover:hover)');
  let sinAbrir = false;   // al devolver el foco tras Esc, el focusin no debe reabrir la nota
  const cerrar = (devolver) => { if (!abierta) return; const b = mBtn[abierta]; b.setAttribute('aria-expanded', 'false'); nota.hidden = true; abierta = null; if (devolver) { sinAbrir = true; b.focus(); sinAbrir = false; } };
  const colocar = () => {
    if (!abierta) return;
    const p = pos[abierta], m = marcas.find(x => `${x.i}:${x.j}` === abierta), W = stage.W, H = stage.H;
    if (!p || p.alpha < .35) return soltar();
    const lim = split() ? W - 12 : W - 56, w = nota.offsetWidth, h = nota.offsetHeight;
    const x = clamp(p.x - w / 2, 8, Math.max(8, lim - w)), abajo = p.y - 28 - h < 70;   // preferir arriba: abajo taparía el texto de la etapa
    const y = abajo ? Math.min(p.y + 28, stage.H - h - 8) : p.y - 28 - h;
    nota.style.transform = `translate(${Math.round(x)}px,${Math.round(y)}px)`;
    nota.style.setProperty('--ax', clamp(p.x - x, 14, w - 14).toFixed(0) + 'px');
    nota.classList.toggle('arriba', !abajo);
  };
  const abrir = id => {
    if (abierta && abierta !== id) mBtn[abierta].setAttribute('aria-expanded', 'false');
    abierta = id; mBtn[id].setAttribute('aria-expanded', 'true');
    nota.textContent = marcas.find(x => `${x.i}:${x.j}` === id).t; nota.hidden = false; colocar();
  };
  let fijo = null;   // nota fijada con un toque o Enter; sin fijar, solo aparece con el ratón o el foco del teclado
  const soltar = devolver => { fijo = null; cerrar(devolver); };
  mk.addEventListener('click', ev => { const b = ev.target.closest('.marca'); if (!b) return; const id = b.dataset.m; if (fijo === id) soltar(); else { fijo = id; abrir(id); } });
  mk.addEventListener('mouseover', ev => { const b = ev.target.closest('.marca'); if (b && hoverOk.matches && !fijo) abrir(b.dataset.m); });
  mk.addEventListener('mouseout', ev => { if (ev.target.closest('.marca') && hoverOk.matches && !fijo && !ev.relatedTarget?.closest?.('.marca')) cerrar(); });
  mk.addEventListener('focusin', ev => { const b = ev.target.closest('.marca'); if (b && !sinAbrir && b.matches(':focus-visible') && !fijo) abrir(b.dataset.m); });
  mk.addEventListener('focusout', ev => { if (!fijo && ev.target.closest('.marca') && !ev.relatedTarget?.closest?.('.marca')) cerrar(); });
  const fuera = ev => { if (abierta && !ev.target.closest('.marca,.nota')) soltar(); };
  const esc = ev => { if (ev.key === 'Escape' && abierta) soltar(true); };
  document.addEventListener('pointerdown', fuera); addEventListener('keydown', esc);
  cleanups.push(() => { document.removeEventListener('pointerdown', fuera); removeEventListener('keydown', esc); mk.remove(); });
  stage.onMarks = list => {
    pos = {};
    const rail = split() ? stage.W - 24 : stage.W - 48 - 26;   // el riel de edad ocupa el borde derecho en móvil
    const puestos = [];
    for (const q of list) {
      const id = q.i + ':' + q.j, b = mBtn[id]; if (!b) continue;
      const vis = q.alpha > .3; let x = clamp(q.x, 28, rail), y = Math.max(q.y, 36);
      if (vis) {   // dos detalles muy juntos (p. ej. la plántula) no pueden pisarse: el segundo se aparta hacia su lado (áreas de 48 px sin solaparse)
        const lado = q.l === 'izq' ? -1 : 1;
        for (let k = 0; k < 8 && puestos.some(o => Math.abs(o.x - x) < 49 && Math.abs(o.y - y) < 49); k++) { x = clamp(x + lado * 26, 28, rail); if (x === 28 || x === rail) y += 26; }
        puestos.push({ x, y });
      }
      pos[id] = { x, y, alpha: q.alpha };
      if (b.hidden === vis) { b.hidden = !vis; if (!vis && abierta === id) soltar(); }
      if (vis) { b.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; b.style.opacity = clamp((q.alpha - .3) / .5).toFixed(2); }
    }
    for (const id in mBtn) if (!pos[id] && !mBtn[id].hidden) { mBtn[id].hidden = true; if (abierta === id) soltar(); }
    colocar();
  };

  const metrics = () => { const r = story.getBoundingClientRect(); return { top: scrollY + r.top, tot: Math.max(1, r.height - pin.offsetHeight), r }; };
  let pending = false, tick = false;
  const upd = () => {
    pending = false;
    const { r, tot } = metrics();
    const s = clamp((barH - r.top) / tot) * (N - 1), k = Math.min(Math.floor(s), N - 2), u = smooth(s - k);
    const f = lerp(beats[k].ch, beats[k + 1].ch, u);
    let pa = 0;
    plates.forEach(el => {
      const kk = beats.findIndex(b => b.plate && b.ch === +el.dataset.i), a = clamp(1.7 - Math.abs(s - kk) * 3.4); pa = Math.max(pa, a);
      el.style.opacity = a; el.style.visibility = a > .01 ? 'visible' : 'hidden';
      el.style.transform = `translateY(${(1 - a) * 18}px) scale(${.96 + .04 * a})`;
    });
    stage.set(f, smooth(pa));
    slides.forEach(el => {
      const [k0, k1] = el.dataset.b.split(',').map(Number), dist = s < k0 ? k0 - s : s > k1 ? s - k1 : 0, a = clamp((.5 - dist) / .13);
      el.style.setProperty('--a', a.toFixed(3)); el.style.visibility = a > .01 ? 'visible' : 'hidden';
    });
    const near = Math.round(f); railBtns.forEach((b, j) => j === near ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current'));
    rail.style.setProperty('--rp', (f / (e.etapas.length - 1)).toFixed(3));
    hint.style.opacity = s < .25 ? 1 : 0; tip.style.opacity = s < .25 && marcas.length ? 1 : 0;
  };
  const on = () => { if (!pending) { pending = true; requestAnimationFrame(upd); } };
  addEventListener('scroll', on, { passive: true }); addEventListener('resize', on);
  cleanups.push(() => { removeEventListener('scroll', on); removeEventListener('resize', on); });

  /* el riel de edad es indicador y control */
  const goBeat = b => { const { top, tot } = metrics(); scrollTo({ top: top - barH + (b / (N - 1)) * tot + 1, behavior: 'smooth' }); };
  railBtns.forEach(btn => btn.onclick = () => { const k = +btn.dataset.k; goBeat(k === 0 ? 0 : bIdx(k)); });
  root.querySelector('.js-crecer').onclick = () => goBeat(1);
  const key = ev => {
    if (!['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp'].includes(ev.key) || ev.target.closest('input,textarea,select,[contenteditable]')) return;
    if (ev.target.closest('#rail') || (split() && ['ArrowRight', 'ArrowLeft'].includes(ev.key))) {
      const cur = railBtns.findIndex(b => b.getAttribute('aria-current')), d = ev.key === 'ArrowRight' || ev.key === 'ArrowDown' ? 1 : -1, k = clamp(cur + d, 0, e.etapas.length - 1);
      if (k !== cur) { ev.preventDefault(); goBeat(k === 0 ? 0 : bIdx(k)); }
    }
  };
  addEventListener('keydown', key); cleanups.push(() => removeEventListener('keydown', key));
  upd();
  requestAnimationFrame(() => window.dispatchEvent(new Event('scroll')));
  return () => cleanups.forEach(f => f());
}
