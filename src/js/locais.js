/* ══════════════════════════════════════════════════════════════
   v324 — Alerta do local
   - Aviso de risco preso à DESIGNAÇÃO, não ao ticket: aparece sozinho em
     todo chamado da mesma designação e não vence (as notas do ticket somem em 15 dias).
   - Fica no servidor (rota /locais) para todos com login; cópia no aparelho para uso sem rede.
   - Cria: qualquer conta. Altera/exclui: quem criou ou Gestor para cima (o servidor confere).
   ══════════════════════════════════════════════════════════════ */
const LS_LOCAIS = 'sir_locais_v1';
const LOCAIS_VALE_MS = 5 * 60000;
let _locais = {}, _locaisLido = 0, _locaisBuscando = false;
try { const j = JSON.parse(localStorage.getItem(LS_LOCAIS) || '{}'); if (j && typeof j === 'object' && !Array.isArray(j)) _locais = j; } catch (e) { window._sirIgnora?.(e, 'locais:ler'); }

const _locaisOn = () => true;
/* v375: a nota fixa é criada só por Gestor para cima (mesma lista do servidor) */
const _notaFixaPode = () => ['dev', 'gerencia', 'gmaster', 'gestor'].includes(typeof sirNivel === 'function' ? sirNivel() : '');
/* Mesma regra do servidor: só junta espaços e barras; designações diferentes nunca viram a mesma */
function localChave(d) {
  const k = String(d || '').toUpperCase().replace(/\s*\/\s*/g, '/').replace(/\s+/g, ' ').trim().slice(0, 80);
  return k.length >= 5 && k !== 'N/D' ? k : '';
}
function localAlerta(d) {
  const k = _locaisOn() ? localChave(d) : '';
  return k && Object.prototype.hasOwnProperty.call(_locais, k) ? _locais[k] : null;
}
/* A célula da designação também recebe o selo "PRINCIPAL" e a pilha do VIDE: lê só a designação */
function desigDaLinha(row) {
  const c = row && row.cells && row.cells[3];
  if (!c) return '';
  const x = c.cloneNode(true);
  x.querySelectorAll('.ev-badge, .vide-pilha, .portal-rot').forEach(e => e.remove());
  return x.textContent.trim();
}
const _localDaLinha = row => localChave(desigDaLinha(row));
/* Texto digitado cujo envio falhou: volta quando a pessoa reabrir o alerta deste local */
const _locaisRascunho = new Map();

function localAlertaHTML(row) {
  const a = localAlerta(_localDaLinha(row));
  if (!a) return '';
  return `<div class="loc-alerta" role="note" aria-label="Nota fixa">
    <div class="loc-tit"><span aria-hidden="true">📌</span> Nota fixa</div>
    <div class="loc-txt">${escapeHtml(a.t)}</div>
    <div class="loc-pe"><span>${escapeHtml(a.by || '')}${a.by ? ' · ' : ''}${escapeHtml(new Date(a.at).toLocaleDateString('pt-BR'))}</span>
      ${a.pode ? '<button type="button" class="loc-btn" data-loc="editar">Editar</button><button type="button" class="loc-btn" data-loc="excluir">Excluir</button>' : ''}</div></div>`;
}
function localBotaoHTML(row) {
  const k = _locaisOn() ? _localDaLinha(row) : '';
  if (!k || localAlerta(k) || !_notaFixaPode()) return '';
  return `<button type="button" class="btn-ev-end" data-loc="editar" title="Nota fixa: aparece em todo chamado da designação ${escapeHtml(k)}"><span aria-hidden="true">📌</span><span>Nota fixa</span></button>`;
}

