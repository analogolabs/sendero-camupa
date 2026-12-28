import { chromium } from 'playwright-core';
const EXE = process.env.CHROME_PATH;
const b = await chromium.launch({ headless: true, executablePath: EXE, args: ['--autoplay-policy=no-user-gesture-required'] });
const ok = (c, m) => console.log((c ? '✔ ' : '✘ ') + m);
const errs = [], ilus404 = []; let offlineWin = false;
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, locale: 'es-CO', hasTouch: true });
await ctx.addInitScript(() => localStorage.setItem('sc-franja', '1'));
const p = await ctx.newPage();
p.on('response', r => { if (/\/ilus\//.test(r.url()) && r.status() >= 400) ilus404.push(r.status() + ' ' + r.url()); });
p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !(/404/.test(m.text()) || (offlineWin && /ERR_INTERNET_DISCONNECTED/.test(m.text())))) errs.push(m.text()); });
// 1. entrada directa por QR (URL limpia)
await p.goto('http://localhost:4173/e/saman/?est=2'); await p.waitForTimeout(1200);
ok(await p.locator('h1').first().textContent() === 'Samán', 'QR directo /e/saman/?est=2 abre la ficha');
ok((await p.locator('.eyebrow').first().textContent()).includes('Estación 2 de 2'), 'cabecera dice «Estación 2 de 2»');
// 2. riel: tocar «5 años» salta a la etapa
await p.click('#rail button[data-k="2"]'); await p.waitForTimeout(1800);
ok(await p.locator('#rail button[aria-current=step]').getAttribute('data-k') === '2', 'riel de edad: salto a la etapa 3');
ok((await p.locator('#ro-a').textContent()).includes('5'), 'lectura de edad muestra 5 años: ' + await p.locator('#ro-a').textContent());
// 2b. marcas tocables: botón real ≥ 48 px, nota anclada con toque, Esc la cierra, el scroll nativo sigue
await p.click('#rail button[data-k="1"]'); await p.waitForTimeout(1800);
const mb = p.locator('.marca:not([hidden])').first();
const bb = await mb.boundingBox();
ok(await mb.count() === 1 && bb.width >= 47.5 && bb.height >= 47.5, `marca tocable visible con objetivo ≥ 48 px (${Math.round(bb?.width)}×${Math.round(bb?.height)})`);
await mb.tap(); await p.waitForTimeout(250);
ok(await mb.getAttribute('aria-expanded') === 'true' && await p.locator('#nota').isVisible() && (await p.locator('#nota').textContent()).length > 3, 'tocar la marca abre su nota corta anclada');
const nb = await p.locator('#nota').boundingBox();
const rb = await p.locator('#rail').boundingBox();
ok(nb.x >= 0 && nb.x + nb.width <= 390 && nb.y + nb.height <= rb.y + 1, 'la nota cabe en pantalla y no tapa el riel');
await p.keyboard.press('Escape'); await p.waitForTimeout(150);
ok(!(await p.locator('#nota').isVisible()) && await mb.getAttribute('aria-expanded') === 'false', 'Esc cierra la nota');
await mb.focus(); await p.keyboard.press('Enter'); await p.waitForTimeout(150);
ok(await p.locator('#nota').isVisible(), 'la marca se abre con teclado (Enter)');
await p.keyboard.press('Escape'); await p.waitForTimeout(200);
ok(!(await p.locator('#nota').isVisible()) && await mb.getAttribute('aria-expanded') === 'false', 'Esc cierra la nota abierta con teclado (el foco vuelve a la marca sin reabrirla)');
await p.keyboard.press('Enter'); await p.waitForTimeout(150);
const y0 = await p.evaluate(() => scrollY); await p.mouse.wheel(0, 300); await p.waitForTimeout(500);
ok(await p.evaluate(y => scrollY !== y, y0), 'el scroll nativo no se rompe con una nota abierta');
await p.click('#rail button[data-k="2"]'); await p.waitForTimeout(1800);
ok(!(await p.locator('#nota').isVisible()), 'la nota se cierra sola al cambiar de etapa');
// 3. audio
await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(500);
await p.click('.slide.intro .js-play'); await p.waitForTimeout(1500);
const pl = await p.evaluate(() => ({ paused: document.getElementById('au').paused, t: document.getElementById('au').currentTime, hidden: document.getElementById('player').hidden }));
ok(!pl.paused && pl.t > 0 && !pl.hidden, `audio m4a suena (t=${pl.t.toFixed(1)}s) y aparece el mini-reproductor`);
// 4. navegación a otra ficha pausa el audio y recuerda posición
await p.evaluate(() => scrollTo(0, document.body.scrollHeight)); await p.waitForTimeout(500);
await p.click('.sig-links a[href$="catalogo/"]'); await p.waitForTimeout(900);
ok(new URL(p.url()).pathname === '/catalogo/' && await p.evaluate(() => document.getElementById('player').hidden), 'ir al catálogo: URL limpia y reproductor oculto');
ok(await p.evaluate(() => +localStorage.getItem('sc-pos-saman-es') > 0), 'posición del audio guardada');
// 5. atrás
await p.goBack(); await p.waitForTimeout(900);
ok(new URL(p.url()).pathname.startsWith('/e/saman'), 'botón atrás vuelve a la ficha');
// 6. idioma
await p.click('#lang button[data-l="de"]'); await p.waitForTimeout(1200);
ok(await p.evaluate(() => document.documentElement.lang) === 'de' && (await p.locator('.eyebrow').first().textContent()).includes('Station 2 von 2'), 'cambio a alemán sin recargar');
ok(await p.evaluate(() => document.getElementById('au').src.includes('saman-de.m4a')), 'el audio cambia al del idioma');
await p.click('#lang button[data-l="es"]'); await p.waitForTimeout(800);
// 7. ruta inexistente
await p.goto('http://localhost:4173/e/inexistente/'); await p.waitForTimeout(900);
ok((await p.locator('h1').first().textContent()).includes('no existe'), 'ruta desconocida: página 404 amable');
// 8. tema oscuro y modo sol
await p.goto('http://localhost:4173/mas/'); await p.waitForTimeout(800);
await p.click('.opc[data-v="oscuro"]'); await p.click('.opc[data-g="sol"][data-v="on"]');
ok(await p.evaluate(() => document.documentElement.dataset.tema === 'oscuro' && document.documentElement.dataset.sol === 'on'), 'tema oscuro + modo sol se aplican');
await p.click('.opc[data-v="claro"]'); await p.click('.opc[data-g="sol"][data-v="off"]');
// 9. sin internet: SW + guardar audios
await p.goto('http://localhost:4173/'); await p.waitForTimeout(2500);
const sw = await p.evaluate(async () => { const r = await navigator.serviceWorker.ready; return !!r.active; });
ok(sw, 'service worker activo');
await p.goto('http://localhost:4173/mas/'); await p.waitForTimeout(800);
await p.click('#dl'); await p.waitForTimeout(3000);
ok((await p.locator('#st').textContent()).includes('Listo'), 'guardar audios: ' + await p.locator('#st').textContent());
ok((await p.locator('#aud').textContent()).includes('2 de 2'), 'estado: ' + await p.locator('#aud').textContent());
offlineWin = true; await ctx.setOffline(true);
await p.goto('http://localhost:4173/e/ceiba/?est=1'); await p.waitForTimeout(1500);
ok((await p.locator('h1').first().textContent()) === 'Ceiba', 'SIN RED: la ficha del QR abre desde caché');
// según la versión de Chromium la emulación sin red cambia o no navigator.onLine; el indicador debe acertar en ambos casos
console.log('· navigator.onLine sin red en esta emulación: ' + await p.evaluate(() => navigator.onLine));
ok(await p.evaluate(() => document.getElementById('net').dataset.s) === 'sin', 'indicador «Sin señal» visible al recargar con la cáscara del service worker');
await p.click('.slide.intro .js-play'); await p.waitForTimeout(1500);
ok(await p.evaluate(() => { const a = document.getElementById('au'); return !a.paused && a.currentTime > 0; }), 'SIN RED: el audio suena desde caché');
await p.goto('http://localhost:4173/mapa/'); await p.waitForTimeout(900);
ok(await p.locator('.est').count() === 2, 'SIN RED: el mapa abre');
await p.goto('http://localhost:4173/e/saman/'); await p.waitForTimeout(1200);
const fotosOff = await p.evaluate(async () => { const l = [...document.querySelectorAll('.fotos img, .detalle img')]; l.forEach(i => { i.loading = 'eager'; i.closest('[hidden]'); }); await Promise.all(l.map(i => i.decode().catch(() => {}))); return [l.length, l.filter(i => i.naturalWidth > 0).length]; });
ok(fotosOff[0] > 0 && fotosOff[0] === fotosOff[1], `SIN RED: las fotos se ven (${fotosOff[1]} de ${fotosOff[0]})`);
ok(await p.evaluate(() => !!document.querySelector('.capa.activa svg')), 'SIN RED: la ilustración de la escena se ve');
await ctx.setOffline(false); 
await p.evaluate(() => document.dispatchEvent(new Event('visibilitychange'))); await p.waitForTimeout(800);
offlineWin = false;
ok(await p.evaluate(() => document.getElementById('net').dataset.s) === 'ok', 'al volver la red el indicador vuelve a «En línea»');
ok(!ilus404.length, 'contrato de ilustraciones: sin peticiones fallidas a /ilus/' + (ilus404.length ? ' → ' + ilus404.join(', ') : ''));
console.log(errs.length ? 'ERRORES: ' + errs.join(' | ') : 'sin errores de consola');
// 10. movimiento reducido
const c2 = await b.newContext({ viewport: { width: 390, height: 844 }, locale: 'es-CO', reducedMotion: 'reduce' });
await c2.addInitScript(() => localStorage.setItem('sc-franja', '1'));
const q = await c2.newPage(); await q.goto('http://localhost:4173/e/ceiba/'); await q.waitForTimeout(1200);
ok(await q.evaluate(() => document.querySelectorAll('.escena .capa.activa svg').length === 6), 'movimiento reducido: cada etapa muestra su ilustración quieta');
ok(await q.evaluate(() => document.body.classList.contains('reduce') && getComputedStyle(document.querySelector('.slide[data-i="3"]')).visibility === 'visible'), 'movimiento reducido: etapas apiladas, sin escena fija');
if (process.argv[2]) await q.screenshot({ path: process.argv[2] + '/m-reduce.png' });

