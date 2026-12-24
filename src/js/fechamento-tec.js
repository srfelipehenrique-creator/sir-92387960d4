/* ══════════════════════════════════════════════════════════════
   v356 — Lixeira: dentro ou fora do SLA, pelo Fechamento Técnico do SIR
   - A extensão Coletor SIR (1.5 ou mais nova) lê o campo "Fechamento
     Técnico" na tela da RAL ou da REC; o servidor guarda e entrega aqui.
   - Conta: Fechamento Técnico − Abertura. RAL 6 h · REC 4 h.
   - Sem o fechamento técnico não há palpite: aparece "Aguardando".
   - RAL de Qualidade não tem prazo de SLA e fica como estava.
   Vale na Principal e na Backup.
   ══════════════════════════════════════════════════════════════ */
const fecLigado = () => true;
const FEC_CADA_MS = 20000;
const _fecNaoAchou = new Set();   /* o coletor abriu a tela e não encontrou o campo */
const _fecSem = new Set();        /* o coletor já olhou e ainda não havia fechamento técnico */
let _fecExt = null, _fecUlt = 0, _fecIndo = false, _fecT = 0;

function _fecNum(e) {
  const m = /(\d{4,8})\s*\/\s*(20\d\d)/.exec(String((e && e.item && e.item.ticket) || ''));
  return m && (e.tk === 'ral' || e.tk === 'rec') ? `${e.tk.toUpperCase()}-${m[1]}/${m[2]}` : '';
}
/* { dentro, gasto (ms), limite (h) } ou null quando falta data ou ela não faz sentido */
function fecSituacao(e) {
  if (!e || !e.fec) return null;
  const ab = parseAbertura((e.item && e.item.abertura) || ''), fe = parseAbertura(e.fec);
  if (!ab || !fe || fe < ab - 60000) return null;
  const limite = e.tk === 'rec' ? 4 : 6, gasto = Math.max(0, fe - ab);
  return { dentro: gasto <= limite * 3600000, gasto, limite };
}
function _fecTempo(ms) {
  const t = Math.round(ms / 60000), h = Math.floor(t / 60), m = t % 60;
  return h ? `${h}h${String(m).padStart(2, '0')}` : `${m} min`;
}
function fecDecorarLinha(row, e, cell, meta) {
  if (!fecLigado() || !_fecNum(e)) { delete row.dataset.fec; return; }
  const s = fecSituacao(e);
  row.dataset.fec = s ? (s.dentro ? 'dentro' : 'fora') : 'sem';
  let html;
  if (s) {
    const dif = Math.abs(s.gasto - s.limite * 3600000);
    html = `<span class="fec-selo"><span aria-hidden="true">${s.dentro ? '✓' : '⚠'}</span> ${s.dentro ? 'Dentro do SLA' : 'Fora do SLA'}</span>
      <span class="fec-det">Fech. técnico ${escapeHtml(e.fec)}<br>Levou ${_fecTempo(s.gasto)} de ${s.limite}h${s.dentro ? '' : ` · passou ${_fecTempo(dif)}`}<br>Saiu da tela:</span>`;
  } else {
    const txt = e.fec ? 'Datas não conferem' : _fecNaoAchou.has(_fecNum(e)) ? 'Campo não encontrado no SIR' : _fecSem.has(_fecNum(e)) ? 'Sem fech. técnico no SIR'
      : _fecTemLeitor() ? 'Lendo no SIR…' : 'Aguardando fech. técnico';
    html = `<span class="fec-det fec-espera">${txt}</span>`;
  }
  meta.insertAdjacentHTML('afterbegin', `<span class="fec-box">${html}</span>`);
}
/* A extensão que está enviando agora lê o fechamento técnico? (null = ainda não perguntou ao servidor) */
const _fecTemLeitor = () => (_fecExt === null ? null : _fecExt.ativo && +((/^1\.(\d+)/.exec(_fecExt.v || '') || [])[1] || 0) >= 5);
/* Contagem do que está na lista + aviso quando nenhum coletor consegue ler */
function fecResumoHTML(kind) {
  if (!fecLigado() || (kind !== 'ral' && kind !== 'rec')) return '';
  let d = 0, f = 0, a = 0;
  for (const i of modalData[kind][TRASH_KEY] || []) {
    const s = fecSituacao(trashEntry(makeIdentity(kind, i)));
    if (!s) a++; else if (s.dentro) d++; else f++;
  }
  const semLeitor = a && typeof sirPode === 'function' && sirPode('coletor') && _fecTemLeitor() === false;
  return `<span class="fec-resumo" id="fec-resumo"><b class="fec-d">${d} dentro</b><b class="fec-f">${f} fora</b>${a ? `<span>${a} aguardando</span>` : ''}</span>`
    + (semLeitor ? `<span class="fec-aviso">${_fecExt.ativo ? `Quem está enviando agora é ${_fecExt.v === 'windows' ? 'o Coletor Windows' : `a extensão ${escapeHtml(_fecExt.v || 'antiga')}`}, que não lê o fechamento técnico.` : 'Nenhum coletor está enviando agora.'} Ligue a extensão Coletor SIR 1.5 ou mais nova.</span>` : '');
}
function _fecAtualizarTela() {
  if (!trashModeActive()) return;
  trashDecorate();
  const r = document.getElementById('fec-resumo');
  if (r) {
    const av = r.parentElement.querySelector('.fec-aviso');
    if (av) av.remove();
    r.outerHTML = fecResumoHTML(currentListKind());
  }
}
/* Pergunta ao servidor pelos tickets que estão na lista aberta e ainda não têm o fechamento */
async function fecBuscar(forcar) {
  if (!fecLigado() || _fecIndo || document.hidden || !navigator.onLine || !trashModeActive() || !_snKey()) return;
  if (!forcar && Date.now() - _fecUlt < FEC_CADA_MS) return;
  const kind = currentListKind();
  if (kind !== 'ral' && kind !== 'rec') return;
  const falta = new Map();
  for (const i of modalData[kind][TRASH_KEY] || []) {
    const e = trashEntry(makeIdentity(kind, i)), n = _fecNum(e);
    if (n && !e.fec) falta.set(n, e);
  }
  _fecUlt = Date.now();
  if (!falta.size) return;
  _fecIndo = true;
  let achou = false;
  try {
    const l = [...falta.entries()];
    for (let i = 0; i < l.length && i < 600; i += 300) {   /* os mais recentes primeiro (a lista já vem nessa ordem) */
      const r = await _snPost('/fechamentos', { key: _snKey(), itens: l.slice(i, i + 300).map(([id, e]) => ({ id, d: e.item.designacao || '', em: e.at || 0 })) });
      if (r.status !== 200) break;
      _fecExt = r.body.ext || { ativo: false, v: '' };
      for (const [id, f] of Object.entries(r.body.f || {})) if (falta.has(id)) { falta.get(id).fec = f; achou = true; }
      for (const id of r.body.sem || []) _fecSem.add(id);
      for (const [id] of l) _fecNaoAchou.delete(id);
      for (const id of r.body.naoAchou || []) _fecNaoAchou.add(id);
    }
    if (achou) _trashSave();
  } catch (e) { window._sirIgnora?.(e, 'fechamento-tec:buscar'); }
  finally { _fecIndo = false; }
  _fecAtualizarTela();
}
document.addEventListener('sir-list-bar', ev => {
  if (!fecLigado() || ev.detail.base !== TRASH_KEY) return;
  clearTimeout(_fecT); _fecT = setTimeout(() => fecBuscar(true), 300);
});
setInterval(() => fecBuscar(false), 20000);
