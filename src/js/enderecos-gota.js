/* ══════════════════════════════════════════════════════════════
   v370 — Endereços e Minhas Áreas (v371): botões 3D que reagem ao mouse e janela que nasce deles
   - A face do botão inclina na direção do mouse (só mouse; no toque ela afunda).
   - Ao clicar, uma gota sai do botão, incha e vira a janela (~0,5 s).
     Ao fechar, a janela volta para o botão (~0,26 s).
   - Com "reduzir movimento" ligado no aparelho, abre e fecha direto.
   ══════════════════════════════════════════════════════════════ */
const SirGota = (function () {
  const parado = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const seletor = '.nf-btn-end';
  let gota = null, animJan = null, origem = null, dona = null, ato = '';   /* dona = janela que nasceu do botão */

  /* ── inclinação com o mouse ── */
  let raf = 0;
  document.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    const b = e.target.closest && e.target.closest(seletor);
    if (!b || parado()) return;
    const x = e.clientX, y = e.clientY;
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => {
      const r = b.getBoundingClientRect(), px = (x - r.left) / r.width, py = (y - r.top) / r.height;
      b.style.setProperty('--ry', ((px - .5) * 16).toFixed(1) + 'deg');
      b.style.setProperty('--rx', ((.5 - py) * 18).toFixed(1) + 'deg');
      b.style.setProperty('--mx', (px * 100).toFixed(0) + '%');
      b.style.setProperty('--my', (py * 100).toFixed(0) + '%');
    });
  }, { passive: true });
  document.addEventListener('pointerout', e => {
    const b = e.target.closest && e.target.closest(seletor);
    if (!b || (e.relatedTarget && b.contains(e.relatedTarget))) return;
    cancelAnimationFrame(raf);
    ['--rx', '--ry', '--mx', '--my'].forEach(p => b.style.removeProperty(p));
  }, { passive: true });

  /* ── gota ── */
  const naTela = r => r.width > 0 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth;
  const recorte = (r, raio) => `inset(${r.top.toFixed(1)}px ${(innerWidth - r.right).toFixed(1)}px ${(innerHeight - r.bottom).toFixed(1)}px ${r.left.toFixed(1)}px round ${raio})`;
  const caixa = (cx, cy, w, h) => ({ left: cx - w / 2, right: cx + w / 2, top: cy - h / 2, bottom: cy + h / 2 });
  function limpar() {
    if (gota) { gota.remove(); gota = null; }
    if (animJan) { animJan.cancel(); animJan = null; }
  }
  function criar(cx, cy, botao) {
    limpar();
    gota = document.createElement('div');
    gota.className = 'end-gota' + (botao && botao.classList.contains('nf-btn-areas') ? ' de-areas' : ''); gota.setAttribute('aria-hidden', 'true');
    gota.style.setProperty('--gx', cx + 'px'); gota.style.setProperty('--gy', cy + 'px');
    document.body.appendChild(gota);
    return gota;
  }
  /* Abre: mostrar() deixa a janela pronta na tela; a gota cresce por cima e entrega para ela */
  function abrir(botao, janela, mostrar) {
    const b = botao && botao.isConnected ? botao.getBoundingClientRect() : null;
    if (!b || !naTela(b) || parado() || !janela.animate) { origem = dona = null; mostrar(); return; }
    origem = botao; dona = janela; ato = botao.dataset.nfAct || '';
    janela.classList.add('em-gota');
    mostrar();
    const cont = janela.querySelector('.modal-content'), m = cont.getBoundingClientRect();
    const cx = b.left + b.width / 2, cy = b.top + b.height / 2, mx = m.left + m.width / 2, my = m.top + m.height / 2;
    const d = Math.max(58, b.height * 1.25);
    const meio = caixa(cx + (mx - cx) * .42, cy + (my - cy) * .42, Math.max(d * 2.2, m.width * .46), Math.max(d * 2, m.height * .5));
    const g = criar(cx, cy, botao);
    g.animate([
      { clipPath: recorte(b, '9px 9px 9px 9px / 9px 9px 9px 9px'), offset: 0, easing: 'cubic-bezier(.3,0,.6,1)' },
      { clipPath: recorte(caixa(cx, cy - 5, d, d * 1.16), '50% 50% 50% 50% / 62% 62% 38% 38%'), offset: .22, easing: 'cubic-bezier(.5,0,.8,.5)' },
      { clipPath: recorte(meio, '58% 42% 46% 54% / 46% 56% 44% 54%'), offset: .55, easing: 'cubic-bezier(.15,.7,.3,1)' },
      { clipPath: recorte({ left: m.left - 7, right: m.right + 7, top: m.top - 7, bottom: m.bottom + 7 }, '30px 30px 30px 30px / 30px 30px 30px 30px'), offset: .82, easing: 'ease-out' },
      { clipPath: recorte(m, '12px 12px 12px 12px / 12px 12px 12px 12px'), offset: 1 }
    ], { duration: 460, fill: 'forwards' });
    g.animate([{ opacity: 1, offset: 0 }, { opacity: 1, offset: .68 }, { opacity: 0, offset: 1 }], { duration: 560, fill: 'forwards' }).onfinish = () => { if (gota !== g) return; limpar(); janela.classList.remove('em-gota'); };
    animJan = cont.animate([{ opacity: 0, offset: 0 }, { opacity: 0, offset: .6 }, { opacity: 1, offset: .78 }, { opacity: 1, offset: 1 }], { duration: 560 });
  }
  /* Fecha: a janela encolhe de volta para o botão que a abriu */
  function fechar(janela, esconder) {
    if (janela !== dona) { esconder(); return; }   /* não nasceu de um botão: fecha direto */
    if (origem && !origem.isConnected) origem = document.querySelector(`${seletor}[data-nf-act="${ato}"]`);   /* o painel redesenhou com a janela aberta */
    const b = origem ? origem.getBoundingClientRect() : null, volta = origem;
    origem = dona = null;
    const cont = janela.querySelector('.modal-content');
    if (!janela.classList.contains('active') || !b || !naTela(b) || parado()) { limpar(); janela.classList.remove('em-gota'); esconder(); return; }
    const m = cont.getBoundingClientRect(), cx = b.left + b.width / 2, cy = b.top + b.height / 2, d = Math.max(58, b.height * 1.25);
    const g = criar(cx, cy, volta);
    janela.classList.remove('em-gota');
    esconder();
    g.animate([
      { clipPath: recorte(m, '12px 12px 12px 12px / 12px 12px 12px 12px'), opacity: .95, offset: 0, easing: 'cubic-bezier(.5,0,.75,.4)' },
      { clipPath: recorte(caixa(cx, cy, d, d), '50% 50% 50% 50% / 50% 50% 50% 50%'), opacity: 1, offset: .8, easing: 'ease-out' },
      { clipPath: recorte(b, '9px 9px 9px 9px / 9px 9px 9px 9px'), opacity: 0, offset: 1 }
    ], { duration: 260, fill: 'forwards' }).onfinish = () => { if (gota === g) limpar(); };
    if (volta && volta.isConnected) volta.focus({ preventScroll: true });
  }
  return { abrir, fechar };
})();
