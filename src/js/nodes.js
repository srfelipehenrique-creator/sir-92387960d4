/* ══════════════════════════════════════════════════════════════
   Endereços de Node
   - Busca por node → título + HEADEND/HUB, ROTA, SEGMENTAÇÃO,
     FABRICANTE, MODELO, ENDEREÇO, NÚMERO/REFERÊNCIA
   - Botão de balão (pino) abre o endereço no Google Maps
   - A base fica no servidor, protegida pela chave do SIR
     (não vai para o GitHub público). Fica guardada no aparelho
     para abrir rápido e funcionar sem internet.
   - "Atualizar base": escolha a planilha .xlsx; ela é lida aqui
     mesmo no aparelho e enviada ao servidor para todos.
   - v369: node sem endereço mostra um campo para digitar; o que for
     salvo vai para a base de todos e fica. Node que não existe na
     base pode ser cadastrado na hora (hub, rota e endereço).
   Linha: [node, headend, rota, segmentação, fabricante, modelo, endereço, número/ref, região]
   - v59: a mesma busca também procura nas SIGLAS (base do antigo
     "Buscador de Siglas", em data/siglas.json — carregada só quando
     a janela abre). Resultados de siglas usam o mesmo cartão.
   ══════════════════════════════════════════════════════════════ */

const LS_NODES = 'sir_nodes_cache';
const NODES_MAX_RESULTS = 60;
/* v168: leitor de planilhas 0.20.3 (corrige falhas da 0.18.5 com arquivos adulterados) — mesmo endereço oficial usado no alimentar offline */
const XLSX_CDN = 'https://cdn.sheetjs.com/xlsx-0.20.3/package/dist/xlsx.full.min.js';

let _nodes = { at: 0, rows: [], idx: null };
try { const c = JSON.parse(localStorage.getItem(LS_NODES) || 'null'); if (c && Array.isArray(c.rows)) _nodes = { at: c.at || 0, rows: c.rows, idx: null }; } catch (e) { window._sirIgnora?.(e, 'nodes:23'); }

const _ndNorm = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase().replace(/\s+/g, ' ').trim();
function _ndUrl() { return typeof _pushUrl === 'function' ? _pushUrl() : ''; }
function _ndKey() { return typeof _pushKey === 'function' ? _pushKey() : ''; }
function _ndReady() { return !!(_ndUrl() && location.protocol === 'https:'); }

/* ── Google Maps: monta "endereço, número, rota, cidade - UF" ── */
const _ND_RIO = new Set(['CENTRO-SUL', 'NORTE', 'OESTE']);
const _ND_ES  = new Set(['SERRA', 'VILA VELHA', 'VITORIA', 'CARIACICA', 'CACHOEIRA DE ITAPEMIRIM']);
function nodeMapQuery(r) {
  const [, headend, rota, , , , end, num, regiao] = r;
  const reg = _ndNorm(regiao), he = _ndNorm(headend).replace(/\s*-\s*BLUE TV$/, '');
  const es = _ND_ES.has(reg) || _ND_ES.has(he);
  let cidade = '';
  if (_ND_RIO.has(reg)) cidade = 'Rio de Janeiro';
  else if (es) cidade = _ND_ES.has(reg) ? regiao : headend;
  else if (reg !== 'BAIXADA FLUMINENSE') cidade = he ? headend.replace(/\s*-\s*BLUE TV$/i, '') : '';
  const partes = [end, num && num !== '-' ? num : '', rota, cidade].map(x => String(x || '').trim()).filter(Boolean);
  return partes.join(', ') + ` - ${es ? 'ES' : 'RJ'}, Brasil`;
}
function nodeMapUrl(r) { return 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(nodeMapQuery(r)); }
/* v369: link curto para a mensagem copiada (o botão Mapa segue com o endereço completo) */
function _ndLinkCurto(txt) {
  const q = String(txt || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\w\s,./-]+/g, ' ').replace(/\s*,\s*/g, ',').replace(/,{2,}/g, ',').trim().replace(/\s+/g, '+');
  return 'https://maps.google.com/?q=' + q;
}
function nodeMapLink(r) {
  const x = r.slice(); x[2] = String(x[2] || '').replace(/\s+\d+$/, '');   /* "MEIER 2" é a rota; no mapa vale o bairro "MEIER" */
  return _ndLinkCurto(nodeMapQuery(x).replace(/, Brasil$/, '').replace(/(Rio de Janeiro) - RJ$/, '$1').replace(/ - (RJ|ES)$/, ' $1'));
}
function openNodeMap(i) {
  const r = _nodes.rows[i];
  if (!r) return;
  window.open(nodeMapUrl(r), '_blank', 'noopener,noreferrer');
}

/* ── Siglas (v58; v69: em segundo plano) ──
   O arquivo (data/siglas.json, ~11 MB), o índice e a busca ficam num
   trabalhador em segundo plano (js/siglas-worker.js), para a janela não
   travar. A tela guarda só os itens que está mostrando (para Copiar e Mapa).
   Sem esse recurso no aparelho, faz tudo aqui mesmo (js/siglas-busca.js). */
