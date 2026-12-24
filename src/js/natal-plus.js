/* ══════════════════════════════════════════════════════════════
   v359 — Natal caprichado (complemento de js/natal.js)
   v361: para TODOS a partir de 25/12/2026 00:00:59 (Brasília), sozinho; antes disso, só o Desenvolvedor vê.
   1. Pisca-pisca com lâmpadas de verdade: fio em curvas, bocal, vidro e brilho.
   2. "Feliz Natal" piscando no espaço vazio do destaque, em 25/12 (00:00:59 até 26/12 00:01);
      o Desenvolvedor vê antes, como prévia. A neve pousa nas letras e derrete.
   3. Neve que acumula em cima de alguns cards de CF sorteados, derrete e recomeça em outros.
   4. Todos os zeros viram caixinhas de presente, com o número na etiqueta.
   Tudo no mesmo canvas da neve (~30 quadros/s), parado com a aba oculta, com "reduzir
   movimento" ou em alto contraste. Letras: Lobster (SIL OFL 1.1), só o contorno.
   ══════════════════════════════════════════════════════════════ */
(function () {
  const DE = Date.parse('2026-12-25T00:00:59-03:00'), ATE = Date.parse('2026-12-26T00:01:00-03:00');
  const LETRAS = ["M29.3 11.3Q21.1 11.6 16.6 17.6Q12.2 23.7 12.2 38.6Q12.2 43.4 13.2 45.3Q14.1 47.2 14.1 47.5Q7 47.5 3.5 44.5Q0 41.6 0 34.7Q0 25.4 4.6 17.7Q9.2 10 19.3 5.3Q29.3 0.5 44.9 0.5Q48 0.5 53.3 1.2Q62.8 2.1 66.7 2.1Q73.7 2.1 78.6 0.5Q78.2 1.7 77.1 5.7Q76.1 9.7 73.4 12.6Q70.7 15.4 66.1 16.3Q58.3 16.3 47.6 13.8L42.1 40H61.3L59.2 49.7H40L29.3 99.2H10.4Z", "M57.5 79.1Q57.5 70 61.1 59.1Q64.6 48.2 72.6 40.2Q80.7 32.2 93 32.2Q107.5 32.2 107.5 44.9Q107.5 52.2 103.3 58.4Q99.1 64.6 92.1 68.4Q85.1 72.1 77.2 72.6Q77 76.6 77 77.9Q77 84.3 79.2 86.6Q81.4 88.9 86.4 88.9Q93.6 88.9 98.6 85.7Q103.7 82.4 109.7 75.7H114.2Q99.6 100 78 100Q68.3 100 62.9 94.9Q57.5 89.9 57.5 79.1ZM97.4 44.6Q97.4 39.2 94.1 39.2Q89.3 39.2 84.8 47.5Q80.3 55.8 78.3 66.3Q83.2 66.1 87.6 62.9Q92 59.7 94.7 54.9Q97.4 50 97.4 44.6Z", "M108.7 84.2Q108.7 80.9 109.7 75.7L123.8 9.7L143.3 7.1L128.2 78.2Q127.6 80.1 127.6 82.4Q127.6 85 128.9 86.1Q130.1 87.2 133 87.2Q136.8 87.2 140.1 84Q143.4 80.8 144.9 75.7H150.4Q145.5 89.9 137.9 94.9Q130.3 100 122.8 100Q116.4 100 112.6 96.1Q108.7 92.1 108.7 84.2Z", "M156.4 15.9Q156.4 11.6 159.5 8.5Q162.5 5.4 166.8 5.4Q171.2 5.4 174.3 8.5Q177.4 11.6 177.4 15.9Q177.4 20.3 174.3 23.3Q171.2 26.3 166.8 26.3Q162.5 26.3 159.5 23.3Q156.4 20.3 156.4 15.9ZM143.8 84.2Q143.8 80.9 144.9 75.7L153.8 33.4H172.8L163.3 78.2Q162.8 80.1 162.8 82.4Q162.8 85 164 86.1Q165.3 87.2 168.2 87.2Q172 87.2 175.3 84Q178.6 80.8 180 75.7H185.5Q180.7 89.9 173 94.9Q165.4 100 157.9 100Q151.6 100 147.7 96.1Q143.8 92.1 143.8 84.2Z", "M213.6 40.5H206.2Q202.5 40.5 200.7 40.9Q198.9 41.3 198.9 42.6Q198.9 42.9 199.7 43.2Q200.4 43.6 200.4 45.5Q200.4 48.9 198.3 50.7Q196.2 52.5 193.3 52.5Q190.8 52.5 189 51Q187.2 49.5 187.2 46.7Q187.2 43.9 189.1 40.8Q191.1 37.6 194.5 35.5Q198 33.4 202.5 33.4H236.3L204.1 89.1Q204.9 89.1 207 89.3Q211.4 89.9 214.1 89.9Q219.7 89.9 220.3 87.2Q219.1 87.1 218.4 86.4Q217.8 85.7 217.8 84.5Q217.8 82.4 219.7 80.6Q221.7 78.8 225.1 78.8Q228 78.8 229.5 80.5Q230.9 82.2 230.9 85.1Q230.9 88.3 228.9 91.6Q227 94.9 223.3 97Q219.6 99.2 214.9 99.2H180Z", "M296.8 9.1Q287.9 12.2 283.2 19Q278.6 25.8 278.6 35.4Q278.6 39.6 279.5 43.1Q280.4 46.6 282.1 48.8Q273.7 48.8 269.7 45.3Q265.7 41.8 265.7 34.6Q265.7 25.4 271.1 17.4Q276.4 9.5 285.7 4.7Q294.9 0 305.7 0Q308.7 0 310.9 0.4Q313.2 0.8 316.1 1.8L331.8 72.2L346.6 0.8H359.3L337.9 99.2H319.7L304.5 33.9L289.5 99.2H277Z", "M351.1 78.8Q351.1 69.1 354.9 58.4Q358.8 47.6 366.5 40.2Q374.2 32.8 384.9 32.8Q390.3 32.8 392.9 34.6Q395.5 36.4 395.5 39.5V40.4L397 33.4H415.9L406.4 78.2Q405.9 80.1 405.9 82.4Q405.9 88 411.3 88Q415 88 417.7 84.6Q420.4 81.2 422 75.7H427.5Q422.6 89.9 415.5 94.9Q408.3 100 401.1 100Q395.5 100 392.2 96.9Q388.8 93.8 388.2 87.9Q384.3 93.3 379.7 96.6Q375 100 368.6 100Q361.1 100 356.1 94.9Q351.1 89.7 351.1 78.8ZM388 75.7 394.3 45.9Q394.3 44.2 393 42.6Q391.7 40.9 388.9 40.9Q383.7 40.9 379.5 47Q375.3 53.2 372.9 61.8Q370.5 70.4 370.5 77Q370.5 83.6 372.4 85.4Q374.3 87.2 377.1 87.2Q380.4 87.2 383.6 84.1Q386.8 81.1 388 75.7Z", "M420.9 84.2Q420.9 80.9 422 75.7L429.9 38.7H425.5L426.6 33.4H430.9L434.9 15.3L454.3 12.6L449.9 33.4H457.8L456.7 38.7H448.8L440.4 78.2Q439.9 80.1 439.9 82.4Q439.9 85 441.1 86.1Q442.4 87.2 445.3 87.2Q449.1 87.2 452.4 84Q455.7 80.8 457.1 75.7H462.6Q457.8 89.9 450.1 94.9Q442.5 100 435 100Q428.7 100 424.8 96.1Q420.9 92.1 420.9 84.2Z", "M455.4 78.8Q455.4 69.1 459.3 58.4Q463.2 47.6 470.9 40.2Q478.6 32.8 489.2 32.8Q494.6 32.8 497.2 34.6Q499.9 36.4 499.9 39.5V40.4L501.3 33.4H520.3L510.8 78.2Q510.3 80.1 510.3 82.4Q510.3 88 515.7 88Q519.3 88 522 84.6Q524.7 81.2 526.3 75.7H531.8Q527 89.9 519.8 94.9Q512.6 100 505.4 100Q499.9 100 496.5 96.9Q493.2 93.8 492.5 87.9Q488.7 93.3 484 96.6Q479.3 100 472.9 100Q465.4 100 460.4 94.9Q455.4 89.7 455.4 78.8ZM492.4 75.7 498.7 45.9Q498.7 44.2 497.4 42.6Q496.1 40.9 493.3 40.9Q488 40.9 483.8 47Q479.6 53.2 477.2 61.8Q474.9 70.4 474.9 77Q474.9 83.6 476.8 85.4Q478.7 87.2 481.4 87.2Q484.7 87.2 488 84.1Q491.2 81.1 492.4 75.7Z", "M525.3 84.2Q525.3 80.9 526.3 75.7L540.4 9.7L559.9 7.1L544.7 78.2Q544.2 80.1 544.2 82.4Q544.2 85 545.5 86.1Q546.7 87.2 549.6 87.2Q553.4 87.2 556.7 84Q560 80.8 561.4 75.7H567Q562.1 89.9 554.5 94.9Q546.8 100 539.3 100Q533 100 529.1 96.1Q525.3 92.1 525.3 84.2Z"];
  const CORES = [['#FF3B4E', '#FFC2C8'], ['#FFC93C', '#FFF1C2'], ['#36C978', '#C6F7DB'], ['#3FA9FF', '#CDE8FF'], ['#FF8A2B', '#FFDDBE']];
  const raiz = document.documentElement;
  const dev = () => typeof sirNivel === 'function' && sirNivel() === 'dev';
  const ativo = () => raiz.getAttribute('data-skin') === 'natal' && (Date.now() >= DE || dev());
  const diaDeNatal = () => Date.now() >= DE && Date.now() < ATE;
  const comFrase = () => ativo() && Date.now() < ATE && (diaDeNatal() || dev());
  const heroi = () => document.getElementById('nf-hero');

  /* ── 1. Pisca-pisca ── */
  function luzes() {
    if (!ativo()) return false;
    const h = heroi(); if (!h) return true;
    const w = h.clientWidth, tem = h.querySelector('.natal-fio');
    h.querySelectorAll('.natal-luzes').forEach(e => e.remove());
    if (!w || (tem && +tem.dataset.w === w)) return true;
    tem?.remove();
    const vaos = Math.max(2, Math.round(w / 190)), vao = w / vaos, porVao = 5, SAG = 13;
    let fio = `M0 3`, l = '', k = 0;
    for (let v = 0; v < vaos; v++) {
      fio += ` Q${((v + .5) * vao).toFixed(1)} ${3 + SAG * 2} ${((v + 1) * vao).toFixed(1)} 3`;
      for (let b = 0; b < porVao; b++, k++) {
        const u = (b + .5) / porVao, x = (v + u) * vao, y = 3 + 4 * SAG * u * (1 - u);
        const giro = (Math.atan(4 * SAG * (1 - 2 * u) / vao) * 57.3 * .8 + (k % 3 - 1) * 5).toFixed(1);
        const c = k % CORES.length;
        l += `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${giro})" class="nl nl-${k % 4}">
          <path class="nl-vidro" d="M0 4.5C5 5.2 5.4 11 0 18.5C-5.4 11 -5 5.2 0 4.5Z" fill="${CORES[c][0]}"/>
          <g class="nl-luz"><circle cx="0" cy="11" r="15" fill="url(#nl-h${c})"/><path d="M0 4.5C5 5.2 5.4 11 0 18.5C-5.4 11 -5 5.2 0 4.5Z" fill="url(#nl-v${c})"/></g>
          <path class="nl-reflexo" d="M-2.3 7.2C-3.2 9.2 -2.8 11.4 -1.9 13"/><rect class="nl-bocal" x="-2.7" y="-.6" width="5.4" height="5.6" rx="1.2"/><path class="nl-rosca" d="M-2.7 1.4H2.7M-2.7 3.1H2.7"/></g>`;
      }
    }
    const d = document.createElement('div');
    d.className = 'natal-fio'; d.dataset.w = w; d.setAttribute('aria-hidden', 'true');
    d.innerHTML = `<svg width="${w}" height="46" viewBox="0 0 ${w} 46" focusable="false"><defs>${CORES.map(([c, m], i) => `<radialGradient id="nl-h${i}"><stop offset="0" stop-color="${c}" stop-opacity=".75"/><stop offset=".45" stop-color="${c}" stop-opacity=".22"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient><radialGradient id="nl-v${i}" cx=".5" cy=".55" r=".6"><stop offset="0" stop-color="#fff"/><stop offset=".45" stop-color="${m}"/><stop offset="1" stop-color="${c}"/></radialGradient>`).join('')}</defs>
      <path class="nl-fio-s" d="${fio}"/><path class="nl-fio" d="${fio}"/>${l}</svg>`;
    h.appendChild(d);
    return true;
  }

  /* ── 2. Feliz Natal ── */
  let _capa = 0;
  function frase() {
    const h = heroi(); let el = document.getElementById('natal-frase');
    if (!comFrase() || !h) { el?.remove(); return; }
    if (!el || el.parentElement !== h) {
      el?.remove();
      const p = LETRAS.map((x, i) => `<path class="nf-l nf-l${i % 2}" d="${x}"/>`).join('');
      el = document.createElement('div'); el.id = 'natal-frase'; el.className = 'natal-frase'; el.setAttribute('role', 'img'); el.setAttribute('aria-label', 'Feliz Natal');
      el.innerHTML = `<svg viewBox="-14 -16 595 134" focusable="false" aria-hidden="true"><defs>
          <linearGradient id="nt-ouro" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF3CF"/><stop offset=".5" stop-color="#F0C65A"/><stop offset="1" stop-color="#C98F2A"/></linearGradient>
          <mask id="nt-neve" maskUnits="userSpaceOnUse" x="-14" y="-16" width="595" height="134"><g fill="#fff" stroke="#fff" stroke-width="2.4">${p}</g><g id="nt-corte" fill="#000" stroke="#000" stroke-width="1" transform="translate(0 0)">${p}</g></mask></defs>
        <g class="nt-sombra">${p}</g><g class="nt-base">${p}</g><g class="nt-acesa">${p}</g>
        <rect id="nt-capa" x="-14" y="-16" width="595" height="134" fill="#FBFDFF" mask="url(#nt-neve)" opacity="0"/></svg>`;
      h.appendChild(el); _capa = -1;
    }
    posicionar(h, el);
  }
  /* mede o vão livre entre os textos da esquerda e o "Em alta agora"; sem vão (celular), vira uma linha no topo */
  function posicionar(h, el) {
    const g = document.getElementById('nf-hero-grid'), m = h.querySelector('.nf-hero-main'), topo = h.querySelector('.nf-hero-top');
    if (!g || !m) return;
    const H = h.getBoundingClientRect(), z = H.width / (h.offsetWidth || 1) || 1;
    let dir = m.getBoundingClientRect().left;
    m.querySelectorAll('.nf-hero-title, .nf-hero-sub').forEach(e => { const r = document.createRange(); r.selectNodeContents(e); dir = Math.max(dir, r.getBoundingClientRect().right); });
    m.querySelectorAll('.nf-hero-meta > *, .nf-hero-sla > *, .nf-hero-actions button').forEach(e => { const r = e.getBoundingClientRect(); if (r.width) dir = Math.max(dir, r.right); });
    const G = g.getBoundingClientRect(), T = topo && topo.getBoundingClientRect();
    const lado = T && T.width && T.left > G.left + G.width * .4, fim = lado ? T.left : G.right;
    const livre = (fim - dir) / z;
    const faixa = livre < 300;
    el.classList.toggle('nt-faixa', faixa); h.classList.toggle('natal-com-faixa', faixa);
    if (faixa) { el.style.cssText = ''; return; }
    const larg = Math.min(470, livre - 70, (G.height / z - 26) * 4.4);
    el.style.width = larg.toFixed(0) + 'px';
    el.style.left = ((dir + fim) / 2 / z - H.left / z - larg / 2).toFixed(0) + 'px';
    el.style.top = ((G.top + G.height / 2 - H.top) / z - larg / 4.44 / 2 + 6).toFixed(0) + 'px';
  }
  /* capa de neve nas letras: 0 → 7 px em ~50 s, fica, derrete em ~14 s */
  let tCapa = 0;
  function neveNaFrase(dt) {
    const c = document.getElementById('nt-corte'); if (!c) return;
    tCapa = (tCapa + dt) % 78;
    const v = tCapa < 50 ? tCapa / 50 : tCapa < 58 ? 1 : tCapa < 72 ? 1 - (tCapa - 58) / 14 : 0;
    const px = Math.round(v * 7.5 * 5) / 5;
    if (px === _capa) return;
    _capa = px;
    c.setAttribute('transform', `translate(0 ${px})`);
    document.getElementById('nt-capa').setAttribute('opacity', Math.min(.97, px / 1.2).toFixed(2));
  }

  /* ── 3. Neve acumulando nos cartões ── */
  const BIN = 6;
  let pilhas = [], extra = [], tSorteio = 0, usados = [];
  /* v360: só nos cards das CFs (os de total, o mapa e o "Em alta" ficaram de fora, a pedido) */
  const chaves = () => [...document.querySelectorAll('#main-grid .v2-tile[data-cf]')].map(e => `#main-grid .v2-tile[data-cf="${CSS.escape(e.dataset.cf)}"]`);
  const barra = () => { const h = document.querySelector('header'); return h ? Math.max(0, h.getBoundingClientRect().bottom) : 0; };
  function sortear(H) {
    const b = barra(), naTela = chaves().filter(s => {
      const r = document.querySelector(s)?.getBoundingClientRect();
      return r && r.width > 110 && r.top > b + 16 && r.top < H - 70;
    });
    /* perto de dois terços dos cards que estão na tela, um de cada vez */
    if (pilhas.length >= Math.min(8, Math.ceil(naTela.length * .65))) return;
    let ok = naTela.filter(s => !pilhas.some(p => p.s === s));
    const novos = ok.filter(s => !usados.includes(s)); if (novos.length) ok = novos;   /* pula para um que não teve neve há pouco */
    if (!ok.length) return;
    const s = ok[Math.random() * ok.length | 0];
    usados.push(s); while (usados.length > Math.max(1, naTela.length - pilhas.length - 2)) usados.shift();
    /* cada card recebe um monte diferente: largura, lugar, altura e tempo sorteados */
    const larg = .38 + Math.random() * .62;
    pilhas.push({ s, h: null, fase: 'cai', t: 0, sem: Math.random() * 9, gotas: [], prox: 0,
      larg, ini: Math.random() * (1 - larg), alt: 5 + Math.random() * 9, fica: 4 + Math.random() * 6, forca: .8 + Math.random() * .8 });
  }
  function preparar(p, w) {
    const n = Math.max(8, Math.round(w / BIN) + 1);
    if (p.h && p.h.length === n) return;
    p.h = new Float32Array(n); p.teto = new Float32Array(n);
    p.i0 = Math.round(p.ini * (n - 1)); p.i1 = Math.min(n - 1, Math.max(p.i0 + 6, Math.round((p.ini + p.larg) * (n - 1))));
    for (let i = p.i0; i <= p.i1; i++) {
      const u = (i - p.i0) / (p.i1 - p.i0), borda = Math.min(1, Math.sin(Math.PI * u) * 1.9);   /* pontas morrem suaves */
      p.teto[i] = p.alt * (.74 + .17 * Math.sin(i * .31 + p.sem) + .09 * Math.sin(i * .87 + p.sem * 2)) * Math.sqrt(Math.max(0, borda));
    }
  }
  function pousar(p, x, r) {
    const c = (x - p.x) / BIN;
    for (let i = Math.max(0, Math.floor(c - 5)); i <= Math.min(p.h.length - 1, Math.ceil(c + 5)); i++)
      p.h[i] = Math.min(p.teto[i], p.h[i] + r * .42 * Math.exp(-((i - c) ** 2) / 7));
  }
  function desenharPilha(ctx, p) {
    const passo = p.w / (p.h.length - 1), X = i => Math.min(p.x + p.w - 4, Math.max(p.x + 4, p.x + i * passo));
    let a = p.i0, z = p.i1;
    while (a < z && p.h[a] < .25) a++; while (z > a && p.h[z] < .25) z--;
    if (z - a < 2) return;
    ctx.beginPath(); ctx.moveTo(X(a), p.y + 1.5);
    for (let i = a; i < z; i++) ctx.quadraticCurveTo(X(i), p.y - p.h[i], (X(i) + X(i + 1)) / 2, p.y - (p.h[i] + p.h[i + 1]) / 2);
    ctx.quadraticCurveTo(X(z), p.y - p.h[z], X(z), p.y + 1.5);
    /* a neve "abraça" a borda do card, com umas pontinhas escorrendo */
    for (let i = z; i >= a; i -= 2) ctx.lineTo(X(i), p.y + 1.5 + Math.min(3.4, p.h[i] * .38) * (.5 + .5 * Math.sin(i * 1.05 + p.sem)));
    ctx.closePath();
    const g = ctx.createLinearGradient(0, p.y - p.alt, 0, p.y + 5);
    g.addColorStop(0, '#FFFFFF'); g.addColorStop(.6, '#F1F7FD'); g.addColorStop(1, '#BFD5E8');
    ctx.globalAlpha = .97; ctx.fillStyle = g; ctx.fill();
  }
  function quadro(ctx, dt, flocos, W, H) {
    if (!ativo()) return;
    neveNaFrase(dt);
    if ((tSorteio -= dt) < 0) { tSorteio = pilhas.length ? 1.6 + Math.random() * 2.4 : .3; if (!document.querySelector('.modal-overlay.active')) sortear(H); }
    const b = barra();
    pilhas = pilhas.filter(p => {
      const r = document.querySelector(p.s)?.getBoundingClientRect();
      if (!r || !r.width) return false;
      p.x = r.left; p.y = r.top; p.w = r.width; p.t += dt;
      p.vis = r.top > b + 10 && r.top < H + 20;
      preparar(p, r.width);
      let soma = 0, teto = 0; for (let i = 0; i < p.h.length; i++) { soma += p.h[i]; teto += p.teto[i]; }
      if (p.fase === 'cai') {
        /* flocos a mais, só em cima deste cartão */
        if (p.vis && (p.prox -= dt) < 0) { p.prox = 17 / (p.w * p.larg) / p.forca * (.6 + Math.random() * .8); extra.push({ p, x: p.x + (p.i0 + 1 + Math.random() * (p.i1 - p.i0 - 2)) * p.w / (p.h.length - 1), dy: -70 - Math.random() * 120, r: .9 + Math.random() * 1.8, vy: 34 + Math.random() * 22, f: Math.random() * 6, a: 0 }); }
        if (soma > teto * .86 || p.t > 50) { p.fase = 'fica'; p.t = 0; }
      } else if (p.fase === 'fica') { if (p.t > p.fica) { p.fase = 'derrete'; p.t = 0; } }
      else {
        for (let i = 0; i < p.h.length; i++) p.h[i] = Math.max(0, p.h[i] - dt * p.alt * (.10 + .045 * Math.sin(i * .5 + p.sem)));
        if (p.gotas.length < 5 && Math.random() < dt * 2.2 && soma > teto * .1) p.gotas.push({ x: (p.i0 + 2 + Math.random() * (p.i1 - p.i0 - 4)) * p.w / (p.h.length - 1), y: 3, v: 0, e: .5 });
        if (soma < teto * .02) { tSorteio = .4; return false; }   /* derreteu: pula para outro card */
      }
      return true;
    });
    if (!pilhas.length && !extra.length) return;
    ctx.save();
    /* flocos comuns que passam por cima de um cartão sorteado também pousam */
    for (const p of pilhas) if (p.fase === 'cai' && p.vis) for (const f of flocos) {
      const x = f.x + Math.sin(f.fase) * f.amp;
      if (x > p.x + p.i0 * BIN && x < p.x + p.i1 * BIN && f.y > p.y - 6 && f.y < p.y + 3) { pousar(p, x, f.r); f.y = -6; f.x = Math.random() * W; }
    }
    ctx.fillStyle = '#fff';
    extra = extra.filter(e => {
      const p = e.p; if (!pilhas.includes(p) || !p.vis) return false;
      e.dy += e.vy * dt; e.f += dt * 1.6; e.a = Math.min(.95, e.a + dt * 1.8);
      const x = e.x + Math.sin(e.f) * 4, i = Math.max(0, Math.min(p.h.length - 1, Math.round((x - p.x) / BIN)));
      if (e.dy > -p.h[i]) { pousar(p, x, e.r); return false; }
      if (p.y + e.dy < b) return true;
      ctx.globalAlpha = e.a; ctx.beginPath(); ctx.arc(x, p.y + e.dy, e.r, 0, 6.2832); ctx.fill();
      return true;
    });
    for (const p of pilhas) if (p.vis) {
      desenharPilha(ctx, p);
      p.gotas = p.gotas.filter(g => {
        if ((g.e -= dt) > 0) g.y = 3 + (.5 - g.e) * 5; else { g.v += 150 * dt; g.y += g.v * dt; }
        const a = Math.max(0, 1 - g.y / 74); if (a <= 0) return false;
        ctx.globalAlpha = a * .85; ctx.fillStyle = '#CFE6F8';
        ctx.beginPath(); ctx.ellipse(p.x + g.x, p.y + g.y, 1.3, 1.3 + Math.min(2, g.v / 45), 0, 0, 6.2832); ctx.fill();
        return true;
      });
    }
    ctx.restore();
  }

  /* ── 4. Presentes em todos os zeros (v360): RAL, REC, HFC, FTTH e Qualidade, nos cards de CF e nos totais ── */
  function presentes() {
    const marcados = new Set();
    if (ativo()) document.querySelectorAll('#main-grid .v2-tile[data-cf], .v2-kpi[data-key]').forEach((card, n) => {
      card.querySelectorAll('.v2-cell.v2-zero, .v2-kpi-btn').forEach((e, i) => {
        const num = e.querySelector('.animate-num');
        if (!num || (num.dataset.val ?? num.textContent).trim() !== '0') return;
        marcados.add(e); const v = String((n + i) % 4); if (e.dataset.presente !== v) e.dataset.presente = v;
      });
    });
    document.querySelectorAll('[data-presente]').forEach(e => { if (!marcados.has(e)) delete e.dataset.presente; });
  }

  let raf = 0;
  function sincronizar() {
    raf = 0;
    const on = ativo();
    raiz.classList.toggle('natal-plus', on);
    if (!on) { document.querySelectorAll('.natal-fio').forEach(e => e.remove()); pilhas = []; extra = []; }
    else luzes();
    frase(); presentes();
  }
  const agendar = () => { if (!raf && !document.hidden) raf = requestAnimationFrame(sincronizar); };
  window.SirNatalPlus = { luzes, quadro, ligado: () => raiz.classList.contains('natal-plus') };
  new MutationObserver(agendar).observe(raiz, { attributes: true, attributeFilter: ['data-skin'] });
  addEventListener('sir:data-ready', () => setTimeout(agendar, 60));
  addEventListener('resize', agendar, { passive: true });
  document.addEventListener('visibilitychange', agendar);
  document.addEventListener('sir-carregado', () => setTimeout(agendar, 400));
  setInterval(agendar, 4000);
  const ate = DE - Date.now(); if (ate > 0 && ate < 2147483000) setTimeout(agendar, ate + 50);   /* aba aberta à meia-noite */
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', agendar); else agendar();
})();
