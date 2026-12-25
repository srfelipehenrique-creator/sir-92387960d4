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

/* ── v249: velocidade da lixeira ──
   - índice por id (antes cada linha procurava na lista inteira: lento com 2 anos de tickets)
   - gravação no aparelho agrupada e em momento ocioso (antes a lista inteira a cada 2 min)
   - limpeza dos vencidos no máximo 1 vez por hora
   - abre em blocos: os 10 mais recentes de cada tipo (v358; antes 300), com "Mostrar mais" e "Todos";
     a busca da tela procura na lixeira inteira
   - notas/status de quando o ticket saiu não são mais copiados para o armazenamento
     dos tickets em tela (deixava toda gravação de nota mais lenta) */
const TRASH_BLOCO = 10;   /* v358: de 10 em 10 (antes 300), para abrir leve e ler o fechamento técnico só do que está à vista */
let _trashIdx = null, _trashVer = 0, _trashVisCache = null, _trashUltLimpeza = 0;
let _trashLimite = TRASH_BLOCO, _trashBusca = '', _trashTotais = { ral: 0, rec: 0, qual: 0 }, _trashAchados = null, _trashModalSujo = true;
function _trashMudou() { _trashIdx = null; _trashVisCache = null; _trashVer++; _trashModalSujo = true; }
function _trashMapa() {
  if (!_trashIdx) { _trashIdx = new Map(); for (const e of _trash) if (e && e.id) _trashIdx.set(e.id, e); }
  return _trashIdx;
}

function _trashRead(k, d) { try { const v = JSON.parse(localStorage.getItem(k) || 'null'); return v == null ? d : v; } catch (e) { return d; } }
function _trashWrite(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { window._sirIgnora?.(e, 'lixeira:31'); } }
let _trashLoaded = false, _trashDirty = false;
/* Guarda no IndexedDB (cabe muito mais que o localStorage). Até a leitura
   inicial terminar, só marca que precisa salvar — para não apagar o que já estava lá. */
