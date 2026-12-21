/* ══════════════════════════════════════════════════════════════
   Dashboard Interativo — BFM · Fechamentos (v203)
   Análise executiva completa das 3 abas da planilha:
   1) Fechamentos (202+ OS com 31 campos, SLA, Mapa/LatLong, Criticidade)
   2) Gestores & Metas por Área (Capital, Interior, FTTH, Madrugada)
   3) Técnicos & Produtividade (73+ técnicos)
   CRUD completo em todas as coleções + sync Worker + filtros cruzados.
   Visível no submenu Gestão (Gestor para cima).
   ══════════════════════════════════════════════════════════════ */
(function (global) {
  'use strict';

  const HUB_ID = 'bfm-dash-hub';
  const LS_KEY = 'sir_bfm_dash_v1';
  const SEED_URL = 'data/bfm-seed.json';
  const MODULO = 'bfm';

  const AREAS_BFM = ['Capital', 'Interior', 'FTTH', 'Madrugada', 'Sem área'];

  const FECH_FIELDS = [
    { key: 'ID_DADOS', label: 'ID Dados', type: 'text', required: true },
    { key: 'OS_WF', label: 'OS WF', type: 'text' },
    { key: 'SERVICO', label: 'Serviço', type: 'text', list: true },
    { key: 'AREA', label: 'Segmento (AREA)', type: 'text', list: true },
    { key: 'AREA_USUARIO', label: 'Área Usuário', type: 'text', list: true },
    { key: 'TIPO_CAIXA', label: 'Tipo de Caixa', type: 'text', list: true },
    { key: 'EMPRESA', label: 'Empresa', type: 'text', list: true },
    { key: 'CLUSTER', label: 'Cluster', type: 'text', list: true },
    { key: 'GESTOR', label: 'Gestor', type: 'text', list: true },
    { key: 'NOME_TECNICO', label: 'Nome Técnico', type: 'text', list: true },
    { key: 'USR_TECNICO', label: 'USR Técnico', type: 'text', list: true },
    { key: 'TELEFONE', label: 'Telefone', type: 'text' },
    { key: 'UF', label: 'UF', type: 'text', list: true },
    { key: 'CIDADE', label: 'Cidade', type: 'text', list: true },
    { key: 'BAIRRO', label: 'Bairro', type: 'text', list: true },
    { key: 'ENDERECO', label: 'Endereço', type: 'text', full: true },
    { key: 'TAG', label: 'TAG', type: 'text' },
    { key: 'POP_ORIGEM', label: 'POP Origem', type: 'text', list: true },
    { key: 'NOME_PROJETO', label: 'Nome do Projeto', type: 'text', list: true, full: true },
    { key: 'DT_INICIO', label: 'Data Início', type: 'text', placeholder: 'dd/mm/aaaa HH:MM' },
    { key: 'DT_TERMINO', label: 'Data Término', type: 'text', placeholder: 'dd/mm/aaaa HH:MM' },
    { key: 'CAIXA_CRITICA', label: 'Caixa Crítica', type: 'text', list: true },
    { key: 'DESCRICAO_CRITICIDADE', label: 'Descrição Criticidade', type: 'text', list: true, full: true },
    { key: 'LATLONG', label: 'Lat / Long', type: 'text', placeholder: '-22.90,-43.20' },
    { key: 'OCORRENCIA', label: 'Ocorrência', type: 'text' },
    { key: 'USR_ALTERACAO', label: 'USR Alteração', type: 'text' },
    { key: 'EVENTO_GERADO', label: 'Evento Gerado', type: 'text' },
    { key: 'NUMERO_EVENTO', label: 'Número Evento', type: 'text' },
    { key: 'OBSERVACAO_EVENTO', label: 'Obs. Evento', type: 'text', full: true },
    { key: 'OBSERVACAO', label: 'Observação 1', type: 'textarea', full: true },
    { key: 'OBSERVACAO2', label: 'Observação 2', type: 'textarea', full: true }
  ];

  const S = {
    open: false,
    tab: 'fechamentos',
    fechamentos: [],
    gestores: [],
    tecnicos: [],
    syncState: 'ok',
    syncText: 'Pronto',
    filters: { q: '', areaBfm: '', gestor: '', servico: '', seg: '', tipoCaixa: '', cidade: '', critica: '', dia: '', projeto: '', descCrit: '' },
    sort: { key: 'DT_TERMINO', dir: 'desc' },
    page: 1,
    pageSize: 25,
    tecFilter: 'todos',
    tecQ: '',
    gestQ: '',
    modal: null /* { kind: 'fech'|'gest'|'tec', isNew: bool, id: string } */
  };

  function G() { return global.SirGestaoDash; }

  function parseBrDt(str) {
    const m = String(str || '').match(/^(\d{2})\/(\d{2})\/(\d{4})(?:\s+(\d{2}):(\d{2})(?::(\d{2}))?)?/);
    if (!m) return null;
    return new Date(Number(m[3]), Number(m[2]) - 1, Number(m[1]), Number(m[4] || 0), Number(m[5] || 0), Number(m[6] || 0)).getTime();
  }

  function duracaoMin(r) {
    const a = parseBrDt(r.DT_INICIO), b = parseBrDt(r.DT_TERMINO);
    if (a === null || b === null || b < a) return null;
    return Math.round((b - a) / 60000);
  }

  function fmtDur(min) {
    if (min === null || min === undefined) return '—';
    if (min < 60) return min + ' min';
    const h = Math.floor(min / 60), m = min % 60;
    return h + 'h ' + String(m).padStart(2, '0') + 'm';
  }

  function diaStr(r) {
    const s = String(r.DT_TERMINO || r.DT_INICIO || '').trim();
    return s.length >= 10 ? s.slice(0, 10) : '(Sem data)';
  }

  function gestorMap() {
    const map = new Map();
    S.gestores.forEach(g => map.set(String(g.gestor || '').trim(), g));
    return map;
  }

  function areaDoGestor(nomeGestor, gMap) {
    const g = (gMap || gestorMap()).get(String(nomeGestor || '').trim());
    return g ? (g.area || 'Sem área') : 'Sem área';
  }

  function filteredFechamentos() {
    const f = S.filters;
    const q = f.q.trim().toLowerCase();
    const gMap = gestorMap();
    const list = S.fechamentos.filter(r => {
      if (f.areaBfm && areaDoGestor(r.GESTOR, gMap) !== f.areaBfm) return false;
      if (f.gestor && (r.GESTOR || '(Vazio)') !== f.gestor) return false;
      if (f.servico && (r.SERVICO || '(Vazio)') !== f.servico) return false;
      if (f.seg && (r.AREA || '(Vazio)') !== f.seg) return false;
      if (f.tipoCaixa && (r.TIPO_CAIXA || '(Vazio)') !== f.tipoCaixa) return false;
      if (f.cidade && (r.CIDADE || '(Vazio)') !== f.cidade) return false;
      if (f.critica && (r.CAIXA_CRITICA || 'NÃO') !== f.critica) return false;
      if (f.dia && diaStr(r) !== f.dia) return false;
      if (f.projeto && (r.NOME_PROJETO || '(Vazio)') !== f.projeto) return false;
      if (f.descCrit && (r.DESCRICAO_CRITICIDADE || '(Vazio)') !== f.descCrit) return false;
      if (q) {
        const hay = [
          r.ID_DADOS, r.OS_WF, r.TAG, r.POP_ORIGEM, r.CIDADE, r.BAIRRO, r.ENDERECO,
          r.NOME_TECNICO, r.GESTOR, r.SERVICO, r.TIPO_CAIXA, r.NOME_PROJETO,
          r.DESCRICAO_CRITICIDADE, r.OBSERVACAO, r.OBSERVACAO2
        ].join(' ').toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const { key, dir } = S.sort;
    const mul = dir === 'desc' ? -1 : 1;
    list.sort((a, b) => {
      if (key === 'ID_DADOS') return (Number(a.ID_DADOS) - Number(b.ID_DADOS)) * mul;
      if (key === 'DT_TERMINO' || key === 'DT_INICIO') {
        return ((parseBrDt(a[key]) || 0) - (parseBrDt(b[key]) || 0)) * mul;
      }
      if (key === '_dur') return ((duracaoMin(a) ?? -1) - (duracaoMin(b) ?? -1)) * mul;
      return String(a[key] || '').localeCompare(String(b[key] || ''), 'pt-BR') * mul;
    });
    return list;
  }

  function setSync(state, text) {
    S.syncState = state;
    S.syncText = text;
    const pill = document.getElementById('bfm-sync-pill');
    if (pill) {
      pill.className = 'gd-sync-pill' + (state === 'saving' ? ' is-saving' : state === 'offline' ? ' is-offline' : '');
      pill.innerHTML = `<span class="gd-sync-dot"></span><span>${G().esc(text)}</span>`;
    }
  }

  function persist() {
    G().syncSave({
      lsKey: LS_KEY,
      modulo: MODULO,
      data: { fechamentos: S.fechamentos, gestores: S.gestores, tecnicos: S.tecnicos },
      onState: setSync
    });
  }

  function toggleFilter(key, val) {
    S.filters[key] = (S.filters[key] === val) ? '' : val;
    S.page = 1;
    renderBody();
  }

  function clearFilters() {
    Object.keys(S.filters).forEach(k => { S.filters[k] = ''; });
    S.page = 1;
    renderBody();
  }

  function renderDailyChartSvg(rows) {
    const byDay = new Map();
    rows.forEach(r => {
      const d = diaStr(r);
      const prev = byDay.get(d) || { day: d, total: 0, crit: 0 };
      prev.total++;
      if (r.CAIXA_CRITICA === 'SIM') prev.crit++;
      byDay.set(d, prev);
    });
    const days = Array.from(byDay.values()).sort((a, b) => (parseBrDt(a.day) || 0) - (parseBrDt(b.day) || 0));
    if (!days.length) {
      return `<section class="gd-card"><div class="gd-card-head"><h3 class="gd-card-title">Evolução Diária</h3></div><div class="gd-muted" style="font-size:0.78rem;padding:18px 4px">Sem datas nos filtros atuais.</div></section>`;
    }
    const W = 520, H = 205, padL = 28, padR = 14, padT = 18, padB = 34;
    const maxV = Math.max(1, ...days.map(d => d.total));
    const slotW = (W - padL - padR) / days.length;
    const barW = Math.min(34, Math.max(14, slotW * 0.62));
    const plotH = H - padT - padB;

    const bars = days.map((d, i) => {
      const x = padL + i * slotW + (slotW - barW) / 2;
      const h = (d.total / maxV) * plotH;
      const y = padT + plotH - h;
      const hCrit = (d.crit / maxV) * plotH;
      const sel = S.filters.dia === d.day;
      const lbl = d.day.slice(0, 5);
      return `<g class="gd-svg-pt" data-filter-key="dia" data-filter-val="${G().esc(d.day)}">
        <title>${G().esc(d.day)}: ${d.total} fechamentos (${d.crit} críticas)</title>
        <rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${barW.toFixed(1)}" height="${Math.max(2, h).toFixed(1)}" rx="5"
          fill="${sel ? '#38bdf8' : '#14b8a6'}" fill-opacity="${sel ? '1' : '0.82'}" stroke="${sel ? '#fff' : 'none'}" stroke-width="1.5" />
        ${d.crit ? `<rect x="${x.toFixed(1)}" y="${(padT + plotH - hCrit).toFixed(1)}" width="${barW.toFixed(1)}" height="${Math.max(2, hCrit).toFixed(1)}" rx="3" fill="#ef4444" fill-opacity="0.9" />` : ''}
        <text x="${(x + barW / 2).toFixed(1)}" y="${Math.max(11, y - 4).toFixed(1)}" text-anchor="middle" fill="currentColor" font-size="10" font-weight="700">${d.total}</text>
        <text x="${(x + barW / 2).toFixed(1)}" y="${H - 12}" text-anchor="middle" fill="currentColor" opacity="0.72" font-size="9.5">${G().esc(lbl)}</text>
      </g>`;
    }).join('');

    return `<section class="gd-card">
      <div class="gd-card-head">
        <h3 class="gd-card-title">Evolução Diária de Fechamentos</h3>
        <span class="gd-card-hint">Clique no dia para filtrar · vermelho = caixa crítica</span>
      </div>
      <div class="gd-svg-wrap">
        <svg class="gd-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Volume diário de fechamentos">
          <line x1="${padL}" y1="${padT + plotH}" x2="${W - padR}" y2="${padT + plotH}" stroke="rgba(148,163,184,0.3)" />
          ${bars}
        </svg>
      </div>
    </section>`;
  }

  function renderFechamentosView(body) {
    const esc = G().esc;
    const f = S.filters;
    const all = S.fechamentos;
    const rows = filteredFechamentos();
    const gMap = gestorMap();

    const metaTotal = S.gestores.reduce((s, g) => s + (Number(g.meta) || 0), 0);
    const comAreaCount = all.filter(r => {
      const a = areaDoGestor(r.GESTOR, gMap);
      return a && a !== 'Sem área';
    }).length;
    const pctMetaComArea = metaTotal ? ((comAreaCount / metaTotal) * 100).toFixed(1) : '0.0';
    const pctMetaGeral = metaTotal ? ((all.length / metaTotal) * 100).toFixed(1) : '0.0';

    const critCount = rows.filter(r => r.CAIXA_CRITICA === 'SIM').length;
    const durs = rows.map(duracaoMin).filter(x => x !== null);
    const avgDur = durs.length ? Math.round(durs.reduce((s, x) => s + x, 0) / durs.length) : null;
    const activeTecs = new Set(rows.map(r => r.NOME_TECNICO).filter(Boolean)).size;

    const opts = key => G().uniqueVals(all, key);
    const gestOpts = Array.from(new Set([...S.gestores.map(g => g.gestor), ...opts('GESTOR')])).filter(Boolean).sort((a, b) => a.localeCompare(b, 'pt-BR'));
    const diasOpts = Array.from(new Set(all.map(diaStr))).sort((a, b) => (parseBrDt(a) || 0) - (parseBrDt(b) || 0));

    const chips = [];
    [['q', 'Busca'], ['areaBfm', 'Área BFM'], ['gestor', 'Gestor'], ['servico', 'Serviço'],
      ['seg', 'Segmento'], ['tipoCaixa', 'Tipo Caixa'], ['cidade', 'Cidade'], ['critica', 'Caixa Crítica'],
      ['dia', 'Data'], ['projeto', 'Projeto'], ['descCrit', 'Criticidade']
    ].forEach(([k, lbl]) => {
      if (f[k]) chips.push(`<button type="button" class="gd-chip" data-clear-filter="${k}">${lbl}: <strong>${esc(f[k])}</strong> ✕</button>`);
    });

    const totalPages = Math.max(1, Math.ceil(rows.length / S.pageSize));
    if (S.page > totalPages) S.page = totalPages;
    const start = (S.page - 1) * S.pageSize;
    const slice = rows.slice(start, start + S.pageSize);
    const sortArrow = k => S.sort.key === k ? (S.sort.dir === 'asc' ? ' ↑' : ' ↓') : '';
    const th = (k, lbl) => `<th data-sort-key="${k}" class="${S.sort.key === k ? 'is-sorted' : ''}">${esc(lbl)}${sortArrow(k)}</th>`;

    const trs = slice.length ? slice.map((r) => {
      const crit = r.CAIXA_CRITICA === 'SIM';
      const dur = duracaoMin(r);
      const areaG = areaDoGestor(r.GESTOR, gMap);
      const coords = String(r.LATLONG || '').trim();
      const mapUrl = coords ? `https://maps.google.com/?q=${encodeURIComponent(coords)}` : '';
      return `<tr data-edit-fech="${esc(r.ID_DADOS)}" title="Duplo clique ou editar para alterar qualquer campo">
        <td class="gd-mono">
          <strong>${esc(r.ID_DADOS)}</strong>
          ${r.OS_WF ? `<div class="gd-muted">WF ${esc(r.OS_WF)}</div>` : ''}
        </td>
        <td>
          <span class="gd-pill gd-pill--info">${esc(r.SERVICO)}</span>
          <div class="gd-muted" style="margin-top:3px">${esc(r.AREA)} · ${esc(r.TIPO_CAIXA || '-')}</div>
        </td>
        <td>
          <div style="font-weight:700">${esc(r.GESTOR || '—')}</div>
          <div class="gd-muted">${esc(areaG)}</div>
        </td>
        <td>
          <div>${esc(r.NOME_TECNICO || '—')}</div>
          <div class="gd-muted">${esc(r.USR_TECNICO)}${r.TELEFONE ? ' · ' + esc(r.TELEFONE) : ''}</div>
        </td>
        <td>
          <div class="gd-ellipsis" title="${esc(r.ENDERECO)}">${esc(r.CIDADE)} · ${esc(r.BAIRRO)}</div>
          <div class="gd-muted gd-ellipsis" title="${esc(r.ENDERECO)}">${esc(r.ENDERECO)}</div>
        </td>
        <td class="gd-mono">
          ${esc(r.TAG || '—')}
          ${r.POP_ORIGEM ? `<div class="gd-muted">POP ${esc(r.POP_ORIGEM)}</div>` : ''}
        </td>
        <td>
          <div class="gd-ellipsis" title="${esc(r.NOME_PROJETO)}">${esc(r.NOME_PROJETO || '—')}</div>
          ${(r.OBSERVACAO || r.OBSERVACAO2) ? `<div class="gd-muted gd-ellipsis" title="${esc(r.OBSERVACAO + ' ' + r.OBSERVACAO2)}">${esc(r.OBSERVACAO || r.OBSERVACAO2)}</div>` : ''}
        </td>
        <td>
          ${crit ? `<span class="gd-pill gd-pill--bad">CRÍTICA</span>` : `<span class="gd-pill gd-pill--ok">NORMAL</span>`}
          ${r.DESCRICAO_CRITICIDADE ? `<div class="gd-muted gd-ellipsis" title="${esc(r.DESCRICAO_CRITICIDADE)}">${esc(r.DESCRICAO_CRITICIDADE)}</div>` : ''}
        </td>
        <td class="gd-mono">
          <div>${esc(r.DT_TERMINO || r.DT_INICIO)}</div>
          <div class="gd-muted">${fmtDur(dur)}${mapUrl ? ` · <a href="${mapUrl}" target="_blank" rel="noopener" style="color:var(--gd-accent)">Mapa</a>` : ''}</div>
        </td>
        <td>
          <div class="gd-row-actions">
            <button type="button" class="gd-icon-btn" data-fech-edit="${esc(r.ID_DADOS)}" title="Editar"><i data-lucide="pencil"></i></button>
            <button type="button" class="gd-icon-btn" data-fech-dup="${esc(r.ID_DADOS)}" title="Duplicar"><i data-lucide="copy"></i></button>
            <button type="button" class="gd-icon-btn gd-icon-btn--del" data-fech-del="${esc(r.ID_DADOS)}" title="Excluir"><i data-lucide="trash-2"></i></button>
          </div>
        </td>
      </tr>`;
    }).join('') : `<tr><td colspan="10" style="text-align:center;padding:28px" class="gd-muted">Nenhum fechamento encontrado com os filtros aplicados.</td></tr>`;

    body.innerHTML = `
      <section class="gd-filter-panel">
        <div class="gd-filter-grid">
          <div class="gd-field-mini gd-field-search">
            <label for="bfm-q">Pesquisa livre</label>
            <input id="bfm-q" class="gd-input" type="search" placeholder="ID, OS WF, TAG, técnico, endereço, projeto, obs…" value="${esc(f.q)}">
          </div>
          <div class="gd-field-mini">
            <label for="bfm-flt-area">Área BFM</label>
            <select id="bfm-flt-area" class="gd-select" data-filter-sel="areaBfm">
              <option value="">Todas</option>
              ${AREAS_BFM.map(a => `<option value="${esc(a)}"${f.areaBfm === a ? ' selected' : ''}>${esc(a)}</option>`).join('')}
            </select>
          </div>
          ${[
            ['gestor', 'Gestor', gestOpts],
            ['servico', 'Serviço', opts('SERVICO')],
            ['seg', 'Segmento', opts('AREA')],
            ['tipoCaixa', 'Tipo Caixa', opts('TIPO_CAIXA')],
            ['cidade', 'Cidade', opts('CIDADE')],
            ['dia', 'Data Término', diasOpts],
            ['projeto', 'Projeto', opts('NOME_PROJETO')]
          ].map(([k, lbl, items]) => `<div class="gd-field-mini">
            <label for="bfm-flt-${k}">${lbl}</label>
            <select id="bfm-flt-${k}" class="gd-select" data-filter-sel="${k}">
              <option value="">Todos</option>
              ${items.map(v => `<option value="${esc(v)}"${f[k] === v ? ' selected' : ''}>${esc(v)}</option>`).join('')}
            </select>
          </div>`).join('')}
          <div class="gd-field-mini">
            <label for="bfm-flt-critica">Caixa Crítica</label>
            <select id="bfm-flt-critica" class="gd-select" data-filter-sel="critica">
              <option value="">Todas</option>
              <option value="SIM"${f.critica === 'SIM' ? ' selected' : ''}>SIM (Críticas)</option>
              <option value="NÃO"${f.critica === 'NÃO' ? ' selected' : ''}>NÃO (Normais)</option>
            </select>
          </div>
        </div>
        ${chips.length ? `<div class="gd-active-chips">${chips.join('')}<button type="button" class="gd-chip gd-chip-clear" data-bfm-act="clear-filters">Limpar tudo</button></div>` : ''}
      </section>

      <section class="gd-kpis">
        <button type="button" class="gd-kpi" style="--kpi-color:#14b8a6" data-bfm-act="clear-filters">
          <div class="gd-kpi-lbl">Fechamentos</div>
          <div class="gd-kpi-val">${rows.length} <span style="font-size:0.85rem;opacity:.6">/ ${all.length}</span></div>
          <div class="gd-kpi-sub">${pctMetaGeral}% da meta geral (${metaTotal})</div>
        </button>
        <button type="button" class="gd-kpi" style="--kpi-color:#38bdf8" data-bfm-act="tab-gestores">
          <div class="gd-kpi-lbl">Realizamos (c/ Área)</div>
          <div class="gd-kpi-val">${comAreaCount} <span style="font-size:0.85rem;opacity:.6">(${pctMetaComArea}%)</span></div>
          <div class="gd-kpi-sub">Meta BFM: ${metaTotal} · ver Gestores</div>
        </button>
        <button type="button" class="gd-kpi${f.critica === 'SIM' ? ' is-filtered' : ''}" style="--kpi-color:#ef4444" data-filter-key="critica" data-filter-val="SIM">
          <div class="gd-kpi-lbl">Caixas Críticas</div>
          <div class="gd-kpi-val">${critCount}</div>
          <div class="gd-kpi-sub">${((critCount / (rows.length || 1)) * 100).toFixed(1)}% do recorte</div>
        </button>
        <div class="gd-kpi" style="--kpi-color:#f59e0b;cursor:default">
          <div class="gd-kpi-lbl">Duração Média</div>
          <div class="gd-kpi-val">${fmtDur(avgDur)}</div>
          <div class="gd-kpi-sub">Entre início e término (${durs.length} reg.)</div>
        </div>
        <button type="button" class="gd-kpi" style="--kpi-color:#818cf8" data-bfm-act="tab-tecnicos">
          <div class="gd-kpi-lbl">Técnicos no Recorte</div>
          <div class="gd-kpi-val">${activeTecs} <span style="font-size:0.85rem;opacity:.6">/ ${S.tecnicos.length}</span></div>
          <div class="gd-kpi-sub">Ver produtividade por técnico</div>
        </button>
      </section>

      <section class="gd-charts-grid">
        ${renderDailyChartSvg(rows)}
        ${G().renderBarCard({
          title: 'Por Área BFM (Gestor)', hint: 'Capital / Interior / Madrugada / FTTH',
          items: G().countBy(rows, r => areaDoGestor(r.GESTOR, gMap)), filterKey: 'areaBfm',
          activeVal: f.areaBfm, totalRef: rows.length,
          colorFn: k => k === 'Interior' ? '#14b8a6' : k === 'Capital' ? '#38bdf8' : k === 'Madrugada' ? '#818cf8' : k === 'FTTH' ? '#10b981' : '#64748b'
        })}
        ${G().renderBarCard({
          title: 'Por Serviço', hint: 'Clique para filtrar',
          items: G().countBy(rows, r => r.SERVICO), filterKey: 'servico',
          activeVal: f.servico, totalRef: rows.length, colorFn: () => '#38bdf8'
        })}
        ${G().renderBarCard({
          title: 'Segmento & Tipo de Caixa', hint: 'Rede + Tipo de Caixa',
          items: G().countBy(rows, r => r.TIPO_CAIXA || '(Vazio)'), filterKey: 'tipoCaixa',
          activeVal: f.tipoCaixa, totalRef: rows.length, colorFn: () => '#f59e0b'
        })}
        ${G().renderBarCard({
          title: 'Ranking de Gestores (Recorte)', hint: 'Top 8 no filtro atual',
          items: G().countBy(rows, r => r.GESTOR || '(Sem gestor)'), filterKey: 'gestor',
          activeVal: f.gestor, totalRef: rows.length, maxItems: 8, colorFn: () => '#10b981'
        })}
        ${G().renderBarCard({
          title: 'Criticidades Reportadas', hint: 'Motivos em Caixas Críticas',
          items: G().countBy(rows.filter(r => r.DESCRICAO_CRITICIDADE), r => r.DESCRICAO_CRITICIDADE),
          filterKey: 'descCrit', activeVal: f.descCrit, totalRef: Math.max(1, rows.filter(r => r.DESCRICAO_CRITICIDADE).length),
          maxItems: 8, colorFn: () => '#ef4444'
        })}
      </section>

      <section class="gd-table-card">
        <div class="gd-table-toolbar">
          <div class="gd-table-info">Exibindo <strong>${rows.length}</strong> fechamentos (pág. ${S.page}/${totalPages}) · Duplo clique para editar todos os 31 campos</div>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <button type="button" class="gd-btn gd-btn--primary" data-bfm-act="new-fech"><i data-lucide="plus"></i>Novo Fechamento</button>
            <button type="button" class="gd-btn" data-bfm-act="csv-fech"><i data-lucide="download"></i>Exportar CSV</button>
          </div>
        </div>
        <div class="gd-table-scroll">
          <table class="gd-table">
            <thead><tr>
              ${th('ID_DADOS', 'ID / OS WF')}
              ${th('SERVICO', 'Serviço / Caixa')}
              ${th('GESTOR', 'Gestor / Área')}
              ${th('NOME_TECNICO', 'Técnico')}
              ${th('CIDADE', 'Localização')}
              ${th('TAG', 'TAG / POP')}
              ${th('NOME_PROJETO', 'Projeto / Obs')}
              ${th('CAIXA_CRITICA', 'Criticidade')}
              ${th('DT_TERMINO', 'Término / SLA')}
              <th>Ações</th>
            </tr></thead>
            <tbody>${trs}</tbody>
          </table>
        </div>
        <div class="gd-pager">
          <span>Mostrando ${rows.length ? start + 1 : 0}–${Math.min(start + S.pageSize, rows.length)} de ${rows.length}</span>
          <div class="gd-pager-btns">
            <button type="button" class="gd-btn" data-bfm-page="${S.page - 1}" ${S.page <= 1 ? 'disabled' : ''}>Anterior</button>
            <button type="button" class="gd-btn" data-bfm-page="${S.page + 1}" ${S.page >= totalPages ? 'disabled' : ''}>Próxima</button>
          </div>
        </div>
      </section>
    `;
  }

  function renderGestoresView(body) {
    const esc = G().esc;
    const countByGest = new Map();
    const critByGest = new Map();
    S.fechamentos.forEach(r => {
      const k = String(r.GESTOR || '').trim();
      countByGest.set(k, (countByGest.get(k) || 0) + 1);
      if (r.CAIXA_CRITICA === 'SIM') critByGest.set(k, (critByGest.get(k) || 0) + 1);
    });

    const q = S.gestQ.trim().toLowerCase();
    const gests = S.gestores.filter(g => !q || g.gestor.toLowerCase().includes(q) || (g.area || '').toLowerCase().includes(q));

    const areaCards = AREAS_BFM.map(area => {
      const gs = S.gestores.filter(g => (g.area || 'Sem área') === area);
      const qtd = gs.reduce((s, g) => s + (countByGest.get(g.gestor) || 0), 0);
      const meta = gs.reduce((s, g) => s + (Number(g.meta) || 0), 0);
      const pct = meta ? ((qtd / meta) * 100).toFixed(1) + '% da meta' : 'Sem meta definida';
      return `<div class="gd-kpi" style="--kpi-color:${area === 'Sem área' ? '#94a3b8' : '#14b8a6'};cursor:default">
        <div class="gd-kpi-lbl">${esc(area)} (${gs.length} gestores)</div>
        <div class="gd-kpi-val">${qtd} <span style="font-size:0.85rem;opacity:.6">/ ${meta}</span></div>
        <div class="gd-kpi-sub">${pct}</div>
      </div>`;
    }).join('');

    const trs = gests.map(g => {
      const qtd = countByGest.get(g.gestor) || 0;
      const crit = critByGest.get(g.gestor) || 0;
      const meta = Number(g.meta) || 0;
      const pct = meta ? Math.round((qtd / meta) * 100) : 0;
      return `<tr data-dbl-gest="${esc(g.id)}" title="Duplo clique para editar">
        <td style="font-weight:700">${esc(g.gestor)}</td>
        <td><span class="gd-pill gd-pill--${g.area === 'Sem área' ? 'muted' : 'info'}">${esc(g.area || 'Sem área')}</span></td>
        <td class="gd-num">${qtd}</td>
        <td class="gd-num">${meta}</td>
        <td style="min-width:140px">
          <div style="display:flex;align-items:center;gap:8px">
            <div class="gd-bar-track" style="flex:1"><div class="gd-bar-fill" style="width:${Math.min(100, pct)}%"></div></div>
            <span class="gd-mono">${meta ? pct + '%' : '—'}</span>
          </div>
        </td>
        <td>${crit ? `<span class="gd-pill gd-pill--bad">${crit}</span>` : '<span class="gd-muted">0</span>'}</td>
        <td>
          <div class="gd-row-actions">
            <button type="button" class="gd-icon-btn" data-gest-filter="${esc(g.gestor)}" title="Ver fechamentos deste gestor"><i data-lucide="filter"></i></button>
            <button type="button" class="gd-icon-btn" data-gest-edit="${esc(g.id)}" title="Editar"><i data-lucide="pencil"></i></button>
            <button type="button" class="gd-icon-btn gd-icon-btn--del" data-gest-del="${esc(g.id)}" title="Excluir"><i data-lucide="trash-2"></i></button>
          </div>
        </td>
      </tr>`;
    }).join('');

    body.innerHTML = `
      <section class="gd-kpis">${areaCards}</section>
      <section class="gd-table-card">
        <div class="gd-table-toolbar">
          <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;flex:1">
            <input id="bfm-gest-q" class="gd-input" style="max-width:280px" type="search" placeholder="Filtrar gestor ou área…" value="${esc(S.gestQ)}">
            <span class="gd-table-info"><strong>${gests.length}</strong> gestores · Totais calculados ao vivo a partir dos Fechamentos</span>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <button type="button" class="gd-btn gd-btn--primary" data-bfm-act="new-gest"><i data-lucide="plus"></i>Novo Gestor</button>
            <button type="button" class="gd-btn" data-bfm-act="csv-gest"><i data-lucide="download"></i>Exportar CSV</button>
          </div>
        </div>
        <div class="gd-table-scroll">
          <table class="gd-table">
            <thead><tr>
              <th>Gestor</th><th>Área BFM</th><th>Qtd Realizada</th><th>Meta</th><th>% Atingimento</th><th>Críticas</th><th>Ações</th>
            </tr></thead>
            <tbody>${trs}</tbody>
          </table>
        </div>
      </section>
    `;
  }

  function renderTecnicosView(body) {
    const esc = G().esc;
    const stats = new Map();
    S.fechamentos.forEach(r => {
      const nome = String(r.NOME_TECNICO || '').trim();
      if (!nome) return;
      const cur = stats.get(nome) || { qtd: 0, crit: 0, servs: new Set(), gestores: new Set() };
      cur.qtd++;
      if (r.CAIXA_CRITICA === 'SIM') cur.crit++;
      if (r.SERVICO) cur.servs.add(r.SERVICO);
      if (r.GESTOR) cur.gestores.add(r.GESTOR);
      stats.set(nome, cur);
    });

    const regNames = new Set(S.tecnicos.map(t => t.nome));
    const merged = S.tecnicos.map(t => ({
      id: t.id, nome: t.nome, cadastrado: true,
      ...(stats.get(t.nome) || { qtd: 0, crit: 0, servs: new Set(), gestores: new Set() })
    }));
    stats.forEach((st, nome) => {
      if (!regNames.has(nome)) merged.push({ id: '', nome, cadastrado: false, ...st });
    });

    const comProd = merged.filter(x => x.qtd > 0).length;
    const semProd = merged.filter(x => x.qtd === 0).length;
    const q = S.tecQ.trim().toLowerCase();
    const list = merged.filter(t => {
      if (S.tecFilter === 'com' && t.qtd === 0) return false;
      if (S.tecFilter === 'sem' && t.qtd > 0) return false;
      if (q && !t.nome.toLowerCase().includes(q)) return false;
      return true;
    }).sort((a, b) => b.qtd - a.qtd || a.nome.localeCompare(b.nome, 'pt-BR'));

    const trs = list.map(t => `<tr>
      <td style="font-weight:700">${esc(t.nome)} ${!t.cadastrado ? '<span class="gd-pill gd-pill--warn">Fora da lista base</span>' : ''}</td>
      <td class="gd-num">${t.qtd}</td>
      <td>${t.crit ? `<span class="gd-pill gd-pill--bad">${t.crit}</span>` : '<span class="gd-muted">0</span>'}</td>
      <td class="gd-muted">${esc(Array.from(t.servs).join(', ') || '—')}</td>
      <td class="gd-muted gd-ellipsis">${esc(Array.from(t.gestores).join(', ') || '—')}</td>
      <td>
        <div class="gd-row-actions">
          ${t.id ? `<button type="button" class="gd-icon-btn" data-tec-edit="${esc(t.id)}" title="Editar"><i data-lucide="pencil"></i></button>
          <button type="button" class="gd-icon-btn gd-icon-btn--del" data-tec-del="${esc(t.id)}" title="Excluir"><i data-lucide="trash-2"></i></button>`
          : `<button type="button" class="gd-btn" data-tec-add="${esc(t.nome)}">+ Cadastrar</button>`}
        </div>
      </td>
    </tr>`).join('');

    body.innerHTML = `
      <section class="gd-kpis">
        <button type="button" class="gd-kpi${S.tecFilter === 'todos' ? ' is-filtered' : ''}" style="--kpi-color:#38bdf8" data-tec-flt="todos">
          <div class="gd-kpi-lbl">Total Técnicos</div><div class="gd-kpi-val">${merged.length}</div>
          <div class="gd-kpi-sub">${S.tecnicos.length} na aba Técnico</div>
        </button>
        <button type="button" class="gd-kpi${S.tecFilter === 'com' ? ' is-filtered' : ''}" style="--kpi-color:#10b981" data-tec-flt="com">
          <div class="gd-kpi-lbl">Com Produção</div><div class="gd-kpi-val">${comProd}</div>
          <div class="gd-kpi-sub">Ao menos 1 fechamento</div>
        </button>
        <button type="button" class="gd-kpi${S.tecFilter === 'sem' ? ' is-filtered' : ''}" style="--kpi-color:#f59e0b" data-tec-flt="sem">
          <div class="gd-kpi-lbl">Sem Produção (0)</div><div class="gd-kpi-val">${semProd}</div>
          <div class="gd-kpi-sub">Oportunidade de balanceamento</div>
        </button>
      </section>
      <section class="gd-table-card">
        <div class="gd-table-toolbar">
          <input id="bfm-tec-q" class="gd-input" style="max-width:300px" type="search" placeholder="Buscar técnico por nome…" value="${esc(S.tecQ)}">
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <button type="button" class="gd-btn gd-btn--primary" data-bfm-act="new-tec"><i data-lucide="plus"></i>Novo Técnico</button>
            <button type="button" class="gd-btn" data-bfm-act="csv-tec"><i data-lucide="download"></i>Exportar CSV</button>
          </div>
        </div>
        <div class="gd-table-scroll">
          <table class="gd-table">
            <thead><tr><th>Técnico</th><th>Qtd Fechamentos</th><th>Críticas</th><th>Serviços</th><th>Gestores</th><th>Ações</th></tr></thead>
            <tbody>${trs}</tbody>
          </table>
        </div>
      </section>
    `;
  }

  function renderModal() {
    if (!S.modal) return '';
    const esc = G().esc;
    const m = S.modal;
    let title = '', fieldsHtml = '', canDelete = !m.isNew;

    if (m.kind === 'fech') {
      const row = m.isNew ? { ID_DADOS: String(Date.now()).slice(-6), UF: 'RJ', EMPRESA: 'CLARO', CLUSTER: 'RRE', CAIXA_CRITICA: 'NÃO' }
        : (S.fechamentos.find(x => String(x.ID_DADOS) === String(m.id)) || {});
      title = m.isNew ? 'Novo Fechamento — BFM' : 'Editar Fechamento #' + esc(row.ID_DADOS);
      fieldsHtml = FECH_FIELDS.map(f => {
        const val = row[f.key] ?? '';
        const listId = f.list ? `bfm-dl-${f.key}` : '';
        let dlVals = f.list ? G().uniqueVals(S.fechamentos, f.key) : [];
        if (f.key === 'GESTOR') dlVals = Array.from(new Set([...dlVals, ...S.gestores.map(g => g.gestor)])).sort();
        if (f.key === 'NOME_TECNICO') dlVals = Array.from(new Set([...dlVals, ...S.tecnicos.map(t => t.nome)])).sort();
        const dl = f.list ? `<datalist id="${listId}">${dlVals.map(v => `<option value="${esc(v)}">`).join('')}</datalist>` : '';
        const input = f.type === 'textarea'
          ? `<textarea class="gd-textarea" id="bfm-f-${f.key}" name="${f.key}">${esc(val)}</textarea>`
          : `<input class="gd-input" id="bfm-f-${f.key}" name="${f.key}" type="text" ${f.required ? 'required' : ''} ${listId ? `list="${listId}"` : ''} ${f.placeholder ? `placeholder="${esc(f.placeholder)}"` : ''} value="${esc(val)}">`;
        return `<div class="gd-modal-field${f.full ? ' is-full' : ''}">
          <label for="bfm-f-${f.key}">${esc(f.label)}${f.required ? ' *' : ''}</label>${input}${dl}
        </div>`;
      }).join('');
    } else if (m.kind === 'gest') {
      const row = m.isNew ? { gestor: '', area: 'Capital', meta: 0 } : (S.gestores.find(g => g.id === m.id) || {});
      title = m.isNew ? 'Novo Gestor — BFM' : 'Editar Gestor';
      fieldsHtml = `
        <div class="gd-modal-field is-full"><label for="bfm-g-nome">Nome do Gestor *</label>
          <input id="bfm-g-nome" name="gestor" class="gd-input" required value="${esc(row.gestor)}"></div>
        <div class="gd-modal-field"><label for="bfm-g-area">Área BFM</label>
          <select id="bfm-g-area" name="area" class="gd-select">
            ${AREAS_BFM.map(a => `<option value="${esc(a)}"${(row.area || 'Sem área') === a ? ' selected' : ''}>${esc(a)}</option>`).join('')}
          </select></div>
        <div class="gd-modal-field"><label for="bfm-g-meta">Meta</label>
          <input id="bfm-g-meta" name="meta" type="number" min="0" step="1" class="gd-input" value="${esc(row.meta ?? 0)}"></div>
      `;
    } else if (m.kind === 'tec') {
      const row = m.isNew ? { nome: '' } : (S.tecnicos.find(t => t.id === m.id) || {});
      title = m.isNew ? 'Novo Técnico — BFM' : 'Editar Técnico';
      fieldsHtml = `<div class="gd-modal-field is-full"><label for="bfm-t-nome">Nome Completo do Técnico *</label>
        <input id="bfm-t-nome" name="nome" class="gd-input" required value="${esc(row.nome)}"></div>`;
    }

    return `<div class="gd-modal-overlay" id="bfm-modal-overlay">
      <form class="gd-modal" id="bfm-crud-form">
        <div class="gd-modal-head">
          <h3>${title}</h3>
          <button type="button" class="gd-icon-btn" data-bfm-act="close-modal" aria-label="Fechar">✕</button>
        </div>
        <div class="gd-modal-body">${fieldsHtml}</div>
        <div class="gd-modal-foot">
          <div>${canDelete ? `<button type="button" class="gd-btn gd-btn--danger" data-bfm-act="delete-modal">Excluir</button>` : ''}</div>
          <div class="gd-modal-foot-right">
            <button type="button" class="gd-btn" data-bfm-act="close-modal">Cancelar</button>
            <button type="submit" class="gd-btn gd-btn--primary">${m.isNew ? 'Inserir' : 'Salvar Alterações'}</button>
          </div>
        </div>
      </form>
    </div>`;
  }

  function renderTabs() {
    const tabsEl = document.getElementById('bfm-tabs');
    if (!tabsEl) return;
    tabsEl.innerHTML = [
      ['fechamentos', 'Visão & Fechamentos', S.fechamentos.length],
      ['gestores', 'Gestores & Metas', S.gestores.length],
      ['tecnicos', 'Técnicos', S.tecnicos.length]
    ].map(([id, lbl, cnt]) => `<button type="button" class="gd-tab${S.tab === id ? ' is-active' : ''}" data-bfm-tab="${id}">
      <span>${lbl}</span><span class="gd-tab-count">${cnt}</span>
    </button>`).join('');
  }

  /* v299 (parte 11 da migração React): abas e corpo desenhados pelo React; as regras continuam aqui */
  function _bfmReact() { return typeof SIR_RECURSOS !== 'undefined' && SIR_RECURSOS && !!global.SirReact && typeof global.SirReact.montarBfm === 'function'; }
  let _bfmX = null, _bfmRev = 0, _bfmPedido = false;
  function _bfmDados() {
    return _bfmX || (_bfmX = { S, G: G(), filtered: filteredFechamentos, gestorMap, areaDoGestor, duracaoMin, fmtDur, diaStr, parseBrDt, AREAS_BFM, FECH_FIELDS });
  }
  function renderBody() {
    const body = document.getElementById('bfm-dash-main');
    if (_bfmReact()) {
      global.SirReact.montarBfm({ abas: document.getElementById('bfm-tabs'), corpo: body }, { x: _bfmDados(), rev: ++_bfmRev });
      return;
    }
    if (!_bfmPedido && typeof SIR_RECURSOS !== 'undefined' && SIR_RECURSOS && global.SirLazy) {   /* baixa o React uma vez e redesenha */
      _bfmPedido = true;
      global.SirLazy.loadJs('js/react-ilhas.js').then(() => { if (S.open) renderBody(); }).catch(() => { _bfmPedido = false; });
    }
    renderTabs();
    if (!body) return;
    if (S.tab === 'fechamentos') renderFechamentosView(body);
    else if (S.tab === 'gestores') renderGestoresView(body);
    else renderTecnicosView(body);
    if (S.modal) body.insertAdjacentHTML('beforeend', renderModal());
    G().lucideRefresh(body);
  }

  function saveModalForm(form) {
    const fd = new FormData(form);
    const m = S.modal;
    if (m.kind === 'fech') {
      const obj = {};
      FECH_FIELDS.forEach(f => { obj[f.key] = String(fd.get(f.key) || '').trim(); });
      if (m.isNew) {
        S.fechamentos.unshift(obj);
        G().notify('Fechamento inserido no BFM', 'success');
      } else {
        const idx = S.fechamentos.findIndex(x => String(x.ID_DADOS) === String(m.id));
        if (idx >= 0) S.fechamentos[idx] = { ...S.fechamentos[idx], ...obj };
        G().notify('Fechamento atualizado', 'success');
      }
    } else if (m.kind === 'gest') {
      const nome = String(fd.get('gestor') || '').trim().toUpperCase();
      const area = String(fd.get('area') || 'Sem área').trim();
      const meta = Math.max(0, Number(fd.get('meta')) || 0);
      if (m.isNew) {
        S.gestores.push({ id: 'g_' + Date.now(), gestor: nome, area, meta });
        G().notify('Gestor adicionado', 'success');
      } else {
        const g = S.gestores.find(x => x.id === m.id);
        if (g) {
          const old = g.gestor;
          g.gestor = nome; g.area = area; g.meta = meta;
          if (old && old !== nome) S.fechamentos.forEach(f => { if (f.GESTOR === old) f.GESTOR = nome; });
        }
        G().notify('Gestor atualizado', 'success');
      }
    } else if (m.kind === 'tec') {
      const nome = String(fd.get('nome') || '').trim().toUpperCase();
      if (m.isNew) {
        S.tecnicos.push({ id: 't_' + Date.now(), nome });
        G().notify('Técnico adicionado', 'success');
      } else {
        const t = S.tecnicos.find(x => x.id === m.id);
        if (t) {
          const old = t.nome;
          t.nome = nome;
          if (old && old !== nome) S.fechamentos.forEach(f => { if (f.NOME_TECNICO === old) f.NOME_TECNICO = nome; });
        }
        G().notify('Técnico atualizado', 'success');
      }
    }
    S.modal = null;
    persist();
    renderBody();
  }

  function deleteByKind(kind, id) {
    if (kind === 'fech') {
      if (!confirm('Excluir o fechamento #' + id + '?')) return;
      S.fechamentos = S.fechamentos.filter(x => String(x.ID_DADOS) !== String(id));
    } else if (kind === 'gest') {
      const g = S.gestores.find(x => x.id === id);
      if (!g || !confirm('Excluir o gestor "' + g.gestor + '"?')) return;
      S.gestores = S.gestores.filter(x => x.id !== id);
    } else if (kind === 'tec') {
      const t = S.tecnicos.find(x => x.id === id);
      if (!t || !confirm('Excluir o técnico "' + t.nome + '"?')) return;
      S.tecnicos = S.tecnicos.filter(x => x.id !== id);
    }
    S.modal = null;
    persist();
    renderBody();
    G().notify('Registro excluído', 'info');
  }

  function ensureHub() {
    let hub = document.getElementById(HUB_ID);
    if (hub) return hub;
    hub = document.createElement('div');
    hub.id = HUB_ID;
    hub.className = 'gd-hub gd-hub--bfm';
    hub.innerHTML = `
      <div class="gd-backdrop"></div>
      <header class="gd-header">
        <div class="gd-header-left">
          <button type="button" class="gd-back-btn" data-bfm-act="close"><i data-lucide="arrow-left"></i>Voltar</button>
          <div class="gd-title-wrap">
            <div class="gd-title-row">
              <h2 class="gd-title">BFM · Fechamentos</h2>
              <span class="gd-badge">Gestão</span>
              <span class="gd-sync-pill" id="bfm-sync-pill"><span class="gd-sync-dot"></span><span>Pronto</span></span>
            </div>
            <div class="gd-sub">Base: 08/12/2026 · Produtividade por Área, Meta, Caixas Críticas, Técnicos e Edição Total</div>
          </div>
        </div>
        <div class="gd-header-actions">
          <button type="button" class="gd-btn gd-btn--primary" data-bfm-act="new-fech"><i data-lucide="plus"></i>Novo Fechamento</button>
          <button type="button" class="gd-btn" data-bfm-act="restore" title="Restaurar dados originais da planilha"><i data-lucide="rotate-ccw"></i>Restaurar planilha</button>
        </div>
      </header>
      <nav class="gd-tabs" id="bfm-tabs" role="tablist"></nav>
      <main class="gd-main" id="bfm-dash-main"></main>
    `;
    document.body.appendChild(hub);
    bindEvents(hub);
    G().lucideRefresh(hub);
    return hub;
  }

  function bindEvents(hub) {
    hub.addEventListener('click', e => {
      const tabBtn = e.target.closest('[data-bfm-tab]');
      if (tabBtn) { S.tab = tabBtn.dataset.bfmTab; return renderBody(); }

      const actEl = e.target.closest('[data-bfm-act]');
      if (actEl) {
        const a = actEl.dataset.bfmAct;
        if (a === 'close') return closeBfmDash();
        if (a === 'new-fech') { S.tab = 'fechamentos'; S.modal = { kind: 'fech', isNew: true }; return renderBody(); }
        if (a === 'new-gest') { S.modal = { kind: 'gest', isNew: true }; return renderBody(); }
        if (a === 'new-tec') { S.modal = { kind: 'tec', isNew: true }; return renderBody(); }
        if (a === 'close-modal') { S.modal = null; return renderBody(); }
        if (a === 'delete-modal' && S.modal) return deleteByKind(S.modal.kind, S.modal.id);
        if (a === 'clear-filters') return clearFilters();
        if (a === 'tab-gestores') { S.tab = 'gestores'; return renderBody(); }
        if (a === 'tab-tecnicos') { S.tab = 'tecnicos'; return renderBody(); }
        if (a === 'csv-fech') {
          return G().exportCsv('bfm-fechamentos-' + new Date().toISOString().slice(0, 10) + '.csv',
            FECH_FIELDS.map(f => ({ key: f.key, label: f.key })), filteredFechamentos());
        }
        if (a === 'csv-gest') {
          const gCounts = new Map();
          S.fechamentos.forEach(r => gCounts.set(r.GESTOR, (gCounts.get(r.GESTOR) || 0) + 1));
          return G().exportCsv('bfm-gestores.csv', [
            { key: 'gestor', label: 'GESTOR' }, { key: 'area', label: 'AREA' },
            { key: 'meta', label: 'META' }, { label: 'QTD', get: g => gCounts.get(g.gestor) || 0 }
          ], S.gestores);
        }
        if (a === 'csv-tec') {
          return G().exportCsv('bfm-tecnicos.csv', [{ key: 'nome', label: 'NOME_TECNICO' }], S.tecnicos);
        }
        if (a === 'restore') {
          if (!confirm('Restaurar a planilha BFM para os dados originais de 08/12/2026?')) return;
          return G().restoreSeed({
            lsKey: LS_KEY, seedUrl: SEED_URL, modulo: MODULO, onState: setSync,
            onData: d => {
              S.fechamentos = d.fechamentos || []; S.gestores = d.gestores || []; S.tecnicos = d.tecnicos || [];
              S.page = 1; renderBody(); G().notify('Planilha BFM restaurada', 'success');
            }
          });
        }
      }

      if (e.target.id === 'bfm-modal-overlay') { S.modal = null; return renderBody(); }

      const cf = e.target.closest('[data-clear-filter]');
      if (cf) { S.filters[cf.dataset.clearFilter] = ''; S.page = 1; return renderBody(); }

      const fk = e.target.closest('[data-filter-key]');
      if (fk) return toggleFilter(fk.dataset.filterKey, fk.dataset.filterVal);

      const fe = e.target.closest('[data-fech-edit]');
      if (fe) { S.modal = { kind: 'fech', isNew: false, id: fe.dataset.fechEdit }; return renderBody(); }

      const fd = e.target.closest('[data-fech-dup]');
      if (fd) {
        const orig = S.fechamentos.find(x => String(x.ID_DADOS) === String(fd.dataset.fechDup));
        if (orig) {
          const copy = { ...orig, ID_DADOS: String(orig.ID_DADOS) + '_C' + String(Date.now()).slice(-3) };
          S.fechamentos.unshift(copy);
          persist(); renderBody(); G().notify('Fechamento duplicado', 'info');
        }
        return;
      }

      const fdel = e.target.closest('[data-fech-del]');
      if (fdel) return deleteByKind('fech', fdel.dataset.fechDel);

      const gf = e.target.closest('[data-gest-filter]');
      if (gf) { S.tab = 'fechamentos'; S.filters.gestor = gf.dataset.gestFilter; S.page = 1; return renderBody(); }
      const gdel = e.target.closest('[data-gest-del]');
      if (gdel) return deleteByKind('gest', gdel.dataset.gestDel);
      const ge = e.target.closest('[data-gest-edit]');
      if (ge) { S.modal = { kind: 'gest', isNew: false, id: ge.dataset.gestEdit }; return renderBody(); }

      const tf = e.target.closest('[data-tec-flt]');
      if (tf) { S.tecFilter = tf.dataset.tecFlt; return renderBody(); }
      const te = e.target.closest('[data-tec-edit]');
      if (te) { S.modal = { kind: 'tec', isNew: false, id: te.dataset.tecEdit }; return renderBody(); }
      const tdel = e.target.closest('[data-tec-del]');
      if (tdel) return deleteByKind('tec', tdel.dataset.tecDel);
      const tadd = e.target.closest('[data-tec-add]');
      if (tadd) {
        S.tecnicos.push({ id: 't_' + Date.now(), nome: tadd.dataset.tecAdd });
        persist(); renderBody(); G().notify('Técnico adicionado à lista', 'success');
        return;
      }

      const th = e.target.closest('th[data-sort-key]');
      if (th) {
        const k = th.dataset.sortKey;
        S.sort = { key: k, dir: (S.sort.key === k && S.sort.dir === 'asc') ? 'desc' : 'asc' };
        return renderBody();
      }

      const pg = e.target.closest('[data-bfm-page]');
      if (pg && !pg.disabled) { S.page = Number(pg.dataset.bfmPage) || 1; return renderBody(); }
    });

    hub.addEventListener('dblclick', e => {
      const tr = e.target.closest('tr[data-edit-fech]');
      if (tr) { S.modal = { kind: 'fech', isNew: false, id: tr.dataset.editFech }; return renderBody(); }
      const tg = e.target.closest('tr[data-dbl-gest]');
      if (tg) { S.modal = { kind: 'gest', isNew: false, id: tg.dataset.dblGest }; return renderBody(); }
    });

    hub.addEventListener('input', e => {
      const id = e.target.id;
      if (id === 'bfm-q' || id === 'bfm-gest-q' || id === 'bfm-tec-q') {
        const pos = e.target.selectionStart;
        if (id === 'bfm-q') { S.filters.q = e.target.value; S.page = 1; }
        else if (id === 'bfm-gest-q') S.gestQ = e.target.value;
        else S.tecQ = e.target.value;
        renderBody();
        const el = document.getElementById(id);
        if (el) { el.focus(); try { el.setSelectionRange(pos, pos); } catch (_) {} }
      }
    });

    hub.addEventListener('change', e => {
      const sel = e.target.closest('[data-filter-sel]');
      if (sel) { S.filters[sel.dataset.filterSel] = sel.value; S.page = 1; renderBody(); }
    });

    hub.addEventListener('submit', e => {
      if (e.target.id === 'bfm-crud-form') { e.preventDefault(); saveModalForm(e.target); }
    });
  }

  function openBfmDash() {
    if (!G() || !G().podeVer()) {
      G()?.notify('Disponível para Gestor ou superior.', 'warn');
      return;
    }
    if (typeof closeAppMenu === 'function') closeAppMenu();
    const hub = ensureHub();
    hub.classList.add('active');
    S.open = true;
    document.body.style.overflow = 'hidden';
    if (typeof pushModalHistory === 'function') pushModalHistory('bfm-dash');

    G().syncLoad({
      lsKey: LS_KEY, seedUrl: SEED_URL, modulo: MODULO, onState: setSync,
      onData: d => {
        S.fechamentos = Array.isArray(d.fechamentos) ? d.fechamentos : [];
        S.gestores = Array.isArray(d.gestores) ? d.gestores : [];
        S.tecnicos = Array.isArray(d.tecnicos) ? d.tecnicos : [];
        renderBody();
      }
    });
  }

  function closeBfmDash() {
    const hub = document.getElementById(HUB_ID);
    if (hub) hub.classList.remove('active');
    S.open = false;
    S.modal = null;
    document.body.style.overflow = '';
  }

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && S.open) {
      if (S.modal) { S.modal = null; renderBody(); }
      else closeBfmDash();
    }
  });

  global.addEventListener('online', () => {
    if (localStorage.getItem(LS_KEY + '_dirty') === '1' && S.fechamentos.length) persist();
  });

  global.openBfmDash = openBfmDash;
  global.closeBfmDash = closeBfmDash;
})(window);
