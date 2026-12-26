/* ══════════════════════════════════════════════════════════════
   Layout v2 — painel compacto (notebook) + inbox lateral
   Substitui apenas a renderização do grid. Dados, modal, inbox
   e ferramentas continuam usando o código original.
   Alternância Painel/Grafana (antes Novo/Clássico) salva em localStorage ('sir_layout').
   ══════════════════════════════════════════════════════════════ */


/* v67: preferências lidas e gravadas pelo SirStore (js/store.js) */
function getLayout() { return SirStore.get('layout'); }
/* Com áreas salvas, o padrão é mostrar só elas (em qualquer aparelho) */
function getV2Scope() { return SirStore.get('scope'); }

/* Ao aplicar "Minhas Áreas", o painel passa a mostrar só elas.
   As demais voltam quando você clicar em "Todas as áreas". */
if (typeof saveSettings === 'function') {
  const _saveSettingsOrig = saveSettings;
  saveSettings = function (onSaved) {
    return _saveSettingsOrig(function () {
      if (getUserSavedAreas().length) SirStore.set('scope', 'mine');
      if (onSaved) onSaved();
    });
  };
}

/* Lista de tickets em cartões ou em lista (tabela).
   Você escolhe na própria tela de tickets ('sir_ticket_view'); sem escolha,
   vale o padrão: cartões no layout novo e no celular. */
function getTicketView() {
  const v = SirStore.get('ticketView');
  if (v === 'cards' || v === 'list') return v;
  const narrow = !!(window.matchMedia && matchMedia('(max-width: 640px)').matches);
  return (getLayout() === 'v2' || narrow) ? 'cards' : 'list';
}
function setTicketView(v) { SirStore.set('ticketView', v === 'list' ? 'list' : 'cards'); }
function useTicketCards() { return getTicketView() === 'cards'; }
if (typeof openModal === 'function') {
  const _openModalOrig = openModal;
  openModal = function () {
    const ov = document.getElementById('modal-overlay');
    if (ov) ov.classList.toggle('v2-cards', useTicketCards());
    return _openModalOrig.apply(this, arguments);
  };
}

/* Guarda a renderização original para o modo clássico */
const _renderDashboardClassic = renderDashboard;

/* v69: cores e escape ficam nos componentes (js/componentes/celula.js) */
const _sev = SirUI.sevCF, _sevTotal = SirUI.sevTotal, _q = SirUI.js;

function _v2Cell(tk, cf, val, delta) {
  return SirUI.celula({ tipo: tk, cf, valor: val, delta, titulo: _cfTitle(tk, cf) });
}

/* ── RALs de Qualidade por área ──
   Ficam em modalData.ral com a chave 'Q:<área>' (ex.: 'Q:BX1', 'Q:ALL'),
   assim a tela de tickets é a mesma de RAL/REC: notas, classificação,
   status, copiar, associar, filtro e CSV funcionam igual. */
const QKEY = 'Q:';
function isQualKey(k) { return typeof k === 'string' && k.startsWith(QKEY); }
function _isCfKey(k) { return Object.values(REGIONS).some(cfs => k in cfs); }
function _qualAll() {
  return (typeof qualidadeItems !== 'undefined' ? qualidadeItems : []).map(i => ({
    ticket: i.ticket, designacao: i.designacao, extra: 'QUALIDADE', cfOrigem: i.cfOrigem, abertura: i.abertura || ''
  }));
}
function buildQualModalData(areas) {
  const all = _qualAll();
  const by = cfs => all.filter(i => cfs.includes(i.cfOrigem));
  for (const [rn, cfs] of Object.entries(REGIONS)) {
    const keys = Object.keys(cfs);
    keys.forEach(cf => { modalData.ral[QKEY + cf] = by([cf]); });
    modalData.ral[QKEY + rn] = by(keys);
  }
  modalData.ral[QKEY + 'ALL'] = all;
  modalData.ral[QKEY + 'MY_AREAS_V2'] = by(Array.isArray(areas) ? areas : []);
}
function qualCount(key) { return (modalData.ral[QKEY + key] || []).length; }

/* Título da tela de tickets para cada tipo (ral | rec | qual) e área */
function listTitle(kind, base) {
  if (kind === 'hfc') {   /* v102 */
    if (_isCfKey(base)) { const nm = CF_NAMES[base]; return `HFC em tela no CF ${base}${nm ? ' - ' + nm : ''}`; }
    return `HFC · ${base === 'ALL' ? 'Total RRE' : base === 'MY_AREAS_V2' ? 'Minhas áreas' : base}`;
  }
  if (_isCfKey(base)) {
    if (kind !== 'qual') return _cfTitle(kind, base);
    const name = CF_NAMES[base];
    return `RAL's de Qualidade em tela no CF ${base}${name ? ' - ' + name : ''}`;
  }
  const label = base === 'ALL' ? 'Total RRE' : base === 'MY_AREAS_V2' ? 'Minhas áreas' : base;
  return `${kind === 'qual' ? 'RAL Qualidade' : kind.toUpperCase()} · ${label}`;
}

