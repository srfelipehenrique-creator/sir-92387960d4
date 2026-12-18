/* ══════════════════════════════════════════════════════════════
   v271 — Tela de carregamento do painel (0 → 100%)
   - Aparece logo que o painel começa a abrir, a cada abertura/recarga.
   - A linha anda conforme o carregamento de verdade:
       página lida (30) → arquivos do painel (55) → cards desenhados (80)
       → chamados chegaram (100). Entre uma etapa e outra ela avança devagar
       sozinha, sem passar da próxima etapa.
   - Em 100% a tela some e o painel entra item por item (animacoes.js),
     com os números girando até o valor real (SirOdometro).
   - Segurança: se algo travar, termina sozinha em 10 s.
   - Substitui a entrada antiga das fibras (intro-fx.js não toca se esta existir).
   Precisa ser carregado logo após <body>, antes de intro-fx.js e do pacote.
   v272: liga só na BACKUP (sem ela, odômetro, entrada lenta e intro antiga ficam como antes).
   ══════════════════════════════════════════════════════════════ */
(function () {
  /* v272: por enquanto só na versão BACKUP (a Principal continua com a entrada das fibras) */
  if (!/\/backup\//.test(location.pathname)) return;
  const reduz = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const claro = document.documentElement.getAttribute('data-mode') === 'light';
  const API = window.SirCarregando = { pronto: false };

  const st = document.createElement('style');
  st.textContent = `
#sir-load{position:fixed;inset:0;z-index:2147483100;display:grid;place-items:center;
  background:${claro ? '#ECE8E1' : '#0c0c0e'};color:${claro ? '#1d1b18' : '#e8e8ea'};
  font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;transition:opacity .38s cubic-bezier(.16,1,.3,1)}
#sir-load.sai{opacity:0;pointer-events:none}
#sir-load .sl-box{width:min(420px,82vw);display:flex;flex-direction:column;gap:14px}
#sir-load .sl-top{display:flex;align-items:baseline;justify-content:space-between}
#sir-load .sl-marca{font-weight:800;letter-spacing:.32em;font-size:15px}
#sir-load .sl-pct{font-variant-numeric:tabular-nums;font-weight:700;font-size:28px;letter-spacing:-.02em;min-width:4ch;text-align:right}
#sir-load .sl-pct small{font-size:14px;opacity:.55;margin-left:2px}
#sir-load .sl-trilho{position:relative;height:3px;border-radius:3px;overflow:hidden;background:${claro ? 'rgba(0,0,0,.10)' : 'rgba(255,255,255,.08)'}}
#sir-load .sl-linha{position:absolute;inset:0;transform-origin:0 50%;transform:scaleX(0);will-change:transform;
  background:linear-gradient(90deg,${claro ? '#b8252e,#e0505a' : '#e50914,#ff6b72'});
  box-shadow:0 0 12px ${claro ? 'rgba(184,37,46,.35)' : 'rgba(229,9,20,.6)'}}
#sir-load .sl-brilho{position:absolute;top:0;bottom:0;width:60px;left:-60px;will-change:transform;
  background:linear-gradient(90deg,transparent,${claro ? 'rgba(255,255,255,.7)' : 'rgba(255,255,255,.55)'},transparent);
  animation:slBrilho 1.4s linear infinite}
@keyframes slBrilho{to{transform:translateX(480px)}}
#sir-load .sl-etapa{font-size:12.5px;opacity:.62;min-height:1.2em;letter-spacing:.02em}
@media (prefers-reduced-motion:reduce){#sir-load .sl-brilho{display:none}#sir-load{transition:none}}`;
  document.head.appendChild(st);

  const el = document.createElement('div');
  el.id = 'sir-load';
  el.setAttribute('role', 'progressbar');
  el.setAttribute('aria-label', 'Carregando o SIR');
  el.setAttribute('aria-valuemin', '0'); el.setAttribute('aria-valuemax', '100'); el.setAttribute('aria-valuenow', '0');
  el.innerHTML = `<div class="sl-box">
      <div class="sl-top"><span class="sl-marca">SIR</span><span class="sl-pct"><b>0</b><small>%</small></span></div>
      <div class="sl-trilho"><i class="sl-linha"></i><i class="sl-brilho"></i></div>
      <div class="sl-etapa">Abrindo o painel…</div></div>`;
  (document.body || document.documentElement).appendChild(el);
  const elLinha = el.querySelector('.sl-linha'), elPct = el.querySelector('.sl-pct b'), elEtapa = el.querySelector('.sl-etapa');
  const htmlOverflow = document.documentElement.style.overflow;
  document.documentElement.style.overflow = 'hidden';

  /* alvo = etapa alcançada; teto = até onde a linha pode andar sozinha antes da próxima etapa */
  const ETAPAS = [
    { p: 30, teto: 50, txt: 'Carregando o painel…' },
    { p: 55, teto: 76, txt: 'Montando as áreas…' },
    { p: 80, teto: 96, txt: 'Buscando os chamados…' },
    { p: 100, teto: 100, txt: 'Pronto' }
  ];
  let alvo = 8, teto = 28, mostrado = 0, fim = false, t0 = performance.now(), ultimo = t0;
  function etapa(p) {
    const e = ETAPAS.find(x => x.p === p);
    if (!e || p <= alvo) return;
    alvo = p; teto = e.teto; elEtapa.textContent = e.txt;
  }

  function quadro(agora) {
    const dt = Math.min(64, agora - ultimo); ultimo = agora;
    /* anda devagar sozinha até o teto da etapa; corre até o alvo quando a etapa chega */
    if (alvo < teto) alvo = Math.min(teto, alvo + dt * 0.006);
    mostrado = reduz ? alvo : mostrado + (alvo - mostrado) * Math.min(1, dt / 140);
    if (alvo - mostrado < 0.25) mostrado = alvo;
    elLinha.style.transform = `scaleX(${(mostrado / 100).toFixed(4)})`;
    const n = Math.round(mostrado);
    if (elPct.textContent !== String(n)) { elPct.textContent = n; el.setAttribute('aria-valuenow', n); }
    if (n >= 100 && alvo >= 100) { terminar(); return; }
    requestAnimationFrame(quadro);
  }
  requestAnimationFrame(quadro);

  /* Sinais do carregamento de verdade */
  const temCards = () => temCardsReais();
  const temDados = () => {
    const u = document.getElementById('last-update');
    if (u && /\d{1,2}:\d{2}/.test(u.textContent)) return true;
    const off = document.getElementById('offline-banner');
    return !!(off && off.offsetParent);
  };
  /* v273: esqueleto dos cards no painel enquanto os dados não chegam (aparece se a tela de carregamento sair antes) */
  document.documentElement.classList.add('sir-bk');
  function esqueletoPainel() {
    const g = document.getElementById('main-grid');
    if (!g || g.childElementCount) return;
    g.innerHTML = '<div class="sk-painel" aria-hidden="true"><div class="sk-kpis">' + '<i class="sk"></i>'.repeat(4) + '</div><div class="sk-tiles">'
      + '<div class="sk-tile"><i class="sk sk-t1"></i><i class="sk sk-t2"></i><div class="sk-cels"><i class="sk"></i><i class="sk"></i><i class="sk"></i></div></div>'.repeat(8) + '</div></div>';
  }
  const temCardsReais = () => { const g = document.getElementById('main-grid'); return !!(g && g.childElementCount && !g.querySelector(':scope > .sk-painel, .skeleton-card')); };
  if (document.readyState !== 'loading') { esqueletoPainel(); etapa(30); }
  else document.addEventListener('DOMContentLoaded', () => { esqueletoPainel(); etapa(30); }, { once: true });
  if (document.readyState === 'complete') etapa(55);
  else window.addEventListener('load', () => etapa(55), { once: true });
  const vigia = setInterval(() => {
    if (fim) return;
    if (temCards()) { if (alvo < 55) etapa(55); etapa(80); }
    if (temCards() && temDados()) etapa(100);
    if (performance.now() - t0 > 10000) { alvo = teto = 100; }   /* segurança: não prende ninguém (10 s) */
    /* aba em segundo plano não desenha quadros: chegou a 100, termina sem esperar a animação */
    if (alvo >= 100 && performance.now() - ultimo > 600) terminar();
  }, 120);

  function terminar() {
    if (fim) return;
    fim = true; clearInterval(vigia);
    setTimeout(() => {
      el.classList.add('sai');
      document.documentElement.style.overflow = htmlOverflow;
      API.pronto = true;
      document.dispatchEvent(new CustomEvent('sir-carregado'));
      setTimeout(() => { el.remove(); st.remove(); }, 450);
    }, reduz ? 0 : 160);
  }
})();
