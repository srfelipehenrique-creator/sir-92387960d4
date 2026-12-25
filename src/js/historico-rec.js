/* ══════════════════════════════════════════════════════════════
   v320 — Histórico da REC: últimas recuperações da mesma designação
   - Botão "Histórico" em cada ticket de REC; abre a tabela dentro do ticket.
   - Os dados vêm da Ficha Técnica do SIR ("Últimas recuperações"), lidos pela
     extensão Coletor SIR e guardados no servidor (rota /historico).
   ══════════════════════════════════════════════════════════════ */
const _hrAbertos = new Set();      /* RECs com o histórico aberto (continua aberto quando a célula é redesenhada) */
const _hrDados = new Map();        /* REC → { at, d, l } | { vazio } | { erro } | { carregando } */
const HR_VALE_MS = 5 * 60000;

function _hrNum(t) {
  const m = String(t || '').match(/^\s*(?:REC)?\s*-?\s*(\d{4,8})\s*\/\s*(20\d\d)\s*$/i);
  return m ? `REC-${m[1]}/${m[2]}` : '';
}
/* v323: cópia do histórico no aparelho, texto por nível e idade da leitura */
const HR_LS = 'sir_hist_rec_v1', HR_LS_MAX = 80, HR_LS_TTL = 45 * 24 * 3600000;
const _hrNovo = () => true;
const _hrDesig = t => String(t || '').toUpperCase().replace(/[^A-Z0-9/]/g, '');
function _hrLerSalvos() {
  try {
    const j = JSON.parse(localStorage.getItem(HR_LS) || '{}');
    return Object.fromEntries(Object.entries(j && typeof j === 'object' ? j : {}).filter(([, x]) => x && Array.isArray(x.l) && Date.now() - x.at < HR_LS_TTL));
  } catch (e) { return {}; }
}
function _hrSalvar(n, h) {
  if (!_hrNovo() || !h || !Array.isArray(h.l)) return;
  const tudo = { ..._hrLerSalvos(), [n]: { d: h.d || '', at: Number(h.at) || Date.now(), l: h.l } };
  const vale = Object.entries(tudo).sort((a, b) => b[1].at - a[1].at).slice(0, HR_LS_MAX);
  try { localStorage.setItem(HR_LS, JSON.stringify(Object.fromEntries(vale))); } catch (e) { window._sirIgnora?.(e, 'historico-rec:salvar'); }
}
/* Último histórico salvo: o da própria REC ou, sem ele, o mais recente de outra REC da mesma designação */
function _hrSalvo(n) {
  if (!_hrNovo()) return null;
  const tudo = _hrLerSalvos();
  if (tudo[n]) return { ...tudo[n], salvo: true };
  const tr = [...document.querySelectorAll('#modal-tbody tr.ticket-row')].find(x => _hrNum(x.dataset.ticket) === n);
  const d = _hrDesig(typeof desigDaLinha === 'function' ? desigDaLinha(tr) : '');
  if (d.length < 5) return null;
  const x = Object.entries(tudo).filter(([, v]) => _hrDesig(v.d) === d).sort((a, b) => b[1].at - a[1].at)[0];
  return x ? { ...x[1], salvo: true, de: x[0] } : null;
}
function _hrIdade(at) {
  const min = Math.max(0, Math.floor((Date.now() - at) / 60000));
  if (min < 60) return min < 1 ? 'agora' : `há ${min} min`;
  const h = Math.floor(min / 60), d = Math.floor(h / 24);
  return h < 24 ? `há ${h} h` : `há ${d} ${d === 1 ? 'dia' : 'dias'}`;
}

