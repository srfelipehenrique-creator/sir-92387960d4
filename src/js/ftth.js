/* ══════════════════════════════════════════════════════════════
   v336 — FTTH e HFC do portal, a partir do CSV exportado (só para o Desenvolvedor)
   - Card do CF: RAL · REC · HFC · FTTH e, embaixo, QUALIDADE na largura toda.
   - O CSV é escolhido no computador e lido aqui mesmo: fica só neste navegador
     (sir_portal_csv_v1), não vai para o servidor nem para o GitHub. As colunas de
     nome e matrícula (Responsável / Em edição) são descartadas na leitura.
   - Cat. Prod. 3: GPON = FTTH; NODE = HFC (somado ao inserido à mão).
   - Cat. Op. 2: Interrupção ou Performance (aparece no card e define o SLA).
   - Área: vem do Sumário, aceitando os apelidos (N01, N1, NT1, NORTE 1 = NO1…). Sem área
     reconhecida, a pessoa escolhe na lista e o incidente vai para o CF escolhido.
   - Antes (ou sem) o CSV, o FTTH funciona como o HFC: começa em 0 e aceita "Inserir". O que foi
     inserido à mão fica neste navegador; quando o mesmo número vem no CSV, o CSV atualiza os dados.
   - SLA a partir do Início: FTTH 4 h (Interrupção) ou 6 h (Performance); HFC 6 h.
   - Quem não é Desenvolvedor continua com o card de antes.
   ══════════════════════════════════════════════════════════════ */
const FKEY = 'F:', FTTH_SEM_AREA = 'SEM_AREA', LS_PORTAL = 'sir_portal_csv_v1';
/* Apelidos no texto já normalizado (maiúsculas, sem acento, símbolos viram espaço).
   1ª regra: vale em qualquer ponto do Sumário. 2ª (curta demais ou ambígua): só logo depois de GPON_RJ / HFC_RJ / NODE_RJ. */
/* "NO 1" separado também é português comum ("no 1º andar"): separado, só vale depois do GPON_RJ */
const _nReg = n => [`N(?:O|0|T|TE|RT)?0?${n}|NORTE ?0?${n}`, `N(?:O|T|TE|RT)? 0?${n}`];
const PORTAL_AREAS = {
  NO1: _nReg(1), NO2: _nReg(2), NO3: _nReg(3),
  SU2: ['SU?L?0?2|SUL 0?2', 'SU? 0?2'], OE1: ['OE ?0?1|OES(?: ?0?1)?|OESTE(?: ?0?1)?', 'OE|O ?0?1|OS ?0?1'],
  CZS: ['CZS|CENTRO (?:E )?ZONA SUL|ZONA SUL|CZ SUL', 'CZ|CENTRO|ZS'],
  SUF: ['SUF|SUL FLU(?:MINENSE)?', ''], SEF: ['SEF|SERRA FLU(?:MINENSE)?|SERRANA', 'SERRA|SER'],
  NOF: ['NOF|NORTE FLU(?:MINENSE)?', ''], LGS: ['LGS|LAGOS|REGIAO (?:DOS )?LAGOS', 'LAG'],
  BX1: ['BX ?0?1|BXD|BAIXADA(?: FLUMINENSE)?(?: ?0?1)?', 'BX|BAI'], MTP: ['MTP|METROPOLITANA', 'MET|MTR'],
  MTN: ['MTN', ''], MTS: ['MTS', '']
};
const PORTAL_COLS = ['Incidente', 'Início', 'Status', 'Cat. Op. 1', 'Cat. Op. 2', 'Cat. Prod. 3', 'Topologia', 'Sumário'];

function ftthLiberado() { return typeof sirNivel === 'function' && sirNivel() === 'dev'; }
function isFtthKey(k) { return typeof k === 'string' && k.startsWith(FKEY); }

