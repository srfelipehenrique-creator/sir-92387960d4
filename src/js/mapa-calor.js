/* ══════════════════════════════════════════════════════════════
   v71 — MAPA DE CALOR de RAL / REC
   - Em cada ticket (cartão ou linha) há o botão "Inserir endereço do evento".
     Você digita o endereço, o SIR procura no mapa (OpenStreetMap), você
     escolhe o resultado certo (e pode arrastar o pino para acertar) e salva.
   - O mapa mostra o calor e um pino por evento (RAL vermelho, REC azul),
     com o ticket, CF, designação, endereço e data.
   - Período: Hoje · 7 dias · 30 dias · 60 dias (pela data de abertura do
     ticket). Tipo: RAL · REC · Ambos. Botão para ver em tela cheia.
   - Fica guardado no seu servidor por 60 dias (rota /mapa), igual para o
     PC, o celular e quem tiver a chave do SIR. Sem servidor/chave, guarda
     só neste aparelho.
   - v73: a busca usa o servidor (CEP pela AwesomeAPI e TomTom, com a chave
     escondida lá) e, sem resultado da TomTom, o OpenStreetMap.
   - Computador: abaixo de "Novas Entradas", à direita.
     Celular (v76): logo abaixo do TOTAL, antes das áreas. Tablet: no topo.
   - v132: alternância Pinos · Mancha · Ambos; filtro escuro recalibrado;
     no celular o mapa só arrasta depois de um toque (a página rola livre).
   ══════════════════════════════════════════════════════════════ */

const MAPA_DIAS = 60;
/* v135 — classificação do evento (ordem alfabética; o servidor aceita só estes valores) */
const MAPA_CLASSES = ['ÁREA DE RISCO', 'CABO QUEIMADO', 'CAIXA BOMBA', 'CARGA ALTA', 'CURTO NA REDE', 'DAF', 'DANO PARCIAL', 'DESVIO DE FIBRA', 'FIBRA DESVIADA', 'FIBRA MAL ACOMODADA', 'FIBRA QUEBRADA NA CAIXA', 'FURTO DE RTO', 'LINHA DE PIPA', 'SABOTAGEM', 'SEM ENERGIA', 'TERCEIRA BANDOLADA', 'TROCA DE POSTE', 'VANDALISMO'];
const MAPA_POLL_MS = 120000;
const MAPA_CALOR_MAX = 5;   /* v75: com 5 ou mais eventos no mesmo local o calor fica vermelho completo */
const MAPA_LIBS = {
  css:  'assets/vendor/leaflet/leaflet.css',
  js:   'assets/vendor/leaflet/leaflet.js',
  heat: 'assets/vendor/leaflet/leaflet-heat-0.2.0.js',
};
/* Região de busca preferida (RJ + ES); não impede achar fora dela */
const MAPA_VIEWBOX = '-44.95,-17.85,-39.6,-23.45';
const MAPA_CENTRO = [-22.9, -43.25];

const _mp = { itens: {}, carregado: false, local: false, mapa: null, calor: null, pinos: null, sync: 0, carregando: null };

/* ── Utilitários ── */
/* v150: o mapa também aceita HFC e Qualidade, além de RAL e REC */
const _MP_TKS = { rec: 'rec', hfc: 'hfc', qual: 'qual', avul: 'avul' };   /* v178: avul = evento sem ticket */
const _mpId = (tk, ticket) => `${_MP_TKS[tk] || 'ral'}:${String(ticket || '').trim()}`;
const _mpTkDoId = id => { const p = String(id || '').split(':')[0]; return _MP_TKS[p] || 'ral'; };
/* v150: "3 RAL · 1 REC · 2 HFC · 1 Qualidade" — só os tipos presentes */
const _MP_TK_NOME = { ral: 'RAL', rec: 'REC', hfc: 'HFC', qual: 'Qualidade', avul: 'Avulso' };
function _mpResumoTipos(lista) {
  return ['ral', 'rec', 'hfc', 'qual', 'avul']
    .map(tk => [tk, lista.filter(x => x.tk === tk).length])
    .filter(([, n]) => n > 0)
    .map(([tk, n]) => `${n} ${_MP_TK_NOME[tk]}`)
    .join(' · ') || '0 eventos';
}
function _mpServidor() { return typeof _pushUrl === 'function' && _pushUrl() && typeof _pushKey === 'function' && _pushKey() && location.protocol === 'https:'; }
function _mpAutor() { try { return localStorage.getItem('sir_user_name') || ''; } catch (e) { return ''; } }
function _mpDataTxt(ms) {
  return ms ? new Date(ms).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: '2-digit', hour: '2-digit', minute: '2-digit' }).replace(',', '') : '—';
}
function _mpLimpar() {   /* tira o que passou de 60 dias */
  const lim = Date.now() - MAPA_DIAS * 86400000;
  for (const [id, it] of Object.entries(_mp.itens)) if (Math.max(it.dt || 0, it.at || 0) < lim) delete _mp.itens[id];
}

/* ── Servidor ── */
async function _mpPost(payload) {
  const r = await fetch(_pushUrl() + '/mapa', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ key: _pushKey(), by: _mpAutor(), ...payload })
  });
  let j = {}; try { j = await r.json(); } catch (e) { window._sirIgnora?.(e, 'mapa-calor:67'); }
  if (!r.ok) throw new Error(j.error || ('HTTP ' + r.status));
  return j;
}
function mapaCarregar() {
  if (_mp.carregando) return _mp.carregando;
  if (!_mp.carregado) { _mp.itens = SirStore.get('mapaCache'); _mpLimpar(); }
  if (!_mpServidor()) {
    _mp.local = true; _mp.carregado = true;
    _mpAtualizarTela();
    return Promise.resolve();
  }
  _mp.carregando = _mpPost({ op: 'list' })
    .then(j => { _mp.itens = j.itens || {}; _mp.local = false; SirStore.set('mapaCache', _mp.itens); })
    .catch(e => console.warn('mapa', e))
    .finally(() => { _mp.carregando = null; _mp.carregado = true; _mpAtualizarTela(); });
  return _mp.carregando;
}
async function _mpSalvar(id, item) {
  if (_mpServidor()) {
    const j = await _mpPost({ op: 'set', id, item });
    _mp.itens[id] = j.item;
  } else {
    _mp.itens[id] = { ...item, tk: _mpTkDoId(id), by: _mpAutor(), at: Date.now() };
  }
  SirStore.set('mapaCache', _mp.itens);
  _mpAtualizarTela();
}
async function _mpRemover(id) {
  if (_mpServidor()) await _mpPost({ op: 'del', id });
  delete _mp.itens[id];
  SirStore.set('mapaCache', _mp.itens);
  _mpAtualizarTela();
}

