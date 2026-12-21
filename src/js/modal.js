/* ── SLA ── */
let slaInterval = null;

function calcSla(aberturaStr, isRal, horas) {
  const opened = parseAbertura(aberturaStr);
  if (!opened) return null;
  const limitMs  = (+horas > 0 ? +horas : (isRal ? 6 : 4)) * 3600000;   /* v102: horas do item (HFC) */
  const deadline = opened + limitMs;
  return { remaining: deadline - Date.now(), deadline };
}

function buildSlaCellHTML(aberturaStr, isRal, horas) {
  const result = calcSla(aberturaStr, isRal, horas);
  if (!result) return `<span class="sla-badge" style="color:#3d4754;">—</span>`;
  const { remaining } = result;
  if (remaining <= 0) {
    const over = Math.abs(remaining);
    const oh = Math.floor(over / 3600000);
    const om = Math.floor((over % 3600000) / 60000);
    return `<span class="sla-badge sla-lost">SLA PERDIDO<br><span style="font-size:10px;font-weight:400;">${oh > 0 ? `+${oh}h${String(om).padStart(2,'0')}m` : `+${om}m`}</span></span>`;
  }
  const h = Math.floor(remaining / 3600000);
  const m = Math.floor((remaining % 3600000) / 60000);
  const timeStr = h > 0 ? `${h}h ${String(m).padStart(2,'0')}m` : `${m}m`;
  let cls = 'sla-ok';
  if (remaining < 3600000) cls = 'sla-urgent';
  else if (remaining < 7200000) cls = 'sla-warn';
  return `<span class="sla-badge ${cls}">${timeStr}</span>`;
}

function updateSlaCells() {
  const tbody = document.getElementById('modal-tbody');
  if (!tbody) return;
  const isRal = appState.currentModalType === 'ral';
  /* v288 (7c-3): com as linhas do React, o texto do SLA vira estado do React */
  if (typeof _tbDoReact === 'function' && _tbDoReact(tbody)) {
    const m = new Map();
    tbody.querySelectorAll('tr.ticket-row').forEach(row => m.set(row.dataset.uid, buildSlaCellHTML(row.dataset.abertura || '', isRal, +row.dataset.slaH || 0)));
    _tbVis({ slaHtml: m });
    return;
  }
  tbody.querySelectorAll('tr.ticket-row').forEach(row => {
    const cell = row.querySelector('td.sla-col');
    if (cell) cell.innerHTML = buildSlaCellHTML(row.dataset.abertura || '', isRal, +row.dataset.slaH || 0);
  });
}

function startSlaTimer() {
  stopSlaTimer();
  slaInterval = setInterval(() => { if (!document.hidden) updateSlaCells(); }, 30000);   /* v176 */
  if (!startSlaTimer._vis) { startSlaTimer._vis = true; document.addEventListener('visibilitychange', () => { if (!document.hidden && slaInterval) updateSlaCells(); }); }
}

function stopSlaTimer() {
  if (slaInterval) { clearInterval(slaInterval); slaInterval = null; }
}

/* ── OBS HTML builders ── */
function buildObsStatusHTML(status) {
  if (status === 'none') return `<button class="btn-obs-trigger" onclick="showObsPicker(event,this)" title="Definir status">···</button>`;
  const s = OBS_STATUSES.find(x => x.key === status);
  if (!s) return `<button class="btn-obs-trigger" onclick="showObsPicker(event,this)" title="Definir status">···</button>`;
  return `<button class="btn-obs-trigger" style="background:${s.color}1c;border-color:${s.color}66;color:${s.color};font-size:9px;" onclick="showObsPicker(event,this)" title="${s.label} — clique para alterar">${s.short}</button>`;
}

function buildObsHTML(obs) {
  if (!obs) return `<button class="btn-add-obs" onclick="startAddObs(this)" title="Adicionar nota">+</button>`;
  return `<div class="obs-content">
    <span class="obs-text" title="${escapeHtml(obs)}">${escapeHtml(obs)}</span>
    <button class="btn-obs-del" onclick="deleteObs(this)" title="Excluir">×</button>
  </div>`;
}

function startAddObs(btn) {
  const cell = btn.closest('td');
  cell.innerHTML = `<div class="obs-input-wrap">
    <input type="text" class="obs-input" maxlength="100" placeholder="Digite a nota..." autocomplete="off">
    <button class="btn-obs-confirm" onclick="confirmObs(this)" title="Confirmar">✓</button>
    <button class="btn-obs-cancel"  onclick="cancelObs(this)"  title="Cancelar">×</button>
  </div>`;
  const inp = cell.querySelector('.obs-input');
  inp.focus();
  inp.addEventListener('keydown', e => {
    if (e.key === 'Enter')  confirmObs(cell.querySelector('.btn-obs-confirm'));
    if (e.key === 'Escape') cancelObs(cell.querySelector('.btn-obs-cancel'));
  });
}