let _portalCache = null;
function _portalLer() {
  if (_portalCache) return _portalCache;
  let v = null;
  try { v = JSON.parse(localStorage.getItem(LS_PORTAL) || 'null'); } catch (e) { window._sirIgnora?.(e, 'ftth:ler'); }
  return (_portalCache = v && Array.isArray(v.itens) ? { at: v.at || 0, itens: v.itens, fora: Array.isArray(v.fora) ? v.fora : [], interna: !!v.interna, areas: v.areas || {}, manual: Array.isArray(v.manual) ? v.manual : [] } : { at: 0, itens: [], fora: [], interna: false, areas: {}, manual: [] });
}
/* CSV + inseridos à mão que não vieram no CSV */
function _portalTodos() {
  const p = _portalLer(), tem = new Set(p.itens.map(r => r.t));
  return p.itens.concat(p.manual.filter(r => !tem.has(r.t)));
}
function _portalGravar(v) {
  _portalCache = v;
  try { if (v) localStorage.setItem(LS_PORTAL, JSON.stringify(v)); else localStorage.removeItem(LS_PORTAL); return true; }
  catch (e) { window._sirIgnora?.(e, 'ftth:gravar'); return false; }
}

/* CSV com aspas, quebra de linha dentro do campo e separador "," ou ";" */
function portalLinhasCsv(txt) {
  const s = String(txt || '').replace(/^\uFEFF/, ''), cab = s.slice(0, (s.indexOf('\n') + 1) || s.length);
  const sep = cab.split(';').length > cab.split(',').length ? ';' : ',';
  const out = []; let lin = [], c = '', q = false;
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (q) { if (ch !== '"') c += ch; else if (s[i + 1] === '"') { c += '"'; i++; } else q = false; }
    else if (ch === '"') q = true;
    else if (ch === sep) { lin.push(c); c = ''; }
    else if (ch === '\n') { lin.push(c); out.push(lin); lin = []; c = ''; }
    else if (ch !== '\r') c += ch;
  }
  if (c || lin.length) { lin.push(c); out.push(lin); }
  return out.filter(l => l.some(x => x.trim()));
}
const _portalNorm = x => String(x || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().replace(/[^A-Z0-9]+/g, ' ').trim();
function portalArea(sumario) {
  const t = _portalNorm(sumario), existe = cf => Object.values(REGIONS).some(c => Object.prototype.hasOwnProperty.call(c, cf));
  const pre = /\b(?:GPON|FTTH|HFC|NODE) ?RJO? /.exec(t + ' '), depois = pre ? t.slice(pre.index + pre[0].length) : null;
  const lista = Object.entries(PORTAL_AREAS).filter(([cf]) => existe(cf));
  /* SUL FLUMINENSE / NORTE FLUMINENSE antes de SUL 2 / NORTE: ganha o apelido mais comprido */
  if (depois) {
    const a = lista.map(([cf, r]) => [cf, (new RegExp(`^(?:${r.filter(Boolean).join('|')})(?= |$)`).exec(depois) || [''])[0].length]).filter(x => x[1]).sort((x, y) => y[1] - x[1])[0];
    if (a) return a[0];
  }
  const achou = lista.filter(([, r]) => new RegExp(`(?:^| )(?:${r[0]})(?= |$)`).test(t)).map(x => x[0]);
  return achou.length === 1 ? achou[0] : '';   /* duas áreas no mesmo texto: a pessoa decide */
}
const _portalCf = r => { if (r.cf) return r.cf; const p = _portalLer(); return p.areas[r.t] || (p.manual.find(x => x.t === r.t) || {}).cf || ''; };
/* → { itens } ou { erro } */
function portalLerCsv(txt) {
  const l = portalLinhasCsv(txt);
  if (l.length < 1) return { erro: 'O arquivo está vazio.' };
  const cab = l[0].map(x => x.trim()), falta = PORTAL_COLS.filter(c => !cab.includes(c));
  if (falta.length) return { erro: `Este não parece ser o CSV do portal. Falta: ${falta.join(', ')}.` };
  const ix = Object.fromEntries(cab.map((c, i) => [c, i])), vistos = new Set(), itens = [];
  let ruins = 0, outros = 0;
  for (const r of l.slice(1)) {
    const v = c => String(r[ix[c]] ?? '').trim(), t = v('Incidente').toUpperCase();
    if (!/^[A-Z]{2,4}\d{5,}$/.test(t) || !parseAbertura(v('Início'))) { ruins++; continue; }
    if (vistos.has(t)) continue;
    vistos.add(t);
    const sem = _portalNorm, p3 = sem(v('Cat. Prod. 3')), rede = /NODE|HFC/.test(p3) ? 'hfc' : /GPON|FTTH/.test(p3) ? 'ftth' : '';
    if (!rede) { outros++; continue; }
    itens.push({
      t, ini: v('Início'), st: v('Status').toUpperCase(), top: v('Topologia').replace(/,\s*/g, ', ').slice(0, 160),
      rede, tipo: /PERFORM/.test(sem(v('Cat. Op. 2'))) ? 'PERFORMANCE' : 'INTERRUPÇÃO',
      interna: /REDE INTERNA/.test(sem(v('Cat. Op. 1'))), cf: portalArea(v('Sumário')), prev: ix['Previsão'] != null ? v('Previsão') : '',
      mot: ix['Motivo Status'] != null ? v('Motivo Status').replace(/^-$/, '') : '', off: ix['Con. Off-Line'] != null ? parseInt(v('Con. Off-Line'), 10) || 0 : 0
    });
  }
  return itens.length || l.length === 1 ? { itens, ruins, outros } : { erro: 'Não encontrei nenhum incidente válido no arquivo.' };
}
function _portalItem(r) {
  const ftth = r.rede === 'ftth';
  return { ticket: r.t, cfOrigem: _portalCf(r) || 'Sem área', designacao: r.top || 'N/D', abertura: r.ini, extra: r.tipo,
    slaH: ftth ? (r.tipo === 'PERFORMANCE' ? 6 : 4) : hfcSlaHoras(r.tipo), portal: r, ...(ftth ? { ftth: true } : { hfc: true }) };
}
function _portalValendo() {
  if (!ftthLiberado()) return [];
  const p = _portalLer();
  return _portalTodos().filter(r => r.manual || (!p.fora.includes(r.st) && (p.interna || !r.interna)));
}

/* Notas, classificação, status e associação de tickets do CSV ficam só neste navegador (a equipe não vê esses
   cards e receberia o aviso). Se o mesmo número foi inserido à mão no HFC, segue compartilhado como antes. */
function portalSoLocal(payload) {
  const todos = _portalTodos(); if (!todos.length || !payload) return null;
  const manual = new Set(_hfcRead().items.map(i => normTicket(i.ticket))), meus = new Set(todos.map(r => normTicket(r.t)).filter(t => !manual.has(t)));
  const ehMeu = id => meus.has(String(id || '').split('::')[1]);
  if (payload.op !== 'evset') return ehMeu(payload.id) ? { fim: { status: 0, body: {} } } : null;
  const ids = (payload.ids || []).filter(i => !ehMeu(i)), clear = (payload.clear || []).filter(i => !ehMeu(i));
  if (ids.length === (payload.ids || []).length && clear.length === (payload.clear || []).length) return null;
  return ids.length || clear.length ? { payload: { ...payload, ids, clear } } : { fim: { status: 200, body: { ok: true, notes: {} } } };
}
const _portalTicket = t => ftthLiberado() && _portalTodos().some(r => r.t === String(t || '').toUpperCase()) && !_hfcRead().items.some(i => _hfcNorm(i.ticket) === _hfcNorm(t));

/* ── Listas para a tela de tickets ── */
function buildFtthModalData(areas) {
  for (const k of Object.keys(modalData.ral)) if (isFtthKey(k)) delete modalData.ral[k];
  if (!ftthLiberado()) return;
  const todos = _portalValendo(), ftth = todos.filter(r => r.rede === 'ftth').map(_portalItem), hfc = todos.filter(r => r.rede === 'hfc').map(_portalItem);
  const minhas = Array.isArray(areas) ? areas : [];
  const grupos = { ALL: null, MY_AREAS_V2: minhas };
  for (const [rn, cfs] of Object.entries(REGIONS)) { grupos[rn] = Object.keys(cfs); for (const cf of grupos[rn]) grupos[cf] = [cf]; }
  for (const [k, cfs] of Object.entries(grupos)) {
    const cabe = i => !cfs || cfs.includes(i.cfOrigem);
    modalData.ral[FKEY + k] = ftth.filter(cabe);
    /* HFC do portal entra junto com o inserido à mão (o manual manda se for o mesmo número) */
    const manual = modalData.ral[HKEY + k] || [], tem = new Set(manual.map(i => _hfcNorm(i.ticket)));
    modalData.ral[HKEY + k] = manual.concat(hfc.filter(i => cabe(i) && !tem.has(_hfcNorm(i.ticket))));
  }
  modalData.ral[FKEY + FTTH_SEM_AREA] = ftth.concat(hfc).filter(i => !_portalCf(i.portal));
}
const _buildHfcAntes = buildHfcModalData;
buildHfcModalData = function (areas) { _buildHfcAntes(areas); buildFtthModalData(areas); };

/* → { valor } ou null quando o botão não deve aparecer */
function ftthDados(cf) {
  if (!ftthLiberado()) return null;
  return { cf, valor: (modalData.ral[FKEY + cf] || []).length };
}
function ftthTitulo(base) {
  if (base === FTTH_SEM_AREA) return 'FTTH e HFC do portal sem área identificada';
  if (_isCfKey(base)) return `FTTH em tela no CF ${base}${CF_NAMES[base] ? ' - ' + CF_NAMES[base] : ''}`;
  return `FTTH · ${base === 'ALL' ? 'Total RRE' : base === 'MY_AREAS_V2' ? 'Minhas áreas' : base}`;
}
function abrirFtth(cf) {
  openModal(FKEY + cf, true, ftthTitulo(cf));
}
/* Célula do número na lista: situação no portal no lugar dos botões do HFC manual */
function portalTicketHTML(item) {
  const r = item.portal;
  /* área não veio no Sumário: escolher aqui manda o card para o CF */
  const cf = _portalCf(r), area = r.cf ? '' : `<label class="portal-area"><span>Área</span>${_portalSelect(r.t, cf)}</label>`;
  return `<span class="hfc-out">${escapeHtml(item.ticket)}</span><span class="portal-tipo ${r.tipo === 'PERFORMANCE' ? 'pt-perf' : 'pt-int'}">${escapeHtml(r.tipo)}</span>${r.manual ? `<button type="button" class="manual-badge hfc-encerrar" data-ftth-fim="${escapeHtml(r.t)}" title="Tirar da tela este incidente inserido à mão">Encerrar</button>` : ''}<span class="portal-st" title="${escapeHtml([r.mot, r.prev && 'Previsão no portal: ' + r.prev].filter(Boolean).join(' · ') || 'Situação no portal')}">${escapeHtml(r.manual ? 'INSERIDO À MÃO' : r.st || 'SEM STATUS')}</span>`
    + (r.off ? `<span class="portal-off" title="Conexões off-line no momento da exportação">${r.off} off-line</span>` : '') + area;
}
function _portalSelect(t, cf) {
  return `<select class="mpe-input portal-sel" data-portal-area="${escapeHtml(t)}" aria-label="Área do incidente ${escapeHtml(t)}"><option value="">Definir área…</option>${Object.entries(REGIONS).map(([rn, c]) => `<optgroup label="${escapeHtml(rn)}">${Object.keys(c).map(k => `<option value="${k}" ${k === cf ? 'selected' : ''}>${k} · ${escapeHtml(CF_NAMES[k] || '')}</option>`).join('')}</optgroup>`).join('')}</select>`;
}
function _portalDefinirArea(t, cf) {
  const p = _portalLer(), r = _portalTodos().find(x => x.t === t);
  if (!r || (cf && !_isCfKey(cf))) return;
  const antes = makeIdentity('ral', _portalItem(r)), areas = { ...p.areas };
  if (cf) areas[t] = cf; else delete areas[t];
  _portalGravar({ ...p, areas });
  const raw = makeIdentityRaw('ral', _portalItem(r));   /* notas e classificação vão junto */
  if (raw !== antes && typeof setIdentityAlias === 'function') setIdentityAlias(raw, antes);
  _portalRedesenhar();
  if (document.getElementById('portal-modal')?.classList.contains('active')) _portalTotais();
  if (typeof showActionToast === 'function') showActionToast(cf ? `${t} foi para ${cf}` : `${t} voltou para Sem área`, 'success');
}
document.addEventListener('change', e => {
  const s = e.target.closest && e.target.closest('[data-portal-area]');
  if (s) { e.stopPropagation(); _portalDefinirArea(s.dataset.portalArea, s.value); }
}, true);

function _portalRedesenhar() {
  const areas = typeof getUserSavedAreas === 'function' ? getUserSavedAreas() : [];
  buildHfcModalData(areas);
  if (typeof _v2React !== 'undefined' && _v2React.args) renderDashboardV2.apply(null, _v2React.args);
  const ov = document.getElementById('modal-overlay'), k = appState.currentModalKey;
  if (ov && ov.classList.contains('active') && (isFtthKey(k) || isHfcKey(k))) openModal(k, true, document.getElementById('modal-title')?.textContent || 'FTTH');
}

/* ── Inserir à mão (igual ao HFC) ── */
function salvarFtth(d) {
  const t = _hfcNorm(d.numero), p = _portalLer();
  if (!t) return { erro: 'Informe o número do incidente.' };
  if (!_isCfKey(d.cf)) return { erro: 'Escolha o CF.' };
  if (p.itens.some(x => x.t === t)) return { erro: `${t} já veio no CSV do portal. Os dados dele são atualizados pelo CSV.` };
  const ant = p.manual.find(x => x.t === t), ini = d.ini.trim() || (ant ? ant.ini : _mtAgoraTxt());
  if (!parseAbertura(ini)) return { erro: 'Confira o início: use dia/mês/ano hora:minuto.' };
  const novo = { t, ini, st: '', top: d.top.trim().slice(0, 160) || (ant ? ant.top : ''), rede: 'ftth', tipo: d.tipo === 'PERFORMANCE' ? 'PERFORMANCE' : 'INTERRUPÇÃO', cf: d.cf, manual: true };
  if (ant && typeof setIdentityAlias === 'function') {
    const raw = makeIdentityRaw('ral', _portalItem(novo));
    if (raw !== makeIdentityRaw('ral', _portalItem(ant))) setIdentityAlias(raw, makeIdentity('ral', _portalItem(ant)));
  }
  const ok = _portalGravar({ ...p, manual: p.manual.filter(x => x !== ant).concat(novo) });
  return { ok, existia: !!ant, t };
}
function fecharInserirFtth() { document.getElementById('ftth-modal')?.classList.remove('active'); }
function abrirInserirFtth() {
  if (!ftthLiberado()) return;
  let ov = document.getElementById('ftth-modal');
  if (!ov) {
    ov = document.createElement('div');
    ov.className = 'modal-overlay mpe-overlay'; ov.id = 'ftth-modal';
    ov.innerHTML = `<div class="modal-content mpe-box mt-box" role="dialog" aria-modal="true" aria-labelledby="ftth-tit">
      <div class="modal-header"><div><div class="modal-title" id="ftth-tit">Inserir FTTH</div>
        <div class="mpe-sub">Se o incidente já existir, só as informações dele são atualizadas. Fica só neste navegador.</div></div>
        <button type="button" class="modal-close-btn" data-ftth="fechar" aria-label="Fechar">&times;</button></div>
      <form class="mpe-body mt-form">
        <div class="mt-seg" role="radiogroup" aria-label="Tipo de FTTH">
          <label><input type="radio" name="ftth-tipo" value="PERFORMANCE"> Performance · 6h</label>
          <label><input type="radio" name="ftth-tipo" value="INTERRUPÇÃO"> Interrupção · 4h</label></div>
        <div class="mt-grid">
          <label class="mt-campo"><span>Incidente *</span><input id="ftth-num" class="mpe-input" required placeholder="INM0000…" autocomplete="off"></label>
          <label class="mt-campo"><span>CF *</span><select id="ftth-cf" class="mpe-input">${Object.entries(REGIONS).map(([rn, c]) => Object.keys(c).map(k => `<option value="${k}">${k} · ${escapeHtml(rn)}</option>`).join('')).join('')}</select></label>
          <label class="mt-campo"><span>Topologia</span><input id="ftth-top" class="mpe-input" autocomplete="off"></label>
          <label class="mt-campo"><span>Início</span><input id="ftth-ini" class="mpe-input" autocomplete="off"></label></div>
        <div class="mt-aviso" role="status"></div>
        <div class="mpe-acoes"><span class="mpe-esp"></span><button type="button" class="mpe-btn" data-ftth="fechar">Cancelar</button><button type="submit" class="mpe-btn mpe-btn-pri">Inserir FTTH</button></div>
      </form></div>`;
    document.body.appendChild(ov);
    const v = s => ov.querySelector(s).value;
    ov.addEventListener('click', e => { if (e.target === ov || e.target.closest('[data-ftth="fechar"]')) fecharInserirFtth(); });
    ov.addEventListener('keydown', e => { if (e.key === 'Escape') { e.stopPropagation(); fecharInserirFtth(); } });
    ov.querySelector('form').addEventListener('submit', e => {
      e.preventDefault();
      const r = salvarFtth({ numero: v('#ftth-num'), cf: v('#ftth-cf'), top: v('#ftth-top'), ini: v('#ftth-ini'), tipo: ov.querySelector('[name="ftth-tipo"]:checked').value });
      if (r.erro) { ov.querySelector('.mt-aviso').textContent = r.erro; return; }
      fecharInserirFtth(); _portalRedesenhar();
      if (typeof showActionToast === 'function') showActionToast(r.ok ? `${r.t} ${r.existia ? 'atualizado' : 'inserido'}` : 'Sem espaço neste navegador: vale só até fechar a página', r.ok ? 'success' : 'error');
    });
  }
  const base = listBase(appState.currentModalKey);
  if (_isCfKey(base)) ov.querySelector('#ftth-cf').value = base;
  for (const s of ['#ftth-num', '#ftth-top', '#ftth-ini']) ov.querySelector(s).value = '';
  ov.querySelector('#ftth-ini').placeholder = _mtAgoraTxt();
  ov.querySelector('[value="PERFORMANCE"]').checked = true;
  ov.querySelector('.mt-aviso').textContent = '';
  ov.classList.add('active');
  setTimeout(() => ov.querySelector('#ftth-num').focus(), 60);
}
document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('[data-ftth-fim]');
  if (!b) return;
  e.stopPropagation();
  if (!confirm(`Encerrar ${b.dataset.ftthFim}? Ele sai da tela.`)) return;
  const p = _portalLer();
  _portalGravar({ ...p, manual: p.manual.filter(x => x.t !== b.dataset.ftthFim) });
  _portalRedesenhar();
}, true);

