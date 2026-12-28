/* Escena de crecimiento: una ilustración por etapa (src/ilus/), regla en metros y persona de 1,70 m.
   Todo se dibuja en el DOM. En reposo la escena muestra siempre una etapa completa, así edad, altura, dibujo y texto no se desfasan. */
import { S } from './i18n.js';
import { url, LOC, clamp, reduceMotion } from './config.js';

const PERSONA = 1.7, PASOS = [.1, .2, .5, 1, 2, 5, 10, 20, 50];
const ESCALONES = [.3, .52, .68, .84, 1];   // cuánto del alto máximo ocupa cada etapa: crece a la vista mientras la regla se aleja
const RAICES = 40;   // en teléfono, lo que la escena se mete en la franja de tierra (igual que en main.css)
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
    const E = esp.etapas;
    el.innerHTML = `<div class="esc-capas">${E.map((_, k) => `<div class="capa ilus" data-k="${k}"></div>`).join('')}</div>
      <svg class="esc-regla" aria-hidden="true"></svg>
      <div class="esc-persona" aria-hidden="true">${FIGURA}<span></span></div>
      <figure class="lupa" aria-hidden="true" hidden><svg class="lupa-suelo"></svg><div class="ilus"></div><figcaption>${S.T.ampliado}</figcaption></figure>
      ${esBoceto(esp.id) ? `<p class="boceto">${S.T.boceto}</p>` : ''}`;
    this.capas = [...el.querySelectorAll('.capa')]; this.regla = el.querySelector('.esc-regla');
    this.persona = el.querySelector('.esc-persona'); this.lupa = el.querySelector('.lupa');
    this.cargas = this.capas.map((c, k) => poner(c, esp.id, k).then(() => el.classList.toggle('es-raster', !!el.querySelector('.capa.raster'))));
    this.ro = new ResizeObserver(() => { this.prevH = null; this.pintar(); }); this.ro.observe(el);
  }
  set(k) { if (k === this.k && this.listo) return; const cambia = k !== this.k; this.k = k; this.pintar(cambia); }
  /* alto en píxeles de cada etapa: siempre creciente y sin salirse a lo ancho */
  altos(availTop, ancho) {
    const E = this.e.etapas, A = datos(this.e.id).etapas, L = lienzo(), n = E.length;
    const razon = A.map((a, k) => (a.caja[2] - a.caja[0]) / (E[k].altura * a.ppm));
    const H = []; H[n - 1] = Math.min(availTop * .96, ancho / razon[n - 1]);
    for (let k = n - 2; k >= 0; k--) {
      // la persona nunca llena la escena; en «Hoy» es una referencia discreta y la vista ampliada manda
      const persona = availTop * (k ? .64 : .46) / PERSONA * E[k].altura;
      H[k] = Math.min(H[n - 1] * (ESCALONES[ESCALONES.length - n + k] ?? 1), H[k + 1] * .86, ancho / razon[k], persona);
    }
    return H;
  }
  /* Teléfono: la escena sigue al dedo. Entre dos etapas, árbol, regla y persona comparten la misma escala en todo momento;
     en reposo siempre queda una etapa exacta, la que dicen el encabezado y el texto. */
  fluir(ka, kb, t) { this.fl = [ka, kb, t]; this.k = t < .5 ? ka : kb; this.el.classList.add('fluida'); this.pintarFl(); }
  fijar() {
    if (!this.fl) return; this.fl = this.G = this.prevH = null; this.el.classList.remove('fluida');
    this.capas.forEach(c => { c.style.transform = c.style.opacity = c.style.visibility = ''; }); this.lupa.style.opacity = '';
  }
  geo(W, Hh) {
    if (this.G?.W === W && this.G.Hh === Hh) return this.G;
    const A = datos(this.e.id).etapas, E = this.e.etapas, L = lienzo(), suelo = Hh - RAICES, x0 = 50, x1 = W - 8, ancho = x1 - x0 - 6, Hs = this.altos(suelo - 8, ancho);
    const g = A.map((a, k) => {
      const H = Hs[k], s = H / (E[k].altura * a.ppm), izq = (L.eje - a.caja[0]) * s, der = (a.caja[2] - L.eje) * s, wp = Math.max(PERSONA * H / E[k].altura * 40 / 170, 3);
      const lupa = k === 0 && H < 96 && suelo > 98;
      const eje = lupa ? x0 + 16 + wp + izq + 4 : clamp(x0 + ancho / 2 + 8, x0 + izq + 2, Math.max(x0 + izq + 2, x1 - der - 2));
      Object.assign(this.capas[k].style, { width: L.ancho * s + 'px', height: L.alto * s + 'px', left: eje - L.eje * s + 'px', top: suelo - L.suelo * s + 'px', transformOrigin: `${L.eje * s}px ${L.suelo * s}px` });
      return { H, s, izq, der, eje, lupa };
    });
    return this.G = { W, Hh, suelo, x1, g };
  }
  pintarFl() {
    const el = this.el, W = el.clientWidth, Hh = el.clientHeight, A = datos(this.e.id)?.etapas;
    if (!A || W < 40 || Hh < 60) return;
    this.listo = true;
    const [ka, kb, t] = this.fl, E = this.e.etapas, { suelo, x1, g } = this.geo(W, Hh), a = g[ka], b = g[kb], mz = (p, q) => p + (q - p) * t;
    const H = mz(a.H, b.H), alt = E[ka].altura * (E[kb].altura / E[ka].altura) ** t, ppm = H / alt, eje = mz(a.eje, b.eje), quieta = t < .03 || t > .97;
    this.capas.forEach((c, j) => {
      const viva = j === ka || j === kb, o = !viva ? 0 : ka === kb ? 1 : j === ka ? clamp((.75 - t) / .3) : clamp((t - .25) / .3);
      c.style.visibility = o > 0 ? 'visible' : 'hidden'; c.style.opacity = o; c.classList.toggle('activa', j === this.k);
      if (viva) c.style.transform = `translate(${(eje - g[j].eje).toFixed(1)}px,0) scale(${(H / g[j].H).toFixed(4)})`;
    });
    const antes = t > .15 && kb > ka ? ka : ka - 1;
    const rotulo = this.dibujarRegla(W, suelo, ppm, antes >= 0 ? E[antes].altura : 0);
    const hp = PERSONA * ppm, wp = Math.max(hp * 40 / 170, 3), px = Math.max(56, eje - mz(a.izq, b.izq) - wp - 10);
    Object.assign(this.persona.style, { height: hp + 'px', width: wp + 'px', transform: `translate(${px}px,${suelo - hp}px)` });
    this.persona.lastElementChild.textContent = `${fmt(PERSONA)} m`; this.persona.classList.toggle('chica', hp < 34);
    const L = lienzo(), conLupa = g[ka].lupa && t < .4;
    this.lupa.hidden = !conLupa; this.lupa.style.opacity = clamp(1 - t * 2.5);
    let mapear = (x, y) => { const q = g[this.k]; return [q.eje + (x - L.eje) * q.s, suelo + (y - L.suelo) * q.s]; };
    if (conLupa) mapear = this.dibujarLupa(ka, Math.round(Math.max(72, Math.min(360, suelo - 22, x1 - (a.eje + a.der) - 6))), x1, suelo);
    this.opts.onMarks?.(this.k, quieta ? (A[this.k].marcas || []).map(([x, y], j) => { const [mx, my] = mapear(x, y); return { j, x: mx, y: my }; }) : [], { W, H: Hh, rotulo });
  }
  pintar(animar) {
    if (this.fl) return this.pintarFl();
    const el = this.el, W = el.clientWidth, Hh = el.clientHeight, A = datos(this.e.id)?.etapas;
    if (!A || W < 40 || Hh < 60) return;
    this.listo = true;
    const L = lienzo(), k = this.k, E = this.e.etapas, a = A[k];
    const suelo = Hh - Math.round(clamp(Hh * .09, 18, 44)), availTop = suelo - 8, x0 = 50, x1 = W - 8, ancho = x1 - x0 - 6;
    const H = this.altos(availTop, ancho)[k], s = H / (E[k].altura * a.ppm), ppm = H / E[k].altura;
    const [cx0, , cx1] = a.caja, izq = (L.eje - cx0) * s, der = (cx1 - L.eje) * s;
    // lupa: cuando la planta es de pocos píxeles; entonces persona y planta se arriman a la regla y le dejan el resto
    const hp = PERSONA * ppm, wp = Math.max(hp * 40 / 170, 3);
    const lupa = k === 0 && H < 96 && availTop > 90;
    const eje = lupa ? x0 + 10 + wp + 10 + izq
      : clamp(x0 + ancho / 2 + (W > 700 ? 20 : 8), x0 + izq + 2, Math.max(x0 + izq + 2, x1 - der - 2));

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

    const rotulo = this.dibujarRegla(W, suelo, ppm, k > 0 ? E[k - 1].altura : 0);

    // persona a la izquierda del árbol
    const px = Math.max(x0 + 6, eje - izq - wp - 10);
    Object.assign(this.persona.style, { height: hp + 'px', width: wp + 'px', transform: `translate(${px}px,${suelo - hp}px)` });
    this.persona.lastElementChild.textContent = `${fmt(PERSONA)} m`;
    this.persona.classList.toggle('chica', hp < 34);

    // la vista ampliada ocupa todo lo que queda a la derecha de la planta, sin pasar del suelo
    const D = lupa ? Math.round(Math.max(72, Math.min(360, suelo - 22, x1 - (eje + der) - 6))) : 0;
    this.lupa.hidden = !lupa;
    let mapear = (x, y) => [eje + (x - L.eje) * s, suelo + (y - L.suelo) * s];
    if (lupa) mapear = this.dibujarLupa(k, D, x1, suelo);
    this.opts.onMarks?.(k, (a.marcas || []).map(([x, y], j) => { const [px2, py] = mapear(x, y); return { j, x: px2, y: py }; }), { W, H: Hh, rotulo });
  }
  /* regla en metros y marca de la etapa anterior, a la misma escala: es lo que ha crecido */
  dibujarRegla(W, suelo, ppm, previa) {
    const paso = PASOS.find(p => p * ppm >= Math.max(36, suelo * .11)) || 100, techo = (suelo - 18) / ppm;   // deja sitio al rótulo más alto
    let r = `<path class="eje" d="M44.5 ${suelo}V4"/>`, rotulo = null;
    for (let m = paso; m <= techo + 1e-6; m = +(m + paso).toFixed(2)) { const y = Math.round(suelo - m * ppm) + .5; r += `<path d="M38 ${y}H44.5"/><text x="4" y="${y - 4}">${fmt(m)} m</text>`; }
    const y = Math.round(suelo - previa * ppm) + .5;
    if (previa && suelo - y >= 14) {
      const t = S.T.antes(fmt(previa)), w = t.length * 8 + 4;
      r += `<path class="antes" d="M44 ${y}H${W - 6}"/><text class="antes" x="${W - 8}" y="${y - 5}" text-anchor="end">${t}</text>`;
      rotulo = { x: W - 8 - w, y: y - 19, w, h: 18 };
    }
    r += `<path class="suelo" d="M0 ${suelo + .5}H${W}"/>`;
    this.regla.setAttribute('viewBox', `0 0 ${W} ${this.el.clientHeight}`); this.regla.innerHTML = r;
    return rotulo;
  }
  dibujarLupa(k, D, x1, suelo) {
    const a = datos(this.e.id).etapas[k], L = lienzo(), [bx0, by0, bx1, by1] = a.caja, lado = Math.max(bx1 - bx0, by1 - by0) * 1.12;
    const vx = (bx0 + bx1) / 2 - lado / 2, vy = (by0 + by1) / 2 - lado / 2, lx = x1 - D, ly = Math.max(2, Math.round((suelo - 18 - D) / 2));
    Object.assign(this.lupa.style, { width: D + 'px', height: D + 'px', transform: `translate(${lx}px,${ly}px)` });
    const sl = this.lupa.querySelector('.lupa-suelo'), gy = (L.suelo - vy) / lado * D;
    sl.setAttribute('viewBox', `0 0 ${D} ${D}`); sl.innerHTML = `<path d="M0 ${gy}H${D}"/>`;
    const cont = this.lupa.querySelector('.ilus'), vista = `${vx} ${vy} ${lado} ${lado}`;
    if (cont.dataset.v !== vista) { cont.dataset.v = vista; poner(cont, this.e.id, k, vista); }
    return (x, y) => [lx + (x - vx) / lado * D, ly + (y - vy) / lado * D];
  }
  destroy() { this.ro.disconnect(); }
}
