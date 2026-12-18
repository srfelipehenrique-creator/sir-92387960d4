/* ══════════════════════════════════════════════════════════════
   v259 — Tema "Virada 2026→2027" (Exclusivo do Desenvolvedor)
   Recriação fiel do protótipo Obsidian + Prata + Gold:
   - Barra de contagem regressiva em tempo real + botão Simular Virada 2027
     + seletor Prata 2026 / Transição / Dourado 2027.
   - Overlay celebratório "FELIZ 2027!" com SVG comemorativo.
   - Motor de fogos de artifício Prata & Dourado em tela cheia.
   ══════════════════════════════════════════════════════════════ */
(function () {
  const TARGET_AT = new Date('2027-01-01T00:00:00-03:00').getTime();
  const FW_COLORS = ['#ffffff', '#e2e8f0', '#cbd5e1', '#fef08a', '#fde68a', '#d4af37', '#f3e5ab'];
  const menosMov = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };

  let cv = null, ctx = null, particles = [], raf = 0;
  let celebrationActive = false, autoLaunch = null, cdTimer = 0, subMode = 'transition';

  const ativo = () => document.documentElement.getAttribute('data-skin') === 'reveillon';
  /* v262: liga/desliga uma classe sem reescrever o atributo quando já está como deveria */
  const _cls = (el, nome, on) => { if (el.classList.contains(nome) !== !!on) el.classList.toggle(nome, !!on); };

  try {
    const saved = localStorage.getItem('sir_rev_submode');
    if (saved === 'silver' || saved === 'gold' || saved === 'transition') subMode = saved;
  } catch (e) { window._sirIgnora?.(e, 'reveillon:init'); }

  function aplicarSubModo(mode) {
    subMode = mode;
    try { localStorage.setItem('sir_rev_submode', mode); } catch (e) { window._sirIgnora?.(e, 'reveillon:sub'); }
    if (!document.body) return;
    /* v262: só mexe na classe do body se mudar de verdade — classList.remove/add sempre reescreve o
       atributo "class" e dispara o observador abaixo, que chamava esta função de novo (loop infinito) */
    _cls(document.body, 'theme-silver', ativo() && mode === 'silver');
    _cls(document.body, 'theme-gold', ativo() && mode === 'gold');
    document.querySelectorAll('.rev-submode-btn').forEach(b => {
      const on = b.getAttribute('data-rev-mode') === mode;
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }

  function garantirHudBar() {
    const host = document.getElementById('nf-hero') || document.querySelector('.page-shell');
    if (!host) return;
    let bar = document.getElementById('rev-hud-bar');
    if (bar) return;
    bar = document.createElement('div');
    bar.id = 'rev-hud-bar';
    bar.className = 'rev-hud-bar';
    bar.innerHTML = `
      <div class="rev-hud-left">
        <span class="rev-hud-tag">Virada <b>2027</b></span>
        <div class="rev-hud-clock" id="rev-clock">
          <span id="rev-cd-days">00</span><span class="rev-hud-unit">d</span>
          <span class="rev-hud-sep">:</span>
          <span id="rev-cd-hours">00</span><span class="rev-hud-unit">h</span>
          <span class="rev-hud-sep">:</span>
          <span id="rev-cd-mins">00</span><span class="rev-hud-unit">m</span>
          <span class="rev-hud-sep">:</span>
          <span id="rev-cd-secs">00</span><span class="rev-hud-unit">s</span>
        </div>
        <button type="button" class="rev-btn-sim" id="rev-btn-sim">🎆 Simular Virada 2027</button>
      </div>
      <div class="rev-submodes" role="group" aria-label="Estilo metálico">
        <button type="button" class="rev-submode-btn" data-rev-mode="silver">Prata 2026</button>
        <button type="button" class="rev-submode-btn" data-rev-mode="transition">Transição</button>
        <button type="button" class="rev-submode-btn" data-rev-mode="gold">Dourado 2027</button>
      </div>`;
    host.insertBefore(bar, host.firstChild);
    bar.querySelector('#rev-btn-sim').addEventListener('click', triggerCelebration);
    bar.querySelectorAll('.rev-submode-btn').forEach(btn => {
      btn.addEventListener('click', () => aplicarSubModo(btn.getAttribute('data-rev-mode')));
    });
    aplicarSubModo(subMode);
  }

  function atualizarRelogio() {
    garantirHudBar();
    const diff = TARGET_AT - Date.now();
    const dEl = document.getElementById('rev-cd-days');
    if (!dEl) return;
    if (diff <= 0) {
      dEl.textContent = '00';
      document.getElementById('rev-cd-hours').textContent = '00';
      document.getElementById('rev-cd-mins').textContent = '00';
      document.getElementById('rev-cd-secs').textContent = '00';
      return;
    }
    const p = n => String(n).padStart(2, '0');
    dEl.textContent = p(Math.floor(diff / 86400000));
    document.getElementById('rev-cd-hours').textContent = p(Math.floor((diff % 86400000) / 3600000));
    document.getElementById('rev-cd-mins').textContent = p(Math.floor((diff % 3600000) / 60000));
    document.getElementById('rev-cd-secs').textContent = p(Math.floor((diff % 60000) / 1000));
  }

  function garantirOverlay() {
    let ov = document.getElementById('celebrationOverlay');
    if (ov) return ov;
    ov = document.createElement('div');
    ov.id = 'celebrationOverlay';
    ov.className = 'rev-overlay';
    ov.setAttribute('role', 'dialog');
    ov.setAttribute('aria-modal', 'true');
    ov.setAttribute('aria-labelledby', 'rev-cel-title');
    ov.hidden = true;
    ov.innerHTML = `
      <div class="rev-modal">
        <button type="button" class="rev-modal-x" id="rev-ov-x" aria-label="Fechar">&times;</button>
        <div class="rev-emblem" aria-hidden="true">
          <svg width="32" height="32" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z"/>
          </svg>
        </div>
        <div class="rev-kicker">Transição Concluída • 2026 → 2027</div>
        <h2 class="rev-h2" id="rev-cel-title">FELIZ 2027!</h2>
        <p class="rev-msg">
          Que o novo ano traga ainda mais estabilidade, conexões perfeitas, excelência operacional e conquistas brilhantes para toda a equipe do <b>SIR - COP Rede Fibra</b>!
        </p>
        <svg viewBox="0 0 360 110" class="rev-people-svg" aria-hidden="true">
          <defs>
            <linearGradient id="revPeopleGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#e2e8f0"/>
              <stop offset="50%" stop-color="#fde68a"/>
              <stop offset="100%" stop-color="#d4af37"/>
            </linearGradient>
          </defs>
          <circle cx="45" cy="25" r="2.5" fill="#fde68a" opacity="0.9"/>
          <circle cx="95" cy="15" r="2" fill="#e2e8f0" opacity="0.8"/>
          <circle cx="180" cy="12" r="3" fill="#d4af37" opacity="0.95"/>
          <circle cx="265" cy="18" r="2" fill="#e2e8f0" opacity="0.85"/>
          <circle cx="315" cy="28" r="2.5" fill="#fde68a" opacity="0.9"/>
          <circle cx="70" cy="48" r="9" fill="url(#revPeopleGrad)"/>
          <path d="M52 105 L56 68 L40 42 M88 105 L84 68 L100 40" stroke="url(#revPeopleGrad)" stroke-width="5.5" stroke-linecap="round" fill="none"/>
          <rect x="60" y="60" width="20" height="45" rx="6" fill="url(#revPeopleGrad)"/>
          <circle cx="135" cy="44" r="10" fill="url(#revPeopleGrad)"/>
          <path d="M115 105 L120 65 L105 34 M155 105 L150 65 L165 30" stroke="url(#revPeopleGrad)" stroke-width="6" stroke-linecap="round" fill="none"/>
          <rect x="124" y="56" width="22" height="49" rx="7" fill="url(#revPeopleGrad)"/>
          <circle cx="220" cy="46" r="10" fill="url(#revPeopleGrad)"/>
          <path d="M200 105 L205 66 L188 32 M240 105 L235 66 L252 35" stroke="url(#revPeopleGrad)" stroke-width="6" stroke-linecap="round" fill="none"/>
          <rect x="209" y="58" width="22" height="47" rx="7" fill="url(#revPeopleGrad)"/>
          <circle cx="290" cy="50" r="9" fill="url(#revPeopleGrad)"/>
          <path d="M272 105 L276 70 L262 42 M308 105 L304 70 L318 44" stroke="url(#revPeopleGrad)" stroke-width="5.5" stroke-linecap="round" fill="none"/>
          <rect x="280" y="62" width="20" height="43" rx="6" fill="url(#revPeopleGrad)"/>
        </svg>
        <div class="rev-modal-acts">
          <button type="button" class="rev-act-gold" id="rev-more-fw">🎆 Mais Fogos!</button>
          <button type="button" class="rev-act-sec" id="rev-back-btn">Voltar ao Painel</button>
        </div>
      </div>`;
    document.body.appendChild(ov);
    ov.addEventListener('click', e => { if (e.target === ov) stopCelebration(); });
    ov.querySelector('#rev-ov-x').addEventListener('click', stopCelebration);
    ov.querySelector('#rev-back-btn').addEventListener('click', stopCelebration);
    ov.querySelector('#rev-more-fw').addEventListener('click', () => launchFireworksBurst(6));
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !ov.hidden) stopCelebration(); });
    return ov;
  }

  function resizeCanvas() {
    if (!cv) return;
    cv.width = window.innerWidth;
    cv.height = window.innerHeight;
  }

  function createBurst(x, y) {
    if (particles.length > 260) return;
    const count = 48;
    const mainColor = FW_COLORS[Math.floor(Math.random() * FW_COLORS.length)];
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = Math.random() * 6 + 2;
      particles.push({
        x, y,
        color: Math.random() > 0.3 ? mainColor : '#ffffff',
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        alpha: 1,
        decay: Math.random() * 0.018 + 0.010,
        gravity: 0.06,
        size: Math.random() * 2.2 + 1.1
      });
    }
    ligarCanvas();
  }

  function launchFireworksBurst(n = 3) {
    if (!cv || menosMov.matches || document.body.classList.contains('high-contrast')) return;
    for (let i = 0; i < n; i++) {
      setTimeout(() => {
        if (!cv || !ativo()) return;
        const x = Math.random() * cv.width * 0.8 + cv.width * 0.1;
        const y = Math.random() * cv.height * 0.55 + cv.height * 0.1;
        createBurst(x, y);
      }, i * 260);
    }
  }

  function triggerCelebration() {
    if (!ativo()) return;
    celebrationActive = true;
    const ov = garantirOverlay();
    ov.hidden = false;
    ligarCanvas();
    launchFireworksBurst(5);
    if (autoLaunch) clearInterval(autoLaunch);
    autoLaunch = setInterval(() => { if (celebrationActive && !document.hidden) launchFireworksBurst(2); }, 1400);
  }

  function stopCelebration() {
    celebrationActive = false;
    const ov = document.getElementById('celebrationOverlay');
    if (ov) ov.hidden = true;
    if (autoLaunch) { clearInterval(autoLaunch); autoLaunch = null; }
  }

  function animarFogos() {
    if (!cv || !ctx || particles.length === 0) {
      raf = 0;
      if (cv) { if (ctx) ctx.clearRect(0, 0, cv.width, cv.height); cv.hidden = true; }
      return;
    }
    raf = requestAnimationFrame(animarFogos);
    ctx.clearRect(0, 0, cv.width, cv.height);
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.vx *= 0.98;
      p.vy *= 0.98;
      p.vy += p.gravity;
      p.x += p.vx;
      p.y += p.vy;
      p.alpha -= p.decay;
      if (p.alpha <= 0) { particles.splice(i, 1); continue; }
      const a = Math.max(p.alpha, 0);
      ctx.fillStyle = p.color;
      ctx.globalAlpha = a * 0.24;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * 2.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = a;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function ligarCanvas() {
    if (particles.length === 0 || raf || menosMov.matches || document.hidden || document.body.classList.contains('high-contrast')) return;
    if (!cv) {
      cv = document.createElement('canvas');
      cv.id = 'reveillon-fx';
      cv.setAttribute('aria-hidden', 'true');
      ctx = cv.getContext('2d');
      if (!ctx) { cv = null; return; }
      document.body.appendChild(cv);
      addEventListener('resize', resizeCanvas, { passive: true });
    }
    cv.hidden = false;
    resizeCanvas();
    raf = requestAnimationFrame(animarFogos);
  }

  function desligarCanvas() {
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    particles = [];
    if (cv) { if (ctx) ctx.clearRect(0, 0, cv.width, cv.height); cv.hidden = true; }
  }

  /* v262: o observador da classe do body só age quando o que importa aqui mudou
     (tema Virada ligado/desligado ou alto contraste) — qualquer outra troca de classe é ignorada */
  let _ultimoEstado = '';
  function sincronizarSeMudou() {
    if (!document.body) return;
    const estado = (ativo() ? 'on' : 'off') + (document.body.classList.contains('high-contrast') ? '-hc' : '');
    if (estado === _ultimoEstado) return;
    sincronizar();
  }

  function sincronizar() {
    if (!document.body) return;
    _ultimoEstado = (ativo() ? 'on' : 'off') + (document.body.classList.contains('high-contrast') ? '-hc' : '');
    if (ativo() && !document.body.classList.contains('high-contrast')) {
      aplicarSubModo(subMode);
      ligarCanvas();
      atualizarRelogio();
      if (!cdTimer) {
        cdTimer = setInterval(() => { if (ativo() && !document.hidden) atualizarRelogio(); }, 1000);
      }
    } else {
      _cls(document.body, 'theme-silver', false);
      _cls(document.body, 'theme-gold', false);
      stopCelebration();
      desligarCanvas();
      if (cdTimer) { clearInterval(cdTimer); cdTimer = 0; }
      document.getElementById('rev-hud-bar')?.remove();
    }
  }

  new MutationObserver(sincronizarSeMudou).observe(document.documentElement, { attributes: true, attributeFilter: ['data-skin'] });
  const obsBody = () => new MutationObserver(sincronizarSeMudou).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  if (document.body) obsBody(); else document.addEventListener('DOMContentLoaded', obsBody);
  document.addEventListener('visibilitychange', () => { if (document.hidden) desligarCanvas(); else sincronizar(); });
  if (menosMov.addEventListener) menosMov.addEventListener('change', () => { desligarCanvas(); sincronizar(); });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', sincronizar); else sincronizar();
  addEventListener('load', sincronizar);
})();
