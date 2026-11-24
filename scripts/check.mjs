// Verifica que los datos estén completos y consistentes antes de publicar.  npm run check
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const src = join(dirname(fileURLToPath(import.meta.url)), '..', 'src');
const rd = f => JSON.parse(readFileSync(join(src, f), 'utf8'));
const base = rd('data/especies.json'), langs = { en: rd('data/en.json'), de: rd('data/de.json') };
let fallos = 0; const mal = m => { console.log('✘ ' + m); fallos++; };
const REQ = ['id', 'estacion', 'nombre', 'cientifico', 'familia', 'frase', 'lede', 'arbol', 'etapas', 'ciencia', 'visita', 'comunidad', 'audio', 'transcripcion', 'mapa', 'siembra'];
const ids = new Set(), est = new Set();
for (const e of base.especies) {
  for (const k of REQ) if (e[k] == null) mal(`${e.id}: falta «${k}»`);
  if (ids.has(e.id)) mal(`id repetido: ${e.id}`); ids.add(e.id);
  if (est.has(e.estacion)) mal(`estación repetida: ${e.estacion}`); est.add(e.estacion);
  if (!existsSync(join(src, e.audio))) mal(`${e.id}: no existe ${e.audio}`);
  if (e.etapas.length < 2) mal(`${e.id}: necesita al menos 2 etapas`);
  for (const [l, d] of Object.entries(langs)) {
    const t = d.especies?.[e.id]; if (!t) { mal(`${e.id}: sin traducción ${l}`); continue; }
    if (!t.audio || !existsSync(join(src, t.audio))) mal(`${e.id}/${l}: audio ausente (${t.audio})`);
    if (t.etapas?.length !== e.etapas.length) mal(`${e.id}/${l}: ${t.etapas?.length} etapas, la base tiene ${e.etapas.length}`);
    for (const [i, et] of (t.etapas || []).entries()) if ((et.marcas?.length || 0) !== (e.etapas[i].marcas?.length || 0)) mal(`${e.id}/${l}: etapa ${i + 1} con distinto número de marcas`);
  }
}
// ilustraciones: cada entrada del manifiesto debe existir como archivo y corresponder a una especie
const man = rd('ilus/manifest.json');
for (const [id, tipos] of Object.entries(man && typeof man === 'object' ? man : {})) {
  if (!Array.isArray(tipos)) { mal(`ilus/manifest.json: «${id}» debe ser una lista de tipos`); continue; }
  if (!ids.has(id)) mal(`ilus/manifest.json: especie desconocida «${id}»`);
  for (const t of tipos) if (!existsSync(join(src, 'ilus', id, t + '.webp'))) mal(`ilus/manifest.json: falta ilus/${id}/${t}.webp`);
}
console.log(fallos ? `\n${fallos} problema(s).` : `✔ ${base.especies.length} especies · 3 idiomas · audios presentes · datos consistentes`);
process.exit(fallos ? 1 : 0);