function _v2QCell(cf) {
  return SirUI.celulaQual({ cf, valor: qualCount(cf), chave: QKEY + cf, titulo: listTitle('qual', cf) });
}

function _delta(tk, cf, val) {
  const p = appState.previousCounts[tk][cf];
  return (p === undefined || val <= p) ? 0 : val - p;
}

/* ── Card expandido: resumo por classificação ──
   Toque no título do card (ex.: "NO2" ou "Minhas áreas") para abrir/fechar.
   Os cards abertos ficam salvos neste aparelho ('sir_v2_open').
   Card aberto ganha o botão de copiar o resumo (mensagem com emojis). */
const V2_MY = 'MY_AREAS_V2';
function _v2OpenSet() { return new Set(SirStore.get('openCards')); }
function _v2SaveOpen(set) { SirStore.set('openCards', [...set]); }

function _v2TagCounts(tk, cf) {
  const list = (modalData[tk] && modalData[tk][cf]) || [];
  const cnt = {};
  for (const item of list) {
    const k = ((appState.ticketStates[makeIdentity(tk, item)] || {}).eventColor);
    if (typeof getTicketTag === 'function' && getTicketTag(k)) cnt[k] = (cnt[k] || 0) + 1;
  }
  return (typeof TICKET_TAGS !== 'undefined' ? TICKET_TAGS : []).filter(t => cnt[t.key]).map(t => ({ t, n: cnt[t.key] }));
}
function _v2SumCol(tk, cf) {
  const rows = _v2TagCounts(tk, cf);
  const body = rows.length
    ? rows.map(({ t, n }) => `<div class="v2-sum-row" title="${escapeHtml(t.label)}"><i class="v2-sum-dot" style="background:${t.bg}"></i><span class="v2-sum-lbl">${escapeHtml(t.label)}</span><b class="v2-sum-n">${n}</b></div>`).join('')
    : '<div class="v2-sum-empty">Sem classificação</div>';
  return `<div class="v2-sum-col"><div class="v2-sum-h">${tk.toUpperCase()}</div>${body}</div>`;
}
function _v2SumHTML(cf) { return _v2SumCol('ral', cf) + _v2SumCol('rec', cf) + (cf !== V2_MY && window.sirPlantaoHTML ? sirPlantaoHTML(cf) : ''); }

function _v2CopyBtn() { return SirUI.botaoCopiar(); }

/* ── Texto do resumo para WhatsApp (o mesmo que aparece no card) ── */
function _v2SumLines(tk, cf) {
  const n = ((modalData[tk] && modalData[tk][cf]) || []).length;
  const rows = _v2TagCounts(tk, cf);
  const L = [`${tk === 'ral' ? '📕' : '📗'} *${tk.toUpperCase()}* (${n} ticket${n === 1 ? '' : 's'})`];
  if (rows.length) rows.forEach(({ t, n }) => L.push(`${t.emoji} ${t.label}: *${n}*`));
  else L.push('▫️ Sem classificação');
  return L;
}
function v2SummaryText(cf) {
  const now = new Date().toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }).replace(',', '');
  if (cf !== V2_MY) {
    const name = CF_NAMES[cf] || '';
    return [`📊 *RESUMO ${cf}*${name ? ` — ${name}` : ''}`, `🕒 ${now}`, '',
    ..._v2SumLines('ral', cf), '', ..._v2SumLines('rec', cf), ...(window.sirPlantaoLinhas ? sirPlantaoLinhas(cf) : [])].join('\n');
  }
  /* Minhas áreas: 1 mensagem com o total e cada área separada */
  const areas = getUserSavedAreas();
  const L = [`📊 *RESUMO — MINHAS ÁREAS*`, `🕒 ${now}`, '', '🧮 *TOTAL*', ..._v2SumLines('ral', V2_MY), ..._v2SumLines('rec', V2_MY)];
  for (const a of areas) {
    const name = CF_NAMES[a] || '';
    L.push('', '━━━━━━━━━━', `📍 *${a}*${name ? ` — ${name}` : ''}`, ..._v2SumLines('ral', a), ..._v2SumLines('rec', a));
  }
  return L.join('\n');
}
async function copyV2Summary(cf, btn) {
  const text = v2SummaryText(cf);
  const ok = typeof _waWrite === 'function' ? await _waWrite(text)
    : await navigator.clipboard.writeText(text).then(() => true, () => false);
  if (btn) { btn.classList.toggle('done', ok); setTimeout(() => btn.classList.remove('done'), 1500); }
  if (typeof showActionToast === 'function')
    showActionToast(ok ? `Resumo ${cf === V2_MY ? 'de Minhas áreas' : cf} copiado — cole na conversa` : 'Não foi possível copiar', ok ? 'success' : 'error');
}