const SIGLAS_URL = 'data/siglas.json';
let _sg = { pronto: false, total: 0, loading: null, err: false, itens: new Map(), worker: null, seq: 0, pend: new Map(), local: false };
function _sgWorker() {
  if (_sg.worker || _sg.local) return _sg.worker;
  try {
    const w = new Worker('js/siglas-worker.js');
    w.onmessage = e => {
      const m = e.data || {};
      if (m.tipo === 'resultado') { const f = _sg.pend.get(m.id); if (f) { _sg.pend.delete(m.id); f(m); } }
      else if (m.tipo === 'pronto' || m.tipo === 'erro') { const f = _sg.pend.get('load'); if (f) { _sg.pend.delete('load'); f(m); } }
    };
    w.onerror = () => { _sgUsarLocal(); };
    _sg.worker = w;
  } catch (e) { _sg.local = true; }
  return _sg.worker;
}
/* Sem trabalhador (ou ele falhou): usa a página mesmo */
function _sgUsarLocal() {
  if (_sg.worker) { try { _sg.worker.terminate(); } catch (e) { window._sirIgnora?.(e, 'nodes:74'); } }
  _sg.worker = null; _sg.local = true;
  const f = _sg.pend.get('load'); if (f) { _sg.pend.delete('load'); f({ tipo: 'local' }); }
  _sg.pend.forEach((fn, id) => fn({ tipo: 'resultado', id, res: { exact: [], starts: [], has: [], text: [] }, itens: {} }));
  _sg.pend.clear();
}
function _sgLoad() {
  if (_sg.pronto) return Promise.resolve();
  if (_sg.loading) return _sg.loading;
  _sg.err = false;
  const url = new URL(SIGLAS_URL, location.href).href;
  const local = () => fetch(url).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(j => { SiglasBusca.carregar(j); _sg.total = SiglasBusca.total(); _sg.pronto = true; });
  const w = _sgWorker();
  _sg.loading = (w
    ? new Promise(res => { _sg.pend.set('load', res); w.postMessage({ tipo: 'carregar', url }); })
        .then(m => {
          if (m.tipo === 'pronto') { _sg.total = m.total; _sg.pronto = true; return; }
          if (m.tipo === 'local') return local();
          throw new Error(m.msg || 'erro');
        })
    : local())
    .catch(() => { _sg.err = true; })
    .finally(() => { _sg.loading = null; });
  return _sg.loading;
}
/* Busca as siglas → Promise de { exact, starts, has, text } (e guarda os itens a mostrar) */
function _sgBuscar(q, limite) {
  const vazio = { exact: [], starts: [], has: [], text: [] };
  if (!_sg.pronto || !String(q).trim()) return Promise.resolve(vazio);
  const guardar = (res, itens) => { _sg.itens = new Map(Object.entries(itens).map(([k, v]) => [+k, v])); return res; };
  if (_sg.local || !_sg.worker) {
    const res = SiglasBusca.buscar(q), itens = {};
    for (const t of Object.keys(res)) res[t].slice(0, limite).forEach(i => { itens[i] = SiglasBusca.item(i); });
    return Promise.resolve(guardar(res, itens));
  }
  const id = ++_sg.seq;
  return new Promise(res => { _sg.pend.set(id, res); _sg.worker.postMessage({ tipo: 'buscar', id, q, limite }); })
    .then(m => guardar(m.res, m.itens));
}
function sgItem(i) { return _sg.itens.get(i) || null; }
const _sgIsMovel = it => /SITE DA M[OÓ]VEL/i.test(it.tipo || '');
function sgMapUrl(it) {
  return 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(`${it.end}${it.uf ? ' - ' + it.uf : ''}, Brasil`);
}
function openSiglaMap(i) {
  const it = sgItem(i);
  if (!it || !it.end) { if (typeof showActionToast === 'function') showActionToast('Sem endereço para abrir no mapa', 'error'); return; }
  window.open(sgMapUrl(it), '_blank', 'noopener,noreferrer');
}
function formatSiglaMsg(it) {
  const v = x => { x = String(x || '').trim(); return x && x !== '-' ? x : ''; };
  const L = [`🏷️ *SIGLA ${v(it.sigla) || '—'}*`, ''];
  if (v(it.tipo)) L.push(`🏗️ *Tipo de site:* ${v(it.tipo)}`);
  if (!_sgIsMovel(it)) {
    if (v(it.predio))   L.push(`🏢 *Prédio:* ${v(it.predio)}`);
    if (v(it.razao))    L.push(`🏛️ *Razão social:* ${v(it.razao)}`);
    if (v(it.fantasia)) L.push(`✨ *Nome fantasia:* ${v(it.fantasia)}`);
  }
  L.push('');
  L.push(`📍 *Endereço:* ${v(it.end) || '—'}`);
  if (v(it.end)) L.push(`🗺️ ${_ndLinkCurto(it.end + (it.uf ? ' ' + it.uf : ''))}`);
  return L.join('\n');
}
async function _ndCopyText(text, btn, okMsg) {
  const ok = typeof _waWrite === 'function' ? await _waWrite(text)
    : await navigator.clipboard.writeText(text).then(() => true, () => false);
  if (btn) {
    const lbl = btn.querySelector('span');
    btn.classList.toggle('done', ok);
    if (lbl) lbl.textContent = ok ? 'Copiado' : 'Erro';
    setTimeout(() => { btn.classList.remove('done'); if (lbl) lbl.textContent = 'Copiar'; }, 1600);
  }
  if (typeof showActionToast === 'function')
    showActionToast(ok ? okMsg : 'Não foi possível copiar', ok ? 'success' : 'error');
}
function copySiglaInfo(i, btn) {
  const it = sgItem(i);
  if (!it) return;
  _ndCopyText(formatSiglaMsg(it), btn, `Sigla ${it.sigla || ''} copiada — cole na conversa`);
}

