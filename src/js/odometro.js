/* ══════════════════════════════════════════════════════════════
   v271 — Números que giram até o valor real (estilo roleta/odômetro)
   Usado na entrada do painel, logo depois da tela de carregamento.
   - Cada dígito vira uma fita 0–9 que dá uma volta e para no dígito certo.
   - Só transform (placa de vídeo) e por pouco tempo: depois volta a ser
     texto simples, então as atualizações normais (morph) não mudam nada.
   - Cada número começa junto com o card dele (mesmo atraso da entrada).
   - "Reduzir movimento": não gira.
   ══════════════════════════════════════════════════════════════ */
(function () {
  const ALVOS = '#main-grid .v2-cell-val, #main-grid .animate-num, #nf-hero-kpis .animate-num';
  const DUR = 900;            /* ms do giro de cada dígito */
  const reduz = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  const st = document.createElement('style');
  st.textContent = `
.sir-odo{display:inline-flex;vertical-align:top;line-height:1;height:1em;overflow:hidden}
.sir-odo-d{display:inline-block;height:1em;overflow:hidden;line-height:1}
.sir-odo-f{display:flex;flex-direction:column;transform:translate3d(0,0,0);will-change:transform;
  transition:transform ${DUR}ms cubic-bezier(.16,.9,.24,1.04)}
.sir-odo-f>span{display:block;height:1em;line-height:1;text-align:center}
.sir-odo-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}`;
  document.head.appendChild(st);

  const FITA = Array.from({ length: 20 }, (_, i) => `<span>${i % 10}</span>`).join('');

  function girarEl(el, atraso) {
    const txt = el.textContent;
    if (!/\d/.test(txt) || el.querySelector('.sir-odo')) return;
    const escapa = c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] || c);
    /* o leitor de tela lê o valor real num texto oculto enquanto a fita gira */
    el.innerHTML = `<span class="sir-odo-sr">${[...txt].map(escapa).join('')}</span><span class="sir-odo" aria-hidden="true">${[...txt].map(c =>
      /\d/.test(c) ? `<span class="sir-odo-d"><span class="sir-odo-f" data-d="${c}">${FITA}</span></span>` : `<span>${c === ' ' ? '&nbsp;' : escapa(c)}</span>`
    ).join('')}</span>`;
    const fitas = el.querySelectorAll('.sir-odo-f');
    setTimeout(() => {
      fitas.forEach((f, i) => {
        f.style.transitionDelay = `${i * 70}ms`;          /* dígitos param um depois do outro */
        f.style.transform = `translate3d(0,${-(10 + +f.dataset.d)}em,0)`;
      });
    }, atraso);
    setTimeout(() => {                                   /* volta a ser texto puro (se uma atualização já trocou o conteúdo, não mexe) */
      const sr = el.querySelector(':scope > .sir-odo-sr');
      if (el.querySelector(':scope > .sir-odo') && sr) el.textContent = sr.textContent;
    }, atraso + DUR + fitas.length * 70 + 120);
  }

  /* passo = ms entre um card e o próximo (o mesmo da entrada item por item) */
  function girar(passo) {
    if (reduz()) return;
    document.querySelectorAll(ALVOS).forEach(el => {
      if (el.closest('.v2-timeline, .v2-chart-body, svg')) return;
      const item = el.closest('[style*="--sir-i"]');
      const i = item ? parseInt(item.style.getPropertyValue('--sir-i'), 10) || 0 : 0;
      girarEl(el, 120 + i * (passo || 60));
    });
  }

  window.SirOdometro = { girar, girarEl };
})();