function confirmObs(btn) {
  const wrap = btn.closest('.obs-input-wrap');
  const val  = wrap.querySelector('.obs-input').value.trim();
  const row  = btn.closest('tr');
  const cell = wrap.closest('td');
  cell.innerHTML = buildObsHTML(val);
  cell.classList.toggle('has-obs', !!val);
  if (row) persistTicketState(row.dataset.identity, { obs: val });
  saveTableState(appState.currentModalType, appState.currentModalKey, document.getElementById('modal-tbody'));
}

function cancelObs(btn) {
  btn.closest('td').innerHTML = buildObsHTML('');
}

function deleteObs(btn) {
  const row  = btn.closest('tr');
  const cell = btn.closest('td');
  cell.innerHTML = buildObsHTML('');
  cell.classList.remove('has-obs');
  if (row) persistTicketState(row.dataset.identity, { obs: '' });
  saveTableState(appState.currentModalType, appState.currentModalKey, document.getElementById('modal-tbody'));
}

/* ── Color picker ── */
function showColorPicker(e, row) {
  e.preventDefault();
  removeColorPicker();
  const current = row.dataset.eventColor || 'none';
  const menu = document.createElement('div');
  menu.id = 'color-picker-popup';
  menu.className = 'cpicker';
  menu.innerHTML =
    `<div class="cpicker-label">Marcar ticket</div>` +
    `<div class="cpicker-swatches">` +
    SWATCH_COLORS.map(c =>
      `<button class="cpicker-sw${c.key === current ? ' active' : ''}" data-color="${c.key}" title="${c.label}" style="${c.bg ? 'background:' + c.bg : ''}"></button>`
    ).join('') +
    `</div><div class="cpicker-hint">clique para aplicar</div>`;
  document.body.appendChild(menu);
  const mw = 230, mh = 90;
  const x = Math.max(8, Math.min(e.clientX, window.innerWidth  - mw - 8));
  const y = Math.max(8, Math.min(e.clientY, window.innerHeight - mh - 8));
  menu.style.left = x + 'px'; menu.style.top = y + 'px';
  menu.querySelectorAll('.cpicker-sw').forEach(btn => {
    btn.addEventListener('click', ev => {
      ev.stopPropagation();
      const color = btn.dataset.color;
      row.dataset.eventColor = color;
      const dot = row.querySelector('.color-cycle-dot');
      if (dot) dot.className = `color-cycle-dot ev-${color}`;
      persistTicketState(row.dataset.identity, { eventColor: color });
      saveTableState(appState.currentModalType, appState.currentModalKey, document.getElementById('modal-tbody'));
      removeColorPicker();
    });
  });
  const onClose = ev => { if (!menu.contains(ev.target)) removeColorPicker(); };
  const onKey   = ev => { if (ev.key === 'Escape') removeColorPicker(); };
  setTimeout(() => { document.addEventListener('click', onClose); document.addEventListener('contextmenu', onClose); }, 0);
  document.addEventListener('keydown', onKey);
  menu._cleanup = () => {
    document.removeEventListener('click', onClose);
    document.removeEventListener('contextmenu', onClose);
    document.removeEventListener('keydown', onKey);
  };
}

function removeColorPicker() {
  const menu = document.getElementById('color-picker-popup');
  if (!menu) return;
  if (menu._cleanup) menu._cleanup();
  menu.remove();
}

function cycleEventColor(dot) {
  const row = dot.closest('tr');
  const cur = row.dataset.eventColor || 'none';
  const nxt = EVENT_COLORS[(EVENT_COLORS.indexOf(cur) + 1) % EVENT_COLORS.length];
  row.dataset.eventColor = nxt;
  dot.className = `color-cycle-dot ev-${nxt}`;
  persistTicketState(row.dataset.identity, { eventColor: nxt });
  saveTableState(appState.currentModalType, appState.currentModalKey, document.getElementById('modal-tbody'));
}

