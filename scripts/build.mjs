// Construye dist/ a partir de src/. Sin dependencias.
// BASE_PATH=/mi-repo/ npm run build   (para GitHub Pages de proyecto; por defecto "/")
// CNAME=catalogo.midominio.org npm run build   (escribe el archivo CNAME)
import { cpSync, rmSync, mkdirSync, readFileSync, writeFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, dirname, relative, sep } from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { publicar, audiosDeVoces } from '../src/js/saberes-filtro.js';
import { archivoEtapa } from './ilus.mjs';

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

  // saberes: a dist/ solo llega lo autorizado (ni el texto ni los audios sin permiso se publican)
  const fSaberes = process.env.SABERES || join(src, 'data/saberes.json');
  const publico = publicar(JSON.parse(readFileSync(fSaberes, 'utf8')));
  writeFileSync(join(dist, 'data/saberes.json'), JSON.stringify(publico));
  const usados = new Set(Object.values(publico.especies).flatMap(audiosDeVoces));
  // lista cerrada: en datos y audios solo se publica lo conocido (ni copias, ni borradores, ni grabaciones sueltas)
  for (const f of ['en', 'de'].map(l => JSON.parse(readFileSync(join(src, `data/${l}.json`), 'utf8'))).concat(data).flatMap(d => Object.values(d.especies).map(e => e.audio))) if (f && !f.startsWith('audio/propia/')) usados.add(f);
  for (const f of walk(join(dist, 'audio'))) if (!usados.has(relative(dist, f).split(sep).join('/'))) rmSync(f);
  for (const f of walk(join(dist, 'data'))) if (!['especies.json', 'en.json', 'de.json', 'saberes.json'].includes(relative(join(dist, 'data'), f))) rmSync(f);

  // ilustraciones: se elige el archivo de cada etapa (webp > png > svg) y se anota en el manifiesto publicado
  const man = JSON.parse(readFileSync(join(src, 'ilus/manifest.json'), 'utf8'));
  const sobran = new Set(walk(join(dist, 'ilus')).filter(f => !f.endsWith('manifest.json')));
  for (const [id, d] of Object.entries(man.especies)) d.etapas.forEach((et, k) => {
    et.archivo = archivoEtapa(join(src, 'ilus'), id, k + 1);
    if (et.archivo) sobran.delete(join(dist, 'ilus', et.archivo));
  });
  for (const f of sobran) rmSync(f);
  writeFileSync(join(dist, 'ilus/manifest.json'), JSON.stringify(man));

  // versión = huella de todo el contenido (cambia el caché solo cuando algo cambia)
  const files = walk(dist).filter(f => !f.endsWith('index.html') && !f.endsWith('sw.js')).sort();
  const hash = createHash('sha1');
  for (const f of files) { hash.update(relative(dist, f)); hash.update(readFileSync(f)); }
  hash.update(readFileSync(join(src, 'index.html'))); hash.update(readFileSync(join(src, 'sw.js')));
  const VERSION = hash.digest('hex').slice(0, 10);

  const shell = readFileSync(join(src, 'index.html'), 'utf8').replaceAll('%BASE%', BASE).replaceAll('%VERSION%', VERSION);
  const routes = ['', 'catalogo', 'mapa', 'mas', 'creditos', ...ids.map(i => `e/${i}`)];
  for (const r of routes) { const d = join(dist, r); mkdirSync(d, { recursive: true }); writeFileSync(join(d, 'index.html'), shell); }
  writeFileSync(join(dist, '404.html'), shell);

  // manifest con la base correcta
  const mf = JSON.parse(readFileSync(join(src, 'manifest.webmanifest'), 'utf8'));
  mf.start_url = BASE; mf.scope = BASE; mf.id = BASE;
  mf.icons = mf.icons.map(i => ({ ...i, src: BASE + i.src }));
  writeFileSync(join(dist, 'manifest.webmanifest'), JSON.stringify(mf, null, 2));

  // precaché: todo salvo audios y fotos grandes (van en el «paquete completo», ver js/offline.js). Sin señal, la foto
  // grande que falte se sustituye por la pequeña (sw.js). Textos de licencia y notas tampoco se precargan.
  const pre = walk(dist).map(f => relative(dist, f).split(sep).join('/'))
    .filter(f => !/^(audio|piloto)\//.test(f) && !/-960\.webp$/.test(f) && !/\.(md|txt)$/.test(f) && f !== 'sw.js' && f !== '404.html' && !/\/index\.html$/.test(f))
    .map(f => f === 'index.html' ? BASE : BASE + f);
  const sw = readFileSync(join(src, 'sw.js'), 'utf8')
    .replace('__VERSION__', VERSION).replaceAll('__BASE__', BASE).replace('__PRECACHE__', JSON.stringify(pre));
  writeFileSync(join(dist, 'sw.js'), sw);

  writeFileSync(join(dist, '.nojekyll'), '');
  if (process.env.CNAME) writeFileSync(join(dist, 'CNAME'), process.env.CNAME + '\n');
  console.log(`✔ dist/ listo · base ${BASE} · versión ${VERSION} · ${routes.length} rutas · ${pre.length} archivos en precaché`);
  return { VERSION, BASE };
}
if (process.argv[1] === fileURLToPath(import.meta.url)) build();
