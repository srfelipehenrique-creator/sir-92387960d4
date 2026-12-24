/* ══════════════════════════════════════════════════════════════
   v358 — Painel mais leve: carregamento em lote
   1. Lista de tickets: desenha 24 e acrescenta mais 24 conforme a pessoa
      rola. As linhas já existem na página (copiar, CSV, PDF, contagem e
      associação continuam valendo para a lista inteira); só o desenho
      das que estão fora da tela fica para depois. Pesquisar, filtrar,
      ordenar ou usar o teclado mostra tudo na hora.
   2. Telas do menu: baixam quando o mouse, o dedo ou o teclado chega no
      botão (antes do clique), inclusive o título da CF.
   3. Pré-carga: a tela da CF para quem tem área favorita ou áreas salvas,
      e até 2 telas que a pessoa abre sempre neste aparelho.
   Economia de dados ou rede 2G: não pré-carrega nada.
   ══════════════════════════════════════════════════════════════ */
(function () {
  /* ── 1. Lista em lote ── */
  const PASSO = 24, MAX = 12;   /* passos previstos em css/leve.css; depois do último, mostra tudo */
  const corpo = () => document.getElementById('modal-tbody');
  const rolagem = () => document.getElementById('modal-body-scroll');
  let passo = 0, raf = 0;
  function marcar(n) {
    const tb = corpo(); if (!tb) return;
    passo = n > 0 && n <= MAX && tb.children.length > n * PASSO ? n : 0;
    if (passo) tb.dataset.lote = passo; else delete tb.dataset.lote;
  }
  function tudo() { if (passo) marcar(0); }
  /* perto do fim do que está desenhado: mais um lote (até encher a tela) */
  function conferir() {
    raf = 0;
    const sc = rolagem();
    if (!passo || !sc) return;
    if (sc.scrollHeight - sc.scrollTop - sc.clientHeight < 900) { marcar(passo + 1); if (passo) agendar(); }
  }
  function agendar() { if (!raf) raf = requestAnimationFrame(conferir); }
  function abrirLista(chave) {
    const mesma = chave === abrirLista.ult; abrirLista.ult = chave;
    const inp = document.getElementById('modal-filter-input');
    if (inp && inp.value.trim()) { passo = 1; tudo(); return; }
    /* mesma lista redesenhada (atualização, nota): mantém o que a pessoa já tinha visto */
    if (mesma && document.getElementById('modal-overlay')?.classList.contains('active') && abrirLista.aberta) marcar(passo);
    else marcar(1);
    abrirLista.aberta = true;
    agendar();
  }
  if (typeof openModal === 'function') {
    const _om = openModal;
    openModal = function (chave) {   /* eslint-disable-line no-global-assign */
      /* já entra em lote: a primeira pintura só tem o primeiro pedaço */
      const tb = corpo(), nova = chave !== abrirLista.ult || !abrirLista.aberta;
      if (tb && nova) tb.dataset.lote = 1;
      const sc = rolagem();   /* lista que estava fechada começa do topo (antes herdava a rolagem da anterior) */
      if (sc && !document.getElementById('modal-overlay')?.classList.contains('active')) sc.scrollTop = 0;
      const r = _om.apply(this, arguments);
      abrirLista(chave);
      return r;
    };
  }
  document.addEventListener('DOMContentLoaded', () => {
    const ov = document.getElementById('modal-overlay'), sc = rolagem();
    if (!ov) return;
    if (sc) sc.addEventListener('scroll', () => { if (passo) agendar(); }, { passive: true });
    /* captura: a janela da lista barra a propagação dos cliques */
    ov.addEventListener('input', e => { if (e.target.id === 'modal-filter-input') tudo(); }, true);
    ov.addEventListener('keydown', e => { if (e.key === 'Tab' || e.key === 'End' || e.key === 'PageDown' || (e.key === 'f' && (e.ctrlKey || e.metaKey))) tudo(); }, true);
    ov.addEventListener('click', e => { if (!e.target.closest('#modal-tbody')) tudo(); }, true);   /* filtrar, ordenar, barra: vê a lista inteira */
    new MutationObserver(() => { if (!ov.classList.contains('active')) { abrirLista.aberta = false; passo = 0; } }).observe(ov, { attributes: true, attributeFilter: ['class'] });
    addEventListener('beforeprint', tudo);
  });

  /* ── 2 e 3. Telas: intenção e pré-carga ── */
  const Lz = window.SirLazy;
  if (!Lz || !Lz.aquecerFn) return;
  function intencao(e) {
    const el = e.target && e.target.closest ? e.target.closest('[data-cf-hub], [data-acao-click]') : null;
    if (!el) return;
    if (el.dataset.cfHub) { Lz.aquecerFn('openCfHub'); return; }
    const f = typeof SIR_ACOES_INDEX !== 'undefined' && SIR_ACOES_INDEX[el.dataset.acaoClick];
    const m = f && /\b(open[A-Z]\w*)\s*\(/.exec(String(f));
    if (m) Lz.aquecerFn(m[1]);
  }
  ['pointerover', 'focusin', 'touchstart'].forEach(t => document.addEventListener(t, intencao, { passive: true }));

  const LS_USO = 'sir_telas_uso_v1', DIAS = 14 * 86400000;
  const ler = () => { try { const v = JSON.parse(localStorage.getItem(LS_USO) || '{}'); return v && typeof v === 'object' ? v : {}; } catch (e) { window._sirIgnora?.(e, 'leve:uso'); return {}; } };
  Lz.aoAbrir = fn => {   /* só neste aparelho: nome da tela, quantas vezes e quando */
    const v = ler(), a = v[fn] && Date.now() - v[fn].t < DIAS ? v[fn].n : 0;
    v[fn] = { n: Math.min(99, a + 1), t: Date.now() };
    try { localStorage.setItem(LS_USO, JSON.stringify(v)); } catch (e) { window._sirIgnora?.(e, 'leve:usoGravar'); }
  };
  function preCarregar() {
    const c = navigator.connection;
    if (c && (c.saveData || /2g/.test(c.effectiveType || ''))) return;
    const fila = [];
    let temArea = false;
    try { temArea = !!SirStore.get('areaFav') || getUserSavedAreas().length > 0; } catch (e) { window._sirIgnora?.(e, 'leve:area'); }
    if (temArea) fila.push('openCfHub');
    Object.entries(ler()).filter(([, x]) => x && x.n >= 3 && Date.now() - x.t < DIAS).sort((a, b) => b[1].n - a[1].n).slice(0, 2)
      .forEach(([fn]) => { if (!fila.includes(fn)) fila.push(fn); });
    /* uma por vez, só com o aparelho parado */
    const ocioso = f => (typeof requestIdleCallback === 'function' ? requestIdleCallback(f, { timeout: 8000 }) : setTimeout(f, 1500));
    const prox = () => { const fn = fila.shift(); if (fn) ocioso(() => Lz.aquecerFn(fn).finally(() => setTimeout(prox, 800))); };
    prox();
  }
  let jaFoi = false;
  const comecar = () => { if (!jaFoi) { jaFoi = true; setTimeout(preCarregar, 2500); } };
  document.addEventListener('sir-carregado', comecar, { once: true });
  addEventListener('load', () => setTimeout(comecar, 12000));   /* sem dados ainda: não fica esperando para sempre */
})();