/* ── OBS status picker ── */
function showObsPicker(e, triggerBtn) {
  e.stopPropagation();
  removeObsPicker();
  const row     = triggerBtn.closest('tr');
  const current = row.dataset.obsStatus || 'none';
  const picker  = document.createElement('div');
  picker.id = 'obs-picker-popup';
  picker.className = 'obs-picker';
  /* v282: na BACKUP com o React pronto, o conteúdo vem de react/src/MenusTicket.jsx (mesmas classes e data-key) */
  const usarReact = typeof SIR_IS_BACKUP !== 'undefined' && SIR_IS_BACKUP && window.SirReact && SirReact.montarMenuStatus;
  if (!usarReact) picker.innerHTML =
    `<div class="obs-picker-header">Definir Status</div>` +
    OBS_STATUSES.map(s =>
      `<button class="obs-picker-option${current === s.key ? ' active' : ''}" data-key="${s.key}">
         <span class="obs-picker-dot" style="background:${s.color};"></span>${s.label}
       </button>`
    ).join('') +
    `<div class="obs-picker-sep"></div>
     <button class="obs-picker-clear" data-key="none">× Remover status</button>`;
  document.body.appendChild(picker);
  if (usarReact) { SirReact.montarMenuStatus(picker, { status: OBS_STATUSES, atual: current }); picker._sirReact = true; }
  const rect = triggerBtn.getBoundingClientRect();
  const pw = 175, ph = 155;
  const x = Math.max(8, Math.min(rect.left, window.innerWidth - pw - 8));
  const y = rect.bottom + 4 + ph > window.innerHeight - 8 ? rect.top - ph - 4 : rect.bottom + 4;
  picker.style.left = x + 'px'; picker.style.top = y + 'px';
  picker.querySelectorAll('[data-key]').forEach(btn => {
    btn.addEventListener('click', ev => {
      ev.stopPropagation();
      applyObsStatus(row, btn.dataset.key);
      removeObsPicker();
    });
  });
  const onClose = ev => { if (!picker.contains(ev.target)) removeObsPicker(); };
  const onKey   = ev => { if (ev.key === 'Escape') removeObsPicker(); };
  setTimeout(() => { document.addEventListener('click', onClose); document.addEventListener('keydown', onKey); }, 0);
  picker._cleanup = () => {
    document.removeEventListener('click', onClose);
    document.removeEventListener('keydown', onKey);
  };
}

function removeObsPicker() {
  const p = document.getElementById('obs-picker-popup');
  if (!p) return;
  if (p._cleanup) p._cleanup();
  if (p._sirReact && window.SirReact) SirReact.desmontar(p);   /* v282 */
  p.remove();
}

function applyObsStatus(row, status) {
  row.dataset.obsStatus = status;
  row.classList.toggle('pinned-bottom', status !== 'none');
  const cell = row.querySelector('td.obs-status-col');
  if (cell) cell.innerHTML = buildObsStatusHTML(status);
  persistTicketState(row.dataset.identity, { obsStatus: status });
  applyPinnedSort();
  saveTableState(appState.currentModalType, appState.currentModalKey, document.getElementById('modal-tbody'));
}

/* ── Sort ── */
function sortRowsArray(rows) {
  rows.sort((a, b) => {
    const col = modalSortState.col;
    if (col === 'abertura') {
      const va = parseAbertura(a.dataset.abertura || '');
      const vb = parseAbertura(b.dataset.abertura || '');
      return modalSortState.dir === 'asc' ? va - vb : vb - va;
    }
    if (col === 'extra') {
      const va = ralTypeRank(a.dataset.extra || '');
      const vb = ralTypeRank(b.dataset.extra || '');
      if (va !== vb) return modalSortState.dir === 'asc' ? va - vb : vb - va;
      return parseAbertura(b.dataset.abertura || '') - parseAbertura(a.dataset.abertura || '');
    }
    return 0;
  });
}

/* ── v286 (parte 7c): na BACKUP com o React pronto, o React é o DONO das linhas de #modal-tbody ──
   (react/src/Tbody.jsx). Aqui fica a "lista de entradas" (linhas, separadores, eventos) que ele desenha.
   Cada linha recebe data-uid (único mesmo se a identidade se repetir) e é criada uma vez só. */
const _tbR = { geracao: 0, linhas: new Map(), entradas: [], vis: {}, montado: null };
function _tbReact() {
  if (typeof SIR_IS_BACKUP === 'undefined' || !SIR_IS_BACKUP || typeof SirLista === 'undefined') return false;
  if (window.SirReact && typeof SirReact.montarTbody === 'function') return true;
  /* ainda não carregou (já fica guardado no aparelho): pede agora; esta abertura vai pelo caminho antigo */
  if (window.SirLazy && !_tbReact._pedido) { _tbReact._pedido = true; SirLazy.loadJs('js/react-ilhas.js').catch(() => { _tbReact._pedido = false; }); }
  return false;
}
/* o tbody atual é do React (todas as linhas de ticket vieram dele)? */
function _tbDoReact(tbody) {
  if (!_tbReact() || !tbody) return false;
  const rows = tbody.querySelectorAll('tr.ticket-row');
  return rows.length > 0 && [...rows].every(r => r.dataset.uid && _tbR.linhas.has(r.dataset.uid));
}
function _tbDesenhar(entradas) {
  const tb = document.getElementById('modal-tbody');
  _tbR.entradas = entradas || _tbR.entradas;
  _tbR.montado = tb;
  SirReact.montarTbody(tb, { entradas: _tbR.entradas, linhas: _tbR.linhas, geracao: _tbR.geracao, vis: Object.assign({}, _tbR.vis) });
}
/* v287 (7c-2): muda o que aparece (filtros, eventos, VIDE) e redesenha */
function _tbVis(parte) { Object.assign(_tbR.vis, parte); _tbDesenhar(); }
/* o tbody já foi do React? então o caminho antigo NÃO pode apagar/mover linhas (quebraria o React) */
function _tbProtegido(tbody) { return !!tbody && _tbR.montado === tbody && _tbR.entradas.length > 0; }
window._tbReact = _tbReact; window._tbDoReact = _tbDoReact; window._tbDesenhar = _tbDesenhar; window._tbR = _tbR;
window._tbVis = _tbVis; window._tbProtegido = _tbProtegido;
/* v289 (7c-4): um módulo pede para redesenhar uma decoração (notas, etiqueta, lixeira) em algumas linhas;
   o React aplica pelo efeito da linha, chamando window.SirDecor[nome](tr) */
