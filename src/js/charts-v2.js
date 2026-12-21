/* ══════════════════════════════════════════════════════════════
   Gráficos do layout novo — um par (RAL e REC) dentro de cada grupo
   de áreas (ES, Interior, Capital)
   - Mostra as áreas daquele grupo; em "Só minhas áreas", só as áreas
     selecionadas de cada grupo.
   - Cada coluna segue a mesma regra de cor dos cards, pela quantidade:
     1–5 verde · 6–9 amarelo · 10+ vermelho (legenda em cada gráfico).
   - Cada grupo tem o seu botão "Encolher / Expandir" o gráfico; a
     escolha fica salva neste aparelho ('sir_charts_groups').
   - Tocar numa coluna abre a lista daquela área.
   Desenho próprio em SVG (sem biblioteca externa → funciona offline).
   ══════════════════════════════════════════════════════════════ */

function _chartsGroups() { return SirStore.get('chartGroups'); }   /* v67: via SirStore */
function chartsCollapsed(rn) {
  const g = _chartsGroups();
  if (rn in g) return !!g[rn];
  return SirStore.get('chartsAllClosed') === '1';
}
/* Cor da coluna pela quantidade — mesma regra dos cards (_sev) */
function _v2ChartSev(v) { return v >= 10 ? 'crit' : v >= 6 ? 'warn' : 'ok'; }
let _v2ChartData = null;

function _v2ChartAreas(ralR, recR) {
  const areas = getUserSavedAreas();
  const scope = areas.length ? getV2Scope() : 'all';
  const out = [];
  for (const [rn, cfs] of Object.entries(REGIONS)) {
    for (const cf of Object.keys(cfs)) {
      if (scope === 'mine' && !areas.includes(cf)) continue;
      out.push({ rn, cf, ral: ralR[rn].items[cf] || 0, rec: recR[rn].items[cf] || 0, mine: areas.includes(cf) && scope === 'all' });
    }
  }
  return out;
}


/* ── Barra em 3D (frente com degradê + lateral escura + tampa clara) ──
   x = esquerda da frente · w = largura · top/base = y do topo e da base
   fillId = id do degradê da frente · col = cor (CSS) · d = profundidade */
function _bar3D(x, w, top, base, fillId, col, d, opt) {
  opt = opt || {};
  const h = Math.max(0, base - top);
  if (h <= 0) return '';
  const f = n => n.toFixed(1), cls = opt.cls ? ` class="${opt.cls}"` : '';
  const side = `M${f(x + w)} ${f(base)} L${f(x + w + d)} ${f(base - d)} L${f(x + w + d)} ${f(top - d)} L${f(x + w)} ${f(top)} Z`;
  const cap  = `M${f(x)} ${f(top)} L${f(x + d)} ${f(top - d)} L${f(x + w + d)} ${f(top - d)} L${f(x + w)} ${f(top)} Z`;
  return `<g${cls}>
    <path d="${side}" style="fill:${col}" fill-opacity=".9"/><path d="${side}" fill="#000" fill-opacity=".42"/>
    <rect x="${f(x)}" y="${f(top)}" width="${f(w)}" height="${f(h)}" fill="url(#${fillId})" style="stroke:${col}" stroke-opacity=".7" stroke-width=".8"/>
    ${opt.shineId ? `<rect x="${f(x)}" y="${f(top)}" width="${f(w)}" height="${f(h)}" fill="url(#${opt.shineId})" pointer-events="none"/>` : ''}
    ${opt.noCap ? '' : `<path d="${cap}" style="fill:${col}"/><path d="${cap}" fill="#fff" fill-opacity=".38"/>`}
  </g>`;
}
/* Degradê de "brilho" lateral (dá volume à frente da barra) */
function _shineDef(id) {
  return `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0%" stop-color="#fff" stop-opacity=".05"/><stop offset="28%" stop-color="#fff" stop-opacity=".28"/>
    <stop offset="55%" stop-color="#fff" stop-opacity="0"/><stop offset="100%" stop-color="#000" stop-opacity=".28"/></linearGradient>`;
}
/* Degradê vertical leve de uma cor */
function _vGradDef(id, col, a1, a2) {
  return `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" style="stop-color:${col}" stop-opacity="${a1}"/><stop offset="100%" style="stop-color:${col}" stop-opacity="${a2}"/></linearGradient>`;
}

