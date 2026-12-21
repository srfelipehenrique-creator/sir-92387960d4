/* ══════════════════════════════════════════════════════════════
   Gráfico dentro dos cards de área (v85 — redesenhado)
   Chave: "Gráfico dentro dos cards" (Configurações → Novidades).
   Estilo "card de ações": curvas suaves com área em degradê.
   - Mostra as ABERTURAS das últimas 24 horas, hora a hora, somando
     as últimas 3 horas em cada ponto (curva mais legível).
   - RAL: vermelho, linha mais grossa · REC: azul, linha mais fina
     (mesmas cores do mapa de calor).
   - Acima da curva: total de aberturas de RAL e REC em 24h.
   - Mesma escala em todos os cards, para comparar áreas.
   ══════════════════════════════════════════════════════════════ */
(function () {
  if (typeof SirUI === 'undefined') return;
  const ligado = () => typeof SirRecursos === 'undefined' || SirRecursos.ativo('mini');
  const N = 24, HORA = 3600000, JAN = 3, W = 200, H = 46, TOPO = 4, BASE = H - 1;

  /* aberturas por hora (24 pontos + 2 de folga para a soma móvel; o último é a hora atual).
     Considera abertos + encerrados nas últimas 24h (Lixeira), sem duplicar por ticket e sem RAL associada. */
  /* v150: HFC fica em modalData.ral['H:'+cf]; só entra no gráfico quando há HFC contando SLA */
  function _hfcLista(cf) {
    const k = (typeof HKEY !== 'undefined' ? HKEY : 'H:') + cf;
    return (typeof modalData !== 'undefined' && modalData && modalData.ral && modalData.ral[k]) || [];
  }
  function porHora(tk, cf, fim) {
    const v = new Array(N + JAN - 1).fill(0);
    const abertos = tk === 'hfc' ? _hfcLista(cf) : ((typeof modalData !== 'undefined' && modalData && modalData[tk] && modalData[tk][cf]) || []);
    const fechados = (tk !== 'hfc' && typeof getTrashItemsFor === 'function') ? getTrashItemsFor(tk, cf) : [];
    const seen = new Set();
    const normTk = s => (typeof normTicket === 'function' ? normTicket(s) : String(s || '').replace(/\s+/g, '').toUpperCase());
    const processar = lista => {
      for (const it of lista) {
        if (!it) continue;
        if (tk === 'ral' && (it.assoc || it.ralMae)) continue;
        const kTk = normTk(it.ticket);
        if (kTk && kTk !== 'N/D' && kTk !== 'ND') {
          if (seen.has(kTk)) continue;
          seen.add(kTk);
        }
        const t = typeof parseAbertura === 'function' ? parseAbertura(it.abertura) : 0;
        if (!t) continue;
        if (t - fim > 15 * 60000) continue; /* tolerância de até 15 min de relógio adiantado */
        const k = Math.max(0, Math.floor((fim - t) / HORA));
        if (k < v.length) v[v.length - 1 - k]++;
      }
    };
    processar(abertos);
    processar(fechados);
    return v;
  }
  /* soma móvel de 3h → curva legível; e total real das 24h */
  function serie(tk, cf, fim) {
    const v = porHora(tk, cf, fim), s = [];
    for (let i = JAN - 1; i < v.length; i++) { let a = 0; for (let j = 0; j < JAN; j++) a += v[i - j]; s.push(a); }
    return { s, total: v.slice(JAN - 1).reduce((a, b) => a + b, 0) };
  }

  /* Escala comum (pico do painel), recalculada quando o minuto, os dados ou a lixeira mudam */
  let escala = { k: '', max: 3 };
  function maxPainel(fim) {
    const tLen = typeof getTrashItemsFor === 'function' ? (getTrashItemsFor('ral').length + getTrashItemsFor('rec').length) : 0;
    const hLen = ((typeof modalData !== 'undefined' && modalData && modalData.ral && modalData.ral[(typeof HKEY !== 'undefined' ? HKEY : 'H:') + 'ALL']) || []).length;   /* v150: HFC muda → recalcula escala */
    const k = Math.floor(Date.now() / 60000) + ':' + (((typeof modalData !== 'undefined' && modalData && modalData.ral && modalData.ral.ALL) || []).length) + ':' + (((typeof modalData !== 'undefined' && modalData && modalData.rec && modalData.rec.ALL) || []).length) + ':' + tLen + ':' + hLen;
    if (escala.k === k) return escala.max;
    let m = 3;
    const cfs = typeof REGIONS !== 'undefined' ? Object.values(REGIONS).flatMap(o => Object.keys(o)) : [];
    for (const cf of cfs) {
      m = Math.max(m, ...serie('ral', cf, fim).s, ...serie('rec', cf, fim).s);
      if (_hfcLista(cf).length) m = Math.max(m, ...serie('hfc', cf, fim).s);   /* v150 */
    }
    escala = { k, max: m };
    return m;
  }

  /* curva suave (Catmull-Rom → Bézier), sem passar abaixo da base nem acima do topo */
  function curva(s, max) {
    const p = s.map((n, i) => [i / (N - 1) * W, BASE - n / max * (BASE - TOPO)]);
    const c = y => Math.min(BASE, Math.max(TOPO, y));
    let d = `M${p[0][0].toFixed(1)} ${p[0][1].toFixed(1)}`;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[i - 1] || p[i], b = p[i], e = p[i + 1], f = p[i + 2] || e;
      const c1 = [b[0] + (e[0] - a[0]) / 6, c(b[1] + (e[1] - a[1]) / 6)];
      const c2 = [e[0] - (f[0] - b[0]) / 6, c(e[1] - (f[1] - b[1]) / 6)];
      d += ` C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${e[0].toFixed(1)} ${e[1].toFixed(1)}`;
    }
    return d;
  }

  SirUI.miniGrafico = function (cf) {
    const fim = (Math.floor(Date.now() / HORA) + 1) * HORA;   /* blocos alinhados à hora cheia */
    const r = serie('ral', cf, fim), c = serie('rec', cf, fim);
    const temHfc = _hfcLista(cf).length > 0;   /* v150: só desenha HFC quando está contando SLA */
    const hfc = temHfc ? serie('hfc', cf, fim) : null;
    const max = maxPainel(fim);
    const id = 'mg' + String(cf).replace(/[^A-Za-z0-9]/g, '');
    const dR = curva(r.s, max), dC = curva(c.s, max);
    const dH = hfc ? curva(hfc.s, max) : '';
    /* posição (em %) do último ponto de cada curva — a hora atual */
    const yp = n => ((BASE - n / max * (BASE - TOPO)) / H * 100).toFixed(1);
    const uR = r.s[r.s.length - 1], uC = c.s[c.s.length - 1], uH = hfc ? hfc.s[hfc.s.length - 1] : 0;
    return `<div class="mini-box${temHfc ? ' mini-tem-hfc' : ''}">
      <div class="mini-tot" aria-hidden="true"><span class="mt-ral">${r.total} RAL</span><span class="mt-rec">${c.total} REC</span>${hfc ? `<span class="mt-hfc">${hfc.total} HFC</span>` : ''}<span class="mt-lbl">novas em 24h</span></div>
      <div class="mini-plot">
      <svg class="mini-graf" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img"
          aria-label="Aberturas nas últimas 24 horas em ${escapeHtml(cf)}: ${r.total} RAL, ${c.total} REC${hfc ? ` e ${hfc.total} HFC` : ''}">
        <defs>
          <linearGradient id="${id}r" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="mg-ral-s1"/><stop offset="1" class="mg-ral-s2"/></linearGradient>
          <linearGradient id="${id}c" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="mg-rec-s1"/><stop offset="1" class="mg-rec-s2"/></linearGradient>
          ${hfc ? `<linearGradient id="${id}h" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="mg-hfc-s1"/><stop offset="1" class="mg-hfc-s2"/></linearGradient>` : ''}
        </defs>
        <line class="mini-base" x1="0" x2="${W}" y1="${BASE}" y2="${BASE}"/>
        ${hfc ? `<path class="mini-area-hfc" fill="url(#${id}h)" d="${dH} L${W} ${H} L0 ${H} Z"/>` : ''}
        <path class="mini-area-rec" fill="url(#${id}c)" d="${dC} L${W} ${H} L0 ${H} Z"/>
        <path class="mini-area-ral" fill="url(#${id}r)" d="${dR} L${W} ${H} L0 ${H} Z"/>
        ${hfc ? `<path class="mini-hfc" d="${dH}"/>` : ''}
        <path class="mini-rec" d="${dC}"/>
        <path class="mini-ral" d="${dR}"/>
      </svg>
      <span class="mini-agora" aria-hidden="true" title="Agora"></span>
      ${hfc ? `<i class="mini-pt mp-hfc" style="top:${yp(uH)}%" aria-hidden="true" title="Agora: ${uH} HFC nas últimas 3h"></i>` : ''}
      <i class="mini-pt mp-rec" style="top:${yp(uC)}%" aria-hidden="true" title="Agora: ${uC} REC nas últimas 3h"></i>
      <i class="mini-pt mp-ral" style="top:${yp(uR)}%" aria-hidden="true" title="Agora: ${uR} RAL nas últimas 3h"></i>
      </div>
    </div>`;
  };

  /* Desenho das curvas só no primeiro carregamento (não a cada atualização) */
  let intro = false;
  function marcaIntro() {
    if (intro) return; intro = true;
    document.documentElement.classList.add('mini-intro');
    setTimeout(() => document.documentElement.classList.remove('mini-intro'), 1600);
  }

  /* v281: o card de CF em React (BACKUP) pede o HTML do gráfico por aqui ('' quando a chave está desligada) */
  SirUI.miniTile = function (cf) {
    if (!ligado()) return '';
    marcaIntro();
    return SirUI.miniGrafico(cf);
  };

  /* Card de CF: o gráfico entra entre o título e as células */
  const _card = SirUI.cardCF;
  SirUI.cardCF = function (p) {
    const html = _card(p);
    if (!ligado()) return html;
    marcaIntro();
    const g = SirUI.miniGrafico(p.cf);
    return html.replace('<div class="v2-tile-cells">', () => g + '\n    <div class="v2-tile-cells">');
  };

  /* Legenda no cabeçalho do grupo */
  const _grupo = SirUI.grupo;
  SirUI.grupo = function (p) {
    const html = _grupo(p);
    if (!ligado()) return html;
    const temHfcPainel = (typeof REGIONS !== 'undefined' ? Object.values(REGIONS).flatMap(o => Object.keys(o)) : [])
      .some(cf => _hfcLista(cf).length);
    const leg = `<span class="mini-legenda" title="Aberturas nas últimas 24 horas (soma de 3 em 3 horas)">
        <i class="ml-ral" aria-hidden="true"></i>RAL <i class="ml-rec" aria-hidden="true"></i>REC ${temHfcPainel ? '<i class="ml-hfc" aria-hidden="true"></i>HFC ' : ''}<span>· aberturas 24h ·</span> <b class="ml-agora" aria-hidden="true"></b>agora</span>`;
    return html.replace(/(<span class="v2-region-count">[^<]*<\/span>)/, m => m + leg);
  };
  /* Quando a Lixeira termina de carregar do IndexedDB, atualiza os mini-gráficos já na tela */
  window.addEventListener('sir:trash-ready', () => {
    if (!ligado()) return;
    escala.k = '';
    if (typeof window._v2ReactDesenharTiles === 'function') window._v2ReactDesenharTiles();   /* v281: cards em React */
    document.querySelectorAll('#main-grid .v2-tile[data-cf]').forEach(tile => {
      if (tile.closest('[data-sir-react]')) return;   /* v281: esses o React redesenha (não trocar nós dele) */
      const cf = tile.dataset.cf;
      const box = tile.querySelector(':scope > .mini-box');
      if (!cf || !box) return;
      const tmp = document.createElement('div');
      tmp.innerHTML = SirUI.miniGrafico(cf);
      if (tmp.firstElementChild) box.replaceWith(tmp.firstElementChild);
    });
  });
})();
