/* ══════════════════════════════════════════════════════════════
   v313 — Tema "Virada 2026→2027" (exclusivo do Desenvolvedor)
   - Contagem regressiva em 4 blocos de vidro (dias, horas, min, seg)
     + barra de quanto de 2026 já passou. Sem botões de teste.
   - ANTES da virada: a cada 2 min, duas taças brindam (animação curta)
     sobre os cartões de CF que estão com RAL zerado.
   - NA virada (00:00 de 01/01/2027): janela "FELIZ 2027!" + fogos.
   - DEPOIS da virada (só em 01/01/2027): fogos curtos a cada 2 min.
   v314: fase PRATA (2026) e fase OURO (01/01/2027 00:00:01 → 23:59:59)
   em <html data-rev-fase>; o CSS troca as cores pela fase.
   Tudo leve: nada roda com a aba escondida, com "reduzir movimento"
   ou em alto contraste; o canvas dos fogos só existe enquanto há fogos.
   ══════════════════════════════════════════════════════════════ */
(function () {
  const TARGET_AT = new Date('2027-01-01T00:00:00-03:00').getTime();
  const INICIO_ANO = new Date('2026-01-01T00:00:00-03:00').getTime();
  /* v314: PRATA em 2026 (até a virada) → OURO de 01/01/2027 00:00:01 até 01/01/2027 23:59:59 */
  const OURO_INI = TARGET_AT + 1000;
  const OURO_FIM = new Date('2027-01-01T23:59:59-03:00').getTime();
  const FIM_FOGOS = OURO_FIM;                    /* fogos só no dia do dourado */
  const INTERVALO = 120000;                      /* 2 min: taças antes, fogos depois */
  const KEY_FELIZ = 'sir_rev_feliz_2027';        /* janela "FELIZ 2027!" já vista */
  const FW_COLORS = ['#ffffff', '#F7F8FA', '#C3C8D0', '#F2D88A', '#E0B84E', '#C99A2E', '#C98A50'];
  const menosMov = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };

  let cv = null, ctx = null, particles = [], raf = 0;
  let celebrationActive = false, autoLaunch = null, cdTimer = 0, efeitoTimer = 0, primeiroEfeito = 0;
  let jaVirou = Date.now() >= TARGET_AT;

  /* v326: o tema Claro usa o mesmo visual, mas a festa (contagem, taças, fogos) é só do tema Virada */
  const ativo = () => document.documentElement.getAttribute('data-skin') === 'reveillon' && document.documentElement.getAttribute('data-mode-pref') !== 'light';
  const altoContraste = () => !!document.body && document.body.classList.contains('high-contrast');
  const podeAnimar = () => ativo() && !document.hidden && !menosMov.matches && !altoContraste();
  const _cls = (el, nome, on) => { if (el.classList.contains(nome) !== !!on) el.classList.toggle(nome, !!on); };
  const p2 = n => String(n).padStart(2, '0');
  const faseAgora = () => (Date.now() >= OURO_INI ? 'ouro' : 'prata');
  function aplicarFase() {
    const h = document.documentElement, f = ativo() ? faseAgora() : null;
    if (f) { if (h.getAttribute('data-rev-fase') !== f) h.setAttribute('data-rev-fase', f); }
    else if (h.getAttribute('data-skin') !== 'reveillon' && h.hasAttribute('data-rev-fase')) h.removeAttribute('data-rev-fase');
    const meta = f && document.querySelector('meta[name="theme-color"]');
    if (meta) { const c = f === 'ouro' ? '#E3C677' : '#D3D7DD'; if (meta.getAttribute('content') !== c) meta.setAttribute('content', c); }
  }

  /* ── Contagem regressiva ── */
  function garantirHudBar() {
    const host = document.getElementById('nf-hero') || document.querySelector('.page-shell');
    if (!host) return null;
    let bar = document.getElementById('rev-hud-bar');
    if (bar) return bar;
    bar = document.createElement('div');
    bar.id = 'rev-hud-bar';
    bar.className = 'rev-hud-bar';
    bar.innerHTML = `
      <div class="rev-hud-info">
        <span class="rev-hud-tag">Contagem para <b>2027</b></span>
        <span class="rev-hud-ano" id="rev-ano-txt">2026</span>
        <span class="rev-ano-trilho" aria-hidden="true"><span class="rev-ano-fill" id="rev-ano-fill"></span></span>
      </div>
      <div class="rev-cd" id="rev-clock" role="timer" aria-label="Contagem regressiva para 2027">
        <div class="rev-cd-box"><span class="rev-cd-num" id="rev-cd-days">00</span><span class="rev-cd-lbl">dias</span></div>
        <div class="rev-cd-box"><span class="rev-cd-num" id="rev-cd-hours">00</span><span class="rev-cd-lbl">horas</span></div>
        <div class="rev-cd-box"><span class="rev-cd-num" id="rev-cd-mins">00</span><span class="rev-cd-lbl">min</span></div>
        <div class="rev-cd-box rev-cd-seg"><span class="rev-cd-num" id="rev-cd-secs">00</span><span class="rev-cd-lbl">seg</span></div>
      </div>
      <div class="rev-feliz" id="rev-feliz" hidden>
        <span class="rev-feliz-tit">Feliz 2027!</span>
        <span class="rev-feliz-sub">Um ótimo ano para toda a equipe do COP Rede Fibra.</span>
      </div>`;
    host.insertBefore(bar, host.firstChild);
    return bar;
  }

  let _ultMin = -1;
  function atualizarRelogio() {
    aplicarFase();
    const bar = garantirHudBar();
    if (!bar) return;
    const agora = Date.now();
    const diff = TARGET_AT - agora;
    if (diff <= 0) {
      _cls(bar, 'rev-virou', true);
      bar.querySelector('#rev-feliz').hidden = false;
      bar.querySelector('#rev-clock').hidden = true;
      bar.querySelector('.rev-hud-info').hidden = true;
      if (!jaVirou) { jaVirou = true; chegouAVirada(); }
      return;
    }
    const set = (id, v) => { const el = document.getElementById(id); if (el && el.textContent !== v) el.textContent = v; return el; };
    set('rev-cd-days', p2(Math.floor(diff / 86400000)));
    set('rev-cd-hours', p2(Math.floor((diff % 86400000) / 3600000)));
    const min = Math.floor((diff % 3600000) / 60000);
    set('rev-cd-mins', p2(min));
    const sEl = set('rev-cd-secs', p2(Math.floor((diff % 60000) / 1000)));
    /* pulso suave no número dos segundos (só CSS; some com "reduzir movimento") */
    if (sEl) { const a = sEl.classList.contains('rev-tic'); sEl.classList.toggle('rev-tic', !a); sEl.classList.toggle('rev-tic2', a); }   /* alterna 2 classes: reinicia a animação sem forçar reflow */
    if (min !== _ultMin) {
      _ultMin = min;
      const pct = Math.min(100, Math.max(0, (agora - INICIO_ANO) / (TARGET_AT - INICIO_ANO) * 100));
      const fill = document.getElementById('rev-ano-fill');
      if (fill) fill.style.width = pct.toFixed(1) + '%';
      const txt = document.getElementById('rev-ano-txt');
      if (txt) txt.textContent = '2026 · ' + pct.toFixed(1).replace('.', ',') + '% concluído';
      const clock = document.getElementById('rev-clock');
      if (clock) clock.setAttribute('aria-label', 'Faltam ' + Math.floor(diff / 86400000) + ' dias e ' + Math.floor((diff % 86400000) / 3600000) + ' horas para 2027');
    }
  }

  /* ── Taças brindando (antes da virada) ── */
  const TACA = (lado) => `
    <g class="rev-taca rev-taca-${lado}">
      <path class="rev-taca-copo" d="M-6.5 -34 L6.5 -34 L4.6 -14 Q0 -9 -4.6 -14 Z"/>
      <path class="rev-taca-vinho" d="M-5.6 -26 L5.6 -26 L4.1 -14.6 Q0 -10.6 -4.1 -14.6 Z"/>
      <circle class="rev-bolha" cx="-1.2" cy="-18" r=".9"/><circle class="rev-bolha b2" cx="1.6" cy="-21" r=".7"/>
      <path class="rev-taca-haste" d="M0 -11 L0 3"/>
      <ellipse class="rev-taca-pe" cx="0" cy="3.6" rx="5.6" ry="1.5"/>
    </g>`;
  const SVG_TACAS = `
    <svg class="rev-tacas-svg" viewBox="0 0 64 50" width="64" height="50" aria-hidden="true" focusable="false">
      <g transform="translate(21 44)">${TACA('esq')}</g>
      <g transform="translate(43 44)">${TACA('dir')}</g>
      <g class="rev-brilho" transform="translate(32 7)">
        <path d="M0 -6 L1.2 -1.2 L6 0 L1.2 1.2 L0 6 L-1.2 1.2 L-6 0 L-1.2 -1.2 Z"/>
        <circle cx="-9" cy="-3" r="1.2"/><circle cx="9" cy="-4" r="1"/><circle cx="7" cy="5" r=".9"/>
      </g>
    </svg>`;

  /* v313: o brinde entra DENTRO do cartão (acompanha rolagem e redesenho) e sai em 2,9 s */
  let brindeAtivo = [];
  function limparBrindes() { brindeAtivo.forEach(el => el.remove()); brindeAtivo = []; }

  function ralZerado(tile) {
    const v = tile.querySelector('.v2-cell-ral .v2-cell-val');
    if (!v) return false;
    const n = parseInt(v.getAttribute('data-val') ?? (v.textContent || '').replace(/\D+/g, ''), 10);
    return n === 0;
  }

  function brindar() {
    if (!podeAnimar() || Date.now() >= TARGET_AT || brindeAtivo.length) return;
    const vh = innerHeight;
    for (const tile of document.querySelectorAll('.v2-tile')) {
      if (brindeAtivo.length >= 8) break;                /* no máximo 8 de uma vez */
      const r = tile.getBoundingClientRect();
      if (r.width < 120 || r.bottom < 40 || r.top > vh - 60) continue;   /* só o que está na tela */
      if (!ralZerado(tile)) continue;
      const el = document.createElement('div');
      el.className = 'rev-brinde';
      el.setAttribute('aria-hidden', 'true');
      el.innerHTML = SVG_TACAS;
      tile.appendChild(el);
      brindeAtivo.push(el);
    }
    if (brindeAtivo.length) setTimeout(limparBrindes, 2900);
  }

  /* ── Virada e fogos ── */
  let festaFeita = false;
  function chegouAVirada() {
    if (festaFeita || !podeAnimar()) return;
    festaFeita = true;
    limparBrindes();
    triggerCelebration();
    setTimeout(() => { if (autoLaunch) { clearInterval(autoLaunch); autoLaunch = null; } }, 30000);   /* 30 s de festa */
  }

  function fogosPeriodicos() {
    const agora = Date.now();
    if (agora < TARGET_AT || agora >= FIM_FOGOS || !podeAnimar() || autoLaunch) return;
    launchFireworksBurst(4);
  }

  function efeitoDaVez() {
    if (Date.now() < TARGET_AT) brindar(); else fogosPeriodicos();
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
        <div class="rev-emblem" aria-hidden="true">${SVG_TACAS}</div>
        <div class="rev-kicker">2026 → 2027</div>
        <h2 class="rev-h2" id="rev-cel-title">FELIZ 2027!</h2>
        <p class="rev-msg">
          Que o novo ano traga ainda mais estabilidade, conexões perfeitas, excelência operacional e conquistas brilhantes para toda a equipe do <b>SIR - COP Rede Fibra</b>!
        </p>
        <div class="rev-modal-acts">
          <button type="button" class="rev-act-gold" id="rev-more-fw">Mais fogos</button>
          <button type="button" class="rev-act-sec" id="rev-back-btn">Voltar ao painel</button>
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
    const count = 46;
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
    if (!podeAnimar()) return;
    for (let i = 0; i < n; i++) {
      setTimeout(() => {
        if (!podeAnimar()) return;
        const w = innerWidth, h = innerHeight;
        createBurst(Math.random() * w * 0.8 + w * 0.1, Math.random() * h * 0.5 + h * 0.1);
      }, i * 280);
    }
  }

  function triggerCelebration() {
    if (!ativo()) return;
    celebrationActive = true;
    try { localStorage.setItem(KEY_FELIZ, '1'); } catch (e) { window._sirIgnora?.(e, 'reveillon:feliz'); }
    garantirOverlay().hidden = false;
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
      p.vx *= 0.98; p.vy *= 0.98; p.vy += p.gravity;
      p.x += p.vx; p.y += p.vy;
      p.alpha -= p.decay;
      if (p.alpha <= 0) { particles.splice(i, 1); continue; }
      const a = Math.max(p.alpha, 0);
      ctx.fillStyle = p.color;
      ctx.globalAlpha = a * 0.24;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.size * 2.4, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = a;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function ligarCanvas() {
    if (particles.length === 0 || raf || !podeAnimar()) return;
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

  /* o observador da classe do body só age quando o tema ou o alto contraste mudam */
  let _ultimoEstado = '';
  const estadoAtual = () => (ativo() ? 'on' : 'off') + (altoContraste() ? '-hc' : '');
  function sincronizarSeMudou() {
    if (!document.body || estadoAtual() === _ultimoEstado) return;
    sincronizar();
  }

  /* abriu o painel depois da virada e ainda não viu a janela: mostra uma vez (também ao voltar para a aba) */
  function verFelizPendente() {
    const agora = Date.now();
    if (agora < TARGET_AT || agora >= FIM_FOGOS || festaFeita || !podeAnimar()) return;
    let visto = false;
    try { visto = localStorage.getItem(KEY_FELIZ) === '1'; } catch (e) { window._sirIgnora?.(e, 'reveillon:visto'); }
    if (!visto) setTimeout(chegouAVirada, 1500);
  }

  function sincronizar() {
    if (!document.body) return;
    _ultimoEstado = estadoAtual();
    /* v313: os submodos Prata/Transição/Dourado saíram — limpa o que tiver ficado salvo */
    _cls(document.body, 'theme-silver', false);
    _cls(document.body, 'theme-gold', false);
    if (ativo()) {
      atualizarRelogio();
      if (!cdTimer) cdTimer = setInterval(() => { if (ativo() && !document.hidden) atualizarRelogio(); }, 1000);
      if (!efeitoTimer) efeitoTimer = setInterval(efeitoDaVez, INTERVALO);
      if (!primeiroEfeito) primeiroEfeito = setTimeout(efeitoDaVez, 9000);   /* o primeiro logo depois de abrir */
      /* abriu o painel depois da virada e ainda não viu a janela: mostra uma vez */
      verFelizPendente();
    } else {
      stopCelebration();
      desligarCanvas();
      if (cdTimer) { clearInterval(cdTimer); cdTimer = 0; }
      if (efeitoTimer) { clearInterval(efeitoTimer); efeitoTimer = 0; }
      if (primeiroEfeito) { clearTimeout(primeiroEfeito); primeiroEfeito = 0; }
      document.getElementById('rev-hud-bar')?.remove();
      limparBrindes();
      aplicarFase();
    }
  }

  window.SirVirada = { brindar, fogos: () => launchFireworksBurst(4) };   /* para conferir à mão no console */
  new MutationObserver(sincronizarSeMudou).observe(document.documentElement, { attributes: true, attributeFilter: ['data-skin', 'data-mode-pref'] });
  const obsBody = () => new MutationObserver(sincronizarSeMudou).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  if (document.body) obsBody(); else document.addEventListener('DOMContentLoaded', obsBody);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { desligarCanvas(); limparBrindes(); }
    else if (ativo()) { atualizarRelogio(); verFelizPendente(); }
  });
  if (menosMov.addEventListener) menosMov.addEventListener('change', desligarCanvas);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', sincronizar); else sincronizar();
  addEventListener('load', sincronizar);
})();