let _trashSaveT = 0;
function _trashSave() {
  if (!_trashLoaded || typeof tx !== 'function') { _trashDirty = true; if (typeof tx !== 'function') _trashWrite(LS_TRASH, _trash); return; }
  /* v249: junta várias alterações seguidas numa gravação só, quando o aparelho estiver livre */
  clearTimeout(_trashSaveT);
  _trashSaveT = setTimeout(() => {
    _trashSaveT = 0;
    if (typeof requestIdleCallback === 'function') requestIdleCallback(_trashSaveAgora, { timeout: 5000 }); else _trashSaveAgora();
  }, 1500);
}
function _trashSaveAgora() {
  tx('snapshots', 'readwrite', st => st.put({ key: 'trash_v1', list: _trash, ts: Date.now() }))
    .then(() => { try { localStorage.removeItem(LS_TRASH); } catch (e) { window._sirIgnora?.(e, 'lixeira:38'); } })
    .catch(() => _trashWrite(LS_TRASH, _trash));
}
function _trashPurge(forcar) {
  /* v249: com prazo de 2 anos, conferir 1 vez por hora basta */
  if (!forcar && Date.now() - _trashUltLimpeza < 3600000) return;
  _trashUltLimpeza = Date.now();
  const cut = Date.now() - TRASH_TTL, n = _trash.length;
  _trash = _trash.filter(e => e && e.id && e.item && e.at > cut);
  if (_trash.length > TRASH_MAX) _trash = _trash.sort((a, b) => b.at - a.at).slice(0, TRASH_MAX);
  if (_trash.length !== n) { _trashMudou(); if (_trashLoaded) _trashSave(); }
}
function _trashLoad() {
  const v = _trashRead(LS_TRASH, []);
  _trash = Array.isArray(v) ? v : [];
  const done = () => {
    _trashLoaded = true; _trashMudou(); _trashPurge(true); if (_trashDirty) _trashSave(); _trashDirty = false;
    if (typeof updateTrashBadge === 'function') updateTrashBadge();
    try { window.dispatchEvent(new CustomEvent('sir:trash-ready')); } catch (e) { window._sirIgnora?.(e, 'lixeira:53'); }
  };
  /* v140: 2 anos guardados — pede ao navegador para não apagar este armazenamento quando faltar espaço */
  try { if (navigator.storage && navigator.storage.persist) navigator.storage.persisted().then(p => p || navigator.storage.persist()).catch(() => {}); } catch (e) { window._sirIgnora?.(e, 'lixeira:56'); }
  if (typeof tx !== 'function') { _trashLoaded = true; _trashMudou(); _trashPurge(true); return; }
  tx('snapshots', 'readonly', st => st.get('trash_v1')).then(rec => {
    const saved = rec && Array.isArray(rec.list) ? rec.list : [];
    const ids = new Set(_trash.map(e => e && e.id));
    if (_trash.length) _trashDirty = true;   /* entrou algo antes da leitura: grava a junção */
    for (const e of saved) if (e && !ids.has(e.id)) { _trash.push(e); ids.add(e.id); }   /* junta com o que já entrou nesta sessão */
    done();
  }).catch(done);
}
function _trashSlim(i) { return { ticket: i.ticket, designacao: i.designacao, extra: i.extra, cfOrigem: i.cfOrigem, abertura: i.abertura || '', ...(i.assoc || i.ralMae ? { vinc: 1 } : {}) }; }   /* v325: vinc = RAL associada a outra (não conta no Resultado) */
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
  let entrou = false;
  if (prev && typeof prev === 'object') {
    const ids = Object.keys(prev), gone = ids.filter(id => !cur.has(id));
    /* Mais da metade sumiu de uma vez: pode ser um arquivo incompleto. Espera
       duas atualizações seguidas antes de aceitar. */
    if (ids.length >= 30 && gone.length > ids.length * 0.5 && _trashBlocked < 2) { _trashBlocked++; return; }
    _trashBlocked = 0;
    const have = _trashMapa(), now = Date.now();
    gone.forEach(id => {
      if (have.has(id) || !prev[id] || !prev[id].item) return;
      const st = appState.ticketStates[id];
      _trash.push({ id, tk: prev[id].tk, item: prev[id].item, st: st ? JSON.parse(JSON.stringify(st)) : null, at: now });
      entrou = true;
    });
    if (entrou) _trashMudou();
  }
  /* voltou para a tela: sai da lixeira (e do servidor, se já estava lá) */
  const voltou = _trash.filter(e => cur.has(e.id) && e.srv).map(e => e.id);
  if (voltou.length) {
    const sy = _trashRead(LS_TRASH_SYNC, {});
    if (sy && sy.email) { sy.del = [...new Set([...(sy.del || []), ...voltou])].slice(-5000); _trashWrite(LS_TRASH_SYNC, sy); }
  }
  let saiu = false;
  const sts = appState.ticketStates;
  for (const id of cur.keys()) {
    if (!_trashMapa().has(id)) continue;
    saiu = true;
    /* voltou para a tela: a nota/status de quando saiu passa a ser gravada normalmente */
    const d = Object.getOwnPropertyDescriptor(sts, id);
    if (d && !d.enumerable) { delete sts[id]; sts[id] = d.value; }
  }
  if (saiu) { _trash = _trash.filter(e => !cur.has(e.id)); _trashMudou(); }
  _trashPurge();
  if (saiu || entrou) _trashSave();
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
      const idx = _trashMapa();   /* v249: índice mantido; refeito só se o _trash mudou */
      for (const e of j.itens || []) {
        if (!e || !e.id || !e.item) continue;
        const l = idx.get(e.id);
        if (l) { l.srv = email; if (!l.st && e.st) l.st = e.st; if (e.at < l.at) l.at = e.at; }
        else if (!(emTela && emTela.has(e.id))) { const n = { id: e.id, tk: e.tk, item: e.item, st: e.st || null, at: e.at, srv: email }; _trash.push(n); idx.set(e.id, n); novos++; _trashMudou(); }
      }
      seq = Math.max(seq, j.seq || 0); mais = !!j.mais;
      _trashSyncSalvar(email, x => { x.seq = Math.max(x.seq || 0, seq); });
    }
    _trashPurge(); if (novos || pend.length) _trashSave();
    if (novos) { updateTrashBadge(); if (trashModeActive()) _trashReabrir(); }
    if (_trash.some(e => e.srv !== email) && pend.length === 3000) _trashSyncAgain = true;   /* ainda falta enviar parte */
  } catch (e) { /* sem servidor ou limite do dia: tenta de novo na próxima atualização */ }
  finally {
    _trashSyncing = false;
    if (_trashSyncAgain) { _trashSyncAgain = false; clearTimeout(_trashSyncT); _trashSyncT = setTimeout(trashSync, 5000); }
  }
}
window.addEventListener('sir:trash-ready', () => setTimeout(trashSync, 2000));
window.addEventListener('online', () => setTimeout(trashSync, 2000));

