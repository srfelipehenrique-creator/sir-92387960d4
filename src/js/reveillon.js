/* ══════════════════════════════════════════════════════════════
   v258 — Tema "Virada 2026→2027" (Exclusivo do Desenvolvedor)
   - Liga/desliga automaticamente conforme <html data-skin="reveillon">.
   - Contagem regressiva ampla, suave e animada no Hero (Dias/Horas/Min/Seg)
     com transição fluida apenas no dígito que muda e barra de progresso 2026→2027.
   - Partículas champanhe ultradiscretas em movimento lento (24 fps).
   ══════════════════════════════════════════════════════════════ */
(function () {
  const menosMov = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  const INICIO_2026 = new Date(2026, 0, 1, 0, 0, 0).getTime();
  const VIRADA_2027 = new Date(2027, 0, 1, 0, 0, 0).getTime();

  let cv = null, ctx = null, motes = [], raf = 0, ultimo = 0, W = 0, H = 0, dpr = 1, cdTimer = 0;
  let lastVals = { d: '', h: '', m: '', s: '' };

  const ativo = () => document.documentElement.getAttribute('data-skin') === 'reveillon';

  function garantirWidget() {
    const hero = document.getElementById('nf-hero');
    if (!hero) return null;
    let wrap = hero.querySelector('.rev-cd-wrap');
    if (!wrap) {
      const sub = hero.querySelector('.nf-hero-sub') || hero.querySelector('.nf-hero-title');
      if (!sub || !sub.parentElement) return null;
      wrap = document.createElement('div');
      wrap.className = 'rev-cd-wrap';
      wrap.innerHTML = `
        <div class="rev-cd-top">
          <span class="rev-cd-years">
            <span class="rev-cd-old">2026</span>
            <span class="rev-cd-arrow" aria-hidden="true">→</span>
            <span class="rev-cd-new">2027</span>
          </span>
          <span class="rev-cd-pct" id="rev-cd-pct"></span>
        </div>
        <div class="rev-cd-grid" id="rev-cd-grid">
          <div class="rev-cd-box"><span class="rev-cd-num" id="rev-d">--</span><span class="rev-cd-lbl">Dias</span></div>
          <div class="rev-cd-box"><span class="rev-cd-num" id="rev-h">--</span><span class="rev-cd-lbl">Horas</span></div>
          <div class="rev-cd-box"><span class="rev-cd-num" id="rev-m">--</span><span class="rev-cd-lbl">Min</span></div>
          <div class="rev-cd-box"><span class="rev-cd-num" id="rev-s">--</span><span class="rev-cd-lbl">Seg</span></div>
        </div>
        <div class="rev-cd-done" id="rev-cd-done" hidden>Feliz 2027 · COP REDE</div>
        <div class="rev-cd-bar" aria-hidden="true"><div class="rev-cd-bar-fill" id="rev-cd-fill" style="width:0%"></div></div>`;
      sub.parentElement.insertBefore(wrap, sub.nextSibling);
      lastVals = { d: '', h: '', m: '', s: '' };
    }
    return wrap;
  }

  function animarValor(id, val) {
    const el = document.getElementById('rev-' + id);
    if (!el) return;
    if (lastVals[id] !== val) {
      lastVals[id] = val;
      el.textContent = val;
      el.classList.remove('tick');
      void el.offsetWidth;
      el.classList.add('tick');
    }
  }

  function atualizarContagem() {
    const wrap = garantirWidget();
    if (!wrap) return;
    const now = Date.now();
    const diff = VIRADA_2027 - now;
    const grid = document.getElementById('rev-cd-grid');
    const done = document.getElementById('rev-cd-done');
    const pctEl = document.getElementById('rev-cd-pct');
    const fill = document.getElementById('rev-cd-fill');

    const pct = Math.max(0, Math.min(100, ((now - INICIO_2026) / (VIRADA_2027 - INICIO_2026)) * 100));
    if (pctEl) pctEl.textContent = `${pct.toFixed(2)}% de 2026`;
    if (fill) fill.style.width = `${pct.toFixed(2)}%`;

    if (diff <= 0) {
      if (grid) grid.hidden = true;
      if (done) done.hidden = false;
      return;
    }
    if (grid) grid.hidden = false;
    if (done) done.hidden = true;

    const p = n => String(n).padStart(2, '0');
    const d = String(Math.floor(diff / 86400000));
    const h = p(Math.floor((diff % 86400000) / 3600000));
    const m = p(Math.floor((diff % 3600000) / 60000));
    const s = p(Math.floor((diff % 60000) / 1000));
    animarValor('d', d);
    animarValor('h', h);
    animarValor('m', m);
    animarValor('s', s);
  }

  function novoMote(espalhar) {
    const r = 1 + Math.random() * 2;
    return {
      x: Math.random() * W,
      y: espalhar ? Math.random() * H : H + 8,
      r,
      vy: 5 + Math.random() * 7,
      amp: 4 + Math.random() * 8,
      fase: Math.random() * 6.28,
      vf: 0.35 + Math.random() * 0.45,
      a: 0.12 + Math.random() * 0.16
    };
  }

  function medir() {
    if (!cv || !ctx) return;
    dpr = Math.min(2, window.devicePixelRatio || 1);
    W = innerWidth; H = innerHeight;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const alvo = Math.round(Math.min(24, Math.max(10, (W * H) / 65000)));
    while (motes.length < alvo) motes.push(novoMote(true));
    motes.length = alvo;
  }

  function quadro(t) {
    raf = requestAnimationFrame(quadro);
    if (t - ultimo < 42) return;
    const dt = Math.min(0.1, (t - ultimo) / 1000 || 0.042);
    ultimo = t;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#B89235';
    for (const f of motes) {
      f.y -= f.vy * dt;
      f.fase += f.vf * dt;
      const x = f.x + Math.sin(f.fase) * f.amp;
      if (f.y < -8) Object.assign(f, novoMote(false));
      ctx.globalAlpha = f.a;
      ctx.beginPath();
      ctx.arc(x, f.y, f.r, 0, 6.2832);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function ligarFx() {
    if (raf || menosMov.matches || document.hidden || document.body.classList.contains('high-contrast')) return;
    if (!cv) {
      cv = document.createElement('canvas');
      cv.id = 'reveillon-fx';
      cv.setAttribute('aria-hidden', 'true');
      ctx = cv.getContext('2d');
      if (!ctx) { cv = null; return; }
      document.body.appendChild(cv);
      addEventListener('resize', () => { if (cv) medir(); }, { passive: true });
    }
    if (!ctx) return;
    cv.hidden = false;
    medir();
    ultimo = 0;
    raf = requestAnimationFrame(quadro);
  }

  function desligarFx() {
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    if (cv) { if (ctx) ctx.clearRect(0, 0, W, H); cv.hidden = true; }
  }

  function sincronizar() {
    if (!document.body) return;
    if (ativo() && !document.body.classList.contains('high-contrast')) {
      ligarFx();
      atualizarContagem();
      if (!cdTimer) {
        cdTimer = setInterval(() => { if (ativo() && !document.hidden) atualizarContagem(); }, 1000);
      }
    } else {
      desligarFx();
      if (cdTimer) { clearInterval(cdTimer); cdTimer = 0; }
      document.querySelectorAll('.rev-cd-wrap').forEach(e => e.remove());
    }
  }

  new MutationObserver(sincronizar).observe(document.documentElement, { attributes: true, attributeFilter: ['data-skin'] });
  const obsBody = () => new MutationObserver(sincronizar).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  if (document.body) obsBody(); else document.addEventListener('DOMContentLoaded', obsBody);
  document.addEventListener('visibilitychange', () => { if (document.hidden) desligarFx(); else sincronizar(); });
  if (menosMov.addEventListener) menosMov.addEventListener('change', () => { desligarFx(); sincronizar(); });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', sincronizar); else sincronizar();
  addEventListener('load', sincronizar);
})();
