/* ══════════════════════════════════════════════════════════════
   v378 — Tela de carregamento do painel: vídeo em tela cheia
   - Aparece a cada abertura/recarga da página, com o vídeo assets/carregando.mp4
     (8 s, até a van parar). Sem barra e sem números.
   - O vídeo toca uma vez. Se o painel carregar antes, o vídeo continua até o fim e
     só depois a página aparece. Se o painel demorar, o vídeo para no último quadro
     e espera.
   - Pronto = cards desenhados e chamados chegaram. Segurança: em 10 s o painel
     entra mesmo assim. Se o vídeo não puder tocar, a tela não prende ninguém.
   - Esqueleto dos cards no painel enquanto os dados não chegam (como antes).
   Precisa ser carregado logo após <body>, antes de intro-fx.js e do pacote.
   ══════════════════════════════════════════════════════════════ */
(function () {
  const API = window.SirCarregando = { pronto: false };

  const st = document.createElement('style');
  st.textContent = `
#sir-load{position:fixed;inset:0;z-index:2147483100;background:#000;overflow:hidden;transition:opacity .38s cubic-bezier(.16,1,.3,1)}
#sir-load.sai{opacity:0;pointer-events:none}
#sir-load video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block}
#sir-load .sl-txt{display:block;margin-top:10px;text-shadow:0 1px 0 rgba(255,255,255,.7)}`;
  document.head.appendChild(st);

  const el = document.createElement('div');
  el.id = 'sir-load';
  el.setAttribute('role', 'status');
  el.setAttribute('aria-label', 'Carregando o SIR');
  const video = document.createElement('video');
  video.src = 'assets/carregando.mp4';
  video.muted = true; video.defaultMuted = true; video.autoplay = true; video.preload = 'auto';
  video.playsInline = true; video.setAttribute('playsinline', ''); video.setAttribute('aria-hidden', 'true');
  el.appendChild(video);
  (document.body || document.documentElement).appendChild(el);
  const htmlOverflow = document.documentElement.style.overflow;
  document.documentElement.style.overflow = 'hidden';

  let videoFim = false, pronto = false, fim = false;
  const t0 = performance.now();

  function terminar() {
    if (fim) return;
    fim = true; clearInterval(vigia);
    el.classList.add('sai');
    document.documentElement.style.overflow = htmlOverflow;
    API.pronto = true;
    document.dispatchEvent(new CustomEvent('sir-carregado'));
    setTimeout(() => { el.remove(); st.remove(); }, 450);
  }
  function checar() { if (pronto && videoFim) terminar(); }

  /* o vídeo para no último quadro; não some antes de a página estar pronta */
  function acabouVideo() { videoFim = true; try { video.pause(); } catch (e) { window._sirIgnora?.(e, 'carregando:pausa'); } checar(); }
  video.addEventListener('ended', acabouVideo);
  video.addEventListener('error', acabouVideo);   /* sem vídeo: não prende a tela */
  const tocou = video.play();
  if (tocou && tocou.catch) tocou.catch(acabouVideo);

  /* esqueleto dos cards no painel enquanto os dados não chegam */
  document.documentElement.classList.add('sir-bk');
  function esqueletoPainel() {
    const g = document.getElementById('main-grid');
    if (!g || g.childElementCount) return;
    g.innerHTML = '<div class="sk-painel" aria-hidden="true"><div class="sk-kpis">' + '<i class="sk"></i>'.repeat(4) + '</div><div class="sk-tiles">'
      + '<div class="sk-tile"><i class="sk sk-t1"></i><i class="sk sk-t2"></i><div class="sk-cels"><i class="sk"></i><i class="sk"></i><i class="sk"></i></div></div>'.repeat(8) + '</div></div>';
  }
  const temCardsReais = () => { const g = document.getElementById('main-grid'); return !!(g && g.childElementCount && !g.querySelector(':scope > .sk-painel, .skeleton-card')); };
  const temDados = () => {
    const u = document.getElementById('last-update');
    if (u && /\d{1,2}:\d{2}/.test(u.textContent)) return true;
    const off = document.getElementById('offline-banner');
    return !!(off && off.offsetParent);
  };
  if (document.readyState !== 'loading') esqueletoPainel();
  else document.addEventListener('DOMContentLoaded', esqueletoPainel, { once: true });

  const vigia = setInterval(() => {
    if (fim) return;
    if (!pronto && temCardsReais() && temDados()) pronto = true;
    if (!pronto && performance.now() - t0 > 10000) pronto = true;   /* segurança: não prende ninguém (10 s) */
    checar();
  }, 120);
})();