function _locaisGuardar(l) {
  _locais = l;
  try { localStorage.setItem(LS_LOCAIS, JSON.stringify(l)); } catch (e) { window._sirIgnora?.(e, 'locais:guardar'); }
  document.querySelectorAll('#modal-tbody tr.ticket-row').forEach(tr => renderNotesCell(tr));
  document.dispatchEvent(new CustomEvent('sir-locais'));
  try { if (window.SirVide && document.querySelector('#modal-tbody .vide-pilha')) SirVide.atualizar(); } catch (e) { window._sirIgnora?.(e, 'locais:vide'); }
}
async function locaisPuxar(forcar) {
  if (!_locaisOn() || _locaisBuscando || !_snUrl() || !_snKey()) return;
  if (!forcar && Date.now() - _locaisLido < LOCAIS_VALE_MS) return;
  _locaisBuscando = true;
  try {
    const r = await _snPost('/locais', { key: _snKey(), op: 'lista' });
    if (r.status === 200 && r.body.l && !Array.isArray(r.body.l)) {
      _locaisLido = Date.now();
      if (JSON.stringify(r.body.l) !== JSON.stringify(_locais)) _locaisGuardar(r.body.l);
    }
  } catch (e) { window._sirIgnora?.(e, 'locais:puxar'); }   /* sem rede: segue com a cópia do aparelho */
  finally { _locaisBuscando = false; }
}
async function _localEnviar(op, d, t) {
  let r = null;
  try { r = await _snPost('/locais', { key: _snKey(), op, d, t }); } catch (e) { window._sirIgnora?.(e, 'locais:enviar'); }
  if (r && r.status === 200 && r.body.l) { _locaisLido = Date.now(); _locaisGuardar(r.body.l); return true; }
  if (typeof showActionToast === 'function') showActionToast(r && r.status === 401 ? 'Sua sessão expirou. A nota fixa NÃO foi salva: entre de novo' : r && r.status === 403 ? 'Só quem criou ou um Gestor pode mudar esta nota fixa' : 'A nota fixa NÃO foi salva. Confira a conexão e tente de novo', 'error');
  return false;
}
function _localEditar(row) {
  const cell = row.querySelector('td.obs-cell'), d = _localDaLinha(row);
  if (!cell || !d) return;
  if (cell.querySelector('.obs-input, .sir-react-nota')) {   /* já há um texto sendo digitado aqui */
    if (typeof showActionToast === 'function') showActionToast('Salve ou cancele o que está digitando antes', 'error');
    return;
  }
  const atual = localAlerta(d);
  /* sugere a última nota do ticket que já fale de risco */
  const nota = getTicketNotes(row.dataset.identity).filter(n => /risco|assalt|roub|tirote|perig|violen|amea[cç]/i.test(n.t || '')).pop();
  cell.innerHTML = `<div class="loc-dica">Nota fixa: aparece em todo chamado de <b>${escapeHtml(d)}</b>, para toda a equipe. Não escreva dados pessoais.</div>`;
  const fechar = () => { cell.innerHTML = ''; renderNotesCell(row); };
  const voltar = () => { _locaisRascunho.delete(d); fechar(); };
  _snOpenInput(cell, _locaisRascunho.get(d) ?? (atual ? atual.t : nota ? nota.t : ''), async v => {
    _locaisRascunho.set(d, v);
    fechar();
    if (await _localEnviar('gravar', d, v)) { _locaisRascunho.delete(d); if (typeof showActionToast === 'function') showActionToast('Nota fixa salva para este local'); }
    else if (row.isConnected && !cell.querySelector('.obs-input, .sir-react-nota')) _localEditar(row);   /* reabre com o texto; senão fica no rascunho */
  }, voltar, false);
}
document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('#modal-tbody [data-loc]');
  if (!b) return;
  e.stopPropagation();
  const row = b.closest('tr'), d = _localDaLinha(row);
  if (b.dataset.loc === 'editar') _localEditar(row);
  else if (b.dataset.loc === 'excluir' && confirm(`Excluir a nota fixa de ${d}?\n\nEla deixa de aparecer para toda a equipe.`)) _localEnviar('excluir', d);
}, true);   /* captura: a janela da lista bloqueia a propagação dos cliques */

document.addEventListener('DOMContentLoaded', () => {
  if (!_locaisOn()) return;
  setTimeout(() => locaisPuxar(true), 1500);
  setInterval(() => { if (!document.hidden) locaisPuxar(); }, 60000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) locaisPuxar(); });
});