/* Topo do eixo Y em número "redondo" (4 faixas iguais) */
function _niceMax(v) {
  if (v <= 4) return 4;
  const raw = v / 4, p = Math.pow(10, Math.floor(Math.log10(raw)));
  const m = [1, 2, 2.5, 5, 10].find(m => m * p >= raw);
  return m * p * 4;
}

/* v132 — celular (gráfico estreito): barras deitadas, uma linha por área,
   nome à esquerda sem inclinar e o número no fim da barra. Grade vertical sutil. */
function _v2ChartSVGH(tk, rows, width, uid) {
  const W = Math.max(240, Math.round(width));
  const rowH = 30, padL = 46, padR = 34, padT = 18, padB = 8;
  const n = rows.length, H = padT + padB + rowH * Math.max(1, n);
  const max = _niceMax(Math.max(1, ...rows.map(r => r[tk])));
  const iw = W - padL - padR, x = v => padL + (v / max) * iw, bh = 16;
  const id = 'gh' + tk + (uid || '');
  let g = `<defs>${['ok', 'warn', 'crit'].map(sv => `<linearGradient id="${id + sv}" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" style="stop-color:var(--v2-${sv})" stop-opacity=".62"/><stop offset="100%" style="stop-color:var(--v2-${sv})" stop-opacity="1"/></linearGradient>`).join('')}</defs>`;
  for (let k = 0; k <= 4; k++) {
    const v = (max / 4) * k, xx = x(v);
    g += `<line class="g-grid" x1="${xx.toFixed(1)}" x2="${xx.toFixed(1)}" y1="${padT - 4}" y2="${H - padB}" stroke-dasharray="${k ? '3 4' : ''}" opacity="${k ? .4 : .9}"/>`;
    g += `<text class="g-axis" x="${xx.toFixed(1)}" y="${padT - 7}" text-anchor="middle">${Math.round(v * 10) / 10}</text>`;
  }
  rows.forEach((r, i) => {
    const v = r[tk], cy = padT + rowH * i + rowH / 2, sv = _v2ChartSev(v), col = `var(--v2-${sv})`;
    const label = `${tk.toUpperCase()} ${r.cf}: ${v}`, w = Math.max(0, x(v) - padL);
    g += `<g class="g-col" data-chart-cf="${escapeHtml(r.cf)}" data-chart-tk="${tk}" role="button" tabindex="0" aria-label="${label}">
      <title>${label} — toque para abrir a lista</title>
      <rect class="g-hit" x="0" y="${(cy - rowH / 2).toFixed(1)}" width="${W}" height="${rowH}"/>
      <text class="g-x${r.mine ? ' mine' : ''}" x="${padL - 8}" y="${(cy + 4).toFixed(1)}" text-anchor="end">${escapeHtml(r.cf)}</text>
      ${v ? `<rect class="g-bar" x="${padL}" y="${(cy - bh / 2).toFixed(1)}" width="${w.toFixed(1)}" height="${bh}" rx="4" fill="url(#${id + sv})"/>
        <text class="g-val" x="${(padL + w + 6).toFixed(1)}" y="${(cy + 4).toFixed(1)}" style="fill:${col}">${v}</text>`
        : `<line class="g-zero" x1="${padL}" x2="${padL + 8}" y1="${cy}" y2="${cy}" stroke-width="2"/><text class="g-val g-val-zero" x="${padL + 14}" y="${(cy + 4).toFixed(1)}">0</text>`}
    </g>`;
  });
  return `<svg class="v2-chart-svg v2-chart-h" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="group" aria-label="${tk.toUpperCase()} por área">${g}</svg>`;
}