/* ── Botão nos tickets (chamado por modal.js ao montar cada linha/cartão) ── */
function mapaBotaoHTML(tk, item) {
  /* v150: HFC e Qualidade entram no mapa com o próprio tipo (o tipo vem do ticket) */
  const realTk = (item && item.hfc) ? 'hfc' : (item && (item.qual || item.extra === 'QUALIDADE')) ? 'qual' : tk;
  const id = _mpId(realTk, item.ticket), tem = !!_mp.itens[id];
  return `<button type="button" class="btn-ev-end${tem ? ' tem' : ''}" data-mapa-id="${escapeHtml(id)}" onclick="abrirEnderecoEvento(this)"
      title="${tem ? 'Ver ou trocar o endereço do evento no mapa de calor' : 'Inserir o endereço do evento no mapa de calor'}">
      <span aria-hidden="true">📍</span><span class="btn-ev-lbl">${tem ? 'Evento ✓' : 'Inserir evento'}</span></button>${_mpClasseChip(id)}`;
}
/* v135: etiqueta da classificação, ao lado do botão "Evento ✓" */
function _mpClasseChip(id) {
  const c = _mp.itens[id] && _mp.itens[id].classe;
  return c ? `<span class="ev-classe" data-classe-de="${escapeHtml(id)}" title="Classificação do evento">${escapeHtml(c)}</span>` : '';
}
function _mpAtualizarBotoes() {
  document.querySelectorAll('[data-mapa-id]').forEach(b => {
    const tem = !!_mp.itens[b.dataset.mapaId];
    b.classList.toggle('tem', tem);
    const l = b.querySelector('.btn-ev-lbl'); if (l) l.textContent = tem ? 'Evento ✓' : 'Inserir evento';
    const prox = b.nextElementSibling, chip = prox && prox.classList.contains('ev-classe') ? prox : null;
    const html = _mpClasseChip(b.dataset.mapaId);
    if (chip && !html) chip.remove();
    else if (chip) chip.outerHTML = html;
    else if (html) b.insertAdjacentHTML('afterend', html);
  });
}

/* ── Janela: inserir / trocar endereço ── */
let _mpAtual = null;   /* { id, tk, item, escolhido:{lat,lon,achado} } */
function abrirEnderecoEvento(btn) {
  const id = btn.dataset.mapaId, tk = _mpTkDoId(id);   /* v150: hfc/qual além de ral/rec */
  const salvo = _mp.itens[id];
  const row = btn.closest('tr.ticket-row');
  const lista = (typeof _waCurrentList === 'function' ? _waCurrentList().list : []) || [];
  const item = (row && lista.find(i => makeIdentity(tk, i) === row.dataset.identity))
            || lista.find(i => _mpId(tk, i.ticket) === id)
            || { ticket: (salvo && salvo.ticket) || id.slice(id.indexOf(':') + 1), designacao: (salvo && salvo.desig) || '', cfOrigem: (salvo && salvo.cf) || '', abertura: '' };
  _mpAtual = { id, tk, item, escolhido: salvo ? { lat: salvo.lat, lon: salvo.lon, achado: salvo.achado } : null };

  const ov = _mpJanela();
  ov.querySelector('.mpe-avul').hidden = true;
  ov.querySelector('.mpe-tit').textContent = `${tk.toUpperCase()} ${item.ticket}`;
  ov.querySelector('.mpe-sub').textContent = [item.cfOrigem && 'CF ' + item.cfOrigem, item.designacao, item.abertura].filter(Boolean).join(' · ');
  ov.querySelector('#mpe-q').value = salvo ? salvo.end : '';
  ov.querySelector('#mpe-cidade').value = '';
  ov.querySelector('#mpe-uf').value = 'RJ';
  _mpCidadeUF();
  ov.querySelector('#mpe-classe').value = (salvo && salvo.classe) || '';
  ov.querySelector('.mpe-res').innerHTML = salvo ? '' : '<div class="mpe-dica">Digite rua, número, bairro e cidade — ou só o CEP. Ex.: <i>Rua Uruguai 200, Tijuca, Rio de Janeiro</i> ou <i>20510-060</i></div>';
  ov.querySelector('.mpe-del').hidden = !salvo;
  ov.querySelector('.mpe-quem').textContent = salvo ? `Salvo em ${_mpDataTxt(salvo.at)}${salvo.by ? ' por ' + salvo.by : ''}` : '';
  _mpMostrarEscolha();
  ov.classList.add('active');
  setTimeout(() => ov.querySelector('#mpe-q').focus(), 60);
}
/* v253 — Mesma localização para todos os tickets de um evento (botão "Local p/ todos").
   alvos: [{ id, tk, item }]. Usa a janela de sempre; ao salvar grava em cada ticket. */
function mapaEventoLote(alvos, nome) {
  const ref = alvos.find(a => _mp.itens[a.id]) || alvos[0], salvo = _mp.itens[ref.id];
  _mpAtual = { id: ref.id, tk: ref.tk, item: ref.item, lote: alvos, escolhido: salvo ? { lat: salvo.lat, lon: salvo.lon, achado: salvo.achado } : null };
  const ov = _mpJanela();
  ov.querySelector('.mpe-avul').hidden = true;
  ov.querySelector('.mpe-tit').textContent = `${nome} · ${alvos.length} ticket${alvos.length === 1 ? '' : 's'}`;
  ov.querySelector('.mpe-sub').textContent = 'A localização vale para todos: ' + alvos.map(a => a.item.ticket).filter(Boolean).slice(0, 6).join(', ') + (alvos.length > 6 ? '…' : '');
  ov.querySelector('#mpe-q').value = salvo ? salvo.end : '';
  ov.querySelector('#mpe-cidade').value = '';
  ov.querySelector('#mpe-uf').value = 'RJ';
  _mpCidadeUF();
  ov.querySelector('#mpe-classe').value = (salvo && salvo.classe) || '';
  ov.querySelector('.mpe-res').innerHTML = salvo ? '' : '<div class="mpe-dica">Digite o endereço do evento (ou o CEP) e toque em Buscar. Ele será gravado em todos os tickets do evento.</div>';
  ov.querySelector('.mpe-del').hidden = true;
  ov.querySelector('.mpe-quem').textContent = salvo ? `Endereço atual de ${ref.item.ticket}, salvo em ${_mpDataTxt(salvo.at)}${salvo.by ? ' por ' + salvo.by : ''}` : '';
  _mpMostrarEscolha();
  ov.classList.add('active');
  setTimeout(() => ov.querySelector('#mpe-q').focus(), 60);
}
/* v178 — Evento avulso: inserido direto no mapa, sem ticket. Mesma janela e mesmas funções
   (busca de endereço, cidade, classificação, prévia, remover); pede descrição e CF opcional. */
function mapaNovoEvento(idExistente) {
  const salvo = idExistente ? _mp.itens[idExistente] : null;
  const id = salvo ? idExistente : 'avul:' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  _mpAtual = { id, tk: 'avul', avulso: true, item: { ticket: '', designacao: '', cfOrigem: '', abertura: '' },
               escolhido: salvo ? { lat: salvo.lat, lon: salvo.lon, achado: salvo.achado } : null, dtSalvo: salvo ? salvo.dt : 0 };
  const ov = _mpJanela();
  ov.querySelector('.mpe-avul').hidden = false;
  ov.querySelector('.mpe-tit').textContent = salvo ? 'Evento avulso' : 'Novo evento avulso';
  ov.querySelector('.mpe-sub').textContent = 'Não vinculado a nenhum ticket';
  ov.querySelector('#mpe-avul-desc').value = salvo ? (salvo.desig || salvo.ticket || '') : '';
  ov.querySelector('#mpe-avul-cf').value = salvo ? (salvo.cf || '') : '';
  ov.querySelector('#mpe-q').value = salvo ? salvo.end : '';
  ov.querySelector('#mpe-cidade').value = '';
  ov.querySelector('#mpe-uf').value = 'RJ';
  _mpCidadeUF();
  ov.querySelector('#mpe-classe').value = (salvo && salvo.classe) || '';
  ov.querySelector('.mpe-res').innerHTML = salvo ? '' : '<div class="mpe-dica">Descreva o evento, digite o endereço (ou o CEP) e toque em Buscar.</div>';
  ov.querySelector('.mpe-del').hidden = !salvo;
  ov.querySelector('.mpe-quem').textContent = salvo ? `Salvo em ${_mpDataTxt(salvo.at)}${salvo.by ? ' por ' + salvo.by : ''}` : '';
  _mpMostrarEscolha();
  ov.classList.add('active');
  setTimeout(() => ov.querySelector(salvo ? '#mpe-q' : '#mpe-avul-desc').focus(), 60);
}
document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('[data-mp-editar]');
  if (!b) return;
  e.preventDefault();
  if (_mp.mapa) _mp.mapa.closePopup();
  mapaNovoEvento(b.dataset.mpEditar);
});

