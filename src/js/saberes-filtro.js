/* Regla única de publicación de los saberes: solo sale lo que autorizan la persona Y la instancia propia.
   La usan build.mjs (lo no autorizado ni siquiera llega a dist/), check.mjs y las pruebas. Sin DOM ni dependencias. */
export const ITEMS = ['nombre', 'pronunciacion', 'saber', 'territorio', 'usos', 'historia-texto', 'historia-voz'];
const SI = ['autoriza', 'en-parte'];
const FECHA = /^\d{4}-\d{2}-\d{2}$/;

const texto = v => typeof v === 'string' ? v.trim() : '';
/* texto traducible: {es,en,de} sin entradas vacías (una cadena suelta se toma como español) */
export function tr(v) {
  if (typeof v === 'string') return v.trim() ? { es: v.trim() } : null;
  const o = Object.fromEntries(['es', 'en', 'de'].filter(l => texto(v?.[l])).map(l => [l, v[l].trim()]));
  return Object.keys(o).length ? o : null;
}
/* qué elementos puede publicar la web para una voz */
export function autorizados(voz) {
  const p = voz?.permiso, a = p?.persona, b = p?.instancia;
  if (!p || p.retirado || !a || !b) return [];
  if (![a, b].every(x => SI.includes(x.decision) && FECHA.test(x.fecha || '') && Array.isArray(x.web))) return [];
  if (!texto(b.nombre)) return [];
  const no = new Set(voz.restringido || []);
  return ITEMS.filter(i => a.web.includes(i) && b.web.includes(i) && !no.has(i));
}
/* qué elementos trae escritos una voz, esté o no autorizado */
export function presentes(v) {
  const r = v.relatos || [];
  return [
    (texto(v.nombre_propio?.texto) || tr(v.nombre_propio?.significado)) && 'nombre',
    texto(v.pronunciacion?.audio) && 'pronunciacion',
    tr(v.saber) && 'saber', tr(v.territorio) && 'territorio', tr(v.usos) && 'usos',
    r.some(x => texto(x.texto_propio) || tr(x.traduccion)) && 'historia-texto',
    r.some(x => texto(x.audio)) && 'historia-voz'
  ].filter(Boolean);
}
export function vozPublica(v) {
  const ok = new Set(autorizados(v).filter(i => presentes(v).includes(i)));
  if (!ok.size) return null;
  const como = v.sabedor?.como_aparece || 'sin-nombre';
  const lengua = { nombre: texto(v.lengua?.nombre), etiqueta: texto(v.lengua?.etiqueta) || 'und' };
  const relatos = (v.relatos || []).map((r, i) => {
    const t = ok.has('historia-texto'), a = ok.has('historia-voz') && texto(r.audio);
    const o = { id: texto(r.id) || `r${i + 1}`, titulo: t || a ? tr(r.titulo) : null,
      texto_propio: t ? texto(r.texto_propio) : '', traduccion: t ? tr(r.traduccion) : null,
      audio: a ? r.audio.trim() : '', narra: a ? texto(r.narra) : '' };
    return o.texto_propio || o.traduccion || o.audio ? o : null;
  }).filter(Boolean);
  return {
    id: texto(v.id),
    sabedor: como === 'nombre' ? texto(v.sabedor?.nombre) : '',
    pueblo: como === 'nombre' || como === 'pueblo' ? texto(v.pueblo) : '',
    lengua,
    nombre: ok.has('nombre') ? texto(v.nombre_propio?.texto) : '',
    significado: ok.has('nombre') ? tr(v.nombre_propio?.significado) : null,
    pronunciacion: ok.has('pronunciacion') ? { audio: v.pronunciacion.audio.trim(), pronuncia: texto(v.pronunciacion.pronuncia) } : null,
    saber: ok.has('saber') ? tr(v.saber) : null,
    territorio: ok.has('territorio') ? tr(v.territorio) : null,
    usos: ok.has('usos') ? tr(v.usos) : null,
    relatos,
    registro: { quien: texto(v.registro?.quien), fecha: texto(v.registro?.fecha) },
    permiso: { persona: v.permiso.persona.fecha, instancia: { nombre: v.permiso.instancia.nombre.trim(), fecha: v.permiso.instancia.fecha } }
  };
}
/* El orden de las voces es el de los datos: ninguna se destaca por defecto. */
export function publicar(datos) {
  return {
    apartado: datos?.apartado || {},
    especies: Object.fromEntries(Object.entries(datos?.especies || {}).map(([id, voces]) => [id, (voces || []).map(vozPublica).filter(Boolean)]))
  };
}
export const audiosDeVoces = voces => (voces || []).flatMap(v => [v.pronunciacion?.audio, ...v.relatos.map(r => r.audio)]).filter(Boolean);
