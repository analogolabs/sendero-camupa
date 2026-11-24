# Pruebas en navegador real (sin dependencias fijas)

    npm i --no-save playwright-core            # una vez; no se añade al proyecto
    export CHROME_PATH="/ruta/a/chrome-o-chromium"
    npm run dev &                                # servidor en :4173
    node tests/funcional.mjs                     # flujos: QR, riel, audio, idioma, tema, sin red, movimiento reducido
    node tests/capturas.mjs <carpeta-de-salida>  # capturas móvil / tablet / escritorio para revisar a ojo

Limitación conocida: «Sin señal» tras recargar sin red falla solo en la emulación (navigator.onLine sigue en true).
