import { url } from './config.js';
import { S } from './i18n.js';

export const audioUrls = () => S.DATA.especies.map(e => e.audio).filter(Boolean);   // audio del idioma activo
/* Láminas de detalle (hoja, fruto, flor, corteza…) del manifiesto: van al «paquete completo». El `habito` ya va en el precaché (ver build.mjs). */
export const ilusPaquete = () => Object.entries(S.ILUS || {}).flatMap(([id, tipos]) => tipos.filter(t => t !== 'habito').map(t => `ilus/${id}/${t}.webp`));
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
