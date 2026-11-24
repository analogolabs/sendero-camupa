// Ajustes del catálogo. Todo lo que cambia de un despliegue a otro vive aquí o en data/.
export const BASE = document.querySelector('meta[name=base]')?.content || '/';
export const BUILD = document.querySelector('meta[name=build]')?.content || 'dev';
// Rutas limpias con barra final (así las sirve igual cualquier hosting estático); los archivos con extensión se dejan tal cual.
export const url = p => {
  const [ruta, ...resto] = p.replace(/^\//, '').split(/(?=[?#])/);
  const limpia = ruta === '' || ruta.endsWith('/') || /\.[a-z0-9]+$/i.test(ruta) ? ruta : ruta + '/';
  return BASE + limpia + resto.join('');
};
export const LANGS = ['es', 'en', 'de'];
export const LOC = { es: 'es-CO', en: 'en', de: 'de' };
export const NOMBRE = 'Sendero Camupa';          // nombre provisional del catálogo
export const store = {
  get: k => { try { return localStorage.getItem(k); } catch { return null; } },
  set: (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch {} },
  json: (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }
};
export const reduceMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = t => t * t * (3 - 2 * t);
export const mmss = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
export const norm = s => (s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
