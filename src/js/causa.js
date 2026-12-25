/* ══════════════════════════════════════════════════════════════
   v325 — Reincidência e causa provável
   Junta duas fontes da mesma designação:
     - "Últimas recuperações" do SIR (rota /historico, com a causa);
     - Lixeira (chamados que já saíram da tela; dá a contagem, sem a causa);
     - v371: lista do servidor (rota /reincidencia), igual para todos. Sem ela, quem não tinha
       o ticket antigo na própria Lixeira não via o aviso.
   ══════════════════════════════════════════════════════════════ */
const CAUSA_DIA = 86400000, CAUSA_JANELA = 60;
let _causaHist = {}, _causaLido = 0, _causaRecs = '', _causaBuscando = false, _causaTent = 0;
let _causaIdx = null, _causaIdxDe = -1;
let _causaPorNum = new Map(), _causaPorNumAt = 0;
/* históricos por número (servidor + cópia do aparelho), refeito no máximo a cada 30 s */
function _causaHistDe(n) {
  if (Date.now() - _causaPorNumAt > 30000) {
    _causaPorNumAt = Date.now();
    const salvos = typeof _hrLerSalvos === 'function' ? _hrLerSalvos() : {};
    _causaPorNum = new Map(Object.entries({ ...salvos, ..._causaHist }).map(([k, v]) => [_causaNum(k), v]));
  }
  return _causaPorNum.get(n);
}