/* ---------- revisión por tamaños e idiomas ---------- */
const datos = await (await fetch('http://localhost:4173/data/especies.json')).json();
const objetivos = () => [...document.querySelectorAll('a[href],button,summary,input')].filter(e => {
  const s = getComputedStyle(e), r = e.getBoundingClientRect();
  // se exceptúan los enlaces dentro de una frase (WCAG 2.5.8) y lo que no se ve
  return r.width > 1 && s.visibility !== 'hidden' && !e.closest('.skip, .sr') && !e.classList.contains('skip') && (r.width < 47.5 || r.height < 47.5);
}).map(e => `${e.className || e.tagName}«${e.textContent.trim().slice(0, 18)}» ${Math.round(e.getBoundingClientRect().width)}×${Math.round(e.getBoundingClientRect().height)}`);
for (const [w, h] of [[360, 640], [390, 844], [1180, 820], [1366, 800]]) for (const lang of ['es', 'en', 'de']) {
  const c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: w < 900 });
  await c.addInitScript(l => { localStorage.setItem('sc-franja', '1'); localStorage.setItem('sc-lang', l); }, lang);
  const pg = await c.newPage(), malos = [], chicos = new Set(), pe = [];
  pg.on('pageerror', e => pe.push(e.message));
  for (const sp of ['ceiba', 'saman']) {
    await pg.goto(`http://localhost:4173/e/${sp}/`); await pg.waitForTimeout(700);
    const n = await pg.evaluate(() => +document.querySelector('#story').style.getPropertyValue('--n'));
    const trad = lang === 'es' ? null : await (await fetch(`http://localhost:4173/data/${lang}.json`)).json();
    for (let i = 0; i < n; i++) {
      await pg.evaluate(([i, n]) => { const s = document.querySelector('#story'), pin = s.querySelector('.pin'); scrollTo(0, scrollY + s.getBoundingClientRect().top - (innerWidth < 900 ? 0 : document.querySelector('.top').offsetHeight) + (s.offsetHeight - pin.offsetHeight) * i / (n - 1) + (i ? 1 : -1)); }, [i, n]);
      await pg.waitForTimeout(i ? 120 : 250);
      const r = await pg.evaluate(() => {
        const pin = document.querySelector('.pin'), s = pin.querySelector('.slide.on'), foto = pin.classList.contains('en-foto'), intro = pin.classList.contains('en-intro');
        const copia = pin.querySelector('.copy'), vis = s && getComputedStyle(copia).visibility !== 'hidden';
        const pr = pin.getBoundingClientRect(), cortes = [];
        if (vis && s.scrollHeight > s.clientHeight + 2) cortes.push(`texto cortado ${s.scrollHeight}>${s.clientHeight}`);
        for (const el of pin.querySelectorAll('.cab, .rail, .copy, .detalle:not([hidden]) figcaption')) { const x = el.getBoundingClientRect(); if (x.height && getComputedStyle(el).visibility !== 'hidden' && (x.bottom > pr.bottom + 1 || x.right > innerWidth + 1)) cortes.push(el.className + ' fuera del panel'); }
        const esc = pin.querySelector('.escena').clientHeight;
        const nav = document.querySelector('.nav').getBoundingClientRect();
        const util = Math.max(...[...pin.querySelectorAll('.rail,.copy')].map(x => x.getBoundingClientRect()).filter(x => x.height).map(x => x.bottom));   // el fondo de la escena sí pasa por debajo
        if (innerWidth < 900 && getComputedStyle(document.querySelector('.nav')).visibility !== 'hidden' && util > nav.top + 1) cortes.push('la barra inferior tapa la escena');
        return { b: +pin.dataset.b, k: s ? +s.dataset.i : null, intro, foto, lectura: document.getElementById('ro-a').textContent, alto: document.getElementById('ro-h').textContent, esc, cortes, dx: document.documentElement.scrollWidth - innerWidth };
      });
      if (r.b !== i) malos.push(`${sp} paso ${i}: muestra el ${r.b}`);
      if (!r.intro && r.k != null) {   // edad y altura deben ser las de la etapa cuyo texto se ve
        const et = datos.especies.find(x => x.id === sp).etapas[r.k];
        const alt = et.altura.toLocaleString(lang === 'es' ? 'es-CO' : lang, { maximumFractionDigits: 1 });
        if (!r.alto.includes(alt) || (r.k > 0 && !r.lectura.startsWith(String(et.anios)))) malos.push(`${sp} paso ${i}: encabezado «${r.lectura} ${r.alto}» ≠ etapa ${r.k}`);
      }
      if (!r.foto && r.esc < 120) malos.push(`${sp} paso ${i}: escena de solo ${r.esc}px`);
      if (r.dx > 0) r.cortes.push('desborde horizontal');
      malos.push(...r.cortes.map(x => `${sp} paso ${i}: ${x}`));
      (await pg.evaluate(objetivos)).forEach(x => chicos.add(x));
    }
    const txt = await pg.evaluate(() => document.body.innerText);
    if (/PNUD|UNDP|ASMUPROPAZ/.test(txt)) malos.push(`${sp}: aparece un nombre institucional`);
  }
  for (const ruta of ['/', '/catalogo/', '/mapa/', '/mas/', '/creditos/']) {
    await pg.goto('http://localhost:4173' + ruta); await pg.waitForTimeout(500);
    const r = await pg.evaluate(() => ({ dx: document.documentElement.scrollWidth - innerWidth, inst: /PNUD|UNDP|ASMUPROPAZ/.test(document.body.innerText), h1: !!document.querySelector('h1') }));
    if (r.dx > 0 || r.inst || !r.h1) malos.push(`${ruta}: ${JSON.stringify(r)}`);
    (await pg.evaluate(objetivos)).forEach(x => chicos.add(x));
  }
  ok(!malos.length && !pe.length, `${w}×${h} ${lang}: sin cortes, desfases ni desbordes${malos.length || pe.length ? ' → ' + [...malos, ...pe].slice(0, 8).join(' | ') : ''}`);
  ok(!chicos.size, `${w}×${h} ${lang}: objetivos ≥ 48 px${chicos.size ? ' → ' + [...chicos].slice(0, 8).join(' | ') : ''}`);
  await c.close();
}
/* ---------- teléfono: escena a pantalla completa y crecimiento continuo ---------- */
const c5 = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true }); const r5 = await c5.newPage();
await r5.goto('http://localhost:4173/e/ceiba/'); await r5.waitForTimeout(900); await r5.click('#rail button[data-k="2"]'); await r5.waitForTimeout(1600);
const inm = await r5.evaluate(() => ({ alto: document.querySelector('.pin').offsetHeight === innerHeight, top: document.querySelector('.top').getBoundingClientRect().bottom <= 0, marcas: document.querySelectorAll('.marca:not([hidden])').length, escala: getComputedStyle(document.querySelector('.capa.activa')).transform }));
ok(inm.alto && inm.top && inm.marcas === 2 && /matrix\(1, 0, 0, 1, 0, 0\)/.test(inm.escala), 'teléfono: la escena llena la pantalla y en reposo queda en la etapa exacta ' + JSON.stringify(inm));
await c5.close();
/* ---------- teléfono bajo con el audio sonando: la escena sigue siendo útil ---------- */
const c4 = await b.newContext({ viewport: { width: 360, height: 640 }, hasTouch: true }); await c4.addInitScript(() => { localStorage.setItem('sc-franja', '1'); localStorage.setItem('sc-lang', 'de'); });
const r4 = await c4.newPage(); await r4.goto('http://localhost:4173/e/saman/'); await r4.waitForTimeout(900); await r4.click('.slide.intro .js-play'); await r4.waitForTimeout(500);
const bajas = [];
for (const k of [1, 2, 3, 4]) { await r4.click(`#rail button[data-k="${k}"]`).catch(async () => { await r4.evaluate(() => scrollBy(0, 400)); await r4.click(`#rail button[data-k="${k}"]`); }); await r4.waitForTimeout(1600);
  bajas.push(await r4.evaluate(() => { const s = document.querySelector('.slide.on'), pin = document.querySelector('.rail').getBoundingClientRect(), pl = document.getElementById('player').getBoundingClientRect(); return [document.querySelector('.escena').clientHeight, s.scrollHeight - s.clientHeight, pin.bottom - pl.top]; })); }
ok(bajas.every(([e, corte, tapa]) => e >= 140 && corte <= 2 && tapa <= 1), '360×640 con reproductor: escena ≥ 140 px, texto entero y nada tapado ' + JSON.stringify(bajas));
/* ---------- créditos de fotos ---------- */
const c3 = await b.newContext({ viewport: { width: 390, height: 844 } }); const r3 = await c3.newPage(); await r3.goto('http://localhost:4173/e/ceiba/'); await r3.waitForTimeout(900);
ok(await r3.evaluate(() => [...document.querySelectorAll('.fotos figure, .detalle')].every(f => f.querySelectorAll('.credito a').length >= 2)), 'cada foto muestra autor y licencia');
await r3.goto('http://localhost:4173/creditos/'); await r3.waitForTimeout(900);
ok(await r3.locator('.creditos-l li').count() === 12, 'página de créditos con las 12 fotos');
await b.close();
