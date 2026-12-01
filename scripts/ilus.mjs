import { existsSync } from 'node:fs';
import { join } from 'node:path';
/* archivo de una etapa: si hay varios formatos gana el entregable final (webp, png) sobre el boceto (svg) */
export const archivoEtapa = (dir, especie, n) => ['webp', 'png', 'svg'].map(x => `${especie}_etapa-${n}.${x}`).find(f => existsSync(join(dir, f))) || null;