function _v2CardEl(cf) {
  const s = CSS.escape(cf);
  return document.querySelector(`#main-grid [data-v2card][data-cf="${s}"], #nf-hero-kpis [data-v2card][data-cf="${s}"]`);
}
/* Atualiza os resumos abertos (após classificar ou receber notas da equipe) */
function refreshV2Summaries() {
  if (_v2React.ultimo) { _v2ReactDesenhar(); if (cfExpande()) _v2ReactDesenharTiles(); }   /* v280: resumos abertos na faixa React · v353: e nos cards de CF */
  document.querySelectorAll('#main-grid [data-v2card].v2-open, #nf-hero-kpis [data-v2card].v2-open').forEach(el => {
    const box = el.querySelector('.v2-sum');
    if (box) box.innerHTML = _v2SumHTML(el.dataset.cf);
  });
}
function toggleV2Tile(cf) {
  const set = _v2OpenSet();
  set.has(cf) ? set.delete(cf) : set.add(cf);
  _v2SaveOpen(set);
  const el = _v2CardEl(cf);
  if (!el) return;
  const open = set.has(cf);
  el.classList.toggle('v2-open', open);
  el.querySelector('[data-v2toggle]').setAttribute('aria-expanded', open);
  const box = el.querySelector('.v2-sum');
  if (open) { box.innerHTML = _v2SumHTML(cf); box.hidden = false; } else { box.hidden = true; box.innerHTML = ''; }
}

/* v353 — Clicar no card de CF (fora do título e dos números) abre/fecha o resumo por classificação.
   v354: liberado na Principal também. Animação em js/cf-bolha.js. */
function cfExpande() { return true; }

/* v69: só reúne os dados (props) e chama o componente (js/componentes/card-cf.js) */
function _v2Tile(cf, ralV, recV, mine) {
  const expande = cfExpande(), aberto = expande && _v2OpenSet().has(cf);
  return SirUI.cardCF({
    cf, nome: CF_NAMES[cf] || '', minha: !!mine, expande, aberto,
    resumoHTML: aberto ? _v2SumHTML(cf) : '',
    ral: { valor: ralV, delta: _delta('ral', cf, ralV), titulo: _cfTitle('ral', cf) },
    rec: { valor: recV, delta: _delta('rec', cf, recV), titulo: _cfTitle('rec', cf) },
    qual: { valor: qualCount(cf), chave: QKEY + cf, titulo: listTitle('qual', cf) },
  });
}
document.addEventListener('click', e => {
  if (!e.target.closest) return;
  const c = e.target.closest('#main-grid [data-v2copy], #nf-hero-kpis [data-v2copy]');
  if (c) { copyV2Summary(c.closest('[data-v2card]').dataset.cf, c); return; }
  const hubBtn = e.target.closest('#main-grid [data-cf-hub], #nf-hero-kpis [data-cf-hub]');
  if (hubBtn) { if (typeof openCfHub === 'function') openCfHub(hubBtn.dataset.cfHub); return; }
  const h = e.target.closest('#main-grid [data-v2toggle], #nf-hero-kpis [data-v2toggle]');
  if (h) { toggleV2Tile(h.closest('[data-v2card]').dataset.cf); return; }
  const tile = e.target.closest('#main-grid .v2-tile[data-v2card][data-cf]');
  if (tile && cfExpande() && typeof cfBolhaAlternar === 'function') {
    if (e.target.closest('[data-v2resumo]') || !e.target.closest('button, a, input, select')) {
      const sel = window.getSelection && getSelection();
      if (sel && !sel.isCollapsed && tile.contains(sel.anchorNode)) return;   /* está selecionando texto do resumo */
      cfBolhaAlternar(tile.dataset.cf);
    }
    return;
  }
  if (tile && !e.target.closest('button, a, input, select, .v2-cell, .v2-sum')) {
    if (typeof openCfHub === 'function') openCfHub(tile.dataset.cf);
  }
});

