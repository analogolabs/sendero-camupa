/* Láminas de detalle: dibujos de tinta y acuarela con etiqueta, como en una lámina botánica. */
const Plates = (() => {
  const INK = '#5b4a39';
  const r = s => () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
  const f = n => n.toFixed(1);
  // folíolo: lente con nervio central
  const leaf = (x, y, ang, len, wid, fill, op = .75) => {
    const dx = Math.sin(ang), dy = -Math.cos(ang), px = -dy, py = dx, mx = x + dx * len / 2, my = y + dy * len / 2, tx = x + dx * len, ty = y + dy * len;
    return `<path d="M${f(x)} ${f(y)}Q${f(mx + px * wid)} ${f(my + py * wid)} ${f(tx)} ${f(ty)}Q${f(mx - px * wid)} ${f(my - py * wid)} ${f(x)} ${f(y)}Z" fill="${fill}" fill-opacity="${op}" stroke="${INK}" stroke-width=".8"/>` +
      (len > 18 ? `<path d="M${f(x)} ${f(y)}L${f(tx)} ${f(ty)}" stroke="${INK}" stroke-width=".5" opacity=".6"/>` : '');
  };
  // etiqueta: círculo sobre el detalle, línea y texto
  const call = (cx, cy, rad, tx, ty, lines, anchor = 'start') => {
    const w = Math.max(...lines.map(l => l.length)) * 7.2, uy = ty - 6, right = tx > cx;
    const px = cx + (right ? rad * .7 : -rad * .7), py = cy - rad * .7;
    const path = right ? `M${f(px)} ${f(py)}L${tx - 6} ${uy}L${f(tx + w)} ${uy}` : `M${f(px)} ${f(py)}L${f(tx + w + 6)} ${uy}L${tx} ${uy}`;
    return `<g class="pl-call"><circle cx="${cx}" cy="${cy}" r="${rad}" fill="none" stroke="${INK}" stroke-width="1"/><path d="${path}" fill="none" stroke="${INK}" stroke-width="1"/>` +
      `<text x="${tx}" y="${ty + 4}" text-anchor="start">${lines.map((l, i) => `<tspan x="${tx}" dy="${i ? 12 : 0}">${l}</tspan>`).join('')}</text></g>`;
  };
  const wrap = (body, alt) => `<svg viewBox="0 0 320 220" role="img" aria-label="${alt}" xmlns="http://www.w3.org/2000/svg">
    <defs><filter id="mano" filterUnits="userSpaceOnUse" x="0" y="0" width="320" height="220"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="2.4"/></filter></defs>
    <g filter="url(#mano)">${body.draw}</g>${body.labels}</svg>`;

  const LABELS = {
    'ceiba-fruto': { es: [['FIBRAS COMO', 'ALGODÓN QUE', 'LLEVA EL VIENTO'], ['FRUTO EN CÁPSULA']], en: [['SILKY FIBRES THAT', 'THE WIND CARRIES'], ['CAPSULE FRUIT']], de: [['SEIDIGE FASERN,', 'DIE DER WIND TRÄGT'], ['KAPSELFRUCHT']] },
    'ceiba-tronco': { es: [['ACULEOS', 'CÓNICOS QUE', 'PROTEGEN']], en: [['CONICAL', 'PRICKLES', 'THAT PROTECT']], de: [['KEGEL-', 'STACHELN ALS', 'SCHUTZ']] },
    'ceiba-hoja': { es: [['HOJA EN ABANICO', 'DE 5 A 9 FOLIOLOS']], en: [['FAN-SHAPED LEAF', '5 TO 9 LEAFLETS']], de: [['FÄCHERBLATT MIT', '5 BIS 9 BLÄTTCHEN']] },
    'saman-vaina': { es: [['VAINA CON PULPA DULCE', 'ENTRE LAS SEMILLAS']], en: [['POD WITH SWEET PULP', 'AROUND THE SEEDS']], de: [['HÜLSE MIT SÜSSEM', 'FRUCHTFLEISCH']] },
    'saman-hoja': { es: [['FOLIOLOS PEQUEÑOS QUE SE', 'PLIEGAN AL ANOCHECER']], en: [['TINY LEAFLETS THAT FOLD', 'AT DUSK']], de: [['KLEINE BLÄTTCHEN, DIE SICH', 'ABENDS FALTEN']] },
    'saman-flor': { es: [['ESTAMBRES', 'ROSADOS Y', 'BLANCOS']], en: [['PINK AND', 'WHITE', 'STAMENS']], de: [['ROSA UND', 'WEISSE', 'STAUBFÄDEN']] }
  };
  const P = {
    'ceiba-fruto'(L) {
      const q = r(3); let puffs = '', seeds = '';
      for (let i = 0; i < 16; i++) { const a = -1.2 + q() * 2.2, d = 10 + q() * 52, x = 214 + Math.cos(a) * d, y = 74 - Math.sin(a) * d * .8 - 8; puffs += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(9 + q() * 11)}" fill="#f6efe1" stroke="${INK}" stroke-width=".7" stroke-opacity=".7"/>`; }
      for (let i = 0; i < 6; i++) seeds += `<ellipse cx="${f(206 + q() * 56)}" cy="${f(52 + q() * 44)}" rx="2.6" ry="1.8" fill="${INK}" transform="rotate(${f(q() * 180)} 230 70)"/>`;
      return wrap({ draw: `<path d="M34 150C50 96 150 70 226 90C206 148 110 184 34 150Z" fill="#aab57d" fill-opacity=".85" stroke="${INK}" stroke-width="1.3"/><path d="M52 154C96 120 150 100 214 94" fill="none" stroke="${INK}" stroke-width=".8" opacity=".6"/>${puffs}${seeds}`,
        labels: call(236, 54, 22, 20, 28, L[0]) + call(104, 130, 12, 178, 196, L[1]) }, 'Fruto de ceiba abierto con fibras sedosas');
    },
    'ceiba-tronco'(L) {
      let sp = '';
      for (let row = 0; row < 6; row++) for (let col = 0; col < 3; col++) {
        const x = 118 + col * 40 + (row % 2) * 20, y = 34 + row * 30;
        sp += `<path d="M${x - 8} ${y + 7}L${x + 2} ${y - 11}L${x + 10} ${y + 7}Z" fill="#9d8a6d" stroke="${INK}" stroke-width=".9"/><path d="M${x - 8} ${y + 7}Q${x + 1} ${y + 11} ${x + 10} ${y + 7}" fill="none" stroke="${INK}" stroke-width=".7"/>`;
      }
      return wrap({ draw: `<path d="M100 12C106 70 96 140 104 208L228 208C222 140 232 70 226 12Z" fill="#cdbca0" stroke="${INK}" stroke-width="1.3"/>${sp}`,
        labels: call(150, 56, 14, 236, 40, L[0], 'start') }, 'Tronco joven de ceiba con aguijones cónicos');
    },
    'ceiba-hoja'(L) {
      let l = '';
      const a = [-1.25, -.85, -.42, 0, .42, .85, 1.25], len = [62, 80, 96, 108, 96, 80, 62];
      a.forEach((ang, i) => l += leaf(160, 140, ang, len[i], 11 + (i === 3 ? 3 : 0), '#8fa66a'));
      return wrap({ draw: `<path d="M160 208C158 180 160 160 160 140" fill="none" stroke="${INK}" stroke-width="2.2"/>${l}`,
        labels: call(160, 48, 14, 190, 26, L[0]) }, 'Hoja de ceiba con foliolos en abanico');
    },
        'saman-vaina'(L) {
      let bumps = '';
      for (let i = 0; i < 7; i++) { const t = .1 + i * .13, u = 1 - t, x = u * u * 70 + 2 * u * t * 140 + t * t * 262, y = u * u * 150 + 2 * u * t * 40 + t * t * 82; bumps += `<ellipse cx="${f(x)}" cy="${f(y)}" rx="6" ry="3.2" fill="#6f5a3f" opacity=".55" transform="rotate(${f(-50 + t * 60)} ${f(x)} ${f(y)})"/>`; }
      const d = 'M70 150Q140 40 262 82';
      return wrap({ draw: `<path d="${d}" fill="none" stroke="${INK}" stroke-width="29" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#b79b6b" stroke-width="26" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#8c6f45" stroke-width="3" opacity=".5" stroke-linecap="round"/>${bumps}`,
        labels: call(153, 78, 16, 24, 176, L[0]) }, 'Vaina de samán');
    },
        'saman-hoja'(L) {
      let g = '';
      for (let k = 0; k < 4; k++) {
        const t = .15 + k * .22, rx = 40 + 230 * t, ry = 130 - 60 * t;
        for (const sg of [-1, 1]) { const ang = 1.32 + sg * 1.5708;
          g += `<path d="M${f(rx)} ${f(ry)}L${f(rx + Math.sin(ang) * 50)} ${f(ry - Math.cos(ang) * 50)}" stroke="${INK}" stroke-width="1" fill="none"/>`;
          for (let i = 1; i <= 6; i++) { const x = rx + Math.sin(ang) * i * 8, y = ry - Math.cos(ang) * i * 8; g += leaf(x, y, ang + 1.2, 10, 3, '#8ea86c') + leaf(x, y, ang - 1.2, 10, 3, '#8ea86c'); } }
      }
      return wrap({ draw: `<path d="M40 130Q160 112 270 70" fill="none" stroke="${INK}" stroke-width="2"/>${g}`,
        labels: call(178, 98, 15, 22, 18, L[0], 'start') }, 'Hoja doblemente compuesta de samán');
    },
    'saman-flor'(L) {
      const q = r(5); let st = '';
      for (let i = 0; i < 70; i++) { const a = q() * 6.2832, l = 38 + q() * 40, x0 = 160 + Math.cos(a) * 10, y0 = 112 + Math.sin(a) * 8, x1 = 160 + Math.cos(a) * l, y1 = 112 + Math.sin(a) * l * .85;
        st += `<path d="M${f(x0)} ${f(y0)}L${f(x1)} ${f(y1)}" stroke="#f1e6e0" stroke-width="1.6" fill="none"/><path d="M${f(x0 + (x1 - x0) * .55)} ${f(y0 + (y1 - y0) * .55)}L${f(x1)} ${f(y1)}" stroke="#d68fa8" stroke-width="1.8" fill="none" stroke-linecap="round"/>`; }
      return wrap({ draw: `<path d="M160 120C150 160 154 190 150 214" stroke="${INK}" stroke-width="2" fill="none"/>${st}<circle cx="160" cy="112" r="11" fill="#b9c78f" stroke="${INK}" stroke-width="1"/>`,
        labels: call(210, 76, 16, 232, 26, L[0], 'start') }, 'Flor de samán en pompón de estambres rosados');
    }
  };
  return { get: (esp, det, lang = 'es') => {
    const k = `${esp}-${det}`; if (!P[k]) return '';
    const L = LABELS[k][lang] || LABELS[k].es;
    return P[k](L).replace(/aria-label="[^"]*"/, `aria-label="${L.map(x => x.join(' ')).join('. ').toLowerCase()}"`);
  } };
})();
export { Plates };
