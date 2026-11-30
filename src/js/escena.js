/* Escena de crecimiento: una ilustración por etapa (src/ilus/), regla en metros y persona de 1,70 m.
   Todo se dibuja en el DOM. La escena solo cambia por etapas completas, así edad, altura, dibujo y texto no se desfasan. */
import { S } from './i18n.js';
import { url, LOC, clamp, reduceMotion } from './config.js';

const PERSONA = 1.7, PASOS = [.1, .2, .5, 1, 2, 5, 10, 20, 50];
const ESCALONES = [.3, .52, .68, .84, 1];   // cuánto del alto máximo ocupa cada etapa: crece a la vista mientras la regla se aleja
const arte = new Map();
export const fmt = v => v.toLocaleString(LOC[S.lang], { maximumFractionDigits: 1 });
const datos = id => S.ILUS?.especies?.[id];
export const esBoceto = id => datos(id)?.estado !== 'final';
const lienzo = () => S.ILUS.lienzo;

function pedir(archivo) {
  if (!arte.has(archivo)) {
    const p = /\.svg$/.test(archivo)
      ? fetch(url(`ilus/${archivo}`)).then(r => { if (!r.ok) throw new Error(r.status); return r.text(); })
      // una imagen final se envuelve en un SVG con el mismo lienzo: así el recorte y las marcas valen igual que en los bocetos
      : Promise.resolve(`<svg viewBox="0 0 3840 4800"><image href="${url(`ilus/${archivo}`)}" width="3840" height="4800"/></svg>`);
    arte.set(archivo, p.catch(() => { arte.delete(archivo); return ''; }));
  }
  return arte.get(archivo);
}
/* pone la ilustración de una etapa dentro de un contenedor; «recorte» la ajusta a lo dibujado (miniaturas) */
export async function poner(el, id, k, vista) {
  const et = datos(id)?.etapas?.[k]; if (!et) return;
  const html = await pedir(et.archivo);
  el.innerHTML = html;
  const svg = el.querySelector('svg');
  el.classList.toggle('raster', !!el.querySelector('image'));
  if (svg) { svg.setAttribute('aria-hidden', 'true'); svg.setAttribute('focusable', 'false'); if (vista) { svg.setAttribute('viewBox', vista); svg.setAttribute('preserveAspectRatio', 'xMidYMax meet'); } }
}
export function pintarFiguras(root) {
  root.querySelectorAll('[data-fig]').forEach(el => {
    const [id, k] = el.dataset.fig.split(':'), et = datos(id)?.etapas?.[+k]; if (!et) return;
    const [x0, y0, x1, y1] = et.caja;
    poner(el, id, +k, `${x0} ${y0} ${x1 - x0} ${y1 - y0}`);
  });
}

/* figura humana de línea fina (1,70 m): referencia, no protagonista */
const FIGURA = '<svg viewBox="0 0 40 170" preserveAspectRatio="xMidYMax meet" aria-hidden="true"><circle cx="20" cy="14" r="11"/><path d="M13 30h14c5 1 7 5 8 10l4 44-6 1-5-36v40l1 78h-7l-1-66h-2l-1 66h-7l1-78V49l-5 36-6-1 4-44c1-5 3-9 8-10z"/></svg>';