let _trashTudoAgora = 0;
function trashScope() {
  if (_trashTudoAgora) { if (trashModeActive() || Date.now() - _trashTudoAgora < 1500) return 'all'; _trashTudoAgora = 0; }
  const hasMine = getUserSavedAreas().length > 0;
  if (!hasMine) return 'all';
  try { return localStorage.getItem(LS_TRASH_SCOPE) === 'all' ? 'all' : 'mine'; } catch (e) { return 'mine'; }
}
function _trashVisible() {
  const areas = getUserSavedAreas(), sc = trashScope(), chave = _trashVer + '|' + sc + '|' + areas.join(',');
  if (_trashVisCache && _trashVisCache.chave === chave) return _trashVisCache.lista;
  const set = new Set(areas);
  const lista = sc === 'mine' ? _trash.filter(e => set.has(e.item.cfOrigem)) : _trash;
  _trashVisCache = { chave, lista };
  return lista;
}
function trashEntry(id) { return _trashMapa().get(id) || null; }

/* Listas da lixeira para a tela de tickets (chave 'LIXO') */
function _trashCombina(e, q) {
  const i = e.item || {};
  return (String(i.ticket || '') + ' ' + (i.designacao || '') + ' ' + (i.extra || '') + ' ' + (i.cfOrigem || '')).toLowerCase().includes(q);
}
/* v249: em blocos — os mais recentes primeiro; com busca, procura na lixeira inteira */
function buildTrashModalData() {
  const vis = _trashVisible();
  const q = _trashBusca.length >= 3 ? _trashBusca.toLowerCase() : '';
  const ord = vis.slice().sort((a, b) => b.at - a.at);
  const por = { ral: [], rec: [], qual: [] }, tot = { ral: 0, rec: 0, qual: 0 }, ach = { ral: 0, rec: 0, qual: 0 };
  for (const e of ord) {
    if (!por[e.tk]) continue;
    tot[e.tk]++;
    if (q && !_trashCombina(e, q)) continue;
    ach[e.tk]++;
    if (por[e.tk].length < _trashLimite) por[e.tk].push(e);
  }
  _trashTotais = tot; _trashAchados = q ? ach : null;
  modalData.ral[TRASH_KEY] = por.ral.map(e => e.item);
  modalData.rec[TRASH_KEY] = por.rec.map(e => e.item);
  modalData.ral[QKEY + TRASH_KEY] = por.qual.map(e => e.item);
  /* Notas, classificação e status de quando o ticket saiu — só dos que vão aparecer, e sem
     entrar na gravação dos tickets em tela (propriedade não enumerável: JSON.stringify ignora) */
  const sts = appState.ticketStates;
  for (const k of ['ral', 'rec', 'qual']) for (const e of por[k]) {
    if (!e.st || Object.prototype.hasOwnProperty.call(sts, e.id)) continue;
    try { Object.defineProperty(sts, e.id, { value: { ...e.st }, enumerable: false, configurable: true, writable: true }); } catch (err) { window._sirIgnora?.(err, 'lixeira:st'); }
  }
  _trashModalSujo = false;
}
/* Redesenha a lixeira aberta mantendo a rolagem e o texto da busca */
function _trashReabrir() {
  if (!trashModeActive()) return;
  const sc = document.getElementById('modal-body-scroll'), y = sc ? sc.scrollTop : 0;
  const inp = document.getElementById('modal-filter-input'), txt = inp ? inp.value : '', foco = inp && document.activeElement === inp;
  buildTrashModalData();
  openList(currentListKind(), TRASH_KEY);
  const inp2 = document.getElementById('modal-filter-input');
  if (inp2 && txt) { inp2.value = txt; if (typeof filterModalTable === 'function') filterModalTable(); }
  if (inp2 && foco) { inp2.focus(); try { inp2.setSelectionRange(txt.length, txt.length); } catch (e) { window._sirIgnora?.(e, 'lixeira:foco'); } }
  if (sc && y) sc.scrollTop = y;
}