window.SirDecor = window.SirDecor || {};
function _tbDecorar(nome, rows) {
  const dec = new Map(_tbR.vis.decor || []);
  for (const r of rows) {
    const uid = r && r.dataset && r.dataset.uid; if (!uid) continue;
    const cur = dec.get(uid) || {};
    dec.set(uid, Object.assign({}, cur, { [nome]: (cur[nome] || 0) + 1 }));
  }
  _tbVis({ decor: dec });
}
/* a linha é do React (e a decoração deve passar por ele)? */
function _tbLinhaDoReact(row) {
  return !!row && !!row.dataset.uid && _tbR.linhas.has(row.dataset.uid) && row.closest('#modal-tbody') && _tbDoReact(row.closest('#modal-tbody'));
}
window._tbDecorar = _tbDecorar; window._tbLinhaDoReact = _tbLinhaDoReact;

/* v283 (parte 7b): na BACKUP a ordem vem do modelo de dados (js/lista-modelo.js) e aqui só se arruma o DOM */
function _applyPinnedSortModelo(tbody, allRows, tickets) {
  const porId = new Map(tickets.map(r => [r.dataset.identity, r]));
  const sepRow = allRows.find(r => r.classList.contains('separator-row') && !r.classList.contains('pinned-separator-row') && !r.classList.contains('norm-separator-row'));
  const ordem = SirLista.ordem(tickets.map(SirLista.daLinha), modalSortState);
  const foco = tbody.contains(document.activeElement) ? document.activeElement : null;
  tbody.innerHTML = '';
  for (const e of ordem) {
    if (e.tipo === 'linha') { const r = porId.get(e.id); if (r) tbody.appendChild(r); continue; }
    if (!e.classe && sepRow) { tbody.appendChild(sepRow); continue; }   /* reaproveita o separador de "Anteriores" */
    const tr = document.createElement('tr');
    tr.className = ('separator-row ' + e.classe).trim() + (e.classe ? '' : ' ');
    tr.innerHTML = `<td colspan="10">${escapeHtml(e.texto)}</td>`;
    tbody.appendChild(tr);
  }
  /* linhas sem identidade (não deveria haver) não somem */
  tickets.forEach(r => { if (!r.isConnected) tbody.appendChild(r); });
  const q = document.getElementById('modal-filter-input');
  if (q && q.value.trim()) filterModalTable();
  if (foco && foco.isConnected) foco.focus({ preventScroll: true });
}

