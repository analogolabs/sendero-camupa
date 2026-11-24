# Ilustraciones finales

El catálogo busca cada ilustración por **nombre de archivo** y la muestra si figura en el manifiesto (ver abajo); si no, queda la maqueta.
No hay que tocar código ni datos, solo el manifiesto.

    ilus/<id-de-especie>/<tipo>.webp      (y opcional .avif, @2x)

| tipo     | proporción | uso |
|----------|-----------|-----|
| `habito` | 4:5       | árbol completo (tarjetas del catálogo) |
| `hoja`, `fruto`, `flor` | 1:1 | láminas de detalle |
| `corteza`| 3:2       | detalle |

Requisitos (resumen; ver `catalogo-direccion/02-direccion-visual-movimiento.md` §3.3): fondo transparente,
1200 px de ancho (1×) y 2400 px (2×), ≤ 120 KB, una tinta principal `#1F1A14`, rótulos NO horneados en la imagen,
5 etapas de crecimiento con el mismo encuadre y suelo.

## Manifiesto (`ilus/manifest.json`)

Para no llenar la consola de errores 404, la app **solo pide las imágenes que figuran en `src/ilus/manifest.json`**
(se descarga una vez al arrancar y va en el precaché, así que también funciona sin señal). Hoy es `{}`: todas las
especies muestran la maqueta. Formato: especie → lista de tipos disponibles.

    {
      "ceiba": ["habito", "hoja"],
      "saman": ["habito"]
    }

Al entregar una ilustración: copiar el `.webp` a `src/ilus/<especie>/<tipo>.webp` **y** añadir su tipo al manifiesto.
`npm run check` falla si el manifiesto menciona una especie inexistente o un archivo que no está. Si el manifiesto
falta o no se puede leer, la app sigue con las maquetas.
