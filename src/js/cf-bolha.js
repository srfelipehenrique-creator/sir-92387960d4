/* ══════════════════════════════════════════════════════════════
   v353 — Card de CF que abre como uma bolha
   Clicar no card (fora do título e dos números) infla o card e mostra o
   resumo por classificação de RAL e REC; clicar de novo murcha e recolhe.
   - O título (ex.: "NO2 · Norte 2") continua abrindo a tela do CF.
   - Os vizinhos deslizam até o novo lugar, sem pulo.
   - Quem está aberto fica salvo no aparelho (SirStore 'openCards').
   - Com "reduzir movimento" no sistema, abre e fecha sem animação.
   ══════════════════════════════════════════════════════════════ */
(function () {
  const reduz = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const fechando = new Set();
  const card = cf => document.querySelector(`#main-grid .v2-tile[data-cf="${CSS.escape(cf)}"]`);
  const zoomDe = () => parseFloat(document.querySelector('.v2-dash-col')?.style.zoom) || 1;

  /* Grava o estado e redesenha (React ou, enquanto ele não carregou, direto no card) */
  function aplicar(cf, abrir) {
    const set = _v2OpenSet();
    abrir ? set.add(cf) : set.delete(cf);
    _v2SaveOpen(set);
    const el = card(cf);
    if (el && el.closest('[data-sir-react="tiles"]') && window.SirReact && _v2React.tiles) _v2ReactDesenharTiles();
    else if (el) {
      el.classList.toggle('v2-open', abrir);
      el.querySelector('[data-v2resumo]')?.setAttribute('aria-expanded', String(abrir));
      const box = el.querySelector('.v2-sum');
      if (box) { box.innerHTML = abrir ? _v2SumHTML(cf) : ''; box.hidden = !abrir; }
    }
    if (typeof sirFitTelaJa === 'function') sirFitTelaJa();
  }

  /* Tudo que muda de lugar: cards do mesmo grupo e o que vem abaixo dele */
  function vizinhos(el) {
    const l = [...el.parentElement.children].filter(x => x !== el);
    for (let n = el.closest('.v2-region'); n && n.id !== 'main-grid'; n = n.parentElement)
      for (let s = n.nextElementSibling; s; s = s.nextElementSibling) l.push(s);
    return l;
  }
  function deslizar(antes, z) {
    for (const [v, a] of antes) {
      if (!v.isConnected) continue;
      const b = v.getBoundingClientRect(), dx = (a.left - b.left) / z, dy = (a.top - b.top) / z;
      if (!b.width || (Math.abs(dx) < 1 && Math.abs(dy) < 1)) continue;
      v.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }],
        { duration: 420, easing: 'cubic-bezier(.22, 1, .36, 1)' });
    }
  }
  const medir = el => { const m = new Map(); vizinhos(el).forEach(v => m.set(v, v.getBoundingClientRect())); return m; };
  function bolha(el, quadros, opts) {
    el.classList.add('v2-bolha');
    const a = el.animate(quadros, opts);
    a.onfinish = a.oncancel = () => el.classList.remove('v2-bolha');
  }
  const pararAnimacoes = el => el.getAnimations().forEach(a => { if (!a.animationName && !a.transitionProperty) a.cancel(); });

  /* Resumo abaixo das barras fixas de baixo: rola só o necessário, sem esconder o título do card */
  function mostrar(b) {
    const falta = b.bottom - (window.innerHeight - 110), folga = b.top - 90;
    if (falta > 0 && folga > 0) window.scrollBy({ top: Math.min(falta, folga), behavior: reduz() ? 'auto' : 'smooth' });
  }

  function abrir(cf, el) {
    pararAnimacoes(el);
    const a = el.getBoundingClientRect(), antes = medir(el);
    aplicar(cf, true);
    el = card(cf);
    if (!el) return;
    const z = zoomDe(), b = el.getBoundingClientRect();
    mostrar(b);
    const dx = (a.left - b.left) / z, dy = (a.top - b.top) / z;
    const dir = Math.max(0, (b.width - a.width) / z), base = Math.max(0, (b.height - a.height) / z);
    bolha(el, [
      { transform: `translate(${dx}px, ${dy}px) scale(1)`, clipPath: `inset(0px ${dir}px ${base}px 0px round 14px)`, easing: 'cubic-bezier(.3, .7, .3, 1)' },
      { transform: `translate(${dx * .35}px, ${dy * .35}px) scale(1.03)`, clipPath: `inset(0px ${dir * .35}px ${base * .4}px 0px round 44px)`, offset: .32, easing: 'ease-out' },
      { transform: 'translate(0px, 0px) scale(1.045)', clipPath: 'inset(0px 0px 0px 0px round 30px)', offset: .58, easing: 'ease-in-out' },
      { transform: 'translate(0px, 0px) scale(.988)', clipPath: 'inset(-6px -6px -6px -6px round 18px)', offset: .8, easing: 'ease-in-out' },
      { transform: 'none', clipPath: 'inset(-28px -28px -28px -28px round 14px)' },
    ], { duration: 620 });
    el.querySelectorAll('.v2-sum-h, .v2-sum-row, .v2-sum-empty').forEach((r, i) => r.animate([
      { opacity: 0, transform: 'translateY(8px) scale(.8)' },
      { opacity: 1, transform: 'translateY(0) scale(1.05)', offset: .7 },
      { opacity: 1, transform: 'none' },
    ], { duration: 300, delay: 170 + Math.min(i, 14) * 28, easing: 'ease-out', fill: 'backwards' }));
    deslizar(antes, z);
  }

  function fechar(cf, el) {
    pararAnimacoes(el);
    fechando.add(cf);
    const z = zoomDe(), r = el.getBoundingClientRect();
    /* tamanho aproximado do card fechado: largura de uma coluna, altura sem o resumo */
    const col = parseFloat(getComputedStyle(el.parentElement).gridTemplateColumns) || r.width / z;
    const sum = el.querySelector('.v2-sum');
    const dir = Math.max(0, r.width / z - col), base = sum ? sum.getBoundingClientRect().height / z : 0;
    if (sum) sum.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 130, fill: 'forwards' });
    el.classList.add('v2-bolha');
    const murcha = el.animate([
      { transform: 'scale(1)', clipPath: 'inset(0px 0px 0px 0px round 14px)' },
      { transform: 'scale(1.02)', clipPath: 'inset(0px 0px 0px 0px round 30px)', offset: .3 },
      { transform: 'scale(1)', clipPath: `inset(0px ${dir}px ${base}px 0px round 30px)` },
    ], { duration: 230, easing: 'ease-in', fill: 'forwards' });
    let feito = false;
    const fim = () => {
      if (feito) return;
      feito = true;
      fechando.delete(cf);
      const antes = el.isConnected ? medir(el) : new Map(), a = el.getBoundingClientRect();
      murcha.cancel();
      sum?.getAnimations().forEach(x => x.cancel());
      el.classList.remove('v2-bolha');
      aplicar(cf, false);
      const n = card(cf);
      if (!n) return;
      const z2 = zoomDe(), b = n.getBoundingClientRect();
      const dx = (a.left - b.left) / z2, dy = (a.top - b.top) / z2;
      bolha(n, [
        { transform: `translate(${dx}px, ${dy}px) scale(1)` },
        { transform: 'translate(0px, 0px) scale(.965)', offset: .4 },
        { transform: 'translate(0px, 0px) scale(1.015)', offset: .72 },
        { transform: 'none' },
      ], { duration: 340, easing: 'ease-out' });
      deslizar(antes, z2);
    };
    murcha.onfinish = fim;
    setTimeout(fim, 400);   /* aba em segundo plano: a animação pode não avisar que terminou */
  }

  window.cfBolhaAlternar = function (cf) {
    const el = card(cf);
    if (!el || fechando.has(cf)) return;
    const abrirAgora = !_v2OpenSet().has(cf);
    if (reduz() || !el.animate) {
      aplicar(cf, abrirAgora);
      const n = abrirAgora && card(cf);
      if (n) mostrar(n.getBoundingClientRect());
      return;
    }
    abrirAgora ? abrir(cf, el) : fechar(cf, el);
  };
})();