/* v69: só reúne os dados (props) e chama o componente (js/componentes/card-total.js) */
function _v2Kpi(label, key, ralV, recV, accent) {
  const expansivel = key === V2_MY;   /* só o card "Minhas áreas" expande */
  const aberto = expansivel && _v2OpenSet().has(V2_MY);
  return SirUI.cardTotal({
    rotulo: label, chave: key, destaque: !!accent, expansivel, aberto, idCard: V2_MY,
    resumoHTML: aberto ? _v2SumHTML(V2_MY) : '',
    ral: { valor: ralV, titulo: 'RAL · ' + label },
    rec: { valor: recV, titulo: 'REC · ' + label },
    qual: { valor: qualCount(key), chave: QKEY + key, titulo: listTitle('qual', key) },
  });
}

/* ── v280: parte 4 da migração React — faixa de totais em React (v296: nas duas versões) ──
   Os dados são os mesmos de _v2Kpi; o React (js/react-ilhas.js → SirReact.montarTotais) desenha o mesmo HTML
   do cartão antigo, então os temas não mudam. Sem o React (ainda baixando, erro, offline), fica o cartão antigo. */
const _v2React = { el: null, ultimo: null, pedido: false, args: null };
function _v2KpiDados(label, key, ralV, recV, accent) {
  const temHfc = typeof hfcCount === 'function' && typeof HKEY !== 'undefined';
  return {
    rotulo: label, chave: key, destaque: !!accent, expansivel: key === V2_MY,
    ral: { valor: ralV, sev: SirUI.sevTotal(ralV), titulo: 'RAL · ' + label },
    rec: { valor: recV, sev: SirUI.sevTotal(recV), titulo: 'REC · ' + label },
    qual: { valor: qualCount(key), chave: QKEY + key, titulo: listTitle('qual', key) },
    hfc: temHfc ? { valor: hfcCount(key), chave: HKEY + key, titulo: listTitle('hfc', key) } : null,
  };
}
const _v2ReactAcoes = {
  abrir: (chave, isRal, titulo) => openModal(chave, isRal, titulo),
  abrirFtth: cf => abrirFtth(cf),
  alternar: chave => {
    const set = _v2OpenSet();
    set.has(chave) ? set.delete(chave) : set.add(chave);
    _v2SaveOpen(set);
    _v2ReactDesenhar();
  },
  copiar: (chave, btn) => copyV2Summary(chave, btn),
  resumo: chave => _v2SumHTML(chave),
};
function _v2ReactDesenhar() {
  const el = document.querySelector('[data-sir-react="totais"]');
  if (!el || !_v2React.ultimo || !window.SirReact) return;
  if (_v2React.el && _v2React.el !== el) SirReact.desmontar(_v2React.el);   /* o painel foi redesenhado do zero */
  _v2React.el = el;
  const abertos = _v2OpenSet();
  SirReact.montarTotais(el, _v2React.ultimo.map(c => Object.assign({}, c, { aberto: abertos.has(c.chave) })), _v2ReactAcoes);
}
/* v281: parte 5 — cards de CF de cada grupo em React (mesmo HTML de componentes/card-cf.js + celula.js) */
function _v2TileDados(cf, ralV, recV, mine) {
  const temHfc = typeof hfcCount === 'function' && typeof HKEY !== 'undefined';
  return {
    cf, nome: CF_NAMES[cf] || '', minha: !!mine,
    ral: { valor: ralV, delta: _delta('ral', cf, ralV), sev: SirUI.sevCF(ralV), titulo: _cfTitle('ral', cf) },
    rec: { valor: recV, delta: _delta('rec', cf, recV), sev: SirUI.sevCF(recV), titulo: _cfTitle('rec', cf) },
    qual: { valor: qualCount(cf), chave: QKEY + cf, titulo: listTitle('qual', cf) },
    hfc: temHfc ? { valor: hfcCount(cf), chave: HKEY + cf, titulo: listTitle('hfc', cf) } : null,
    ftth: temHfc && typeof ftthDados === 'function' ? ftthDados(cf) : null,   /* v335 */
    mini: typeof SirUI.miniTile === 'function' ? SirUI.miniTile(cf) : '',
  };
}
const _v2ReactTilesEls = new Map();   /* grupo → elemento .v2-tiles onde o React está montado */
function _v2ReactDesenharTiles() {
  if (!_v2React.tiles || !window.SirReact || !SirReact.montarTiles) return;
  const vistos = new Set();
  document.querySelectorAll('#main-grid [data-sir-react="tiles"]').forEach(el => {
    const rn = el.dataset.reg, lista = _v2React.tiles[rn];
    if (!lista) return;
    vistos.add(rn);
    const antes = _v2ReactTilesEls.get(rn);
    if (antes && antes !== el) SirReact.desmontar(antes);   /* grupo redesenhado do zero */
    _v2ReactTilesEls.set(rn, el);
    /* o mini-gráfico é recalculado aqui (a Lixeira pode ter chegado depois do último desenho) */
    const expande = cfExpande(), abertos = expande ? _v2OpenSet() : null;
    SirReact.montarTiles(el, lista.map(c => Object.assign({}, c, { expande, aberto: expande && abertos.has(c.cf), resumo: expande && abertos.has(c.cf) ? _v2SumHTML(c.cf) : '', mini: typeof SirUI.miniTile === 'function' ? SirUI.miniTile(c.cf) : '' })), _v2ReactAcoes);
  });
  for (const [rn, el] of _v2ReactTilesEls) if (!vistos.has(rn)) { SirReact.desmontar(el); _v2ReactTilesEls.delete(rn); }
}
window._v2ReactDesenharTiles = _v2ReactDesenharTiles;

