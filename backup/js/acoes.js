/* ══════════════════════════════════════════════════════════════
   v176 — Liga as ações dos elementos com data-acao-<evento>="N"
   (substitui onclick="..." / oninput="..." escritos no HTML, que a
   política de segurança CSP só aceita com 'unsafe-inline').

   Cada elemento recebe o próprio addEventListener, então o comportamento
   é o mesmo do atributo antigo: roda no próprio elemento, `this` é o
   elemento, event.stopPropagation() continua funcionando, e
   `return false` cancela a ação padrão.

   SirAcoes.ligar(raiz) liga o que estiver dentro de `raiz` e que ainda não
   foi ligado (para HTML criado depois, por exemplo por innerHTML).
   SirAcoes.registrar(fn) devolve o número para usar em data-acao-*.
   ══════════════════════════════════════════════════════════════ */
const SirAcoes = (function () {
  'use strict';
  const TIPOS = ['click', 'change', 'input', 'keydown', 'submit', 'keyup', 'focus', 'blur'];
  const tabela = Object.assign({}, typeof SIR_ACOES_INDEX === 'object' ? SIR_ACOES_INDEX : {});
  let proximo = 100000;   /* números dinâmicos não colidem com os do index.html */
  const ligados = new WeakMap();

  function ligarElemento(el) {
    let feitos = ligados.get(el);
    for (const tipo of TIPOS) {
      const id = el.getAttribute('data-acao-' + tipo);
      if (!id) continue;
      if (feitos && feitos.has(tipo)) continue;
      const fn = tabela[id];
      if (typeof fn !== 'function') {
        if (typeof sirErro === 'function') sirErro(new Error(`Ação ${id} (${tipo}) não existe`), 'acoes');
        continue;
      }
      el.addEventListener(tipo, function (ev) {
        /* um erro aqui chega ao coletor global (js/erros.js) com a pilha completa */
        if (fn.call(this, ev) === false) ev.preventDefault();
      });
      if (!feitos) { feitos = new Set(); ligados.set(el, feitos); }
      feitos.add(tipo);
    }
  }

  function ligar(raiz) {
    const r = raiz || document;
    const seletor = TIPOS.map(t => `[data-acao-${t}]`).join(',');
    if (r.nodeType === 1 && r.matches && r.matches(seletor)) ligarElemento(r);
    r.querySelectorAll(seletor).forEach(ligarElemento);
  }

  function registrar(fn) { const id = String(++proximo); tabela[id] = fn; return id; }

  return { ligar, registrar };
})();
window.SirAcoes = SirAcoes;
SirAcoes.ligar(document);
