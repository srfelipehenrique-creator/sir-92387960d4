/* ══════════════════════════════════════════════════════════════
   Lixeira — tickets que saíram da tela dos CFs
   - A cada atualização compara a tela atual com a anterior: o ticket
     (RAL, REC ou RAL de Qualidade) que sumiu vai para a lixeira com as
     notas, a classificação e o status que tinha naquele momento.
   - Abre pelo botão da lixeira ao lado de "Minhas Áreas", na mesma tela
     de tickets (cards ou lista), só para consulta: não dá para adicionar,
     editar ou excluir notas, nem mudar classificação/status. Só copiar.
   - Cada ticket é apagado 2 anos depois de entrar na lixeira (v140; antes 60 dias, e 24h até a v51).
     Se o ticket voltar para a tela, sai da lixeira.
   - Fica guardada neste aparelho, no banco do navegador (IndexedDB, 'trash_v1'),
     e o SIR pede ao navegador armazenamento persistente para não ser apagado sozinho;
     a cópia antiga do localStorage é migrada.
   - v141: com conta, a lixeira também fica no servidor (rota /lixeira, uma por
     pessoa, 2 anos). Cada aparelho envia o que entrou e o que voltou para a tela
     e baixa só o que mudou desde a última vez. Trocar de aparelho ou limpar o
     navegador não perde mais a lixeira.
   ══════════════════════════════════════════════════════════════ */

const LS_TRASH       = 'sir_trash_v1';
const LS_TRASH_LAST  = 'sir_trash_last_v1';
const LS_TRASH_SCOPE = 'sir_trash_scope';     // 'mine' | 'all'
const LS_TRASH_SYNC  = 'sir_trash_sync_v1';   // v141: { email, seq, del: [ids] } — sincronia com o servidor
const TRASH_TTL      = 730 * 24 * 3600 * 1000; /* v140: 2 anos */
const TRASH_MAX      = 150000;                  /* teto de segurança do armazenamento do aparelho (≈ 2 anos de tickets) */

let _trash = [];          /* [{ id, tk: 'ral'|'rec'|'qual', item, st, at }] */
let _trashBlocked = 0;

function _trashRead(k, d) { try { const v = JSON.parse(localStorage.getItem(k) || 'null'); return v == null ? d : v; } catch (e) { return d; } }
function _trashWrite(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { window._sirIgnora?.(e, 'lixeira:31'); } }
let _trashLoaded = false, _trashDirty = false;
/* Guarda no IndexedDB (cabe muito mais que o localStorage). Até a leitura
   inicial terminar, só marca que precisa salvar — para não apagar o que já estava lá. */