/* ── Copiar as informações do node para enviar por mensagem (WhatsApp etc.) ── */
function formatNodeMsg(r) {
  const v = x => { x = String(x || '').trim(); return x && x !== '-' ? x : ''; };
  const L = [];
  L.push(`📡 *NODE ${v(r[0])}*`);
  L.push('');
  if (v(r[1])) L.push(`🏢 *Headend/Hub:* ${v(r[1])}`);
  if (v(r[2])) L.push(`🛣️ *Rota:* ${v(r[2])}`);
  if (v(r[3])) L.push(`🔀 *Segmentação:* ${v(r[3])}`);
  if (v(r[4])) L.push(`🏭 *Fabricante:* ${v(r[4])}`);
  if (v(r[5])) L.push(`⚙️ *Modelo:* ${v(r[5])}`);
  L.push('');
  L.push(`📍 *Endereço:* ${v(r[6]) || '—'}`);
  if (v(r[7])) L.push(`🔢 *Número/Ref.:* ${v(r[7])}`);
  L.push(`🗺️ ${nodeMapLink(r)}`);
  return L.join('\n');
}
async function copyNodeInfo(i, btn) {
  const r = _nodes.rows[i];
  if (!r) return;
  return _ndCopyText(formatNodeMsg(r), btn, `Node ${r[0]} copiado — cole na conversa`);
}

/* ── Janela ── */
function _ndModal() {
  let ov = document.getElementById('nodes-modal');
  if (ov) return ov;
  ov = document.createElement('div');
  ov.className = 'modal-overlay';
  ov.id = 'nodes-modal';
  ov.addEventListener('click', closeNodes);
  ov.innerHTML = `
    <div class="modal-content nodes-modal-content" onclick="event.stopPropagation()">
      <div class="modal-header">
        <div class="modal-title">ENDEREÇOS</div>
        <div class="modal-tools">
          <button type="button" class="modal-csv-btn" id="nodes-update-btn" title="Enviar uma planilha .xlsx nova para todos">Atualizar base</button>
          <button class="modal-close-btn" onclick="closeNodes()">&times;</button>
        </div>
      </div>
      <div class="nodes-search">
        <input type="search" id="nodes-q" placeholder="Buscar node ou sigla (ex.: IPNG, ARS RP)" autocomplete="off" autocapitalize="characters" spellcheck="false">
        <div class="nodes-status" id="nodes-status"></div>
      </div>
      <div class="nodes-results" id="nodes-results"></div>
      <input type="file" id="nodes-file" accept=".xlsx,.xls" hidden>
    </div>`;
  document.body.appendChild(ov);
  const q = ov.querySelector('#nodes-q');
  let t; q.addEventListener('input', () => { clearTimeout(t); t = setTimeout(renderNodeResults, 120); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && ov.classList.contains('active')) closeNodes(); });
  ov.querySelector('#nodes-update-btn').addEventListener('click', () => ov.querySelector('#nodes-file').click());
  ov.querySelector('#nodes-file').addEventListener('change', e => { const f = e.target.files[0]; e.target.value = ''; if (f && window.sirArquivoOk(f, 40, ['.xlsx', '.xls'])) uploadNodesXlsx(f); });
  ov.querySelector('#nodes-results').addEventListener('click', e => {
    const b = e.target.closest('[data-map]');
    if (b) { openNodeMap(Number(b.dataset.map)); return; }
    const c = e.target.closest('[data-ndcopy]');
    if (c) { copyNodeInfo(Number(c.dataset.ndcopy), c); return; }
    const sm = e.target.closest('[data-sgmap]');
    if (sm) { openSiglaMap(Number(sm.dataset.sgmap)); return; }
    const sc = e.target.closest('[data-sgcopy]');
    if (sc) copySiglaInfo(Number(sc.dataset.sgcopy), sc);
  });
  ov.querySelector('#nodes-results').addEventListener('submit', e => { e.preventDefault(); if (e.target.dataset.ndform) salvarEndereco(e.target); });
  return ov;
}