function applyPinnedSort() {
  const tbody = document.getElementById('modal-tbody');
  if (!tbody) return;
  const allRows  = Array.from(tbody.querySelectorAll('tr'));
  const tickets  = allRows.filter(r => r.classList.contains('ticket-row'));
  if (!tickets.length) return;
  if (_tbDoReact(tbody)) {   /* v286 (7c): o React reordena; ninguém mexe no DOM das linhas à mão */
    const foco = tbody.contains(document.activeElement) ? document.activeElement : null;
    const ordem = SirLista.ordem(tickets.map(r => Object.assign(SirLista.daLinha(r), { id: r.dataset.uid })), modalSortState);
    _tbDesenhar(ordem.map(e => e.tipo === 'linha' ? e : { tipo: 'sep', classe: e.classe, html: escapeHtml(e.texto) }));
    const q = document.getElementById('modal-filter-input');
    if (q && q.value.trim()) filterModalTable();
    if (foco && foco.isConnected) foco.focus({ preventScroll: true });
    return;
  }
  if (_tbProtegido(tbody)) return;   /* v287: nunca zera uma lista desenhada pelo React */
  if (typeof SIR_IS_BACKUP !== 'undefined' && SIR_IS_BACKUP && typeof SirLista !== 'undefined'
      && new Set(tickets.map(r => r.dataset.identity)).size === tickets.length) {
    return _applyPinnedSortModelo(tbody, allRows, tickets);
  }
  const sepRow   = allRows.find(r => r.classList.contains('separator-row') && !r.classList.contains('pinned-separator-row') && !r.classList.contains('norm-separator-row'));
  const isNorm   = r => r.dataset.eventColor === 'pend-encerramento';
  const aguarda  = r => !!r.dataset.obsStatus && r.dataset.obsStatus !== 'none';
  /* Ordem de abertura como base: quem deixa de ser normalizado volta para o lugar certo */
  const porAbertura = (a, b) => parseAbertura(b.dataset.abertura || '') - parseAbertura(a.dataset.abertura || '');
  const newRows   = tickets.filter(r => !isNorm(r) && r.classList.contains('is-new')).sort(porAbertura);
  const normalOld = tickets.filter(r => !isNorm(r) && !r.classList.contains('is-new') && !aguarda(r)).sort(porAbertura);
  const pinned    = tickets.filter(r => !isNorm(r) && !r.classList.contains('is-new') && aguarda(r));
  const norm      = tickets.filter(isNorm).sort(porAbertura);
  sortRowsArray(normalOld);
  sortRowsArray(norm);
  const separador = (cls, texto) => {
    const tr = document.createElement('tr');
    tr.className = 'separator-row ' + cls;
    tr.innerHTML = `<td colspan="10">${texto}</td>`;
    return tr;
  };
  const foco = tbody.contains(document.activeElement) ? document.activeElement : null;
  tbody.innerHTML = '';
  newRows.forEach(r => tbody.appendChild(r));
  if (newRows.length && (normalOld.length + pinned.length)) tbody.appendChild(sepRow || separador('', 'Anteriores — ordenados por abertura'));
  normalOld.forEach(r => tbody.appendChild(r));
  if (pinned.length) {
    tbody.appendChild(separador('pinned-separator-row', 'Aguardando — fora da ordenação'));
    pinned.forEach(r => tbody.appendChild(r));
  }
  if (norm.length) {
    tbody.appendChild(separador('norm-separator-row', 'Normalizados'));
    norm.forEach(r => tbody.appendChild(r));
  }
  const q = document.getElementById('modal-filter-input');
  if (q && q.value.trim()) filterModalTable();
  if (foco && foco.isConnected) foco.focus({ preventScroll: true });
}

function sortModalTable(col) {
  if (modalSortState.col === col) modalSortState.dir = modalSortState.dir === 'asc' ? 'desc' : 'asc';
  else { modalSortState.dir = col === 'abertura' ? 'desc' : 'asc'; }
  modalSortState.col = col;
  updateSortHeaders();
  applyPinnedSort();
}

function updateSortHeaders() {
  document.querySelectorAll('.data-table th[data-sort-col]').forEach(th => {
    const col = th.dataset.sortCol;
    const si  = th.querySelector('.sort-icon');
    th.classList.toggle('sort-active', col === modalSortState.col);
    if (!si) return;
    si.textContent = col === modalSortState.col ? (modalSortState.dir === 'asc' ? '↑' : '↓') : '↕';
  });
}

/* ── Table state restore ── */
function restoreTableState(saved) {
  const tbody = document.getElementById('modal-tbody');
  if (!tbody || !saved) return;
  const byId = {};
  tbody.querySelectorAll('tr.ticket-row').forEach(r => { byId[r.dataset.identity] = r; });
  saved.forEach(entry => {
    const row = byId[entry.identity];
    if (!row) return;
    /* v161: classificação e status valem pelo estado atual (equipe), não pela cópia antiga da tabela */
    const atual = appState.ticketStates[entry.identity] || {};
    const color = atual.eventColor || 'none';
    row.dataset.eventColor = color;
    const dot = row.querySelector('.color-cycle-dot');
    if (dot) dot.className = `color-cycle-dot ev-${color}`;
    const notaCell = row.querySelector('td.obs-cell');
    if (notaCell) { notaCell.innerHTML = buildObsHTML(entry.obs || ''); notaCell.classList.toggle('has-obs', !!(entry.obs)); }
    const obsStatus = atual.obsStatus || 'none';
    row.dataset.obsStatus = obsStatus;
    if (obsStatus !== 'none') row.classList.add('pinned-bottom');
    const obsStatusCell = row.querySelector('td.obs-status-col');
    if (obsStatusCell) obsStatusCell.innerHTML = buildObsStatusHTML(obsStatus);
  });
}

