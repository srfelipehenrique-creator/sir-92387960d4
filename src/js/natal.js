/* ══════════════════════════════════════════════════════════════
   v164 — Tema Natal: neve leve e pisca-pisca do destaque
   - Liga/desliga sozinho conforme <html data-skin="natal">.
   - Neve num canvas por cima do painel (não recebe cliques), poucos
     flocos, ~30 quadros/s; para quando a aba fica oculta.
   - Respeita "reduzir movimento" do aparelho e o Alto Contraste.
   ══════════════════════════════════════════════════════════════ */
(function () {
  const CORES = ['#FF4D5E', '#F4D98B', '#5BD08F', '#7CC4FF', '#FBF7EF'];
  const menosMov = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  let cv = null, ctx = null, flocos = [], raf = 0, ultimo = 0, W = 0, H = 0, dpr = 1;

  const ativo = () => document.documentElement.getAttribute('data-skin') === 'natal';

  function luzes() {
    if (window.SirNatalPlus?.luzes()) return;   /* v359: lâmpadas novas (js/natal-plus.js) */
    const hero = document.getElementById('nf-hero');
    if (!hero || hero.querySelector('.natal-luzes')) return;
    const fio = document.createElement('div');
    fio.className = 'natal-luzes'; fio.setAttribute('aria-hidden', 'true');
    const n = Math.max(8, Math.min(26, Math.round(hero.clientWidth / 42)));
    fio.innerHTML = Array.from({ length: n }, (_, i) =>
      `<i style="--c:${CORES[i % CORES.length]};--d:${(i * 0.37 % 2.4).toFixed(2)}s"></i>`).join('');
    hero.appendChild(fio);
  }

  function medir() {
    dpr = Math.min(2, window.devicePixelRatio || 1);
    W = innerWidth; H = innerHeight;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const alvo = Math.round(Math.min(90, Math.max(28, W * H / 16000)));   /* neve leve */
    while (flocos.length < alvo) flocos.push(novo(true));
    flocos.length = alvo;
  }
  function novo(espalhar) {
    const r = 0.8 + Math.random() * 2.2;
    return {
      x: Math.random() * W, y: espalhar ? Math.random() * H : -6,
      r, vy: 12 + r * 9 + Math.random() * 8,          /* px/s: os maiores caem um pouco mais rápido */
      amp: 6 + Math.random() * 14, fase: Math.random() * 6.28, vf: 0.4 + Math.random() * 0.7,
      a: 0.35 + Math.random() * 0.5
    };
  }
  function quadro(t) {
    raf = requestAnimationFrame(quadro);
    if (t - ultimo < (W < 700 && window.SirNatalPlus?.ligado() ? 48 : 32)) return;   /* ~30 quadros/s bastam; ~20 no celular (v359), para não esquentar */
    const dt = Math.min(0.1, (t - ultimo) / 1000 || 0.033); ultimo = t;
    ctx.clearRect(0, 0, W, H);
    for (const f of flocos) {
      f.y += f.vy * dt; f.fase += f.vf * dt;
      const x = f.x + Math.sin(f.fase) * f.amp;
      if (f.y > H + 6) Object.assign(f, novo(false), { x: Math.random() * W });
      ctx.globalAlpha = f.a;
      ctx.beginPath(); ctx.arc(x, f.y, f.r, 0, 6.2832); ctx.fillStyle = '#FFFFFF'; ctx.fill();
    }
    ctx.globalAlpha = 1;
    window.SirNatalPlus?.quadro(ctx, dt, flocos, W, H);   /* v359: neve acumulando */
  }
  function ligarNeve() {
    if (raf || menosMov.matches || document.hidden || document.body.classList.contains('high-contrast')) return;
    if (!cv) {
      cv = document.createElement('canvas'); cv.id = 'natal-neve'; cv.setAttribute('aria-hidden', 'true');
      ctx = cv.getContext('2d');
      document.body.appendChild(cv);
      addEventListener('resize', () => { if (cv) medir(); }, { passive: true });
    }
    cv.hidden = false; medir(); ultimo = 0; raf = requestAnimationFrame(quadro);
  }
  function desligarNeve() {
    if (raf) cancelAnimationFrame(raf); raf = 0;
    if (cv) { ctx.clearRect(0, 0, W, H); cv.hidden = true; }
  }

  let _natalBootAdiado = true;
  function ligarNeveAgendado() {
    if (!_natalBootAdiado) { ligarNeve(); return; }
    _natalBootAdiado = false;
    const go = () => { if (ativo()) ligarNeve(); };
    if (typeof requestIdleCallback === 'function') requestIdleCallback(go, { timeout: 900 });
    else setTimeout(go, 600);
  }
  function sincronizar() {
    if (!document.body) return;
    if (ativo() && document.body.classList.contains('high-contrast')) desligarNeve();
    if (ativo()) { ligarNeveAgendado(); luzes(); }
    else { _natalBootAdiado = false; desligarNeve(); document.querySelectorAll('.natal-luzes').forEach(e => e.remove()); }
  }

  new MutationObserver(sincronizar).observe(document.documentElement, { attributes: true, attributeFilter: ['data-skin'] });
  const obsBody = () => new MutationObserver(sincronizar).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  if (document.body) obsBody(); else document.addEventListener('DOMContentLoaded', obsBody);
  document.addEventListener('visibilitychange', () => { if (document.hidden) desligarNeve(); else sincronizar(); });
  if (menosMov.addEventListener) menosMov.addEventListener('change', () => { desligarNeve(); sincronizar(); });
  /* o destaque é redesenhado a cada atualização: recoloca o fio de luzes quando dados chegam */
  addEventListener('sir:data-ready', () => { if (ativo() && !document.hidden) luzes(); });
  setInterval(() => { if (ativo() && !document.hidden) luzes(); }, 15000);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', sincronizar); else sincronizar();
  addEventListener('load', sincronizar);
})();