function _v2ChartSVG(tk, rows, width, uid) {
  if (width < 420 && rows.length > 4) return _v2ChartSVGH(tk, rows, width, uid);   /* v132: celular */
  const W = Math.max(260, Math.round(width));
  /* Pouco espaço por área (celular) → nomes inclinados, todos visíveis */
  const tilt = rows.length && (W - 40) / rows.length < 26;
  const H = 172, padL = 30, padR = 10, padT = 24, padB = tilt ? 36 : 26;
  const vals = rows.map(r => r[tk]);
  const max = _niceMax(Math.max(1, ...vals));
  const n = rows.length;
  const iw = W - padL - padR, ih = H - padT - padB;
  const band = n ? iw / n : iw;                                   /* espaço de cada área */
  const x = i => padL + band * (i + 0.5);                          /* centro da coluna */
  const dep = Math.max(3, Math.min(8, band * 0.12));               /* profundidade 3D */
  const bw = Math.max(6, Math.min(34, band * 0.62 - dep));         /* largura da coluna */
  const y = v => padT + ih - (v / max) * ih;
  const id = 'g' + tk + (uid || '');

  /* Um degradê leve por faixa de quantidade (verde, amarelo, vermelho) + brilho 3D */
  let g = `<defs>${['ok', 'warn', 'crit'].map(sv => _vGradDef(id + sv, `var(--v2-${sv})`, 1, .62)).join('')}${_shineDef(id + 'sh')}</defs>`;
  /* linhas de grade + eixo Y */
  for (let k = 0; k <= 4; k++) {
    const v = (max / 4) * k, yy = y(v);
    g += `<line class="g-grid" x1="${padL}" x2="${W - padR}" y1="${yy}" y2="${yy}" stroke-dasharray="${k ? '3 4' : ''}" opacity="${k ? .55 : .9}"/>`;
    g += `<text class="g-axis" x="${padL - 6}" y="${yy + 3.5}" text-anchor="end">${Math.round(v * 10) / 10}</text>`;
  }
  /* rótulos do eixo X: todos; inclinados quando falta espaço */
  rows.forEach((r, i) => {
    const t = escapeHtml(r.cf), cls = `g-x${r.mine ? ' mine' : ''}`;
    g += tilt
      ? `<text class="${cls}" x="${x(i)}" y="${H - padB + 12}" text-anchor="end" transform="rotate(-50 ${x(i)} ${H - padB + 12})" style="font-size:9px">${t}</text>`
      : `<text class="${cls}" x="${x(i)}" y="${H - 8}" text-anchor="middle">${t}</text>`;
  });
  if (n) {
    const y0 = y(0);
    rows.forEach((r, i) => {
      const v = r[tk], cx = x(i), top = y(v), h = Math.max(0, y0 - top);
      const sv = _v2ChartSev(v), col = `var(--v2-${sv})`;
      const label = `${tk.toUpperCase()} ${r.cf}: ${v}`;
      /* coluna em 3D */
      const bar = h > 0
        ? _bar3D(cx - (bw + dep) / 2, bw, top, y0, id + sv, col, dep, { cls: 'g-bar', shineId: id + 'sh' })
        : `<line class="g-zero" x1="${cx - bw / 2}" x2="${cx + bw / 2}" y1="${y0 - 0.5}" y2="${y0 - 0.5}" stroke-width="2"/>`;
      g += `<g class="g-col" data-chart-cf="${escapeHtml(r.cf)}" data-chart-tk="${tk}" role="button" tabindex="0" aria-label="${label}">
        <title>${label} — toque para abrir a lista</title>
        <rect class="g-hit" x="${(cx - band / 2).toFixed(1)}" y="${padT - 8}" width="${band.toFixed(1)}" height="${ih + 8}"/>
        ${bar}
        ${v ? `<text class="g-val" x="${cx}" y="${top - dep - 5}" text-anchor="middle" style="fill:${col}">${v}</text>` : ''}
      </g>`;
    });
  }
  return `<svg class="v2-chart-svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" preserveAspectRatio="xMidYMid meet" role="group" aria-label="${tk.toUpperCase()} por área">${g}</svg>`;
}

function renderV2Charts() {
  if (!_v2ChartData) return;
  document.querySelectorAll('#main-grid .v2-reg-charts').forEach((box, gi) => {
    const rn = box.dataset.regCharts;
    if (chartsCollapsed(rn)) return;             /* encolhido: nada para desenhar */
    const rows = _v2ChartData.filter(r => r.rn === rn);
    box.querySelectorAll('.v2-chart').forEach(card => {
      const tk = card.dataset.tk;
      const holder = card.querySelector('.v2-chart-body');
      const w = holder.clientWidth || 320;
      /* v291 (parte 8): na BACKUP com o React pronto, o desenho é o GraficoAreas (react/src/Graficos.jsx) */
      if (typeof SIR_IS_BACKUP !== 'undefined' && SIR_IS_BACKUP && window.SirReact && SirReact.montarGrafico)
        SirReact.montarGrafico(holder, { tk, rows, width: w, uid: gi });
      else holder.innerHTML = rows.length ? _v2ChartSVG(tk, rows, w, gi) : '<div class="v2-chart-empty">Nenhuma área para mostrar</div>';
      const tot = rows.reduce((s, r) => s + r[tk], 0);
      card.querySelector('.v2-chart-sub').textContent = `${tot} no total · ${rows.length} área${rows.length === 1 ? '' : 's'}`;
    });
  });
}