function applyTicketStatesToTbody() {
  const tbody = document.getElementById('modal-tbody');
  if (!tbody) return;
  tbody.querySelectorAll('tr.ticket-row').forEach(row => {
    const identity = row.dataset.identity;
    if (!identity) return;
    const st = appState.ticketStates[identity];
    if (!st) return;
    if (st.eventColor && st.eventColor !== 'none') {
      row.dataset.eventColor = st.eventColor;
      const dot = row.querySelector('.color-cycle-dot');
      if (dot) dot.className = `color-cycle-dot ev-${st.eventColor}`;
    }
    if (st.obs !== undefined && st.obs !== '') {
      const obsCell = row.querySelector('td.obs-cell');
      if (obsCell) obsCell.innerHTML = buildObsHTML(st.obs);
    }
    if (st.obsStatus && st.obsStatus !== 'none') {
      row.dataset.obsStatus = st.obsStatus;
      row.classList.add('pinned-bottom');
      const obsStatusCell = row.querySelector('td.obs-status-col');
      if (obsStatusCell) obsStatusCell.innerHTML = buildObsStatusHTML(st.obsStatus);
    }
  });
}

/* ── Partition + sort for open ── */
function partitionAndSort(arr, tk) {
  const newIds   = appState.allNewIdentities[tk] || new Set();
  const newItems = [], oldItems = [];
  arr.forEach(item => newIds.has(makeIdentity(tk, item)) ? newItems.push(item) : oldItems.push(item));
  oldItems.sort((a, b) => parseAbertura(b.abertura) - parseAbertura(a.abertura));
  return { newItems, oldItems };
}