/* v174: cidades oficiais do IBGE (RJ/ES) — sugestões e cidade junto na busca */
function _mpCidadeUF() {
  const uf = document.getElementById('mpe-uf')?.value || 'RJ';
  const dl = document.getElementById('mpe-cidades'); if (dl) dl.innerHTML = '';
  if (window.SirIbge) SirIbge.carregar(uf).then(() => _mpCidadeSug());
}
function _mpCidadeSug() {
  const ov = document.getElementById('mapa-end-modal'); if (!ov || !window.SirIbge) return;
  const uf = ov.querySelector('#mpe-uf').value, txt = ov.querySelector('#mpe-cidade').value;
  ov.querySelector('#mpe-cidades').innerHTML = SirIbge.sugerir(txt, uf).map(m => `<option value="${escapeHtml(m.nome)}"></option>`).join('');
}
/* Acrescenta a cidade e a UF à busca, se o endereço ainda não tiver a cidade */
function _mpQueryComCidade(q, ov) {
  const cid = ov.querySelector('#mpe-cidade').value.trim(), uf = ov.querySelector('#mpe-uf').value;
  if (!cid || (window.SirIbge && SirIbge.normaliza(q).includes(SirIbge.normaliza(cid)))) return q;
  return `${q}, ${cid} - ${uf}`;
}
function fecharEnderecoEvento() { document.getElementById('mapa-end-modal')?.classList.remove('active'); }

function _mpJanela() {
  let ov = document.getElementById('mapa-end-modal');
  if (ov) return ov;
  ov = document.createElement('div');
  ov.className = 'modal-overlay mpe-overlay'; ov.id = 'mapa-end-modal';
  if (typeof SIR_RECURSOS !== 'undefined' && SIR_RECURSOS && window.SirReact && typeof window.SirReact.montarJanelaEndereco === 'function') {
    /* v304 (parte 13c da migração React): a janela pelo React; fecha só com toque fora da caixa */
    window.SirReact.montarJanelaEndereco(ov, { regioes: Object.entries(REGIONS).map(([rn, cfs]) => [rn, Object.keys(cfs)]), classes: MAPA_CLASSES });
    ov.addEventListener('click', e => { if (e.target === ov) fecharEnderecoEvento(); });
    document.body.appendChild(ov);
    return ov;
  }
  ov.innerHTML = `<div class="modal-content mpe-box" role="dialog" aria-modal="true" aria-labelledby="mpe-tit" onclick="event.stopPropagation()">
    <div class="modal-header">
      <div><div class="modal-title"><span aria-hidden="true">📍</span> Endereço do evento · <span class="mpe-tit" id="mpe-tit"></span></div><div class="mpe-sub"></div></div>
      <button class="modal-close-btn" onclick="fecharEnderecoEvento()" aria-label="Fechar">&times;</button>
    </div>
    <div class="mpe-body">
      <div class="mpe-avul" hidden>
        <label class="mpe-classe-lbl" for="mpe-avul-desc">Descrição do evento *</label>
        <input type="text" id="mpe-avul-desc" class="mpe-input" maxlength="120" placeholder="Ex.: Poste caído na Av. Brasil" autocomplete="off">
        <label class="mpe-classe-lbl" for="mpe-avul-cf">CF (opcional)</label>
        <select id="mpe-avul-cf" class="mpe-input"><option value="">— Sem CF —</option>${Object.entries(REGIONS).map(([rn, cfs]) =>
          `<optgroup label="${escapeHtml(rn)}">${Object.keys(cfs).map(cf => `<option value="${escapeHtml(cf)}">${escapeHtml(cf)}</option>`).join('')}</optgroup>`).join('')}</select>
      </div>
      <form class="mpe-busca" onsubmit="event.preventDefault(); _mpBuscar();">
        <input type="search" id="mpe-q" class="mpe-input" placeholder="Endereço do evento ou CEP" autocomplete="off" aria-label="Endereço do evento">
        <button type="submit" class="mpe-btn mpe-btn-pri">Buscar</button>
      </form>
      <div class="mpe-cid">
        <select id="mpe-uf" class="mpe-input mpe-uf" aria-label="Estado" onchange="_mpCidadeUF()">
          <option value="RJ">RJ</option><option value="ES">ES</option>
        </select>
        <input type="text" id="mpe-cidade" class="mpe-input" list="mpe-cidades" placeholder="Cidade (opcional, ajuda a acertar)" autocomplete="off" aria-label="Cidade" oninput="_mpCidadeSug()">
        <datalist id="mpe-cidades"></datalist>
      </div>
      <label class="mpe-classe-lbl" for="mpe-classe">Classificação do evento</label>
      <select id="mpe-classe" class="mpe-input mpe-classe">
        <option value="">— Sem classificação —</option>
        ${MAPA_CLASSES.map(c => `<option value="${c}">${c}</option>`).join('')}
      </select>
      <div class="mpe-res" aria-live="polite"></div>
      <div class="mpe-prev" hidden><div class="mpe-prev-map"></div><div class="mpe-prev-txt"></div></div>
      <div class="mpe-quem"></div>
      <div class="mpe-acoes">
        <button type="button" class="mpe-btn mpe-del" onclick="_mpExcluirAtual()">Remover do mapa</button>
        <span class="mpe-esp"></span>
        <button type="button" class="mpe-btn" onclick="fecharEnderecoEvento()">Cancelar</button>
        <button type="button" class="mpe-btn mpe-btn-pri mpe-salvar" onclick="_mpSalvarAtual()" disabled>Salvar no mapa</button>
      </div>
    </div>
  </div>`;
  ov.addEventListener('click', fecharEnderecoEvento);
  document.body.appendChild(ov);
  return ov;
}

/* Busca do endereço (v73):
   1º seu servidor: CEP (AwesomeAPI/IBGE) e TomTom (chave escondida lá; limite diário na cota grátis);
   2º OpenStreetMap (Nominatim), quando a TomTom não trouxer nada (sem chave, limite do dia ou sem resultado).
   Cada resultado mostra de onde veio e a precisão. */
