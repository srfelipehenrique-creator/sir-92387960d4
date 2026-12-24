/* ══════════════════════════════════════════════════════════════
   v66 — Página inteira na tela do computador
   - No computador (tela com 1101px ou mais de largura), com tudo
     recolhido, o painel se ajusta à altura da janela: os totais
     ficam numa linha só, cada grupo de CFs numa linha e, se ainda
     faltar espaço, o painel é reduzido até caber (sem rolagem).
   - Ao expandir qualquer card (CF, "Minhas áreas", gráfico do grupo,
     Linha do Tempo ou módulo fixado), o ajuste sai e a página cresce
     normalmente, com rolagem. Ao recolher tudo, volta a caber.
   - Celular e tablet não mudam.
   ══════════════════════════════════════════════════════════════ */
(function () {
  const MQ = window.matchMedia ? matchMedia('(min-width: 1101px)') : null;
  const MIN_ZOOM = 0.6;
  let raf = 0, applying = false;

  function hasExpanded() {
    const grid = document.getElementById('main-grid');
    if (!grid) return true;
    if (grid.querySelector('.v2-open') || document.querySelector('#nf-hero-kpis .v2-open')) return true; /* card de CF / Minhas áreas aberto */
    const fhd = document.documentElement.classList.contains('rec-fhd') && window.innerWidth >= 1101;   /* v83: no Full HD os gráficos de grupo ficam escondidos */
    if (!fhd && grid.querySelector('.v2-reg-charts:not([hidden])')) return true;          /* gráfico de grupo aberto */
    if (grid.querySelector('.v2-timeline:not(.tl-closed)')) return true;          /* Linha do Tempo aberta */
    const pin = document.getElementById('pinned-modules-area');
    if (pin && pin.children.length) return true;                                  /* módulo fixado na tela */
    return false;
  }

  function apply() {
    raf = 0;
    const body = document.body, col = document.querySelector('.v2-dash-col');
    if (!body || !col) return;
    const fit = !!(MQ && MQ.matches) && body.classList.contains('layout-v2') && !hasExpanded();
    applying = true;
    body.classList.toggle('fit-tela', fit);
    if (!fit) {
      if (col.style.zoom) col.style.zoom = '';
      applying = false;
      return;
    }
    const prevZoom = parseFloat(col.style.zoom) || 1;
    const r = col.getBoundingClientRect();
    const natH = prevZoom !== 1 ? (r.height / prevZoom) : r.height;
    const shell = document.querySelector('.page-shell');
    const padB = shell ? parseFloat(getComputedStyle(shell).paddingBottom) || 0 : 0;
    const avail = window.innerHeight - (r.top + window.scrollY) - padB - 2;
    const next = (natH > avail && avail > 0) ? Math.max(MIN_ZOOM, avail / natH).toFixed(3) : '';
    if (col.style.zoom !== next) col.style.zoom = next;
    applying = false;
  }
  let _fitT = 0;
  function schedule() {
    if (applying || _fitT) return;
    _fitT = setTimeout(() => { _fitT = 0; if (!raf) raf = requestAnimationFrame(apply); }, 80);
  }
  window.sirFitTela = schedule;
  window.sirFitTelaJa = apply;   /* v353: ajuste na hora, para a animação do card medir o tamanho final */

  function start() {
    const grid = document.getElementById('main-grid'), pin = document.getElementById('pinned-modules-area');
    const mo = new MutationObserver(schedule);
    const opts = { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'hidden'] };
    if (grid) mo.observe(grid, opts);
    if (pin) mo.observe(pin, { childList: true });
    new MutationObserver(schedule).observe(document.body, { attributes: true, attributeFilter: ['class'] });
    window.addEventListener('resize', schedule);
    if (MQ && MQ.addEventListener) MQ.addEventListener('change', schedule);
    schedule();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();

/* ══════════════════════════════════════════════════════════════
   v235 — Painel de informações em tela cheia no celular
   - No celular (até 760px de largura), o painel de destaque (#nf-hero)
     ocupa exatamente o espaço visível entre a barra de cima e as barras
     fixas de baixo (rodapé + navegação). O restante fica na rolagem.
   - A altura é medida no próprio aparelho (cada modelo de telefone,
     notch, barra do navegador e girar a tela) e guardada em
     --sir-tela-util; o CSS usa essa medida só como altura mínima,
     então nada é cortado se o conteúdo for maior.
   ══════════════════════════════════════════════════════════════ */
(function () {
  const MQ = window.matchMedia ? matchMedia('(max-width: 760px)') : null;
  let raf = 0;

  function fixoEmBaixo(el) {
    if (!el || el.hidden) return null;
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden' || (cs.position !== 'fixed' && cs.position !== 'sticky')) return null;
    const r = el.getBoundingClientRect();
    return r.height > 0 && r.bottom >= window.innerHeight - 2 ? r.top : null;
  }

  function medir() {
    raf = 0;
    const root = document.documentElement;
    if (!(MQ && MQ.matches)) { root.style.removeProperty('--sir-tela-util'); document.body.classList.remove('hero-tela-cheia'); return; }
    const vv = window.visualViewport;
    const alturaTela = vv ? vv.height : window.innerHeight;
    /* Topo: a barra do app (sticky) */
    const hdr = document.querySelector('body > header');
    let topo = 0;
    if (hdr) { const cs = getComputedStyle(hdr); if (cs.position === 'sticky' || cs.position === 'fixed') topo = hdr.getBoundingClientRect().height; }
    /* Base: o ponto mais alto entre as barras fixas de baixo */
    let base = window.innerHeight;
    document.querySelectorAll('.nav-celular, .page-footer').forEach(el => {
      const t = fixoEmBaixo(el);
      if (t !== null && t < base) base = t;
    });
    const baixo = Math.max(0, window.innerHeight - base);
    const folga = 20;   /* respiro entre o painel e as barras */
    const util = Math.max(320, Math.round(alturaTela - topo - baixo - folga));
    root.style.setProperty('--sir-tela-util', util + 'px');
    document.body.classList.toggle('hero-tela-cheia', !!document.getElementById('nf-hero'));
  }
  function agendar() { if (!raf) raf = requestAnimationFrame(medir); }
  window.sirTelaCheia = agendar;

  function iniciar() {
    window.addEventListener('resize', agendar);
    window.addEventListener('orientationchange', () => setTimeout(agendar, 250));
    if (window.visualViewport) window.visualViewport.addEventListener('resize', agendar);
    if (MQ && MQ.addEventListener) MQ.addEventListener('change', agendar);
    /* O painel e as barras podem nascer depois (dados, temas): mede de novo quando mudarem */
    const shell = document.querySelector('.page-shell');
    if (shell && 'MutationObserver' in window) new MutationObserver(agendar).observe(shell, { childList: true });
    new MutationObserver(agendar).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    agendar();
    setTimeout(agendar, 800);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar); else iniciar();
})();