/* v372: RAL e REC que saíram da tela há pouco, para o letreiro (mais recentes primeiro) */
let _trashRec = null;
function trashRecentes(ms, max, areas) {
  const chave = _trashVer + '|' + Math.floor(Date.now() / 60000) + '|' + (areas ? areas.join(',') : '');
  if (_trashRec && _trashRec.chave === chave) return _trashRec.lista;
  const corte = Date.now() - ms, set = areas ? new Set(areas) : null;
  const lista = _trash.filter(e => e && e.item && e.at > corte && (e.tk === 'ral' || e.tk === 'rec') && (!set || set.has(e.item.cfOrigem))).sort((a, b) => b.at - a.at).slice(0, max);
  _trashRec = { chave, lista };
  return lista;
}
/* abre a Lixeira já no ticket tocado no letreiro */
function openTrashTicket(id) {
  const e = trashEntry(id); if (!e) return false;
  if (trashScope() === 'mine' && !getUserSavedAreas().includes(e.item.cfOrigem)) _trashTudoAgora = Date.now();   /* só nesta abertura: a escolha salva não muda */
  _trashPurge(); _trashLimite = TRASH_BLOCO; _trashBusca = String(e.item.ticket || '');
  buildTrashModalData(); openList(e.tk, TRASH_KEY);
  setTimeout(() => {
    const f = document.getElementById('modal-filter-input');
    if (f && trashModeActive()) { f.value = _trashBusca; if (typeof filterModalTable === 'function') filterModalTable(); }
  }, 120);
  return true;
}

let _trashVerTela = -1;
function updateTrashBadge() {
  if (_trashVerTela !== _trashVer) { _trashVerTela = _trashVer; setTimeout(() => { try { window.SirNetflix?.renderHero(); } catch (e) { window._sirIgnora?.(e, 'lixeira:hero'); } }, 0); }
  const n = _trashVisible().length;
  document.querySelectorAll('.trash-count').forEach(b => { b.textContent = n > 99 ? '99+' : n; b.hidden = !n; });
}

function trashModeActive() {
  const ov = document.getElementById('modal-overlay');
  return !!(ov && ov.classList.contains('active') && isTrashKey(appState.currentModalKey));
}

function openTrash(kind) {
  _trashTudoAgora = 0;
  _trashPurge();
  _trashLimite = TRASH_BLOCO; _trashBusca = '';
  buildTrashModalData();
  updateTrashBadge();
  const n = _trashTotais;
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
  /* v289 (7c-4): com as linhas do React, o desenho passa pelo React (window.SirDecor.lixeira) */
  const reactRows = [...tb.querySelectorAll('tr.ticket-row')].filter(r => typeof _tbLinhaDoReact === 'function' && _tbLinhaDoReact(r));
  if (reactRows.length) _tbDecorar('lixeira', reactRows);
  tb.querySelectorAll('tr.ticket-row').forEach(row => { if (!reactRows.includes(row)) _trashDecorarLinha(row); });
  const empty = tb.querySelector('.empty-state');
  if (empty) empty.textContent = 'Nenhum ticket deste tipo saiu da tela nos últimos 2 anos.';
}
(window.SirDecor = window.SirDecor || {}).lixeira = tr => { if (trashModeActive()) _trashDecorarLinha(tr); };
function _trashDecorarLinha(row) {
  const e = trashEntry(row.dataset.identity), cell = row.querySelector('td.sla-col');
  if (!e || !cell) return;
  let m = cell.querySelector('.trash-meta');
  if (!m) { m = document.createElement('div'); m.className = 'trash-meta'; const b = cell.querySelector('.sla-badge'); if (b) b.insertAdjacentElement('afterend', m); else cell.prepend(m); }
  m.innerHTML = `${_trashWhen(e.at)}<br>apaga em ${_trashLeft(e.at)}`;
  m.title = 'Quando saiu da tela e em quanto tempo será apagado da lixeira';
  if (typeof fecDecorarLinha === 'function') fecDecorarLinha(row, e, cell, m);   /* v356: dentro ou fora do SLA */
}

