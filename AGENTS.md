# Catálogo del sendero · reglas para agentes

Proyecto estático (sin servidor, sin dependencias de ejecución). Lee `README.md` y `../catalogo-direccion/` (UX y diseño) antes de cambiar nada.

## Roles
- **coordinador** (`.claude/agents/coordinador.md`): ordena el `BACKLOG.md`, delega, revisa, valida y publica. Único que hace push.
- **ux**: navegación, flujos, accesibilidad, comportamiento por dispositivo.
- **diseno**: sistema visual, tipografía, movimiento, maquetas de ilustración.
- **revisor**: revisa con ojos nuevos (sin ver el razonamiento de quien construyó) y prueba en navegador.

## Flujo
1. Una rama por tarea: `agente/<tema>` desde `main`. Nunca trabajar sobre `main`.
2. Antes de pedir revisión: `npm run check && npm run build` y `node tests/funcional.mjs` sin fallos nuevos.
3. Todo cambio visual lleva capturas antes/después (móvil 390, tablet 1180×820, escritorio 1366×800, claro y oscuro).
4. El revisor revisa la rama; el coordinador fusiona (`--no-ff`) a `main` y, si existe remoto (`git remote` no vacío), empuja `main` y la rama sin pedir permiso por tarea. Si no hay remoto, trabaja y fusiona solo en local (estado actual).
5. Commits pequeños en español, mensaje que explique el porqué.

## Límites (no negociables)
- No publicar ni cambiar el dominio, ni imprimir QR, sin orden expresa de la persona responsable.
- No inventar datos científicos, cifras ni textos de la comunidad: lo que falte se marca «por validar».
- No subir secretos, `.env`, datos reales ni credenciales. No ejecutar workflows de Actions (solo a mano, por el cupo gratuito).
- No añadir dependencias de ejecución ni librerías de animación sin aprobación (ver §6 de la dirección visual).
- No reescribir historia (`push --force`, `reset --hard`) en ramas compartidas.
- Detenerse y preguntar si: una decisión es de producto/contenido, algo es irreversible, o dos revisiones se contradicen.