export class Escena {
  constructor(el, esp, opts = {}) {
    this.el = el; this.e = esp; this.k = 0; this.prevH = null; this.opts = opts;
    const E = esp.etapas, n = E.length;
    el.innerHTML = `<div class="esc-fantasma ilus" aria-hidden="true"><div></div><span>${S.T.asiSera}</span></div>
      <div class="esc-capas">${E.map((_, k) => `<div class="capa ilus" data-k="${k}"></div>`).join('')}</div>
      <svg class="esc-regla" aria-hidden="true"></svg>
      <div class="esc-persona" aria-hidden="true">${FIGURA}<span></span></div>
      <figure class="lupa" aria-hidden="true" hidden><svg class="lupa-suelo"></svg><div class="ilus"></div><figcaption>${S.T.ampliado}</figcaption></figure>
      ${esBoceto(esp.id) ? `<p class="boceto">${S.T.boceto}</p>` : ''}`;
    this.capas = [...el.querySelectorAll('.capa')]; this.regla = el.querySelector('.esc-regla');
    this.persona = el.querySelector('.esc-persona'); this.lupa = el.querySelector('.lupa'); this.fantasma = el.querySelector('.esc-fantasma');
    this.cargas = this.capas.map((c, k) => poner(c, esp.id, k).then(() => el.classList.toggle('es-raster', !!el.querySelector('.capa.raster'))));
    const ad = datos(esp.id)?.etapas?.[n - 1];
    if (ad) { const [x0, y0, x1] = ad.caja; poner(this.fantasma.firstElementChild, esp.id, n - 1, `${x0} ${y0} ${x1 - x0} ${lienzo().suelo - y0}`); }
    this.ro = new ResizeObserver(() => { this.prevH = null; this.pintar(); }); this.ro.observe(el);
  }
  set(k) { if (k === this.k && this.listo) return; const cambia = k !== this.k; this.k = k; this.pintar(cambia); }
  /* alto en píxeles de cada etapa: siempre creciente y sin salirse a lo ancho */
  altos(availTop, ancho) {
    const E = this.e.etapas, A = datos(this.e.id).etapas, L = lienzo(), n = E.length;
    const razon = A.map((a, k) => (a.caja[2] - a.caja[0]) / (E[k].altura * a.ppm));
    const H = []; H[n - 1] = Math.min(availTop * .96, ancho / razon[n - 1]);
    for (let k = n - 2; k >= 0; k--) {
      const persona = availTop * .64 / PERSONA * E[k].altura;   // la persona nunca llena la escena
      H[k] = Math.min(H[n - 1] * (ESCALONES[ESCALONES.length - n + k] ?? 1), H[k + 1] * .86, ancho / razon[k], persona);
    }
    return H;
  }
  pintar(animar) {
    const el = this.el, W = el.clientWidth, Hh = el.clientHeight, A = datos(this.e.id)?.etapas;
    if (!A || W < 40 || Hh < 60) return;
    this.listo = true;
    const L = lienzo(), k = this.k, E = this.e.etapas, a = A[k];
    const suelo = Hh - Math.round(clamp(Hh * .09, 18, 44)), availTop = suelo - 8, x0 = 50, x1 = W - 8, ancho = x1 - x0 - 6;
    const H = this.altos(availTop, ancho)[k], s = H / (E[k].altura * a.ppm), ppm = H / E[k].altura;
    const [cx0, , cx1] = a.caja, izq = (L.eje - cx0) * s, der = (cx1 - L.eje) * s;
    const eje = clamp(x0 + ancho / 2 + (W > 700 ? 20 : 8), x0 + izq + 2, Math.max(x0 + izq + 2, x1 - der - 2));

    this.capas.forEach((c, j) => {
      const aj = A[j], sj = H / (E[j].altura * aj.ppm);
      const antes = c.classList.contains('activa');
      c.classList.toggle('activa', j === k);
      Object.assign(c.style, { width: L.ancho * sj + 'px', height: L.alto * sj + 'px', left: eje - L.eje * sj + 'px', top: suelo - L.suelo * sj + 'px', transformOrigin: `${L.eje * sj}px ${L.suelo * sj}px` });
      // la etapa nueva entra con el tamaño anterior y crece hasta el suyo; la anterior se desvanece creciendo con ella
      if (animar && this.prevH && (j === k || antes) && !reduceMotion() && c.animate) {
        const r = clamp(this.prevH / H, .35, 2.4);
        c.animate([{ transform: `scale(${r})`, opacity: j === k ? 0 : 1 }, { transform: 'none', opacity: j === k ? 1 : 0 }], { duration: 640, easing: 'cubic-bezier(.22,.8,.24,1)' });
      }
    });
    this.prevH = H;

    // regla en metros
    const paso = PASOS.find(p => p * ppm >= Math.max(36, suelo * .11)) || 100, techo = (suelo - 18) / ppm;   // deja sitio al rótulo más alto
    let r = `<path class="eje" d="M44.5 ${suelo}V4"/>`;
    for (let m = paso; m <= techo + 1e-6; m = +(m + paso).toFixed(2)) { const y = Math.round(suelo - m * ppm) + .5; r += `<path d="M38 ${y}H44.5"/><text x="4" y="${y - 4}">${fmt(m)} m</text>`; }
    let rotulo = null;
    if (k > 0) {   // marca de la etapa anterior, a la misma escala: es lo que ha crecido
      const y = Math.round(suelo - E[k - 1].altura * ppm) + .5;
      if (suelo - y >= 14) {
        const t = S.T.antes(fmt(E[k - 1].altura)), w = t.length * 8 + 4;
        r += `<path class="antes" d="M44 ${y}H${W - 6}"/><text class="antes" x="${W - 8}" y="${y - 5}" text-anchor="end">${t}</text>`;
        rotulo = { x: W - 8 - w, y: y - 19, w, h: 18 };
      }
    }
    r += `<path class="suelo" d="M0 ${suelo + .5}H${W}"/>`;
    this.regla.setAttribute('viewBox', `0 0 ${W} ${Hh}`); this.regla.innerHTML = r;

    // persona a la izquierda del árbol
    const hp = PERSONA * ppm, wp = Math.max(hp * 40 / 170, 3), px = Math.max(x0 + 6, eje - izq - wp - 12);
    Object.assign(this.persona.style, { height: hp + 'px', width: wp + 'px', transform: `translate(${px}px,${suelo - hp}px)` });
    this.persona.lastElementChild.textContent = `${fmt(PERSONA)} m`;
    this.persona.classList.toggle('chica', hp < 34);

    // lupa: cuando la planta es de pocos píxeles
    const lupa = k === 0 && H < 96 && availTop > 90, D = lupa ? Math.round(Math.min(168, availTop * .76, ancho * .46)) : 0;
    this.lupa.hidden = !lupa;
    let mapear = (x, y) => [eje + (x - L.eje) * s, suelo + (y - L.suelo) * s];
    if (lupa) {
      const [bx0, by0, bx1, by1] = a.caja, lado = Math.max(bx1 - bx0, by1 - by0) * 1.12;
      const vx = (bx0 + bx1) / 2 - lado / 2, vy = (by0 + by1) / 2 - lado / 2, lx = x1 - D, ly = Math.max(4, availTop * .04);
      Object.assign(this.lupa.style, { width: D + 'px', height: D + 'px', transform: `translate(${lx}px,${ly}px)` });
      const sl = this.lupa.querySelector('.lupa-suelo'), gy = (L.suelo - vy) / lado * D;
      sl.setAttribute('viewBox', `0 0 ${D} ${D}`); sl.innerHTML = `<path d="M0 ${gy}H${D}"/>`;
      const cont = this.lupa.querySelector('.ilus'), vista = `${vx} ${vy} ${lado} ${lado}`;
      if (cont.dataset.v !== vista) { cont.dataset.v = vista; poner(cont, this.e.id, k, vista); }
      mapear = (x, y) => [lx + (x - vx) / lado * D, ly + (y - vy) / lado * D];
    }
    // silueta de la adulta en «Hoy», sin escala; se corre a la izquierda si la lupa ocupa la derecha
    this.fantasma.classList.toggle('ver', k === 0 && !this.opts.sinFantasma && availTop > 110);
    const AH = A[A.length - 1], alto = this.altos(availTop, ancho)[A.length - 1], sa = alto / (L.suelo - AH.caja[1]), libre = ancho - D;
    const wa = Math.min((AH.caja[2] - AH.caja[0]) * sa, libre), centro = x0 + libre / 2;
    Object.assign(this.fantasma.style, { height: alto + 'px', width: wa + 'px', left: centro - wa / 2 + 'px', top: suelo - alto + 'px' });
    // el rótulo de la silueta va arriba a la izquierda de la escena, lejos de la persona
    Object.assign(this.fantasma.lastElementChild.style, { width: Math.min(libre, 220) + 'px', left: x0 + 2 - (centro - wa / 2) + 'px', top: 2 - (suelo - alto) + 'px' });
    this.opts.onMarks?.(k, (a.marcas || []).map(([x, y], j) => { const [px2, py] = mapear(x, y); return { j, x: px2, y: py }; }), { W, H: Hh, rotulo });
  }
  destroy() { this.ro.disconnect(); }
}
