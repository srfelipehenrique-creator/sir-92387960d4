/* ══════════════════════════════════════════════════════════════
   v263–v265 — Menu de vidro + entrada em foco (versão BACKUP)
   Começou só na BACKUP; desde a v296 vale nas duas versões (SIR_RECURSOS).
   • Natal, Escuro, Claro suave e Virada: efeito da v263 (pílula com bordas
     easeOutCubic 300/70+480 ms; painel entra em foco em 550 ms).
   • Tema "Claro Telecom" (4º tema, css/claro.css): o que vem abaixo.
   • Uma única pílula de vidro atrás do item ativo do menu, que DESLIZA com
     física de mola (stiffness 420, damping 34); a borda de trás sai 70 ms
     depois, então a gota estica e se recolhe. Cliques rápidos continuam da
     posição e velocidade atuais (sem salto, sem pílula duplicada).
   • Troca de tela/janela: o painel novo entra com fade + sobe 14px + blur 8px
     → nítido em ~350 ms; o antigo sai com fade rápido (120 ms). Cards em
     cascata, 60 ms um após o outro.
   • Telas largas (≥ 1280px): o menu fica fixo à esquerda; no celular continua gaveta.
   • prefers-reduced-motion: sem mola, sem blur e sem subida (troca imediata / fade curto).
   Não muda rotas, nomes, ordem nem a função de nenhum botão.
   ══════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (typeof SIR_RECURSOS === 'undefined' || !SIR_RECURSOS) return;
  document.documentElement.classList.add('sir-lg');

  /* v264: a pílula desliza com física de mola (stiffness 420, damping 34, massa 1).
     A borda da frente parte na hora; a de trás só troca de alvo 70 ms depois,
     então a gota estica um pouco e se recolhe ao assentar. */
  const K = 420, C = 34, ATRASO_TRAS = 70;
  const KEY = 'sir-lg-ativo';
  /* v369: no computador a pílula acompanha o mouse; ao sair do menu, volta para o último item acessado */
  let sobre = null;
  const SEL = '#header-action-btns .tool-group-btn, .btn-offline-feed, .menu-layout-opt';
  const rm = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  const ease = t => 1 - Math.pow(1 - t, 3);                     /* easeOutCubic (pílula horizontal) */
  const clamp = t => t < 0 ? 0 : t > 1 ? 1 : t;
  const lerp = (a, b, p) => a + (b - a) * p;
  const DUR = 550, LEAD = 300, TRAIL_D = 70, TRAIL = 480;
  /* v265: o visual novo (mola, transição curta, menu fixo) vale só no tema "Claro Telecom";
     os outros temas seguem o efeito da v263 (bordas easeOutCubic, foco em 550 ms) */
  const ehClaro = () => document.documentElement.getAttribute('data-skin') === 'claro';

  let body = null, pill = null, rimT = null, rimB = null;
  let cur = null;          /* {top, bot, left, w} posição atual da pílula */
  let mola = null;         /* {top,bot,left,w: {x,v,alvo}} */
  let raf = 0, animando = false;

  const lerKey = () => { try { return localStorage.getItem(KEY) || ''; } catch (e) { return ''; } };
  const gravarKey = k => { try { localStorage.setItem(KEY, k); } catch (e) { /* sem armazenamento */ } };
  const chave = el => el.id || (el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 48);

  const visiveis = () => body ? Array.from(body.querySelectorAll(SEL)).filter(el => el.getClientRects().length) : [];
  function itens() {
    return visiveis().filter(el =>
      !el.hasAttribute('data-menu-keep-open') &&
      !el.classList.contains('menu-gestao-toggle') && !el.classList.contains('menu-avancado-toggle'));
  }
  function ativo() {
    const k = lerKey();
    return k ? itens().find(el => chave(el) === k) || null : null;
  }
  function medir(el) {
    const b = body.getBoundingClientRect(), r = el.getBoundingClientRect();
    const top = r.top - b.top + body.scrollTop;
    return { top, bot: top + r.height, left: r.left - b.left, w: r.width };
  }

  function garantirPilula() {
    if (pill && pill.parentNode === body) return;
    pill = document.createElement('div');
    pill.className = 'lg-pill'; pill.setAttribute('aria-hidden', 'true');
    rimT = document.createElement('i'); rimT.className = 'lg-rim t';
    rimB = document.createElement('i'); rimB.className = 'lg-rim b';
    pill.append(rimT, rimB);
    body.insertBefore(pill, body.firstChild);
  }

  /* cintura levemente estreitada durante o esticamento */
  function cintura(w, h, p) {
    const r = Math.min(12, h / 2), m = h / 2;
    return `path('M${r},0 H${w - r} Q${w},0 ${w},${r} Q${w - 2 * p},${m} ${w},${h - r} Q${w},${h} ${w - r},${h} H${r} Q0,${h} 0,${h - r} Q${2 * p},${m} 0,${r} Q0,0 ${r},0 Z')`;
  }

  function cobertura(lista, top, bot) {
    for (const it of lista) {
      const ih = it.r.bot - it.r.top || 1;
      const c = Math.max(0, Math.min(bot, it.r.bot) - Math.max(top, it.r.top)) / ih;
      it.el.style.setProperty('--lg-cov', c > 0.995 ? '1' : c.toFixed(3));
    }
  }

  function aplicar(p, estica, desce) {
    cur = p;
    const h = Math.max(1, p.bot - p.top);
    pill.style.top = p.top + 'px'; pill.style.height = h + 'px';
    pill.style.left = p.left + 'px'; pill.style.width = Math.max(1, p.w) + 'px';
    const pinch = Math.min(1, estica) * 6;
    pill.style.clipPath = pinch > 0.25 ? cintura(p.w, h, pinch) : '';
    const lider = desce ? rimB : rimT, outro = desce ? rimT : rimB;
    lider.style.opacity = estica > 0.01 ? Math.min(1, 0.35 + estica * 2.4).toFixed(2) : '0';
    lider.style.height = (1 + Math.min(1, estica) * 3).toFixed(2) + 'px';
    outro.style.opacity = '0'; outro.style.height = '1px';
  }

  /* posiciona sem animar (abrir menu, redimensionar, recolher/expandir) */
  function posicionar() {
    if (!body || animando) return;
    garantirPilula();
    const ult = ativo(), lista = visiveis();
    if (sobre && !lista.includes(sobre)) sobre = null;
    const el = sobre || ult;
    lista.forEach(x => x.classList.toggle('lg-ativo', x === ult));
    if (!el) { pill.classList.remove('on'); cur = null; mola = null; lista.forEach(x => x.style.setProperty('--lg-cov', '0')); return; }
    const r = medir(el);
    aplicar(r, 0, true); mola = null;
    pill.classList.add('on');
    cobertura(lista.map(x => ({ el: x, r: medir(x) })), r.top, r.bot);
    posicionarSeg();
  }

  function irPara(el, soMouse) {
    garantirPilula();
    const lista = visiveis();
    const alvo = medir(el);
    if (!soMouse) {
      gravarKey(chave(el));
      lista.forEach(x => x.classList.toggle('lg-ativo', x === el));
    }
    const vel = soMouse ? 0.45 : 1;                 /* atrás do mouse a pílula anda mais rápido, para não ficar para trás */
    const comR = lista.map(x => ({ el: x, r: medir(x) }));
    cancelAnimationFrame(raf);
    if (!cur || rm.matches || !pill.classList.contains('on')) {
      animando = false; mola = null; aplicar(alvo, 0, true); pill.classList.add('on');
      cobertura(comR, alvo.top, alvo.bot); return;
    }
    if (!ehClaro()) {                               /* v263: borda da frente 300 ms, a de trás 70 + 480 ms */
      mola = null;
      const de = { ...cur };
      const desce = (alvo.top + alvo.bot) >= (de.top + de.bot);
      const t0 = performance.now();
      animando = true;
      const passo = now => {
        const e = now - t0;
        const pL = ease(clamp(e / (LEAD * vel))), pT = ease(clamp((e - TRAIL_D * vel) / (TRAIL * vel)));
        const p = desce
          ? { bot: lerp(de.bot, alvo.bot, pL), top: lerp(de.top, alvo.top, pT) }
          : { top: lerp(de.top, alvo.top, pL), bot: lerp(de.bot, alvo.bot, pT) };
        p.left = lerp(de.left, alvo.left, pL); p.w = lerp(de.w, alvo.w, pL);
        aplicar(p, Math.abs(pL - pT), desce);
        cobertura(comR, p.top, p.bot);
        if (e < DUR * vel) raf = requestAnimationFrame(passo);
        else { animando = false; aplicar(alvo, 0, desce); cobertura(comR, alvo.top, alvo.bot); }
      };
      raf = requestAnimationFrame(passo);
      return;
    }
    /* continua da posição e da velocidade atuais (cliques rápidos não saltam) */
    if (!mola) mola = { top: { x: cur.top, v: 0 }, bot: { x: cur.bot, v: 0 }, left: { x: cur.left, v: 0 }, w: { x: cur.w, v: 0 } };
    const desce = (alvo.top + alvo.bot) >= (mola.top.x + mola.bot.x);
    const frente = desce ? mola.bot : mola.top, tras = desce ? mola.top : mola.bot;
    frente.alvo = desce ? alvo.bot : alvo.top;
    mola.left.alvo = alvo.left; mola.w.alvo = alvo.w;
    if (tras.alvo === undefined) tras.alvo = tras.x;
    const alvoTras = desce ? alvo.top : alvo.bot;
    const hAlvo = alvo.bot - alvo.top;
    const t0 = performance.now();
    let tAnt = t0;
    animando = true;
    const passo = now => {
      if (now - t0 >= ATRASO_TRAS) tras.alvo = alvoTras;
      let dt = Math.min(0.064, (now - tAnt) / 1000); tAnt = now;
      while (dt > 0) {                     /* sub-passos de até 4 ms: estável em qualquer taxa de quadros */
        const h = Math.min(dt, 0.004); dt -= h;
        for (const e of [mola.top, mola.bot, mola.left, mola.w]) {
          const a = -K * (e.x - e.alvo) - C * e.v;
          e.v += a * h; e.x += e.v * h;
        }
      }
      if (mola.bot.x < mola.top.x + 4) mola.bot.x = mola.top.x + 4;
      const p = { top: mola.top.x, bot: mola.bot.x, left: mola.left.x, w: mola.w.x };
      const estica = Math.abs((p.bot - p.top) - hAlvo) / Math.max(1, hAlvo);
      aplicar(p, estica, desce);
      cobertura(comR, p.top, p.bot);
      const parado = [mola.top, mola.bot, mola.left, mola.w].every(e => Math.abs(e.x - e.alvo) < 0.3 && Math.abs(e.v) < 4);
      if (!parado || now - t0 < ATRASO_TRAS + 20) raf = requestAnimationFrame(passo);
      else { animando = false; mola = null; aplicar(alvo, 0, desce); cobertura(comR, alvo.top, alvo.bot); }
    };
    raf = requestAnimationFrame(passo);
  }

  /* ── Pílula horizontal (Layout: Painel / Grafana; v345: também a Rede) ── */
  const segs = {};   /* por seletor (id do bloco): { ant: posição atual, alvo, raf } */
  function posicionarSeg(animar) { document.querySelectorAll('#app-menu .menu-layout-seg').forEach(seg => posicionarUmSeg(seg, animar)); }
  window.sirMoverSeletores = () => posicionarSeg(true);
  function posicionarUmSeg(seg, animar) {
    const id = seg.closest('[id]').id, st = segs[id] || (segs[id] = { ant: null, alvo: null, raf: 0 });
    const on = seg.querySelector('.menu-layout-seg-opt.on');
    let hp = seg.querySelector(':scope > .lg-pill.h');
    if (!on) { hp?.remove(); return; }
    if (!hp) {
      hp = document.createElement('div'); hp.className = 'lg-pill h'; hp.setAttribute('aria-hidden', 'true');
      seg.insertBefore(hp, seg.firstChild);
    }
    const s = seg.getBoundingClientRect(), r = on.getBoundingClientRect();
    const alvo = { a: r.left - s.left, b: r.right - s.left, top: r.top - s.top, h: r.height };
    const pint = p => {
      hp.style.left = p.a + 'px'; hp.style.width = Math.max(1, p.b - p.a) + 'px';
      hp.style.top = alvo.top + 'px'; hp.style.height = alvo.h + 'px';
    };
    if (!animar && st.raf && st.alvo.a === alvo.a && st.alvo.b === alvo.b) { pint(st.ant); return; }   /* já está deslizando para lá */
    cancelAnimationFrame(st.raf); st.raf = 0; st.alvo = alvo;
    if (!animar || !st.ant || rm.matches) { pint(alvo); st.ant = alvo; return; }
    const de = st.ant, dir = alvo.a >= de.a, t0 = performance.now();
    const passo = now => {
      const e = now - t0, pL = ease(clamp(e / LEAD)), pT = ease(clamp((e - TRAIL_D) / TRAIL));
      const p = dir ? { b: lerp(de.b, alvo.b, pL), a: lerp(de.a, alvo.a, pT) }
                    : { a: lerp(de.a, alvo.a, pL), b: lerp(de.b, alvo.b, pT) };
      pint(p); st.ant = p;
      if (e < DUR) st.raf = requestAnimationFrame(passo); else { pint(alvo); st.ant = alvo; st.raf = 0; }
    };
    st.raf = requestAnimationFrame(passo);
  }

  /* ── Entrada em foco (v264): fade + sobe 14px + blur 8px → nítido, ~350 ms ── */
  const QUADROS = [
    { opacity: 0, transform: 'translateY(14px)', filter: 'blur(8px)' },
    { opacity: 1, transform: 'translateY(0)', filter: 'blur(0px)' }
  ];
  const EASE_IN = 'cubic-bezier(.22,1,.36,1)';
  const QUADROS_263 = [
    { opacity: 0.35, filter: 'blur(16px) saturate(0.8)' },
    { opacity: 1, filter: 'blur(0px) saturate(1)' }
  ];
  function foco(el, atraso, semBlur) {
    if (!el || !el.animate || !el.getClientRects().length) return;
    if (rm.matches) { el.animate([{ opacity: 0.6 }, { opacity: 1 }], { duration: 140, easing: 'ease-out' }); return; }
    if (!ehClaro()) {                               /* v263: opacity .35 + blur 16px → nítido em 550 ms */
      el.animate(QUADROS_263, { duration: DUR, delay: atraso || 0, easing: 'cubic-bezier(.215,.61,.355,1)', fill: 'backwards' });
      return;
    }
    const q = semBlur ? QUADROS.map(f => ({ opacity: f.opacity, transform: f.transform })) : QUADROS;
    el.animate(q, { duration: 350, delay: atraso || 0, easing: EASE_IN, fill: 'backwards' });
  }
  /* cards em cascata, 60 ms um após o outro (só os que estão na tela) */
  const UNIDADES = '.nf-hero-grid, #nf-hero-kpis .v2-kpi, .nf-ticker, .v2-kpis:not(#nf-hero-kpis > .v2-kpis) > .v2-kpi, .v2-region-head, .v2-tile, .mapa-calor, .inbox-section, .v2-chart, .v2-timeline';
  function focoPainel() {
    const shell = document.querySelector('.page-shell');
    if (!shell) return;
    if (!ehClaro()) {                               /* v263: topo 0, KPIs 60, conteúdo 120, resto 180 ms */
      const atrasos = [0, 60, 120, 180];
      foco(document.querySelector('header'), 0);
      let j = 0;
      for (const c of shell.children) { if (c.getClientRects().length) foco(c, atrasos[Math.min(j++, 3)]); }
      return;
    }
    const altura = window.innerHeight || 900;
    let i = 0;
    for (const el of shell.querySelectorAll(UNIDADES)) {
      if (!el.getClientRects().length) continue;
      const r = el.getBoundingClientRect();
      if (r.bottom < 0 || r.top > altura) continue;
      foco(el, Math.min(i * 60, 720), i > 14);   /* blur só nos primeiros: mais leve */
      i++;
    }
    if (!i) foco(shell, 0);
  }
  function sairRapido(fn) {
    const shell = document.querySelector('.page-shell');
    if (!shell || rm.matches || !shell.animate || !ehClaro()) { fn(); return; }
    const a = shell.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 120, easing: 'ease-in', fill: 'forwards' });
    let feito = false;
    const rodar = () => { if (feito) return; feito = true; try { fn(); } finally { a.cancel(); } };
    a.onfinish = rodar;
    setTimeout(rodar, 160);   /* aba em segundo plano: a troca acontece mesmo assim */
  }

  /* ── Menu fixo à esquerda em telas largas ── */
  const mqDock = window.matchMedia ? matchMedia('(min-width: 1280px)') : null;
  function aplicarDock() {
    const menu = document.getElementById('app-menu');
    if (!menu || !mqDock) return;
    const dock = mqDock.matches && ehClaro();   /* v319: na Virada o menu volta a ficar recolhido (☰), como nos outros temas */
    document.documentElement.classList.toggle('sir-dock', dock);
    if (dock) {
      document.body.classList.remove('app-menu-open');
      menu.removeAttribute('inert'); menu.setAttribute('aria-hidden', 'false');
    } else if (!document.body.classList.contains('app-menu-open')) {
      menu.setAttribute('inert', ''); menu.setAttribute('aria-hidden', 'true');
    }
  }

  function iniciar() {
    body = document.querySelector('#app-menu .app-menu-body');
    const menu = document.getElementById('app-menu');
    if (!body || !menu) return;
    garantirPilula();

    /* clique num item: a pílula vai até ele (fase de captura: não interfere na ação do botão) */
    let ultimoClique = 0;
    body.addEventListener('click', e => {
      const el = e.target.closest(SEL);
      if (!el || !body.contains(el) || !itens().includes(el)) return;
      ultimoClique = performance.now();
      irPara(el);
    }, true);

    /* v369: segue o mouse (só mouse: no toque a pílula continua no último acessado) */
    body.addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse') return;
      const el = e.target.closest(SEL);
      if (!el || el === sobre || !body.contains(el)) return;
      sobre = el;
      irPara(el, true);
    }, { passive: true });
    body.addEventListener('pointerleave', e => {
      if (e.pointerType !== 'mouse' || !sobre) return;
      sobre = null;
      const ult = ativo();
      if (ult) { irPara(ult, true); return; }
      cancelAnimationFrame(raf); animando = false;
      posicionar();
    });

    /* o menu espera a gota assentar um pouco antes de fechar (só após clicar num item) */
    if (typeof window.closeAppMenu === 'function') {
      const fecharOrig = window.closeAppMenu;
      let tFechar = 0;
      window.closeAppMenu = function () {
        clearTimeout(tFechar);
        if (!rm.matches && performance.now() - ultimoClique < 60) {
          tFechar = setTimeout(() => fecharOrig.apply(this, arguments), 320);
          return;
        }
        return fecharOrig.apply(this, arguments);
      };
    }

    /* abrir a gaveta / mudar conteúdo / redimensionar → recalcula sem animar */
    let agendado = 0;
    const agendar = () => { cancelAnimationFrame(agendado); agendado = requestAnimationFrame(() => posicionar()); };
    new MutationObserver(ms => {
      if (ms.some(m => m.target !== pill && !(pill && pill.contains(m.target)))) agendar();
    }).observe(body, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden', 'class'] });
    new MutationObserver(() => { if (!document.body.classList.contains('app-menu-open') && !document.documentElement.classList.contains('sir-dock')) sobre = null; agendar(); }).observe(document.body, { attributes: true, attributeFilter: ['class'] });
    if ('ResizeObserver' in window) new ResizeObserver(agendar).observe(body);
    window.addEventListener('resize', agendar, { passive: true });
    posicionar();

    /* Layout / escopo: o painel antigo some rápido e o novo entra em foco */
    ['setLayout', 'setV2Scope'].forEach(nome => {
      const orig = window[nome];
      if (typeof orig !== 'function') return;
      window[nome] = function () {
        const self = this, args = arguments;
        sairRapido(() => {
          orig.apply(self, args);
          requestAnimationFrame(() => { focoPainel(); if (nome === 'setLayout') posicionarSeg(true); });
        });
      };
    });

    /* primeira chegada dos dados: os cards entram em cascata (as atualizações seguintes não animam) */
    if (typeof window.onDataReady === 'function') {
      const origDados = window.onDataReady;
      let primeira = true;
      window.onDataReady = function () {
        const r = origDados.apply(this, arguments);
        if (primeira) { primeira = false; if (ehClaro()) requestAnimationFrame(focoPainel); }
        return r;
      };
    }

    /* menu fixo em telas largas */
    if (mqDock) {
      aplicarDock();
      (mqDock.addEventListener ? mqDock.addEventListener('change', () => { aplicarDock(); agendar(); }) : mqDock.addListener(aplicarDock));
    }

    /* Janelas (modais) também entram em foco */
    new MutationObserver(ms => {
      for (const m of ms) {
        const t = m.target;
        if (!t.classList || !t.classList.contains('modal-overlay') || !t.classList.contains('active')) continue;
        if ((m.oldValue || '').split(/\s+/).includes('active') || t.classList.contains('em-gota')) continue;
        foco(t.querySelector('.modal-content') || t.firstElementChild, 0);
      }
    }).observe(document.body, { attributes: true, attributeFilter: ['class'], attributeOldValue: true, subtree: true });

    /* abertura inicial: no tema Claro os cards entram quando os dados chegam; nos outros, como na v263 */
    if (ehClaro()) foco(document.querySelector('header'), 0); else focoPainel();
    /* trocou de tema: menu fixo/gaveta e pílula se ajustam sem animar */
    new MutationObserver(() => { aplicarDock(); agendar(); })
      .observe(document.documentElement, { attributes: true, attributeFilter: ['data-skin'] });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar);
  else iniciar();
})();