const _causaOn = () => true;
function _causaNum(t) { const m = String(t || '').match(/(\d{4,8})\s*\/\s*(20\d\d)/); return m ? +m[1] + '/' + m[2] : ''; }
function _causaData(f) {   /* "10/11/2026", "10/11/26 14:30"… */
  const m = String(f || '').match(/(\d{1,2})\/(\d{1,2})\/(\d{2,4})(?:\D+(\d{1,2}):(\d{2}))?/);
  if (!m) return 0;
  const t = new Date(+m[3] < 100 ? 2000 + +m[3] : +m[3], +m[2] - 1, +m[1], +(m[4] || 12), +(m[5] || 0)).getTime();
  return t > 0 && t <= Date.now() + CAUSA_DIA ? t : 0;
}
/* Lixeira por tipo + designação; refeita só quando ela muda */
function _causaLixeira() {
  const v = typeof _trashVer !== 'undefined' ? _trashVer : 0;
  if (_causaIdx && _causaIdxDe === v) return _causaIdx;
  _causaIdx = new Map(); _causaIdxDe = v;
  for (const e of (typeof window.trashEntries === 'function' ? window.trashEntries() : [])) {
    if (!e || !e.item || e.item.vinc || (e.tk !== 'ral' && e.tk !== 'rec')) continue;
    const d = localChave(e.item.designacao), n = _causaNum(e.item.ticket);
    if (!d || !n) continue;
    const k = e.tk + '|' + d;
    if (!_causaIdx.has(k)) _causaIdx.set(k, []);
    _causaIdx.get(k).push({ n, at: e.at || 0 });
  }
  return _causaIdx;
}
let _causaSrv = {}, _causaSrvSig = '', _causaSrvAt = 0, _causaSrvTent = 0, _causaTela = null, _causaTelaAt = 0;
const _causaEmTela = () => ['ral', 'rec'].flatMap(tk => ((typeof modalData !== 'undefined' && modalData[tk] && modalData[tk].ALL) || []).map(i => ({ tk, i })));
/* números abertos agora: não contam como "anteriores" */
function _causaAbertos() {
  if (!_causaTela || Date.now() - _causaTelaAt > 5000) { _causaTelaAt = Date.now(); _causaTela = new Set(_causaEmTela().map(x => _causaNum(x.i.ticket))); }
  return _causaTela;
}
async function reincPuxar() {
  if (typeof modalData === 'undefined' || !_snUrl() || !_snKey()) return;
  const chaves = [...new Set(_causaEmTela().map(x => { const d = localChave(x.i.designacao); return d ? x.tk + '|' + d : ''; }).filter(Boolean))].slice(0, 1500), sig = chaves.join();
  if (!chaves.length || (sig === _causaSrvSig && Date.now() - _causaSrvAt < 10 * 60000) || Date.now() - _causaSrvTent < 60000) return;
  _causaSrvTent = Date.now();
  try {
    await _reincSemear();
    const r = await _snPost('/reincidencia', { key: _snKey(), chaves });
    if (r.status !== 200 || !r.body.m) return;
    const mudou = JSON.stringify(r.body.m) !== JSON.stringify(_causaSrv);
    _causaSrv = r.body.m; _causaSrvSig = sig; _causaSrvAt = Date.now();
    if (!mudou) return;
    document.querySelectorAll('#modal-tbody tr.ticket-row').forEach(tr => renderNotesCell(tr));
    document.dispatchEvent(new CustomEvent('sir-causa'));
  } catch (e) { window._sirIgnora?.(e, 'causa:reinc'); }   /* sem rede: vale a Lixeira */
}
/* uma vez só: a Lixeira do Desenvolvedor (últimos 60 dias) completa a lista de todos */
const LS_REINC = 'sir_reinc_semeada_v1';
async function _reincSemear() {
  if (typeof sirNivel !== 'function' || sirNivel() !== 'dev' || localStorage.getItem(LS_REINC)) return;
  const itens = [], lim = Date.now() - CAUSA_JANELA * CAUSA_DIA;
  _causaLixeira().forEach((l, k) => l.forEach(x => { if (x.at > lim) itens.push([k, x.n, x.at]); }));
  if (!itens.length) return;
  const r = await _snPost('/reincidencia', { key: _snKey(), op: 'semear', itens: itens.slice(0, 8000) });
  if (r.status === 200) localStorage.setItem(LS_REINC, String(Date.now()));
}
/* → { n60, ordem, causa, vezes, total, provavel, ultima } ou null se é a primeira vez */
function causaDe(tk, ticket, desig) {
  const d = _causaOn() ? localChave(desig) : '';
  if (!d) return null;
  const eu = _causaNum(ticket), porNum = new Map();
  for (const x of _causaLixeira().get(tk + '|' + d) || []) if (x.n !== eu) porNum.set(x.n, { at: x.at, c: '' });
  for (const [n, at] of _causaSrv[tk + '|' + d] || []) if (n !== eu && !porNum.has(n) && !_causaAbertos().has(n)) porNum.set(n, { at, c: '' });
  if (tk === 'rec' && eu) {
    const h = _causaHistDe(eu);
    for (const r of (h && h.l) || []) {
      const n = _causaNum(r.n); if (!n || n === eu) continue;
      porNum.set(n, { at: _causaData(r.f) || (porNum.get(n) || {}).at || 0, c: String(r.c || '').trim() });
    }
  }
  const ant = [...porNum.values()].filter(x => x.at).sort((a, b) => b.at - a.at);
  if (!ant.length) return null;
  const n60 = ant.filter(x => Date.now() - x.at < CAUSA_JANELA * CAUSA_DIA).length;
  const cont = new Map(); let total = 0;
  for (const x of ant) {
    if (!x.c || Date.now() - x.at > 365 * CAUSA_DIA) continue;
    const k = x.c.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().replace(/\s+/g, ' ');
    if (!/[A-Z]{3}/.test(k) || /^(N\/?D|NAO INFORMAD|SEM CAUSA|OUTR[OA]S?$)/.test(k)) continue;
    total++;
    const c = cont.get(k) || { nome: x.c, vezes: 0 }; c.vezes++; cont.set(k, c);
  }
  const top = [...cont.values()].sort((a, b) => b.vezes - a.vezes)[0];
  return { n60, causa: top ? top.nome : '', vezes: top ? top.vezes : 0, total,
    provavel: !!top && top.vezes >= 2 && top.vezes * 2 > total, ultima: ant[0].at };
}
function causaTexto(x, tk) {
  if (!x) return '';
  const p = [];
  if (x.n60) p.push(`${x.n60 + 1}ª ${tk === 'rec' ? 'REC' : 'RAL'} em ${CAUSA_JANELA} dias nesta designação`);
  if (x.provavel) p.push(`causa provável: ${x.causa} (${x.vezes} de ${x.total} anteriores)`);
  else if (x.causa && x.n60) p.push(x.total === 1 ? `causa da anterior: ${x.causa}` : 'causas anteriores variadas');
  const t = p.join('; ');
  return t ? t[0].toUpperCase() + t.slice(1) : '';
}
/* Linha discreta na célula de notas da lista */
function causaHTML(row) {
  if (!_causaOn()) return '';
  const tk = String(row.dataset.identity || '').startsWith('rec') ? 'rec' : 'ral';
  const t = causaTexto(causaDe(tk, row.dataset.ticket, desigDaLinha(row)), tk);
  return t ? `<div class="causa-linha"><span aria-hidden="true">🔁</span> ${escapeHtml(t)}</div>` : '';
}
/* Históricos das REC em tela, de uma vez só */
async function causaPuxar() {
  if (!_causaOn() || _causaBuscando || typeof modalData === 'undefined' || !_snUrl() || !_snKey()) return;
  const recs = [...new Set(((modalData.rec && modalData.rec.ALL) || []).map(i => _hrNum(i.ticket)).filter(Boolean))].slice(0, 400);
  const sig = recs.join();
  if (!recs.length || (sig === _causaRecs && Date.now() - _causaLido < 10 * 60000)) return;
  if (Date.now() - _causaTent < 60000) return;   /* falhou há pouco: espera 1 min */
  _causaTent = Date.now(); _causaBuscando = true;
  try {
    const r = await _snPost('/historico', { key: _snKey(), recs });
    if (r.status === 200 && r.body.hs) {
      _causaHist = r.body.hs; _causaRecs = sig; _causaLido = Date.now(); _causaPorNumAt = 0;
      document.querySelectorAll('#modal-tbody tr.ticket-row').forEach(tr => renderNotesCell(tr));
      document.dispatchEvent(new CustomEvent('sir-causa'));
    }
  } catch (e) { window._sirIgnora?.(e, 'causa:puxar'); }   /* sem rede: vale a Lixeira e os históricos salvos */
  finally { _causaBuscando = false; }
}