async function _mpServidorBusca(q) {
  if (!_mpServidor()) return null;
  try {
    const r = await fetch(_pushUrl() + '/geocode', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ key: _pushKey(), q }) });
    if (!r.ok) return null;
    const j = await r.json();
    return Array.isArray(j.resultados) ? j : null;
  } catch (e) { return null; }
}
async function _mpOsm(q) {
  const url = 'https://nominatim.openstreetmap.org/search?format=jsonv2&limit=6&countrycodes=br&accept-language=pt-BR'
    + '&viewbox=' + MAPA_VIEWBOX + '&q=' + encodeURIComponent(q);
  const r = await fetch(url, { headers: { 'Accept': 'application/json' }, referrerPolicy: 'origin' });
  if (!r.ok) throw new Error(r.status);
  return (await r.json()).map(x => ({ lat: +x.lat, lon: +x.lon, display_name: x.display_name, fonte: 'OpenStreetMap',
    precisao: x.addresstype === 'house' || x.type === 'house' ? 'numero' : (x.addresstype === 'road' ? 'rua' : 'aprox') }));
}
const _MP_PRECISAO = { numero: 'número exato', faixa: 'número aproximado', rua: 'rua', cruzamento: 'cruzamento', CEP: 'região do CEP', aprox: 'aproximado' };
async function _mpBuscar() {
  const ov = _mpJanela(), q = ov.querySelector('#mpe-q').value.trim(), box = ov.querySelector('.mpe-res');
  if (q.length < 4) { box.innerHTML = '<div class="mpe-dica">Digite um endereço mais completo ou o CEP.</div>'; return; }
  box.innerHTML = '<div class="mpe-dica">Procurando…</div>';
  const qc = _mpQueryComCidade(q, ov);
  const srv = await _mpServidorBusca(qc);
  let lista = srv ? srv.resultados.slice() : [];
  const soCep = /^\s*(cep[:\s]*)?\d{2}\.?\d{3}-?\d{3}\s*$/i.test(q);
  if (!lista.some(x => x.fonte === 'TomTom') && !(soCep && lista.length)) {
    try { lista = lista.concat(await _mpOsm(qc)); }
    catch (e) {
      if (!lista.length) { box.innerHTML = '<div class="mpe-dica">Não foi possível buscar agora (sem internet ou serviço de mapas fora do ar). Tente de novo em instantes.</div>'; return; }
    }
  }
  if (!lista.length) {
    box.innerHTML = '<div class="mpe-dica">Nada encontrado. Tente sem o complemento (sala, loja), com o bairro e a cidade, ou só o CEP.</div>';
    return;
  }
  box.innerHTML = lista.map((x, i) => `<button type="button" class="mpe-op" data-i="${i}">
      <span aria-hidden="true">📍</span><span class="mpe-op-txt">${escapeHtml(x.display_name)}
        <small class="mpe-prec"><b class="mpe-fonte mpe-f-${escapeHtml(String(x.fonte || '').toLowerCase())}">${escapeHtml(x.fonte || '')}</b>${_MP_PRECISAO[x.precisao] ? ' ' + _MP_PRECISAO[x.precisao] : ''}</small></span></button>`).join('')
    + '<div class="mpe-dica">Escolha o resultado certo. Depois, se precisar, arraste o pino para o local exato.</div>';
  box.querySelectorAll('.mpe-op').forEach(b => b.addEventListener('click', () => {
    const x = lista[+b.dataset.i];
    box.querySelectorAll('.mpe-op').forEach(o => o.classList.toggle('on', o === b));
    _mpAtual.escolhido = { lat: +x.lat, lon: +x.lon, achado: x.display_name };
    _mpMostrarEscolha();
  }));
  if (lista.length === 1) box.querySelector('.mpe-op').click();
}

/* Prévia com pino arrastável */
let _mpPrev = null, _mpPrevPino = null;
async function _mpMostrarEscolha() {
  const ov = _mpJanela(), e = _mpAtual && _mpAtual.escolhido;
  const prev = ov.querySelector('.mpe-prev');
  ov.querySelector('.mpe-salvar').disabled = !e;
  prev.hidden = !e;
  if (!e) return;
  ov.querySelector('.mpe-prev-txt').textContent = e.achado || '';
  if (!(await _mpLibs())) return;
  const el = ov.querySelector('.mpe-prev-map');
  if (!_mpPrev) {
    _mpPrev = L.map(el, { zoomControl: true, attributionControl: true });
    _mpTiles().addTo(_mpPrev);
    _mpAplicarTema();
    _mpPrevPino = L.marker([e.lat, e.lon], { draggable: true, icon: _mpIcone(_mpAtual.tk) }).addTo(_mpPrev);
    _mpPrevPino.on('dragend', () => {
      const p = _mpPrevPino.getLatLng();
      _mpAtual.escolhido = { ..._mpAtual.escolhido, lat: p.lat, lon: p.lng, ajustado: true };
    });
  }
  _mpPrevPino.setIcon(_mpIcone(_mpAtual.tk));
  _mpPrevPino.setLatLng([e.lat, e.lon]);
  setTimeout(() => { _mpPrev.invalidateSize(); _mpPrev.setView([e.lat, e.lon], 17); }, 30);
}

async function _mpSalvarAtual() {
  const a = _mpAtual; if (!a || !a.escolhido) return;
  const ov = _mpJanela(), btn = ov.querySelector('.mpe-salvar');
  if (a.avulso) {   /* v178 */
    const desc = ov.querySelector('#mpe-avul-desc').value.trim();
    if (!desc) { ov.querySelector('#mpe-avul-desc').focus(); if (typeof showActionToast === 'function') showActionToast('Escreva a descrição do evento', 'error'); return; }
    btn.disabled = true; btn.textContent = 'Salvando…';
    try {
      await _mpSalvar(a.id, {
        ticket: desc.slice(0, 40), desig: desc, cf: ov.querySelector('#mpe-avul-cf').value || '',
        end: ov.querySelector('#mpe-q').value.trim(), achado: a.escolhido.achado || '',
        lat: a.escolhido.lat, lon: a.escolhido.lon, classe: ov.querySelector('#mpe-classe').value || '',
        dt: a.dtSalvo || Date.now(),
      });
      fecharEnderecoEvento();
      if (typeof showActionToast === 'function') showActionToast('Evento avulso no mapa de calor', 'success');
      mapaFocar(a.id);
    } catch (e) {
      if (typeof showActionToast === 'function') showActionToast('Não foi possível salvar: ' + (e.message === 'chave' ? 'chave de acesso inválida' : e.message), 'error');
    } finally { btn.textContent = 'Salvar no mapa'; btn.disabled = false; }
    return;
  }
  btn.disabled = true; btn.textContent = 'Salvando…';
  if (a.lote) {   /* v250: mesmo endereço em todos os tickets do evento */
    const base = { end: ov.querySelector('#mpe-q').value.trim(), achado: a.escolhido.achado || '',
                   lat: a.escolhido.lat, lon: a.escolhido.lon, classe: ov.querySelector('#mpe-classe').value || '' };
    let ok = 0;
    for (const t of a.lote) {
      try {
        await _mpSalvar(t.id, { ...base, ticket: t.item.ticket, desig: t.item.designacao || '', cf: t.item.cfOrigem || '',
          dt: (typeof parseAbertura === 'function' && parseAbertura(t.item.abertura || '')) || (_mp.itens[t.id] && _mp.itens[t.id].dt) || Date.now() });
        ok++;
      } catch (e) { window._sirIgnora?.(e, 'mapa-calor:lote'); }
    }
    btn.textContent = 'Salvar no mapa'; btn.disabled = false;
    if (ok) { fecharEnderecoEvento(); mapaFocar(a.lote[0].id); }
    if (typeof showActionToast === 'function') showActionToast(ok === a.lote.length ? `Localização inserida em ${ok} ticket${ok === 1 ? '' : 's'}` : `Salvo em ${ok} de ${a.lote.length} tickets`, ok === a.lote.length ? 'success' : 'error');
    return;
  }
  try {
    await _mpSalvar(a.id, {
      ticket: a.item.ticket, desig: a.item.designacao || '', cf: a.item.cfOrigem || '',
      end: ov.querySelector('#mpe-q').value.trim(), achado: a.escolhido.achado || '',
      lat: a.escolhido.lat, lon: a.escolhido.lon, classe: ov.querySelector('#mpe-classe').value || '',
      dt: (typeof parseAbertura === 'function' && parseAbertura(a.item.abertura || '')) || (_mp.itens[a.id] && _mp.itens[a.id].dt) || Date.now(),
    });
    fecharEnderecoEvento();
    if (typeof showActionToast === 'function') showActionToast(`${a.tk.toUpperCase()} ${a.item.ticket} no mapa de calor`, 'success');
    mapaFocar(a.id);
  } catch (e) {
    if (typeof showActionToast === 'function') showActionToast('Não foi possível salvar: ' + (e.message === 'chave' ? 'chave de acesso inválida' : e.message), 'error');
  } finally { btn.textContent = 'Salvar no mapa'; btn.disabled = false; }
}
async function _mpExcluirAtual() {
  const a = _mpAtual; if (!a) return;
  try { await _mpRemover(a.id); fecharEnderecoEvento(); if (typeof showActionToast === 'function') showActionToast('Removido do mapa', 'success'); }
  catch (e) { if (typeof showActionToast === 'function') showActionToast('Não foi possível remover', 'error'); }
}

