import { BASE, url, store, reduceMotion } from './config.js';
import { S, loadBase, setLang, initialLang, UI } from './i18n.js';
import { ic, ICONS, netIcon } from './ui.js';
import { pintarFiguras } from './escena.js';
import * as Player from './player.js';
import { home } from './views/home.js';
import { catalogo } from './views/catalogo.js';
import { ficha } from './views/ficha.js';
import { mapa } from './views/mapa.js';
import { mas, inst } from './views/mas.js';
import { creditos } from './views/creditos.js';

const $app = document.getElementById('app'), $nav = document.getElementById('nav'), $net = document.getElementById('net');
let cleanup = null, vtTarget = null;
history.scrollRestoration = 'manual';

/* ---------- tema ---------- */
const ctx = {
  setTema(v) { store.set('sc-tema', v === 'auto' ? null : v); if (v === 'auto') delete document.documentElement.dataset.tema; else document.documentElement.dataset.tema = v; },
  setSol(on) { store.set('sc-sol', on ? 'on' : null); if (on) document.documentElement.dataset.sol = 'on'; else delete document.documentElement.dataset.sol; },
  async cambiarIdioma(l) { if (l === S.lang) return; await setLang(l); chrome(); render(true); }
};

/* ---------- cáscara: navegación, idioma, estado de red ---------- */
const RUTAS = [['', 'sendero'], ['catalogo', 'catalogo'], ['mapa', 'mapa'], ['mas', 'mas']];
function chrome() {
  document.getElementById('proto').textContent = S.T.proto;
  const marca = document.querySelector('.brand'), [m1, m2] = S.T.marca;
  marca.querySelector('.brand-name').innerHTML = `<b>${m1}</b><small>${m2}</small>`; marca.setAttribute('aria-label', S.T.nombre);
  const { T } = S;
  $nav.innerHTML = RUTAS.map(([r, ico], i) => `<a href="${url(r)}" data-link data-r="${r}">${ic(ICONS[ico])}${T.nav[i]}</a>`).join('');
  document.querySelectorAll('#lang button').forEach(b => b.setAttribute('aria-pressed', b.dataset.l === S.lang));
  document.querySelector('.skip').textContent = T.skip;
  netOn == null ? netState() : pintarRed(netOn); marcarNav();
}
function marcarNav() {
  const { seg } = parse();
  const activa = seg[0] === 'e' ? 'catalogo' : seg[0] === 'creditos' ? 'mas' : (seg[0] || '');
  $nav.querySelectorAll('a').forEach(a => a.dataset.r === activa ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
}
/* Estado de red. navigator.onLine solo dice «no hay interfaz»: con la cáscara servida por el service worker
   no basta, así que si dice «en línea» se confirma con un HEAD ligero (no pasa por el SW, no usa caché) y
   tolerante a fallo (tiempo límite de 8 s, compatible con navegadores sin AbortSignal.timeout). Se repite al
   cargar, al volver a la pestaña, ante online/offline y por temporizador (20 s sin señal, 60 s con señal, solo
   con la pestaña visible); nunca más de una petición a la vez. */
let netSeq = 0, netBusy = false, netOtra = false, netTimer = 0, netOn = null;
function pintarRed(on) { netOn = on; const T = S.T; $net.dataset.s = on ? 'ok' : 'sin'; $net.innerHTML = `${netIcon(on)}<span>${on ? T.online : T.offline}</span>`; }
async function netState() {
  clearTimeout(netTimer);
  if (!navigator.onLine) { netSeq++; pintarRed(false); }
  else if (netBusy) { netOtra = true; if (netOn == null) pintarRed(true); }   // al terminar la petición en curso se vuelve a comprobar
  else {
    netBusy = true; const n = ++netSeq; let on = true; const ac = new AbortController(), t = setTimeout(() => ac.abort(), 8000);
    try { await fetch(url('manifest.webmanifest'), { method: 'HEAD', cache: 'no-store', signal: ac.signal }); } catch { on = false; }
    clearTimeout(t); netBusy = false; if (n === netSeq) pintarRed(on);
    if (netOtra) { netOtra = false; return netState(); }
  }
  clearTimeout(netTimer); netTimer = setTimeout(() => { if (!document.hidden) netState(); }, netOn === false ? 20000 : 60000);
}
addEventListener('online', netState); addEventListener('offline', netState);
document.addEventListener('visibilitychange', () => { if (!document.hidden) netState(); });
addEventListener('beforeinstallprompt', e => { e.preventDefault(); inst.evento = e; });
document.getElementById('lang').addEventListener('click', e => { const b = e.target.closest('button[data-l]'); if (b) ctx.cambiarIdioma(b.dataset.l); });

/* ---------- router con rutas limpias ---------- */
function parse(href = location.pathname + location.search) {
  const u = new URL(href, location.origin);
  let p = u.pathname; if (p.startsWith(BASE)) p = p.slice(BASE.length); p = p.replace(/^\/+|\/+$/g, '').replace(/^index\.html$/, '');
  return { seg: p ? p.split('/') : [], q: u.searchParams };
}
function resolver() {
  const { seg, q } = parse(), E = S.DATA.especies;
  if (!seg.length) return { v: home(), key: 'home' };
  if (seg[0] === 'catalogo' && seg.length === 1) return { v: catalogo(), key: 'catalogo' };
  if (seg[0] === 'mapa' && seg.length === 1) return { v: mapa(), key: 'mapa' };
  if (seg[0] === 'mas' && seg.length === 1) return { v: mas(ctx), key: 'mas' };
  if (seg[0] === 'creditos' && seg.length === 1) return { v: creditos(), key: 'creditos' };
  if (seg[0] === 'e' && E.some(x => x.id === seg[1])) return { v: ficha(seg[1], +q.get('est') || null), key: 'ficha' };
  const { T } = S;
  return { key: '404', v: { title: T.noEncontrada, html: `<div class="wrap"><div class="pagina-t"><h1>${T.noEncontrada}</h1><p>${T.noEncP}</p><p style="margin-top:24px"><a class="btn" href="${url('catalogo')}" data-link>${T.verCat}</a></p></div></div>`, bind() {} } };
}
function render(keep) {
  const y = scrollY; cleanup?.(); cleanup = null; Player.detach();
  const { v, key } = resolver();
  $app.innerHTML = v.html + (key === 'ficha' ? '' : `<footer class="pie"><b>${S.T.nombre}</b> · <a href="${url('creditos')}" data-link>${S.T.creditosT}</a></footer>`);
  document.title = v.title ? `${v.title} · ${S.T.nombre}` : S.T.nombre;
  marcarNav();
  document.body.classList.remove('nav-oculta');
  const especie = $app.querySelector('.ficha')?.dataset.id; if (especie) document.body.dataset.e = especie; else delete document.body.dataset.e;
  if (key !== 'ficha') pintarFiguras($app);
  if (vtTarget && key === 'ficha') { const pin = $app.querySelector('.pin'); if (pin) pin.style.viewTransitionName = 'especie'; }
  cleanup = v.bind?.($app) || null;
  scrollTo(0, keep === true ? y : 0);
  if (!keep) $app.focus({ preventScroll: true });
  franja(key);
}
function navegar(href, tipo = 'avanzar', push = true, thumb = null) {
  const hecho = () => { if (push) { history.replaceState({ y: scrollY }, ''); history.pushState({}, '', href); } render(); };
  if (!document.startViewTransition || reduceMotion()) return hecho();
  if (thumb) { thumb.style.viewTransitionName = 'especie'; vtTarget = thumb; }
  document.documentElement.dataset.vt = tipo;
  const vt = document.startViewTransition(hecho);
  vt.finished.finally(() => { delete document.documentElement.dataset.vt; if (vtTarget) vtTarget.style.viewTransitionName = ''; vtTarget = null; $app.querySelector('.pin')?.style.removeProperty('view-transition-name'); });
}
document.addEventListener('click', e => {
  const a = e.target.closest('a[data-link]');
  if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const u = new URL(a.href); if (u.origin !== location.origin) return;
  e.preventDefault();
  if (u.pathname + u.search === location.pathname + location.search) return;
  navegar(u.pathname + u.search, a.dataset.vt || 'avanzar', true, a.querySelector('.thumb'));
});
addEventListener('popstate', e => { const y = e.state?.y; const hecho = () => { render(); if (y) scrollTo(0, y); }; if (document.startViewTransition && !reduceMotion()) { document.documentElement.dataset.vt = 'atras'; document.startViewTransition(hecho).finished.finally(() => delete document.documentElement.dataset.vt); } else hecho(); });

/* la barra inferior se esconde al bajar dentro de una ficha y vuelve al subir */
let ly = 0;
addEventListener('scroll', () => {
  const y = scrollY, enFicha = !!$app.querySelector('.ficha');
  // Solo se oculta fuera de la escena de crecimiento: dentro, la escena ya reserva su sitio y ocultarla dejaría una banda vacía.
  const st = enFicha && $app.querySelector('#story'), enHistoria = st && st.getBoundingClientRect().bottom > innerHeight * .9;
  if (enHistoria) document.body.classList.remove('nav-oculta');
  else if (enFicha && Math.abs(y - ly) > 8) document.body.classList.toggle('nav-oculta', y > ly && y > 200);
  ly = y; document.body.classList.toggle('scrolled', y > 120);
}, { passive: true });

/* ---------- aviso de primera visita: va dentro de la página, no flota sobre el contenido ---------- */
function franja(key) {
  document.querySelector('.franja')?.remove();
  if (store.get('sc-franja') || !['ficha', 'home'].includes(key)) return;
  const f = document.createElement('div'); f.className = 'franja'; f.setAttribute('role', 'region'); f.setAttribute('aria-label', S.T.offT);
  f.innerHTML = `<span>${S.T.franja}</span><button class="btn ghost">${S.T.franjaB}</button><button class="x" aria-label="${S.T.cerrar}">×</button>`;
  f.querySelector('button').onclick = () => { store.set('sc-franja', '1'); navegar(url('mas#offline')); };
  f.querySelector('.x').onclick = () => { store.set('sc-franja', '1'); f.remove(); };
  // nunca encima de la primera pantalla: en el inicio va tras la portada; en la ficha, tras el recorrido
  if (key === 'home') $app.querySelector('.sec').before(f); else $app.querySelector('.ficha-cuerpo').prepend(f);
}

/* ---------- arranque ---------- */
(async () => {
  if ('serviceWorker' in navigator) addEventListener('load', () => navigator.serviceWorker.register(url('sw.js')).catch(() => {}));
  await loadBase(); await setLang(initialLang());
  chrome();
  await document.fonts.ready.catch(() => {});
  render();
})();
