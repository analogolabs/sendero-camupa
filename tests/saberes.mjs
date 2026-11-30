// Saberes propios: regla de permisos y pantalla con 0, 1, 2 y 6 voces.   node tests/saberes.mjs [carpeta-de-capturas]
// Los datos de prueba son ficticios, se generan aquí en una carpeta temporal y no tocan el proyecto.
// Los «audios» de prueba son una copia de la narración en español: nunca se publican.
import { chromium } from 'playwright-core';
import { cpSync, mkdtempSync, rmSync, writeFileSync, readFileSync, existsSync, copyFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn, spawnSync } from 'node:child_process';
import { autorizados, vozPublica, publicar } from '../src/js/saberes-filtro.js';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..'), capturas = process.argv[2];
let fallos = 0; const ok = (c, m) => { console.log((c ? '✔ ' : '✘ ') + m); if (!c) fallos++; };
const P = '[texto de prueba]';
const LENGUA_PROPIA = 'ʼꞋɨ̃ʉ̰ ãẽĩõũ ʔ ŋ';   // solo para comprobar que la letra cubre estos signos: no es una palabra
const si = web => ({ decision: 'autoriza', fecha: '2026-01-01', web });
const TODO = ['nombre', 'pronunciacion', 'saber', 'territorio', 'usos', 'historia-texto', 'historia-voz'];
const voz = n => ({
  id: `prueba-${n}`, sabedor: { nombre: `${P} persona ${n}`, como_aparece: 'nombre' }, pueblo: `${P} pueblo ${n}`,
  lengua: { nombre: `${P} lengua ${n}`, etiqueta: 'und' }, nombre_propio: { texto: `${P} ${n} ${LENGUA_PROPIA}`, significado: { es: `${P} significado` } },
  pronunciacion: { audio: `audio/propia/prueba-${n}-nombre.m4a`, pronuncia: `${P} quien pronuncia ${n}` },
  saber: { es: `${P} saber ${n}`, en: `${P} knowledge ${n}` }, territorio: { es: `${P} territorio ${n}` }, usos: { es: `${P} usos ${n}` },
  relatos: [{ id: 'r1', titulo: { es: `${P} relato` }, texto_propio: `${P} ${LENGUA_PROPIA}`, traduccion: { es: `${P} traducción` }, audio: `audio/propia/prueba-${n}-relato.m4a`, narra: `${P} narra` }],
  registro: { quien: `${P} registra`, fecha: '2026-01-02', lugar: 'NO-PUBLICAR lugar' },
  permiso: { persona: si(TODO), instancia: { ...si(TODO), nombre: `${P} instancia` } }
});

