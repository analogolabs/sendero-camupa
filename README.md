# Catálogo digital del sendero · PNUD · ASMUPROPAZ · CAMUPA

Sitio **estático** (HTML, CSS y JS nativos; sin servidor, sin dependencias de ejecución). Funciona en móvil, tablet y
escritorio, en español, inglés y alemán, y **sin señal** una vez guardado (PWA). Dirección de diseño: «El pliego»
(ver `../catalogo-direccion/`).

## Usar en local

    npm run dev        # http://localhost:4173  (reconstruye al guardar)
    npm run check      # verifica datos, traducciones y audios
    npm run build      # genera dist/

Necesita Node ≥ 20. No hay `npm install`.

## Cómo está hecho

    src/index.html          cáscara única (se copia a cada ruta limpia al construir)
    src/css/main.css        sistema de diseño: tokens, tema claro/oscuro/sol, componentes, movimiento
    src/js/main.js          arranque, router con rutas limpias y View Transitions, tema, red
    src/js/views/*.js       inicio, catálogo, ficha de especie, mapa, más
    src/js/tree.js          maqueta de la ilustración (canvas) y su crecimiento por scroll
    src/js/player.js        reproductor único con memoria de posición
    src/sw.js               service worker (precaché automático + paquete de audios)
    src/data/*.json         contenido: especies (es) y traducciones (en, de)
    scripts/build.mjs       construye dist/, genera una página por ruta, versiona el caché

URLs: `/`, `/catalogo/`, `/mapa/`, `/mas/`, `/e/<especie>/?est=N` (esta última es la del código QR; no cambia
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

## Agregar una especie

1. Añadirla a `src/data/especies.json` (copiar una existente) y sus traducciones a `en.json` y `de.json`.
2. Añadir el audio a `src/audio/` (AAC mono: `afconvert -f m4af -d aac -b 40000 -c 1 in.wav out.m4a`).
3. `npm run check`. El catálogo, el mapa, el QR (`/e/<id>/`) y el caché se actualizan solos. Con más de 12 especies
   aparece la búsqueda (`config.umbralFiltros`).

## Ilustraciones

Ver `src/ilus/README.md`. Hoy el árbol que crece es una **maqueta** dibujada por código; las ilustraciones finales
la sustituirán por nombre de archivo.

## Pendiente (siguiente ronda)

- Ilustraciones reales y 5 siluetas de etapa; cartela «Ilustración por encargar» en las maquetas.
- Plano real del predio (hoy esquemático) y coordenadas de cada estación.
- Marcas tocables sobre la ilustración, sincronía audio–etapas y silueta fantasma del adulto en «Hoy».
- Filtros por porte/recorrido (se activan con más de 12 especies), versión impresa de la ficha.
- Nombre definitivo del catálogo y logos de PNUD, ASMUPROPAZ y CAMUPA.
- Contenido de ejemplo: todos los textos y datos están por validar con el equipo técnico y la comunidad.
