import { LANGS, LOC, url, store } from './config.js';
export const UI = {
  es: {
    nav: ['Sendero', 'Catálogo', 'Mapa', 'Más'], skip: 'Saltar al contenido', online: 'En línea', offline: 'Sin señal',
    estacion: (n, t) => `Estación ${n} de ${t}`, estacionS: 'Estación', estaciones: n => `${n} estaciones`, hoy: 'Hoy', escuchar: 'Escuchar', pausar: 'Pausar', continuar: t => `Continuar en ${t}`,
    verCrecer: 'Ver crecer', desliza: 'Desliza para ver cómo crece', deslizaPc: 'Usa la rueda, arrastra o toca la regla de edad', riel: 'Etapas de crecimiento', verEtapa: l => `Ver: ${l}`,
    adulta: 'adulta', edad: n => `${n} ${n === 1 ? 'año' : 'años'}`, alto: v => `≈ ${v} m de alto`, canvasAlt: n => `Dibujo de ${n} creciendo desde plántula hasta adulta, junto a una persona de 1,70 m`,
    sembradoPor: 'Sembrado por', comunidadNombre: 'Comunidad de Camupa', familia: 'Familia', otros: 'También', porte: 'Porte', porteV: { grande: 'Árbol grande' },
    porValidar: 'Datos por validar', visita: 'Para tu visita', transc: 'Transcripción', etapasSr: 'Etapas de crecimiento',
    sig: 'Siguiente estación', ant: 'Anterior', verMapa: 'Ver en el mapa', verCat: 'Ver el catálogo', ultima: 'Última estación del recorrido', sigueSendero: 'Sigue el sendero',
    homeKicker: 'Sendero de especies nativas · 3 hectáreas', cta1: 'Empezar el recorrido', cta2: 'Ver el catálogo', como: 'Cómo recorrerlo', especies: 'Las especies del sendero', dia: 'Especie del día', 
    catT: 'Catálogo', catP: 'Todas las especies del sendero, en el orden en que se recorren.', buscar: 'Buscar por nombre', sinRes: 'Ninguna especie coincide con tu búsqueda.', n: n => `${n} ${n === 1 ? 'especie' : 'especies'}`, visitada: 'Visitada', 
    mapaT: 'Mapa del sendero', mapaP: 'Plano esquemático de ejemplo. La versión final usará el plano real del predio, que también funciona sin señal.', mapaAlt: 'Plano esquemático del sendero con sus estaciones', entrada: 'Entrada', toca: 'Toca una estación para ver su ficha.', abrir: 'Abrir ficha', norte: 'N',
    masT: 'Más', idiomaT: 'Idioma', temaT: 'Apariencia', auto: 'Automático', claro: 'Claro', oscuro: 'Oscuro', solT: 'Modo sol', solP: 'Letra más grande y más contraste para leer bajo la luz directa.', si: 'Activado', no: 'Desactivado',
    offT: 'Usar sin señal', offP: 'El texto, el mapa y las fichas se guardan solos la primera vez que abres el catálogo con señal. Los audios pesan más: guárdalos antes de entrar al sendero.', offNucleo: 'Fichas, mapa y textos guardados en este dispositivo.', offNoNucleo: 'Aún no se guardó nada. Abre el catálogo una vez con señal.',
    audiosT: (i, n) => `${i} de ${n} audios guardados`, btnAudiosDe: l => `Guardar audios y fotos · ${l}`, descargando: 'Guardando…', hecho: 'Listo. Ya funciona sin señal.', errDesc: 'No se pudo guardar todo. Inténtalo de nuevo con mejor señal.', sinCon: 'Sin conexión. Conéctate para guardar.', noPerm: 'Este navegador no permite guardar el sendero. Ábrelo desde su dirección propia.',
    instT: 'Instalar como app', instP: 'Ábrelo como una app desde la pantalla de inicio, sin barra del navegador.', instB: 'Instalar', instMan: 'En el menú del navegador elige «Instalar app» o «Añadir a pantalla de inicio».',
    acercaT: 'Sobre el proyecto', acercaP: 'Un sendero de tres hectáreas donde la comunidad de Camupa siembra especies nativas.',
    franja: 'Guarda el sendero para usarlo sin señal.', franjaB: 'Guardar', cerrar: 'Cerrar', audioNo: 'Audio no disponible', trans: 'Texto', atras10: 'Atrás 10 segundos', velocidad: 'Velocidad', posicion: 'Posición del audio', quitar: 'Cerrar reproductor',
    boceto: 'Boceto por validar', antes: v => `Antes: ${v} m`, asiSera: 'Silueta de adulta, sin escala', ampliado: 'Vista ampliada', leerMas: 'Leer más', cerrarTexto: 'Cerrar texto',
    alturaAdulta: 'Altura adulta', enDibujo: 'En el dibujo', rango: n => `de hoy a ${n} años`, reconocer: 'Cómo reconocerlo', datos: 'Datos',
    fotosRef: 'Fotos de referencia, no del sendero.', fotoRef: 'Foto de referencia, no del sendero', fotoSendero: 'Foto del sendero', porValidarFoto: 'Identificación según la fuente de cada foto; por validar.',
    partes: { habito: 'Árbol entero', raices: 'Base y raíces', corteza: 'Tronco y corteza', hoja: 'Hoja', flor: 'Flor', fruto: 'Fruto', epifitas: 'Sobre las ramas' },
    creditosT: 'Créditos', verCreditos: 'Ver créditos', credFotos: 'Fotografías', credIlus: 'Ilustraciones de crecimiento', credIlusBoceto: 'Dibujos provisionales hechos para este prototipo, pendientes de revisión botánica y de la ilustración final.', credLetras: 'Tipografías', fuente: 'Fuente', mismaLicencia: 'Las fotos recortadas o redimensionadas de obras CC BY-SA se comparten con la misma licencia.',
    saberes: 'Saberes propios', porAcordar: 'Nombre del apartado por acordar', saberesIntro: 'Lo que sabedoras y sabedores quieran compartir sobre este árbol. Solo se publica lo que autorizan.', porRecoger: 'Por recoger con la comunidad',
    nVoces: n => `${n} ${n === 1 ? 'voz' : 'voces'}`, vNombre: 'Nombre en lengua propia', vLengua: 'Lengua y pueblo', vPron: 'Pronunciación', vSaber: 'El árbol desde el saber propio', vTerr: 'Conexión con el territorio', vUsos: 'Usos y significado sociocultural', vHist: 'Relatos', vCred: 'Quién lo comparte, fecha y permiso',
    escucharPron: 'Escuchar pronunciación', escucharRel: 'Escuchar el relato', sinGrabC: 'Sin grabación', sinGrabacion: 'Aún no hay grabación. Solo se publica la voz real de una persona de la comunidad, con su permiso. No se usan voces sintéticas.', leerVoz: 'Leer lo que comparte', sinNombre: 'Voz sin nombre',
    comparte: 'Comparte', pronuncia: 'Pronuncia', narra: 'Narra', registra: 'Registra', fecha: 'Fecha', permisoP: 'Permiso de la persona', permisoI: 'Permiso de la instancia propia',
    noEncontrada: 'Esta página no existe', noEncP: 'Puede que el código QR sea antiguo. Mira todas las estaciones del sendero.',
    pie: 'Contenido de ejemplo para el prototipo. Datos y textos por validar con el equipo técnico y con la comunidad.'
  },
  en: {
    nav: ['Trail', 'Catalogue', 'Map', 'More'], skip: 'Skip to content', online: 'Online', offline: 'No signal',
    estacion: (n, t) => `Station ${n} of ${t}`, estacionS: 'Station', estaciones: n => `${n} stations`, hoy: 'Today', escuchar: 'Listen', pausar: 'Pause', continuar: t => `Resume at ${t}`,
    verCrecer: 'Watch it grow', desliza: 'Scroll to watch it grow', deslizaPc: 'Use the wheel, drag or tap the age ruler', riel: 'Growth stages', verEtapa: l => `Go to: ${l}`,
    adulta: 'adult', edad: n => `${n} ${n === 1 ? 'year' : 'years'}`, alto: v => `≈ ${v} m tall`, canvasAlt: n => `Drawing of the ${n} growing from seedling to adult, next to a 1.70 m person`,
    sembradoPor: 'Planted by', comunidadNombre: 'The Camupa community', familia: 'Family', otros: 'Also known as', porte: 'Size', porteV: { grande: 'Large tree' },
    porValidar: 'Data to be validated', visita: 'For your visit', transc: 'Transcript', etapasSr: 'Growth stages',
    sig: 'Next station', ant: 'Previous', verMapa: 'See on the map', verCat: 'See the catalogue', ultima: 'Last station of the trail', sigueSendero: 'Follow the trail',
    homeKicker: 'Native species trail · 3 hectares', cta1: 'Start the walk', cta2: 'See the catalogue', como: 'How to walk it', especies: 'The species on the trail', dia: 'Species of the day', 
    catT: 'Catalogue', catP: 'Every species on the trail, in the order you walk them.', buscar: 'Search by name', sinRes: 'No species matches your search.', n: n => `${n} ${n === 1 ? 'species' : 'species'}`, visitada: 'Visited', 
    mapaT: 'Trail map', mapaP: 'Sample sketch. The final version will use the real site plan, which also works offline.', mapaAlt: 'Schematic trail plan with its stations', entrada: 'Entrance', toca: 'Tap a station to see its page.', abrir: 'Open page', norte: 'N',
    masT: 'More', idiomaT: 'Language', temaT: 'Appearance', auto: 'Automatic', claro: 'Light', oscuro: 'Dark', solT: 'Sun mode', solP: 'Larger text and stronger contrast for reading in direct sunlight.', si: 'On', no: 'Off',
    offT: 'Use without signal', offP: 'Text, map and species pages save themselves the first time you open the catalogue with signal. Audio is heavier: save it before you enter the trail.', offNucleo: 'Pages, map and texts are saved on this device.', offNoNucleo: 'Nothing saved yet. Open the catalogue once with signal.',
    audiosT: (i, n) => `${i} of ${n} audio files saved`, btnAudiosDe: l => `Save audio and photos · ${l}`, descargando: 'Saving…', hecho: 'Done. It now works without signal.', errDesc: 'Could not save everything. Try again with a better signal.', sinCon: 'No connection. Go online to save.', noPerm: 'This browser cannot save the trail. Open it from its own web address.',
    instT: 'Install as an app', instP: 'Open it like an app from your home screen, without the browser bar.', instB: 'Install', instMan: 'In the browser menu choose “Install app” or “Add to Home screen”.',
    acercaT: 'About the project', acercaP: 'A three-hectare trail where the Camupa community plants native species.',
    franja: 'Save the trail to use it without signal.', franjaB: 'Save', cerrar: 'Close', audioNo: 'Audio not available', trans: 'Text', atras10: 'Back 10 seconds', velocidad: 'Speed', posicion: 'Audio position', quitar: 'Close player',
    boceto: 'Draft drawing, to be validated', antes: v => `Before: ${v} m`, asiSera: 'Adult outline, not to scale', ampliado: 'Enlarged view', leerMas: 'Read more', cerrarTexto: 'Close text',
    alturaAdulta: 'Adult height', enDibujo: 'In the drawing', rango: n => `today to ${n} years`, reconocer: 'How to recognise it', datos: 'Facts',
    fotosRef: 'Reference photos, not taken on the trail.', fotoRef: 'Reference photo, not from the trail', fotoSendero: 'Photo from the trail', porValidarFoto: 'Identification as given by each photo source; to be validated.',
    partes: { habito: 'Whole tree', raices: 'Base and roots', corteza: 'Trunk and bark', hoja: 'Leaf', flor: 'Flower', fruto: 'Fruit', epifitas: 'On the branches' },
    creditosT: 'Credits', verCreditos: 'See credits', credFotos: 'Photographs', credIlus: 'Growth illustrations', credIlusBoceto: 'Provisional drawings made for this prototype, awaiting botanical review and the final illustration.', credLetras: 'Typefaces', fuente: 'Source', mismaLicencia: 'Cropped or resized versions of CC BY-SA works are shared under the same licence.',
    saberes: 'Our own knowledge', porAcordar: 'Section name still to be agreed', saberesIntro: 'What knowledge holders wish to share about this tree. Only what they authorise is published.', porRecoger: 'To be gathered with the community',
    nVoces: n => `${n} ${n === 1 ? 'voice' : 'voices'}`, vNombre: 'Name in their own language', vLengua: 'Language and people', vPron: 'Pronunciation', vSaber: 'The tree in their own knowledge', vTerr: 'Connection with the territory', vUsos: 'Uses and social and cultural meaning', vHist: 'Stories', vCred: 'Shared by, date and permission',
    escucharPron: 'Hear the pronunciation', escucharRel: 'Hear the story', sinGrabC: 'No recording', sinGrabacion: 'No recording yet. Only the real voice of a community member is published, with permission. No synthetic voices are used.', leerVoz: 'Read what they share', sinNombre: 'Unnamed voice',
    comparte: 'Shared by', pronuncia: 'Pronounced by', narra: 'Told by', registra: 'Recorded by', fecha: 'Date', permisoP: 'Personal permission', permisoI: 'Permission from the community authority',
    noEncontrada: 'This page does not exist', noEncP: 'The QR code may be old. See all the stations on the trail.',
    pie: 'Sample content for the prototype. Data and texts still to be validated with the technical team and the community.'
  },
  de: {
    nav: ['Weg', 'Katalog', 'Karte', 'Mehr'], skip: 'Zum Inhalt springen', online: 'Online', offline: 'Kein Empfang',
    estacion: (n, t) => `Station ${n} von ${t}`, estacionS: 'Station', estaciones: n => `${n} Stationen`, hoy: 'Heute', escuchar: 'Anhören', pausar: 'Pause', continuar: t => `Weiter bei ${t}`,
    verCrecer: 'Wachsen sehen', desliza: 'Scrolle, um es wachsen zu sehen', deslizaPc: 'Mit Mausrad, Ziehen oder Tippen auf die Altersleiste', riel: 'Wachstumsphasen', verEtapa: l => `Zu: ${l}`,
    adulta: 'ausgewachsen', edad: n => `${n} ${n === 1 ? 'Jahr' : 'Jahre'}`, alto: v => `ca. ${v} m hoch`, canvasAlt: n => `Zeichnung: ${n} wächst vom Keimling zum ausgewachsenen Baum, neben einer 1,70 m großen Person`,
    sembradoPor: 'Gepflanzt von', comunidadNombre: 'Gemeinde Camupa', familia: 'Familie', otros: 'Auch', porte: 'Größe', porteV: { grande: 'Großer Baum' },
    porValidar: 'Daten noch zu prüfen', visita: 'Für deinen Besuch', transc: 'Transkript', etapasSr: 'Wachstumsphasen',
    sig: 'Nächste Station', ant: 'Zurück', verMapa: 'Auf der Karte', verCat: 'Zum Katalog', ultima: 'Letzte Station des Wegs', sigueSendero: 'Dem Weg folgen',
    homeKicker: 'Weg der heimischen Arten · 3 Hektar', cta1: 'Rundgang beginnen', cta2: 'Zum Katalog', como: 'So gehst du den Weg', especies: 'Die Arten am Weg', dia: 'Art des Tages', 
    catT: 'Katalog', catP: 'Alle Arten am Weg, in der Reihenfolge des Rundgangs.', buscar: 'Nach Namen suchen', sinRes: 'Keine Art passt zu deiner Suche.', n: n => `${n} ${n === 1 ? 'Art' : 'Arten'}`, visitada: 'Besucht', 
    mapaT: 'Wegkarte', mapaP: 'Beispielskizze. Die endgültige Version nutzt den echten Geländeplan, der auch offline funktioniert.', mapaAlt: 'Schematischer Wegplan mit Stationen', entrada: 'Eingang', toca: 'Tippe auf eine Station, um ihr Blatt zu sehen.', abrir: 'Blatt öffnen', norte: 'N',
    masT: 'Mehr', idiomaT: 'Sprache', temaT: 'Darstellung', auto: 'Automatisch', claro: 'Hell', oscuro: 'Dunkel', solT: 'Sonnenmodus', solP: 'Größere Schrift und mehr Kontrast für direktes Sonnenlicht.', si: 'An', no: 'Aus',
    offT: 'Ohne Empfang nutzen', offP: 'Text, Karte und Artenblätter speichern sich beim ersten Öffnen mit Empfang selbst. Audios sind größer: speichere sie, bevor du den Weg betrittst.', offNucleo: 'Blätter, Karte und Texte sind auf diesem Gerät gespeichert.', offNoNucleo: 'Noch nichts gespeichert. Öffne den Katalog einmal mit Empfang.',
    audiosT: (i, n) => `${i} von ${n} Audios gespeichert`, btnAudiosDe: l => `Audios und Fotos speichern · ${l}`, descargando: 'Speichere …', hecho: 'Fertig. Funktioniert jetzt ohne Empfang.', errDesc: 'Nicht alles konnte gespeichert werden. Versuche es mit besserem Empfang erneut.', sinCon: 'Keine Verbindung. Gehe online, um zu speichern.', noPerm: 'Dieser Browser kann den Weg nicht speichern. Öffne ihn unter seiner eigenen Adresse.',
    instT: 'Als App installieren', instP: 'Öffne ihn wie eine App vom Startbildschirm, ohne Browserleiste.', instB: 'Installieren', instMan: 'Wähle im Browsermenü «App installieren» oder «Zum Startbildschirm hinzufügen».',
    acercaT: 'Über das Projekt', acercaP: 'Ein drei Hektar großer Weg, auf dem die Gemeinde Camupa heimische Arten pflanzt.',
    franja: 'Speichere den Weg für die Nutzung ohne Empfang.', franjaB: 'Speichern', cerrar: 'Schließen', audioNo: 'Audio nicht verfügbar', trans: 'Text', atras10: '10 Sekunden zurück', velocidad: 'Geschwindigkeit', posicion: 'Position im Audio', quitar: 'Player schließen',
    boceto: 'Entwurf, noch zu prüfen', antes: v => `Vorher: ${v} m`, asiSera: 'Umriss ausgewachsen, ohne Maßstab', ampliado: 'Vergrößert', leerMas: 'Mehr lesen', cerrarTexto: 'Text schließen',
    alturaAdulta: 'Höhe ausgewachsen', enDibujo: 'In der Zeichnung', rango: n => `heute bis ${n} Jahre`, reconocer: 'So erkennst du ihn', datos: 'Fakten',
    fotosRef: 'Referenzfotos, nicht vom Weg.', fotoRef: 'Referenzfoto, nicht vom Weg', fotoSendero: 'Foto vom Weg', porValidarFoto: 'Bestimmung laut Quelle des jeweiligen Fotos; noch zu prüfen.',
    partes: { habito: 'Ganzer Baum', raices: 'Stammfuß und Wurzeln', corteza: 'Stamm und Rinde', hoja: 'Blatt', flor: 'Blüte', fruto: 'Frucht', epifitas: 'Auf den Ästen' },
    creditosT: 'Nachweise', verCreditos: 'Nachweise ansehen', credFotos: 'Fotografien', credIlus: 'Wachstumszeichnungen', credIlusBoceto: 'Vorläufige Zeichnungen für diesen Prototyp; botanische Prüfung und endgültige Illustration stehen aus.', credLetras: 'Schriften', fuente: 'Quelle', mismaLicencia: 'Zugeschnittene oder verkleinerte Fassungen von CC-BY-SA-Werken werden unter derselben Lizenz geteilt.',
    saberes: 'Eigenes Wissen', porAcordar: 'Name des Abschnitts noch zu vereinbaren', saberesIntro: 'Was Wissensträgerinnen und Wissensträger über diesen Baum teilen möchten. Veröffentlicht wird nur, was sie erlauben.', porRecoger: 'Noch mit der Gemeinschaft zu sammeln',
    nVoces: n => `${n} ${n === 1 ? 'Stimme' : 'Stimmen'}`, vNombre: 'Name in eigener Sprache', vLengua: 'Sprache und Volk', vPron: 'Aussprache', vSaber: 'Der Baum im eigenen Wissen', vTerr: 'Verbindung zum Territorium', vUsos: 'Nutzung, soziale und kulturelle Bedeutung', vHist: 'Erzählungen', vCred: 'Wer teilt, Datum und Erlaubnis',
    escucharPron: 'Aussprache anhören', escucharRel: 'Erzählung anhören', sinGrabC: 'Keine Aufnahme', sinGrabacion: 'Noch keine Aufnahme. Veröffentlicht wird nur die echte Stimme eines Gemeinschaftsmitglieds, mit Erlaubnis. Keine synthetischen Stimmen.', leerVoz: 'Lesen, was geteilt wird', sinNombre: 'Stimme ohne Namen',
    comparte: 'Geteilt von', pronuncia: 'Gesprochen von', narra: 'Erzählt von', registra: 'Aufgezeichnet von', fecha: 'Datum', permisoP: 'Erlaubnis der Person', permisoI: 'Erlaubnis der eigenen Instanz',
    noEncontrada: 'Diese Seite gibt es nicht', noEncP: 'Vielleicht ist der QR-Code alt. Sieh dir alle Stationen des Wegs an.',
    pie: 'Beispielinhalt für den Prototyp. Daten und Texte noch mit dem Fachteam und der Gemeinde zu prüfen.'
  }
};
export const LANG_NAMES = { es: 'Español', en: 'English', de: 'Deutsch' };
export const S = { lang: 'es', T: UI.es, DATA: null, BASE: null, ILUS: {}, FOTOS: [], SABERES: null };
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
  const leer = async (f, vacio) => { try { const r = await fetch(url(f)); return r.ok ? await r.json() : vacio; } catch { return vacio; } };
  [S.ILUS, S.FOTOS, S.SABERES] = await Promise.all([leer('ilus/manifest.json', { especies: {} }), leer('fotos/fotos.json', { fotos: [] }).then(x => x.fotos || []), leer('data/saberes.json', { especies: {} })]);
}
export async function setLang(l) {
  S.lang = LANGS.includes(l) ? l : 'es'; S.T = UI[S.lang];
  if (S.lang !== 'es' && !cache[S.lang]) cache[S.lang] = await (await fetch(url(`data/${S.lang}.json`))).json();
  S.DATA = merge(S.BASE, S.lang === 'es' ? null : cache[S.lang]);
  document.documentElement.lang = S.lang; store.set('sc-lang', S.lang);
}
export const initialLang = () => { const n = (navigator.language || 'es').slice(0, 2); const s = store.get('sc-lang'); return s || (LANGS.includes(n) ? n : 'es'); };
