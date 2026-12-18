/* ══════════════════════════════════════════════════════════════
   v263 — Menu lateral "Liquid Glass" + entrada em foco do painel
   Liga SÓ na versão BACKUP (SIR_IS_BACKUP). Vale para todos os temas.
   • Uma única pílula de vidro atrás do item ativo; ao trocar de item a borda
     da frente anda primeiro (300 ms) e a de trás persegue (70 ms + 480 ms),
     easeOutCubic, 550 ms no total, sem bounce. Cliques rápidos continuam da
     posição atual (sem salto, sem pílula duplicada).
   • Painel / janelas entram em foco: opacity .35 + blur(16px) → nítido em
     550 ms, escalonado 0/60/120/180 ms, sem mudar a posição de nada.
   • prefers-reduced-motion: sem esticar e sem blur (troca imediata / fade curto).
   Não muda rotas, nomes, ordem nem a função de nenhum botão.
   ══════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (typeof SIR_IS_BACKUP === 'undefined' || !SIR_IS_BACKUP) return;
  document.documentElement.classList.add('sir-lg');

  const DUR = 550, LEAD = 300, TRAIL_D = 70, TRAIL = 480;
  const KEY = 'sir-lg-ativo';
  const SEL = '#header-action-btns .tool-group-btn, .btn-offline-feed, .menu-layout-opt';
  const rm = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  const ease = t => 1 - Math.pow(1 - t, 3);                     /* easeOutCubic */
  const clamp = t => t < 0 ? 0 : t > 1 ? 1 : t;
  const lerp = (a, b, p) => a + (b - a) * p;

  let body = null, pill = null, rimT = null, rimB = null;
  let cur = null;          /* {top, bot, left, w} posição atual da pílula */
  let raf = 0, animando = false;

  const lerKey = () => { try { return localStorage.getItem(KEY) || ''; } catch (e) { return ''; } };
  const gravarKey = k => { try { localStorage.setItem(KEY, k); } catch (e) { /* sem armazenamento */ } };
  const chave = el => el.id || (el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 48);

  function itens() {
    if (!body) return [];
    return Array.from(body.querySelectorAll(SEL)).filter(el =>
      !el.hasAttribute('data-menu-keep-open') &&
      !el.classList.contains('menu-gestao-toggle') && !el.classList.contains('menu-avancado-toggle') &&
      el.getClientRects().length);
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
    pill.style.left = p.left + 'px'; pill.style.width = p.w + 'px';
    const pinch = estica * 6;
    pill.style.clipPath = pinch > 0.25 ? cintura(p.w, h, pinch) : '';
    /* rim da borda líder mais grosso e brilhante; o inferior brilha no movimento */
    const lider = desce ? rimB : rimT, outro = desce ? rimT : rimB;
    lider.style.opacity = estica > 0.01 ? Math.min(1, 0.35 + estica * 2.4).toFixed(2) : '0';
    lider.style.height = (1 + estica * 3).toFixed(2) + 'px';
    outro.style.opacity = estica > 0.01 && !desce ? (estica * 1.2).toFixed(2) : '0';
    outro.style.height = '1px';
  }

  /* posiciona sem animar (abrir menu, redimensionar, recolher/expandir) */
  function posicionar() {
    if (!body || animando) return;
    garantirPilula();
    const el = ativo();
    const lista = itens();
    lista.forEach(x => x.classList.toggle('lg-ativo', x === el));
    if (!el) { pill.classList.remove('on'); cur = null; lista.forEach(x => x.style.setProperty('--lg-cov', '0')); return; }
    const r = medir(el);
    aplicar(r, 0, true);
    pill.classList.add('on');
    cobertura(lista.map(x => ({ el: x, r: medir(x) })), r.top, r.bot);
    posicionarSeg();
  }

  function irPara(el) {
    garantirPilula();
    const lista = itens();
    const alvo = medir(el);
    gravarKey(chave(el));
    lista.forEach(x => x.classList.toggle('lg-ativo', x === el));
    const comR = lista.map(x => ({ el: x, r: medir(x) }));
    cancelAnimationFrame(raf);
    if (!cur || rm.matches || !pill.classList.contains('on')) {
      animando = false; aplicar(alvo, 0, true); pill.classList.add('on');
      cobertura(comR, alvo.top, alvo.bot); return;
    }
    const de = { ...cur };                      /* continua da posição interpolada atual */
    const desce = (alvo.top + alvo.bot) >= (de.top + de.bot);
    const t0 = performance.now();
    animando = true;
    const passo = now => {
      const e = now - t0;
      const pL = ease(clamp(e / LEAD)), pT = ease(clamp((e - TRAIL_D) / TRAIL));
      const p = desce
        ? { bot: lerp(de.bot, alvo.bot, pL), top: lerp(de.top, alvo.top, pT) }
        : { top: lerp(de.top, alvo.top, pL), bot: lerp(de.bot, alvo.bot, pT) };
      p.left = lerp(de.left, alvo.left, pL); p.w = lerp(de.w, alvo.w, pL);
      aplicar(p, Math.abs(pL - pT), desce);
      cobertura(comR, p.top, p.bot);
      if (e < DUR) raf = requestAnimationFrame(passo);
      else { animando = false; aplicar(alvo, 0, desce); cobertura(comR, alvo.top, alvo.bot); }
    };
    raf = requestAnimationFrame(passo);
  }

  /* ── Pílula horizontal (Layout: Painel / Grafana) ── */
  let segAnt = null, segRaf = 0;
  function posicionarSeg(animar) {
    const seg = document.querySelector('#app-menu .menu-layout-seg');
    if (!seg) return;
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
    cancelAnimationFrame(segRaf);
    if (!animar || !segAnt || rm.matches) { pint(alvo); segAnt = alvo; return; }
    const de = segAnt, dir = alvo.a >= de.a, t0 = performance.now();
    const passo = now => {
      const e = now - t0, pL = ease(clamp(e / LEAD)), pT = ease(clamp((e - TRAIL_D) / TRAIL));
      const p = dir ? { b: lerp(de.b, alvo.b, pL), a: lerp(de.a, alvo.a, pT) }
                    : { a: lerp(de.a, alvo.a, pL), b: lerp(de.b, alvo.b, pT) };
      pint(p); segAnt = p;
      if (e < DUR) segRaf = requestAnimationFrame(passo); else { pint(alvo); segAnt = alvo; }
    };
    segRaf = requestAnimationFrame(passo);
  }

  /* ── Entrada em foco (painel e janelas) ── */
  const QUADROS = [
    { opacity: 0.35, filter: 'blur(16px) saturate(0.8)' },
    { opacity: 1, filter: 'blur(0px) saturate(1)' }
  ];
  function foco(el, atraso) {
    if (!el || !el.animate || !el.getClientRects().length) return;
    if (rm.matches) { el.animate([{ opacity: 0.6 }, { opacity: 1 }], { duration: 140, easing: 'ease-out' }); return; }
    el.classList.add('lg-foco');
    const a = el.animate(QUADROS, { duration: DUR, delay: atraso || 0, easing: 'cubic-bezier(.215,.61,.355,1)', fill: 'backwards' });
    a.onfinish = a.oncancel = () => el.classList.remove('lg-foco');
  }
  function focoPainel() {
    const atrasos = [0, 60, 120, 180];
    const shell = document.querySelector('.page-shell');
    foco(document.querySelector('header'), 0);
    if (!shell) return;
    let i = 0;
    for (const c of shell.children) {
      if (!c.getClientRects().length) continue;
      foco(c, atrasos[Math.min(i++, 3)]);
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
    new MutationObserver(agendar).observe(document.body, { attributes: true, attributeFilter: ['class'] });
    if ('ResizeObserver' in window) new ResizeObserver(agendar).observe(body);
    window.addEventListener('resize', agendar, { passive: true });
    posicionar();

    /* Layout / escopo: a página nova entra em foco e a pílula horizontal desliza */
    ['setLayout', 'setV2Scope'].forEach(nome => {
      const orig = window[nome];
      if (typeof orig !== 'function') return;
      window[nome] = function () {
        const r = orig.apply(this, arguments);
        requestAnimationFrame(() => { focoPainel(); if (nome === 'setLayout') posicionarSeg(true); });
        return r;
      };
    });

    /* Janelas (modais) também entram em foco */
    new MutationObserver(ms => {
      for (const m of ms) {
        const t = m.target;
        if (!t.classList || !t.classList.contains('modal-overlay') || !t.classList.contains('active')) continue;
        if ((m.oldValue || '').split(/\s+/).includes('active')) continue;
        foco(t.querySelector('.modal-content') || t.firstElementChild, 0);
      }
    }).observe(document.body, { attributes: true, attributeFilter: ['class'], attributeOldValue: true, subtree: true });

    focoPainel();          /* abertura inicial */
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar);
  else iniciar();
})();