function _v2ReactPronto() {
  if (typeof SIR_RECURSOS === 'undefined' || !SIR_RECURSOS) return false;
  if (window.SirReact && SirReact.montarTotais) return true;
  if (!_v2React.pedido && window.SirLazy) {   /* baixa uma vez e redesenha com os últimos dados */
    _v2React.pedido = true;
    SirLazy.loadJs('js/react-ilhas.js')
      .then(() => { if (_v2React.args) renderDashboardV2.apply(null, _v2React.args); })
      .catch(e => { _v2React.pedido = false; window._sirIgnora?.(e, 'layout-v2:react'); });
  }
  return false;
}

function _buildMyAreasModalData(areas) {
  ['ral', 'rec'].forEach(tk => {
    const arr = [];
    areas.forEach(cf => { if (modalData[tk][cf]) arr.push(...modalData[tk][cf]); });
    modalData[tk]['MY_AREAS_V2'] = arr;
  });
}

function renderDashboardV2(ralRes, ralR, recRes, recR, userSavedAreas) {
  _v2React.args = Array.from(arguments);
  const usarReact = _v2ReactPronto();
  const kpiLista = [];
  const areas = Array.isArray(userSavedAreas) ? userSavedAreas : [];
  const hasMine = areas.length > 0;
  const scope = hasMine ? getV2Scope() : 'all';

  /* ── Faixa de totais ── */
  let kpiMine = '';
  if (hasMine) {
    _buildMyAreasModalData(areas);
    const fRal = getFlatCFData(ralR), fRec = getFlatCFData(recR);
    const mRal = areas.reduce((s, cf) => s + (fRal[cf] || 0), 0);
    const mRec = areas.reduce((s, cf) => s + (fRec[cf] || 0), 0);
    kpiMine = _v2Kpi('Minhas áreas', V2_MY, mRal, mRec, true);
    if (usarReact) kpiLista.push(_v2KpiDados('Minhas áreas', V2_MY, mRal, mRec, true));
  }
  let kpis;
  if (scope === 'mine') {
    /* Só as suas áreas: totais das regiões ficam ocultos */
    kpis = kpiMine;
  } else {
    kpis = _v2Kpi('Total RRE', 'ALL', ralRes.total, recRes.total, false) + kpiMine;
    for (const rn of Object.keys(REGIONS))
      kpis += _v2Kpi(rn, rn, ralR[rn].total, recR[rn].total, false);
    if (usarReact) {   /* mesma ordem do HTML antigo: Total RRE, Minhas áreas, regiões */
      const mine = kpiLista.splice(0);
      kpiLista.push(_v2KpiDados('Total RRE', 'ALL', ralRes.total, recRes.total, false), ...mine);
      for (const rn of Object.keys(REGIONS)) kpiLista.push(_v2KpiDados(rn, rn, ralR[rn].total, recR[rn].total, false));
    }
  }

  /* ── Regiões ── */
  let regions = '';
  const tilesReact = {};
  /* v371: a área de origem do gestor vem primeiro */
  const origem = typeof sirAreaOrigem === 'function' ? sirAreaOrigem() : '', lista = Object.entries(REGIONS);
  if (origem) lista.sort((a, b) => (origem in b[1]) - (origem in a[1]));
  for (const [rn, cfs] of lista) {
    let cfKeys = Object.keys(cfs);
    if (origem in cfs) cfKeys = [origem, ...cfKeys.filter(cf => cf !== origem)];
    if (scope === 'mine') cfKeys = cfKeys.filter(cf => areas.includes(cf));
    if (!cfKeys.length) continue;
    /* v281: na BACKUP com o React pronto, os cards de CF vão como dados (React desenha dentro de .v2-tiles) */
    const tiles = usarReact ? '' : cfKeys.map(cf =>
      _v2Tile(cf, ralR[rn].items[cf] || 0, recR[rn].items[cf] || 0, hasMine && scope === 'all' && areas.includes(cf))
    ).join('');
    if (usarReact) tilesReact[rn] = cfKeys.map(cf =>
      _v2TileDados(cf, ralR[rn].items[cf] || 0, recR[rn].items[cf] || 0, hasMine && scope === 'all' && areas.includes(cf)));
    /* Cada grupo traz o seu gráfico (RAL e REC das áreas do grupo) e o botão de encolher */
    const hasCharts = typeof _v2RegionChartsShell === 'function';
    /* v267: região sem fonte de dados (ex.: ES sem acesso no SIR) e toda zerada → aviso discreto */
    const semFonte = typeof REGIOES_SEM_FONTE !== 'undefined' && REGIOES_SEM_FONTE.includes(rn)
      && !(ralR[rn] && ralR[rn].total) && !(recR[rn] && recR[rn].total);
    regions += SirUI.grupo({
      nome: rn, qtdCFs: cfKeys.length, cardsHTML: tiles, semFonte,
      tilesAttrs: usarReact ? ` data-morph-keep data-sir-react="tiles" data-reg="${escapeHtml(rn)}"` : '',
      botaoGraficoHTML: hasCharts ? _v2RegionToggleBtn(rn) : '',
      graficosHTML: hasCharts ? _v2RegionChartsShell(rn) : '',
    });
  }

  /* v67: na primeira vez desenha tudo; depois só altera o que mudou (js/morph.js).
     A Linha do Tempo, logo abaixo, é mantida e atualizada pelo próprio código dela. */
  const grid = document.getElementById('main-grid');
  /* v280: na BACKUP com o React pronto, a faixa vem vazia com data-morph-keep e o React desenha os cartões dentro */
  const kHtml = usarReact
    ? `<div class="v2-kpis${scope === 'mine' ? ' v2-kpis-mine' : ''}" data-morph-keep data-sir-react="totais"></div>`
    : `<div class="v2-kpis${scope === 'mine' ? ' v2-kpis-mine' : ''}">${kpis}</div>`;
  const rHtml = `<div class="v2-regions">${regions}</div>`;
  const heroKpiSlot = document.getElementById('nf-hero-kpis');
  const oldK = (heroKpiSlot && heroKpiSlot.querySelector(':scope > .v2-kpis'))
    || grid.querySelector(':scope > .v2-kpis');
  const oldR = grid.querySelector(':scope > .v2-regions');
  if (oldK && oldR && typeof sirMorphEl === 'function') { sirMorphEl(oldK, kHtml); sirMorphEl(oldR, rHtml); }
  else grid.innerHTML = kHtml + rHtml;

  if (usarReact) { _v2React.ultimo = kpiLista; _v2ReactDesenhar(); _v2React.tiles = tilesReact; _v2ReactDesenharTiles(); }

  document.querySelectorAll('#main-grid .animate-num, #nf-hero-kpis .animate-num').forEach(el => {
    const v = parseInt(el.getAttribute('data-val'), 10);
    /* v271: com a tela de carregamento, o número entra girando (odometro.js) — sem a contagem 0 → valor */
    if (isFirstLoad) { if (window.SirCarregando) el.textContent = v; else { el.textContent = '0'; animateValue(el, 0, v, 700); } }
  });

  renderV2Bar();
}

