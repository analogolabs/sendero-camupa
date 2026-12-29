# Backlog (el coordinador lo mantiene; orden = prioridad)

## En revisión (rama `agente/estetica-referentes`, sin fusionar: la persona aprueba viéndola)
- [x] Base sobria según referentes; Besley + Atkinson; sin logos ni créditos institucionales.
- [x] Escena por etapas con bocetos botánicos SVG (por validar), riel bajo el dibujo, edad/altura y texto sincronizados.
- [x] Fotos reales de referencia con créditos, página de créditos y uso sin señal.
- [x] «Saberes propios»: varias voces, permiso doble, audios por voz (sin contenido todavía).
- [ ] Revisión botánica de los bocetos y de la identificación de las fotos.
- [ ] Taller con sabedoras y sabedores: nombre del apartado, orden de las voces y qué se publica.
- [x] Revisión independiente atendida: inyección por nombre, regla de permisos a prueba de erratas, copias sueltas
  fuera de `dist/`, ilustración final en imagen, rótulos pisados y reproductor en teléfonos bajos.
- [ ] Ceiba a los 5 y 15 años: el follaje en penachos recuerda a una conífera; samán 3 y 4 muy parecidos.
- [ ] Revisar con botánica la foto del fruto de ceiba (Madeira: podría ser otra especie de *Ceiba*).
- [ ] En teléfonos bajos, mientras suena el audio en una ficha se oculta la barra de secciones: confirmar si se acepta.
- [ ] Probar al sol en teléfonos reales y con lector de pantalla.

## Ahora
- [ ] Probar caminando los pilotos de mapa (`/piloto/mapas/`, sin enlace ni indexación), elegir uno y confirmar con la comunidad que el recorrido puede estar a la vista. Estaciones provisionales y unión entre tramos sin grabar. Se generan desde `../proyecto/mapas/publicar.py`: no editarlos aquí.
- [ ] Probar la ficha en teléfono real (Android gama baja, a pleno sol) y anotar fallos de legibilidad y gestos.
- [x] Pantalla «Hoy» aireada: estación, nombre y científico; nombre en lengua propia en una fila; vista ampliada como protagonista; persona discreta; riel; un solo botón de escuchar y la pista de desplazamiento. Se quitó la silueta adulta «sin escala» (se apartaba de UX §3.1: otra escala junto a la regla confundía y quitaba sitio a la plántula); por confirmar con la persona.
- [ ] Confirmar si la frase de la especie (hoy solo en pantallas anchas) debe volver al teléfono, y si el aviso «sin señal» puede ir bajo la portada.
- [x] Marcas tocables sobre la ilustración (UX §3.2·5): botones reales 48×48 con nota anclada (toque/Enter fija; ratón/foco previsualizan; Esc, tocar fuera o cambiar de etapa cierran), teclado, sin romper el scroll. Las etiquetas ya no se dibujan en el lienzo. Revisadas a 360×640 y 390×844, claro/oscuro, es/de.
- [x] «Sin señal» fiable: sondeo HEAD ligero (carga, volver a la pestaña, online/offline, 20 s sin señal / 60 s con señal). Prueba funcional ya sin fallos. Pendiente: confirmar en teléfono real con modo avión.
- [x] Contrato de ilustraciones: `ilus/manifest.json` (hoy `{}`), `check` lo valida, prueba funcional vigila /ilus/.
- [x] Ilustraciones sin señal: el `habito` del manifiesto entra al precaché (identidad del catálogo, ≤120 KB c/u); hoja/fruto/flor/corteza van al «paquete completo» con el audio. Probado con una ilustración temporal (no incluida). Pendiente de producto: el botón dice «Guardar los audios» y ya suma también las láminas; ajustar el texto cuando lleguen las ilustraciones reales.

