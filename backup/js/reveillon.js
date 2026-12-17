/* ══════════════════════════════════════════════════════════════
   v257 — Tema "Virada 2026→2027" (Exclusivo do Desenvolvedor)
   - Liga/desliga automaticamente conforme <html data-skin="reveillon">.
   - Canvas leve (~30 fps) com pó dourado + fogos discretos nas bordas,
     sem bloquear cliques; para quando a aba fica oculta ou em
     "reduzir movimento" / Alto Contraste.
   - Selo animado 2026 → 2027 com contagem regressiva ao vivo no Hero.
   ══════════════════════════════════════════════════════════════ */
(function () {
  const CORES = ['#F5D061', '#FFEAA7', '#38BDF8', '#A5B4FC', '#F8FAFC'];
  const menosMov = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  const VIRADA_AT = new Date(2027, 0, 1, 0, 0, 0).getTime();

  let cv = null, ctx = null, dust = [], sparks = [], raf = 0, ultimo = 0, W = 0, H = 0, dpr = 1, nextBurst = 0, cdTimer = 0;

  const ativo = () => document.documentElement.getAttribute('data-skin') === 'reveillon';

  function fmtCountdown() {
    const diff = VIRADA_AT - Date.now();
    if (diff <= 0) return 'Feliz 2027 · COP REDE';
    const d = Math.floor(diff / 86400000);
    const h = Math.floor((diff % 86400000) / 3600000);
    const m = Math.floor((diff % 3600000) / 60000);
    const s = Math.floor((diff % 60000) / 1000);
    const p = n => String(n).padStart(2, '0');
    return `${d}d ${p(h)}:${p(m)}:${p(s)} para 2027`;
  }

  function decorarHero() {
    const hero = document.getElementById('nf-hero');
    if (!hero) return;
    if (!hero.querySelector('.rev-luzes')) {
      const fio = document.createElement('div');
      fio.className = 'rev-luzes';
      fio.setAttribute('aria-hidden', 'true');
      const n = Math.max(8, Math.min(24, Math.round(hero.clientWidth / 44)));
      fio.innerHTML = Array.from({ length: n }, (_, i) =>
        `<i style="--c:${CORES[i % CORES.length]};--d:${((i * 0.41) % 2.4).toFixed(2)}s"></i>`
      ).join('');
      hero.appendChild(fio);
    }
    let badge = hero.querySelector('.rev-badge-2027');
    if (!badge) {
      const sub = hero.querySelector('.nf-hero-sub') || hero.querySelector('.nf-hero-title');
      if (sub && sub.parentElement) {
        badge = document.createElement('div');
        badge.className = 'rev-badge-2027';
        badge.innerHTML = '<span class="rev-year-old">2026</span><span class="rev-year-arrow">→</span><span class="rev-year-new">2027</span><span class="rev-countdown" id="rev-cd"></span>';
        sub.parentElement.insertBefore(badge, sub.nextSibling);
      }
    }
    const cd = document.getElementById('rev-cd');
    if (cd) cd.textContent = fmtCountdown();
  }

  function novoDust(espalhar) {
    const r = 0.7 + Math.random() * 1.9;
    return {
      x: Math.random() * W,
      y: espalhar ? Math.random() * H : H + 6,
      r,
      vy: 8 + Math.random() * 14,
      amp: 5 + Math.random() * 12,
      fase: Math.random() * 6.28,
      vf: 0.5 + Math.random() * 0.8,
      a: 0.25 + Math.random() * 0.45,
      cor: CORES[Math.floor(Math.random() * CORES.length)]
    };
  }

  function criarFogo() {
    if (sparks.length > 90) return;
    const cx = W * (0.12 + Math.random() * 0.76);
    const cy = H * (0.10 + Math.random() * 0.28);
    const cor = CORES[Math.floor(Math.random() * CORES.length)];
    const count = 16;
    for (let i = 0; i < count; i++) {
      const ang = (i / count) * Math.PI * 2 + Math.random() * 0.22;
      const spd = 28 + Math.random() * 48;
      sparks.push({
        x: cx, y: cy,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        life: 1,
        decay: 0.65 + Math.random() * 0.45,
        r: 1.2 + Math.random() * 1.3,
        cor
      });
    }
  }

  function medir() {
    if (!cv || !ctx) return;
    dpr = Math.min(2, window.devicePixelRatio || 1);
    W = innerWidth; H = innerHeight;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const alvo = Math.round(Math.min(55, Math.max(20, (W * H) / 26000)));
    while (dust.length < alvo) dust.push(novoDust(true));
    dust.length = alvo;
  }

  function quadro(t) {
    raf = requestAnimationFrame(quadro);
    if (t - ultimo < 32) return;
    const dt = Math.min(0.1, (t - ultimo) / 1000 || 0.033);
    ultimo = t;
    ctx.clearRect(0, 0, W, H);

    for (const f of dust) {
      f.y -= f.vy * dt;
      f.fase += f.vf * dt;
      const x = f.x + Math.sin(f.fase) * f.amp;
      if (f.y < -6) Object.assign(f, novoDust(false));
      ctx.globalAlpha = f.a;
      ctx.fillStyle = f.cor;
      ctx.beginPath();
      ctx.arc(x, f.y, f.r, 0, 6.2832);
      ctx.fill();
    }

    if (t > nextBurst) {
      criarFogo();
      nextBurst = t + 2200 + Math.random() * 2600;
    }

    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.vy += 22 * dt;
      s.vx *= 0.985;
      s.life -= s.decay * dt;
      if (s.life <= 0) { sparks.splice(i, 1); continue; }
      ctx.globalAlpha = Math.max(0, s.life * 0.85);
      ctx.fillStyle = s.cor;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, 6.2832);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function ligar() {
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
    nextBurst = performance.now() + 500;
    raf = requestAnimationFrame(quadro);
  }

  function desligar() {
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    sparks = [];
    if (cv) { if (ctx) ctx.clearRect(0, 0, W, H); cv.hidden = true; }
  }

  function sincronizar() {
    if (!document.body) return;
    if (ativo() && !document.body.classList.contains('high-contrast')) {
      ligar();
      decorarHero();
      if (!cdTimer) {
        cdTimer = setInterval(() => {
          if (ativo() && !document.hidden) {
            const cd = document.getElementById('rev-cd');
            if (cd) cd.textContent = fmtCountdown();
            else decorarHero();
          }
        }, 1000);
      }
    } else {
      desligar();
      if (cdTimer) { clearInterval(cdTimer); cdTimer = 0; }
      document.querySelectorAll('.rev-luzes,.rev-badge-2027').forEach(e => e.remove());
    }
  }

  new MutationObserver(sincronizar).observe(document.documentElement, { attributes: true, attributeFilter: ['data-skin'] });
  const obsBody = () => new MutationObserver(sincronizar).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  if (document.body) obsBody(); else document.addEventListener('DOMContentLoaded', obsBody);
  document.addEventListener('visibilitychange', () => { if (document.hidden) desligar(); else sincronizar(); });
  if (menosMov.addEventListener) menosMov.addEventListener('change', () => { desligar(); sincronizar(); });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', sincronizar); else sincronizar();
  addEventListener('load', sincronizar);
})();
