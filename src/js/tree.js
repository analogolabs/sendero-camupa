/* Lámina botánica: un esqueleto de árbol (proporciones de adulto) que se despliega con el scroll,
   dibujado como tinta y acuarela, con etiquetas que señalan detalles de cada etapa. */
const Tree = (() => {
  const rng = s => () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const smooth = t => t * t * (3 - 2 * t);
  const MAXD = 7;
  const PAL = {
    light: { ink: '#3a2e22', wash: '#d3c3a3', label: '#5A3E2B', halo: 'rgba(243,235,218,.92)', human: 'rgba(58,46,34,', soil: 'rgba(139,111,74,.12)', soilLine: 'rgba(58,46,34,.10)', root: '#8b6f4a', rule: 'rgba(58,46,34,.45)', ground: 'rgba(143,166,106,' },
    dark:  { ink: '#e4d8bd', wash: '#6e5d47', label: '#CDB89A', halo: 'rgba(22,19,14,.92)', human: 'rgba(228,216,189,', soil: 'rgba(205,184,154,.07)', soilLine: 'rgba(228,216,189,.08)', root: '#b49b72', rule: 'rgba(228,216,189,.45)', ground: 'rgba(157,184,138,' }
  };
  let INK, WASH, LABEL, HALO, HUM, SOIL, SOILL, ROOT, RULE, GROUND;
  function setPalette(dark) {
    const p = dark ? PAL.dark : PAL.light;
    INK = p.ink; WASH = p.wash; LABEL = p.label; HALO = p.halo; HUM = p.human; SOIL = p.soil; SOILL = p.soilLine; ROOT = p.root; RULE = p.rule; GROUND = p.ground;
  }
  setPalette(false);

  function build(P, seed) {
    const r = rng(seed), segs = [];
    let minX = 0, maxX = 0, maxY = 0;
    const rec = (x, y, ang, len, w, d) => {
      const x1 = x + Math.sin(ang) * len, y1 = y + Math.cos(ang) * len;
      const nl = d >= MAXD - 1 ? 3 : d >= MAXD - 2 ? 2 : 1, leaf = [];
      for (let i = 0; i < nl; i++) leaf.push({ rot: (r() - .5) * 1.7, s: .6 + r() * .6, c: Math.floor(r() * 3), f: r(), o: (r() - .5) });
      segs.push({ x0: x, y0: y, x1, y1, w, d, ang, bow: (r() - .5) * .22, leaf });
      minX = Math.min(minX, x1); maxX = Math.max(maxX, x1); maxY = Math.max(maxY, y1);
      if (d >= MAXD) return;
      const kids = [];
      if (d === 0) {
        for (let k = 0; k < P.n1; k++) {
          const t = P.n1 === 1 ? 0 : (k / (P.n1 - 1) - .5) * 2;
          kids.push({ a: ang + t * P.ang1 * Math.PI / 180 + (r() - .5) * .2, l: P.len1 * (1 - Math.abs(t) * .12) * (.9 + r() * .2) });
        }
      } else {
        const sp = P.spread * Math.PI / 180;
        kids.push({ a: ang - sp * (.7 + r() * .6), l: len * P.ratio * (.88 + r() * .24) },
                  { a: ang + sp * (.7 + r() * .6), l: len * P.ratio * (.88 + r() * .24) });
        if (r() < P.mid) kids.push({ a: ang + (r() - .5) * .3, l: len * P.ratio * .9 });
      }
      for (const k of kids) {
        let a = k.a;
        if (P.droop > 0 && d > 0) a += (Math.sign(a || 1) * Math.PI / 2 - a) * P.droop * Math.min(1, d / 3);
        rec(x1, y1, clamp(a, -1.75, 1.75), k.l, w * (d === 0 ? .6 : .64), d + 1);
      }
    };
    rec(0, 0, 0, P.trunkFrac, P.w0, 0);
    const k = 1 / maxY;
    for (const s of segs) { s.x0 *= k; s.y0 *= k; s.x1 *= k; s.y1 *= k; s.w *= k; }
    segs.sort((a, b) => a.d - b.d);
    // raíces: esqueleto bajo el suelo (y positiva hacia abajo)
    const rr = rng(seed + 99), roots = []; let rmax = 0, rhalf = 0;
    const rrec = (x, y, ang, len, d) => {
      const x1 = x + Math.sin(ang) * len, y1 = y + Math.cos(ang) * len;
      roots.push({ x0: x, y0: y, x1, y1, d }); rmax = Math.max(rmax, y1); rhalf = Math.max(rhalf, Math.abs(x1));
      if (d >= 3) return;
      for (const s of [-1, 1]) rrec(x1, y1, ang + s * (.45 + rr() * .5), len * (.6 + rr() * .15), d + 1);
    };
    [[-1.15, .55], [-.55, .8], [0, 1], [.55, .8], [1.15, .55]].forEach(([a, l]) => rrec(0, 0, a + (rr() - .5) * .2, l, 0));
    for (const s of roots) { s.x0 /= rmax; s.y0 /= rmax; s.x1 /= rmax; s.y1 /= rmax; }
    return { segs, width: (maxX - minX) * k, roots, rootHalf: rhalf / rmax };
  }

  /* folíolos: abanico (ceiba) o hojas dobles con pares de foliolos (samán) */
  function leaflet(ctx, cx, cy, ang, len, wid) {
    const dx = Math.sin(ang), dy = -Math.cos(ang), px = -dy, py = dx;
    const mx = cx + dx * len * .5, my = cy + dy * len * .5;
    ctx.moveTo(cx, cy);
    ctx.quadraticCurveTo(mx + px * wid, my + py * wid, cx + dx * len, cy + dy * len);
    ctx.quadraticCurveTo(mx - px * wid, my - py * wid, cx, cy);
  }
  function cluster(ctx, kind, x, y, r, rot) {
    if (kind === 'palmada') {
      for (let i = 0; i < 5; i++) leaflet(ctx, x, y, rot + (i - 2) * .52, r * (i === 2 ? 2 : 1.65), r * .34);
    } else {
      for (let i = 0; i < 4; i++) {
        const t = (i + .6) / 4.2, bx = x + Math.sin(rot) * r * 2.2 * t, by = y - Math.cos(rot) * r * 2.2 * t, l = r * .85 * (1 - t * .35);
        leaflet(ctx, bx, by, rot + 1.15, l, l * .3); leaflet(ctx, bx, by, rot - 1.15, l, l * .3);
      }
    }
  }

  /* Dibuja el árbol; devuelve los puntos de anclaje para las etiquetas */
  function drawTree(ctx, tree, P, st) {
    const { h, q, ppm, bx, gy } = st, M = h * ppm;
    const qd = 1 + q * (MAXD + .3), a = d => clamp(qd - d);
    const X = x => bx + x * M, Y = y => gy - y * M;
    const anc = { base: [bx, gy - M * .03], top: [bx, gy], izq: null, der: null, flor: null, trunk: [bx, gy] };
    let topY = -1;
    // aletas de la base (raíces tablares)
    const fl = clamp((q - .3) * 1.8), baseW = P.w0 * M;
    if (fl > 0 && M * (.05 + P.base) * fl > 3) {
      const up = M * (.05 + P.base) * fl, spread = baseW * (1.2 + P.base * 60 * fl);
      ctx.fillStyle = WASH; ctx.strokeStyle = INK; ctx.lineWidth = 1;
      for (const s of [-1, 1]) {
        ctx.beginPath(); ctx.moveTo(bx + s * baseW * .5, gy - up); ctx.quadraticCurveTo(bx + s * baseW * .55, gy - up * .25, bx + s * spread, gy);
        ctx.lineTo(bx, gy); ctx.closePath(); ctx.fill(); ctx.stroke();
      }
    }
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (const s of tree.segs) {
      const g = a(s.d); if (g <= 0) continue;
      const x1 = lerp(s.x0, s.x1, g), y1 = lerp(s.y0, s.y1, g);
      const sx0 = X(s.x0), sy0 = Y(s.y0), sx1 = X(x1), sy1 = Y(y1);
      if (y1 > topY && g > .55) { topY = y1; anc.top = [sx1, sy1]; }
      if (s.d === 1 && g > .3) { if (!anc.izq || sx1 < anc.izq[0]) anc.izq = [sx1, sy1]; if (!anc.der || sx1 > anc.der[0]) anc.der = [sx1, sy1]; }
      const wpx = Math.max(s.w * M * (.55 + .45 * g), .6);
      if (s.d === 0) { // tronco: polígono ahusado con contorno
        const w0 = Math.max(s.w * M * (.55 + .45 * g), 2.6), w1 = Math.max(w0 * .66, 1.8);
        ctx.fillStyle = WASH; ctx.strokeStyle = INK; ctx.lineWidth = 1.1;
        ctx.beginPath(); ctx.moveTo(sx0 - w0, sy0); ctx.quadraticCurveTo(sx0 - w0 * .8, (sy0 + sy1) / 2, sx1 - w1, sy1);
        ctx.lineTo(sx1 + w1, sy1); ctx.quadraticCurveTo(sx0 + w0 * .8, (sy0 + sy1) / 2, sx0 + w0, sy0); ctx.closePath(); ctx.fill(); ctx.stroke();
        anc.trunk = [sx1, sy1]; anc.trunkBase = [sx0, sy0];
        continue;
      }
      const cxm = (sx0 + sx1) / 2 + (sy1 - sy0) * s.bow, cym = (sy0 + sy1) / 2 - (sx1 - sx0) * s.bow;
      ctx.beginPath(); ctx.moveTo(sx0, sy0); ctx.quadraticCurveTo(cxm, cym, sx1, sy1);
      if (wpx > 2.6) { ctx.strokeStyle = INK; ctx.lineWidth = wpx + 1.5; ctx.stroke(); ctx.strokeStyle = WASH; ctx.lineWidth = wpx; ctx.stroke(); }
      else { ctx.strokeStyle = INK; ctx.lineWidth = Math.max(wpx, .9); ctx.globalAlpha = .9; ctx.stroke(); ctx.globalAlpha = 1; }
    }
    // hojas en acuarela: una pasada por color
    const buckets = [[], [], []], flowers = [], showF = P.flor && q > .9;
    for (const s of tree.segs) {
      const g = a(s.d); if (g <= 0) continue;
      const nxt = s.d >= MAXD ? 0 : a(s.d + 1);
      let lf = g * (1 - nxt); if (s.d >= MAXD - 2) lf = Math.max(lf, g * .92);
      if (lf < .04) continue;
      const ex = X(lerp(s.x0, s.x1, g)), ey = Y(lerp(s.y0, s.y1, g)), base = Math.max(P.leafR * M * 1.15, 9);
      for (const l of s.leaf) {
        const rr = Math.max(base * l.s * (.4 + .6 * lf), 3), rot = s.ang + l.rot + (P.hoja === 'pinnada' ? Math.sign(s.ang || 1) * .5 : 0);
        buckets[l.c].push([ex + l.o * rr, ey + l.o * rr * .5, rr, rot]);
        if (showF && l.f < .05) { flowers.push([ex + l.o * rr, ey - rr * .4, rr]); if (!anc.flor) anc.flor = [ex + l.o * rr, ey - rr * .4]; }
      }
    }
    for (let c = 0; c < 3; c++) {
      if (!buckets[c].length) continue;
      ctx.beginPath(); for (const [x, y, r, rot] of buckets[c]) if (Number.isFinite(x + y + r + rot)) cluster(ctx, P.hoja, x, y, r, rot);
      ctx.globalAlpha = .62; ctx.fillStyle = P.hojas[c]; ctx.fill();
      ctx.globalAlpha = .5; ctx.strokeStyle = '#4a5a3a'; ctx.lineWidth = .7; ctx.stroke();
    }
    ctx.globalAlpha = clamp((q - .9) * 10) * .85; ctx.fillStyle = P.flor;
    for (const [x, y, r] of flowers) { ctx.beginPath(); ctx.arc(x, y, Math.max(r * .32, 2), 0, 6.2832); ctx.fill(); }
    ctx.globalAlpha = 1;
    return anc;
  }

  const STEPS = [.1, .25, .5, 1, 2, 5, 10, 20];
  let LOC = 'es-CO';
  const fmt = v => v.toLocaleString(LOC, { maximumFractionDigits: 1 });
  let TOP = 66; // franja superior reservada para el botón de audio y la edad
  const FONT = '650 10px "Atkinson Hyperlegible Next", system-ui, sans-serif';

  function human(ctx, x, gy, ppm, al = 1) {
    const hpx = 1.7 * ppm; if (hpx < 8 || al < .02) return;
    ctx.fillStyle = `${HUM}${.55 * al})`;
    const rect = (px, py, w, hh, rad) => { ctx.beginPath(); ctx.roundRect ? ctx.roundRect(px, py, w, hh, rad) : ctx.rect(px, py, w, hh); ctx.fill(); };
    rect(x - .08 * ppm, gy - .9 * ppm, .07 * ppm, .9 * ppm, 2); rect(x + .01 * ppm, gy - .9 * ppm, .07 * ppm, .9 * ppm, 2);
    rect(x - .2 * ppm, gy - 1.5 * ppm, .4 * ppm, .66 * ppm, .12 * ppm);
    ctx.beginPath(); ctx.arc(x, gy - 1.62 * ppm, .1 * ppm, 0, 6.2832); ctx.fill();
  }

  /* etiqueta: círculo sobre el detalle, línea con codo y texto en mayúsculas */
  function mark(ctx, zone, p, text, lado, alpha, gy, topY) {
    if (alpha < .02 || !p) return;
    const [zl, zr] = zone, maxW = Math.min((zr - zl) * .42, 120), ex = lado === 'izq' ? zl : zr - maxW;
    const ty = clamp(topY != null ? Math.min(p[1] - 34, topY - 20) : p[1] - 34, TOP + 8, gy - 30);
    ctx.save(); ctx.globalAlpha = alpha; ctx.strokeStyle = INK; ctx.fillStyle = LABEL; ctx.lineWidth = 1;
    const sc = .6 + .4 * alpha;
    ctx.beginPath(); ctx.arc(p[0], p[1], 11 * sc, 0, 6.2832); ctx.stroke();
    const dir = lado === 'izq' ? -1 : 1, ex2 = p[0] + dir * 11 * sc * .7, ey2 = p[1] - 11 * sc * .7;
    const endX = lado === 'izq' ? ex + maxW + 6 : ex - 6, elbowX = ex2 + dir * Math.abs(ty - ey2) * .8;
    const lx = dir > 0 ? Math.min(elbowX, endX) : Math.max(elbowX, endX);
    ctx.beginPath(); ctx.moveTo(ex2, ey2); ctx.lineTo(lx, ty); ctx.lineTo(endX, ty); ctx.stroke();
    ctx.font = FONT; if ('letterSpacing' in ctx) ctx.letterSpacing = '1.1px'; ctx.textBaseline = 'top'; ctx.textAlign = lado === 'izq' ? 'right' : 'left';
    const words = text.toUpperCase().split(' '), lines = []; let cur = '';
    for (const w of words) { const tt = cur ? cur + ' ' + w : w; if (ctx.measureText(tt).width > maxW && cur) { lines.push(cur); cur = w; } else cur = tt; }
    lines.push(cur);
    ctx.lineJoin = 'round'; ctx.strokeStyle = HALO; ctx.lineWidth = 4;
    lines.forEach((ln, i) => { const xx = lado === 'izq' ? ex + maxW : ex; ctx.strokeText(ln, xx, ty + 5 + i * 13); ctx.fillText(ln, xx, ty + 5 + i * 13); });
    ctx.restore();
  }
  function point(anc, key) {
    if (key.startsWith('tronco')) { const tt = parseFloat(key.split(':')[1] || .5); return anc.trunkBase ? [anc.trunkBase[0], lerp(anc.trunkBase[1], anc.trunk[1], tt)] : anc.base; }
    return { base: anc.base, copa: anc.top, 'rama:izq': anc.izq || anc.top, 'rama:der': anc.der || anc.top, flor: anc.flor || anc.top }[key] || anc.top;
  }

  /* suelo en corte: franja de tierra con raíces que crecen con el árbol */
  function soilLayer(ctx, W, H, tree, st) {
    const { gy, bx, q, h, ppm } = st, soil = H - gy;
    ctx.fillStyle = SOIL; ctx.fillRect(0, gy, W, soil);
    ctx.save(); ctx.beginPath(); ctx.rect(0, gy, W, soil); ctx.clip();
    ctx.strokeStyle = SOILL; ctx.lineWidth = 1; ctx.beginPath();
    for (let x = -soil; x < W; x += 14) { ctx.moveTo(x, H); ctx.lineTo(x + soil, gy); }
    ctx.stroke();
    const depth = Math.min(soil * (st.desk ? .62 : .5), 26 + h * ppm * .3), g = clamp(.2 + q * 1.1), qd = 1 + q * 3.2;
    ctx.lineCap = 'round'; ctx.strokeStyle = ROOT;
    for (const s of tree.roots) {
      const a = clamp(qd - s.d); if (a <= 0) continue;
      const x1 = lerp(s.x0, s.x1, a), y1 = lerp(s.y0, s.y1, a), sc = depth * g, wid = st.desk ? 1.4 : 1;
      ctx.globalAlpha = st.desk ? .62 : .4; ctx.lineWidth = Math.max((3.6 - s.d) * wid * (.5 + .5 * g), .9);
      ctx.beginPath(); ctx.moveTo(bx + s.x0 * sc * 1.15, gy + 3 + s.y0 * sc); ctx.lineTo(bx + x1 * sc * 1.15, gy + 3 + y1 * sc); ctx.stroke();
    }
    ctx.restore(); ctx.globalAlpha = 1;
  }

  function scene(ctx, W, H, tree, P, st, marks) {
    const gy = st.gy;
    // lavado suave en el horizonte
    const wash = ctx.createLinearGradient(0, gy - 90, 0, gy);
    wash.addColorStop(0, GROUND + '0)'); wash.addColorStop(1, GROUND + '.16)');
    ctx.fillStyle = wash; ctx.fillRect(0, gy - 90, W, 90);
    soilLayer(ctx, W, H, tree, st);
    ctx.strokeStyle = INK; ctx.lineWidth = 1.2; ctx.globalAlpha = .8;
    ctx.beginPath(); ctx.moveTo(0, gy); for (let x = 0; x <= W; x += 10) ctx.lineTo(x, gy + Math.sin(x * .07) * .8); ctx.stroke(); ctx.globalAlpha = 1;
    if (st.ghost) st.ghost(ctx);
    const anc = drawTree(ctx, tree, P, st);
    human(ctx, st.hx, gy, st.ppm, 1 - .85 * st.pa);
    // regla de alturas
    ctx.font = FONT; if ('letterSpacing' in ctx) ctx.letterSpacing = '.4px'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
    const step = STEPS.find(s => s * st.ppm >= 34) || 50, top = (gy - TOP - 2) / st.ppm;
    ctx.strokeStyle = RULE; ctx.fillStyle = LABEL; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(30.5, gy); ctx.lineTo(30.5, gy - top * st.ppm); ctx.stroke();
    for (let m = step; m <= top; m += step) {
      const y = Math.round(gy - m * st.ppm) + .5;
      ctx.beginPath(); ctx.moveTo(24, y); ctx.lineTo(30.5, y); ctx.stroke(); ctx.fillText(fmt(m) + ' m', 36, y);
    }
    for (const m of marks) mark(ctx, st.zone, point(anc, m.a), m.t, m.l, m.alpha, gy, /^(copa|rama|flor)/.test(m.a) && st.q > .45 ? anc.top[1] : null);
  }

  class Stage {
    constructor(canvas, esp, opts = {}) {
      this.split = !!opts.split;
      this.c = canvas; this.ctx = canvas.getContext('2d'); this.e = esp; this.P = esp.arbol;
      this.tree = build(esp.arbol, esp.id === 'ceiba' ? 11 : 5);
      this.f = 0; this.pa = 0; this.lnppm = null; this.bxf = null; this.raf = 0;
      this.reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
      this.ro = new ResizeObserver(() => this.resize()); this.ro.observe(canvas); this.resize();
    }
    resize() {
      const r = this.c.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2);
      this.W = r.width; this.H = r.height; this.c.width = Math.max(1, r.width * d); this.c.height = Math.max(1, r.height * d);
      this.ctx.setTransform(d, 0, 0, d, 0, 0); this.lnppm = null; this.bxf = null; this.request();
    }
    /* Silueta fantasma del adulto («esto será»): se pinta una sola vez como mancha de tinta en un lienzo aparte y
       se estampa con opacidad (~12 %) que se desvanece al salir de «Hoy». Escala fija al adulto: no depende del zoom. */
    ghostAlpha() { return this.reduce ? 0 : (this.W < 500 ? .085 : .12) * (1 - smooth(clamp(this.f))); }
    ghostPaint(gy, bx) {
      const { W, H } = this, d = Math.min(devicePixelRatio || 1, 2), key = [W, H, gy, INK, TOP, d, Math.round(bx)].join('|');
      if (this.gk === key) return this.gc;
      const libre = Math.max(80, Math.min(bx, W - bx) * 2 - (this.split ? 40 : 110));   // sin invadir regla (izq.) ni riel (der.)
      const M = Math.min((gy - TOP - 6) / 1.02, libre / Math.max(this.tree.width, .3));
      const c = this.gc || (this.gc = document.createElement('canvas')); c.width = Math.max(1, W * d); c.height = Math.max(1, H * d);
      const g = c.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0);
      drawTree(g, this.tree, this.P, { h: 1, q: 1, ppm: M, bx, gy });
      g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = INK; g.fillRect(0, 0, c.width, c.height);
      this.gk = key; return c;
    }
    state() {
      const E = this.e.etapas, n = E.length, i = Math.min(Math.floor(this.f), n - 2), te = smooth(clamp(this.f - i));
      return { h: Math.exp(lerp(Math.log(E[i].altura), Math.log(E[i + 1].altura), te)), anios: lerp(E[i].anios, E[i + 1].anios, te), q: (i + te) / (n - 1) };
    }
    draw() {
      const { W, H } = this, s = this.state(), desk = W >= 800 && !this.split, pa = this.pa;
      TOP = this.split ? 96 : 66;
      const gy = desk ? H * .8 : this.split ? H - Math.min(120, H * .17) : H - Math.min(Math.max(H * .42, 250), 300, H - 190);   // reserva para el texto: mínimo 250 px aunque el teléfono sea bajo
      // en escritorio el árbol se corre a la izquierda para dejar sitio a la lámina; en móvil la lámina usa el espacio libre
      const bxT = desk ? .62 - .1 * pa : .5, wf = desk ? .3 - .07 * pa : .6;
      this.bxf = this.bxf == null || this.reduce ? bxT : this.bxf + (bxT - this.bxf) * .2;
      const pw = Math.min(W - 106 - (this.split ? 0 : 50), 300), reserve = desk ? 0 : pa * (pw / (320 / 220) + 14), avail = gy - TOP - reserve;
      const tgt = Math.min(avail / (s.h * 1.06), avail / (1.9 - .8 * pa), (W * wf) / Math.max(s.h * this.tree.width, 1.2));
      const ln = Math.log(Math.max(tgt, 1));
      this.lnppm = this.lnppm == null || this.reduce ? ln : this.lnppm + (ln - this.lnppm) * .16;
      this.settled = Math.abs(ln - this.lnppm) < .002 && Math.abs(bxT - this.bxf) < .002;
      const ppm = Math.exp(this.lnppm), bx = W * this.bxf;
      // persona de 1,70 m: junto a la regla en móvil, junto al tronco en escritorio
      const hx = desk ? bx + ppm * (.9 + this.P.w0 * s.h) : 92 + .22 * ppm;
      const marks = [];
      this.e.etapas.forEach((et, i) => (et.marcas || []).forEach(m => { const al = clamp(1.25 - Math.abs(this.f - i) * 2.6) * (1 - pa); if (al > 0) marks.push({ ...m, alpha: al }); }));
      const zone = desk ? [W * .36, W * .72] : [44, W - (this.split ? 12 : 60)];   // en móvil el riel de edad ocupa el borde derecho
      this.ctx.clearRect(0, 0, W, H);
      const ga = this.ghostAlpha(), me = this;
      const ghost = ga > .004 ? ctx => { const c = me.ghostPaint(gy, bx); ctx.save(); ctx.globalAlpha = ga; ctx.drawImage(c, 0, 0, W, H); ctx.restore(); } : null;
      scene(this.ctx, W, H, this.tree, this.P, { ...s, ppm, bx, hx, gy, desk, zone, pa, ghost }, marks);
      // rectángulo para la lámina: arriba a casi todo el ancho en móvil; a la derecha en escritorio
      if (this.onPlate) {
        const ar = 320 / 220;
        if (desk) { const w = Math.min(W * .3, 430), B = gy - 40, T = TOP + 40, h = w / ar; this.onPlate({ x: W * .66 + (W - 28 - W * .66 - w) / 2, y: T + (B - T - h) / 2, w }); }
        else this.onPlate({ x: 96 + (W - 106 - (this.split ? 0 : 50) - pw) / 2, y: TOP + 2, w: pw });
      }
      this.onState && this.onState(s, gy);
    }
    request() { if (this.raf) return; const tick = () => { this.raf = 0; this.draw(); if (!this.settled) this.raf = requestAnimationFrame(tick); }; this.raf = requestAnimationFrame(tick); }
    set(f, pa = 0) { this.f = clamp(f, 0, this.e.etapas.length - 1); this.pa = clamp(pa); this.request(); }
    destroy() { if (this.gc) { this.gc.width = this.gc.height = 0; this.gc = null; this.gk = null; } cancelAnimationFrame(this.raf); this.ro.disconnect(); }
  }

  function mini(canvas, esp) {
    const ctx = canvas.getContext('2d'), d = Math.min(devicePixelRatio || 1, 2), r = canvas.getBoundingClientRect();
    canvas.width = r.width * d; canvas.height = r.height * d; ctx.setTransform(d, 0, 0, d, 0, 0);
    const tree = build(esp.arbol, esp.id === 'ceiba' ? 11 : 5), W = r.width, H = r.height;
    const ppm = Math.min(H * .74, (W * .62) / tree.width);
    drawTree(ctx, tree, esp.arbol, { h: 1, q: 1, ppm, bx: W / 2, gy: H * .93 });
    ctx.strokeStyle = INK; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(W * .1, H * .93); ctx.lineTo(W * .9, H * .93); ctx.stroke();
  }
  return { Stage, mini, fmt, setPalette, setLocale: l => { LOC = l; } };
})();
export { Tree };