/* ── Janela: escolher o CSV e o que contar ── */
function fecharPortalCsv() { document.getElementById('portal-modal')?.classList.remove('active'); }
function abrirPortalCsv() {
  if (!ftthLiberado()) return;
  let ov = document.getElementById('portal-modal');
  if (!ov) {
    ov = document.createElement('div');
    ov.className = 'modal-overlay mpe-overlay'; ov.id = 'portal-modal';
    ov.innerHTML = `<div class="modal-content mpe-box mt-box" role="dialog" aria-modal="true" aria-labelledby="portal-tit">
      <div class="modal-header"><div><div class="modal-title" id="portal-tit">FTTH e HFC do portal</div>
        <div class="mpe-sub">O arquivo é lido neste navegador e não é enviado a ninguém.</div></div>
        <button type="button" class="modal-close-btn" data-portal="fechar" aria-label="Fechar">&times;</button></div>
      <div class="mpe-body portal-corpo">
        <label class="mt-campo"><span>CSV exportado do portal</span><input type="file" id="portal-arq" class="mpe-input" accept=".csv,text/csv"></label>
        <div class="mt-aviso" id="portal-aviso" role="status"></div><div id="portal-resumo"></div></div></div>`;
    document.body.appendChild(ov);
    ov.addEventListener('click', e => {
      if (e.target === ov) return fecharPortalCsv();
      const a = e.target.closest('[data-portal]')?.dataset.portal;
      if (a === 'fechar') fecharPortalCsv();
      else if (a === 'sem') { fecharPortalCsv(); abrirFtth(FTTH_SEM_AREA); }
      else if (a === 'apagar') { _portalGravar({ ..._portalLer(), at: 0, itens: [] }); _portalResumo(); _portalRedesenhar(); }
    });
    ov.addEventListener('keydown', e => { if (e.key === 'Escape') { e.stopPropagation(); fecharPortalCsv(); } });
    ov.addEventListener('change', e => {
      if (e.target.id === 'portal-arq') { _portalImportar(e.target.files[0]); e.target.value = ''; return; }
      const c = e.target.closest('[data-portal-st], [data-portal-int]'); if (!c) return;
      const p = { ..._portalLer() };
      if (c.dataset.portalSt != null) p.fora = c.checked ? p.fora.filter(x => x !== c.dataset.portalSt) : [...p.fora, c.dataset.portalSt];
      else p.interna = c.checked;
      _portalGravar(p); _portalTotais(); _portalRedesenhar();
    });
  }
  document.getElementById('portal-aviso').textContent = '';
  _portalResumo();
  ov.classList.add('active');
  setTimeout(() => ov.querySelector('#portal-arq').focus(), 60);
}
async function _portalImportar(arq) {
  const av = document.getElementById('portal-aviso');
  if (!arq) return;
  if (arq.size > 5e6) { av.textContent = 'O arquivo passa de 5 MB. Exporte só os incidentes abertos.'; return; }
  const buf = await arq.arrayBuffer();
  let txt; try { txt = new TextDecoder('utf-8', { fatal: true }).decode(buf); } catch (e) { txt = new TextDecoder('windows-1252').decode(buf); }
  const r = portalLerCsv(txt);
  if (r.erro) { av.textContent = r.erro; return; }
  const p = _portalLer(), antes = new Map(_portalTodos().map(x => [x.t, x]));
  /* mudou área, topologia ou tipo: notas e classificação continuam no mesmo incidente */
  const areas = Object.fromEntries(Object.entries(p.areas).slice(-500));   /* escolhas à mão continuam, mesmo se o incidente faltar em um arquivo */
  for (const n of r.itens) {
    const a = antes.get(n.t); if (!a || typeof setIdentityAlias !== 'function') continue;
    const de = makeIdentityRaw('ral', _portalItem(n));
    if (de !== makeIdentityRaw('ral', _portalItem(a))) setIdentityAlias(de, makeIdentity('ral', _portalItem(a)));
  }
  const ok = _portalGravar({ at: Date.now(), itens: r.itens, fora: p.fora, interna: p.interna, areas, manual: p.manual });
  av.textContent = (r.ruins ? `${r.ruins} linha(s) sem número ou data válida ficaram de fora. ` : '') + (r.outros ? `${r.outros} linha(s) sem GPON nem NODE na Cat. Prod. 3 ficaram de fora. ` : '') + (ok ? '' : 'Sem espaço neste navegador: os dados valem só até fechar a página.');
  _portalResumo(); _portalRedesenhar();
  if (typeof showActionToast === 'function') showActionToast(`CSV lido: ${r.itens.length} incidente(s)`, 'success');
}
function _portalTotais() {
  const el = document.getElementById('portal-tot'); if (!el) return;
  const v = _portalValendo(), sem = v.filter(r => !_portalCf(r));
  el.innerHTML = `Contando agora: <b>${v.filter(r => r.rede === 'ftth').length} FTTH</b> e <b>${v.filter(r => r.rede === 'hfc').length} HFC</b>.`
    + (sem.length ? `<br><b>${sem.length} sem área.</b> Escolha abaixo e o card vai para o CF. <button type="button" class="hr-link" data-portal="sem">Ver na lista</button>
      <span class="portal-sem">${sem.map(r => `<span class="portal-lin"><span><b>${escapeHtml(r.t)}</b><small>${r.rede === 'ftth' ? 'FTTH' : 'HFC'} · ${escapeHtml(r.tipo)} · ${escapeHtml(r.top)}</small></span>${_portalSelect(r.t, '')}</span>`).join('')}</span>` : '');
}
function _portalResumo() {
  const el = document.getElementById('portal-resumo'), p = _portalLer();
  if (!p.at) { el.innerHTML = ''; return; }
  const cont = {}; p.itens.forEach(r => { cont[r.st] = (cont[r.st] || 0) + 1; });
  const cx = (attr, on, txt, n) => `<label class="portal-op"><input type="checkbox" ${attr} ${on ? 'checked' : ''}> <span>${escapeHtml(txt)}</span> <b>${n}</b></label>`;
  el.innerHTML = `<div class="mpe-sub">Lido em ${new Date(p.at).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }).replace(',', ' às')} · ${p.itens.length} incidente(s) no arquivo</div>
    <fieldset class="portal-ops"><legend>O que contar</legend>${Object.keys(cont).sort().map(s => cx(`data-portal-st="${escapeHtml(s)}"`, !p.fora.includes(s), s || 'SEM STATUS', cont[s])).join('')}
    ${cx('data-portal-int', p.interna, 'Incluir Rede interna', p.itens.filter(r => r.interna).length)}</fieldset>
    <p class="portal-tot" id="portal-tot" aria-live="polite"></p>
    <div class="mpe-acoes"><button type="button" class="mpe-btn" data-portal="apagar">Apagar dados do CSV</button><span class="mpe-esp"></span><button type="button" class="mpe-btn mpe-btn-pri" data-portal="fechar">Pronto</button></div>`;
  _portalTotais();
}
/* Botão "CSV do portal" dentro das listas de FTTH e HFC */
document.addEventListener('sir-list-bar', ev => {
  const box = document.getElementById('list-bar-extra');
  if (!box || !ftthLiberado() || !['ftth', 'hfc'].includes(ev.detail.kind)) return;
  const b = document.createElement('button');
  b.type = 'button'; b.className = 'portal-btn'; b.textContent = 'CSV do portal'; b.title = 'Escolher um CSV novo ou o que contar';
  b.addEventListener('click', e => { e.stopPropagation(); abrirPortalCsv(); });
  box.appendChild(b);
  const n = (modalData.ral[FKEY + FTTH_SEM_AREA] || []).length;
  if (n && ev.detail.base !== FTTH_SEM_AREA) {
    const s = document.createElement('button');
    s.type = 'button'; s.className = 'portal-btn'; s.textContent = `Sem área (${n})`;
    s.addEventListener('click', e => { e.stopPropagation(); abrirFtth(FTTH_SEM_AREA); });
    box.appendChild(s);
  }
});

