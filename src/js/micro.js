/* ══════════════════════════════════════════════════════════════
   v266 — Microinterações (só na versão BACKUP; seguem as cores de cada tema)
   Escolhidas do vídeo de referência, só onde cabem no SIR e sem exagero:
   • Aba deslizante: o destaque das abas (RAL/REC/Qualidade, Cards/Lista,
     Painel/Grafana…) desliza de uma aba para a outra, com a borda da frente
     puxando e a de trás alcançando (mesma "gota" do menu).
   • Busca que nasce da lupa: a janela de busca cresce a partir do botão.
   • Botão ímã: "Ver RAL" e a lupa seguem levemente o mouse (até 3px).
   • Interruptor elástico: a bolinha do "Letreiro" estica ao apertar.
   • Favorito "líquido": a estrela enche com um pulo curto ao favoritar.
   Não muda a função de nenhum botão. Com prefers-reduced-motion, nada se mexe.
   ══════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (typeof SIR_RECURSOS === 'undefined' || !SIR_RECURSOS) return;
  const rm = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  const ease = t => 1 - Math.pow(1 - t, 3);
  const clamp = t => t < 0 ? 0 : t > 1 ? 1 : t;
  const lerp = (a, b, p) => a + (b - a) * p;

  /* ── 1. Abas deslizantes ── */
  const SEGS = '.v2-seg, .inbox-view-seg';
  const memo = new Map();          /* chave do grupo → { a, b } última posição do destaque */
  const anim = new WeakMap();      /* indicador → id do rAF */
  const chaveSeg = seg => (seg.getAttribute('aria-label') || '') + '|' + seg.className.replace(/\blg-seg\b/g, '').trim();

  function estiloDoAtivo(on) {
    on.classList.add('lg-probe');           /* sem o "apagar" do CSS, para ler o visual do tema */
    const cs = getComputedStyle(on);
    const est = {
      bg: cs.backgroundColor, img: cs.backgroundImage, sh: cs.boxShadow, r: cs.borderRadius,
      bw: parseFloat(cs.borderBottomWidth) || 0, bc: cs.borderBottomColor
    };
    on.classList.remove('lg-probe');
    const semFundo = (est.img === 'none') && /rgba\(0, 0, 0, 0\)|transparent/.test(est.bg);
    est.linha = semFundo && est.bw >= 2;
    return est;
  }

  function atualizaSeg(seg) {
    const on = seg.querySelector(':scope > button.on');
    let ind = seg.querySelector(':scope > .lg-seg-ind');
    if (!on || !on.getClientRects().length) { if (ind) ind.style.opacity = '0'; return; }
    const est = estiloDoAtivo(on);
    const semNada = !est.linha && est.img === 'none' && /rgba\(0, 0, 0, 0\)|transparent/.test(est.bg) && est.sh === 'none';
    if (semNada) { seg.classList.remove('lg-seg'); ind?.remove(); return; }
    seg.classList.add('lg-seg');
    if (!ind) { ind = document.createElement('i'); ind.className = 'lg-seg-ind'; ind.setAttribute('aria-hidden', 'true'); seg.insertBefore(ind, seg.firstChild); }
    ind.classList.toggle('linha', est.linha);
    if (est.linha) { ind.style.background = est.bc; ind.style.boxShadow = 'none'; ind.style.borderRadius = '2px'; ind.style.height = est.bw + 'px'; }
    else { ind.style.backgroundColor = est.bg; ind.style.backgroundImage = est.img; ind.style.boxShadow = est.sh; ind.style.borderRadius = est.r; ind.style.height = ''; }
    const s = seg.getBoundingClientRect(), r = on.getBoundingClientRect();
    const alvo = { a: r.left - s.left + seg.scrollLeft, b: r.right - s.left + seg.scrollLeft };
    ind.style.top = est.linha ? (r.bottom - s.top - est.bw) + 'px' : (r.top - s.top) + 'px';
    if (!est.linha) ind.style.height = r.height + 'px';
    ind.style.opacity = '1';
    const k = chaveSeg(seg), de = memo.get(k);
    memo.set(k, alvo);
    const pinta = p => { ind.style.left = p.a + 'px'; ind.style.width = Math.max(1, p.b - p.a) + 'px'; };
    cancelAnimationFrame(anim.get(ind) || 0);
    if (!de || rm.matches || (Math.abs(de.a - alvo.a) < 1 && Math.abs(de.b - alvo.b) < 1)) { pinta(alvo); return; }
    const dir = alvo.a >= de.a, t0 = performance.now();
    const passo = now => {
      const e = now - t0, pL = ease(clamp(e / 240)), pT = ease(clamp((e - 50) / 340));
      pinta(dir ? { b: lerp(de.b, alvo.b, pL), a: lerp(de.a, alvo.a, pT) } : { a: lerp(de.a, alvo.a, pL), b: lerp(de.b, alvo.b, pT) });
      if (e < 400) anim.set(ind, requestAnimationFrame(passo)); else pinta(alvo);
    };
    anim.set(ind, requestAnimationFrame(passo));
  }
  let agendado = 0;
  function varrer() {
    cancelAnimationFrame(agendado);
    agendado = requestAnimationFrame(() => document.querySelectorAll(SEGS).forEach(seg => {
      if (seg.closest('#app-menu')) return;      /* o menu já tem a pílula própria */
      atualizaSeg(seg);
    }));
  }

  /* ── 2. Busca que nasce da lupa ── */
  function ligarBusca(ov) {
    if (ov.__lg) return; ov.__lg = true;
    new MutationObserver(() => {
      if (ov.hidden || rm.matches) return;
      const box = ov.querySelector('.cmd-box'), btn = document.getElementById('btn-cmd');
      if (!box || !box.animate) return;
      const br = box.getBoundingClientRect();
      const from = btn && btn.getClientRects().length ? btn.getBoundingClientRect() : null;
      const ox = from ? from.left + from.width / 2 - br.left : br.width / 2;
      const oy = from ? from.top + from.height / 2 - br.top : 0;
      box.animate([
        { transformOrigin: `${ox}px ${oy}px`, transform: 'scale(0.18)', opacity: 0, filter: 'blur(6px)' },
        { transformOrigin: `${ox}px ${oy}px`, transform: 'scale(1)', opacity: 1, filter: 'blur(0px)' }
      ], { duration: 320, easing: 'cubic-bezier(.2,.9,.25,1)' });
    }).observe(ov, { attributes: true, attributeFilter: ['hidden'] });
  }

  /* ── 3. Botão ímã (só com mouse) ── */
  const IMA = '.nf-btn-play, #btn-cmd:not(.is-on)';
  let imaAtual = null;
  function ligarIma() {
    if (!window.matchMedia || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    document.addEventListener('pointermove', e => {
      if (rm.matches) return;
      const el = e.target.closest && e.target.closest(IMA);
      if (imaAtual && imaAtual !== el) { imaAtual.style.translate = ''; imaAtual.classList.remove('lg-ima'); }
      imaAtual = el;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const dx = ((e.clientX - r.left) / r.width - 0.5) * 6, dy = ((e.clientY - r.top) / r.height - 0.5) * 6;
      el.classList.add('lg-ima');
      el.style.translate = `${dx.toFixed(1)}px ${dy.toFixed(1)}px`;
    }, { passive: true });
  }

  /* ── 5. Favorito "líquido" ── */
  function ligarFavorito() {
    document.addEventListener('click', e => {
      const b = e.target.closest && e.target.closest('.at-fav-btn[data-fav-id]');
      if (!b || rm.matches) return;
      const id = b.getAttribute('data-fav-id'), virou = b.getAttribute('aria-pressed') !== 'true';
      if (!virou) return;
      setTimeout(() => {
        const novo = document.querySelector(`.at-fav-btn[data-fav-id="${CSS.escape(id)}"]`);
        const ico = novo && novo.querySelector('svg, i');
        if (ico && ico.animate) ico.animate([
          { transform: 'scale(0.6)' }, { transform: 'scale(1.28)' }, { transform: 'scale(0.94)' }, { transform: 'scale(1)' }
        ], { duration: 420, easing: 'cubic-bezier(.3,.7,.3,1)' });
        if (novo) { novo.classList.add('lg-fav-pop'); setTimeout(() => novo.classList.remove('lg-fav-pop'), 520); }
      }, 30);
    }, true);
  }

  function iniciar() {
    document.documentElement.classList.add('sir-micro');
    varrer();
    /* só reage quando uma aba troca de "on" ou um grupo de abas é (re)desenhado — nada de varrer a cada mudança da tela */
    const temOn = v => /(^|\s)on(\s|$)/.test(v || '');
    new MutationObserver(ms => {
      let mexeu = false;
      for (const m of ms) {
        const t = m.target;
        if (m.type === 'attributes') {
          if (t.parentElement && t.parentElement.matches(SEGS) && temOn(m.oldValue) !== temOn(t.getAttribute('class'))) { mexeu = true; break; }
          if (t.classList && t.classList.contains('modal-overlay') && /(^|\s)active(\s|$)/.test(t.getAttribute('class')) !== /(^|\s)active(\s|$)/.test(m.oldValue || '')) { mexeu = true; break; }
        } else {
          if (t.closest && t.closest(SEGS)) { if (![...m.addedNodes].every(n => n.classList && n.classList.contains('lg-seg-ind'))) { mexeu = true; break; } continue; }
          for (const n of m.addedNodes) if (n.nodeType === 1 && (n.matches(SEGS) || n.querySelector(SEGS))) { mexeu = true; break; }
          if (!mexeu) for (const n of m.addedNodes) if (n.nodeType === 1 && n.classList.contains('cmd-overlay')) ligarBusca(n);
          if (mexeu) break;
        }
      }
      if (mexeu) varrer();
    }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'], attributeOldValue: true });
    window.addEventListener('resize', varrer, { passive: true });
    new MutationObserver(varrer).observe(document.documentElement, { attributes: true, attributeFilter: ['data-skin', 'data-mode'] });
    ligarIma();
    ligarFavorito();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar); else iniciar();
})();
