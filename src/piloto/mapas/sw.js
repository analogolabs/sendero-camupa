// Guarda los archivos propios para abrir sin señal. Las imágenes de mapas de terceros no se guardan.
const V = 'mapas-v2';
const ARCHIVOS = ['index.html', '1-plano.html', '2-mapa2d.html', '3-satelite3d.html', '4-maqueta.html', '6-relieve.html', 'comun.css', 'comun.js', 'nav.js', 'datos.js', 'vendor/maplibre-gl.js', 'vendor/maplibre-gl.css'];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(ARCHIVOS)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const copia = r.clone(); caches.open(V).then(c => c.put(e.request, copia)); } return r; })
    .catch(() => caches.match(e.request, { ignoreSearch: true })));
});