/* Substitui a função global usada por onDataReady() */
renderDashboard = function (ralRes, ralR, recRes, recR, userSavedAreas) {
  applyLayoutClass();
  buildQualModalData(userSavedAreas);
  if (typeof buildHfcModalData === 'function') buildHfcModalData(userSavedAreas);   /* v102: HFC */
  if (getLayout() === 'classic')
    return _renderDashboardClassic(ralRes, ralR, recRes, recR, userSavedAreas);
  return renderDashboardV2(ralRes, ralR, recRes, recR, userSavedAreas);
};

/* ── Controles do painel ──
   Escopo (Todas as áreas / Só minhas): na barra de cima, ao lado de "SIR".
   Layout (Painel / Grafana): dentro do menu lateral (☰).
   A legenda de cores (1–5 · 6–9 · 10+) fica só dentro dos gráficos. */
function renderV2Bar() {
  const layout = getLayout();
  const hasMine = getUserSavedAreas().length > 0;
  const scope = hasMine ? getV2Scope() : 'all';

  const bar = document.getElementById('v2-bar');
  if (bar) bar.innerHTML = '';

  const hs = document.getElementById('hdr-scope');
  if (hs) {
    if (layout !== 'v2') { hs.innerHTML = ''; hs.hidden = true; }
    else {
      hs.hidden = false;
      /* v134: um botão só, que alterna entre "Todas as áreas" e "Só minhas".
         Sem áreas salvas ele não fica travado: abre "Minhas Áreas" para escolher. */
      const proximo = !hasMine ? 'Escolher minhas áreas' : scope === 'mine' ? 'Mostrar todas as áreas' : 'Mostrar só as minhas áreas';
      hs.innerHTML = `<button type="button" class="hdr-scope-opt hdr-scope-alt on" onclick="alternarV2Scope()"
          title="${proximo}" aria-label="Áreas exibidas: ${scope === 'mine' ? 'só as minhas' : 'todas'}. ${proximo}">
          <span>${scope === 'mine' ? 'Só minhas' : 'Todas as áreas'}</span><i aria-hidden="true" class="hdr-scope-ico">⇄</i></button>${_v2FavHTML()}`;
    }
  }

  const ml = document.getElementById('menu-layout');
  if (ml) {
    const opt = (val, lbl, icon) => `<button type="button" class="menu-layout-seg-opt${layout === val ? ' on' : ''}"
        aria-pressed="${layout === val}" onclick="setLayout('${val}')">
        <i data-lucide="${icon}"></i><span>${lbl}</span></button>`;
    ml.innerHTML = `<div class="menu-layout-seg-wrap"><span class="menu-layout-seg-lbl">Layout</span><div class="menu-layout-seg" role="group" aria-label="Layout do painel">
      ${opt('v2', 'Painel', 'layout-dashboard')}
      ${opt('classic', 'Grafana', 'bar-chart-3')}
    </div></div>`;
    if (typeof lucide !== 'undefined') lucide.createIcons({ nodes: Array.from(ml.querySelectorAll('[data-lucide]')) });
  }
  const mv = document.getElementById('app-menu-ver');
  if (mv) {
    mv.textContent = SIR_APP_VERSION + (SIR_IS_BACKUP ? ' · BACKUP' : '');
    mv.classList.toggle('is-backup', SIR_IS_BACKUP);
  }
}

