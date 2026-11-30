import { S, LANG_NAMES, setLang } from '../i18n.js';
import { LANGS, store, url } from '../config.js';
import * as Off from '../offline.js';

export const inst = { evento: null };
export function mas(ctx) {
  const { T } = S, tema = store.get('sc-tema') || 'auto', sol = store.get('sc-sol') === 'on';
  const op = (g, v, l, on) => `<button class="opc" data-g="${g}" data-v="${v}" aria-pressed="${on}">${l}</button>`;
  return { title: T.masT, html: `<div class="wrap"><div class="pagina-t"><h1>${T.masT}</h1></div><div class="mas">
    <section><h2>${T.idiomaT}</h2><div class="opciones">${LANGS.map(l => op('lang', l, LANG_NAMES[l], S.lang === l)).join('')}</div></section>
    <section><h2>${T.temaT}</h2><div class="opciones">${op('tema', 'auto', T.auto, tema === 'auto')}${op('tema', 'claro', T.claro, tema === 'claro')}${op('tema', 'oscuro', T.oscuro, tema === 'oscuro')}</div></section>
    <section><h2>${T.solT}</h2><p>${T.solP}</p><div class="opciones">${op('sol', 'on', T.si, sol)}${op('sol', 'off', T.no, !sol)}</div></section>
    <section id="offline"><h2>${T.offT}</h2><p>${T.offP}</p><p class="estado" id="nuc" role="status"></p><p class="estado" id="aud"></p>
      <div class="progreso" aria-hidden="true"><i id="bar"></i></div><p class="estado" id="st" role="status"></p>
      <div class="opciones"><button class="btn" id="dl">${T.btnAudiosDe(LANG_NAMES[S.lang])}</button></div></section>
    <section><h2>${T.instT}</h2><p id="instp">${T.instP}</p><div class="opciones"><button class="btn ghost" id="inst" hidden>${T.instB}</button></div></section>
    <section><h2>${T.acercaT}</h2><p>${T.acercaP}</p><p class="aviso">${S.DATA.aviso}</p><div class="opciones"><a class="btn ghost" href="${url('creditos')}" data-link>${T.verCreditos}</a></div></section></div></div>`,
  async bind(root) {
    root.querySelectorAll('.opc').forEach(b => b.onclick = async () => {
      const { g, v } = b.dataset;
      if (g === 'lang') return ctx.cambiarIdioma(v);
      if (g === 'tema') ctx.setTema(v);
      if (g === 'sol') ctx.setSol(v === 'on');
      root.querySelectorAll(`.opc[data-g="${g}"]`).forEach(x => x.setAttribute('aria-pressed', x === b));
    });
    const nuc = root.querySelector('#nuc'), aud = root.querySelector('#aud'), st = root.querySelector('#st'), bar = root.querySelector('#bar'), dl = root.querySelector('#dl');
    const urls = Off.audioUrls(), paquete = [...urls, ...Off.fotosPaquete()];
    const refresh = async () => {
      nuc.textContent = (await Off.nucleoGuardado()) ? T.offNucleo : T.offNoNucleo;
      const n = await Off.contarAudios(urls); aud.textContent = T.audiosT(n, urls.length); bar.style.width = (n / urls.length * 100) + '%';
      Off.pesoAudios(paquete).then(b => { if (b && !dl.disabled) dl.textContent = `${T.btnAudiosDe(LANG_NAMES[S.lang])} · ${(b / 1048576).toFixed(1).replace('.', S.lang === 'en' ? '.' : ',')} MB`; });
    };
    refresh();
    dl.onclick = async () => {
      if (!navigator.onLine) { st.textContent = T.sinCon; return; }
      dl.disabled = true; st.textContent = T.descargando;
      try { await Off.guardar(paquete, p => { bar.style.width = Math.round(p * 100) + '%'; }); st.textContent = T.hecho; }
      catch (err) { st.textContent = T[err.message] || T.errDesc; }
      dl.disabled = false; refresh();
    };
    const ib = root.querySelector('#inst');
    if (inst.evento) { ib.hidden = false; ib.onclick = () => inst.evento.prompt(); } else root.querySelector('#instp').textContent = T.instMan;
  } };
}
