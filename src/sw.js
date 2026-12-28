/* Service worker del catálogo. build.mjs rellena versión, base y lista de precaché. */
const VERSION = 'sc-__VERSION__', BASE = '__BASE__', PRECACHE = __PRECACHE__;
const SHELL = BASE + 'index.html';
const isMedia = u => /\.(m4a|mp3|ogg|webm)$/.test(u.pathname);

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(VERSION);
    await c.addAll(PRECACHE.map(u => new Request(u, { cache: 'reload' })));
    await c.add(new Request(SHELL, { cache: 'reload' }));
    self.skipWaiting();
  })());
});
self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith('sc-') && k !== VERSION) await caches.delete(k);
    await self.clients.claim();
  })());
});

/* Paquete sin internet: {tipo:'PAQUETE', urls:[...]} → progreso por el puerto. Cada archivo falla por separado. */
self.addEventListener('message', async e => {
  if (e.data?.tipo !== 'PAQUETE') return;
  const port = e.ports[0], c = await caches.open(VERSION), urls = e.data.urls || [];
  let n = 0, fallos = [];
  for (const u of urls) {
    try { if (!(await c.match(u))) await c.add(new Request(u, { cache: 'reload' })); } catch { fallos.push(u); }
    port.postMessage({ progreso: ++n / urls.length });
  }
  port.postMessage({ fin: true, fallos });
});

/* El navegador pide el audio por rangos: se responde desde el caché */
async function rango(req, res) {
  const buf = await res.arrayBuffer(), m = /bytes=(\d*)-(\d*)/.exec(req.headers.get('range'));
  const s = m[1] ? +m[1] : 0, f = m[2] ? Math.min(+m[2], buf.byteLength - 1) : buf.byteLength - 1;
  return new Response(buf.slice(s, f + 1), { status: 206, headers: { 'Content-Type': res.headers.get('Content-Type') || 'audio/mp4', 'Content-Range': `bytes ${s}-${f}/${buf.byteLength}`, 'Content-Length': f - s + 1, 'Accept-Ranges': 'bytes' } });
}

self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;
  if (url.pathname.startsWith('__BASE__' + 'piloto/')) return;  // el piloto del mapa es una página aparte: va directo a la red
  e.respondWith((async () => {
    const c = await caches.open(VERSION);
    // Navegación: siempre la misma cáscara (las rutas limpias las resuelve la app)
    if (req.mode === 'navigate') {
      const hit = await c.match(SHELL);
      fetch(req).then(r => { if (r.ok) c.put(SHELL, r); }).catch(() => {});
      return hit || fetch(req);
    }
    // saberes: primero la red, para que un permiso retirado deje de verse en la primera apertura con señal
    if (url.pathname.endsWith('/data/saberes.json')) {
      try { const r = await fetch(req); if (r.ok) { c.put(req, r.clone()); return r; } } catch {}
      return (await c.match(req)) || Response.error();
    }
    const hit = await c.match(req, { ignoreSearch: true });
    if (hit) {
      if (req.headers.has('range')) return rango(req, hit);
      if (!isMedia(url)) fetch(req).then(r => { if (r.ok) c.put(req, r); }).catch(() => {});  // se refresca para la próxima
      return hit;
    }
    try { return await fetch(req); }
    catch {
      // sin señal y sin la foto grande guardada: sirve la pequeña, que va en el precaché
      if (/\/fotos\/.+-960\.webp$/.test(url.pathname)) { const chica = await c.match(url.pathname.replace(/-960\.webp$/, '-480.webp')); if (chica) return chica; }
      return Response.error();
    }
  })());
});
