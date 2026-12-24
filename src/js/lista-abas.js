/* ══════════════════════════════════════════════════════════════
   Tela de tickets: abas RAL | REC | RAL Qualidade + Cards/Lista
   - As abas trocam o tipo mantendo a mesma área (CF, região, total,
     Minhas áreas ou Lixeira).
   - RAL Qualidade usa a mesma tela de RAL/REC: notas, classificação,
     status, copiar, associar, filtro e CSV funcionam igual. No lugar
     do prazo de SLA aparece há quantos dias a RAL está em tela.
   - Cards/Lista: escolha salva neste aparelho ('sir_ticket_view').
   ══════════════════════════════════════════════════════════════ */

const TRASH_KEY = 'LIXO';
const _isH = k => typeof isHfcKey === 'function' && isHfcKey(k);
const _isF = k => typeof isFtthKey === 'function' && isFtthKey(k);   /* v336 */
function listBase(key) { return _isF(key) ? key.slice(FKEY.length) : isQualKey(key) ? key.slice(QKEY.length) : _isH(key) ? key.slice(HKEY.length) : String(key || ''); }
function listKind(key, isRal) { return _isF(key) ? 'ftth' : isQualKey(key) ? 'qual' : _isH(key) ? 'hfc' : (isRal ? 'ral' : 'rec'); }
function isTrashKey(key) { return listBase(key) === TRASH_KEY; }
function listKeyFor(kind, base) { return kind === 'ftth' ? FKEY + base : kind === 'qual' ? QKEY + base : kind === 'hfc' ? HKEY + base : base; }
function currentListKind() { return listKind(appState.currentModalKey, appState.currentModalType === 'ral'); }

let _listLast = null;   /* [chave, isRal, título] da lista aberta */

function openList(kind, base) {
  openModal(listKeyFor(kind, base), kind !== 'rec', kind === 'ftth' ? ftthTitulo(base) : listTitle(kind, base));
}

function _listBar() {
  let bar = document.getElementById('list-bar');
  if (bar) return bar;
  const fb = document.getElementById('modal-filter-bar');
  if (!fb) return null;
  bar = document.createElement('div');
  bar.id = 'list-bar'; bar.className = 'list-bar';
  fb.parentNode.insertBefore(bar, fb);
  bar.addEventListener('click', e => {
    const t = e.target.closest('[data-kind]');
    if (t) { if (!t.classList.contains('on')) openList(t.dataset.kind, listBase(appState.currentModalKey)); return; }
    const v = e.target.closest('[data-view]');
    if (v && !v.classList.contains('on')) {
      setTicketView(v.dataset.view);
      if (typeof saveTableState === 'function')
        saveTableState(appState.currentModalType, appState.currentModalKey, document.getElementById('modal-tbody'));
      if (_listLast) openModal(..._listLast);
    }
  });
  return bar;
}

function renderListBar() {
  const bar = _listBar();
  if (!bar) return;
  const key = appState.currentModalKey, base = listBase(key), kind = currentListKind();
  const hasTabs = modalData.ral[QKEY + base] !== undefined;
  const n = { ral: (modalData.ral[base] || []).filter(it => !it.assoc && !it.ralMae).length, rec: (modalData.rec[base] || []).length, qual: (modalData.ral[QKEY + base] || []).length,
    hfc: typeof HKEY !== 'undefined' ? (modalData.ral[HKEY + base] || []).length : 0,
    ftth: typeof FKEY !== 'undefined' ? (modalData.ral[FKEY + base] || []).length : 0 };
  const tab = (k, label) => `<button type="button" role="tab" data-kind="${k}" class="${kind === k ? 'on' : ''}" aria-selected="${kind === k}"><span class="lt-label">${label}</span> <b>${n[k]}</b></button>`;
  const view = getTicketView();
  bar.innerHTML =
    (hasTabs ? `<div class="v2-seg list-tabs" role="tablist" aria-label="Tipo de ticket">${tab('ral', 'RAL')}${tab('rec', 'REC')}${tab('qual', '<span class="lt-long">RAL </span>Qualidade')}${typeof HKEY !== 'undefined' && modalData.ral[HKEY + base] !== undefined ? tab('hfc', 'HFC') : ''}${typeof FKEY !== 'undefined' && modalData.ral[FKEY + base] !== undefined ? tab('ftth', 'FTTH') : ''}</div>` : '<span></span>') +
    `<span class="list-bar-extra" id="list-bar-extra"></span>` +
    `<div class="v2-seg list-view" role="group" aria-label="Exibir tickets como">
       <button type="button" data-view="cards" class="${view === 'cards' ? 'on' : ''}" title="Exibir os tickets em cards">Cards</button>
       <button type="button" data-view="list" class="${view === 'list' ? 'on' : ''}" title="Exibir os tickets em lista">Lista</button>
     </div>`;
  const th = document.querySelector('#modal-overlay th.sla-col');
  if (th) th.textContent = isTrashKey(key) ? 'Saída' : kind === 'qual' ? 'Em tela' : 'Prazo SLA';
  _botaoTestarRecs(key, base, kind);
  document.dispatchEvent(new CustomEvent('sir-list-bar', { detail: { key, base, kind } }));
}