function openNodes(origem) {   /* origem: botão que abriu (v370: a janela nasce dele) */
  const ov = _ndModal();
  const mostrar = () => { ov.classList.add('active'); renderNodeResults(); };
  if (typeof SirGota !== 'undefined') SirGota.abrir(origem instanceof Element ? origem : null, ov, mostrar); else mostrar();
  /* a janela pode demorar um quadro para ficar visível: tenta de novo se o foco não pegou */
  [60, 260, 600].forEach(t => setTimeout(() => { if (ov.classList.contains('active') && !ov.contains(document.activeElement)) ov.querySelector('#nodes-q').focus({ preventScroll: true }); }, t));
  syncNodes();
  if (!_sg.pronto) _sgLoad().then(renderNodeResults);
}
function closeNodes() {
  const ov = document.getElementById('nodes-modal');
  if (!ov) return;
  const esconder = () => ov.classList.remove('active');
  if (typeof SirGota !== 'undefined') SirGota.fechar(ov, esconder); else esconder();
}

function _ndStatus(html) { const s = document.getElementById('nodes-status'); if (s) s.innerHTML = html; }
function _ndInfo() {
  const p = [];
  if (_nodes.rows.length) {
    const d = _nodes.at ? new Date(_nodes.at).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: '2-digit', hour: '2-digit', minute: '2-digit' }).replace(',', '') : '';
    p.push(`${_nodes.rows.length.toLocaleString('pt-BR')} nodes na base${d ? ' (atualizada em ' + d + ')' : ''}`);
  }
  if (_sg.pronto) p.push(`${_sg.total.toLocaleString('pt-BR')} siglas`);
  else if (_sg.loading) p.push('carregando siglas…');
  else if (_sg.err) p.push('siglas indisponíveis');
  return p.join(' · ');
}

/* ── Busca ── */
function _ndIndex() {
  if (_nodes.idx) return _nodes.idx;
  _nodes.idx = _nodes.rows.map(r => ({ n: _ndNorm(r[0]), a: _ndNorm([r[6], r[7], r[2], r[1]].join(' ')) }));
  return _nodes.idx;
}
function searchNodes(q) {
  q = _ndNorm(q);
  if (!q) return [];
  const idx = _ndIndex(), exact = [], starts = [], has = [], addr = [];
  idx.forEach((x, i) => {
    if (x.n === q) exact.push(i);
    else if (x.n.startsWith(q)) starts.push(i);
    else if (x.n.includes(q)) has.push(i);
    else if (q.length >= 4 && x.a.includes(q)) addr.push(i);
  });
  const byName = (a, b) => idx[a].n.localeCompare(idx[b].n);
  return [...exact, ...starts.sort(byName), ...has.sort(byName), ...addr.sort(byName)];
}
/* Junta nodes e siglas na mesma lista, do mais parecido para o menos */
function searchAll(q, sg) {   /* sg: resultado de _sgBuscar */
  const qn = _ndNorm(q);
  const tiers = { exact: [], starts: [], has: [], text: [] };
  if (_nodes.rows.length) {
    const idx = _ndIndex();
    searchNodes(q).forEach(i => {
      const n = idx[i].n;
      tiers[n === qn ? 'exact' : n.startsWith(qn) ? 'starts' : n.includes(qn) ? 'has' : 'text'].push({ k: 'n', i });
    });
  }
  sg = sg || { exact: [], starts: [], has: [], text: [] };
  for (const t of Object.keys(tiers)) sg[t].forEach(i => tiers[t].push({ k: 's', i }));
  return [...tiers.exact, ...tiers.starts, ...tiers.has, ...tiers.text];
}

let _ndRenderSeq = 0;
function renderNodeResults() {
  const box = document.getElementById('nodes-results');
  if (!box) return;
  const q = document.getElementById('nodes-q').value;
  const seq = ++_ndRenderSeq;
  if (q.trim()) {
    /* v69: siglas buscadas em segundo plano; só desenha a resposta da última busca digitada */
    _sgBuscar(q, NODES_MAX_RESULTS).then(sg => { if (seq === _ndRenderSeq) _ndDrawResults(box, q, sg); });
    return;
  }
  _ndDrawResults(box, q, null);
}
/* v369 — endereço digitado à mão, para o node que ainda não tem */
const _ndVazio = v => ['', '0', '-', '—'].includes(String(v ?? '').trim());
/* Mesma regra do servidor (/nodes/set): Gerência e Desenvolvedor. Sem conta (chave comum), o servidor decide. */
function _ndPodeEditar() {
  if (!_ndReady()) return false;
  const n = typeof sirNivel === 'function' ? sirNivel() : '';
  return !n || ['dev', 'gerencia'].includes(n);
}
const _ndCampo = (nome, rotulo, max, extra = '') => `<label class="nd-campo"><span class="nd-l">${rotulo}</span><input name="${nome}" maxlength="${max}" autocomplete="off" ${extra}></label>`;
function _ndFormEndereco(r) {
  return `<form class="nd-form nd-wide" data-ndform="${escapeHtml([r[0], r[1], r[2]].join('|'))}" data-node="${escapeHtml(r[0])}" data-hub="${escapeHtml(r[1] || '')}" data-rota="${escapeHtml(r[2] || '')}">
        ${_ndCampo('end', 'Endereço (ainda não cadastrado)', 200, 'required placeholder="Rua, avenida…"')}
        ${_ndCampo('num', 'Número/Referência', 200)}
        <button type="submit" class="nd-salvar">Salvar endereço</button>
      </form>`;
}
function _ndFormNovo(q) {
  const node = _ndNorm(q);
  if (!_nodes.rows.length || !/^(?=.*[A-Z])[A-Z0-9]{3,10}$/.test(node) || !_ndPodeEditar()) return '';
  const lista = (id, c) => `<datalist id="${id}">${[...new Set(_nodes.rows.map(r => String(r[c] || '').trim()).filter(v => !_ndVazio(v)))].sort((a, b) => a.localeCompare(b, 'pt-BR')).map(v => `<option value="${escapeHtml(v)}"></option>`).join('')}</datalist>`;
  return `<div class="nd-card nd-novo">
      <div class="nd-head"><div class="nd-title">${escapeHtml(node)}</div><span class="nd-kind">Node novo</span></div>
      <form class="nd-form" data-ndform="novo|${escapeHtml(node)}" data-node="${escapeHtml(node)}" data-novo="1">
        ${_ndCampo('hub', 'Headend/Hub', 200, 'required list="nd-hubs"')}
        ${_ndCampo('rota', 'Rota', 200, 'required list="nd-rotas"')}
        ${_ndCampo('end', 'Endereço', 200, 'required placeholder="Rua, avenida…"')}
        ${_ndCampo('num', 'Número/Referência', 200)}
        <button type="submit" class="nd-salvar">Cadastrar node</button>
      </form>${lista('nd-hubs', 1)}${lista('nd-rotas', 2)}
    </div>`;
}
/* O servidor pode levar até ~1 min para mostrar a última gravação. Se a resposta não for mais nova que a
   cópia deste aparelho, vale a cópia: assim um segundo endereço salvo logo depois não apaga o primeiro. */