/* v132 — Área favorita: atalho no topo que leva direto à região ou CF prioritária
   (sem rolar o painel inteiro). Escolher no seletor salva como favorita neste aparelho. */
function _v2FavHTML() {
  const fav = SirStore.get('areaFav') || '';
  const opts = Object.entries(REGIONS).map(([rn, cfs]) =>
    `<optgroup label="${escapeHtml(rn)}"><option value="reg:${escapeHtml(rn)}">${escapeHtml(rn)} (região)</option>${Object.keys(cfs).map(cf => `<option value="cf:${escapeHtml(cf)}">${escapeHtml(cf)}</option>`).join('')}</optgroup>`).join('');
  const nome = escapeHtml(fav.replace(/^(reg|cf):/, ''));
  return `<div class="hdr-fav">
      ${fav ? `<button type="button" class="hdr-fav-ir" onclick="irAreaFavorita()" title="Ir para ${nome} (favorita)" aria-label="Ir para a área favorita ${nome}">★ ${nome}</button>` : ''}
      <label class="hdr-fav-sel-wrap" title="Escolher área favorita"><span class="sr-only">Área favorita</span>
        <select class="hdr-fav-sel" onchange="escolherAreaFavorita(this)" aria-label="${fav ? 'Trocar a área favorita (atual: ' + nome + ')' : 'Escolher área favorita'}"><option value="">${fav ? 'Trocar' : '★ Favorita'}</option>${opts}</select></label>
    </div>`;
}
function escolherAreaFavorita(sel) {
  if (!sel.value) return;
  SirStore.set('areaFav', sel.value);
  renderV2Bar();
  irAreaFavorita();
}
function irAreaFavorita() {
  const fav = SirStore.get('areaFav') || ''; if (!fav) return;
  const [tipo, nome] = fav.split(':');
  const alvo = () => tipo === 'reg'
    ? document.querySelector(`#main-grid .v2-region[data-region="${CSS.escape(nome)}"]`)
    : document.querySelector(`#main-grid .v2-tile[data-cf="${CSS.escape(nome)}"]`);
  let el = alvo();
  if (!el && getV2Scope() === 'mine') { setV2Scope('all'); setTimeout(() => _v2Destacar(alvo()), 700); return; }
  _v2Destacar(el);
}
function _v2Destacar(el) {
  if (!el) { if (typeof showActionToast === 'function') showActionToast('Área favorita não está no painel', 'info'); return; }
  const reduz = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  el.scrollIntoView({ behavior: reduz ? 'auto' : 'smooth', block: 'center' });
  el.classList.remove('v2-fav-pulso'); void el.offsetWidth; el.classList.add('v2-fav-pulso');
  setTimeout(() => el.classList.remove('v2-fav-pulso'), 2200);
}