/* v322: diz o motivo de o histórico não ter vindo e o que fazer */
/* v334: enquanto o SIR não responde, mostra o que o painel já guardou: RECs anteriores da mesma designação (Lixeira) */
function _hrDoPainel(n) {
  if (typeof window.trashEntries !== 'function' || typeof localChave !== 'function') return [];
  const it = ((typeof modalData !== 'undefined' && modalData.rec && modalData.rec.ALL) || []).find(i => _hrNum(i.ticket) === n);
  const d = it ? localChave(it.designacao) : '';
  if (!d) return [];
  const por = new Map();
  for (const e of window.trashEntries()) {
    if (!e || e.tk !== 'rec' || !e.item || localChave(e.item.designacao) !== d) continue;
    const k = _hrNum(e.item.ticket);
    if (k && k !== n && (!por.has(k) || por.get(k).at < e.at)) por.set(k, { n: k, at: e.at || 0, st: e.st || {}, d: e.item.designacao });
  }
  return [...por.values()].sort((a, b) => b.at - a.at).slice(0, 10);
}
/* v344: uma tabela só (número, causa e fechamento) com as recuperações do SIR e as RECs guardadas no painel */
function _hrLinhas(n, x) {
  const dia = t => { const m = /(\d\d)\/(\d\d)\/(\d{4})/.exec(t || ''); return m ? +new Date(+m[3], m[2] - 1, +m[1]) : 0; };
  const l = ((x && x.l) || []).map(r => ({ n: r.n, c: r.c || '—', f: r.f || '—', d: x.d, q: dia(r.f) }));
  for (const r of _hrDoPainel(n)) {
    if (l.some(y => y.n === r.n)) continue;
    const notas = Array.isArray(r.st.notes) ? r.st.notes.slice().sort((a, b) => (a.at || 0) - (b.at || 0)) : [];
    const nota = String(notas.length ? notas[notas.length - 1].t : r.st.obs || '').trim(), tag = typeof getTicketTag === 'function' ? getTicketTag(r.st.eventColor) : null;
    const f = r.at ? new Date(r.at).toLocaleDateString('pt-BR') : '';
    l.push({ n: r.n, c: nota || (tag ? tag.label : 'Sem nota'), f: f || '—', d: r.d, q: dia(f), painel: true });
  }
  return l.sort((a, b) => b.q - a.q || parseInt(b.n.slice(4), 10) - parseInt(a.n.slice(4), 10));
}
function _hrTabela(l) {
  return `<div class="hr-tab" role="table" aria-label="Últimas recuperações"><div class="hr-lin hr-cab" role="row"><span role="columnheader">Número</span><span role="columnheader">Causa</span><span role="columnheader">Fechamento</span></div>${l.map(r => {
    const url = typeof generateTicketURL === 'function' ? generateTicketURL(r.n, false, r.d) : '', num = escapeHtml(r.n.replace(/^REC-/, ''));
    return `<div class="hr-lin" role="row"><span role="cell">${url ? `<button type="button" class="hr-link" data-hr-url="${escapeHtml(url)}" title="Abrir a ${escapeHtml(r.n)} no SIR" aria-label="Abrir a ${escapeHtml(r.n)} no SIR">${num}</button>` : num}</span>
      <span role="cell">${escapeHtml(r.c).replace(/\/(?=\S)/g, '/<wbr>')}${r.painel ? '<small>Nota do painel</small>' : ''}</span><span role="cell">${escapeHtml(r.f)}</span></div>`;
  }).join('')}</div>`;   /* grade, não <table>: a lista já usa tr/td e o estilo de cartão se aplicaria aqui */
}
function _hrPorQue(s) {
  const p = t => `<p class="hr-msg">${t}</p>`;
  /* v323: a instrução do coletor só ajuda quem pode ligá-lo (Gestor para cima) */
  const pedido = p(`<b>Pedido enviado ao coletor.</b> Ele vai abrir esta REC no SIR e ler as Últimas Recuperações. Costuma levar de 1 a 3 minutos, e aparece aqui sozinho.`);
  const leAFicha = s && s.ativo && !!s.v && s.v !== 'windows' && !/^1\.[0-3](\.|$)/.test(s.v) && !(s.falhas && !s.ok) && !(s.login && !s.ok);
  if (_hrNovo() && !(typeof sirPode === 'function' && sirPode('coletor'))) return leAFicha ? pedido : p('Histórico indisponível no momento.');
  if (!s || !s.ativo) return p('O histórico ainda não foi lido: <b>nenhum coletor está enviando agora</b>. Ligue a extensão Coletor SIR em um computador na rede da Claro.');
  const cop = s.diag && s.diag.length ? '<button type="button" class="hr-link" data-hr-diag>Copiar diagnóstico</button>' : '';
  const quem = s.por ? ` (${escapeHtml(s.por)})` : '';
  if (s.v === 'windows') return p(`Quem está enviando os dados é o <b>Coletor Windows</b>, que não lê o histórico. Ligue também a extensão Coletor SIR.`);
  if (!s.v) return p(`A extensão que está enviando os dados${quem} é uma <b>versão antiga</b>, que não lê o histórico. Baixe a nova em Meu coletor, no rodapé, substitua os arquivos e recarregue a extensão.`);
  if (s.login && !s.ok) return p(`A extensão ${escapeHtml(s.v)} está ligada, mas o SIR <b>pediu login de novo</b> ao abrir a Ficha Técnica.`) + cop;
  if (!s.ok && /^1\.[0-3](\.|$)/.test(s.v)) return p(`A extensão ${escapeHtml(s.v)}${quem} não consegue ler a Ficha Técnica. <b>Baixe a versão 1.4</b> em Baixar coletor, no menu, substitua os arquivos e recarregue a extensão.`) + cop;
  if (s.falhas && !s.ok) return p(`A extensão ${escapeHtml(s.v)} está ligada, mas <b>não conseguiu ler a Ficha Técnica</b> no SIR.`) + cop;
  return pedido;
}

