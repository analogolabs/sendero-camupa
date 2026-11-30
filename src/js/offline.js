import { url } from './config.js';
import { S } from './i18n.js';
import { audiosDeVoces } from './saberes-filtro.js';

/* narración del idioma activo + todas las voces en lengua propia (no dependen del idioma de la interfaz) */
export const audioUrls = () => [...new Set(S.DATA.especies.flatMap(e => [e.audio, ...audiosDeVoces(S.SABERES?.especies?.[e.id])]).filter(Boolean))];
/* las fotos pequeñas ya van en el precaché; el «paquete completo» suma las grandes */
export const fotosPaquete = () => (S.FOTOS || []).map(f => `fotos/${f.id}-960.webp`);
export async function swListo() {
  if (!('serviceWorker' in navigator)) return null;
  const reg = await Promise.race([navigator.serviceWorker.ready, new Promise(r => setTimeout(r, 2500))]);
  return reg?.active ? reg : null;
}
export async function nucleoGuardado() {
  if (!('caches' in window)) return false;
  return !!(await caches.match(url('data/especies.json')));
}
export async function contarAudios(urls) {
  if (!('caches' in window)) return 0;
  let n = 0; for (const u of urls) if (await caches.match(url(u))) n++; return n;
}
export async function pesoAudios(urls) {
  let total = 0;
  for (const u of urls) { try { const r = await fetch(url(u), { method: 'HEAD' }); total += +r.headers.get('content-length') || 0; } catch {} }
  return total;
}
export async function guardar(urls, onProgreso) {
  const reg = await swListo(); if (!reg) throw new Error('noPerm');
  return new Promise((ok, fail) => {
    const ch = new MessageChannel();
    ch.port1.onmessage = ev => {
      if (ev.data.progreso != null) onProgreso?.(ev.data.progreso);
      if (ev.data.fin) ev.data.fallos?.length ? fail(new Error('errDesc')) : ok();
    };
    reg.active.postMessage({ tipo: 'PAQUETE', urls: urls.map(u => url(u)) }, [ch.port2]);
  });
}