## Descubierto
- Las pruebas de capturas ahora cubren 360×640, 390×844, tablet y escritorio en claro y oscuro con una nota abierta (`node tests/capturas.mjs <carpeta>`; tarda ~7 min).
- Con «Sin señal» el encabezado oculta el nombre (queda la marca) a ≤400 px para no desbordar.
- El sondeo de red deja un error de consola (ERR_INTERNET_DISCONNECTED) cada 20 s sin señal; inevitable con fetch, la prueba lo ignora solo en la ventana offline.

## Siguiente
- [ ] Sincronía opcional audio–etapas («Seguir la narración»).
- [x] Ficha en teléfono a pantalla completa: sin cabecera ni barra inferior mientras crece, árbol continuo con el dedo (en reposo, etapa exacta), texto en la franja de tierra y foto de borde a borde. Falta probar en un Android real y resolver el teléfono horizontal.
- [ ] Plano real del predio (SVG) y coordenadas de estaciones.
- [ ] Piloto del mapa satelital en `/piloto/` (página aparte, sin enlace desde el catálogo; MapLibre alojado en `src/piloto/maplibre/`; imagen de Esri, necesita señal). Falta: track GPX/KML real, confirmar el centro (hoy aproximado) y decidir si pasa a la portada.
- [ ] Filtros por porte/recorrido (activos con más de 12 especies) y versión impresa de la ficha.
- [x] Auditoría de accesibilidad automática: contraste WCAG de los tokens claro, oscuro, sol y sol+oscuro: todos cumplen (tinta ≥ 12,7:1; tierra ≥ 7,2:1; texto acento ≥ 5,1:1; foco ≥ 7:1). Nombres accesibles, `lang` por idioma, `h1`, `main` y orden de foco correctos en inicio, catálogo, mapa, Más y ficha. Objetivos de 48 px en riel, Escuchar, botones del pie, mini-reproductor y franja. Pendiente: lector de pantalla real (VoiceOver/TalkBack).
- [x] Rendimiento medido (Chromium headless sin GPU, CPU 6×, 3G rápida, ficha en 360×640 y 390×844): JS 36 KB gzip sin minificar (presupuesto 60 KB: cumple; CSS 9 KB, datos 11 KB, fuentes 304 KB), ficha pide ≈530 KB sin comprimir en 23 peticiones, primer pintado ≈0,87 s, escena e interactivo ≈3,2–3,6 s. Desplazamiento: 9–16 ms por cuadro (60 fps) hasta el 60 % del recorrido; en el árbol adulto (último 35 %) llegaba a 66–580 ms por cuadro (cuello: raster del lienzo, no JS). Se añadió degradación automática (1× y mitad de hojas): mediana del tramo final 582→60 ms (samán 360) y 107→17 ms (ceiba 390).
- [ ] Rendimiento pendiente: en samán 360×640 el tramo final aún promedia ~60 ms por cuadro con CPU 6× sin GPU (no hay 60 fps); hay que medir en un Android real con GPU. Ideas si hace falta: precalcular las hojas en un lienzo aparte y estamparlo, o dibujar solo el delta. Minificar JS bajaría ~36→~22 KB (no necesario).
- [x] (resuelto en la rama en revisión) Accesibilidad: el riel de edad medía 48×37 px a 360×640 (5 botones no caben en 184 px de alto) y queda sin separación; el selector ES/EN/DE mide 44×48 (a 360 px no cabe más sin sacar el indicador de red). Decisión de diseño: ¿riel de 3 puntos/compacto o más alto de escena en teléfonos bajos?
- [ ] Accesibilidad (baja): enlace «Saltar al contenido» mide 44 px de alto al enfocarse; probar con VoiceOver/TalkBack (la nota de marca se anuncia como parte del nombre del botón; no hay región viva); los nombres científicos no llevan `lang="la"`.

## Bloqueado por decisión humana
- Nombre definitivo del catálogo, logos PNUD/ASMUPROPAZ/CAMUPA y dominio (antes de imprimir QR).
- Textos y datos reales validados por el equipo técnico y la comunidad.
- Ilustraciones finales (plan de producción).
