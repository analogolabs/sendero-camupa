import { S } from '../i18n.js';
import { url } from '../config.js';
import { esc, fotoImg } from '../ui.js';
import { esBoceto } from '../escena.js';

export function creditos() {
  const { T, DATA } = S, F = S.FOTOS || [], nombre = id => DATA.especies.find(e => e.id === id)?.nombre || id;
  const enlace = (h, t) => h ? `<a href="${esc(h)}" target="_blank" rel="noopener">${esc(t)}</a>` : esc(t);
  return { title: T.creditosT, html: `<div class="wrap">
    <div class="pagina-t"><h1>${T.creditosT}</h1><p>${T.fotosRef}</p></div>
    <section class="modulo"><h2>${T.credFotos}</h2><ul class="creditos-l">${F.map(f => `<li id="foto-${esc(f.id)}">${fotoImg(f, `${nombre(f.especie)}: ${T.partes[f.tipo] || f.tipo}`, '120px')}
      <div><b>${nombre(f.especie)} · ${T.partes[f.tipo] || f.tipo}</b><p>${esc(f.autor)} · ${enlace(f.licencia_url, f.licencia)}</p><p>${enlace(f.fuente, T.fuente)}${f.cambios ? ` · <span lang="es">${esc(f.cambios)}</span>` : ''}</p></div></li>`).join('')}</ul>
      <p class="aviso">${T.mismaLicencia}</p></section>
    <section class="modulo"><h2>${T.credIlus}</h2><p>${DATA.especies.some(e => esBoceto(e.id)) ? T.credIlusBoceto : T.credIlus}</p></section>
    <section class="modulo"><h2>${T.credLetras}</h2><ul class="creditos-t">${[['Besley', 'Besley-OFL.txt'], ['Atkinson Hyperlegible Next', 'AtkinsonHyperlegibleNext-OFL.txt'], ['Sendero Propia (subconjunto de Gentium Book Plus)', 'Propia-OFL.txt']].map(([n, f]) => `<li><a href="${url('fonts/' + f)}" target="_blank" rel="noopener">${n} · SIL OFL 1.1</a></li>`).join('')}</ul></section>
  </div>`, bind: () => {} };
}