/* ---------- 1. la regla ---------- */
const v = voz(1);
ok(autorizados(v).length === 7, 'con ambos permisos se publica todo lo marcado');
ok(vozPublica({ ...v, permiso: undefined }) === null, 'sin «permiso» no se publica nada');
ok(vozPublica({ ...v, permiso: { persona: v.permiso.persona } }) === null, 'sin la instancia propia no se publica nada');
for (const d of ['no', 'pendiente']) ok(vozPublica({ ...v, permiso: { ...v.permiso, instancia: { ...v.permiso.instancia, decision: d } } }) === null, `instancia «${d}»: no se publica`);
ok(vozPublica({ ...v, permiso: { ...v.permiso, persona: { ...v.permiso.persona, fecha: '' } } }) === null, 'permiso sin fecha: no vale');
ok(vozPublica({ ...v, permiso: { ...v.permiso, retirado: '2026-02-01' } }) === null, 'permiso retirado: desaparece');
const parcial = vozPublica({ ...v, permiso: { persona: si(['nombre', 'saber', 'usos']), instancia: { ...si(['nombre', 'usos', 'territorio']), nombre: 'i' } } });
ok(parcial.nombre && parcial.usos && !parcial.saber && !parcial.territorio && !parcial.pronunciacion && !parcial.relatos.length, 'solo se publica lo que autorizan las dos partes');
const restr = vozPublica({ ...v, restringido: ['saber', 'historia-voz'] });
ok(!restr.saber && restr.relatos.every(r => !r.audio) && !JSON.stringify(restr).includes(`${P} saber`), 'lo restringido no sale');
const anon = vozPublica({ ...v, sabedor: { nombre: 'NO-PUBLICAR', como_aparece: 'sin-nombre' } });
ok(!anon.sabedor && !anon.pueblo && !JSON.stringify(anon).includes('NO-PUBLICAR'), '«sin nombre» oculta nombre, pueblo y lugar');
ok(vozPublica({ ...v, permiso: { persona: si([]), instancia: { ...si([]), nombre: 'i' } } }) === null, 'nada autorizado: la voz ni aparece');
for (const [m, x] of [
  ['«retirado» en la voz', { ...v, retirado: '2026-02-01' }],
  ['«retirado» dentro del permiso de la persona', { ...v, permiso: { ...v.permiso, persona: { ...v.permiso.persona, retirado: '2026-02-01' } } }],
  ['clave mal escrita («restringidos»)', { ...v, restringidos: ['saber'] }],
  ['«restringido» desconocido', { ...v, restringido: ['sabr'] }],
  ['fecha imposible', { ...v, permiso: { ...v.permiso, persona: { ...v.permiso.persona, fecha: '2026-99-99' } } }],
  ['fecha futura', { ...v, permiso: { ...v.permiso, persona: { ...v.permiso.persona, fecha: '2099-01-01' } } }]]) ok(vozPublica(x) === null, `ante la duda no se publica: ${m}`);
ok(!vozPublica({ ...v, restringido: 'Saber' }).saber, '«restringido» escrito como texto o con mayúscula también se respeta');
const mudo = vozPublica({ ...v, sabedor: { nombre: 'x', como_aparece: 'sin-nombre' } });
ok(!mudo.lengua.nombre && mudo.lengua.etiqueta === 'und', '«sin nombre» tampoco publica la lengua');
ok(publicar({ especies: { x: [voz(3), voz(1), voz(2)] } }).especies.x.map(a => a.id).join() === 'prueba-3,prueba-1,prueba-2', 'el orden es el de los datos');