if (window.SirUI) {
  SirUI.celulaFtth = function ({ cf, valor }) {
    const c = escapeHtml(cf), sem = valor == null;
    return `<button type="button" class="v2-cell v2-ftth${valor ? '' : ' v2-zero'}" data-ftth-cf="${c}" onclick="abrirFtth('${SirUI.js(c)}')"
              title="FTTH ${c}" aria-label="FTTH ${c}: ${sem ? 'sem dados, escolher o CSV' : SirUI.plural(valor, 'incidente', 'incidentes')}">
      <span class="v2-cell-lbl">FTTH</span>
      <span class="v2-cell-val">${sem ? '—' : valor}</span>
    </button>`;
  };
  /* card antigo (sem o React): FTTH depois do HFC e a Qualidade vai para o fim */
  const _cardFtth = SirUI.cardCF;
  SirUI.cardCF = function (p) {
    const html = _cardFtth.apply(this, arguments), f = ftthDados(p.cf);
    if (!f) return html;
    let qual = '';
    return html
      .replace(/<button class="v2-cell v2-qual[\s\S]*?<\/button>/, m => { qual = m.replace('>QUAL<', '>QUALIDADE<'); return ''; })
      .replace(/<button class="v2-cell v2-hfc[\s\S]*?<\/button>/, m => `${m}\n      ${SirUI.celulaFtth({ cf: p.cf, valor: f.valor })}\n      ${qual}`)
      .replace('<div class="v2-tile-cells">', '<div class="v2-tile-cells v2-cells-ftth">');
  };
}
