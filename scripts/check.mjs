// Verifica que los datos estén completos y consistentes antes de publicar.  npm run check
import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join, dirname, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ITEMS, autorizados, presentes, problemas, publicar, audiosDeVoces } from '../src/js/saberes-filtro.js';
import { archivoEtapa } from './ilus.mjs';
const src = process.env.SRC || join(dirname(fileURLToPath(import.meta.url)), '..', 'src');
const rd = f => JSON.parse(readFileSync(join(src, f), 'utf8'));
const base = rd('data/especies.json'), langs = { en: rd('data/en.json'), de: rd('data/de.json') };
let fallos = 0, avisos = 0; const mal = m => { console.log('✘ ' + m); fallos++; }, ojo = m => { console.log('⚠ ' + m); avisos++; };
const REQ = ['id', 'estacion', 'nombre', 'cientifico', 'familia', 'frase', 'lede', 'etapas', 'ciencia', 'visita', 'comunidad', 'reconocer', 'audio', 'transcripcion', 'mapa', 'siembra'];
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
    if (t.reconocer?.map(r => r.foto).join() !== e.reconocer?.map(r => r.foto).join()) mal(`${e.id}/${l}: «reconocer» no coincide con la base (mismas fotos, mismo orden)`);
  }
}

/* ancho y alto de un PNG o WebP leyendo su cabecera */
function medidas(b) {
  if (b.length > 24 && b.toString('latin1', 1, 4) === 'PNG') return [b.readUInt32BE(16), b.readUInt32BE(20)];
  if (b.length < 30 || b.toString('latin1', 0, 4) !== 'RIFF' || b.toString('latin1', 8, 12) !== 'WEBP') return null;
  const t = b.toString('latin1', 12, 16);
  if (t === 'VP8X') return [b.readUIntLE(24, 3) + 1, b.readUIntLE(27, 3) + 1];
  if (t === 'VP8 ') return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
  if (t === 'VP8L') { const v = b.readUInt32LE(21); return [(v & 0x3fff) + 1, ((v >> 14) & 0x3fff) + 1]; }
  return null;
}
/* ---------- ilustraciones de crecimiento (contrato en src/ilus/README.md) ---------- */
const man = rd('ilus/manifest.json'), L = man.lienzo || {};
if (L.ancho !== 3840 || L.alto !== 4800 || L.suelo !== 4416 || L.eje !== 1920) mal('ilus/manifest.json: «lienzo» debe ser 3840×4800, suelo 4416, eje 1920');
for (const e of base.especies) {
  const d = man.especies?.[e.id];
  if (!d) { mal(`ilus: falta «${e.id}» en el manifiesto`); continue; }
  if (!['boceto', 'final'].includes(d.estado)) mal(`ilus/${e.id}: estado debe ser «boceto» o «final»`);
  if (d.etapas?.length !== e.etapas.length) { mal(`ilus/${e.id}: ${d.etapas?.length} etapas en el manifiesto, ${e.etapas.length} en los datos`); continue; }
  d.etapas.forEach((a, k) => {
    const n = `ilus/${e.id}_etapa-${k + 1}`, f = archivoEtapa(join(src, 'ilus'), e.id, k + 1);
    if (!f) { mal(`${n}: no existe (.svg, .webp o .png)`); return; }
    const peso = statSync(join(src, 'ilus', f)).size; if (peso > 150 * 1024) mal(`${n}: pesa ${Math.round(peso / 1024)} KB (máximo 150)`);
    const [x0, y0, x1, y1] = a.caja || [];
    if (!(a.ppm > 0) || !(x0 < x1 && y0 < y1 && x0 >= 0 && y0 >= 0 && x1 <= 3840 && y1 <= 4800)) { mal(`${n}: «ppm» o «caja» inválidos`); return; }
    if (x0 < 307 || x1 > 3533 || y0 < 384) mal(`${n}: «caja» invade el margen (x 307–3533, y ≥ 384)`);
    const cima = 4416 - e.etapas[k].altura * a.ppm; if (Math.abs(cima - y0) > 60) mal(`${n}: la cima (y=${y0}) no corresponde a ${e.etapas[k].altura} m × ppm (y=${Math.round(cima)})`);
    const m = e.etapas[k].marcas?.length || 0; if ((a.marcas?.length || 0) !== m) mal(`${n}: ${a.marcas?.length || 0} puntos de marca, los datos piden ${m}`);
    for (const [x, y] of a.marcas || []) if (!(x >= x0 && x <= x1 && y >= y0 && y <= y1)) mal(`${n}: marca (${x}, ${y}) fuera de la caja`);
    if (!f.endsWith('.svg')) {
      const d2 = medidas(readFileSync(join(src, 'ilus', f)));
      if (!d2) mal(`${n}: no es una imagen ${f.split('.').pop().toUpperCase()} legible`);
      else if (Math.abs(d2[0] / d2[1] - .8) > .005) mal(`${n}: mide ${d2[0]}×${d2[1]}; debe ser 4:5`);
    } else {
      const s = readFileSync(join(src, 'ilus', f), 'utf8');
      if (!/viewBox="0 0 3840 4800"/.test(s)) mal(`${n}: el SVG debe usar viewBox="0 0 3840 4800"`);
      if (/<(script|style|image|text|foreignObject)\b|\son\w+=|\sid=|href=/i.test(s)) mal(`${n}: el SVG tiene elementos o atributos no permitidos`);
    }
  });
}

