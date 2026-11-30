# Ilustraciones de crecimiento (5 etapas por especie)

Hoy son **bocetos provisionales en SVG, «por validar»**. La ilustración final los sustituye **reemplazando archivos**
(más la escala, la caja y los puntos de marca en `manifest.json`). No hay que tocar código.
Mismo contrato que `../catalogo-direccion/encargo/plan-de-produccion.md` (§4). Las fotos de detalle van aparte, en
`src/fotos/` (ver `src/fotos/CREDITOS.md` y el README del proyecto), no en esta carpeta.

## Archivos

    src/ilus/<especie>_etapa-<1..5>.<svg | webp | png>        p. ej.  ceiba_etapa-1.svg

Si hay varios formatos de una etapa, gana `webp`, luego `png`, luego `svg` (el boceto puede quedarse o borrarse).
`npm run build` detecta la extensión y la escribe en `dist/ilus/manifest.json`.

## Lienzo común (las 10 piezas)

| dato | valor |
|---|---|
| Lienzo | 4:5, **3840 × 4800** unidades (el SVG usa `viewBox="0 0 3840 4800"`) |
| Línea de suelo | y = **4416** (92 % desde arriba); el pie del tronco se apoya ahí |
| Eje del tronco | x = **1920** |
| Márgenes | libres ≥ 8 % arriba y a los lados (nada con x < 307, x > 3533 o y < 384) |
| Bajo el suelo | solo raíces (y de 4416 a 4800) |
| Fondo | transparente; sin suelo, paisaje, regla, persona, textos ni firma |

La imagen puede entregarse a cualquier tamaño en píxeles **con la misma proporción 4:5**. Todas las coordenadas del
manifiesto se expresan siempre en unidades del lienzo de 3840 × 4800. Para web: WebP o PNG de 960 × 1200 y ≤ 150 KB
(`check` rechaza archivos más pesados: optimizar el PNG de entrega antes de copiarlo).

Cada etapa se dibuja **a la escala que mejor aproveche el lienzo**; la aplicación la reescala con `ppm`.

## `manifest.json`

    {
      "lienzo": { "ancho": 3840, "alto": 4800, "suelo": 4416, "eje": 1920 },
      "especies": {
        "ceiba": {
          "estado": "boceto",
          "etapas": [
            { "ppm": 8500, "caja": [700, 1016, 3140, 4700], "marcas": [[1920, 1300], [1900, 4600]] }
          ]
        }
      }
    }

- `estado`: `"boceto"` (la interfaz muestra «Boceto por validar») o `"final"`.
- `etapas`: en el orden de `data/especies.json`, una por etapa.
- `ppm`: **unidades del lienzo por metro**. La altura sobre el suelo del dibujo debe ser `altura × ppm`
  (altura de la etapa en `especies.json`): es decir, el punto más alto queda en `y = 4416 − altura × ppm`.
- `caja`: `[x0, y0, x1, y1]`, rectángulo que encierra todo lo dibujado. La aplicación encuadra con él.
- `marcas`: un punto `[x, y]` por cada marca de esa etapa en `especies.json`, en el mismo orden, sobre el rasgo.

## SVG (bocetos y finales vectoriales)

Se incrusta en la página para adaptarse a claro, oscuro y modo sol. Por eso:

- Sin `<script>`, `<style>`, `<image>`, `<text>`, `id`, referencias externas ni manejadores `on…`.
- Capas: `<g data-capa="raices">`, `<g data-capa="tronco">`, `<g data-capa="copa">`, `<g data-capa="detalles">`.
- Color solo por **clases** (con el mismo color claro como atributo de respaldo, para verlo fuera de la app):

| clase | uso | respaldo |
|---|---|---|
| `t` | tronco y ramas (relleno) | `#B9A787` |
| `ts` | sombra del tronco | `#8C7A5E` |
| `h` | follaje (relleno) | `#6F8F55` |
| `hs` | follaje en sombra | `#4C6B3C` |
| `a` | acento de la especie: flor, fibra | ceiba `#EFE3C8`, samán `#C2567E` |
| `r` | raíces bajo tierra (relleno o trazo) | `#9A7A52` |
| `l` | solo línea (`fill="none"`) | trazo `#2A2118` |
| `i` | tinta rellena (detalle oscuro) | `#2A2118` |

- Línea: `stroke="#2A2118"`, `vector-effect="non-scaling-stroke"` y `stroke-width` en píxeles de pantalla (0,7 a 1,6).
  Las raíces trazadas como línea usan `class="r"` con `fill="none"`.
- Peso ≤ 150 KB por archivo.

## Si la ilustración final es una imagen (WebP/PNG)

La tinta oscura no se lee sobre fondo oscuro: en tema oscuro la escena de esa especie conserva un fondo claro.
