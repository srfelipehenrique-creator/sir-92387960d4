/* ══════════════════════════════════════════════════════════════
   v337 — FTTH e HFC do SGO, para toda a equipe
   - Card do CF: RAL · REC · HFC · FTTH e, embaixo, QUALIDADE na largura toda.
   - O FTTH funciona como o HFC: começa em 0; todos menos o Apoio inserem e encerram.
     A área de um incidente sem área pode ser definida por qualquer pessoa logada.
   - Menu → Alimentação manual: (Gestor para cima): inserir tickets e enviar o CSV do SGO, que atualiza a lista de todos (rota /portal).
     O arquivo é lido aqui; só vão ao servidor os campos do card. Nomes e matrículas são descartados.
   - Cat. Prod. 3: GPON = FTTH; NODE = HFC (somado ao inserido à mão).
   - Cat. Op. 2: Interrupção ou Performance (aparece no card e define o SLA).
   - Área: vem do Sumário, aceitando os apelidos (N01, N1, NT1, NORTE 1 = NO1…). Sem área
     reconhecida, a pessoa escolhe na lista e o incidente vai para o CF escolhido.
   - SLA a partir do Início: FTTH 4 h (Interrupção) ou 6 h (Performance); HFC 6 h.
   - CSV com mais de 24 h deixa de contar, para ninguém trabalhar com lista velha.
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

const PORTAL_VALE_MS = 24 * 3600000, PORTAL_SYNC_MS = 60000;
/* v340: só Gestor para cima vê (v338: só o Desenvolvedor). Para liberar à equipe toda: false aqui e no worker (PORTAL_RESTRITO). */
const PORTAL_RESTRITO = true, PORTAL_NIVEIS = ['gestor', 'gmaster', 'gerencia', 'dev'];
function ftthLiberado() { const n = typeof sirNivel === 'function' ? sirNivel() : ''; return PORTAL_RESTRITO ? PORTAL_NIVEIS.includes(n) : !!n; }
/* Restrito: ticket do portal não gera evento no mapa, alerta de local nem aviso de VALIDAR, que chegariam a quem não o vê */
function portalTicketRestrito(id) { return PORTAL_RESTRITO && ftthLiberado() && _portalTodos().some(r => _portalItem(r).idFixa === id); }
function portalPodeInserir() { return ftthLiberado() && sirNivel() !== 'apoio'; }   /* mesma regra do HFC: o Apoio só vê */
function portalPodeCsv() { return ftthLiberado() && typeof sirPode === 'function' && sirPode('inserirManual'); }   /* Gestor para cima; o servidor confere */
function isFtthKey(k) { return typeof k === 'string' && k.startsWith(FKEY); }

let _portalCache = null;
const _portalForma = v => ({ rev: v.rev || 0, at: v.at || 0, by: v.by || '', itens: Array.isArray(v.itens) ? v.itens : [], fora: Array.isArray(v.fora) ? v.fora : [],
  interna: !!v.interna, areas: v.areas || {}, manual: Array.isArray(v.manual) ? v.manual : [], orig: v.orig || {}, zer: v.zer || {} });
function _portalLer() {   /* cópia do servidor neste aparelho (vale sem internet) */
  if (_portalCache) return _portalCache;
  let v = null;
  try { v = JSON.parse(localStorage.getItem(LS_PORTAL) || 'null'); } catch (e) { window._sirIgnora?.(e, 'ftth:ler'); }
  return (_portalCache = _portalForma(v || {}));
}
const _portalCsvVale = p => !!p.at && Date.now() - p.at < PORTAL_VALE_MS;
/* CSV (até 24 h) + inseridos à mão */
/* v373: o CSV guardado conta sempre (o servidor já guarda o último). Antes, depois de 24 h os halls e FTTH do CSV sumiam da tela. */
function _portalTodos() { const p = _portalLer(); return p.itens.concat(p.manual); }