function _trashSave() {
  if (!_trashLoaded || typeof tx !== 'function') { _trashDirty = true; if (typeof tx !== 'function') _trashWrite(LS_TRASH, _trash); return; }
  tx('snapshots', 'readwrite', st => st.put({ key: 'trash_v1', list: _trash, ts: Date.now() }))
    .then(() => { try { localStorage.removeItem(LS_TRASH); } catch (e) { window._sirIgnora?.(e, 'lixeira:38'); } })
    .catch(() => _trashWrite(LS_TRASH, _trash));
}
function _trashPurge() {
  const cut = Date.now() - TRASH_TTL, n = _trash.length;
  _trash = _trash.filter(e => e && e.id && e.item && e.at > cut);
  if (_trash.length > TRASH_MAX) _trash = _trash.sort((a, b) => b.at - a.at).slice(0, TRASH_MAX);
  if (_trash.length !== n && _trashLoaded) _trashSave();
}
function _trashLoad() {
  const v = _trashRead(LS_TRASH, []);
  _trash = Array.isArray(v) ? v : [];
  const done = () => {
    _trashLoaded = true; _trashPurge(); if (_trashDirty || _trash.length) _trashSave(); _trashDirty = false;
    if (typeof updateTrashBadge === 'function') updateTrashBadge();
    try { window.dispatchEvent(new CustomEvent('sir:trash-ready')); } catch (e) { window._sirIgnora?.(e, 'lixeira:53'); }
  };
  /* v140: 2 anos guardados — pede ao navegador para não apagar este armazenamento quando faltar espaço */
  try { if (navigator.storage && navigator.storage.persist) navigator.storage.persisted().then(p => p || navigator.storage.persist()).catch(() => {}); } catch (e) { window._sirIgnora?.(e, 'lixeira:56'); }
  if (typeof tx !== 'function') { _trashLoaded = true; _trashPurge(); return; }
  tx('snapshots', 'readonly', st => st.get('trash_v1')).then(rec => {
    const saved = rec && Array.isArray(rec.list) ? rec.list : [];
    const ids = new Set(_trash.map(e => e && e.id));
    for (const e of saved) if (e && !ids.has(e.id)) { _trash.push(e); ids.add(e.id); }   /* junta com o que já entrou nesta sessão */
    done();
  }).catch(done);
}
function _trashSlim(i) { return { ticket: i.ticket, designacao: i.designacao, extra: i.extra, cfOrigem: i.cfOrigem, abertura: i.abertura || '' }; }
function getTrashItemsFor(tk, cf) {
  if (!Array.isArray(_trash) || !_trash.length) return [];
  const out = [];
  for (const e of _trash) {
    if (!e || e.tk !== tk || !e.item) continue;
    if (cf && e.item.cfOrigem !== cf) continue;
    out.push(e.item);
  }
  return out;
}
function _trashIdTk(tk) { return tk === 'rec' ? 'rec' : 'ral'; }
/* v152 — entradas da Lixeira com a hora de saída da tela (at), para o relatório gerencial
   (saída da tela usada como aproximação do fechamento). */
window.trashEntries = function () { return Array.isArray(_trash) ? _trash.slice() : []; };

/* Tudo o que está em tela agora: identidade → { tk, item } */
function _trashCurrent() {
  const cur = new Map();
  ['ral', 'rec'].forEach(tk => (modalData[tk]['ALL'] || []).forEach(i => cur.set(makeIdentity(tk, i), { tk, item: _trashSlim(i) })));
  _qualAll().forEach(i => cur.set(makeIdentity('ral', i), { tk: 'qual', item: i }));
  return cur;
}

function trashTrack() {
  const cur = _trashCurrent();
  if (!cur.size) return;                       /* fonte vazia ou com erro: não mexe */
  const prev = _trashRead(LS_TRASH_LAST, null);
  if (prev && typeof prev === 'object') {
    const ids = Object.keys(prev), gone = ids.filter(id => !cur.has(id));
    /* Mais da metade sumiu de uma vez: pode ser um arquivo incompleto. Espera
       duas atualizações seguidas antes de aceitar. */
    if (ids.length >= 30 && gone.length > ids.length * 0.5 && _trashBlocked < 2) { _trashBlocked++; return; }
    _trashBlocked = 0;
    const have = new Set(_trash.map(e => e.id)), now = Date.now();
    gone.forEach(id => {
      if (have.has(id) || !prev[id] || !prev[id].item) return;
      const st = appState.ticketStates[id];
      _trash.push({ id, tk: prev[id].tk, item: prev[id].item, st: st ? JSON.parse(JSON.stringify(st)) : null, at: now });
    });
  }
  /* voltou para a tela: sai da lixeira (e do servidor, se já estava lá) */
  const voltou = _trash.filter(e => cur.has(e.id) && e.srv).map(e => e.id);
  if (voltou.length) {
    const sy = _trashRead(LS_TRASH_SYNC, {});
    if (sy && sy.email) { sy.del = [...new Set([...(sy.del || []), ...voltou])].slice(-5000); _trashWrite(LS_TRASH_SYNC, sy); }
  }
  _trash = _trash.filter(e => !cur.has(e.id));
  _trashPurge();
  _trashSave();
  const last = {};
  cur.forEach((v, id) => { last[id] = v; });
  _trashWrite(LS_TRASH_LAST, last);
  clearTimeout(_trashSyncT); _trashSyncT = setTimeout(trashSync, 3000);
}

