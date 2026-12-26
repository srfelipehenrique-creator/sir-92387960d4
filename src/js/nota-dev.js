/* ══════════════════════════════════════════════════════════════
   v386 — Visual novo do rodapé do ticket (teste, só Desenvolvedor)
   - Classe <html class="sir-dev-ui"> liga o visual novo (CSS em acionamento.css).
   - A ordem (caixa de nota acima dos botões) e a animação ficam no CSS.
   ══════════════════════════════════════════════════════════════ */
(function () {
  const ok = () => typeof sirNivel === 'function' && sirNivel() === 'dev';
  const marca = () => document.documentElement.classList.toggle('sir-dev-ui', ok());
  marca();
  document.addEventListener('DOMContentLoaded', marca);
  setInterval(marca, 2000);
})();