function _ndBaseAtual(body) { return _nodes.rows.length && (Number(body.at) || 0) <= (Number(_nodes.at) || 0) ? { at: _nodes.at, rows: _nodes.rows } : body; }
/* Muda só a linha do node. Devolve {rows} ou {erro}; nunca troca um endereço que já existe. */
function aplicarEndereco(base, d) {
  const n = _ndNorm(d.node), rows = base.map(r => r.slice());
  const doNode = rows.map((r, i) => i).filter(i => _ndNorm(rows[i][0]) === n);
  if (d.novo) {
    if (doNode.length) return { erro: 'esse node já foi cadastrado', rows };
    rows.push([n, d.hub, d.rota, '', '', '', d.end, d.num, '']);
    return { rows };
  }
  const i = doNode.find(x => _ndNorm(rows[x][1]) === _ndNorm(d.hub) && _ndNorm(rows[x][2]) === _ndNorm(d.rota) && _ndVazio(rows[x][6]));
  if (i === undefined) return { erro: doNode.some(x => !_ndVazio(rows[x][6])) ? 'esse node já tem endereço' : 'esse node mudou na base', rows };
  rows[i][6] = d.end;
  if (d.num) rows[i][7] = d.num;
  return { rows };
}
async function salvarEndereco(form) {
  const aviso = (t, k) => { if (typeof showActionToast === 'function') showActionToast(t, k); };
  const v = c => String(form.elements[c]?.value || '').replace(/\s+/g, ' ').trim();
  const d = { node: form.dataset.node, novo: !!form.dataset.novo, hub: form.dataset.novo ? v('hub') : form.dataset.hub, rota: form.dataset.novo ? v('rota') : form.dataset.rota, end: v('end'), num: v('num') };
  if (_ndVazio(d.end) || (d.novo && (_ndVazio(d.hub) || _ndVazio(d.rota)))) { aviso(d.novo ? 'Preencha hub, rota e endereço' : 'Digite o endereço', 'error'); return; }
  const key = _ndKey();
  if (!key) { if (typeof _ntAskKeyCard === 'function') _ntAskKeyCard(); return; }
  const chave = form.dataset.ndform, btn = () => [...document.querySelectorAll('#nodes-results form[data-ndform]')].find(f => f.dataset.ndform === chave)?.querySelector('.nd-salvar');
  if (_ndSalvando) return;
  _ndSalvando = true;
  const rotulo = form.querySelector('.nd-salvar').textContent;
  form.querySelector('.nd-salvar').disabled = true; form.querySelector('.nd-salvar').textContent = 'Salvando…';
  try {
    const atual = await _ndPost('/nodes', { key });   /* sempre a base do servidor, não a cópia do aparelho */
    if (atual.status !== 200 || !Array.isArray(atual.body.rows) || !atual.body.rows.length) throw new Error(atual.status === 403 ? 'chave incorreta' : 'não consegui ler a base atual');
    const srv = _ndBaseAtual(atual.body), m = aplicarEndereco(srv.rows, d);
    let at = srv.at;
    if (!m.erro) {
      const by = (() => { try { return localStorage.getItem('sir_user_name') || ''; } catch (e) { return ''; } })();
      const r = await _ndPost('/nodes/set', { key, rows: m.rows, by });
      if (r.status !== 200) throw new Error(r.status === 403 ? 'só Gerência e Desenvolvedor podem alterar a base' : 'o servidor recusou (' + r.status + ')');
      at = r.body.at;
    }
    _nodes = { at, rows: m.rows, idx: null };
    try { localStorage.setItem(LS_NODES, JSON.stringify({ at: _nodes.at, rows: _nodes.rows })); } catch (e) { window._sirIgnora?.(e, 'nodes:endereco'); }
    aviso(m.erro ? 'Não salvei: ' + m.erro : `Endereço do node ${d.node} salvo para todos`, m.erro ? 'error' : 'success');
    renderNodeResults();
    document.getElementById('nodes-q')?.focus({ preventScroll: true });
  } catch (e) {
    aviso('Não foi possível salvar: ' + (e && e.message), 'error');
  } finally {
    _ndSalvando = false;
    const b = btn(); if (b) { b.disabled = false; b.textContent = rotulo; }
  }
}
let _ndSalvando = false;
/* A lista é redesenhada quando a base ou as siglas chegam: guarda o que já foi digitado nos campos */
function _ndDrawResults(box, q, sg) {
  const campos = [...box.querySelectorAll('form[data-ndform] input')], foco = document.activeElement;
  const feitos = campos.filter(c => c.value || c === foco).map(c => ({ f: c.form.dataset.ndform, n: c.name, v: c.value, foco: c === foco, s: c.selectionStart, e: c.selectionEnd }));
  _ndDesenha(box, q, sg);
  const forms = [...box.querySelectorAll('form[data-ndform]')];
  for (const x of feitos) {
    const c = forms.find(f => f.dataset.ndform === x.f)?.elements[x.n];
    if (!c) continue;
    c.value = x.v;
    if (x.foco) { c.focus({ preventScroll: true }); c.setSelectionRange(x.s, x.e); }
  }
  if (_ndSalvando) forms.forEach(f => { f.querySelector('.nd-salvar').disabled = true; });
}
function _ndDesenha(box, q, sg) {
  const nodesMsg = _nodes.rows.length ? '' : (_ndReady()
      ? 'Base de nodes ainda não carregada. Toque em <b>Atualizar base</b> e escolha a planilha <b>.xlsx</b> de endereços.'
      : 'Nodes: disponível no SIR publicado (site), com a chave de acesso.');
  if (!q.trim()) {
    box.innerHTML = `<div class="nodes-empty">Digite o nome do node ou a sigla para buscar.<br><small>Também acha por endereço, prédio ou empresa.</small>${nodesMsg ? `<br><small>${nodesMsg}</small>` : ''}</div>`;
    _ndStatus(_ndInfo());
    return;
  }
  const res = searchAll(q, sg);
  const extra = _sg.loading ? ' · carregando siglas…' : (_sg.err ? ' · siglas indisponíveis' : '');
  _ndStatus((res.length ? `${res.length} resultado${res.length > 1 ? 's' : ''}${res.length > NODES_MAX_RESULTS ? ` · mostrando ${NODES_MAX_RESULTS}` : ''}` : 'Nada encontrado') + extra);
  if (!res.length) {
    box.innerHTML = `<div class="nodes-empty">Nenhum node ou sigla encontrado${_sg.loading ? '<br><small>As siglas ainda estão carregando…</small>' : ''}${nodesMsg ? `<br><small>${nodesMsg}</small>` : ''}</div>${_ndFormNovo(q)}`;
    return;
  }
  const podeEditar = _ndPodeEditar();
  const F = (lbl, v, wide) => `<div class="nd-f${wide ? ' nd-wide' : ''}"><span class="nd-l">${lbl}</span><span class="nd-v">${escapeHtml(v || '—')}</span></div>`;
  const BTNS = (attrCopy, attrMap, name) => `
        <button type="button" class="nd-copy" ${attrCopy} title="Copiar informações para enviar por mensagem" aria-label="Copiar informações de ${escapeHtml(name)}">
          <i data-lucide="copy"></i><span>Copiar</span>
        </button>
        <button type="button" class="nd-map" ${attrMap} title="Abrir no Google Maps" aria-label="Abrir ${escapeHtml(name)} no Google Maps">
          <i data-lucide="map-pin"></i><span>Mapa</span>
        </button>`;
  box.innerHTML = res.slice(0, NODES_MAX_RESULTS).map(({ k, i }) => {
    if (k === 'n') {
      const r = _nodes.rows[i];
      return `<div class="nd-card">
      <div class="nd-head">
        <div class="nd-title">${escapeHtml(r[0])}</div>
        <span class="nd-kind">Node</span>
        ${BTNS(`data-ndcopy="${i}"`, `data-map="${i}"`, 'node ' + r[0])}
      </div>
      <div class="nd-grid">
        ${F('HEADEND/HUB', r[1])}${F('ROTA', r[2])}${F('SEGMENTAÇÃO', r[3])}
        ${F('FABRICANTE', r[4])}${F('MODELO', r[5])}
        ${_ndVazio(r[6]) && podeEditar ? (_ndVazio(r[7]) ? '' : F('NÚMERO/REFERÊNCIA', r[7], true)) + _ndFormEndereco(r) : F('ENDEREÇO', r[6], true) + F('NÚMERO/REFERÊNCIA', r[7], true)}
      </div>
    </div>`;
    }
    const it = sgItem(i), movel = _sgIsMovel(it);
    return `<div class="nd-card nd-sigla">
      <div class="nd-head">
        <div class="nd-title">${escapeHtml(it.sigla || '(sem sigla)')}</div>
        <span class="nd-kind">${movel ? 'Site da Móvel' : 'Sigla'}</span>
        ${BTNS(`data-sgcopy="${i}"`, `data-sgmap="${i}"`, 'sigla ' + (it.sigla || ''))}
      </div>
      <div class="nd-grid">
        ${F('TIPO DE SITE', it.tipo)}${movel ? '' : F('NOME DO PRÉDIO', it.predio) + F('NOME FANTASIA', it.fantasia)}
        ${movel ? '' : F('RAZÃO SOCIAL', it.razao, true)}
        ${F('ENDEREÇO COMPLETO', it.end, true)}
      </div>
    </div>`;
  }).join('');
  if (typeof lucide !== 'undefined') lucide.createIcons({ nodes: Array.from(box.querySelectorAll('[data-lucide]')) });
}