/* ── v141: sincronia com o servidor ── */
let _trashSyncing = false, _trashSyncAgain = false, _trashSyncT = 0;
function _trashSessao() {
  const s = typeof sirSessao === 'function' ? sirSessao() : null;
  return s && s.usuario && s.token && typeof SIR_PUSH_URL === 'string' && navigator.onLine ? s : null;
}
async function _trashApi(s, op, extra) {
  const r = await fetch(SIR_PUSH_URL.replace(/\/+$/, '') + '/lixeira', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ key: s.token, op, ...extra }) });
  if (!r.ok) throw new Error('lixeira ' + r.status);
  return r.json();
}
/* lê de novo antes de gravar: o trashTrack pode ter posto ids em 'del' no meio da sincronia */
function _trashSyncSalvar(email, mudar) {
  const atual = _trashRead(LS_TRASH_SYNC, {});
  const sy = atual && atual.email === email ? atual : { email, seq: 0, del: [] };
  mudar(sy); _trashWrite(LS_TRASH_SYNC, sy); return sy;
}
async function trashSync() {
  const s = _trashSessao();
  if (!_trashLoaded || !s) return;
  if (_trashSyncing) { _trashSyncAgain = true; return; }
  _trashSyncing = true;
  try {
    const email = s.usuario.email;
    let sy = _trashSyncSalvar(email, () => {});   /* outra conta neste aparelho: começa do zero para ela */
    /* 1. o que voltou para a tela sai do servidor */
    while ((sy.del || []).length) {
      const lote = sy.del.slice(0, 1000);
      await _trashApi(s, 'del', { ids: lote });
      sy = _trashSyncSalvar(email, x => { x.del = (x.del || []).filter(id => !lote.includes(id)); });
    }
    /* 2. envia o que ainda não está no servidor (até 3.000 por vez; o resto vai na próxima) */
    const pend = _trash.filter(e => e.srv !== email).slice(0, 3000);
    for (let i = 0; i < pend.length; i += 300) {
      const parte = pend.slice(i, i + 300);
      await _trashApi(s, 'add', { itens: parte.map(e => ({ id: e.id, tk: e.tk, item: e.item, st: e.st || null, at: e.at })) });
      parte.forEach(e => { e.srv = email; });
      /* voltou para a tela enquanto enviava: tira do servidor também */
      const atuais = new Set(_trash.map(e => e.id)), sumiram = parte.filter(e => !atuais.has(e.id)).map(e => e.id);
      if (sumiram.length) _trashSyncSalvar(email, x => { x.del = [...new Set([...(x.del || []), ...sumiram])]; });
    }
    /* 3. baixa só o que mudou desde a última vez */
    let emTela = null; try { emTela = _trashCurrent(); } catch (e) { window._sirIgnora?.(e, 'lixeira:163'); }
    let mais = true, novos = 0, seq = sy.seq || 0;
    while (mais) {
      const j = await _trashApi(s, 'list', { desde: seq });
      const idx = new Map(_trash.map(e => [e.id, e]));   /* refeito a cada página: o _trash pode ter mudado */
      for (const e of j.itens || []) {
        if (!e || !e.id || !e.item) continue;
        const l = idx.get(e.id);
        if (l) { l.srv = email; if (!l.st && e.st) l.st = e.st; if (e.at < l.at) l.at = e.at; }
        else if (!(emTela && emTela.has(e.id))) { const n = { id: e.id, tk: e.tk, item: e.item, st: e.st || null, at: e.at, srv: email }; _trash.push(n); idx.set(e.id, n); novos++; }
      }
      seq = Math.max(seq, j.seq || 0); mais = !!j.mais;
      _trashSyncSalvar(email, x => { x.seq = Math.max(x.seq || 0, seq); });
    }
    _trashPurge(); _trashSave();
    if (novos) updateTrashBadge();
    if (_trash.some(e => e.srv !== email) && pend.length === 3000) _trashSyncAgain = true;   /* ainda falta enviar parte */
  } catch (e) { /* sem servidor ou limite do dia: tenta de novo na próxima atualização */ }
  finally {
    _trashSyncing = false;
    if (_trashSyncAgain) { _trashSyncAgain = false; clearTimeout(_trashSyncT); _trashSyncT = setTimeout(trashSync, 5000); }
  }
}
window.addEventListener('sir:trash-ready', () => setTimeout(trashSync, 2000));
window.addEventListener('online', () => setTimeout(trashSync, 2000));

