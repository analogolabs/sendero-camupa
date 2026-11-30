import { S } from './i18n.js';
import { mmss, store, clamp } from './config.js';
import { PLAY } from './ui.js';

/* Un solo reproductor para toda la app. La ficha le entrega su <audio>; al salir de la ficha se pausa y se recuerda la posición. */
const el = () => document.getElementById('player');
let au = null, meta = null, built = false, listeners = new Set(), speed = 1, transOpen = false;
let main = null;
const key = (m = meta) => `sc-pos-${m.id}-${S.lang}`;

function build() {
  if (built) return; built = true;
  const T = () => S.T;
  el().innerHTML = `<div class="pl-row">
    <button class="pl-btn main js-toggle" aria-label="${T().escuchar}">${PLAY}</button>
    <div class="pl-mid"><div class="pl-tit" id="pl-tit"></div>
      <div class="pl-bar"><input type="range" id="pl-ps" min="0" max="1000" step="1" value="0" aria-label="${T().posicion}"></div>
      <div class="pl-time"><span id="pl-t">0:00</span><span id="pl-d">--:--</span></div></div>
    <button class="pl-mini" id="pl-back" aria-label="${T().atras10}">−10</button>
    <button class="pl-mini" id="pl-sp" aria-label="${T().velocidad}">1×</button>
    <button class="pl-mini" id="pl-tr" aria-expanded="false">${T().trans}</button>
    <button class="pl-x" id="pl-x" aria-label="${T().quitar}"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>
    <div class="pl-transc" id="pl-trc" hidden></div>`;
  el().querySelector('.js-toggle').onclick = toggle;
  el().querySelector('#pl-back').onclick = () => { if (au) au.currentTime = Math.max(0, au.currentTime - 10); };
  el().querySelector('#pl-sp').onclick = e => { speed = speed === 1 ? .75 : speed === .75 ? 1.25 : 1; if (au) au.playbackRate = speed; e.currentTarget.textContent = speed + '×'; };
  el().querySelector('#pl-tr').onclick = e => { transOpen = !transOpen; el().querySelector('#pl-trc').hidden = !transOpen; e.currentTarget.setAttribute('aria-expanded', transOpen); };
  el().querySelector('#pl-x').onclick = () => { au?.pause(); hide(); };
  el().querySelector('#pl-ps').oninput = e => { if (au?.duration) au.currentTime = e.target.value / 1000 * au.duration; };
}
const show = () => { build(); el().hidden = false; document.body.classList.add('has-player'); };
const hide = () => { el().hidden = true; document.body.classList.remove('has-player'); };
const emit = () => listeners.forEach(f => f(state()));
/* «dur» y «saved» son siempre de la narración principal; «id» dice qué pista está puesta (narración o voz en lengua propia) */
let mainDur = 0;
export const state = () => ({ id: meta?.id || null, playing: !!au && !au.paused, dur: mainDur, pos: au?.currentTime || 0, saved: main ? +store.get(key(main)) || 0 : 0 });
export const onState = f => { listeners.add(f); return () => listeners.delete(f); };

export function toggle() {
  if (!au) return;
  if (au.paused) { show(); fillMeta(); au.playbackRate = speed; au.play().catch(() => {}); } else au.pause();
}
/* Reproduce una pista (la narración o cualquiera de las voces) por el mismo reproductor; si ya está puesta, alterna. */
export function play(track) {
  if (!au || !track) return;
  if (track.id === meta.id) return toggle();
  au.pause(); store.set(key(), Math.floor(au.currentTime || 0));
  meta = track; au.src = track.src; media();
  const saved = +store.get(key()) || 0;
  au.addEventListener('loadedmetadata', () => { if (meta === track && saved > 3 && saved < au.duration - 3) au.currentTime = saved; }, { once: true });
  show(); fillMeta(); au.playbackRate = speed; au.play().catch(() => {});
}
function media() { if ('mediaSession' in navigator) navigator.mediaSession.metadata = new MediaMetadata({ title: meta.title, artist: 'Sendero Camupa' }); }
function fillMeta() {
  const r = el(); r.querySelector('#pl-tit').textContent = meta.title;
  const trc = r.querySelector('#pl-trc'); trc.textContent = meta.transcript || ''; if (meta.lang) trc.lang = meta.lang; else trc.removeAttribute('lang');
  if (!meta.transcript) { trc.hidden = true; transOpen = false; r.querySelector('#pl-tr').setAttribute('aria-expanded', 'false'); }
  r.querySelector('#pl-tr').hidden = !meta.transcript;
}
function tick() {
  const p = au.duration ? au.currentTime / au.duration : 0, r = el();
  if (built) {
    const ps = r.querySelector('#pl-ps'); ps.value = p * 1000; ps.style.setProperty('--p', p * 100 + '%');
    r.querySelector('#pl-t').textContent = mmss(au.currentTime);
    r.querySelector('#pl-d').textContent = au.duration ? mmss(au.duration) : '--:--';
  }
  emit();
}
let lastSave = 0;
export function attach(audio, m) {
  detach(); au = audio; meta = main = m; mainDur = 0;
  const mine = () => au === audio;      // los eventos de una ficha anterior se ignoran
  const saved = +store.get(key()) || 0;
  audio.addEventListener('loadedmetadata', () => { if (!mine() || meta !== main) return; mainDur = audio.duration; if (saved > 3 && saved < audio.duration - 3) audio.currentTime = saved; tick(); });
  audio.addEventListener('timeupdate', () => { if (!mine()) return; tick(); if (Date.now() - lastSave > 2000) { lastSave = Date.now(); store.set(key(), Math.floor(audio.currentTime)); } });
  const st = () => { if (!mine()) return; document.body.classList.toggle('is-playing', !audio.paused); if (audio.paused) store.set(key(), Math.floor(audio.currentTime)); emit(); };
  audio.addEventListener('play', st); audio.addEventListener('pause', st);
  audio.addEventListener('ended', () => { if (!mine()) return; store.set(key(), 0); st(); });
  audio.addEventListener('error', () => { if (mine()) emit(); });
  if ('mediaSession' in navigator) {
    media();
    navigator.mediaSession.setActionHandler('play', toggle); navigator.mediaSession.setActionHandler('pause', toggle);
    navigator.mediaSession.setActionHandler('seekbackward', () => { if (au) au.currentTime = Math.max(0, au.currentTime - 10); });
    navigator.mediaSession.setActionHandler('seekforward', () => { if (au) au.currentTime = Math.min(au.duration || 1e9, au.currentTime + 10); });
  }
  emit();
}
export function detach() {
  if (au) { store.set(key(), Math.floor(au.currentTime)); au.pause(); }
  au = null; meta = null; main = null; hide(); document.body.classList.remove('is-playing'); emit();
}
export const refreshLabels = () => { built = false; el().innerHTML = ''; if (au) { if (!el().hidden) { build(); fillMeta(); } } };