/* ── Servidor ── */
async function _ndPost(path, payload) {
  const r = await fetch(_ndUrl() + path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
  let j = {}; try { j = await r.json(); } catch (e) { window._sirIgnora?.(e, 'nodes:353'); }
  return { status: r.status, body: j };
}
async function syncNodes() {
  if (!_ndReady()) return;
  const key = _ndKey();
  if (!key) { if (typeof _ntAskKeyCard === 'function') _ntAskKeyCard(); return; }
  try {
    if (!_nodes.rows.length) _ndStatus('Carregando base…');
    const r = await _ndPost('/nodes', { key, since: _nodes.at || 0 });
    if (r.status === 403) { if (typeof _ntAskKeyCard === 'function') _ntAskKeyCard('Chave incorreta. Digite novamente.'); return; }
    if (r.status === 200 && !r.body.same && Array.isArray(r.body.rows) && (Number(r.body.at) || 0) >= (Number(_nodes.at) || 0)) {
      _nodes = { at: r.body.at || 0, rows: r.body.rows, idx: null };
      try { localStorage.setItem(LS_NODES, JSON.stringify({ at: _nodes.at, rows: _nodes.rows })); } catch (e) { window._sirIgnora?.(e, 'nodes:366'); }
      renderNodeResults();
    } else if (!document.getElementById('nodes-q')?.value.trim()) _ndStatus(_ndInfo());
  } catch (e) {
    _ndStatus(_nodes.rows.length ? _ndInfo() + ' · sem conexão' : 'Sem conexão com o servidor');
  }
}

/* ── Atualizar base a partir da planilha .xlsx ── */
function _ndLoadXlsx() {
  if (window.XLSX) return Promise.resolve(window.XLSX);
  return new Promise((ok, fail) => {
    const s = document.createElement('script');
    s.src = XLSX_CDN; s.onload = () => ok(window.XLSX); s.onerror = () => fail(new Error('não foi possível carregar o leitor de planilhas'));
    document.head.appendChild(s);
  });
}
function parseNodesSheet(XLSX, wb) {
  const want = { node: ['NODES', 'NODE'], headend: ['HEADEND/HUB', 'HEADEND', 'HUB'], rota: ['ROTA'], seg: ['SEGMENTACAO'],
                 fab: ['FABRICANTE'], modelo: ['MODELO'], end: ['ENDERECO'], num: ['NUMERO / REFERENCIA', 'NUMERO/REFERENCIA', 'NUMERO', 'REFERENCIA'], reg: ['REGIAO'] };
  for (const name of wb.SheetNames) {
    const grid = XLSX.utils.sheet_to_json(wb.Sheets[name], { header: 1, defval: '', raw: false });
    for (let h = 0; h < Math.min(grid.length, 15); h++) {
      const head = grid[h].map(c => _ndNorm(c).replace(/\s*\/\s*/g, ' / ').replace(/\n/g, ' '));
      const col = {};
      for (const [k, alts] of Object.entries(want)) {
        const norm = alts.map(a => a.replace(/\s*\/\s*/g, ' / '));
        let i = head.findIndex(x => norm.includes(x));
        if (i < 0 && k !== 'rota') i = head.findIndex(x => norm.some(a => x.startsWith(a)));
        col[k] = i;
      }
      if (col.node < 0 || col.end < 0) continue;
      const rows = [];
      for (let i = h + 1; i < grid.length; i++) {
        const g = grid[i], v = k => (col[k] >= 0 ? String(g[col[k]] ?? '').trim() : '');
        if (!v('node')) continue;
        rows.push([v('node').toUpperCase(), v('headend'), v('rota'), v('seg'), v('fab'), v('modelo'), v('end'), v('num'), v('reg')]);
      }
      if (rows.length) return { sheet: name, rows };
    }
  }
  return null;
}
/* v363 — a planilha é a fonte: compara com a base atual e só mexe no que está diferente.
   Igual ou repetido: fica como está. Node que não está na planilha: fica. Célula vazia, "0" ou "-": não apaga o que já existe. */
function mesclarNodes(base, planilha) {
  const vazio = v => ['', '0', '-'].includes(String(v ?? '').trim());
  const igual = (b, p) => p.every((v, c) => vazio(v) || _ndNorm(v) === _ndNorm(b[c]));
  const rows = base.map(r => r.slice()), porNode = new Map(), vistos = new Set();
  rows.forEach((r, i) => { const k = _ndNorm(r[0]); if (!porNode.has(k)) porNode.set(k, []); porNode.get(k).push(i); });
  const grupos = new Map();
  for (const p of planilha) {
    const id = p.map(_ndNorm).join('|');
    if (vistos.has(id)) continue;   /* linha repetida na planilha */
    vistos.add(id);
    const k = _ndNorm(p[0]);
    if (!grupos.has(k)) grupos.set(k, []);
    grupos.get(k).push(p);
  }
  let novos = 0, alterados = 0, iguais = 0;
  for (const [k, linhas] of grupos) {
    const livres = (porNode.get(k) || []).slice();
    const pega = cond => { const j = livres.findIndex(cond); return j < 0 ? -1 : livres.splice(j, 1)[0]; };
    /* mesmo node em mais de uma linha: altera a mais parecida, para não trocar a linha errada */
    const parecida = (p, cond) => {
      let melhor = -1, pts = -1;
      for (const i of livres) { if (!cond(i)) continue; const n = p.filter((v, c) => _ndNorm(v) === _ndNorm(rows[i][c])).length; if (n > pts) { pts = n; melhor = i; } }
      return melhor < 0 ? -1 : pega(i => i === melhor);
    };
    /* 1º as iguais, depois as do mesmo hub, por último a que sobrar com o mesmo nome */
    const faltam = linhas.filter(p => { if (pega(i => igual(rows[i], p)) < 0) return true; iguais++; return false; });
    const resto = [];
    const troca = (i, p) => { rows[i] = rows[i].map((v, c) => (vazio(p[c]) || _ndNorm(p[c]) === _ndNorm(v) ? v : p[c])); alterados++; };
    for (const p of faltam) { const i = parecida(p, x => _ndNorm(rows[x][1]) === _ndNorm(p[1])); if (i < 0) resto.push(p); else troca(i, p); }
    for (const p of resto) { const i = parecida(p, () => true); if (i < 0) { rows.push(p.slice()); novos++; } else troca(i, p); }
  }
  return { rows, novos, alterados, iguais };
}
async function uploadNodesXlsx(file) {
  if (!_ndReady()) { if (typeof showActionToast === 'function') showActionToast('Use o SIR publicado (site) para atualizar a base', 'error'); return; }
  const key = _ndKey();
  if (!key) { if (typeof _ntAskKeyCard === 'function') _ntAskKeyCard(); return; }
  const btn = document.getElementById('nodes-update-btn');
  try {
    if (btn) { btn.disabled = true; btn.textContent = 'Lendo planilha…'; }
    const XLSX = await _ndLoadXlsx();
    const wb = XLSX.read(await file.arrayBuffer(), { type: 'array' });
    const parsed = parseNodesSheet(XLSX, wb);
    if (!parsed) throw new Error('não achei as colunas NODES e ENDEREÇO na planilha');
    if (btn) btn.textContent = 'Comparando…';
    const atual = await _ndPost('/nodes', { key });   /* sempre a base do servidor, não a cópia do aparelho */
    if (atual.status !== 200 || !Array.isArray(atual.body.rows)) throw new Error(atual.status === 403 ? 'chave incorreta' : 'não consegui ler a base atual (' + atual.status + ')');
    const m = mesclarNodes(_ndBaseAtual(atual.body).rows, parsed.rows), nf = n => n.toLocaleString('pt-BR');
    if (!m.novos && !m.alterados) {
      if (typeof showActionToast === 'function') showActionToast(`Nada a mudar: os ${nf(m.iguais)} nodes da planilha já estão iguais na base`, 'success');
      return;
    }
    if (btn) btn.textContent = `Enviando ${nf(m.novos + m.alterados)}…`;
    const by = (() => { try { return localStorage.getItem('sir_user_name') || ''; } catch (e) { return ''; } })();
    const r = await _ndPost('/nodes/set', { key, rows: m.rows, by });
    if (r.status !== 200) throw new Error(r.status === 403 ? 'chave incorreta' : 'o servidor recusou (' + r.status + ')');
    _nodes = { at: r.body.at, rows: m.rows, idx: null };
    try { localStorage.setItem(LS_NODES, JSON.stringify({ at: _nodes.at, rows: _nodes.rows })); } catch (e) { window._sirIgnora?.(e, 'nodes:425'); }
    renderNodeResults(); _ndStatus(_ndInfo());
    if (typeof showActionToast === 'function') showActionToast(`Base atualizada: ${nf(m.alterados)} alterados, ${nf(m.novos)} novos, ${nf(m.iguais)} já iguais`, 'success');
  } catch (e) {
    if (typeof showActionToast === 'function') showActionToast('Não foi possível atualizar: ' + (e && e.message), 'error');
  } finally {
    if (btn) { btn.disabled = false; btn.textContent = 'Atualizar base'; }
  }
}
