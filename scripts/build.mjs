// Construye dist/ a partir de src/. Sin dependencias.
// BASE_PATH=/mi-repo/ npm run build   (para GitHub Pages de proyecto; por defecto "/")
// CNAME=catalogo.midominio.org npm run build   (escribe el archivo CNAME)
import { cpSync, rmSync, mkdirSync, readFileSync, writeFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, dirname, relative, sep } from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = join(root, 'src'), dist = join(root, 'dist');
let BASE = process.env.BASE_PATH || '/';
if (!BASE.startsWith('/')) BASE = '/' + BASE;
if (!BASE.endsWith('/')) BASE += '/';

const walk = d => readdirSync(d).flatMap(n => { const p = join(d, n); return statSync(p).isDirectory() ? walk(p) : [p]; });

export function build() {
  rmSync(dist, { recursive: true, force: true });
  cpSync(src, dist, { recursive: true });
  const data = JSON.parse(readFileSync(join(src, 'data/especies.json'), 'utf8'));
  const ids = data.especies.map(e => e.id);

  // versión = huella de todo el contenido (cambia el caché solo cuando algo cambia)
  const files = walk(dist).filter(f => !f.endsWith('index.html') && !f.endsWith('sw.js')).sort();
  const hash = createHash('sha1');
  for (const f of files) { hash.update(relative(dist, f)); hash.update(readFileSync(f)); }
  hash.update(readFileSync(join(src, 'index.html'))); hash.update(readFileSync(join(src, 'sw.js')));
  const VERSION = hash.digest('hex').slice(0, 10);

  const shell = readFileSync(join(src, 'index.html'), 'utf8').replaceAll('%BASE%', BASE).replaceAll('%VERSION%', VERSION);
  const routes = ['', 'catalogo', 'mapa', 'mas', ...ids.map(i => `e/${i}`)];
  for (const r of routes) { const d = join(dist, r); mkdirSync(d, { recursive: true }); writeFileSync(join(d, 'index.html'), shell); }
  writeFileSync(join(dist, '404.html'), shell);

  // manifest con la base correcta
  const mf = JSON.parse(readFileSync(join(src, 'manifest.webmanifest'), 'utf8'));
  mf.start_url = BASE; mf.scope = BASE; mf.id = BASE;
  mf.icons = mf.icons.map(i => ({ ...i, src: BASE + i.src }));
  writeFileSync(join(dist, 'manifest.webmanifest'), JSON.stringify(mf, null, 2));

  // precache: todo salvo audio e ilustraciones (esos van en «paquete completo», salvo el `habito`, ver abajo)
  const pre = walk(dist).map(f => relative(dist, f).split(sep).join('/'))
    .filter(f => !/^(audio|ilus)\//.test(f) && f !== 'sw.js' && f !== '404.html' && !/\/index\.html$/.test(f))
    .map(f => f === 'index.html' ? BASE : BASE + f);
  // `habito` (tarjetas del catálogo, ≤120 KB) entra al precaché: la identidad visual del catálogo no puede faltar sin señal.
  // Las láminas de detalle (hoja, fruto, flor, corteza) van al «paquete completo» con el audio (ver js/offline.js).
  const man = JSON.parse(readFileSync(join(src, 'ilus/manifest.json'), 'utf8'));
  for (const [id, tipos] of Object.entries(man)) if (tipos.includes('habito')) pre.push(BASE + `ilus/${id}/habito.webp`);
  pre.push(BASE + 'ilus/manifest.json');  // el contrato de ilustraciones sí va en precaché (pesa bytes) para que sin red no haya peticiones fallidas
  const sw = readFileSync(join(src, 'sw.js'), 'utf8')
    .replace('__VERSION__', VERSION).replace('__BASE__', BASE).replace('__PRECACHE__', JSON.stringify(pre));
  writeFileSync(join(dist, 'sw.js'), sw);

  writeFileSync(join(dist, '.nojekyll'), '');
  if (process.env.CNAME) writeFileSync(join(dist, 'CNAME'), process.env.CNAME + '\n');
  console.log(`✔ dist/ listo · base ${BASE} · versión ${VERSION} · ${routes.length} rutas · ${pre.length} archivos en precaché`);
  return { VERSION, BASE };
}
if (process.argv[1] === fileURLToPath(import.meta.url)) build();