/* v351: "TESTAR REC’S" no cabeçalho da janela, ao lado de "Copiar Designações" (antes ficava embaixo das abas).
   Na aba REC testa as que estão na tela (busca e filtros valem); nas outras abas, todas as RECs do CF. */
function _botaoTestarRecs(key, base, kind) {
  let b = document.getElementById('btn-testar-recs');
  const copiar = document.getElementById('copy-desig-btn');
  if (!copiar) return;
  if (!b) {
    b = document.createElement('button');
    b.type = 'button'; b.id = 'btn-testar-recs'; b.className = 'btn-testar';
    b.innerHTML = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12h4l3-8 5 16 3-8h5"/></svg><span>TESTAR REC’S</span><b></b>';
    b.title = 'Abre o Critel com as designações de todas as RECs de uma vez';
    b.addEventListener('click', e => {
      e.stopPropagation();
      if (b.dataset.kind === 'rec') testarTodasCritel(document.getElementById('modal-tbody'), 'tr.ticket-row');
      else testarDesignacoesCritel((modalData.rec[b.dataset.base] || []).map(i => i.designacao), 'Nenhuma REC deste CF tem designação para testar');
    });
  }
  /* celular: o cabeçalho não tem espaço, então fica na linha abaixo das abas */
  const linha = window.innerWidth <= 760 ? document.getElementById('list-bar-extra') : null;
  if (linha) linha.appendChild(b); else copiar.after(b);
  b.dataset.kind = kind; b.dataset.base = base;
  const n = new Set((modalData.rec[base] || []).map(i => String(i.designacao || '').trim().toUpperCase()).filter(isLinkableDesig)).size;
  b.querySelector('b').textContent = n;
  b.setAttribute('aria-label', `Testar REC’S no Critel (${n} ${n === 1 ? 'designação' : 'designações'})`);
  b.hidden = isTrashKey(key) || !(modalData.rec[base] || []).some(i => isLinkableDesig(i.designacao));
}

function qualDaysBadge(abertura) {
  const d = typeof calcDiasEmTela === 'function' ? calcDiasEmTela(abertura) : 0;
  return `<span class="sla-badge sla-days${d >= 7 ? ' sla-days-crit' : ''}" title="Há ${d} dia${d === 1 ? '' : 's'} em tela">${d} dia${d === 1 ? '' : 's'}</span>`;
}

document.addEventListener('DOMContentLoaded', () => {
  /* Qualidade: dias em tela no lugar do prazo de SLA */
  const _sla = buildSlaCellHTML;
  buildSlaCellHTML = function (abertura) {
    if (isQualKey(appState.currentModalKey)) return qualDaysBadge(abertura);
    return _sla.apply(this, arguments);
  };

  /* Texto copiado de uma RAL de Qualidade: dias em tela no lugar do SLA */
  const _fmt = formatTicketWA;
  formatTicketWA = function (item) {
    const t = _fmt.apply(this, arguments);
    if (!item || item.extra !== 'QUALIDADE') return t;
    const d = typeof calcDiasEmTela === 'function' ? calcDiasEmTela(item.abertura) : 0;
    return t.split('\n').map(l => l.startsWith('⏳ SLA:') ? `📆 Em tela há ${d} dia${d === 1 ? '' : 's'}` : l).join('\n');
  };

  const _open = openModal;
  openModal = function (dataKey, isRal, title) {
    _listLast = [dataKey, isRal, title];
    const ov = document.getElementById('modal-overlay');
    if (ov) { ov.classList.toggle('is-qual', isQualKey(dataKey)); ov.classList.toggle('is-hfc', _isH(dataKey)); ov.classList.toggle('is-ftth', _isF(dataKey)); ov.classList.toggle('trash-ro', isTrashKey(dataKey)); }
    const r = _open.apply(this, arguments);
    /* Com a tela já aberta: redesenha notas, classificações e (na lixeira) a hora da saída */
    if (typeof _snRefreshOpenModal === 'function') _snRefreshOpenModal();
    renderListBar();
    return r;
  };
});
