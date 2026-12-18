/* v274 — Lista de tickets no celular (par de css/tickets-cel.css), só BACKUP.
   Marca a janela como "entrando" por um instante ao abrir, para os cards
   aparecerem um por vez só na abertura (ordenar ou atualizar não repete). */
(function () {
  if (!/\/backup\//.test(location.pathname) || typeof openModal !== 'function') return;
  const orig = openModal;
  openModal = function () {
    const r = orig.apply(this, arguments);
    const ov = document.getElementById('modal-overlay');
    if (ov) {
      ov.classList.remove('tkc-entrando'); void ov.offsetWidth;
      ov.classList.add('tkc-entrando');
      clearTimeout(ov._tkc); ov._tkc = setTimeout(() => ov.classList.remove('tkc-entrando'), 1000);
    }
    return r;
  };
})();
