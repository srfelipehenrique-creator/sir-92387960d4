/* ══════════════════════════════════════════════════════════════
   v176 — Coletor de erros do painel
   - Erros não tratados (window.onerror e promessas rejeitadas sem catch)
     ficam guardados NESTE aparelho (últimos 50), com hora, versão e onde ocorreu.
   - Erros "esperados" que o código ignora de propósito (catch vazio) passam por
     _sirIgnora(e, 'arquivo'): vão para o console (nível debug) e para uma lista
     só em memória (últimos 100), sem gravar nada.
   - O Desenvolvedor vê tudo em Menu › "Erros deste aparelho" (abrirErros()).
   Carregado antes de todos os outros scripts. Nunca deixa um erro derrubar a página.
   ══════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  const LS = 'sir_erros_v1', MAX = 50, MAX_IGN = 100;
  const ignorados = [];
  let ultimoTxt = '', ultimoAt = 0;

  const ler = () => { try { const v = JSON.parse(localStorage.getItem(LS) || '[]'); return Array.isArray(v) ? v : []; } catch (e) { return []; } };
  const gravar = v => { try { localStorage.setItem(LS, JSON.stringify(v.slice(-MAX))); } catch (e) { /* cheio ou bloqueado: segue sem guardar */ } };
  const versao = () => (typeof SIR_APP_VERSION === 'string' ? SIR_APP_VERSION : '');
  const corta = (s, n) => String(s == null ? '' : s).slice(0, n);

  function registrar(tipo, msg, onde, pilha) {
    try {
      const txt = corta(msg, 300);
      /* o mesmo erro repetido em menos de 5 s conta uma vez só (evita encher com laços) */
      if (txt === ultimoTxt && Date.now() - ultimoAt < 5000) return;
      ultimoTxt = txt; ultimoAt = Date.now();
      const lista = ler();
      lista.push({ at: Date.now(), tipo, msg: txt, onde: corta(onde, 200), pilha: corta(pilha, 800), v: versao(), pag: corta(location.pathname, 80) });
      gravar(lista);
    } catch (e) { /* o coletor nunca pode gerar erro */ }
  }

  window.addEventListener('error', ev => {
    /* recurso que não carregou (imagem, script) chega aqui com target ≠ window */
    if (ev.target && ev.target !== window && (ev.target.src || ev.target.href)) {
      registrar('recurso', 'Não carregou: ' + (ev.target.src || ev.target.href), ev.target.tagName || '', '');
      return;
    }
    registrar('erro', ev.message, `${ev.filename || ''}:${ev.lineno || 0}:${ev.colno || 0}`, ev.error && ev.error.stack);
  }, true);

  window.addEventListener('unhandledrejection', ev => {
    const r = ev.reason;
    registrar('promessa', r && r.message ? r.message : String(r), '', r && r.stack);
  });

  /* Para os catch que ignoram de propósito: deixa rastro sem incomodar ninguém */
  window._sirIgnora = function (e, onde) {
    try {
      ignorados.push({ at: Date.now(), onde: corta(onde, 80), msg: corta(e && e.message ? e.message : e, 200) });
      if (ignorados.length > MAX_IGN) ignorados.shift();
      if (console && console.debug) console.debug('[SIR ignorado]', onde, e);
    } catch (x) { /* nada */ }
  };

  /* Para quem quiser registrar um erro tratado que mesmo assim merece atenção */
  window.sirErro = (e, onde) => registrar('tratado', e && e.message ? e.message : e, onde, e && e.stack);

  /* ── Janela "Erros deste aparelho" (Desenvolvedor) ── */
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  const hora = t => { try { return new Date(t).toLocaleString('pt-BR'); } catch (e) { return ''; } };

  window.abrirErros = function () {
    let ov = document.getElementById('erros-modal');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'erros-modal'; ov.className = 'modal-overlay';
      ov.innerHTML = `<div class="modal-content erros-box" role="dialog" aria-modal="true" aria-labelledby="erros-tit">
        <div class="modal-header"><div class="modal-title" id="erros-tit">Erros deste aparelho</div>
          <div class="modal-tools">
            <button type="button" class="modal-csv-btn" data-er="copiar">Copiar</button>
            <button type="button" class="modal-csv-btn" data-er="limpar">Limpar</button>
            <button type="button" class="modal-close-btn" data-er="fechar" aria-label="Fechar">&times;</button>
          </div></div>
        <div class="modal-body erros-body"></div></div>`;
      ov.addEventListener('click', ev => {
        const b = ev.target.closest('[data-er]');
        if (ev.target === ov || (b && b.dataset.er === 'fechar')) { ov.classList.remove('active'); return; }
        if (!b) return;
        if (b.dataset.er === 'limpar') { gravar([]); ignorados.length = 0; desenhar(); }
        if (b.dataset.er === 'copiar') {
          const txt = JSON.stringify({ erros: ler(), ignorados, v: versao(), ua: navigator.userAgent }, null, 2);
          (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(
            () => { b.textContent = 'Copiado ✓'; setTimeout(() => { b.textContent = 'Copiar'; }, 1500); },
            () => { b.textContent = 'Falhou'; });
        }
      });
      document.body.appendChild(ov);
    }
    function desenhar() {
      const lista = ler().slice().reverse();
      const linha = x => `<li class="erros-it"><div><b>${esc(x.tipo)}</b> · ${esc(hora(x.at))}${x.v ? ' · ' + esc(x.v) : ''}</div>
        <div class="erros-msg">${esc(x.msg)}</div>${x.onde ? `<div class="erros-onde">${esc(x.onde)}</div>` : ''}
        ${x.pilha ? `<details><summary>detalhes</summary><pre>${esc(x.pilha)}</pre></details>` : ''}</li>`;
      ov.querySelector('.erros-body').innerHTML =
        `<p class="erros-dica">Erros não tratados guardados neste aparelho (últimos ${MAX}).</p>`
        + (lista.length ? `<ul class="erros-lista">${lista.map(linha).join('')}</ul>` : '<p class="erros-vazio">Nenhum erro registrado. 👍</p>')
        + `<details class="erros-ign"><summary>Ignorados de propósito nesta sessão (${ignorados.length})</summary>`
        + (ignorados.length ? `<ul class="erros-lista">${ignorados.slice().reverse().map(x => `<li class="erros-it"><div>${esc(hora(x.at))} · <b>${esc(x.onde)}</b></div><div class="erros-msg">${esc(x.msg)}</div></li>`).join('')}</ul>` : '<p class="erros-vazio">Nenhum.</p>')
        + '</details>';
    }
    desenhar();
    ov.classList.add('active');
  };

  window.SirErros = { lista: ler, ignorados: () => ignorados.slice(), registrar };
})();