/* ── Bibliotecas do mapa (carregadas só quando precisa) ── */
/* v358: o cartão do mapa está na tela ou perto dela? Se não, desenha quando estiver (uma vez só) */
let _mpViu = false, _mpObs = null, _mpEsperando = false;
function _mpPerto() {
  const el = document.getElementById('mapa-calor');
  if (_mpViu || !el || typeof IntersectionObserver !== 'function') return true;
  /* tela pequena com o painel ainda vazio: o mapa parece perto, mas os cartões vão empurrá-lo para baixo */
  if (innerWidth < 900 && window.SirCarregando && !window.SirCarregando.pronto) {
    if (!_mpEsperando) { _mpEsperando = true; document.addEventListener('sir-carregado', () => setTimeout(_mpDesenhar, 1200), { once: true }); }
    return false;
  }
  const r = el.getBoundingClientRect();
  if (r.height && r.top < innerHeight + 500 && r.bottom > -500) return (_mpViu = true);
  if (!_mpObs) {
    _mpObs = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { _mpObs.disconnect(); _mpViu = true; _mpDesenhar(); } }, { rootMargin: '500px 0px' });
    _mpObs.observe(el);
  }
  return false;
}
let _mpLibsP = null;
function _mpLibs() {
  if (window.L && L.heatLayer) return Promise.resolve(true);
  if (_mpLibsP) return _mpLibsP;
  const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = MAPA_LIBS.css; document.head.appendChild(css);
  const js = src => new Promise((ok, err) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = err; document.head.appendChild(s); });
  _mpLibsP = js(MAPA_LIBS.js).then(() => js(MAPA_LIBS.heat)).then(() => true)
    .catch(() => { _mpLibsP = null; const m = document.querySelector('#mapa-calor .mp-map'); if (m) m.innerHTML = '<div class="mp-vazio">Não foi possível carregar o mapa (sem internet?).</div>'; return false; });
  return _mpLibsP;
}
/* v74: fundo do OpenStreetMap (grátis, sem chave). O CARTO passou a exigir chave.
   No tema escuro o fundo é escurecido por CSS (.mp-escuro), sem mudar os pinos e o calor. */
function _mpEscuro() { return document.documentElement.getAttribute('data-mode') !== 'light'; }
function _mpTiles() {
  return L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19, referrerPolicy: 'origin',   /* o OpenStreetMap pede a origem do site (a página usa no-referrer) */
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>'
  });
}
function _mpAplicarTema() {
  const esc = _mpEscuro();
  document.querySelectorAll('.mp-map, .mpe-prev-map').forEach(el => el.classList.toggle('mp-escuro', esc));
}
/* v136: evento classificado como ÁREA DE RISCO aparece com o símbolo de alerta no lugar do pino */
const MAPA_RISCO = 'ÁREA DE RISCO';
const MAPA_SEM_ENERGIA = 'SEM ENERGIA';   /* v150 */
function _mpIconeRisco(n) {
  return L.divIcon({ className: 'mp-pin-wrap mp-risco-wrap', iconSize: [28, 26], iconAnchor: [14, 24], popupAnchor: [0, -22],
    html: `<svg class="mp-risco" viewBox="0 0 28 26" aria-hidden="true"><path d="M14 2.2 26.6 23.4H1.4Z" fill="#facc15" stroke="#111827" stroke-width="1.8" stroke-linejoin="round"/><rect x="12.6" y="9" width="2.8" height="8" rx="1.2" fill="#111827"/><circle cx="14" cy="20" r="1.6" fill="#111827"/></svg>${n > 1 ? `<b class="mp-pin-n">${n}</b>` : ''}` });
}
/* v150: SEM ENERGIA — raio cortado por uma barra, para destacar a falta de energia */
function _mpIconeSemEnergia(n) {
  return L.divIcon({ className: 'mp-pin-wrap mp-energia-wrap', iconSize: [28, 28], iconAnchor: [14, 25], popupAnchor: [0, -23],
    html: `<svg class="mp-energia" viewBox="0 0 28 28" aria-hidden="true">
      <circle cx="14" cy="14" r="12" fill="#1f2937" stroke="#fbbf24" stroke-width="2"/>
      <path d="M15.4 5 8.6 15.3h4.3L12.2 23l7-10.6h-4.4z" fill="#fbbf24"/>
      <line x1="6" y1="6.4" x2="22" y2="21.6" stroke="#f87171" stroke-width="2.6" stroke-linecap="round"/>
    </svg>${n > 1 ? `<b class="mp-pin-n">${n}</b>` : ''}` });
}
function _mpIcone(tk, n) {
  return L.divIcon({ className: 'mp-pin-wrap', iconSize: [22, 30], iconAnchor: [11, 29], popupAnchor: [0, -26],
    html: `<span class="mp-pin mp-pin-${tk}"></span>${n > 1 ? `<b class="mp-pin-n">${n}</b>` : ''}` });
}