function _rerender() {
  if (typeof resetForReload === 'function') resetForReload();
  /* v249: troca de escopo/layout redesenha na hora com os dados já recebidos */
  if (typeof reprocessarLocal === 'function' && reprocessarLocal(getUserSavedAreas())) return;
  loadAll(getUserSavedAreas());
}

function setV2Scope(s) { SirStore.set('scope', s); _rerender(); }
function alternarV2Scope() {
  if (!getUserSavedAreas().length) {
    if (typeof openSettings === 'function') openSettings();
    if (typeof showActionToast === 'function') showActionToast('Escolha suas áreas para usar "Só minhas"', 'info');
    return;
  }
  setV2Scope(getV2Scope() === 'mine' ? 'all' : 'mine');
}
function setLayout(l) { SirStore.set('layout', l); applyLayoutClass(); _rerender(); }

function applyLayoutClass() {
  document.body.classList.toggle('layout-v2', getLayout() === 'v2');
}

/* Versão do app (aparece no rodapé — útil para conferir se o celular atualizou) */
const SIR_APP_VERSION = 'v383';
/* v70: mesma base de código nas duas versões; a de testes fica na pasta /backup/ */
const SIR_IS_BACKUP = /\/backup\//.test(location.pathname);
/* v296: os recursos novos (React e efeitos) testados na BACKUP passam a valer também na principal */
const SIR_RECURSOS = true;

/* Garante os botões originais ocultos e mantém a Lixeira como última função da lista do menu. */
function _addAreasToToolGrid() {
  document.querySelector('#header-action-btns')?.closest('.header-actions')?.classList.add('has-tool-areas');
  const menuBody = document.querySelector('#app-menu .app-menu-body');
  if (!menuBody) return;
  let wrap = document.getElementById('menu-lixeira-wrap');
  if (!wrap) {
    wrap = document.createElement('div');
    wrap.id = 'menu-lixeira-wrap';
    wrap.className = 'menu-lixeira-wrap';
    const t = document.createElement('button');
    t.className = 'menu-layout-opt tool-trash-btn';
    t.type = 'button';
    t.title = 'Lixeira — tickets que saíram da tela';
    t.setAttribute('aria-label', 'Lixeira');
    t.addEventListener('click', () => openTrash());
    t.innerHTML = '<i data-lucide="trash-2"></i><span>Lixeira</span><b class="trash-count" hidden></b>';
    wrap.appendChild(t);
    menuBody.appendChild(wrap);
    if (typeof lucide !== 'undefined') lucide.createIcons({ nodes: [t.querySelector('[data-lucide]')] });
  } else if (menuBody.lastElementChild !== wrap) {
    menuBody.appendChild(wrap);
  }
  if (typeof updateTrashBadge === 'function') updateTrashBadge();
}

/* O app sempre abre no topo, com os botões à vista */
try { if ('scrollRestoration' in history) history.scrollRestoration = 'manual'; } catch (e) { window._sirIgnora?.(e, 'layout-v2:425'); }
window.addEventListener('load', () => window.scrollTo(0, 0));

document.addEventListener('DOMContentLoaded', () => {
  applyLayoutClass(); renderV2Bar();

  /* Resumos abertos acompanham as classificações (sua e da equipe) */
  if (typeof persistTicketState === 'function') {
    const _pts = persistTicketState;
    persistTicketState = function () { const r = _pts.apply(this, arguments); setTimeout(refreshV2Summaries, 0); return r; };
  }
  if (typeof pullSharedNotes === 'function') {
    const _psn = pullSharedNotes;
    pullSharedNotes = function () { return Promise.resolve(_psn.apply(this, arguments)).finally(refreshV2Summaries); };
  }

  if (typeof renderToolbarButtons === 'function') {
    const _rtbOrig = renderToolbarButtons;
    renderToolbarButtons = function () { const r = _rtbOrig.apply(this, arguments); _addAreasToToolGrid(); return r; };
  }
  _addAreasToToolGrid();

  const footer = document.querySelector('.page-footer');
  if (footer && !document.getElementById('app-version')) {
    const v = document.createElement('span');
    v.id = 'app-version'; v.textContent = 'SIR ' + SIR_APP_VERSION;
    if (SIR_IS_BACKUP) v.insertAdjacentHTML('beforeend', ' <b class="sir-backup-tag" title="Versão backup — onde as mudanças são testadas antes de ir para a principal">BACKUP</b>');
    footer.insertBefore(v, footer.lastElementChild);
  }
});