/* ── Servidor: ele manda; aqui só fica a cópia ── */
const PORTAL_ERROS = { nivel: 'Seu nível de acesso não permite fazer isso.', sessao: 'Sua sessão terminou. Entre de novo.', nocsv: 'Este incidente já veio no CSV do SGO, que atualiza os dados dele.',
  cf: 'Escolha o CF.', numero: 'Confira o número do incidente.', inicio: 'Confira o início: use dia/mês/ano hora:minuto.', itens: 'O servidor não aceitou o arquivo.', desfazer: 'Não dá mais para desfazer.', limite: 'Há incidentes demais inseridos à mão. Encerre alguns.' };
async function _portalPost(payload) {
  if (!_hfcSrv()) return { erro: 'Sem conexão com o servidor. Tente de novo.' };
  try {
    const r = await fetch(_pushUrl() + '/portal', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ key: _pushKey(), ...payload }) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) return { erro: PORTAL_ERROS[j.error] || `O servidor não respondeu como esperado (${r.status}).` };
    return j.same ? { ok: true } : { ok: true, mudou: _portalAplicar(j) };
  } catch (e) { window._sirIgnora?.(e, 'ftth:servidor'); return { erro: 'Sem conexão. Nada foi alterado; tente de novo.' }; }
}
function _portalAplicar(j) {
  if (!j || typeof j.rev !== 'number' || j.rev < _portalLer().rev) return false;   /* resposta atrasada não volta a lista no tempo */
  _portalCache = _portalForma(j);
  try { localStorage.setItem(LS_PORTAL, JSON.stringify(_portalCache)); } catch (e) { window._sirIgnora?.(e, 'ftth:gravar'); }
  _portalRedesenhar();
  if (document.getElementById('portal-modal')?.classList.contains('active')) {   /* janela aberta e outra pessoa mudou algo */
    if (document.getElementById('portal-resumo').contains(document.activeElement)) _portalTotais(); else _portalResumo();
  }
  return true;
}
let _portalSync = null;
function portalSincronizar() {
  if (!ftthLiberado() || !_hfcSrv()) return Promise.resolve();
  return (_portalSync = _portalSync || (async () => {
    const local = _portalLer(), antigo = !local.rev && (local.at || local.manual.length) ? local : null;   /* v336 guardava só no aparelho */
    const r = await _portalPost({ op: 'list', rev: antigo ? -1 : local.rev });
    if (antigo && r.ok) await _portalSubirAntigo(antigo);
  })().finally(() => { _portalSync = null; }));
}
async function _portalSubirAntigo(v) {
  const s = _portalLer();
  if (v.at && v.itens.length && v.at > s.at && portalPodeCsv()) {
    await _portalPost({ op: 'csv', itens: v.itens }); await _portalPost({ op: 'opcoes', fora: v.fora, interna: v.interna });
    for (const [t, cf] of Object.entries(v.areas)) if (v.itens.some(x => x.t === t)) await _portalPost({ op: 'area', ticket: t, cf });
  }
  for (const m of v.manual) if (!_portalTodos().some(x => x.t === m.t)) await _portalPost({ op: 'set', item: m });
}
setTimeout(portalSincronizar, 1800);
setTimeout(() => { if (!ftthLiberado()) { try { localStorage.removeItem(LS_PORTAL); } catch (e) { window._sirIgnora?.(e, 'ftth:limpar'); } } }, 2000);   /* quem não vê não guarda cópia */
setInterval(() => { if (!document.hidden) portalSincronizar(); }, PORTAL_SYNC_MS);
document.addEventListener('visibilitychange', () => { if (!document.hidden) portalSincronizar(); });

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
const _portalCf = r => r.cf || _portalLer().areas[r.t] || '';
/* → { itens } ou { erro } */
function portalLerCsv(txt) {
  const l = portalLinhasCsv(txt);
  if (l.length < 1) return { erro: 'O arquivo está vazio.' };
  const cab = l[0].map(x => x.trim()), falta = PORTAL_COLS.filter(c => !cab.includes(c));
  if (falta.length) return { erro: `Este não parece ser o CSV do SGO. Falta: ${falta.join(', ')}.` };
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
  const ftth = r.rede === 'ftth', o = (_portalLer().orig[r.t] || {}).o;
  return { ticket: r.t, cfOrigem: _portalCf(r) || 'Sem área', designacao: r.top || 'N/D', abertura: r.ini, extra: r.tipo,
    ...(o ? { idFixa: `ral::${normTicket(r.t)}::${normalizeStr(o[0] || 'SEM AREA')}::${normalizeStr(o[1] || 'N/D')}::${normalizeStr(o[2])}` } : {}),
    slaH: ftth ? (r.tipo === 'PERFORMANCE' ? 6 : 4) : hfcSlaHoras(r.tipo), portal: r, ...(ftth ? { ftth: true } : { hfc: true }) };
}
function _portalValendo() {
  if (!ftthLiberado()) return [];
  const p = _portalLer();
  return _portalTodos().filter(r => r.manual || (!p.fora.includes(r.st) && (p.interna || !r.interna)));
}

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
  if (base === FTTH_SEM_AREA) return 'FTTH e HFC sem área identificada';
  if (_isCfKey(base)) return `FTTH em tela no CF ${base}${CF_NAMES[base] ? ' - ' + CF_NAMES[base] : ''}`;
  return `FTTH · ${base === 'ALL' ? 'Total RRE' : base === 'MY_AREAS_V2' ? 'Minhas áreas' : base}`;
}
function abrirFtth(cf) {
  setTimeout(portalSincronizar, 50);   /* como no HFC: confere na hora com o servidor */
  openModal(FKEY + cf, true, ftthTitulo(cf));
}
/* Célula do número na lista: situação no portal no lugar dos botões do HFC manual */
function portalTicketHTML(item) {
  const r = item.portal;
  /* área não veio no Sumário: escolher aqui manda o card para o CF */
  const cf = _portalCf(r), area = r.cf ? '' : `<label class="portal-area"><span>Área</span>${_portalSelect(r.t, cf)}</label>`;
  return `<span class="hfc-out">${escapeHtml(item.ticket)}</span><span class="portal-tipo ${r.tipo === 'PERFORMANCE' ? 'pt-perf' : 'pt-int'}">${escapeHtml(r.tipo)}</span>${r.manual ? `<button type="button" class="manual-badge hfc-encerrar" data-ftth-fim="${escapeHtml(r.t)}" title="Tirar da tela este incidente inserido à mão">Encerrar</button>` : ''}<span class="portal-st" title="${escapeHtml([r.mot, r.prev && 'Previsão no SGO: ' + r.prev].filter(Boolean).join(' · ') || 'Situação no SGO')}">${escapeHtml(r.manual ? 'INSERIDO À MÃO' : r.st || 'SEM STATUS')}</span>`
    + (r.off ? `<span class="portal-off" title="Conexões off-line no momento da exportação">${r.off} off-line</span>` : '') + area;
}
function _portalSelect(t, cf) {
  return `<select class="mpe-input portal-sel" data-portal-area="${escapeHtml(t)}" aria-label="Área do incidente ${escapeHtml(t)}"><option value="">Definir área…</option>${Object.entries(REGIONS).map(([rn, c]) => `<optgroup label="${escapeHtml(rn)}">${Object.keys(c).map(k => `<option value="${k}" ${k === cf ? 'selected' : ''}>${k} · ${escapeHtml(CF_NAMES[k] || '')}</option>`).join('')}</optgroup>`).join('')}</select>`;
}
async function _portalDefinirArea(t, cf) {
  if (cf && !_isCfKey(cf)) return;
  const r = await _portalPost({ op: 'area', ticket: t, cf });
  if (document.getElementById('portal-modal')?.classList.contains('active')) _portalTotais();
  if (r.erro) _portalRedesenhar();   /* a caixa volta ao valor que vale */
  if (typeof showActionToast === 'function') showActionToast(r.erro || (cf ? `${t} foi para ${cf}` : `${t} voltou para Sem área`), r.erro ? 'error' : 'success');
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

/* ── Inserir à mão (igual ao HFC: vale para toda a equipe) ── */
async function salvarFtth(d) {
  const t = _hfcNorm(d.numero), ant = _portalLer().manual.find(x => x.t === t), ini = d.ini.trim() || (ant ? ant.ini : _mtAgoraTxt());
  if (!t) return { erro: 'Informe o número do incidente.' };
  if (!parseAbertura(ini)) return { erro: PORTAL_ERROS.inicio };
  const r = await _portalPost({ op: 'set', item: { t, ini, top: d.top.trim() || (ant ? ant.top : ''), tipo: d.tipo, cf: d.cf } });
  return r.erro ? r : { ok: true, existia: !!ant, t };
}
function fecharInserirFtth() { document.getElementById('ftth-modal')?.classList.remove('active'); }
function abrirInserirFtth() {
  if (!portalPodeInserir()) return;
  let ov = document.getElementById('ftth-modal');
  if (!ov) {
    ov = document.createElement('div');
    ov.className = 'modal-overlay mpe-overlay'; ov.id = 'ftth-modal';
    ov.innerHTML = `<div class="modal-content mpe-box mt-box" role="dialog" aria-modal="true" aria-labelledby="ftth-tit">
      <div class="modal-header"><div><div class="modal-title" id="ftth-tit">Inserir FTTH</div>
        <div class="mpe-sub">Se o incidente já existir, só as informações dele são atualizadas. ${PORTAL_RESTRITO ? 'Gestor para cima vê.' : 'Toda a equipe vê.'}</div></div>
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
    ov.querySelector('form').addEventListener('submit', async e => {
      e.preventDefault();
      const bt = ov.querySelector('[type="submit"]'), av = ov.querySelector('.mt-aviso');
      if (bt.disabled) return;
      bt.disabled = true; av.textContent = '';
      const r = await salvarFtth({ numero: v('#ftth-num'), cf: v('#ftth-cf'), top: v('#ftth-top'), ini: v('#ftth-ini'), tipo: ov.querySelector('[name="ftth-tipo"]:checked').value });
      bt.disabled = false;
      if (r.erro) { av.textContent = r.erro; return; }
      fecharInserirFtth();
      if (typeof showActionToast === 'function') showActionToast(`${r.t} ${r.existia ? 'atualizado' : 'inserido'}`, 'success');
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
  if (!confirm(`Encerrar ${b.dataset.ftthFim}? Ele sai da tela de todos que veem; as notas ficam guardadas.`)) return;
  _portalPost({ op: 'del', ticket: b.dataset.ftthFim }).then(r => { if (typeof showActionToast === 'function') showActionToast(r.erro || `${b.dataset.ftthFim} encerrado`, r.erro ? 'error' : 'success'); });
}, true);

/* ── Janela: escolher o CSV e o que contar ── */
function fecharPortalCsv() { document.getElementById('portal-modal')?.classList.remove('active'); }
function abrirAlimentacao() {
  if (!portalPodeCsv()) return;
  if (typeof closeAppMenu === 'function') closeAppMenu();
  setTimeout(portalSincronizar, 50);
  let ov = document.getElementById('portal-modal');
  if (!ov) {
    ov = document.createElement('div');
    ov.className = 'modal-overlay mpe-overlay'; ov.id = 'portal-modal';
    ov.innerHTML = `<div class="modal-content mpe-box mt-box" role="dialog" aria-modal="true" aria-labelledby="portal-tit">
      <div class="modal-header"><div><div class="modal-title" id="portal-tit">Alimentação manual</div>
        <div class="mpe-sub">${PORTAL_RESTRITO ? 'O FTTH e o CSV do SGO aparecem de Gestor para cima. RAL, REC e HFC inseridos à mão vão para a equipe.' : 'O que entra aqui aparece para toda a equipe.'}</div></div>
        <button type="button" class="modal-close-btn" data-portal="fechar" aria-label="Fechar">&times;</button></div>
      <div class="mpe-body portal-corpo">
        <section class="alim-sec" aria-labelledby="alim-t1"><h3 id="alim-t1">Inserir um ticket</h3>
          <div class="alim-bts"><button type="button" class="mpe-btn" data-portal="ins-ral">RAL ou REC</button><button type="button" class="mpe-btn" data-portal="ins-hfc">HFC</button><button type="button" class="mpe-btn" data-portal="ins-ftth">FTTH</button></div></section>
        <section class="alim-sec" id="alim-csv" aria-labelledby="alim-t2"><h3 id="alim-t2">Arquivo CSV do SGO</h3>
          <p class="mpe-sub">Envie o arquivo exportado do SGO e o painel preenche FTTH e HFC em cada área. Nomes e matrículas não são enviados.</p>
          <label class="mt-campo"><span>Escolha ou arraste o arquivo</span><input type="file" id="portal-arq" class="mpe-input" accept=".csv,text/csv,text/comma-separated-values,application/csv,application/vnd.ms-excel,text/plain"></label></section>
        <div class="mt-aviso" id="portal-aviso" role="status"></div><div id="portal-resumo"></div>
        <section class="alim-sec" id="alim-base" aria-labelledby="alim-t4" hidden><h3 id="alim-t4">Base CSV / Planilha</h3>
          <p class="mpe-sub">Exporta a base completa em CSV e importa notas ou planilhas. Só o Desenvolvedor vê esta parte.</p>
          <button type="button" class="mpe-btn alim-base-bt" data-portal="base">Abrir importar e exportar</button></section>
        <section class="alim-sec" id="alim-zerar" aria-labelledby="alim-t3" hidden></section></div></div>`;
    document.body.appendChild(ov);
    ov.addEventListener('click', e => {
      if (e.target === ov) return fecharPortalCsv();
      const a = e.target.closest('[data-portal]')?.dataset.portal;
      if (a === 'fechar') fecharPortalCsv();
      else if (a === 'base') { fecharPortalCsv(); openExportDev(); }   /* v345: saiu do menu e veio para cá */
      else if (a && a.startsWith('ins-')) { fecharPortalCsv(); (a === 'ins-ftth' ? abrirInserirFtth : a === 'ins-hfc' ? abrirInserirHfc : abrirInserirManual)(); }
      else if (a && /^(zerar|desfazer)-/.test(a)) _portalZerar(...a.split('-'));
      else if (a === 'sem') { fecharPortalCsv(); abrirFtth(FTTH_SEM_AREA); }
      else if (a === 'apagar' && confirm('Apagar os dados do CSV para todos que veem? O que foi inserido à mão continua.')) _portalPost({ op: 'limpar' }).then(_portalFim);
    });
    ov.addEventListener('keydown', e => { if (e.key === 'Escape') { e.stopPropagation(); fecharPortalCsv(); } });
    ov.addEventListener('change', e => {
      if (e.target.id === 'portal-arq') { _portalImportar(e.target.files[0]); e.target.value = ''; return; }
      const c = e.target.closest('[data-portal-st], [data-portal-int]'); if (!c) return;
      const p = { fora: _portalLer().fora, interna: _portalLer().interna };
      if (c.dataset.portalSt != null) p.fora = c.checked ? p.fora.filter(x => x !== c.dataset.portalSt) : [...p.fora, c.dataset.portalSt];
      else p.interna = c.checked;
      _portalPost({ op: 'opcoes', ...p }).then(_portalFim);
    });
  }
  document.getElementById('portal-aviso').textContent = '';
  ov.querySelector('#alim-csv').hidden = !portalPodeCsv();
  ov.querySelector('#alim-base').hidden = sirNivel() !== 'dev';
  _portalResumo();
  ov.classList.add('active');
  setTimeout(() => ov.querySelector('[data-portal="ins-ral"]').focus(), 60);
}
async function _portalImportar(arq) {
  const av = document.getElementById('portal-aviso');
  if (!arq) return;
  if (arq.size > 5e6) { av.textContent = 'O arquivo passa de 5 MB. Exporte só os incidentes abertos.'; return; }
  const buf = await arq.arrayBuffer(), ini = new Uint8Array(buf.slice(0, 2));
  if (ini[0] === 0x50 && ini[1] === 0x4b) { av.textContent = 'Este é um arquivo do Excel. No SGO, exporte em CSV e envie de novo.'; return; }
  let txt; try { txt = new TextDecoder('utf-8', { fatal: true }).decode(buf); } catch (e) { txt = new TextDecoder('windows-1252').decode(buf); }
  const r = portalLerCsv(txt);
  if (r.erro) { av.textContent = r.erro; return; }
  if (r.itens.length > 1500) { av.textContent = 'São mais de 1.500 incidentes. Exporte só os abertos.'; return; }
  av.textContent = 'Enviando…';
  const j = await _portalPost({ op: 'csv', itens: r.itens });
  _portalFim(j);
  if (j.erro) return;
  av.textContent = (r.ruins ? `${r.ruins} linha(s) sem número ou data válida ficaram de fora. ` : '') + (r.outros ? `${r.outros} linha(s) sem GPON nem NODE na Cat. Prod. 3 ficaram de fora. ` : '');
  if (typeof showActionToast === 'function') showActionToast(`CSV lido: ${r.itens.length} incidente(s)${PORTAL_RESTRITO ? ', já para os gestores' : ', já para toda a equipe'}`, 'success');
}
function _portalFim(r) {
  const av = document.getElementById('portal-aviso');
  if (av) av.textContent = r.erro || '';
  _portalResumo();
}
/* ── v341: zerar FTTH ou HFC de todas as áreas (só Desenvolvedor; o servidor confere) ── */
const _portalQtd = rede => _portalLer().itens.concat(_portalLer().manual).filter(r => r.rede === rede).length + (rede === 'hfc' ? _hfcRead().items.length : 0);
function _portalZerarUI() {
  const el = document.getElementById('alim-zerar'); if (!el) return;
  el.hidden = sirNivel() !== 'dev'; if (el.hidden) { el.innerHTML = ''; return; }
  const z = _portalLer().zer, h = `<h3 id="alim-t3">Zerar dados</h3><p class="mpe-sub">Tira de todas as áreas o que veio do CSV e o que foi inserido à mão. As notas ficam guardadas. Só o Desenvolvedor vê esta parte.</p>
    <div class="alim-bts alim-bts-2">${['ftth', 'hfc'].map(r => { const n = _portalQtd(r); return `<button type="button" class="mpe-btn alim-zera" data-portal="zerar-${r}" ${n ? '' : 'disabled'}>Zerar ${r.toUpperCase()} (${n})</button>`; }).join('')}</div>
    ${['ftth', 'hfc'].filter(r => z[r] && Date.now() - z[r].at < 86400000).map(r => `<p class="mpe-sub alim-volta">${r.toUpperCase()} zerado: ${z[r].n} incidente(s). <button type="button" class="hr-link" data-portal="desfazer-${r}">Desfazer</button></p>`).join('')}`;
  if (el._h !== h) { el._h = h; el.innerHTML = h; }
}
let _portalZerando = false;
async function _portalZerar(op, rede) {
  if (_portalZerando) return;
  const R = rede.toUpperCase(), av = document.getElementById('portal-aviso');
  _portalZerando = true;
  try {
    if (rede === 'hfc') await hfcSincronizar();   /* envia o que está pendente aqui, para a conta e a cópia saírem completas */
    if (rede === 'hfc' && (_hfcRead().del?.length || _hfcRead().items.some(r => r.srv !== true && r.srv !== 'erro'))) { av.textContent = 'Há HFC deste aparelho que ainda não chegou ao servidor. Confira a internet e tente de novo.'; return; }
    if (op === 'zerar' && !confirm(`Zerar ${R} em todas as áreas?\n\n${_portalQtd(rede)} incidente(s) saem da tela ${rede === 'hfc' ? 'de toda a equipe, inclusive os inseridos à mão por outras pessoas' : 'de todos que veem o FTTH'}. Dá para desfazer em até 24 horas, se ninguém enviar um CSV novo antes.${_portalLer().zer[rede] ? ` O ${R} zerado antes não poderá mais voltar.` : ''}`)) return;
    av.textContent = op === 'zerar' ? 'Zerando…' : 'Desfazendo…';
    const r = await _portalPost({ op, rede });
    if (!r.erro && rede === 'hfc') {
      if (op === 'zerar') { const c = _hfcRead(); _hfcWrite({ ...c, items: c.items.filter(r => r.srv === false) }); _hfcAtualizarTela(); }
      await hfcSincronizar();
    }
    _portalFim(r);
    if (!r.erro && typeof showActionToast === 'function') showActionToast(op === 'zerar' ? `${R} zerado em todas as áreas` : `${R} voltou como estava`, 'success');
  } finally { _portalZerando = false; }
}
function _portalTotais() {
  _portalZerarUI();
  const el = document.getElementById('portal-tot'); if (!el) return;
  const v = _portalValendo(), sem = v.filter(r => !_portalCf(r));
  el.innerHTML = `Contando agora: <b>${v.filter(r => r.rede === 'ftth').length} FTTH</b> e <b>${v.filter(r => r.rede === 'hfc').length} HFC</b>.`
    + (sem.length ? `<br><b>${sem.length} sem área.</b> Escolha abaixo e o card vai para o CF. <button type="button" class="hr-link" data-portal="sem">Ver na lista</button>
      <span class="portal-sem">${sem.map(r => `<span class="portal-lin"><span><b>${escapeHtml(r.t)}</b><small>${r.rede === 'ftth' ? 'FTTH' : 'HFC'} · ${escapeHtml(r.tipo)} · ${escapeHtml(r.top)}</small></span>${_portalSelect(r.t, '')}</span>`).join('')}</span>` : '');
}
const _portalQuando = p => `CSV de ${new Date(p.at).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }).replace(',', '')}${p.by ? ' · ' + p.by : ''}${_portalCsvVale(p) ? '' : ' · há mais de 24 h, envie o CSV de novo para atualizar'}`;
function _portalResumo() {
  const el = document.getElementById('portal-resumo'), p = _portalLer();
  if (!el) return;
  const pode = portalPodeCsv(), tot = '<div class="portal-tot" id="portal-tot" aria-live="polite"></div>';
  if (!p.at) { el.innerHTML = p.manual.length ? tot : ''; _portalTotais(); return; }
  const cont = {}; p.itens.forEach(r => { cont[r.st] = (cont[r.st] || 0) + 1; });
  const cx = (attr, on, txt, n) => `<label class="portal-op"><input type="checkbox" ${attr} ${on ? 'checked' : ''}> <span>${escapeHtml(txt)}</span> <b>${n}</b></label>`;
  el.innerHTML = `<div class="mpe-sub">${escapeHtml(_portalQuando(p))} · ${p.itens.length} incidente(s) no arquivo</div>
    ${pode ? `<fieldset class="portal-ops"><legend>O que contar</legend>${Object.keys(cont).sort().map(s => cx(`data-portal-st="${escapeHtml(s)}"`, !p.fora.includes(s), s || 'SEM STATUS', cont[s])).join('')}
    ${cx('data-portal-int', p.interna, 'Incluir Rede interna', p.itens.filter(r => r.interna).length)}</fieldset>` : ''}
    ${tot}
    ${pode ? '<div class="mpe-acoes"><button type="button" class="mpe-btn" data-portal="apagar">Apagar dados do CSV</button><span class="mpe-esp"></span><button type="button" class="mpe-btn mpe-btn-pri" data-portal="fechar">Pronto</button></div>' : ''}`;
  _portalTotais();
}
/* Nas listas de FTTH e HFC: de quando é o CSV e atalho para os sem área */
document.addEventListener('sir-list-bar', ev => {
  const box = document.getElementById('list-bar-extra');
  if (!box || !ftthLiberado() || !['ftth', 'hfc'].includes(ev.detail.kind)) return;
  const p = _portalLer();
  if (p.at) { const i = document.createElement('span'); i.className = 'portal-quando'; i.textContent = _portalQuando(p); box.appendChild(i); }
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