/* Gráficos de um grupo (ficam logo abaixo dos cards das áreas do grupo) */
function _v2RegionChartsShell(rn) {
  const c = chartsCollapsed(rn), name = escapeHtml(rn);
  const legend = `<span class="v2-legend v2-chart-legend" aria-label="Cores por quantidade">
      <span><i class="v2-dot v2-dot-ok"></i>1–5</span><span><i class="v2-dot v2-dot-warn"></i>6–9</span><span><i class="v2-dot v2-dot-crit"></i>10+</span></span>`;
  const card = (tk, title) => `<div class="v2-chart" data-tk="${tk}" data-morph-keep><div class="v2-chart-head"><span class="v2-chart-title">${title} · ${name}</span>${legend}<span class="v2-chart-sub"></span></div><div class="v2-chart-body"></div></div>`;
  return `<div class="v2-charts v2-reg-charts" data-reg-charts="${name}"${c ? ' hidden' : ''}>
      ${card('ral', 'RAL por área')}
      ${card('rec', 'REC por área')}
    </div>`;
}
function _v2ChartsToggleLabel(collapsed) { return collapsed ? 'Mostrar gráfico' : 'Esconder gráfico'; }
function _v2RegionToggleBtn(rn) {
  const c = chartsCollapsed(rn), name = escapeHtml(rn);
  return `<button type="button" class="v2-charts-toggle v2-charts-icon${c ? '' : ' on'}" data-reg-toggle="${name}" aria-expanded="${!c}" aria-label="${_v2ChartsToggleLabel(c)} do grupo ${name}" title="${_v2ChartsToggleLabel(c)} do grupo ${name}"><span aria-hidden="true">📊</span></button>`;
}

/* Encolhe ou expande o gráfico de um grupo */
function toggleV2Charts(rn) {
  const c = !chartsCollapsed(rn);
  SirStore.update('chartGroups', g => ({ ...g, [rn]: c }));
  const sec = [...document.querySelectorAll('#main-grid .v2-region')].find(s => s.dataset.region === rn);
  if (!sec) return;
  const box = sec.querySelector('.v2-reg-charts'), btn = sec.querySelector('[data-reg-toggle]');
  if (box) box.hidden = c;
  if (btn) {
    const t = `${_v2ChartsToggleLabel(c)} do grupo ${rn}`;
    btn.classList.toggle('on', !c); btn.setAttribute('aria-expanded', String(!c));
    btn.setAttribute('aria-label', t); btn.title = t;
  }
  if (!c) renderV2Charts();
}
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-reg-toggle]'); if (b) toggleV2Charts(b.dataset.regToggle); });

/* Desenha os gráficos sempre que o painel (layout novo) é redesenhado */
if (typeof renderDashboardV2 === 'function') {
  const _rdv2 = renderDashboardV2;
  renderDashboardV2 = function (ralRes, ralR, recRes, recR, userSavedAreas) {
    const r = _rdv2.apply(this, arguments);
    try {
      _v2ChartData = _v2ChartAreas(ralR, recR);
      renderV2Charts();
    } catch (e) { console.warn('gráficos', e); }
    return r;
  };
}

/* Tocar num ponto → abre a lista daquela área */
function _openChartPoint(el) {
  const cf = el.dataset.chartCf, isRal = el.dataset.chartTk === 'ral';
  openModal(cf, isRal, (typeof _cfTitle === 'function') ? _cfTitle(isRal ? 'ral' : 'rec', cf) : cf);
}
document.addEventListener('click', e => { const el = e.target.closest && e.target.closest('[data-chart-cf]'); if (el) _openChartPoint(el); });
document.addEventListener('keydown', e => { if (e.key !== 'Enter') return; const el = e.target.closest && e.target.closest('[data-chart-cf]'); if (el) _openChartPoint(el); });

/* Redesenha ao mudar o tamanho da tela (girar o celular, janela dividida etc.) */
let _v2ChartRz = 0;
window.addEventListener('resize', () => { clearTimeout(_v2ChartRz); _v2ChartRz = setTimeout(renderV2Charts, 150); });
