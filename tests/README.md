# Pruebas en navegador real (sin dependencias fijas)

    npm i --no-save playwright-core            # una vez; no se añade al proyecto
    export CHROME_PATH="/ruta/a/chrome-o-chromium"
    npm run dev &                                # servidor en :4173
    node tests/funcional.mjs                     # flujos: QR, riel, audio, idioma, tema, sin red, movimiento reducido
    node tests/saberes.mjs [carpeta]             # permisos y pantalla de saberes con 0, 1, 2 y 6 voces (usa su propio servidor)
    node tests/capturas.mjs <carpeta-de-salida>  # capturas móvil / tablet / escritorio para revisar a ojo

Nota: en la emulación de Playwright `navigator.onLine` sigue en true sin red; la prueba de «Sin señal» comprueba que el indicador se confirme con la petición ligera. Los errores de red del propio sondeo (ERR_INTERNET_DISCONNECTED) se ignoran a propósito.
