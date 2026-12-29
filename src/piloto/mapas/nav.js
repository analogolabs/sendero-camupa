// Navegación común a los pilotos. Cada versión define window.vista = { posicion(p, seguir), estacion(e) }.
(() => {
  const LLEGADA = 12, LEJOS = 40, CLAVE = 'sendero-visitadas';
  const lee = () => { try { return new Set(JSON.parse(localStorage.getItem(CLAVE)) || []); } catch { return new Set(); } };
  const guarda = () => { try { localStorage.setItem(CLAVE, JSON.stringify([...hechas])); } catch {} };
  let elegida = null, hechas = lee(), meta = null, modo = null, vigia = null, reloj = null, pantalla = null, aqui = null, sim = null;
  const reducido = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const rumbo = (a, b) => ['norte', 'noreste', 'este', 'sureste', 'sur', 'suroeste', 'oeste', 'noroeste'][Math.round((Math.atan2(b[0] - a[0], b[1] - a[1]) * 180 / Math.PI + 360) % 360 / 45) % 8];

  const panel = document.createElement('section'); panel.className = 'nav'; document.body.append(panel);
  function pintar(texto, detalle = '') {
    const botones = modo ? '<button data-a="saltar">Saltar estación</button><button data-a="terminar">Terminar</button>'
      : `<button class="p" data-a="gps">Iniciar recorrido</button><button data-a="sim">Simular</button>${hechas.size ? '<button data-a="borrar">Reiniciar</button>' : ''}`;
    panel.innerHTML = `<div aria-live="polite"><strong>${texto}</strong><span>${detalle}</span></div><div class="fila">${botones}</div>`;
  }
  const reposo = () => pintar(`${hechas.size} de ${ESTACIONES.length} estaciones visitadas`, 'Inicia en el sendero, o simula para probar desde aquí.');
  const siguiente = desde => ESTACIONES.find(e => e.n > desde && !hechas.has(e.id)) || ESTACIONES.find(e => !hechas.has(e.id)) || null;

  function abrir(e, llegada) {
    ficha(e, x => vista.estacion(x));
    const el = document.getElementById('ficha');
    el.querySelector('.fila').insertAdjacentHTML('beforebegin', `${llegada ? '<p><strong>Llegaste.</strong></p>' : ''}<p><a href="https://analogolabs.github.io/sendero-camupa/e/ceiba/" target="_blank" rel="noopener">Ver una ficha de ejemplo (Ceiba)</a></p>`);
    el.querySelector('.fila').insertAdjacentHTML('beforeend', llegada ? '<button class="p" data-a="seguir">Seguir recorrido</button>' : `<button data-a="ir" data-n="${e.n}">Ir a esta</button>`);
  }
  window.abrirEstacion = e => abrir(e, false);

  function actualizar(p, precision) {
    aqui = p; vista.posicion(p, document.getElementById('ficha')?.hidden !== false);
    if (!meta) return;
    const d = metros(p, meta.p), fuera = Math.min(...TODOS.map(q => metros(p, q)));
    if (d <= Math.max(LLEGADA, Math.min(precision || 0, 20))) {
      hechas.add(meta.id); guarda(); const llego = meta; meta = siguiente(llego.n); navigator.vibrate?.(200);
      vista.estacion(llego); abrir(llego, true);
      if (!meta) { terminar(); return pintar('Recorrido completo', `${hechas.size} estaciones visitadas.`); }
      if (sim) sim.pausa = true;
    }
    const salto = meta.n > 1 && meta.tramo !== ESTACIONES[meta.n - 2].tramo && fuera > 15;
    pintar(`Estación ${meta.n} · a ${Math.round(metros(p, meta.p))} m al ${rumbo(p, meta.p)}`,
      salto ? 'Trecho entre tramos sin grabar: distancia en línea recta.' : fuera > LEJOS ? `Estás a ${Math.round(fuera)} m del sendero.`
        : modo === 'sim' ? 'Simulación' : `Precisión del GPS: ±${Math.round(precision)} m`);
  }

  async function empezar(tipo) {
    modo = tipo; meta = elegida || siguiente(0); elegida = null;
    if (!meta) { hechas.clear(); guarda(); meta = ESTACIONES[0]; }
    pintar(`Estación ${meta.n}`, 'Buscando posición…');
    if (tipo === 'gps') {
      if (!navigator.geolocation || !isSecureContext) return terminar('El GPS solo funciona en https o en este computador.');
      try { pantalla = await navigator.wakeLock?.request('screen'); } catch {}
      vigia = navigator.geolocation.watchPosition(({ coords: c }) => actualizar([c.longitude, c.latitude], c.accuracy),
        err => err.code === 1 ? terminar('Falta el permiso de ubicación.') : aviso('Sin señal de GPS por ahora.'), { enableHighAccuracy: true, maximumAge: 2000, timeout: 20000 });
    } else {
      // Recorre cada tramo tal como se grabó; entre tramos salta, sin inventar camino.
      let t = TRAMOS.findIndex((x, i) => i + 1 === meta.tramo), m = Math.max(0, meta.metros_en_tramo - 25);
      sim = { pausa: false };
      reloj = setInterval(() => {
        if (sim.pausa) return;
        const l = TRAMOS[t].linea; let resta = m, p = l.at(-1);
        for (let i = 1; i < l.length; i++) { const s = metros(l[i - 1], l[i]); if (resta <= s) { p = [0, 1].map(k => l[i - 1][k] + (l[i][k] - l[i - 1][k]) * (s ? resta / s : 0)); break; } resta -= s; }
        actualizar(p, 0); m += reducido ? 8 : 4;
        if (m > TRAMOS[t].metros + 8) { if (++t >= TRAMOS.length) return terminar('Fin de la simulación.'); m = 0; aviso('Salto al siguiente tramo: falta grabar la unión.'); }
      }, reducido ? 600 : 300);
    }
  }
  function terminar(mensaje) {
    if (vigia !== null) navigator.geolocation.clearWatch(vigia);
    clearInterval(reloj); pantalla?.release?.(); vigia = reloj = pantalla = sim = modo = meta = null; reposo();
    if (typeof mensaje === 'string') aviso(mensaje);
  }

  document.addEventListener('click', ev => {
    const a = ev.target.dataset?.a; if (!a) return;
    if (a === 'gps' || a === 'sim') empezar(a);
    if (a === 'terminar') terminar();
    if (a === 'borrar') { hechas.clear(); guarda(); reposo(); }
    if (a === 'saltar' && meta) { meta = siguiente(meta.n) || meta; vista.estacion(meta); if (aqui) actualizar(aqui, 0); }
    if (a === 'seguir') { document.getElementById('ficha').hidden = true; if (sim) sim.pausa = false; }
    if (a === 'ir') { meta = ESTACIONES[ev.target.dataset.n - 1]; if (!modo) elegida = meta; hechas.delete(meta.id); guarda(); document.getElementById('ficha').hidden = true; if (!modo) aviso(`Empieza en la estación ${meta.n} con "Iniciar recorrido".`); else if (aqui) actualizar(aqui, 0); }
  }, true);
  reposo();
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
