/* ══════════════════════════════════════════════════════════════
   v310 — Parte 14 da migração React: estado e dados num lugar só.
   SirEstado junta o que antes ficava espalhado:
   - os dados do SIR (modalData e appState, de state.js);
   - o aviso de "dados novos" (antes só o evento sir:data-ready);
   - as preferências salvas no aparelho (SirStore, de store.js).
   Quem precisa saber quando os dados mudam usa SirEstado.assinar(fn).
   O evento sir:data-ready continua saindo igual, para o código antigo.
   No React, os hooks useSirDados() e useSirPreferencia(nome)
   (react/src/estado.js) leem daqui.
   ══════════════════════════════════════════════════════════════ */
const SirEstado = (function () {
  let versao = 0, ultima = 0;
  const subs = new Set();

  /* chamado pelo data-loader quando chegam dados novos */
  function avisar(detalhe) {
    versao++;
    ultima = (detalhe && detalhe.at) || Date.now();
    subs.forEach(fn => { try { fn(versao); } catch (e) { console.warn('SirEstado', e); } });
    try { window.dispatchEvent(new CustomEvent('sir:data-ready', { detail: detalhe || { at: ultima } })); } catch (e) { window._sirIgnora?.(e, 'estado:aviso'); }
  }
  function assinar(fn) { subs.add(fn); return () => { subs.delete(fn); }; }
  function foto() {
    return {
      versao, ultima,
      modalData: typeof modalData !== 'undefined' ? modalData : { ral: {}, rec: {} },
      appState: typeof appState !== 'undefined' ? appState : null
    };
  }
  const temStore = () => typeof SirStore !== 'undefined';
  return {
    avisar, assinar, foto,
    get versao() { return versao; },
    get ultima() { return ultima; },
    preferencia: nome => (temStore() ? SirStore.get(nome) : undefined),
    definir: (nome, valor) => { if (temStore()) SirStore.set(nome, valor); },
    aoMudar: (nome, fn) => (temStore() ? SirStore.on(nome, fn) : () => {})
  };
})();
window.SirEstado = SirEstado;