/* ── Painel do mapa ── */
function _mpPainelHTML() {
  return `<div class="mp-head">
      <div class="mp-tit"><span class="mp-dot" aria-hidden="true"></span>Mapa de calor <small class="mp-qtd"></small></div>
      <div class="mp-head-btns">
        <button type="button" class="mp-novo" title="Inserir um evento direto no mapa, sem vincular a um ticket" aria-label="Inserir evento no mapa"><span aria-hidden="true">＋</span> Evento</button>
        <button type="button" class="v2-charts-toggle mp-toggle" aria-expanded="true" aria-controls="mp-corpo" title="Recolher ou expandir o Mapa de calor">▾ Recolher</button>
        <button type="button" class="mp-ico" onclick="mapaTelaCheia()" title="Ver em tela cheia" aria-label="Ver mapa em tela cheia">⤢</button>
      </div>
    </div>
    <div class="mp-corpo" id="mp-corpo">
    <div class="mp-filtros" role="group" aria-label="Filtros do mapa">
      <label class="mp-sel-wrap" title="Período"><span class="sr-only">Período</span>
        <select class="mp-sel" data-mp-sel="mapaPeriodo"><option value="1">Hoje</option><option value="7">7 d</option><option value="30">30 d</option><option value="60">60 d</option></select></label>
      <label class="mp-sel-wrap" title="O que mostrar no mapa"><span class="sr-only">O que mostrar no mapa</span>
        <select class="mp-sel" data-mp-sel="mapaCamada"><option value="ambos">Ambos</option><option value="pinos">Pinos</option><option value="calor">Mancha</option></select></label>
      <label class="mp-sel-wrap" title="Filtrar por CF"><span class="sr-only">Filtrar por CF</span>
        <select class="mp-sel mp-sel-filtro" data-mp-sel="mapaCF"><option value="">CFs</option>${Object.entries(REGIONS).map(([rn, cfs]) =>
          `<optgroup label="${escapeHtml(rn)}">${Object.keys(cfs).map(cf => `<option value="${escapeHtml(cf)}">${escapeHtml(cf)}${typeof CF_NAMES !== 'undefined' && CF_NAMES[cf] ? ' · ' + escapeHtml(CF_NAMES[cf]) : ''}</option>`).join('')}</optgroup>`).join('')}</select></label>
      <label class="mp-sel-wrap" title="Filtrar por classificação"><span class="sr-only">Filtrar por classificação</span>
        <select class="mp-sel mp-sel-filtro" data-mp-sel="mapaClasse"><option value="">Tipos</option>${MAPA_CLASSES.map(c => `<option value="${c}">${c}</option>`).join('')}<option value="-">Sem classificação</option></select></label>
      <button type="button" class="mp-limpar" hidden title="Limpar filtros de CF e classificação" aria-label="Limpar filtros de CF e classificação">✕</button>
    </div>
    <div class="mp-map"><div class="mp-vazio">Carregando mapa…</div><button type="button" class="mp-toque" hidden>Toque para mover o mapa</button></div>
    <div class="mp-rodape">
      <span class="mp-leg"><i class="mp-pin mp-pin-ral"></i>RAL <i class="mp-pin mp-pin-rec"></i>REC <i class="mp-pin mp-pin-hfc"></i>HFC <i class="mp-pin mp-pin-qual"></i>Qualidade <i class="mp-pin mp-pin-avul"></i>Avulso <i class="mp-pin mp-pin-mix"></i>Vários <i class="mp-leg-risco" aria-hidden="true">⚠</i>Área de risco <i class="mp-leg-energia" aria-hidden="true">⚡</i>Sem energia</span>
      <span class="mp-escala" title="Cor do calor pela quantidade de eventos no mesmo local">1<i></i>${MAPA_CALOR_MAX}+</span>
      <span class="mp-info"></span>
    </div>
    </div>`;
}
/* ── v292 (parte 9): na BACKUP com o React pronto, cabeçalho, filtros e rodapé do card são do React
   (react/src/MapaPainel.jsx). O mapa (Leaflet, em .mp-map) continua aqui. ── */
const _mpTela = { qtd: '', info: '' };
function _mpReact() { return typeof SIR_RECURSOS !== 'undefined' && SIR_RECURSOS && !!window.SirReact && typeof SirReact.montarMapaPainel === 'function'; }
function _mpRender(sec) {
  sec = sec || document.getElementById('mapa-calor');
  if (!sec || !_mpReact()) return false;
  const cf = SirStore.get('mapaCF') || '', classe = SirStore.get('mapaClasse') || '';
  SirReact.montarMapaPainel({
    cabecalho: sec.querySelector('.mp-head'), filtros: sec.querySelector('.mp-filtros'), rodape: sec.querySelector('.mp-rodape'),
  }, {
    cabecalho: { qtd: _mpTela.qtd, fechado: SirStore.get('mapaFechado') === '1', cheia: sec.classList.contains('mp-full'), aoTelaCheia: mapaTelaCheia },
    filtros: {
      periodo: String(SirStore.get('mapaPeriodo') || ''), camada: SirStore.get('mapaCamada') || 'ambos', cf, classe,
      regioes: Object.entries(REGIONS).map(([rn, cfs]) => [rn, Object.keys(cfs)]),
      nomes: typeof CF_NAMES !== 'undefined' ? CF_NAMES : {}, classes: MAPA_CLASSES,
      aoMudar: (chave, v) => {
        SirStore.set(chave, v);
        if (chave === 'mapaCamada') _mpCamadas(); else _mpDesenhar(true);
        _mpRender();
      },
      aoLimpar: () => { SirStore.set('mapaCF', ''); SirStore.set('mapaClasse', ''); _mpDesenhar(true); _mpRender(); },
    },
    rodape: { camada: SirStore.get('mapaCamada') || 'ambos', maxCalor: MAPA_CALOR_MAX, info: _mpTela.info },
  });
  return true;
}

/* v84 — celular: recolher / expandir o card (igual aos outros). Fica salvo neste aparelho. */
function _mpAplicarFechado(sec) {
  const fechado = SirStore.get('mapaFechado') === '1';
  sec.classList.toggle('mp-closed', fechado);
  const b = _mpRender(sec) ? null : sec.querySelector('.mp-toggle');   /* v292: no modo React o botão vem do React */
  if (b) { b.textContent = fechado ? '▸ Expandir' : '▾ Recolher'; b.setAttribute('aria-expanded', String(!fechado)); }
  if (!fechado && _mp.mapa) setTimeout(() => _mp.mapa && _mp.mapa.invalidateSize(), 60);
}
function _mpPainel() {
  let sec = document.getElementById('mapa-calor');
  if (sec) return sec;
  const inbox = document.getElementById('inbox-section');
  if (!inbox) return null;
  /* Coluna da direita: "Novas Entradas" + mapa (no celular os dois seguem a ordem da página) */
  let lado = inbox.closest('.v2-side');
  if (!lado) {
    lado = document.createElement('aside');
    lado.className = 'v2-side';
    inbox.parentNode.insertBefore(lado, inbox);
    lado.appendChild(inbox);
  }
  sec = document.createElement('section');
  sec.className = 'mapa-calor'; sec.id = 'mapa-calor'; sec.setAttribute('aria-label', 'Mapa de calor de RAL e REC');
  sec.innerHTML = _mpPainelHTML();
  lado.appendChild(sec);
  _mpAplicarFechado(sec);
  /* v136: filtros por CF e por classificação */
  sec.querySelectorAll('[data-mp-sel]').forEach(sel => {
    sel.value = SirStore.get(sel.dataset.mpSel) || '';
    sel.addEventListener('change', () => {
      SirStore.set(sel.dataset.mpSel, sel.value);
      if (sel.dataset.mpSel === 'mapaCamada') _mpCamadas(); else _mpDesenhar(true);   /* v139: tudo numa linha */
    });
  });
  sec.querySelector('.mp-limpar').addEventListener('click', () => {
    SirStore.set('mapaCF', ''); SirStore.set('mapaClasse', '');
    sec.querySelectorAll('[data-mp-sel]').forEach(sel => { sel.value = ''; });
    _mpDesenhar(true);
  });
  sec.addEventListener('click', e => {
    if (e.target.closest('.mp-novo')) { mapaNovoEvento(); return; }   /* v178 */
    if (e.target.closest('.mp-toggle')) { SirStore.set('mapaFechado', SirStore.get('mapaFechado') === '1' ? '0' : '1'); _mpAplicarFechado(sec); return; }
    const b = e.target.closest('.mp-seg button'); if (!b) return;
    const grupo = b.parentNode.dataset.mp;
    if (grupo === 'periodo') { SirStore.set('mapaPeriodo', b.dataset.v); _mpDesenhar(true); return; }
    if (grupo === 'camada') { SirStore.set('mapaCamada', b.dataset.v); _mpCamadas(); }
  });
  return sec;
}