/* ── Open modal ── */
function openModal(dataKey, isRal, titleOverride, highlightTicket = null) {
  const tk  = isRal ? 'ral' : 'rec';
  const arr = modalData[tk][dataKey] || [];

  appState.currentModalType = tk;
  appState.currentModalKey  = dataKey;

  document.getElementById('modal-title').textContent = titleOverride;
  modalSortState.col = 'abertura'; modalSortState.dir = 'desc';

  const extraLabel = isRal ? 'Tipo RAL' : 'Cliente';
  document.getElementById('col-extra-header').innerHTML = `${extraLabel} ${isRal ? '<span class="sort-icon">↕</span>' : ''}`;

  const thAb = document.getElementById('th-abertura');
  if (thAb) { const si = thAb.querySelector('.sort-icon'); if (si) si.textContent = '↓'; }
  document.querySelectorAll('.data-table th.sort-active').forEach(t => t.classList.remove('sort-active'));
  if (thAb) thAb.classList.add('sort-active');

  const copyBtn = document.getElementById('copy-desig-btn');
  if (!isRal) {
    const valid = arr.filter(i => isLinkableDesig(i.designacao)).map(i => i.designacao);
    if (valid.length) {
      window._sirDesig = valid.join(' OU ');
      copyBtn.style.display = 'inline-block'; copyBtn.textContent = 'Copiar Designações';
    } else {
      copyBtn.style.display = 'none'; window._sirDesig = '';
    }
  } else {
    copyBtn.style.display = 'none'; window._sirDesig = '';
  }

  const tbody = document.getElementById('modal-tbody');
  const scrollContainer = document.getElementById('modal-body-scroll');

  const usarReact = _tbReact();   /* v286 (7c) */
  if (usarReact) {
    _tbR.geracao++; _tbR.linhas = new Map(); _tbR.vis = {};
    tbody.querySelector('.tf-empty-row')?.remove();   /* aviso do filtro (fora do React) não passa para a nova lista */
  }
  if (!arr.length) {
    if (usarReact) _tbDesenhar([{ tipo: 'vazio', html: 'Nenhum ticket mapeado nesta seleção.' }]);
    else tbody.innerHTML = `<tr><td colspan="10"><div class="empty-state">Nenhum ticket mapeado nesta seleção.</div></td></tr>`;
  } else {
    const { newItems, oldItems } = partitionAndSort(arr, tk);
    const buildRowHTML = (item, isNew) => {
      const iden    = makeIdentity(tk, item);
      const mae     = item.ralMae || item.vide || '';
      const hlClass = highlightTicket && normTicket(item.ticket) === normTicket(highlightTicket) ? 'row-highlight' : '';
      return `<tr class="ticket-row ${isNew ? 'is-new' : ''} ${mae ? 'is-assoc' : ''} ${item.manual ? 'is-manual' : ''} ${hlClass}"
          data-ticket="${escapeHtml(item.ticket)}"
          data-identity="${escapeHtml(iden)}"
          data-ral-mae="${escapeHtml(mae)}"
          data-event-color="none"
          data-obs-status="none"
          data-abertura="${escapeHtml(item.abertura || '')}"${item.slaH ? ` data-sla-h="${+item.slaH}"` : ''}
          data-extra="${escapeHtml(item.extra || '')}">
        <td class="color-cycle-col"><span class="color-cycle-dot ev-none" onclick="cycleEventColor(this)" title="Clique para colorir"></span></td>
        <td><span class="cf-tag">${escapeHtml(item.cfOrigem)}</span></td>
        <td>${item.hfc && typeof hfcTicketHTML === 'function' ? hfcTicketHTML(item) : makeTicketHTML(item.ticket, isRal, item.designacao)}${isNew ? '<span class="new-badge">NOVO</span>' : ''}${typeof manualSeloHTML === 'function' ? manualSeloHTML(tk, item) : ''}${mae ? `<span class="ticket-mae-badge" title="Associado ao ticket principal no SIR: ${escapeHtml(mae)}">🔗 Associado a ${escapeHtml(mae)}</span>` : ''}</td>
        <td>${item.designacao && item.designacao !== 'N/D' ? makeDesigHTML(item.designacao, isRal) : '<span style="color:var(--text-muted)">—</span>'}</td>
        <td style="white-space:nowrap;font-size:12px;color:var(--text-muted);">${escapeHtml(item.abertura || '—')}</td>
        <td class="sla-col">${buildSlaCellHTML(item.abertura || '', isRal, item.slaH || 0)}</td>
        <td>${escapeHtml(item.extra)}</td>
        <td class="obs-cell">${buildObsHTML('')}${typeof mapaBotaoHTML === 'function' ? mapaBotaoHTML(tk, item) : ''}</td>
        <td class="obs-status-col">${buildObsStatusHTML('none')}</td>
        <td class="copy-col"><button class="btn-copy-ticket" onclick="copyTicketWA(this)" title="Copiar para enviar no WhatsApp">Copiar</button></td>
      </tr>`;
    };

    const newRowsHTML = newItems.map(i => buildRowHTML(i, true));
    const oldRowsHTML = oldItems.map(i => buildRowHTML(i, false));

    const sepHTML = newItems.length && oldItems.length
      ? `<tr class="separator-row"><td colspan="10">Anteriores — ordenados por abertura</td></tr>`
      : '';

    const allHTML = [...newRowsHTML, ...(sepHTML ? [sepHTML] : []), ...oldRowsHTML];

    /* v161: sempre a lista inteira. A rolagem virtual (só no modo tabela, +80 linhas) ordenava,
       classificava e exportava apenas as linhas desenhadas na hora. */
    if (usarReact) {
      /* v286 (7c): as MESMAS células de buildRowHTML, mas a linha (<tr>) é criada pelo React */
      const vistos = new Map();
      const entrada = (item, isNew) => {
        const iden = makeIdentity(tk, item);
        const nVez = (vistos.get(iden) || 0) + 1; vistos.set(iden, nVez);
        const uid = nVez === 1 ? iden : iden + '#' + nVez;
        const html = buildRowHTML(item, isNew);
        const ini = html.indexOf('>') + 1, fim = html.lastIndexOf('</tr>');
        const mae = item.ralMae || item.vide || '';
        const hl = highlightTicket && normTicket(item.ticket) === normTicket(highlightTicket);
        _tbR.linhas.set(uid, {
          uid, identity: iden, ticket: String(item.ticket == null ? '' : item.ticket), ralMae: mae,
          abertura: item.abertura || '', slaH: item.slaH ? String(+item.slaH) : '', extra: item.extra || '',
          classe: ['ticket-row', isNew && 'is-new', mae && 'is-assoc', item.manual && 'is-manual', hl && 'row-highlight'].filter(Boolean).join(' '),
          celulas: html.slice(ini, fim),
        });
        return { tipo: 'linha', id: uid };
      };
      const ent = newItems.map(i => entrada(i, true));
      if (sepHTML) ent.push({ tipo: 'sep', classe: '', html: 'Anteriores — ordenados por abertura' });
      oldItems.forEach(i => ent.push(entrada(i, false)));
      _tbDesenhar(ent);
    } else tbody.innerHTML = allHTML.join('');

    const saved = loadTableState(tk, dataKey);
    if (saved) restoreTableState(saved);
    applyTicketStatesToTbody();
    applyPinnedSort();

    tbody.onclick = e => {
      const tl = e.target.closest('.ticket-link');
      if (tl && tl.dataset.url) { openTicketWindow(tl.dataset.url); return; }
      const dl = e.target.closest('.desig-link');
      if (dl && dl.dataset.url) {
        const w = 1200, h = 800;
        window.open(dl.dataset.url, 'DesigWin', `width=${w},height=${h},top=${Math.floor((screen.height-h)/2)},left=${Math.floor((screen.width-w)/2)},scrollbars=yes,resizable=yes`);
      }
    };
    tbody.oncontextmenu = e => {
      const row = e.target.closest('tr.ticket-row');
      if (row) showColorPicker(e, row);
    };
  }

  document.getElementById('modal-overlay').classList.add('active');
  startSlaTimer();

  if (arr.length && highlightTicket) {
    setTimeout(() => {
      const target = Array.from(document.querySelectorAll('#modal-tbody tr[data-ticket]'))
        .find(r => normTicket(r.dataset.ticket) === normTicket(highlightTicket));
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 100);
  }
}

function closeModal() {
  saveTableState(appState.currentModalType, appState.currentModalKey, document.getElementById('modal-tbody'));
  stopSlaTimer();
  removeColorPicker();
  removeObsPicker();
  document.getElementById('modal-overlay').classList.remove('active');
}

function filterModalTable() {
  const inp    = document.getElementById('modal-filter-input');
  const countEl = document.getElementById('modal-filter-count');
  const tbody  = document.getElementById('modal-tbody');
  if (!inp || !tbody) return;
  const q = inp.value.toLowerCase().trim();
  const rows = Array.from(tbody.querySelectorAll('tr.ticket-row, tr.separator-row'));
  let visible = 0, total = 0;
  /* v287 (parte 7c-2): com as linhas do React, a busca vira estado do React */
  if (_tbDoReact(tbody)) {
    const fora = new Set();
    tbody.querySelectorAll('tr.ticket-row').forEach(row => {
      total++;
      if (SirLista.passaTexto(row.textContent.toLowerCase(), q)) visible++; else fora.add(row.dataset.uid);
    });
    _tbVis({ busca: q, textoOculto: fora });
    if (countEl) countEl.textContent = SirLista.contagemTexto(visible, total, q);
    return;
  }
  /* v284 (parte 7b-2): na BACKUP a regra vem do modelo (js/lista-modelo.js) */
  if (typeof SIR_IS_BACKUP !== 'undefined' && SIR_IS_BACKUP && typeof SirLista !== 'undefined' && SirLista.passaTexto) {
    rows.forEach(row => {
      if (row.classList.contains('separator-row')) { row.style.display = q ? 'none' : ''; return; }
      total++;
      const show = SirLista.passaTexto(row.textContent.toLowerCase(), q);
      row.style.display = show ? '' : 'none';
      if (show) visible++;
    });
    if (countEl) countEl.textContent = SirLista.contagemTexto(visible, total, q);
    return;
  }
  rows.forEach(row => {
    if (row.classList.contains('separator-row')) return;
    total++;
    if (!q) { row.style.display = ''; visible++; return; }
    const show = row.textContent.toLowerCase().includes(q);
    row.style.display = show ? '' : 'none';
    if (show) visible++;
  });
  tbody.querySelectorAll('tr.separator-row').forEach(sep => { sep.style.display = q ? 'none' : ''; });
  if (countEl) countEl.textContent = q ? `${visible} de ${total}` : '';
}

function exportModalCSV() {
  const tbody = document.getElementById('modal-tbody');
  if (!tbody) return;
  const rows = Array.from(tbody.querySelectorAll('tr.ticket-row'));
  if (!rows.length) return;
  const esc = v => `"${String(v||'').replace(/"/g,'""')}"`;
  const lines = [['CF','Ticket','Ticket Mãe','Designação','Abertura','SLA','Detalhe','Nota','Status OBS'].map(esc).join(',')];
  rows.forEach(row => {
    lines.push([
      row.querySelector('.cf-tag')?.textContent || '',
      (row.querySelector('.ticket-link')?.textContent || row.dataset.ticket || '').trim(),
      row.dataset.ralMae || '',
      (row.querySelector('.desig-link, td:nth-child(4)')?.textContent || row.children[3]?.textContent || '').trim(),
      row.dataset.abertura || '',
      row.querySelector('.sla-badge')?.textContent.trim() || '',
      row.dataset.extra || '',
      (typeof getTicketNotes === 'function' ? getTicketNotes(row.dataset.identity).map(n => (n.at ? new Date(n.at).toLocaleString('pt-BR') + ' ' : '') + n.t).join(' | ') : (row.querySelector('.obs-text')?.textContent || '')),
      row.querySelector('.btn-obs-trigger')?.textContent.trim() || ''
    ].map(esc).join(','));
  });
  const blob = new Blob(['﻿' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `${(document.getElementById('modal-title')?.textContent || 'tickets').replace(/[^a-z0-9]+/gi,'_')}_${new Date().toLocaleDateString('pt-BR').replace(/\//g,'-')}.csv`;
  document.body.appendChild(a); a.click();
  setTimeout(() => { document.body.removeChild(a); URL.revokeObjectURL(a.href); }, 400);
  showActionToast('CSV exportado');
}

function copyDesignations() {
  const desig = window._sirDesig || '';
  if (!desig) return;
  navigator.clipboard.writeText(desig).then(() => {
    const btn = document.getElementById('copy-desig-btn');
    btn.textContent = 'COPIADO!';
    btn.style.background = '#10b981'; btn.style.color = '#000';
    setTimeout(() => { btn.textContent = 'Copiar Designações'; btn.style.background = ''; btn.style.color = ''; }, 2000);
  });
}