function histBotaoHTML(ticket) {
  const n = _hrNum(ticket);
  if (!n) return '';
  const ab = _hrAbertos.has(n);
  return `<button type="button" class="btn-ev-end btn-hist-rec" data-hist-rec="${escapeHtml(n)}" aria-expanded="${ab}" title="Últimas recuperações desta designação no SIR"><span aria-hidden="true">🕘</span><span>Histórico</span></button>`;
}
function histPainelHTML(ticket) {
  const n = _hrNum(ticket);
  if (!n || !_hrAbertos.has(n)) return '';
  const x = _hrDados.get(n) || { carregando: true };
  let corpo;
  if (x.carregando) corpo = '<p class="hr-msg">Buscando o histórico…</p>';
  else if (x.erro) corpo = '<p class="hr-msg">Não consegui buscar o histórico agora. Feche e abra de novo para tentar.</p>';
  else if (x.vazio) corpo = _hrPorQue(x.ext);
  else corpo = '';
  const linhas = x.carregando ? [] : _hrLinhas(n, x);
  if (linhas.length) corpo += _hrTabela(linhas);
  else if (x.l) corpo = '<p class="hr-msg">Nenhuma recuperação anterior para esta designação.</p>';
  return `<section class="hr-painel" aria-label="Histórico de ${escapeHtml(n)}" aria-live="polite">
    <div class="hr-tit">Últimas recuperações${x.d ? ` · ${escapeHtml(x.d)}` : ''}</div>${corpo}
    ${x.at ? `<div class="hr-pe">Lido no SIR em ${escapeHtml(_snWhen(x.at))}${_hrNovo() ? ` (${_hrIdade(x.at)})` : ''}${x.de ? `, pela ${escapeHtml(x.de)}` : ''}${x.salvo ? '. Cópia salva neste aparelho; pode haver recuperação mais nova.' : ''}</div>` : ''}</section>`;
}
function _hrRedesenhar(n) {
  document.querySelectorAll('#modal-tbody tr.ticket-row').forEach(tr => { if (_hrNum(tr.dataset.ticket) === n) _renderNotesCell(tr); });
}
async function _hrBuscar(n) {
  const tem = _hrDados.get(n);
  if (tem && (tem.carregando || (tem.l && Date.now() - tem.lido < HR_VALE_MS))) return;
  if (!tem || (!tem.l && !tem.vazio)) _hrDados.set(n, { carregando: true });
  let novo;
  try {
    const r = await _snPost('/historico', { key: _snKey(), rec: n });
    novo = r.status !== 200 ? { erro: true } : r.body.h ? { ...r.body.h, lido: Date.now() } : { vazio: true, ext: r.body.ext };
  } catch (e) { novo = { erro: true }; }
  if (novo.l) _hrSalvar(n, novo);
  else novo = _hrSalvo(n) || novo;   /* sem "lido": ao reabrir, tenta o servidor de novo */
  if (!(novo.erro && tem && tem.l)) _hrDados.set(n, novo);
  _hrRedesenhar(n);
}
/* v344: Histórico aberto e ainda sem resposta: confere de novo sozinho por até 6 minutos */
const _hrDesde = new Map();
setInterval(() => {
  if (document.hidden) return;
  for (const n of _hrAbertos) {
    const x = _hrDados.get(n), desde = _hrDesde.get(n) || Date.now();
    _hrDesde.set(n, desde);
    if (x && (x.vazio || x.salvo) && Date.now() - desde < 6 * 60000 && document.querySelector(`#modal-tbody [data-hist-rec="${n}"]`)) _hrBuscar(n);
  }
}, 20000);
document.addEventListener('click', e => {
  /* número da REC antiga: abre a mesma janela do SIR que o número do ticket normal */
  const lk = e.target.closest && e.target.closest('#modal-tbody [data-hr-url]');
  if (lk) { e.stopPropagation(); openTicketWindow(lk.dataset.hrUrl); return; }
  const dg = e.target.closest && e.target.closest('#modal-tbody [data-hr-diag]');
  if (dg) {
    e.stopPropagation();
    const s = [..._hrDados.values()].map(x => x.ext).find(x => x && x.diag && x.diag.length);
    const txt = s ? `Extensão ${s.v} · lidas ${s.ok} · falhas ${s.falhas}\n${s.diag.join('\n')}` : '';
    navigator.clipboard.writeText(txt).then(() => { dg.textContent = 'Copiado ✓'; }, () => { if (typeof showActionToast === 'function') showActionToast('Não consegui copiar', 'error'); });
    return;
  }
  const b = e.target.closest && e.target.closest('#modal-tbody [data-hist-rec]');
  if (!b) return;
  e.stopPropagation();
  const n = b.dataset.histRec, tr = b.closest('tr');
  if (tr.querySelector('.obs-input')) {   /* a célula não é redesenhada enquanto se digita uma nota */
    if (typeof showActionToast === 'function') showActionToast('Salve ou cancele a nota antes de abrir o histórico', 'error');
    return;
  }
  _hrDesde.delete(n);
  if (_hrAbertos.has(n)) _hrAbertos.delete(n);
  else { _hrAbertos.add(n); _hrBuscar(n); }
  _hrRedesenhar(n);
  tr.querySelector('[data-hist-rec]')?.focus({ preventScroll: true });
}, true);   /* captura: a janela da lista bloqueia a propagação dos cliques */

