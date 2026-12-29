// Lo que comparten las versiones: datos, ficha de estación y ubicación.
const F = window.RECORRIDO.features;
const TRAMOS = F.filter(f => f.properties.tipo === 'tramo').map(f => ({ ...f.properties, linea: f.geometry.coordinates }));
const ESTACIONES = F.filter(f => f.properties.tipo === 'estacion').map((f, i) => ({ ...f.properties, n: i + 1, p: f.geometry.coordinates }));
const COLOR = ['#c4532a', '#1f5233'];
const TODOS = TRAMOS.flatMap(t => t.linea);
const metros = (a, b) => Math.hypot((b[0] - a[0]) * 111282, (b[1] - a[1]) * 110574);
const nombreTramo = t => `Tramo ${t.tramo} · ${t.metros} m`;

function ficha(e, alCambiar) {
  let el = document.getElementById('ficha');
  if (!el) { el = document.createElement('section'); el.id = 'ficha'; el.className = 'ficha'; el.setAttribute('aria-live', 'polite'); document.body.append(el); }
  el.hidden = false;
  el.innerHTML = `<p class="ojo">Tramo ${e.tramo} · metro ${e.metros_en_tramo}</p><h2>Estación ${e.n} de ${ESTACIONES.length}</h2>
    <p>Especie por definir. Posición provisional.</p>
    <div class="fila"><button data-d="-1" ${e.n === 1 ? 'disabled' : ''}>Anterior</button><button data-d="1" ${e.n === ESTACIONES.length ? 'disabled' : ''}>Siguiente</button><button data-d="0">Cerrar</button></div>`;
  el.onclick = ev => {
    const d = ev.target.dataset.d; if (d === undefined) return;
    if (d === '0') el.hidden = true; else { const s = ESTACIONES[e.n - 1 + +d]; ficha(s, alCambiar); alCambiar?.(s); }
  };
}

function aviso(t) {
  let el = document.getElementById('aviso');
  if (!el) { el = document.createElement('div'); el.id = 'aviso'; el.className = 'aviso'; el.setAttribute('role', 'status'); document.body.append(el); }
  el.textContent = t; el.hidden = false; clearTimeout(aviso.t); aviso.t = setTimeout(() => el.hidden = true, 7000);
}

