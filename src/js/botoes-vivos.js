/* ══════════════════════════════════════════════════════════════
   v272 — Botões vivos (só na Backup por enquanto)
   Microinterações do vídeo de referência "UI Moments", escolhidas só onde
   ajudam a ler a ação e no tom executivo do SIR: curtas, monocromáticas
   (usam a cor do próprio botão) e só no ícone — o botão não muda de lugar.
     Atualizar   → a nuvem gira uma volta            (Refresh)
     Notificações→ o sino balança                     (Notify)
     Tema        → sol/lua gira e troca               (Dark Mode)
     Menu        → as três linhas se recolhem         (Menu)
     Fixar       → o alfinete desce e crava           (Pin)
     Lixeira     → a tampa sacode                     (Delete)
     Baixar/CSV  → a seta desce                       (Download)
     Enviar/Upload → a seta sobe                      (Send)
     Configurar  → a engrenagem gira 1/3              (Settings)
     Copiar / Aplicar / Salvar → um ✓ desenha no botão (Copy / Submit)
     Setas ‹ ›   → empurrão curto na direção          (Stepper)
   Tudo por Web Animations (só transform/opacity). "Reduzir movimento": nada se mexe.
   ══════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (typeof SIR_IS_BACKUP === 'undefined' || !SIR_IS_BACKUP) return;   /* v272: por enquanto só na BACKUP */
  const rm = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  const EASE = 'cubic-bezier(.2,.8,.2,1)', MOLA = 'cubic-bezier(.34,1.56,.64,1)';

  /* ícone (lucide) → quadros da animação */
  const ICONES = [
    { m: /cloud-sync|refresh|rotate-cw|repeat/, q: [{ transform: 'rotate(0)' }, { transform: 'rotate(360deg)' }], o: { duration: 650, easing: EASE } },
    { m: /bell/, q: [0, 14, -12, 8, -5, 2, 0].map(g => ({ transform: `rotate(${g}deg)` })), o: { duration: 620, easing: 'ease-out' }, origem: '50% 8%' },
    { m: /sun-moon|sun|moon/, q: [{ transform: 'rotate(0) scale(1)' }, { transform: 'rotate(-90deg) scale(.6)', opacity: .4 }, { transform: 'rotate(-180deg) scale(1)', opacity: 1 }], o: { duration: 520, easing: EASE } },
    { m: /^menu$|lucide-menu\b/, q: [{ transform: 'scaleX(1)' }, { transform: 'scaleX(.55)' }, { transform: 'scaleX(1)' }], o: { duration: 380, easing: MOLA } },
    { m: /pin/, q: [{ transform: 'translateY(0) rotate(0)' }, { transform: 'translateY(-5px) rotate(-18deg)' }, { transform: 'translateY(1px) rotate(0)' }, { transform: 'translateY(0)' }], o: { duration: 460, easing: EASE } },
    { m: /trash/, q: [0, -12, 9, -5, 0].map(g => ({ transform: `rotate(${g}deg)` })), o: { duration: 420, easing: 'ease-out' }, origem: '50% 100%' },
    { m: /download/, q: [{ transform: 'translateY(0)' }, { transform: 'translateY(4px)' }, { transform: 'translateY(-1px)' }, { transform: 'translateY(0)' }], o: { duration: 420, easing: EASE } },
    { m: /upload|send/, q: [{ transform: 'translate(0,0)' }, { transform: 'translate(2px,-4px)', opacity: .5 }, { transform: 'translate(0,0)', opacity: 1 }], o: { duration: 420, easing: EASE } },
    { m: /settings|cog/, q: [{ transform: 'rotate(0)' }, { transform: 'rotate(120deg)' }], o: { duration: 520, easing: MOLA } },
    { m: /chevron/, q: null }   /* setas de abrir/fechar já têm a própria rotação */
  ];
  const nomeIcone = svg => (svg.getAttribute('class') || '').replace(/\blucide\b/g, '').replace(/lucide-/g, '').trim();

  function animarIcone(btn) {
    const svg = btn.querySelector('svg');
    if (!svg || !svg.animate) return false;
    const nome = nomeIcone(svg);
    const r = ICONES.find(x => x.m.test(nome));
    if (!r || !r.q) return false;
    svg.style.transformOrigin = r.origem || '50% 50%';
    svg.style.transformBox = 'fill-box';
    svg.animate(r.q, r.o);
    return true;
  }

  /* ✓ desenhado por cima do botão (Copiar, Aplicar, Salvar…) */
  function check(btn) {
    if (btn.querySelector(':scope > .bv-check')) return;
    const c = document.createElement('span');
    c.className = 'bv-check'; c.setAttribute('aria-hidden', 'true');
    c.innerHTML = '<svg viewBox="0 0 24 24" width="14" height="14"><path d="M5 12.5l4.2 4.2L19 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    if (getComputedStyle(btn).position === 'static') btn.classList.add('bv-rel');
    btn.appendChild(c);
    setTimeout(() => { c.remove(); btn.classList.remove('bv-rel'); }, 1100);
  }

  const TXT_OK = /^(copiar|copiar todos|copiar selecionados|copiar escala|copiar com texto|copiar designa|aplicar|salvar|aplicar ao torpedo)/i;
  const COPIA = '.copy-btn, .btn-copy-all, .btn-torpedo-copy, .btn-scripts-save, .btn-historico-save, .btn-save-settings, .btn-pers-save, .btn-sla-apply, .esc-btn-wpp, [data-esc="copiar-dia"]';

  function stepper(btn) {
    const dir = /prox|›|next|direita/i.test((btn.dataset.esc || '') + btn.textContent + (btn.getAttribute('aria-label') || '')) ? 1 : -1;
    btn.animate([{ transform: 'translateX(0)' }, { transform: `translateX(${dir * 3}px)` }, { transform: 'translateX(0)' }], { duration: 260, easing: EASE });
  }

  document.addEventListener('click', e => {
    if (rm.matches) return;
    const btn = e.target.closest && e.target.closest('button, [role="button"]');
    if (!btn || btn.disabled || btn.closest('#sir-load, .sir-odo')) return;
    try {
      if (btn.matches('.esc-seta, .nf-rail-btn, .timer-adj')) { stepper(btn); return; }
      const ehOk = btn.matches(COPIA) || TXT_OK.test((btn.textContent || '').trim());
      animarIcone(btn);
      if (ehOk) check(btn);
    } catch (err) { window._sirIgnora?.(err, 'botoes-vivos'); }
  }, { capture: true, passive: true });

  document.documentElement.classList.add('sir-bv');
})();
