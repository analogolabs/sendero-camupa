import { chromium } from 'playwright-core';
const EXE = process.env.CHROME_PATH;
const out = process.argv[2];
const b = await chromium.launch({ headless: true, executablePath: EXE });
const errs = [];
async function run(name, vp, path, steps, extra = {}) {
  const ctx = await b.newContext({ viewport: vp, deviceScaleFactor: 1.5, locale: 'es-CO', hasTouch: vp.width < 900, ...extra });
  await ctx.addInitScript(() => localStorage.setItem('sc-franja', '1'));
  const p = await ctx.newPage();
  p.on('console', m => { if (m.type() === 'error' && !/404/.test(m.text())) errs.push(name + ': ' + m.text()); });
  p.on('pageerror', e => errs.push(name + ' PAGEERROR: ' + e.message));
  await p.goto('http://localhost:4173' + path); await p.waitForTimeout(1200);
  await steps(p); await ctx.close();
}
const M = { width: 390, height: 844 }, D = { width: 1366, height: 800 }, T = { width: 1180, height: 820 };
const end = async p => { await p.evaluate(() => scrollTo(0, document.body.scrollHeight)); await p.waitForTimeout(700); };
await run('d-home', D, '/', async p => { await p.screenshot({ path: `${out}/d-home.png` }); });
await run('m-ficha-fin', M, '/e/saman/', async p => { await p.evaluate(() => scrollTo(0, 5200)); await p.waitForTimeout(800); await p.screenshot({ path: `${out}/m-fin1.png` }); await end(p); await p.screenshot({ path: `${out}/m-fin2.png` }); await p.evaluate(() => scrollTo(0, 4350)); await p.waitForTimeout(900); await p.screenshot({ path: `${out}/m-adulto.png` }); });
await run('d-ficha-fin', D, '/e/ceiba/', async p => { await p.evaluate(() => scrollTo(0, 3000)); await p.waitForTimeout(900); await p.screenshot({ path: `${out}/d-adulto.png` }); await end(p); await p.screenshot({ path: `${out}/d-fin.png` }); });
await run('t-land', T, '/e/ceiba/', async p => { await p.evaluate(() => scrollTo(0, 1300)); await p.waitForTimeout(900); await p.screenshot({ path: `${out}/t-ficha.png` }); });
await run('t-port', { width: 820, height: 1180 }, '/e/ceiba/', async p => { await p.screenshot({ path: `${out}/t-port.png` }); });
await run('m-mapa', M, '/mapa/', async p => { await p.click('.est'); await p.waitForTimeout(400); await p.screenshot({ path: `${out}/m-mapa.png` }); });
await run('m-mas', M, '/mas/', async p => { await p.screenshot({ path: `${out}/m-mas.png`, fullPage: true }); });
await run('d-cat', D, '/catalogo/', async p => { await p.screenshot({ path: `${out}/d-cat.png` }); });
console.log(errs.join('\n') || 'sin errores de consola');
await b.close();
