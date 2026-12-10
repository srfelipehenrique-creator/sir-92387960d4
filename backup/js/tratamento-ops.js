/* ══════════════════════════════════════════════════════════════
   Dashboard Interativo — Tratamento OPS (v203 · rodapé/confronto v213)
   Análise de atenuação óptica (Dif A / Dif B), status CAPEX/OPE/NOC,
   dispersão interativa e CRUD completo com sync no Worker.
   Visível no submenu Gestão (Gestor para cima).
   ══════════════════════════════════════════════════════════════ */
(function (global) {
  'use strict';

  const HUB_ID = 'ops-dash-hub';
  const LS_KEY = 'sir_ops_dash_v1';
  const SEED_URL = 'data/ops-seed.json';
  const MODULO = 'ops';

  const FIELDS = [
    { key: 'ranking', label: 'Ranking', type: 'number', step: '1' },
    { key: 'designacao', label: 'Designação', type: 'text', required: true },
    { key: 'trecho', label: 'Nome do Trecho', type: 'text', required: true, full: true },
    { key: 'rota', label: 'Rota', type: 'text', list: true, full: true },
    { key: 'difA', label: 'Diferença A (dB)', type: 'number', step: '0.01' },
    { key: 'difB', label: 'Diferença B (dB)', type: 'number', step: '0.01' },
    { key: 'state', label: 'State (UF)', type: 'text', list: true },
    { key: 'regional', label: 'Regional', type: 'text', list: true },
    { key: 'prop', label: 'Prop. do Cabo', type: 'text', list: true },
    { key: 'status', label: 'Status', type: 'text', list: true },
    { key: 'resp', label: 'Responsável', type: 'text', list: true },
    { key: 'classif', label: 'Classificação', type: 'text', list: true },
    { key: 'acomp', label: 'Acompanhamento', type: 'text', list: true },
    { key: 'prazo', label: 'Prazo', type: 'text', list: true, placeholder: 'dd/mm/aaaa ou -' }
  ];

  const S = {
    open: false,
    loaded: false,
    meta: { data: '08/12/2026', versao: '1.0' },
    rows: [],
    syncState: 'ok',
    syncText: 'Pronto',
    filters: { q: '', status: '', resp: '', prop: '', classif: '', acomp: '', prazo: '', sev: '' },
    sort: { key: 'ranking', dir: 'asc' },
    page: 1,
    pageSize: 25,
    editId: null,
    isNew: false
  };

  function G() { return global.SirGestaoDash; }

  function numOrNull(v) {
    if (v === '' || v === null || v === undefined) return null;
    const n = Number(String(v).replace(',', '.'));
    return Number.isFinite(n) ? n : null;
  }

  function piorDif(r) {
    const a = numOrNull(r.difA), b = numOrNull(r.difB);
    if (a === null && b === null) return 0;
    if (a === null) return b;
    if (b === null) return a;
    return Math.min(a, b);
  }

  function sevBucket(r) {
    const w = piorDif(r);
    if (w <= -10) return 'critico';
    if (w <= -5) return 'alto';
    return 'moderado';
  }

  function fmtDb(v) {
    const n = numOrNull(v);
    return n === null ? '—' : n.toFixed(2) + ' dB';
  }

  function statusTone(st) {
    const s = String(st || '').toUpperCase();
    if (s.includes('SOLUCION')) return 'ok';
    if (s.includes('ANDAMENT')) return 'info';
    if (s.includes('CAPEX')) return 'warn';
    if (s.includes('PEND')) return 'bad';
    return 'muted';
  }

  function statusColor(k) {
    const s = String(k || '').toUpperCase();
    if (s.includes('SOLUCION')) return '#10b981';
    if (s.includes('ANDAMENT')) return '#38bdf8';
    if (s.includes('CAPEX')) return '#f59e0b';
    if (s.includes('PEND')) return '#ef4444';
    return '#94a3b8';
  }

  function filteredRows() {
    const f = S.filters;
    const q = f.q.trim().toLowerCase();
    const list = S.rows.filter(r => {
      if (f.status && (r.status || '-') !== f.status) return false;
      if (f.resp && (r.resp || '-') !== f.resp) return false;
      if (f.prop && (r.prop || '-') !== f.prop) return false;
      if (f.classif && (r.classif || '-') !== f.classif) return false;
      if (f.acomp && (r.acomp || '-') !== f.acomp) return false;
      if (f.prazo && (r.prazo || '-') !== f.prazo) return false;
      if (f.sev && sevBucket(r) !== f.sev) return false;
      if (q) {
        const hay = [r.ranking, r.trecho, r.designacao, r.rota, r.prop, r.status, r.resp, r.classif, r.acomp, r.prazo, r.regional]
          .join(' ').toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const { key, dir } = S.sort;
    const mul = dir === 'desc' ? -1 : 1;
    list.sort((a, b) => {
      if (key === 'piorDif') return (piorDif(a) - piorDif(b)) * mul;
      if (key === 'ranking' || key === 'difA' || key === 'difB') {
        const na = numOrNull(a[key]), nb = numOrNull(b[key]);
        if (na === null && nb === null) return 0;
        if (na === null) return 1;
        if (nb === null) return -1;
        return (na - nb) * mul;
      }
      return String(a[key] || '').localeCompare(String(b[key] || ''), 'pt-BR') * mul;
    });
    return list;
  }

  function setSync(state, text) {
    S.syncState = state;
    S.syncText = text;
    const pill = document.getElementById('ops-sync-pill');
    if (pill) {
      pill.className = 'gd-sync-pill' + (state === 'saving' ? ' is-saving' : state === 'offline' ? ' is-offline' : '');
      pill.innerHTML = `<span class="gd-sync-dot"></span><span>${G().esc(text)}</span>`;
    }
  }

  function persist(carimbar) {
    if (carimbar !== false) S.meta = Object.assign({}, S.meta, { atualizadoEm: new Date().toISOString() });
    G().syncSave({
      lsKey: LS_KEY,
      modulo: MODULO,
      data: { meta: S.meta, rows: S.rows },
      onState: setSync
    });
  }

  /* v213: confronta a cópia do painel com a planilha-base (data/ops-seed.json).
     Roda uma vez por planilha nova: acrescenta trechos que faltam (pela designação)
     e preenche campos vazios ou "-". Não sobrescreve o que a equipe editou. */
  function chaveTrecho(v) { return String(v || '').toUpperCase().replace(/\s+/g, ' ').trim(); }
  function vazio(v) { const t = String(v === null || v === undefined ? '' : v).trim(); return t === '' || t === '-'; }

  async function aplicarPlanilha() {
    let seed;
    try {
      const r = await fetch(SEED_URL, { cache: 'no-cache' });
      seed = await r.json();
    } catch (e) { window._sirIgnora?.(e, 'ops-seed'); return; }
    const sm = seed && seed.meta ? seed.meta : {};
    if (!sm.data || S.meta.planilhaAplicada === sm.data) return;
    const idx = new Map(S.rows.map(r => [chaveTrecho(r.designacao), r]));
    const ids = new Set(S.rows.map(r => String(r.id)));
    let novos = 0, completados = 0;
    (seed.rows || []).forEach(sr => {
      if (!chaveTrecho(sr.designacao)) return;
      const atual = idx.get(chaveTrecho(sr.designacao));
      if (!atual) {
        let id = sr.id, n = S.rows.length + 1;
        while (!id || ids.has(String(id))) id = 'ops_' + (n++);
        ids.add(String(id));
        S.rows.push(Object.assign({}, sr, { id }));
        novos++;
        return;
      }
      let mudou = false;
      FIELDS.forEach(f => {
        if (vazio(atual[f.key]) && !vazio(sr[f.key])) { atual[f.key] = sr[f.key]; mudou = true; }
      });
      if (mudou) completados++;
    });
    S.meta = Object.assign({}, S.meta, { data: sm.data, planilhaAplicada: sm.data });
    if (novos || completados) {
      persist();
      G().notify(`Planilha de ${sm.data}: ${novos} trecho(s) acrescentado(s), ${completados} completado(s)`, 'success');
    } else {
      persist(false);
    }
    if (S.open) renderBody();
  }

  function fmtAtualizacao() {
    const iso = S.meta && S.meta.atualizadoEm;
    if (iso) {
      const d = new Date(iso);
      if (!isNaN(d)) return d.toLocaleDateString('pt-BR') + ' às ' + d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    }
    return (S.meta && S.meta.data) || '—';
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

  function renderScatterSvg(rows) {
    const W = 540, H = 220, padL = 44, padR = 16, padT = 14, padB = 28;
    const pts = rows.filter(r => numOrNull(r.difA) !== null && numOrNull(r.difB) !== null);
    if (!pts.length) {
      return `<section class="gd-card"><div class="gd-card-head"><h3 class="gd-card-title">Dispersão Óptica (Dif A × Dif B)</h3></div><div class="gd-muted" style="font-size:0.78rem;padding:20px 4px">Sem medições numéricas nos filtros atuais.</div></section>`;
    }
    const xs = pts.map(r => Number(r.difA));
    const ys = pts.map(r => Number(r.difB));
    const minX = Math.min(-15, Math.floor(Math.min(...xs) - 2));
    const maxX = Math.max(4, Math.ceil(Math.max(...xs) + 2));
    const minY = Math.min(-15, Math.floor(Math.min(...ys) - 2));
    const maxY = Math.max(5, Math.ceil(Math.max(...ys) + 2));
    const sx = x => padL + ((x - minX) / (maxX - minX || 1)) * (W - padL - padR);
    const sy = y => H - padB - ((y - minY) / (maxY - minY || 1)) * (H - padT - padB);

    const xNeg10 = sx(-10), yNeg10 = sy(-10);
    const xZero = sx(0), yZero = sy(0);

    const circles = pts.map(r => {
      const cx = sx(Number(r.difA)).toFixed(1);
      const cy = sy(Number(r.difB)).toFixed(1);
      const col = statusColor(r.status);
      const rad = piorDif(r) <= -10 ? 6 : 4.3;
      const tip = `#${r.ranking} ${r.designacao} | Dif A: ${r.difA} dB | Dif B: ${r.difB} dB (${r.status})`;
      return `<circle class="gd-svg-pt" cx="${cx}" cy="${cy}" r="${rad}" fill="${col}" fill-opacity="0.82" data-edit-id="${G().esc(r.id)}"><title>${G().esc(tip)}</title></circle>`;
    }).join('');

    return `<section class="gd-card">
      <div class="gd-card-head">
        <h3 class="gd-card-title">Dispersão Óptica (Dif A × Dif B)</h3>
        <span class="gd-card-hint">Clique em um ponto para editar · linha tracejada = -10 dB</span>
      </div>
      <div class="gd-svg-wrap">
        <svg class="gd-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Dispersão de diferenças ópticas A e B">
          <rect x="${padL}" y="${padT}" width="${W - padL - padR}" height="${H - padT - padB}" fill="rgba(255,255,255,0.02)" stroke="rgba(148,163,184,0.18)" />
          <line x1="${xNeg10.toFixed(1)}" y1="${padT}" x2="${xNeg10.toFixed(1)}" y2="${H - padB}" stroke="rgba(239,68,68,0.45)" stroke-dasharray="4 3" />
          <line x1="${padL}" y1="${yNeg10.toFixed(1)}" x2="${W - padR}" y2="${yNeg10.toFixed(1)}" stroke="rgba(239,68,68,0.45)" stroke-dasharray="4 3" />
          <line x1="${xZero.toFixed(1)}" y1="${padT}" x2="${xZero.toFixed(1)}" y2="${H - padB}" stroke="rgba(148,163,184,0.28)" />
          <line x1="${padL}" y1="${yZero.toFixed(1)}" x2="${W - padR}" y2="${yZero.toFixed(1)}" stroke="rgba(148,163,184,0.28)" />
          ${circles}
          <text x="${padL}" y="${H - 8}" fill="currentColor" opacity="0.65" font-size="10">Dif A (${minX} a +${maxX} dB)</text>
          <text x="8" y="${padT + 10}" fill="currentColor" opacity="0.65" font-size="10">Dif B</text>
          <text x="${(xNeg10 + 3).toFixed(1)}" y="${padT + 11}" fill="#fca5a5" font-size="9">-10 dB</text>
        </svg>
      </div>
    </section>`;
  }

  function renderModal() {
    if (!S.editId && !S.isNew) return '';
    const esc = G().esc;
    const row = S.isNew
      ? { id: '', ranking: '', trecho: '', designacao: '', rota: 'N/A', difA: '', difB: '', state: 'RJ', regional: 'RJ/ES', prop: 'CLARO', status: 'EM ANDAMENTO', resp: 'OPE REDE EXTERNA', classif: '-', acomp: '-', prazo: '-' }
      : (S.rows.find(r => r.id === S.editId) || {});

    const fieldsHtml = FIELDS.map(f => {
      const listId = f.list ? `ops-dl-${f.key}` : '';
      const dl = f.list
        ? `<datalist id="${listId}">${G().uniqueVals(S.rows, f.key).map(v => `<option value="${esc(v)}">`).join('')}</datalist>`
        : '';
      const val = row[f.key] === null || row[f.key] === undefined ? '' : row[f.key];
      return `<div class="gd-modal-field${f.full ? ' is-full' : ''}">
        <label for="ops-f-${f.key}">${esc(f.label)}${f.required ? ' *' : ''}</label>
        <input class="gd-input" id="ops-f-${f.key}" name="${f.key}" type="${f.type}"
          ${f.step ? `step="${f.step}"` : ''} ${f.required ? 'required' : ''}
          ${listId ? `list="${listId}"` : ''} ${f.placeholder ? `placeholder="${esc(f.placeholder)}"` : ''}
          value="${esc(val)}">
        ${dl}
      </div>`;
    }).join('');

    return `<div class="gd-modal-overlay" id="ops-modal-overlay">
      <form class="gd-modal" id="ops-crud-form">
        <div class="gd-modal-head">
          <h3>${S.isNew ? 'Novo Trecho — Tratamento OPS' : 'Editar Trecho #' + esc(row.ranking || row.designacao)}</h3>
          <button type="button" class="gd-icon-btn" data-ops-act="close-modal" aria-label="Fechar">✕</button>
        </div>
        <div class="gd-modal-body">${fieldsHtml}</div>
        <div class="gd-modal-foot">
          <div>
            ${!S.isNew ? `<button type="button" class="gd-btn gd-btn--danger" data-ops-act="delete-current">Excluir trecho</button>` : ''}
          </div>
          <div class="gd-modal-foot-right">
            <button type="button" class="gd-btn" data-ops-act="close-modal">Cancelar</button>
            <button type="submit" class="gd-btn gd-btn--primary">${S.isNew ? 'Inserir Trecho' : 'Salvar Alterações'}</button>
          </div>
        </div>
      </form>
    </div>`;
  }

  function renderBody() {
    const body = document.getElementById('ops-dash-main');
    if (!body) return;
    const esc = G().esc;
    const all = S.rows;
    const rows = filteredRows();
    const f = S.filters;

    const cntAnd = all.filter(r => r.status === 'EM ANDAMENTO').length;
    const cntCapex = all.filter(r => r.status === 'CAPEX').length;
    const cntPend = all.filter(r => r.status === 'PENDENTE').length;
    const cntSol = all.filter(r => r.status === 'SOLUCIONADO').length;
    const cntCrit = all.filter(r => sevBucket(r) === 'critico').length;
    const avgPior = rows.length
      ? (rows.reduce((s, r) => s + piorDif(r), 0) / rows.length).toFixed(2)
      : '0.00';

    const opts = key => G().uniqueVals(all.map(r => ({ [key]: r[key] || '-' })), key);
    const activeChips = [];
    [['q', 'Busca'], ['status', 'Status'], ['resp', 'Responsável'], ['prop', 'Prop. Cabo'],
      ['classif', 'Classificação'], ['acomp', 'Acompanhamento'], ['prazo', 'Prazo'], ['sev', 'Severidade']
    ].forEach(([k, lbl]) => {
      if (f[k]) activeChips.push(`<button type="button" class="gd-chip" data-clear-filter="${k}">${lbl}: <strong>${esc(f[k])}</strong> ✕</button>`);
    });

    const totalPages = Math.max(1, Math.ceil(rows.length / S.pageSize));
    if (S.page > totalPages) S.page = totalPages;
    const start = (S.page - 1) * S.pageSize;
    const slice = rows.slice(start, start + S.pageSize);

    const sortArrow = k => S.sort.key === k ? (S.sort.dir === 'asc' ? ' ↑' : ' ↓') : '';
    const th = (k, lbl) => `<th data-sort-key="${k}" class="${S.sort.key === k ? 'is-sorted' : ''}">${esc(lbl)}${sortArrow(k)}</th>`;

    const trs = slice.length ? slice.map(r => {
      const p = piorDif(r);
      const sevClass = p <= -10 ? 'bad' : p <= -5 ? 'warn' : 'ok';
      return `<tr data-row-id="${esc(r.id)}" title="Duplo clique para editar">
        <td class="gd-num">${esc(r.ranking)}</td>
        <td>
          <div style="font-weight:700">${esc(r.designacao)}</div>
          <div class="gd-muted gd-ellipsis" title="${esc(r.trecho)}">${esc(r.trecho)}</div>
        </td>
        <td class="gd-ellipsis" title="${esc(r.rota)}">${esc(r.rota)}</td>
        <td class="gd-mono gd-num">${fmtDb(r.difA)}</td>
        <td class="gd-mono gd-num">${fmtDb(r.difB)}</td>
        <td><span class="gd-pill gd-pill--${sevClass}">${p.toFixed(2)} dB</span></td>
        <td>${esc(r.prop)}</td>
        <td><span class="gd-pill gd-pill--${statusTone(r.status)}">${esc(r.status)}</span></td>
        <td>${esc(r.resp)}</td>
        <td>${esc(r.classif)}</td>
        <td>${esc(r.acomp)}</td>
        <td class="gd-mono">${esc(r.prazo)}</td>
        <td>
          <div class="gd-row-actions">
            <button type="button" class="gd-icon-btn" data-edit-id="${esc(r.id)}" title="Editar"><i data-lucide="pencil"></i></button>
            <button type="button" class="gd-icon-btn" data-dup-id="${esc(r.id)}" title="Duplicar"><i data-lucide="copy"></i></button>
            <button type="button" class="gd-icon-btn gd-icon-btn--del" data-del-id="${esc(r.id)}" title="Excluir"><i data-lucide="trash-2"></i></button>
          </div>
        </td>
      </tr>`;
    }).join('') : `<tr><td colspan="13" style="text-align:center;padding:28px" class="gd-muted">Nenhum trecho encontrado com os filtros aplicados.</td></tr>`;

    body.innerHTML = `
      <section class="gd-filter-panel">
        <div class="gd-filter-grid">
          <div class="gd-field-mini gd-field-search">
            <label for="ops-q">Pesquisa livre</label>
            <input id="ops-q" class="gd-input" type="search" placeholder="Trecho, designação, rota, ranking, obs…" value="${esc(f.q)}">
          </div>
          ${[
            ['status', 'Status', opts('status')],
            ['resp', 'Responsável', opts('resp')],
            ['prop', 'Prop. Cabo', opts('prop')],
            ['classif', 'Classificação', opts('classif')],
            ['acomp', 'Acompanhamento', opts('acomp')],
            ['prazo', 'Prazo', opts('prazo')]
          ].map(([k, lbl, items]) => `<div class="gd-field-mini">
            <label for="ops-flt-${k}">${lbl}</label>
            <select id="ops-flt-${k}" class="gd-select" data-filter-sel="${k}">
              <option value="">Todos</option>
              ${items.map(v => `<option value="${esc(v)}"${f[k] === v ? ' selected' : ''}>${esc(v)}</option>`).join('')}
            </select>
          </div>`).join('')}
          <div class="gd-field-mini">
            <label for="ops-flt-sev">Severidade Óptica</label>
            <select id="ops-flt-sev" class="gd-select" data-filter-sel="sev">
              <option value="">Todas</option>
              <option value="critico"${f.sev === 'critico' ? ' selected' : ''}>Crítico (≤ -10 dB)</option>
              <option value="alto"${f.sev === 'alto' ? ' selected' : ''}>Alto (-5 a -10 dB)</option>
              <option value="moderado"${f.sev === 'moderado' ? ' selected' : ''}>Moderado (&gt; -5 dB)</option>
            </select>
          </div>
        </div>
        ${activeChips.length ? `<div class="gd-active-chips">${activeChips.join('')}<button type="button" class="gd-chip gd-chip-clear" data-ops-act="clear-filters">Limpar tudo</button></div>` : ''}
      </section>

      <section class="gd-kpis">
        <button type="button" class="gd-kpi" style="--kpi-color:#38bdf8" data-ops-act="clear-filters">
          <div class="gd-kpi-lbl">Trechos Exibidos</div>
          <div class="gd-kpi-val">${rows.length} <span style="font-size:0.85rem;opacity:.6">/ ${all.length}</span></div>
          <div class="gd-kpi-sub">Pior média: ${avgPior} dB</div>
        </button>
        <button type="button" class="gd-kpi${f.status === 'EM ANDAMENTO' ? ' is-filtered' : ''}" style="--kpi-color:#38bdf8" data-filter-key="status" data-filter-val="EM ANDAMENTO">
          <div class="gd-kpi-lbl">Em Andamento</div>
          <div class="gd-kpi-val">${cntAnd}</div>
          <div class="gd-kpi-sub">${((cntAnd / (all.length || 1)) * 100).toFixed(0)}% da carteira</div>
        </button>
        <button type="button" class="gd-kpi${f.status === 'CAPEX' ? ' is-filtered' : ''}" style="--kpi-color:#f59e0b" data-filter-key="status" data-filter-val="CAPEX">
          <div class="gd-kpi-lbl">CAPEX</div>
          <div class="gd-kpi-val">${cntCapex}</div>
          <div class="gd-kpi-sub">Solicitado / Pend. Ficha</div>
        </button>
        <button type="button" class="gd-kpi${f.status === 'PENDENTE' ? ' is-filtered' : ''}" style="--kpi-color:#ef4444" data-filter-key="status" data-filter-val="PENDENTE">
          <div class="gd-kpi-lbl">Pendentes</div>
          <div class="gd-kpi-val">${cntPend}</div>
          <div class="gd-kpi-sub">Sem tratamento atribuído</div>
        </button>
        <button type="button" class="gd-kpi${f.status === 'SOLUCIONADO' ? ' is-filtered' : ''}" style="--kpi-color:#10b981" data-filter-key="status" data-filter-val="SOLUCIONADO">
          <div class="gd-kpi-lbl">Solucionados</div>
          <div class="gd-kpi-val">${cntSol}</div>
          <div class="gd-kpi-sub">Normalizados na rota</div>
        </button>
        <button type="button" class="gd-kpi${f.sev === 'critico' ? ' is-filtered' : ''}" style="--kpi-color:#f43f5e" data-filter-key="sev" data-filter-val="critico">
          <div class="gd-kpi-lbl">Críticos ≤ -10 dB</div>
          <div class="gd-kpi-val">${cntCrit}</div>
          <div class="gd-kpi-sub">Maior perda óptica</div>
        </button>
      </section>

      <section class="gd-charts-grid">
        ${G().renderBarCard({
          title: 'Por Status', hint: 'Clique para filtrar',
          items: G().countBy(rows, r => r.status || '-'), filterKey: 'status',
          activeVal: f.status, totalRef: rows.length, colorFn: statusColor
        })}
        ${G().renderBarCard({
          title: 'Por Responsável', hint: 'OPE / NOC / ENG',
          items: G().countBy(rows, r => r.resp || '-'), filterKey: 'resp',
          activeVal: f.resp, totalRef: rows.length, colorFn: () => '#818cf8'
        })}
        ${G().renderBarCard({
          title: 'Proprietário do Cabo', hint: 'Operadora / Rede',
          items: G().countBy(rows, r => r.prop || '-'), filterKey: 'prop',
          activeVal: f.prop, totalRef: rows.length, colorFn: k => k === 'VIVO' ? '#a855f7' : k === 'TIM' ? '#3b82f6' : k === 'CLARO' ? '#ef4444' : '#14b8a6'
        })}
        ${G().renderBarCard({
          title: 'Acompanhamento & Ações', hint: 'Top frentes de atuação',
          items: G().countBy(rows, r => r.acomp || '-'), filterKey: 'acomp',
          activeVal: f.acomp, totalRef: rows.length, maxItems: 8, colorFn: () => '#14b8a6'
        })}
        ${G().renderBarCard({
          title: 'Classificação & Prazos', hint: 'Classificação dos trechos',
          items: G().countBy(rows, r => r.classif || '-'), filterKey: 'classif',
          activeVal: f.classif, totalRef: rows.length, colorFn: () => '#f59e0b'
        })}
        ${renderScatterSvg(rows)}
      </section>

      <section class="gd-table-card">
        <div class="gd-table-toolbar">
          <div class="gd-table-info">Exibindo <strong>${rows.length}</strong> trechos (pág. ${S.page}/${totalPages}) · Duplo clique ou lápis para editar qualquer campo</div>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <button type="button" class="gd-btn gd-btn--primary" data-ops-act="new"><i data-lucide="plus"></i>Novo Trecho</button>
            <button type="button" class="gd-btn" data-ops-act="csv"><i data-lucide="download"></i>Exportar CSV</button>
          </div>
        </div>
        <div class="gd-table-scroll">
          <table class="gd-table">
            <thead><tr>
              ${th('ranking', 'Rank')}
              ${th('designacao', 'Designação / Trecho')}
              ${th('rota', 'Rota')}
              ${th('difA', 'Dif A')}
              ${th('difB', 'Dif B')}
              ${th('piorDif', 'Pior dB')}
              ${th('prop', 'Prop.')}
              ${th('status', 'Status')}
              ${th('resp', 'Responsável')}
              ${th('classif', 'Classif.')}
              ${th('acomp', 'Acomp.')}
              ${th('prazo', 'Prazo')}
              <th>Ações</th>
            </tr></thead>
            <tbody>${trs}</tbody>
          </table>
        </div>
        <div class="gd-pager">
          <span>Mostrando ${rows.length ? start + 1 : 0}–${Math.min(start + S.pageSize, rows.length)} de ${rows.length}</span>
          <div class="gd-pager-btns">
            <button type="button" class="gd-btn" data-ops-page="${S.page - 1}" ${S.page <= 1 ? 'disabled' : ''}>Anterior</button>
            <button type="button" class="gd-btn" data-ops-page="${S.page + 1}" ${S.page >= totalPages ? 'disabled' : ''}>Próxima</button>
          </div>
        </div>
      </section>
      <footer class="gd-foot-note" role="contentinfo">
        Última atualização: <strong>${esc(fmtAtualizacao())}</strong> · Base da planilha: ${esc((S.meta && S.meta.data) || '—')}
      </footer>
      ${renderModal()}
    `;
    const sub = document.querySelector('#' + HUB_ID + ' .gd-sub');
    if (sub && S.meta && S.meta.data) sub.textContent = 'Base: ' + S.meta.data + ' · Atenuação óptica A/B, carteira CAPEX/OPE/NOC e edição interativa';
    G().lucideRefresh(body);
  }

  function ensureHub() {
    let hub = document.getElementById(HUB_ID);
    if (hub) return hub;
    hub = document.createElement('div');
    hub.id = HUB_ID;
    hub.className = 'gd-hub';
    hub.innerHTML = `
      <div class="gd-backdrop"></div>
      <header class="gd-header">
        <div class="gd-header-left">
          <button type="button" class="gd-back-btn" data-ops-act="close"><i data-lucide="arrow-left"></i>Voltar</button>
          <div class="gd-title-wrap">
            <div class="gd-title-row">
              <h2 class="gd-title">Tratamento OPS</h2>
              <span class="gd-badge">Gestão</span>
              <span class="gd-sync-pill" id="ops-sync-pill"><span class="gd-sync-dot"></span><span>Pronto</span></span>
            </div>
            <div class="gd-sub">Base: 08/12/2026 · Atenuação óptica A/B, carteira CAPEX/OPE/NOC e edição interativa</div>
          </div>
        </div>
        <div class="gd-header-actions">
          <button type="button" class="gd-btn gd-btn--primary" data-ops-act="new"><i data-lucide="plus"></i>Inserir</button>
          <button type="button" class="gd-btn" data-ops-act="restore" title="Restaurar dados originais da planilha"><i data-lucide="rotate-ccw"></i>Restaurar planilha</button>
        </div>
      </header>
      <main class="gd-main" id="ops-dash-main"></main>
    `;
    document.body.appendChild(hub);
    bindEvents(hub);
    G().lucideRefresh(hub);
    return hub;
  }

  function saveForm(form) {
    const fd = new FormData(form);
    const obj = {};
    FIELDS.forEach(f => {
      const raw = String(fd.get(f.key) || '').trim();
      if (f.key === 'ranking') obj[f.key] = raw === '' ? '' : (Number.isFinite(Number(raw)) ? Number(raw) : raw);
      else if (f.key === 'difA' || f.key === 'difB') obj[f.key] = numOrNull(raw);
      else obj[f.key] = raw;
    });
    if (S.isNew) {
      obj.id = 'ops_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6);
      S.rows.unshift(obj);
      G().notify('Trecho inserido no Tratamento OPS', 'success');
    } else {
      const idx = S.rows.findIndex(r => r.id === S.editId);
      if (idx >= 0) S.rows[idx] = { ...S.rows[idx], ...obj };
      G().notify('Trecho atualizado', 'success');
    }
    S.editId = null;
    S.isNew = false;
    persist();
    renderBody();
  }

  function deleteRow(id) {
    const r = S.rows.find(x => x.id === id);
    if (!r) return;
    if (!confirm('Excluir o trecho "' + (r.designacao || r.trecho) + '"?')) return;
    S.rows = S.rows.filter(x => x.id !== id);
    S.editId = null;
    S.isNew = false;
    persist();
    renderBody();
    G().notify('Trecho excluído', 'info');
  }

  function bindEvents(hub) {
    hub.addEventListener('click', e => {
      const actEl = e.target.closest('[data-ops-act]');
      if (actEl) {
        const act = actEl.dataset.opsAct;
        if (act === 'close') return closeTratamentoOps();
        if (act === 'new') { S.isNew = true; S.editId = null; return renderBody(); }
        if (act === 'close-modal') { S.isNew = false; S.editId = null; return renderBody(); }
        if (act === 'delete-current') return deleteRow(S.editId);
        if (act === 'clear-filters') return clearFilters();
        if (act === 'csv') {
          return G().exportCsv('tratamento-ops-' + new Date().toISOString().slice(0, 10) + '.csv', [
            ...FIELDS.map(f => ({ key: f.key, label: f.label }))
          ], filteredRows());
        }
        if (act === 'restore') {
          if (!confirm('Restaurar a planilha Tratamento OPS para os dados originais de 08/12/2026? Alterações locais não salvas serão substituídas.')) return;
          return G().restoreSeed({
            lsKey: LS_KEY, seedUrl: SEED_URL, modulo: MODULO, onState: setSync,
            onData: d => { S.rows = Array.isArray(d.rows) ? d.rows : []; S.meta = d.meta || S.meta; S.page = 1; renderBody(); G().notify('Planilha restaurada', 'success'); }
          });
        }
      }

      if (e.target.id === 'ops-modal-overlay') { S.isNew = false; S.editId = null; return renderBody(); }

      const cf = e.target.closest('[data-clear-filter]');
      if (cf) { S.filters[cf.dataset.clearFilter] = ''; S.page = 1; return renderBody(); }

      const fk = e.target.closest('[data-filter-key]');
      if (fk) return toggleFilter(fk.dataset.filterKey, fk.dataset.filterVal);

      const ed = e.target.closest('[data-edit-id]');
      if (ed) { S.isNew = false; S.editId = ed.dataset.editId; return renderBody(); }

      const dup = e.target.closest('[data-dup-id]');
      if (dup) {
        const orig = S.rows.find(x => x.id === dup.dataset.dupId);
        if (orig) {
          const copy = { ...orig, id: 'ops_' + Date.now(), designacao: orig.designacao + ' (Cópia)' };
          S.rows.unshift(copy);
          persist();
          renderBody();
          G().notify('Trecho duplicado — edite os detalhes', 'info');
        }
        return;
      }

      const del = e.target.closest('[data-del-id]');
      if (del) return deleteRow(del.dataset.delId);

      const th = e.target.closest('th[data-sort-key]');
      if (th) {
        const k = th.dataset.sortKey;
        S.sort = { key: k, dir: (S.sort.key === k && S.sort.dir === 'asc') ? 'desc' : 'asc' };
        return renderBody();
      }

      const pg = e.target.closest('[data-ops-page]');
      if (pg && !pg.disabled) { S.page = Number(pg.dataset.opsPage) || 1; return renderBody(); }
    });

    hub.addEventListener('dblclick', e => {
      const tr = e.target.closest('tr[data-row-id]');
      if (tr) { S.isNew = false; S.editId = tr.dataset.rowId; renderBody(); }
    });

    hub.addEventListener('input', e => {
      if (e.target.id === 'ops-q') {
        const pos = e.target.selectionStart;
        S.filters.q = e.target.value;
        S.page = 1;
        renderBody();
        const el = document.getElementById('ops-q');
        if (el) { el.focus(); try { el.setSelectionRange(pos, pos); } catch (_) {} }
      }
    });

    hub.addEventListener('change', e => {
      const sel = e.target.closest('[data-filter-sel]');
      if (sel) { S.filters[sel.dataset.filterSel] = sel.value; S.page = 1; renderBody(); }
    });

    hub.addEventListener('submit', e => {
      if (e.target.id === 'ops-crud-form') { e.preventDefault(); saveForm(e.target); }
    });
  }

  function openTratamentoOps() {
    if (!G() || !G().podeVer()) {
      G()?.notify('Disponível para Gestor ou superior.', 'warn');
      return;
    }
    if (typeof closeAppMenu === 'function') closeAppMenu();
    const hub = ensureHub();
    hub.classList.add('active');
    S.open = true;
    document.body.style.overflow = 'hidden';
    if (typeof pushModalHistory === 'function') pushModalHistory('tratamento-ops');

    G().syncLoad({
      lsKey: LS_KEY, seedUrl: SEED_URL, modulo: MODULO, onState: setSync,
      onData: d => {
        S.rows = Array.isArray(d.rows) ? d.rows : [];
        S.meta = d.meta || S.meta;
        S.loaded = true;
        renderBody();
      }
    }).then(aplicarPlanilha).catch(e => window._sirIgnora?.(e, 'ops-planilha'));
  }

  function closeTratamentoOps() {
    const hub = document.getElementById(HUB_ID);
    if (hub) hub.classList.remove('active');
    S.open = false;
    S.editId = null;
    S.isNew = false;
    document.body.style.overflow = '';
  }

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && S.open) {
      if (S.editId || S.isNew) { S.editId = null; S.isNew = false; renderBody(); }
      else closeTratamentoOps();
    }
  });

  global.addEventListener('online', () => {
    if (localStorage.getItem(LS_KEY + '_dirty') === '1' && S.rows.length) persist();
  });

  global.openTratamentoOps = openTratamentoOps;
  global.closeTratamentoOps = closeTratamentoOps;
})(window);
