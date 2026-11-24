import { LANGS, LOC, url, store } from './config.js';
export const UI = {
  es: {
    nav: ['Sendero', 'Catálogo', 'Mapa', 'Más'], skip: 'Saltar al contenido', online: 'En línea', offline: 'Sin señal',
    estacion: (n, t) => `Estación ${n} de ${t}`, estacionS: 'Estación', estaciones: n => `${n} estaciones`, hoy: 'Hoy', escuchar: 'Escuchar', pausar: 'Pausar', continuar: t => `Continuar en ${t}`,
    verCrecer: 'Ver crecer', desliza: 'Desliza para ver cómo crece', deslizaPc: 'Usa la rueda, arrastra o toca la regla de edad', riel: 'Etapas de crecimiento', marcasTip: 'Toca los puntos para ver detalles', marcaN: n => `Detalle ${n}`, verEtapa: l => `Ver: ${l}`,
    adulta: 'adulta', edad: n => `${n} ${n === 1 ? 'año' : 'años'}`, alto: v => `≈ ${v} m de alto`, canvasAlt: n => `Dibujo de ${n} creciendo desde plántula hasta adulta, junto a una persona de 1,70 m`,
    colector: 'Etiqueta de colector', sembradoPor: 'Sembrado por', comunidadNombre: 'Comunidad de Camupa', familia: 'Familia', otros: 'También', porte: 'Porte', porteV: { grande: 'Árbol grande' },
    ficha: 'Ficha de campo', fichaSr: 'Ficha científica de', porValidar: 'Datos por validar', visita: 'Para tu visita', transc: 'Transcripción', etapasSr: 'Etapas de crecimiento',
    sig: 'Siguiente estación', ant: 'Anterior', verMapa: 'Ver en el mapa', verCat: 'Ver el catálogo', ultima: 'Última estación del recorrido', sigueSendero: 'Sigue el sendero',
    homeKicker: 'Sendero de especies nativas · 3 hectáreas', cta1: 'Empezar el recorrido', cta2: 'Ver el catálogo', como: 'Cómo recorrerlo', especies: 'Las especies del sendero', dia: 'Especie del día', ilusPend: 'Ilustración por encargar',
    catT: 'Catálogo', catP: 'Todas las especies del sendero, en el orden en que se recorren.', buscar: 'Buscar por nombre', sinRes: 'Ninguna especie coincide con tu búsqueda.', n: n => `${n} ${n === 1 ? 'especie' : 'especies'}`, visitada: 'Visitada', dato: 'Hasta',
    mapaT: 'Mapa del sendero', mapaP: 'Plano esquemático de ejemplo. La versión final usará el plano real del predio, que también funciona sin señal.', mapaAlt: 'Plano esquemático del sendero con sus estaciones', entrada: 'Entrada', toca: 'Toca una estación para ver su ficha.', abrir: 'Abrir ficha', norte: 'N',
    masT: 'Más', idiomaT: 'Idioma', temaT: 'Apariencia', auto: 'Automático', claro: 'Claro', oscuro: 'Oscuro', solT: 'Modo sol', solP: 'Letra más grande y más contraste para leer bajo la luz directa.', si: 'Activado', no: 'Desactivado',
    offT: 'Usar sin señal', offP: 'El texto, el mapa y las fichas se guardan solos la primera vez que abres el catálogo con señal. Los audios pesan más: guárdalos antes de entrar al sendero.', offNucleo: 'Fichas, mapa y textos guardados en este dispositivo.', offNoNucleo: 'Aún no se guardó nada. Abre el catálogo una vez con señal.',
    audiosT: (i, n) => `${i} de ${n} audios guardados`, btnAudios: 'Guardar los audios', btnAudiosDe: l => `Guardar los audios en ${l}`, descargando: 'Guardando…', hecho: 'Listo. Ya funciona sin señal.', errDesc: 'No se pudo guardar todo. Inténtalo de nuevo con mejor señal.', sinCon: 'Sin conexión. Conéctate para guardar.', noPerm: 'Este navegador no permite guardar el sendero. Ábrelo desde su dirección propia.',
    instT: 'Instalar como app', instP: 'Ábrelo como una app desde la pantalla de inicio, sin barra del navegador.', instB: 'Instalar', instMan: 'En el menú del navegador elige «Instalar app» o «Añadir a pantalla de inicio».',
    acercaT: 'Sobre el proyecto', acercaP: 'Un sendero de tres hectáreas donde la comunidad de Camupa siembra especies nativas. Proyecto del PNUD con ASMUPROPAZ y CAMUPA.',
    franja: 'Guarda el sendero para usarlo sin señal.', franjaB: 'Guardar', cerrar: 'Cerrar', audioNo: 'Audio no disponible', trans: 'Texto', atras10: 'Atrás 10 segundos', velocidad: 'Velocidad', posicion: 'Posición del audio', quitar: 'Cerrar reproductor',
    noEncontrada: 'Esta página no existe', noEncP: 'Puede que el código QR sea antiguo. Mira todas las estaciones del sendero.',
    pie: 'Contenido de ejemplo para el prototipo. Datos y textos por validar con el equipo técnico y con la comunidad.', creditos: 'PNUD · ASMUPROPAZ · CAMUPA'
  },
  en: {
    nav: ['Trail', 'Catalogue', 'Map', 'More'], skip: 'Skip to content', online: 'Online', offline: 'No signal',
    estacion: (n, t) => `Station ${n} of ${t}`, estacionS: 'Station', estaciones: n => `${n} stations`, hoy: 'Today', escuchar: 'Listen', pausar: 'Pause', continuar: t => `Resume at ${t}`,
    verCrecer: 'Watch it grow', desliza: 'Scroll to watch it grow', deslizaPc: 'Use the wheel, drag or tap the age ruler', riel: 'Growth stages', marcasTip: 'Tap the dots for details', marcaN: n => `Detail ${n}`, verEtapa: l => `Go to: ${l}`,
    adulta: 'adult', edad: n => `${n} ${n === 1 ? 'year' : 'years'}`, alto: v => `≈ ${v} m tall`, canvasAlt: n => `Drawing of the ${n} growing from seedling to adult, next to a 1.70 m person`,
    colector: 'Collector’s label', sembradoPor: 'Planted by', comunidadNombre: 'The Camupa community', familia: 'Family', otros: 'Also known as', porte: 'Size', porteV: { grande: 'Large tree' },
    ficha: 'Field sheet', fichaSr: 'Field sheet for', porValidar: 'Data to be validated', visita: 'For your visit', transc: 'Transcript', etapasSr: 'Growth stages',
    sig: 'Next station', ant: 'Previous', verMapa: 'See on the map', verCat: 'See the catalogue', ultima: 'Last station of the trail', sigueSendero: 'Follow the trail',
    homeKicker: 'Native species trail · 3 hectares', cta1: 'Start the walk', cta2: 'See the catalogue', como: 'How to walk it', especies: 'The species on the trail', dia: 'Species of the day', ilusPend: 'Illustration to be commissioned',
    catT: 'Catalogue', catP: 'Every species on the trail, in the order you walk them.', buscar: 'Search by name', sinRes: 'No species matches your search.', n: n => `${n} ${n === 1 ? 'species' : 'species'}`, visitada: 'Visited', dato: 'Up to',
    mapaT: 'Trail map', mapaP: 'Sample sketch. The final version will use the real site plan, which also works offline.', mapaAlt: 'Schematic trail plan with its stations', entrada: 'Entrance', toca: 'Tap a station to see its page.', abrir: 'Open page', norte: 'N',
    masT: 'More', idiomaT: 'Language', temaT: 'Appearance', auto: 'Automatic', claro: 'Light', oscuro: 'Dark', solT: 'Sun mode', solP: 'Larger text and stronger contrast for reading in direct sunlight.', si: 'On', no: 'Off',
    offT: 'Use without signal', offP: 'Text, map and species pages save themselves the first time you open the catalogue with signal. Audio is heavier: save it before you enter the trail.', offNucleo: 'Pages, map and texts are saved on this device.', offNoNucleo: 'Nothing saved yet. Open the catalogue once with signal.',
    audiosT: (i, n) => `${i} of ${n} audio files saved`, btnAudios: 'Save the audio', btnAudiosDe: l => `Save the audio in ${l}`, descargando: 'Saving…', hecho: 'Done. It now works without signal.', errDesc: 'Could not save everything. Try again with a better signal.', sinCon: 'No connection. Go online to save.', noPerm: 'This browser cannot save the trail. Open it from its own web address.',
    instT: 'Install as an app', instP: 'Open it like an app from your home screen, without the browser bar.', instB: 'Install', instMan: 'In the browser menu choose “Install app” or “Add to Home screen”.',
    acercaT: 'About the project', acercaP: 'A three-hectare trail where the Camupa community plants native species. A UNDP project with ASMUPROPAZ and CAMUPA.',
    franja: 'Save the trail to use it without signal.', franjaB: 'Save', cerrar: 'Close', audioNo: 'Audio not available', trans: 'Text', atras10: 'Back 10 seconds', velocidad: 'Speed', posicion: 'Audio position', quitar: 'Close player',
    noEncontrada: 'This page does not exist', noEncP: 'The QR code may be old. See all the stations on the trail.',
    pie: 'Sample content for the prototype. Data and texts still to be validated with the technical team and the community.', creditos: 'UNDP · ASMUPROPAZ · CAMUPA'
  },
  de: {
    nav: ['Weg', 'Katalog', 'Karte', 'Mehr'], skip: 'Zum Inhalt springen', online: 'Online', offline: 'Kein Empfang',
    estacion: (n, t) => `Station ${n} von ${t}`, estacionS: 'Station', estaciones: n => `${n} Stationen`, hoy: 'Heute', escuchar: 'Anhören', pausar: 'Pause', continuar: t => `Weiter bei ${t}`,
    verCrecer: 'Wachsen sehen', desliza: 'Scrolle, um es wachsen zu sehen', deslizaPc: 'Mit Mausrad, Ziehen oder Tippen auf die Altersleiste', riel: 'Wachstumsphasen', marcasTip: 'Tippe auf die Punkte für Details', marcaN: n => `Detail ${n}`, verEtapa: l => `Zu: ${l}`,
    adulta: 'ausgewachsen', edad: n => `${n} ${n === 1 ? 'Jahr' : 'Jahre'}`, alto: v => `ca. ${v} m hoch`, canvasAlt: n => `Zeichnung: ${n} wächst vom Keimling zum ausgewachsenen Baum, neben einer 1,70 m großen Person`,
    colector: 'Sammleretikett', sembradoPor: 'Gepflanzt von', comunidadNombre: 'Gemeinde Camupa', familia: 'Familie', otros: 'Auch', porte: 'Größe', porteV: { grande: 'Großer Baum' },
    ficha: 'Feldblatt', fichaSr: 'Feldblatt zu', porValidar: 'Daten noch zu prüfen', visita: 'Für deinen Besuch', transc: 'Transkript', etapasSr: 'Wachstumsphasen',
    sig: 'Nächste Station', ant: 'Zurück', verMapa: 'Auf der Karte', verCat: 'Zum Katalog', ultima: 'Letzte Station des Wegs', sigueSendero: 'Dem Weg folgen',
    homeKicker: 'Weg der heimischen Arten · 3 Hektar', cta1: 'Rundgang beginnen', cta2: 'Zum Katalog', como: 'So gehst du den Weg', especies: 'Die Arten am Weg', dia: 'Art des Tages', ilusPend: 'Illustration in Auftrag',
    catT: 'Katalog', catP: 'Alle Arten am Weg, in der Reihenfolge des Rundgangs.', buscar: 'Nach Namen suchen', sinRes: 'Keine Art passt zu deiner Suche.', n: n => `${n} ${n === 1 ? 'Art' : 'Arten'}`, visitada: 'Besucht', dato: 'Bis zu',
    mapaT: 'Wegkarte', mapaP: 'Beispielskizze. Die endgültige Version nutzt den echten Geländeplan, der auch offline funktioniert.', mapaAlt: 'Schematischer Wegplan mit Stationen', entrada: 'Eingang', toca: 'Tippe auf eine Station, um ihr Blatt zu sehen.', abrir: 'Blatt öffnen', norte: 'N',
    masT: 'Mehr', idiomaT: 'Sprache', temaT: 'Darstellung', auto: 'Automatisch', claro: 'Hell', oscuro: 'Dunkel', solT: 'Sonnenmodus', solP: 'Größere Schrift und mehr Kontrast für direktes Sonnenlicht.', si: 'An', no: 'Aus',
    offT: 'Ohne Empfang nutzen', offP: 'Text, Karte und Artenblätter speichern sich beim ersten Öffnen mit Empfang selbst. Audios sind größer: speichere sie, bevor du den Weg betrittst.', offNucleo: 'Blätter, Karte und Texte sind auf diesem Gerät gespeichert.', offNoNucleo: 'Noch nichts gespeichert. Öffne den Katalog einmal mit Empfang.',
    audiosT: (i, n) => `${i} von ${n} Audios gespeichert`, btnAudios: 'Audios speichern', btnAudiosDe: l => `Audios auf ${l} speichern`, descargando: 'Speichere …', hecho: 'Fertig. Funktioniert jetzt ohne Empfang.', errDesc: 'Nicht alles konnte gespeichert werden. Versuche es mit besserem Empfang erneut.', sinCon: 'Keine Verbindung. Gehe online, um zu speichern.', noPerm: 'Dieser Browser kann den Weg nicht speichern. Öffne ihn unter seiner eigenen Adresse.',
    instT: 'Als App installieren', instP: 'Öffne ihn wie eine App vom Startbildschirm, ohne Browserleiste.', instB: 'Installieren', instMan: 'Wähle im Browsermenü «App installieren» oder «Zum Startbildschirm hinzufügen».',
    acercaT: 'Über das Projekt', acercaP: 'Ein drei Hektar großer Weg, auf dem die Gemeinde Camupa heimische Arten pflanzt. Ein UNDP-Projekt mit ASMUPROPAZ und CAMUPA.',
    franja: 'Speichere den Weg für die Nutzung ohne Empfang.', franjaB: 'Speichern', cerrar: 'Schließen', audioNo: 'Audio nicht verfügbar', trans: 'Text', atras10: '10 Sekunden zurück', velocidad: 'Geschwindigkeit', posicion: 'Position im Audio', quitar: 'Player schließen',
    noEncontrada: 'Diese Seite gibt es nicht', noEncP: 'Vielleicht ist der QR-Code alt. Sieh dir alle Stationen des Wegs an.',
    pie: 'Beispielinhalt für den Prototyp. Daten und Texte noch mit dem Fachteam und der Gemeinde zu prüfen.', creditos: 'UNDP · ASMUPROPAZ · CAMUPA'
  }
};
export const LANG_NAMES = { es: 'Español', en: 'English', de: 'Deutsch' };
export const S = { lang: 'es', T: UI.es, DATA: null, BASE: null, ILUS: {} };
const cache = {};
function merge(base, ov) {
  const d = structuredClone(base); if (!ov) return d;
  Object.assign(d.sendero, ov.sendero); if (ov.aviso) d.aviso = ov.aviso;
  for (const e of d.especies) {
    const o = ov.especies?.[e.id]; if (!o) continue;
    const { etapas, ...rest } = o; Object.assign(e, rest);
    etapas?.forEach((t, i) => { const { marcas, ...tr } = t; Object.assign(e.etapas[i], tr); marcas?.forEach((m, j) => { if (e.etapas[i].marcas[j]) e.etapas[i].marcas[j].t = m; }); });
  }
  return d;
}
export async function loadBase() {
  S.BASE = await (await fetch(url('data/especies.json'))).json();
  // Contrato de ilustraciones: solo se piden las que figuran en ilus/manifest.json (si falta o falla, solo maquetas; sin 404)
  try { const r = await fetch(url('ilus/manifest.json')); S.ILUS = r.ok ? await r.json() : {}; } catch { S.ILUS = {}; }
}
export async function setLang(l) {
  S.lang = LANGS.includes(l) ? l : 'es'; S.T = UI[S.lang];
  if (S.lang !== 'es' && !cache[S.lang]) cache[S.lang] = await (await fetch(url(`data/${S.lang}.json`))).json();
  S.DATA = merge(S.BASE, S.lang === 'es' ? null : cache[S.lang]);
  document.documentElement.lang = S.lang; store.set('sc-lang', S.lang);
}
export const initialLang = () => { const n = (navigator.language || 'es').slice(0, 2); const s = store.get('sc-lang'); return s || (LANGS.includes(n) ? n : 'es'); };