document.addEventListener('DOMContentLoaded', () => {
  _trashLoad();
  updateTrashBadge();

  /* Detecta as saídas a cada atualização (não vale para o modo offline) */
  const _odr = onDataReady;
  onDataReady = function (ralRes, recRes, ralText, recText) {
    const r = _odr.apply(this, arguments);
    try {
      if (ralText && recText && !window._sirReproc) trashTrack();
      /* v249: a lista da lixeira só é montada quando ela está aberta (ou ao abrir) */
      if (trashModeActive()) buildTrashModalData(); else _trashModalSujo = true;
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
    /* v249: abas com o total real; botões para carregar o próximo bloco */
    const bar = document.getElementById('list-bar');
    if (bar) bar.querySelectorAll('.list-tabs [data-kind]').forEach(t => { const b = t.querySelector('b'); if (b && _trashTotais[t.dataset.kind] != null) b.textContent = _trashTotais[t.dataset.kind]; });
    const kind = ev.detail.kind, tot = (_trashAchados || _trashTotais)[kind] || 0;   /* v358: na pesquisa, conta só o que foi encontrado */
    const mostrados = ((kind === 'qual' ? modalData.ral[QKEY + TRASH_KEY] : modalData[kind === 'rec' ? 'rec' : 'ral'][TRASH_KEY]) || []).length;
    const blocos = mostrados < tot
      ? `<span class="trash-more">Mostrando ${mostrados} de ${tot}${_trashAchados ? ' encontrados' : ''} · <button type="button" class="trash-more-btn" data-tmais="1">Mostrar mais ${Math.min(TRASH_BLOCO, tot - mostrados)}</button> <button type="button" class="trash-more-btn" data-ttodos="1">Todos</button></span>`
      : '';
    box.innerHTML =
      (hasMine ? `<div class="v2-seg trash-scope" role="group" aria-label="Áreas">
         <button type="button" data-tscope="mine" class="${sc === 'mine' ? 'on' : ''}">Minhas áreas</button>
         <button type="button" data-tscope="all" class="${sc === 'all' ? 'on' : ''}">Todas</button>
       </div>` : '') +
      (typeof fecResumoHTML === 'function' ? fecResumoHTML(ev.detail.kind) : '') +
      `<span class="trash-note">Somente consulta e cópia · cada ticket fica 2 anos (salvo na sua conta)</span>` + blocos;
  });
  /* v249: "Mostrar mais" / "Todos" (fase de captura: a janela de tickets barra a propagação do clique) */
  document.addEventListener('click', e => {
    const m = e.target.closest && e.target.closest('#list-bar [data-tmais], #list-bar [data-ttodos]');
    if (!m) return;
    _trashLimite = m.dataset.ttodos ? Infinity : _trashLimite + TRASH_BLOCO;
    _trashReabrir();
  }, true);
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('#list-bar [data-tscope]');
    if (!b || b.classList.contains('on')) return;
    try { localStorage.setItem(LS_TRASH_SCOPE, b.dataset.tscope); } catch (err) { window._sirIgnora?.(err, 'lixeira:325'); }
    openTrash(currentListKind());
  });

  /* v249: busca na lixeira inteira (não só no bloco carregado), a partir de 3 letras */
  let _trashBuscaT = 0;
  document.addEventListener('input', e => {
    if (!e.target || e.target.id !== 'modal-filter-input' || !trashModeActive()) return;
    clearTimeout(_trashBuscaT);
    _trashBuscaT = setTimeout(() => {
      const v = (e.target.value || '').trim();
      const antes = _trashBusca.length >= 3 ? _trashBusca : '';
      const agora = v.length >= 3 ? v : '';
      if (antes === agora) return;
      const tudoCarregado = ['ral', 'rec', 'qual'].every(k => {
        const arr = (k === 'qual' ? modalData.ral[QKEY + TRASH_KEY] : modalData[k === 'rec' ? 'rec' : 'ral'][TRASH_KEY]) || [];
        return arr.length >= (_trashTotais[k] || 0);
      });
      _trashBusca = v; _trashLimite = TRASH_BLOCO;
      if (tudoCarregado && !antes) return;   /* já está tudo na tela: o filtro normal resolve */
      _trashReabrir();
    }, 350);
  });

  setInterval(() => { if (document.hidden) return; _trashPurge(); updateTrashBadge(); if (trashModeActive()) trashDecorate(); }, 60000);
  /* v249: grava a lixeira pendente antes de fechar/esconder o app */
  document.addEventListener('visibilitychange', () => { if (document.hidden && _trashSaveT) { clearTimeout(_trashSaveT); _trashSaveT = 0; if (_trashLoaded) _trashSaveAgora(); } });
});
