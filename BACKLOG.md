# Backlog (el coordinador lo mantiene; orden = prioridad)

## Ahora
- [ ] Probar la ficha en teléfono real (Android gama baja, a pleno sol) y anotar fallos de legibilidad y gestos.
- [x] Silueta fantasma del adulto en «Hoy» (UX §3.1): hecha (tinta ~12 %, se desvanece al pasar a la etapa 2; sin escena en movimiento reducido).
- [ ] Marcas tocables sobre la ilustración.
- [x] «Sin señal» fiable: sondeo HEAD ligero (carga, volver a la pestaña, online/offline, 20 s sin señal / 60 s con señal). Prueba funcional ya sin fallos. Pendiente: confirmar en teléfono real con modo avión.
- [x] Contrato de ilustraciones: `ilus/manifest.json` (hoy `{}`), `check` lo valida, prueba funcional vigila /ilus/.
- [ ] Las `.webp` listadas en el manifiesto no entran al precaché ni al «paquete completo» (solo audio): decidir/implementar antes de recibir ilustraciones, o no funcionarán sin señal.

## Descubierto
- Con la silueta fantasma, la copa adulta ocupa casi toda la escena en móvil; si en el teléfono real estorba a la legibilidad de marcas, bajar opacidad en `ghostAlpha()` (tree.js).
- El sondeo de red deja un error de consola (ERR_INTERNET_DISCONNECTED) cada 20 s sin señal; inevitable con fetch, la prueba lo ignora solo en la ventana offline.

## Siguiente
- [ ] Sincronía opcional audio–etapas («Seguir la narración»).
- [ ] Plano real del predio (SVG) y coordenadas de estaciones.
- [ ] Filtros por porte/recorrido (activos con más de 12 especies) y versión impresa de la ficha.
- [ ] Revisión de accesibilidad con lector de pantalla (VoiceOver/TalkBack) y contraste del modo oscuro.
- [ ] Rendimiento: medir con CPU 6× y perfil «Moto G Power»; presupuesto de JS < 60 KB gzip.

## Bloqueado por decisión humana
- Nombre definitivo del catálogo, logos PNUD/ASMUPROPAZ/CAMUPA y dominio (antes de imprimir QR).
- Textos y datos reales validados por el equipo técnico y la comunidad.
- Ilustraciones finales (encargo).