/* v374: histórico na RAL — os cards da lixeira com a mesma designação, abertos direto no ticket */
const _rhAbertos = new Set();
const _rhNorm = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().toUpperCase().replace(/\s+/g, ' ');
function _rhItem(ticket) {
  const t = String(ticket || '').trim().toUpperCase();
  for (const v of Object.values((typeof modalData !== 'undefined' && modalData && modalData.ral) || {})) {
    const hit = Array.isArray(v) && v.find(i => i && String(i.ticket || '').trim().toUpperCase() === t);
    if (hit) return hit;
  }
  const e = (typeof _trash !== 'undefined' ? _trash : []).find(x => x && x.item && String(x.item.ticket || '').trim().toUpperCase() === t);
  return e ? e.item : null;
}
function ralHistBotaoHTML(ticket) {
  const t = String(ticket || '').trim();
  if (!t) return '';
  const ab = _rhAbertos.has(t);
  return `<button type="button" class="btn-ev-end btn-hist-rec btn-hist-ral" data-hist-ral="${escapeHtml(t)}" aria-expanded="${ab}" title="Outros tickets com esta designação na lixeira"><span aria-hidden="true">🕘</span><span>Histórico</span></button>`;
}
function ralHistPainelHTML(ticket) {
  const t = String(ticket || '').trim();
  if (!_rhAbertos.has(t)) return '';
  const it = _rhItem(t), desig = _rhNorm(it && it.designacao);
  const tem = desig && desig !== 'N/D';
  const todos = typeof _trash !== 'undefined' ? _trash : [];
  const lista = tem ? todos.filter(e => e && e.item && e.id && String(e.item.ticket || '').trim().toUpperCase() !== t.toUpperCase() && _rhNorm(e.item.designacao) === desig).sort((a, b) => b.at - a.at).slice(0, 30) : [];
  let corpo;
  if (!tem) corpo = '<p class="hr-msg">Este ticket não tem designação, então não dá para buscar o histórico.</p>';
  else if (!lista.length) corpo = '<p class="hr-msg">Nenhum outro ticket desta designação na lixeira.</p>';
  else corpo = '<ul class="rh-lista">' + lista.map(e => `<li><button type="button" class="rh-item" data-hist-ral-abre="${escapeHtml(e.id)}" title="Abrir este ticket da lixeira"><span class="rh-tk">${escapeHtml(e.item.ticket || '')}</span><span class="rh-tipo">${e.tk === 'rec' ? 'REC' : 'RAL'}</span><span class="rh-quando">${escapeHtml(_snWhen(e.at))}</span><span class="rh-desig">${escapeHtml(e.item.designacao || '')}</span></button></li>`).join('') + '</ul>';
  return `<section class="hr-painel rh-painel" aria-label="Histórico desta designação"><div class="hr-tit">Lixeira · mesma designação${tem ? ` · ${lista.length}` : ''}</div>${corpo}</section>`;
}
document.addEventListener('click', e => {
  const a = e.target.closest && e.target.closest('#modal-tbody [data-hist-ral-abre]');
  if (a) { e.stopPropagation(); if (typeof openTrashTicket === 'function') openTrashTicket(a.dataset.histRalAbre); return; }
  const b = e.target.closest && e.target.closest('#modal-tbody [data-hist-ral]');
  if (!b) return;
  e.stopPropagation();
  const t = b.dataset.histRal, tr = b.closest('tr');
  if (tr && tr.querySelector('.obs-input')) {
    if (typeof showActionToast === 'function') showActionToast('Salve ou cancele a nota antes de abrir o histórico', 'error');
    return;
  }
  if (_rhAbertos.has(t)) _rhAbertos.delete(t); else _rhAbertos.add(t);
  if (tr) _renderNotesCell(tr);
  tr && tr.querySelector('[data-hist-ral]')?.focus({ preventScroll: true });
}, true);