function trashScope() {
  const hasMine = getUserSavedAreas().length > 0;
  if (!hasMine) return 'all';
  try { return localStorage.getItem(LS_TRASH_SCOPE) === 'all' ? 'all' : 'mine'; } catch (e) { return 'mine'; }
}
function _trashVisible() {
  const areas = getUserSavedAreas();
  return trashScope() === 'mine' ? _trash.filter(e => areas.includes(e.item.cfOrigem)) : _trash;
}
function trashEntry(id) { return _trash.find(e => e.id === id) || null; }

/* Listas da lixeira para a tela de tickets (chave 'LIXO') */
function buildTrashModalData() {
  const list = _trashVisible();
  modalData.ral[TRASH_KEY] = list.filter(e => e.tk === 'ral').map(e => e.item);
  modalData.rec[TRASH_KEY] = list.filter(e => e.tk === 'rec').map(e => e.item);
  modalData.ral[QKEY + TRASH_KEY] = list.filter(e => e.tk === 'qual').map(e => e.item);
  /* Notas, classificação e status de quando o ticket saiu */
  list.forEach(e => { if (e.st && !appState.ticketStates[e.id]) appState.ticketStates[e.id] = { ...e.st, ts: Date.now() }; });
}

function updateTrashBadge() {
  const n = _trashVisible().length;
  document.querySelectorAll('.trash-count').forEach(b => { b.textContent = n > 99 ? '99+' : n; b.hidden = !n; });
}

function trashModeActive() {
  const ov = document.getElementById('modal-overlay');
  return !!(ov && ov.classList.contains('active') && isTrashKey(appState.currentModalKey));
}

function openTrash(kind) {
  _trashPurge();
  buildTrashModalData();
  updateTrashBadge();
  const n = { ral: modalData.ral[TRASH_KEY].length, rec: modalData.rec[TRASH_KEY].length, qual: modalData.ral[QKEY + TRASH_KEY].length };
  const k = kind || ['ral', 'rec', 'qual'].find(x => n[x]) || 'ral';
  openList(k, TRASH_KEY);
}

function _trashWhen(ts) {
  return new Date(ts).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: '2-digit', hour: '2-digit', minute: '2-digit' }).replace(',', '');
}
function _trashLeft(at) {
  const ms = Math.max(0, at + TRASH_TTL - Date.now());
  const d = Math.floor(ms / 86400000), h = Math.floor((ms % 86400000) / 3600000), m = Math.floor((ms % 3600000) / 60000);
  if (d >= 60) { const meses = Math.floor(d / 30); return `${meses} meses`; }   /* v140 */
  if (d > 0) return `${d}d ${h}h`;
  return h > 0 ? `${h}h${String(m).padStart(2, '0')}` : `${m} min`;
}

/* Em cada ticket da lixeira: quando saiu e quando será apagado */
function trashDecorate() {
  if (!trashModeActive()) return;
  const tb = document.getElementById('modal-tbody');
  if (!tb) return;
  tb.querySelectorAll('tr.ticket-row').forEach(row => {
    const e = trashEntry(row.dataset.identity), cell = row.querySelector('td.sla-col');
    if (!e || !cell) return;
    let m = cell.querySelector('.trash-meta');
    if (!m) { m = document.createElement('div'); m.className = 'trash-meta'; const b = cell.querySelector('.sla-badge'); if (b) b.insertAdjacentElement('afterend', m); else cell.prepend(m); }
    m.innerHTML = `${_trashWhen(e.at)}<br>apaga em ${_trashLeft(e.at)}`;
    m.title = 'Quando saiu da tela e em quanto tempo será apagado da lixeira';
  });
  const empty = tb.querySelector('.empty-state');
  if (empty) empty.textContent = 'Nenhum ticket deste tipo saiu da tela nos últimos 2 anos.';
}

