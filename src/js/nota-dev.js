/* ══════════════════════════════════════════════════════════════
   v384 — Visual novo do rodapé do ticket (teste, só Desenvolvedor)
   - Classe <html class="sir-dev-ui"> liga o visual novo (CSS em acionamento.css).
   - "+ Nota": a caixa de escrever abre ACIMA dos botões, que descem.
   ══════════════════════════════════════════════════════════════ */
(function () {
  const ok = () => typeof sirNivel === 'function' && sirNivel() === 'dev';
  const marca = () => document.documentElement.classList.toggle('sir-dev-ui', ok());
  marca();
  document.addEventListener('DOMContentLoaded', marca);
  setInterval(marca, 2000);

  let celPendente = null;
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('td.obs-cell .tk-rodape .btn-add-obs');
    celPendente = b && ok() ? b.closest('td.obs-cell') : null;
  }, true);
  /* depois que o "+ Nota" abre a caixa, ela vai para cima dos botões e anima */
  document.addEventListener('click', () => {
    const cel = celPendente; celPendente = null;
    if (!cel) return;
    setTimeout(() => {
      const w = cel.querySelector('.obs-input-wrap'), rod = cel.querySelector('.tk-rodape');
      if (!w || !rod) return;
      rod.before(w);
      w.classList.add('nota-abrindo');
      w.querySelector('.obs-input')?.focus({ preventScroll: true });
    }, 0);
  });
})();
