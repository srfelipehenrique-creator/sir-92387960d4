/* ══════════════════════════════════════════════════════════════
   v325 — Reincidência e causa provável (só BACKUP até o usuário liberar)
   Junta duas fontes da mesma designação:
     - "Últimas recuperações" do SIR (rota /historico, com a causa);
     - Lixeira (chamados que já saíram da tela; dá a contagem, sem a causa).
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

const _causaOn = () => typeof SIR_IS_BACKUP !== 'undefined' && SIR_IS_BACKUP;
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
/* → { n60, ordem, causa, vezes, total, provavel, ultima } ou null se é a primeira vez */
function causaDe(tk, ticket, desig) {
  const d = _causaOn() ? localChave(desig) : '';
  if (!d) return null;
  const eu = _causaNum(ticket), porNum = new Map();
  for (const x of _causaLixeira().get(tk + '|' + d) || []) if (x.n !== eu) porNum.set(x.n, { at: x.at, c: '' });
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