document.addEventListener('DOMContentLoaded', () => {
  _trashLoad();
  updateTrashBadge();

  /* Detecta as saídas a cada atualização (não vale para o modo offline) */
  const _odr = onDataReady;
  onDataReady = function (ralRes, recRes, ralText, recText) {
    const r = _odr.apply(this, arguments);
    try {
      if (ralText && recText) trashTrack();
      buildTrashModalData();
      updateTrashBadge();
    } catch (e) { console.warn('lixeira:', e && e.message); }
    return r;
  };

  const _lt = listTitle;
  listTitle = function (kind, base) {
    if (base !== TRASH_KEY) return _lt.apply(this, arguments);
    return `Lixeira · ${kind === 'qual' ? 'RAL Qualidade' : kind.toUpperCase()}`;
  };

  /* No lugar do SLA: "Saiu da tela" */
  const _sla = buildSlaCellHTML;
  buildSlaCellHTML = function () {
    if (isTrashKey(appState.currentModalKey)) return '<span class="sla-badge sla-out" title="Saiu da tela">Saiu</span>';
    return _sla.apply(this, arguments);
  };
  const _rat = renderAllTicketTags;
  renderAllTicketTags = function () { const r = _rat.apply(this, arguments); trashDecorate(); return r; };

  /* Somente leitura: nada de notas, classificação, status ou associação */
  const _no = notesOp;
  notesOp = function () { if (trashModeActive()) return Promise.resolve(); return _no.apply(this, arguments); };
  const _pts = persistTicketState;
  persistTicketState = function () { if (trashModeActive()) return; return _pts.apply(this, arguments); };
  const ov = document.getElementById('modal-overlay');
  if (ov) ov.addEventListener('contextmenu', e => { if (trashModeActive()) { e.stopPropagation(); } }, true);

  /* Texto copiado: como o ticket estava ao sair, com a hora da saída no lugar do SLA */
  const _fmt = formatTicketWA;
  formatTicketWA = function (item, isRal) {
    const t = _fmt.apply(this, arguments);
    if (!trashModeActive() || !item) return t;
    const e = trashEntry(makeIdentity(isRal ? 'ral' : 'rec', item));
    if (!e) return t;
    const out = `✅ Saiu da tela: ${_trashWhen(e.at)}`;
    let done = false;
    const L = t.split('\n').map(l => (l.startsWith('⏳ SLA:') || l.startsWith('📆 Em tela')) ? (done = true, out) : l);
    if (!done) L.push(out);
    return L.join('\n');
  };

  /* Barra da tela de tickets: escopo (Minhas áreas / Todas) e aviso de somente leitura */
  document.addEventListener('sir-list-bar', ev => {
    const box = document.getElementById('list-bar-extra');
    if (!box || ev.detail.base !== TRASH_KEY) return;
    const hasMine = getUserSavedAreas().length > 0, sc = trashScope();
    box.innerHTML =
      (hasMine ? `<div class="v2-seg trash-scope" role="group" aria-label="Áreas">
         <button type="button" data-tscope="mine" class="${sc === 'mine' ? 'on' : ''}">Minhas áreas</button>
         <button type="button" data-tscope="all" class="${sc === 'all' ? 'on' : ''}">Todas</button>
       </div>` : '') +
      `<span class="trash-note">Somente consulta e cópia · cada ticket fica 2 anos (salvo na sua conta)</span>`;
  });
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('#list-bar [data-tscope]');
    if (!b || b.classList.contains('on')) return;
    try { localStorage.setItem(LS_TRASH_SCOPE, b.dataset.tscope); } catch (err) { window._sirIgnora?.(err, 'lixeira:325'); }
    openTrash(currentListKind());
  });

  setInterval(() => { if (document.hidden) return; _trashPurge(); updateTrashBadge(); if (trashModeActive()) trashDecorate(); }, 60000);
});