function _mpFiltrados() {
  const dias = +SirStore.get('mapaPeriodo') || 60;   /* v75: RAL e REC sempre juntos no mesmo mapa */
  let desde;
  if (dias === 1) { const d = new Date(); d.setHours(0, 0, 0, 0); desde = d.getTime(); }   /* "Hoje" = desde 00h */
  else desde = Date.now() - dias * 86400000;
  const cf = SirStore.get('mapaCF') || '', classe = SirStore.get('mapaClasse') || '';
  return Object.entries(_mp.itens)
    .filter(([, it]) => (it.dt || it.at || 0) >= desde)
    .filter(([, it]) => !cf || it.cf === cf)
    .filter(([, it]) => !classe || (classe === '-' ? !it.classe : it.classe === classe))
    .map(([id, it]) => ({ id, ...it }));
}

/* v132 — Pinos · Mancha de calor · Ambos */
function _mpCamadas() {
  const sec = document.getElementById('mapa-calor'); if (!sec) return;
  const c = SirStore.get('mapaCamada') || 'ambos';
  if (!_mpRender(sec)) {   /* v292: no modo React, seletor e legenda vêm do React */
    const selC = sec.querySelector('[data-mp-sel="mapaCamada"]'); if (selC && selC.value !== c) selC.value = c;
    sec.querySelectorAll('[data-mp="camada"] button').forEach(b => { const on = b.dataset.v === c; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); });
    sec.querySelector('.mp-leg')?.toggleAttribute('hidden', c === 'calor');
    sec.querySelector('.mp-escala')?.toggleAttribute('hidden', c === 'pinos');
  }
  if (!_mp.mapa) return;
  const mostrar = (camada, sim) => { if (!camada) return; if (sim && !_mp.mapa.hasLayer(camada)) camada.addTo(_mp.mapa); if (!sim && _mp.mapa.hasLayer(camada)) _mp.mapa.removeLayer(camada); };
  mostrar(_mp.calor, c !== 'pinos');
  mostrar(_mp.pinos, c !== 'calor');
}
/* v132 — celular: o mapa não "prende" a rolagem da página; arrasta só depois de um toque nele */
function _mpToqueParaMover(sec) {
  if (!(window.matchMedia && matchMedia('(pointer: coarse)').matches)) return;
  const aviso = sec.querySelector('.mp-toque');
  const travar = () => { if (sec.classList.contains('mp-full')) return; _mp.mapa.dragging.disable(); _mp.mapa.touchZoom.disable(); if (aviso) aviso.hidden = false; };
  const soltar = () => { _mp.mapa.dragging.enable(); _mp.mapa.touchZoom.enable(); if (aviso) aviso.hidden = true; };
  travar();
  aviso?.addEventListener('click', soltar);
  _mp.mapa.on('click', soltar);
  document.addEventListener('touchstart', e => { if (!e.target.closest('#mapa-calor .mp-map')) travar(); }, { passive: true });
  _mp.travar = travar; _mp.soltar = soltar;
}