/* ---------- fotografías: ninguna sin crédito ni con licencia no permitida ---------- */
const LIBRE = /^(CC0( 1\.0)?|Dominio público|CC BY(-SA)? \d\.\d( [A-Z]{2})?)$/;
const fotos = rd('fotos/fotos.json').fotos, creditos = readFileSync(join(src, 'fotos/CREDITOS.md'), 'utf8'), conocidos = new Set(['fotos.json', 'CREDITOS.md']);
for (const f of fotos) {
  for (const k of ['id', 'especie', 'tipo', 'ancho', 'alto', 'autor', 'licencia']) if (!f[k]) mal(`fotos/${f.id}: falta «${k}»`);
  if (f.del_sendero) { if (!f.permiso) mal(`fotos/${f.id}: una foto propia necesita «permiso»`); }
  else {
    if (!LIBRE.test(f.licencia || '')) mal(`fotos/${f.id}: licencia no permitida «${f.licencia}» (solo CC0, dominio público, CC BY o CC BY-SA)`);
    if (!/^https:\/\//.test(f.fuente || '')) mal(`fotos/${f.id}: falta «fuente» (URL de la página del archivo)`);
    if (!/^https:\/\//.test(f.licencia_url || '') && f.licencia !== 'Dominio público') mal(`fotos/${f.id}: falta «licencia_url»`);
  }
  if (!ids.has(f.especie)) mal(`fotos/${f.id}: especie desconocida`);
  if (!creditos.includes(`\`${f.id}\``)) mal(`fotos/${f.id}: no figura en fotos/CREDITOS.md`);
  for (const [a, max] of [[480, 60], [960, 120]]) {
    const n = `${f.id}-${a}.webp`; conocidos.add(n);
    if (!existsSync(join(src, 'fotos', n))) mal(`falta fotos/${n}`);
    else if (statSync(join(src, 'fotos', n)).size > max * 1024) mal(`fotos/${n}: supera ${max} KB`);
  }
}
for (const n of readdirSync(join(src, 'fotos'))) if (!conocidos.has(n) && !n.startsWith('.')) mal(`fotos/${n}: archivo sin crédito en fotos.json`);
const idsFoto = new Set(fotos.map(f => f.id));
for (const e of base.especies) for (const x of [...(e.reconocer || []).map(r => r.foto), ...e.etapas.map(t => t.detalle).filter(Boolean)]) if (!idsFoto.has(x)) mal(`${e.id}: la foto «${x}» no está en fotos.json`);

/* ---------- saberes propios: permiso por voz ---------- */
const sab = process.env.SABERES ? JSON.parse(readFileSync(process.env.SABERES, 'utf8')) : rd('data/saberes.json');
for (const l of ['es', 'en', 'de']) if (!sab.apartado?.nombre?.[l]) mal(`saberes: falta el nombre del apartado en «${l}»`);
const idsVoz = new Set(), audiosDatos = new Set();
for (const [sp, voces] of Object.entries(sab.especies || {})) {
  if (!ids.has(sp)) mal(`saberes: especie desconocida «${sp}»`);
  if (!Array.isArray(voces)) { mal(`saberes/${sp}: debe ser una lista de voces`); continue; }
  voces.forEach((v, i) => {
    const n = `saberes/${sp}/${v.id || i + 1}`;
    if (!/^[a-z0-9-]+$/.test(v.id || '')) mal(`${n}: «id» obligatorio (minúsculas, números y guiones)`); else if (idsVoz.has(v.id)) mal(`${n}: id repetido`); idsVoz.add(v.id);
    const como = v.sabedor?.como_aparece; if (como && !['nombre', 'pueblo', 'sin-nombre'].includes(como)) mal(`${n}: «como_aparece» debe ser nombre, pueblo o sin-nombre`);
    for (const m of problemas(v)) mal(`${n}: ${m}: no se publica nada de esta voz`);
    if (v.restringido != null && !Array.isArray(v.restringido)) mal(`${n}: «restringido» debe ser una lista`);
    if (v.permiso?.retirado) ojo(`${n}: permiso retirado: borre la voz y sus audios de los datos`);
    for (const k of ['persona', 'instancia']) for (const x of v.permiso?.[k]?.web || []) if (!ITEMS.includes(x)) mal(`${n}: permiso.${k}.web desconocido «${x}»`);
    const hay = presentes(v), ok = autorizados(v), sin = hay.filter(x => !ok.includes(x));
    if (!v.permiso) ojo(`${n}: sin «permiso»: no se publica nada de esta voz`);
    else if (sin.length) ojo(`${n}: contenido sin autorización de ambas partes (no se publica): ${sin.join(', ')}`);
    const restr = hay.filter(x => [].concat(v.restringido || []).includes(x));
    if (restr.length) ojo(`${n}: hay contenido marcado restringido (${restr.join(', ')}): bórrelo de los datos; los saberes restringidos no se guardan en el repositorio`);
    const audios = [v.pronunciacion?.audio, ...(v.relatos || []).map(r => r.audio)].filter(Boolean);
    for (const a of audios) { audiosDatos.add(a); if (!/^audio\/propia\/[\w.-]+\.(m4a|mp3)$/.test(a)) mal(`${n}: el audio «${a}» debe estar en audio/propia/ (.m4a o .mp3)`); else if (sin.length === 0 && !existsSync(join(src, a))) mal(`${n}: no existe ${a}`); }
    if (hay.some(x => ['nombre', 'historia-texto', 'pronunciacion', 'historia-voz'].includes(x)) && !/^[a-z]{2,3}(-[A-Za-z0-9]{2,8})*$/.test(v.lengua?.etiqueta || '')) mal(`${n}: falta «lengua.etiqueta» (BCP 47; use «und» si no hay código)`);
    if (v.pronunciacion?.audio && !v.pronunciacion.pronuncia) ojo(`${n}: la pronunciación no dice quién pronuncia`);
  });
}
const pub = publicar(sab);
/* nada suelto en datos ni audios: lo que no se usa no debe quedar en el proyecto (ni puede publicarse) */
for (const n of readdirSync(join(src, 'data'))) if (!n.startsWith('.') && !['especies.json', 'en.json', 'de.json', 'saberes.json'].includes(n)) mal(`data/${n}: archivo no esperado (copias y borradores van fuera de src/)`);
const narraciones = new Set([...base.especies.map(e => e.audio), ...Object.values(langs).flatMap(d => Object.values(d.especies || {}).map(e => e.audio))]);
for (const n of readdirSync(join(src, 'audio'))) if (!n.startsWith('.') && n !== 'propia' && !narraciones.has(`audio/${n}`)) mal(`audio/${n}: no figura en los datos (las voces en lengua propia van en audio/propia/)`);
for (const [sp, voces] of Object.entries(pub.especies)) for (const a of audiosDeVoces(voces)) if (!existsSync(join(src, a))) mal(`saberes/${sp}: falta el audio publicado ${a}`);
const dirPropia = join(src, 'audio/propia');
if (existsSync(dirPropia)) for (const n of readdirSync(dirPropia)) if (/\.(m4a|mp3|wav)$/.test(n) && !audiosDatos.has(`audio/propia/${n}`)) ojo(`audio/propia/${n}: no figura en saberes.json (no se publica; no guarde grabaciones sin permiso en el repositorio)`);

const nv = Object.values(pub.especies).reduce((a, v) => a + v.length, 0);
if (avisos) console.log(`\n${avisos} aviso(s).`);
console.log(fallos ? `\n${fallos} problema(s).` : `✔ ${base.especies.length} especies · 3 idiomas · audios presentes · ${fotos.length} fotos con crédito · ${nv} voces publicables · datos consistentes`);
process.exit(fallos ? 1 : 0);