/* ---------- 2. pantalla y paquete sin señal ---------- */
const b = await chromium.launch({ headless: true, executablePath: process.env.CHROME_PATH, args: ['--autoplay-policy=no-user-gesture-required'] });
for (const [n, puerto] of [[0, 4180], [1, 4181], [2, 4182], [6, 4186]]) {
  const tmp = mkdtempSync(join(tmpdir(), 'saberes-'));
  for (const d of ['src', 'scripts', 'package.json']) cpSync(join(raiz, d), join(tmp, d), { recursive: true });
  const voces = Array.from({ length: n }, (_, i) => voz(i + 1));
  for (const x of voces) for (const a of [x.pronunciacion.audio, x.relatos[0].audio]) copyFileSync(join(raiz, 'src/audio/ceiba.m4a'), join(tmp, 'src', a));
  // una voz sin lengua ni pueblo y con un nombre hostil: debe verse como texto, nunca ejecutarse
  if (n === 6) Object.assign(voces[5], { sabedor: { nombre: '<img src=x onerror="window.__inyeccion=1"> [texto de prueba] & <b>', como_aparece: 'nombre' }, pueblo: '', lengua: { etiqueta: 'und' } });
  const oculta = { ...voz(9), permiso: undefined, nombre_propio: { texto: 'NO-PUBLICAR nombre' } };
  copyFileSync(join(raiz, 'src/audio/ceiba.m4a'), join(tmp, 'src/audio/propia/prueba-9-nombre.m4a'));
  writeFileSync(join(tmp, 'src/data/saberes.json'), JSON.stringify({ apartado: JSON.parse(readFileSync(join(raiz, 'src/data/saberes.json'))).apartado, especies: { ceiba: [...voces, oculta], saman: [] } }));
  const chk = spawnSync('node', ['scripts/check.mjs'], { cwd: tmp, encoding: 'utf8' });
  ok(chk.status === 0 && /prueba-9: sin «permiso»/.test(chk.stdout), `${n} voces: check pasa y señala la voz sin permiso`);
  const srv = spawn('node', ['scripts/dev.mjs'], { cwd: tmp, env: { ...process.env, PORT: String(puerto) }, stdio: 'ignore' });
  const base = `http://localhost:${puerto}`;
  try {
    for (let i = 0; i < 60; i++) { try { if ((await fetch(base + '/')).ok) break; } catch {} await new Promise(r => setTimeout(r, 150)); }
    const pub = readFileSync(join(tmp, 'dist/data/saberes.json'), 'utf8');
    ok(!pub.includes('NO-PUBLICAR') && !pub.includes('prueba-9') && !existsSync(join(tmp, 'dist/audio/propia/prueba-9-nombre.m4a')), `${n} voces: lo no autorizado no llega a dist/ (ni texto ni audio)`);
    for (const [w, h] of [[360, 640], [390, 844], [1366, 800]]) {
      const c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: w < 900, locale: 'es-CO' });
      await c.addInitScript(() => localStorage.setItem('sc-franja', '1'));
      const p = await c.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message));
      await p.goto(base + '/e/ceiba/'); await p.waitForTimeout(1000);
      if (capturas) await p.screenshot({ path: `${capturas}/saberes-${n}voces-${w}-entrada.jpg`, type: 'jpeg', quality: 75 });
      const r = await p.evaluate(() => {
        const chips = [...document.querySelectorAll('.voces-cab .voz-chip')], anchos = chips.map(x => Math.round(x.getBoundingClientRect().width)), pin = document.querySelector('.pin').getBoundingClientRect();
        const visible = chips[0]?.getBoundingClientRect();
        const caja = document.querySelector('.tira')?.getBoundingClientRect();
        const enteras = caja ? chips.filter(x => { const r = x.getBoundingClientRect(); return r.left >= caja.left - 1 && r.right <= caja.right + 1; }).length : chips.length;
        return { enteras, chips: chips.length, iguales: new Set(anchos).size <= 1, arriba: visible && visible.bottom < innerHeight, dx: document.documentElement.scrollWidth - innerWidth,
          escena: document.querySelector('.escena').clientHeight, cabe: [...document.querySelectorAll('.pin .copy .slide.on, .pin.en-intro .slide.intro')].every(s => s.getBoundingClientRect().bottom <= pin.bottom + 1),
          tarjetas: document.querySelectorAll('#saberes .pila>.voz').length, abiertas: document.querySelectorAll('#saberes details[open]').length, vacia: !!document.querySelector('#saberes .voz.vacia'),
          deshab: [...document.querySelectorAll('.voces-cab button:disabled, #saberes button:disabled')].length, texto: document.body.innerText,
          cabBotones: document.querySelectorAll('.voces-cab .voz-chip button').length, primero: document.querySelector('.ficha-cuerpo>.modulo').id };
      });
      ok(r.chips === Math.max(n, 1) && r.iguales && r.arriba && r.dx <= 0 && r.cabe && r.escena >= 100, `${n} voces ${w}×${h}: ${r.chips} nombre(s) en la primera pantalla, mismo tamaño, sin desbordes (escena ${r.escena}px)`);
      ok(r.tarjetas === n && r.abiertas === (n === 1 ? 1 : 0) && r.vacia === !n && r.primero === 'saberes' && !r.texto.includes('NO-PUBLICAR') && !errs.length, `${n} voces ${w}×${h}: apartado primero, ${r.tarjetas} voces, ninguna destacada${errs.length ? ' ' + errs : ''}`);
      ok(r.enteras >= Math.min(Math.max(n, 1), 2), `${n} voces ${w}: ninguna voz queda sola a la vista (${r.enteras} completas)`);
      if (n === 6) ok(await p.evaluate(() => !window.__inyeccion && !document.querySelector('img[src="x"]') && document.body.innerText.includes('<img src=x')), `${w}: un dato con HTML se muestra como texto`);
      // en la primera pantalla no hay botón sin grabación: el deshabilitado, con su explicación, está solo en el apartado
      if (!n) ok(r.deshab === 1 && !r.cabBotones && r.texto.includes('Por recoger con la comunidad'), `0 voces ${w}: «Por recoger con la comunidad», sin botón en la entrada y audio deshabilitado con explicación en el apartado`);
      if (capturas) { await p.evaluate(() => document.querySelector('#saberes').scrollIntoView()); await p.waitForTimeout(500); await p.screenshot({ path: `${capturas}/saberes-${n}voces-${w}-apartado.jpg`, type: 'jpeg', quality: 70 }); }
      if (n) {
        // cada audio por separado, por el mismo reproductor
        await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(500);
        const suena = () => p.evaluate(() => { const a = document.getElementById('au'); return !a.paused && a.currentTime > 0 ? a.src.split('/').pop() : null; });
        const chip = p.locator('.voces-cab .voz-chip').nth(n - 1); await chip.click(); await p.waitForTimeout(900);
        ok(await suena() === `prueba-${n}-nombre.m4a` && await p.locator('.voces-cab .sonando').count() === 1, `${n} voces ${w}: suena la pronunciación de la voz elegida y solo ella se marca`);
        await p.click('.slide.intro .js-play'); await p.waitForTimeout(900);
        ok(await suena() === 'ceiba.m4a' && await p.locator('.voces-cab .sonando').count() === 0, `${n} voces ${w}: la narración reemplaza a la voz`);
        await p.evaluate(() => document.querySelector('#saberes').scrollIntoView()); await p.waitForTimeout(500);
        if (n > 1) await p.locator('#saberes summary').first().click();
        await p.locator(`#saberes button[data-track="prueba-1-r1"]`).click(); await p.waitForTimeout(900);
        ok(await suena() === 'prueba-1-relato.m4a', `${n} voces ${w}: el relato se reproduce aparte`);
        const letra = await p.evaluate(async () => { await document.fonts.ready; const el = document.querySelector('#saberes .propia'); return { f: getComputedStyle(el).fontFamily, lang: el.lang, cargada: [...document.fonts].some(x => x.family.includes('Sendero Propia') && x.status === 'loaded') }; });
        ok(letra.cargada && letra.f.includes('Sendero Propia') && letra.lang === 'und', `${n} voces ${w}: texto en lengua propia con su «lang» y su tipografía`);
        const chicos = await p.evaluate(() => [...document.querySelectorAll('.voces-cab button, #saberes button, #saberes summary, .player button')].filter(e => { const r = e.getBoundingClientRect(); return r.width > 1 && (r.width < 47.5 || r.height < 47.5); }).map(e => e.textContent.trim().slice(0, 15)));
        ok(!chicos.length, `${n} voces ${w}: objetivos ≥ 48 px ${chicos}`);
        if (capturas) await p.screenshot({ path: `${capturas}/saberes-${n}voces-${w}-abierta.jpg`, type: 'jpeg', quality: 70 });
      }
      if (n === 2 && w === 390) {   // paquete sin señal con las voces
        await p.goto(base + '/mas/'); await p.waitForTimeout(2500); await p.evaluate(() => navigator.serviceWorker.ready); await p.reload(); await p.waitForTimeout(800);
        await p.click('#dl'); await p.waitForTimeout(3500);
        const total = 2 + n * 2;
        ok((await p.locator('#aud').textContent()).includes(`${total} de ${total}`), `paquete sin señal: ${await p.locator('#aud').textContent()}`);
        await c.setOffline(true); await p.goto(base + '/e/ceiba/'); await p.waitForTimeout(1200);
        await p.locator('.voces-cab .voz-chip').first().click(); await p.waitForTimeout(900);
        ok(await p.evaluate(() => { const a = document.getElementById('au'); return !a.paused && a.currentTime > 0 && a.src.includes('prueba-1-nombre'); }), 'SIN RED: suena la voz en lengua propia');
      }
      await c.close();
    }
  } finally { srv.kill(); rmSync(tmp, { recursive: true, force: true }); }
}
await b.close();
console.log(fallos ? `${fallos} fallo(s)` : 'saberes: todo bien');
process.exit(fallos ? 1 : 0);