let _mpUltimaChave = '';
async function _mpDesenhar(ajustarVista) {
  const sec = _mpPainel(); if (!sec) return;
  const per = SirStore.get('mapaPeriodo');
  sec.querySelectorAll('[data-mp="periodo"] button').forEach(b => b.classList.toggle('on', b.dataset.v === per));
  const lista = _mpFiltrados();
  const resumoTipos = _mpResumoTipos(lista);   /* v150: conta RAL/REC/HFC/Qualidade separados */
  const fCF = SirStore.get('mapaCF') || '', fCl = SirStore.get('mapaClasse') || '';
  _mpTela.qtd = `${lista.length} evento${lista.length === 1 ? '' : 's'}`;
  _mpTela.info = _mp.local
    ? 'Só neste aparelho (sem servidor/chave)'
    : `${resumoTipos}${fCF ? ' · CF ' + fCF : ''}${fCl ? ' · ' + (fCl === '-' ? 'sem classificação' : fCl) : ''} · guarda ${MAPA_DIAS} dias`;
  if (!_mpRender(sec)) {   /* v292: no modo React, contagem, filtros e resumo vêm do React */
    sec.querySelector('.mp-qtd').textContent = _mpTela.qtd;
    sec.querySelectorAll('.mp-sel-filtro').forEach(sel => sel.classList.toggle('on', !!sel.value));
    sec.querySelector('.mp-limpar').hidden = !(fCF || fCl);
    sec.querySelector('.mp-info').textContent = _mpTela.info;
  }

  if (!_mpPerto()) return;   /* v358: no celular o mapa fica lá embaixo: só baixa quando a pessoa chega perto */
  if (!(await _mpLibs())) return;
  const el = sec.querySelector('.mp-map');
  if (!_mp.mapa) {
    el.innerHTML = '';
    _mp.mapa = L.map(el, { zoomControl: true, scrollWheelZoom: false, attributionControl: true }).setView(MAPA_CENTRO, 10);
    _mp.mapa.on('focus click', () => _mp.mapa.scrollWheelZoom.enable());
    _mp.mapa.on('mouseout', () => { if (!sec.classList.contains('mp-full')) _mp.mapa.scrollWheelZoom.disable(); });
    _mp.tiles = _mpTiles().addTo(_mp.mapa);
    _mpAplicarTema();
    /* v75: círculo menor e claro; vai até o vermelho completo com MAPA_CALOR_MAX eventos no mesmo local.
       maxZoom 0 = a mesma força em qualquer zoom (o plugin enfraquece o calor ao afastar). */
    _mp.calor = L.heatLayer([], { radius: 16, blur: 12, maxZoom: 0, max: MAPA_CALOR_MAX, minOpacity: 0.18,
      gradient: { 0.15: '#fef3c7', 0.35: '#fde68a', 0.55: '#fbbf24', 0.75: '#f97316', 0.9: '#ef4444', 1: '#dc2626' } }).addTo(_mp.mapa);
    _mp.pinos = L.layerGroup().addTo(_mp.mapa);
    _mp.mapa.attributionControl.setPrefix(false);   /* v132: legenda do canto menor */
    new ResizeObserver(() => _mp.mapa && _mp.mapa.invalidateSize()).observe(el);
    _mpToqueParaMover(sec);
  }
  _mpCamadas();
  /* Eventos no mesmo local (até ~40 m) viram um ponto só: o calor soma e o pino mostra a quantidade */
  const grupos = _mpAgrupar(lista);
  _mp.calor.setLatLngs(grupos.map(g => [g.lat, g.lon, g.itens.length]));
  _mp.pinos.clearLayers();
  grupos.forEach(g => {
    const tipos = new Set(g.itens.map(x => x.tk)), tk = tipos.size > 1 ? 'mix' : [...tipos][0];
    const risco = g.itens.some(x => x.classe === MAPA_RISCO);
    const semEnergia = !risco && g.itens.some(x => x.classe === MAPA_SEM_ENERGIA);   /* v150 */
    const icone = risco ? _mpIconeRisco(g.itens.length) : semEnergia ? _mpIconeSemEnergia(g.itens.length) : _mpIcone(tk, g.itens.length);
    const m = L.marker([g.lat, g.lon], { icon: icone, keyboard: true,
      zIndexOffset: risco ? 1000 : semEnergia ? 900 : 0,
      title: (risco ? 'Área de risco · ' : semEnergia ? 'Sem energia · ' : '') + (g.itens.length > 1 ? `${g.itens.length} eventos neste local` : `${g.itens[0].tk.toUpperCase()} ${g.itens[0].ticket}`) });
    m.bindPopup(_mpPopupHTML(g), { maxWidth: 300 });
    m._mpIds = g.itens.map(x => x.id);
    _mp.pinos.addLayer(m);
  });
  const chave = per + lista.length;
  if ((ajustarVista || chave !== _mpUltimaChave) && lista.length) {
    const b = L.latLngBounds(lista.map(x => [x.lat, x.lon]));
    _mp.mapa.fitBounds(b.pad(0.25), { maxZoom: 15 });
  }
  _mpUltimaChave = chave;
}
/* Agrupa eventos a até ~40 m um do outro (mesmo prédio/esquina) */
function _mpAgrupar(lista) {
  const grupos = [], perto = (a, b) => {
    const dy = (a.lat - b.lat) * 111320, dx = (a.lon - b.lon) * 111320 * Math.cos(a.lat * Math.PI / 180);
    return dx * dx + dy * dy <= 40 * 40;
  };
  lista.slice().sort((a, b) => (b.dt || 0) - (a.dt || 0)).forEach(x => {
    const g = grupos.find(g => perto(g, x));
    if (g) g.itens.push(x); else grupos.push({ lat: x.lat, lon: x.lon, itens: [x] });
  });
  return grupos;
}
function _mpPopupHTML(g) {
  const n = g.itens.length;
  const end = g.itens[0].end || g.itens[0].achado || '';
  return `<div class="mp-pop">
    ${n > 1 ? `<div class="mp-pop-h"><b>${n} eventos neste local</b> <span class="mp-pop-cf">${_mpResumoTipos(g.itens)}</span></div>` : ''}
    <div class="mp-pop-l">📍 ${escapeHtml(end)}</div>
    <div class="mp-pop-lista">${g.itens.map(x => `<div class="mp-pop-it">
      <div><b class="mp-pop-tk mp-pop-${x.tk}">${x.tk === 'avul' ? 'AVULSO' : x.tk.toUpperCase()}</b> <b>${escapeHtml(x.ticket)}</b>${x.cf ? ` <span class="mp-pop-cf">CF ${escapeHtml(x.cf)}</span>` : ''}</div>
      ${x.desig ? `<div class="mp-pop-l">${escapeHtml(x.desig)}</div>` : ''}
      ${x.classe ? `<div class="mp-pop-l"><b class="mp-pop-classe">${escapeHtml(x.classe)}</b></div>` : ''}
      <div class="mp-pop-s">${x.tk === 'avul' ? 'Inserido' : 'Abertura'}: ${_mpDataTxt(x.dt)}${x.by ? ` · marcado por ${escapeHtml(x.by)}` : ''}</div>
      ${x.tk === 'avul' ? `<button type="button" class="mp-pop-edit" data-mp-editar="${escapeHtml(x.id)}">Editar / remover</button>` : ''}
    </div>`).join('')}</div>
  </div>`;
}
function _mpAtualizarTela() { _mpAtualizarBotoes(); _mpDesenhar(false); if (typeof window._mcDashRefresh === 'function') window._mcDashRefresh(); }

/* Depois de salvar: mostra o pino no mapa */
function mapaFocar(id) {
  const it = _mp.itens[id]; if (!it || !_mp.mapa) return;
  if (SirStore.get('mapaCamada') === 'calor') { SirStore.set('mapaCamada', 'ambos'); _mpCamadas(); }   /* v132: o pino precisa aparecer */
  _mp.mapa.setView([it.lat, it.lon], 15);
  _mp.pinos.eachLayer(m => { if ((m._mpIds || []).includes(id)) m.openPopup(); });
}
/* Tela cheia (v74): o mapa vai para o fim da página enquanto está em tela cheia
   (a coluna da direita "gruda" na tela e prendia o mapa atrás dos cards) e volta ao lugar ao fechar. */
let _mpLugar = null;
function mapaTelaCheia() {
  const sec = document.getElementById('mapa-calor'); if (!sec) return;
  const on = !sec.classList.contains('mp-full');
  if (on) {
    _mpLugar = document.createComment('lugar do mapa');
    sec.parentNode.insertBefore(_mpLugar, sec);
    document.body.appendChild(sec);
  } else if (_mpLugar && _mpLugar.parentNode) {
    _mpLugar.parentNode.insertBefore(sec, _mpLugar); _mpLugar.remove(); _mpLugar = null;
  }
  sec.classList.toggle('mp-full', on);
  document.body.classList.toggle('mp-full-on', on);
  if (!_mpRender(sec)) {   /* v292: no modo React o botão vem do React */
    const b = sec.querySelector('.mp-ico'); b.textContent = on ? '✕' : '⤢';
    b.title = on ? 'Fechar tela cheia' : 'Ver em tela cheia'; b.setAttribute('aria-label', b.title);
  }
  if (_mp.mapa) { _mp.mapa.scrollWheelZoom[on ? 'enable' : 'disable'](); setTimeout(() => _mp.mapa.invalidateSize(), 60); }
  if (on && _mp.soltar) _mp.soltar(); else if (!on && _mp.travar) _mp.travar();   /* v132: em tela cheia o mapa arrasta direto */
}
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && document.getElementById('mapa-calor')?.classList.contains('mp-full')) mapaTelaCheia();
});

/* Tema claro/escuro: escurece ou clareia o fundo do mapa */
new MutationObserver(_mpAplicarTema).observe(document.documentElement, { attributes: true, attributeFilter: ['data-mode'] });

/* Início (v207): cria o card e só baixa Leaflet/tiles após os tickets principais ou 900ms */
document.addEventListener('DOMContentLoaded', () => {
  _mpPainel();
  let _mpIniciado = false;
  const arrancar = () => { if (_mpIniciado) return; _mpIniciado = true; mapaCarregar(); };
  window.addEventListener('sir:data-ready', arrancar, { once: true });
  setTimeout(arrancar, 900);
  setInterval(() => { if (!document.hidden && _mpIniciado) mapaCarregar(); }, MAPA_POLL_MS);
  document.addEventListener('visibilitychange', () => { if (!document.hidden && _mpIniciado) mapaCarregar(); });
});
