# Catálogo digital del sendero (Camupa)

Sitio **estático** (HTML, CSS y JS nativos; sin servidor, sin dependencias de ejecución). Funciona en móvil, tablet y
escritorio, en español, inglés y alemán, y **sin señal** una vez guardado (PWA). Dirección de diseño: «El pliego» en versión sobria
(ver `../catalogo-direccion/`). Por ahora la interfaz no lleva logos ni créditos institucionales.

## Usar en local

    npm run dev        # http://localhost:4173  (reconstruye al guardar)
    npm run check      # verifica datos, traducciones, audios, ilustraciones, créditos de fotos y permisos
    npm run build      # genera dist/

Necesita Node ≥ 20. No hay `npm install`.

## Cómo está hecho

    src/index.html          cáscara única (se copia a cada ruta limpia al construir)
    src/css/main.css        sistema de diseño: tokens, tema claro/oscuro/sol, componentes, movimiento
    src/js/main.js          arranque, router con rutas limpias y View Transitions, tema, red
    src/js/views/*.js       inicio, catálogo, ficha de especie, mapa, más
    src/js/escena.js        escena de crecimiento por etapas: ilustración, regla, persona de 1,70 m y marcas
    src/js/player.js        reproductor único (narración y voces en lengua propia) con memoria de posición
    src/js/saberes-filtro.js  regla de publicación de los saberes (build, check y pruebas)
    src/ilus/               ilustraciones de crecimiento y su manifiesto (ver src/ilus/README.md)
    src/fotos/              fotografías con fotos.json y CREDITOS.md
    src/sw.js               service worker (precaché automático + paquete de audios)
    src/data/*.json         contenido: especies (es) y traducciones (en, de)
    scripts/build.mjs       construye dist/, genera una página por ruta, versiona el caché

URLs: `/`, `/catalogo/`, `/mapa/`, `/mas/`, `/creditos/`, `/e/<especie>/?est=N` (esta última es la del código QR; no cambia
aunque se agreguen idiomas o se rediseñe).

## Publicar sin servidor

**GitHub Pages** (gratis):
1. Subir esta carpeta a un repositorio. En *Settings → Pages* elegir *Source: GitHub Actions*.
2. *Actions → Publicar → Run workflow* (solo se ejecuta a mano).
3. Dominio propio: comprarlo, en *Settings → Pages* escribirlo en *Custom domain* y crear en el DNS un registro
   `CNAME` hacia `<usuario>.github.io`. En *Settings → Variables* definir `CNAME=su.dominio.org` y dejar `BASE_PATH` vacío.
   Sin dominio propio (`usuario.github.io/repo/`): `BASE_PATH=/repo/`.

Cualquier otro hosting estático sirve igual (Cloudflare Pages, Netlify): publicar el contenido de `dist/`.
**Importante:** definir el dominio definitivo **antes de imprimir los QR**.

## Letras

**Besley** (títulos y nombres científicos) y **Atkinson Hyperlegible Next** (lectura e interfaz, diseñada para baja
visión). Ambas OFL 1.1, alojadas en `src/fonts/` con su licencia; 110 KB. Se eligieron entre las parejas investigadas en
`../catalogo-direccion/tipografia/` (T2·4 / T1·2): la clarendon conserva la calidez de la versión anterior y la palo seco
se lee al sol. Su cero lleva barra: es un rasgo de Atkinson.

El texto **en lengua propia** usa `fonts/propia.woff2`, un subconjunto de Gentium Book Plus (OFL; renombrado
«Sendero Propia» porque la licencia reserva el nombre). Comprobado en su mapa de caracteres: saltillo (Ꞌ ꞌ), apóstrofos
modificadores (ʼ ʹ ʻ), oclusiva glotal (ʔ ˀ), nasales (ã ẽ ĩ õ ũ), barradas (ɨ ʉ ƚ ɫ), ŋ ɲ ɛ ɔ ə ʃ, superíndices (ʰ ʷ ʲ) y
diacríticos combinados con anclaje (`mark`, `mkmk`). Atkinson y Besley **no** cubren la mayoría de esos signos: no usar
texto en lengua propia fuera de los campos previstos. Una escritura no latina necesitaría otra letra. Antes de publicar,
revisar cada nombre en pantalla con quien lo comparte.

## Agregar una especie

1. Añadirla a `src/data/especies.json` (copiar una existente), con `reconocer` (foto y «qué mirar»), y sus traducciones a
   `en.json` y `de.json`; y una lista vacía en `src/data/saberes.json`.
2. Añadir el audio a `src/audio/` (AAC mono: `afconvert -f m4af -d aac -b 40000 -c 1 in.wav out.m4a`).
3. Cinco ilustraciones y su entrada en `src/ilus/manifest.json`; fotos con crédito en `src/fotos/`.
4. `npm run check`. El catálogo, el mapa, el QR (`/e/<id>/`) y el caché se actualizan solos. Con más de 12 especies
   aparece la búsqueda (`config.umbralFiltros`).

## Ilustraciones

Ver `src/ilus/README.md`. Hoy son **bocetos provisionales por validar** (la interfaz lo dice); la ilustración final
entra reemplazando `src/ilus/<especie>_etapa-N.*` y ajustando `ppm`, `caja` y `marcas` en el manifiesto.

## Fotografías (ruta única: `src/fotos/`)

Por cada foto: `src/fotos/<especie>-<tipo>-480.webp` (≤ 60 KB) y `-960.webp` (≤ 120 KB), 4:3 (`habito` puede ser 4:5; en `fotos.json`, `ancho` y `alto` son los reales del archivo grande), sin metadatos; una entrada
en `fotos.json` y una fila en `CREDITOS.md`. Tipos: `habito`, `hoja`, `flor`, `fruto`, `corteza`, `raices`, `epifitas`
(para uno nuevo, añadir su nombre en `partes` de `js/i18n.js`). Solo CC0, dominio público, CC BY o CC BY-SA; una foto
propia del proyecto lleva `"del_sendero": true`, `autor`, `licencia` (la acordada) y `permiso` (referencia de la
autorización). En la ficha se muestran las listadas en `reconocer`; la de cada etapa con `detalle` aparece en la escena.
`npm run check` falla si hay una foto sin crédito.

## Agregar saberes y voces

**Antes**: taller y ficha de saberes (`../catalogo-direccion/encargo/ficha-de-saberes.md`). Nada se inventa, no se usan
voces sintéticas y **no se guarda en el repositorio nada sin autorización ni saberes sagrados o reservados** (si el
repositorio se publica, todo lo que contiene queda a la vista, aunque la web no lo muestre).

Cada voz es un objeto en `src/data/saberes.json` → `especies.<id>` (lista; **el orden de la lista es el orden en
pantalla**, acordado para no jerarquizar pueblos). Esquema (los `<…>` se reemplazan; todo campo sin dato se omite):

```json
{
  "id": "ceiba-voz-01",
  "sabedor": { "nombre": "<como quiera aparecer>", "como_aparece": "nombre | pueblo | sin-nombre" },
  "pueblo": "<como quiera nombrarlo>",
  "lengua": { "nombre": "<como quiera nombrarla>", "etiqueta": "<código BCP 47; «und» si no hay>" },
  "nombre_propio": { "texto": "<con la escritura que indique>", "significado": { "es": "", "en": "", "de": "" } },
  "pronunciacion": { "audio": "audio/propia/ceiba-voz-01-nombre.m4a", "pronuncia": "<quién pronuncia>" },
  "saber": { "es": "" },
  "territorio": { "es": "" },
  "usos": { "es": "" },
  "relatos": [ { "id": "r1", "titulo": { "es": "" }, "texto_propio": "", "traduccion": { "es": "" },
                 "audio": "audio/propia/ceiba-voz-01-relato.m4a", "narra": "" } ],
  "registro": { "quien": "<quién registra>", "fecha": "AAAA-MM-DD" },
  "restringido": [],
  "permiso": {
    "persona":   { "decision": "autoriza | en-parte | no | pendiente", "fecha": "AAAA-MM-DD", "web": ["nombre"] },
    "instancia": { "decision": "autoriza | en-parte | no | pendiente", "fecha": "AAAA-MM-DD", "web": ["nombre"], "nombre": "<instancia propia>" },
    "retirado": null
  }
}
```

Regla de publicación: un elemento sale **solo si** está en `web` de la persona **y** de la instancia, ambas con
`decision` «autoriza» o «en-parte» y con fecha, no está en `restringido` y no hay `retirado`. Elementos: `nombre`
(nombre propio y significado), `pronunciacion`, `saber`, `territorio`, `usos`, `historia-texto`, `historia-voz`. La ficha
de consentimiento agrupa «descripción y conexión con el territorio»: marcar `saber` y `territorio` según lo respondido.
Ante la duda no se publica **nada** de la voz: clave desconocida o mal escrita, `retirado` fuera de `permiso`, un
valor de `restringido` que no sea un elemento de la lista, o una fecha imposible o futura (`check` lo marca como error).
Con `como_aparece` «pueblo» no sale el nombre de la persona; con «sin-nombre» no salen nombre, pueblo ni lengua
(`pronuncia`, `narra` y `quien` se escriben tal como esas personas quieran aparecer, o se dejan vacíos). `build` no copia a `dist/` el
texto ni los audios no autorizados; `check` avisa (⚠) de cada contenido sin permiso.

Audios: AAC mono en `src/audio/propia/` (conservar los originales fuera del repositorio). El texto en lengua propia lleva
su `lang`; las traducciones pueden estar en es, en y de (si falta una se muestra la que haya, marcada con su idioma).
Nombre del apartado: `apartado.nombre` por idioma; poner `"acordado": true` cuando se decida. Probar con
`node tests/saberes.mjs` (genera datos ficticios en una carpeta temporal).

Retirar un permiso: poner `"retirado": "AAAA-MM-DD"` dentro de `permiso` (o borrar la voz y sus audios), construir y
publicar. `saberes.json` se pide primero a la red, así que en los teléfonos deja de verse la primera vez que abran el
catálogo con señal; el audio guardado se borra cuando el teléfono instala la versión nueva (esa visita o la siguiente).
Quien no vuelva a conectarse conserva su copia.

## Pendiente (siguiente ronda)

- Ilustraciones finales y revisión botánica; fotos propias del sendero (hojas de samán plegadas, orquídeas y bromelias).
- Plano real del predio (hoy esquemático) y coordenadas de cada estación.
- Sincronía audio–etapas («Seguir la narración»).
- Filtros por porte/recorrido (se activan con más de 12 especies), versión impresa de la ficha.
- Nombre definitivo del catálogo; si más adelante se incluyen logos o créditos institucionales, con autorización.
- Contenido de ejemplo: todos los textos y datos están por validar con el equipo técnico y la comunidad.
