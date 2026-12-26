/* ══════════════════════════════════════════════════════════════
   Notas da equipe (compartilhadas)
   - Várias notas por ticket, em ordem de data e hora
   - Cada nota: adicionar, editar, excluir (com autor e horário)
   - Status OBS e classificação (bolinha) também compartilhados
   - Tudo fica no servidor (SIR_PUSH_URL) para todos com a chave;
     sem servidor/chave, funciona só neste aparelho
   - Atualiza a cada 1 min, ao abrir uma lista e ao voltar ao app
   ══════════════════════════════════════════════════════════════ */

const LS_USER_NAME     = 'sir_user_name';
const LS_NOTES_MIGR    = 'sir_notes_migrated2';
const LS_NOTES_SRV_IDS = 'sir_notes_server_ids';
const SN_POLL_MS       = 60000;

let _snServerIds = new Set();
try { _snServerIds = new Set(JSON.parse(localStorage.getItem(LS_NOTES_SRV_IDS) || '[]')); } catch (e) { window._sirIgnora?.(e, 'shared-notes:17'); }
let _snLastPull = 0, _snPulling = false, _snKeyAsked = false;

function _snUrl()  { return typeof _pushUrl === 'function' ? _pushUrl() : ''; }
function _snKey()  { return typeof _pushKey === 'function' ? _pushKey() : ''; }
function _snUser() {
  if (typeof sirNomeExibicao === 'function') { const n = sirNomeExibicao(); if (n) return n; }   /* v146: nome da conta, como a pessoa quer ser chamada */
  try { return localStorage.getItem(LS_USER_NAME) || ''; } catch (e) { return ''; }
}
/* v146: todos os nomes desta pessoa (atual, cadastro e apelidos anteriores) */
function _snMeusNomes() {
  const l = typeof sirMeusNomes === 'function' ? sirMeusNomes() : [];
  return [...l, _snUser()].filter(Boolean).map(_snNormName);
}
/* Nome com que a nota foi escrita, se for minha (o servidor confere o autor pelo nome) */
function _snAutorDaNota(n) {
  if (n && n.by && _snMeusNomes().includes(_snNormName(n.by))) return n.by;
  return _snUser();
}
function sharedNotesReady() { return !!(_snUrl() && location.protocol === 'https:'); }
function _snNewId() { return 'n' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }

async function _snPost(path, payload) {
  if (path === '/note' && payload.op !== 'add' && payload.id && typeof portalTicketRestrito === 'function' && portalTicketRestrito(payload.id)) payload = { ...payload, semAviso: true };   /* v340: nota nova avisa os gestores, que veem o ticket; VALIDAR iria ao Cop Rede, que não vê */
  const r = await fetch(_snUrl() + path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
  let j = {}; try { j = await r.json(); } catch (e) { window._sirIgnora?.(e, 'shared-notes:41'); }
  return { status: r.status, body: j };
}
function _snAskKey() {
  if (_snKeyAsked || typeof _ntAskKeyCard !== 'function') return;
  _snKeyAsked = true;
  _ntAskKeyCard();
}

/* ── Notas de um ticket (sempre em lista, ordem cronológica) ── */
function getTicketNotes(identity) {
  const st = appState.ticketStates[identity] || {};
  let list = Array.isArray(st.notes) ? st.notes.slice() : [];
  if (!list.length && st.obs) list = [{ i: 'legacy', t: st.obs, by: st.noteBy || '', at: st.noteAt || st.ts || Date.now() }];
  return list.sort((a, b) => (a.at || 0) - (b.at || 0));
}
function _snSetLocal(identity, patch) {
  const cur = appState.ticketStates[identity] || {};
  const next = { ...cur, ...patch, ts: Date.now() };
  if ('notes' in patch) next.obs = next.notes.length ? next.notes[next.notes.length - 1].t : '';
  const empty = !(next.notes && next.notes.length) && !next.obs
             && (!next.obsStatus || next.obsStatus === 'none')
             && (!next.eventColor || next.eventColor === 'none') && !next.ev;
  if (empty) delete appState.ticketStates[identity]; else appState.ticketStates[identity] = next;
  _snSaveLocal();
}
function _snSaveLocal() {
  try { localStorage.setItem(STORAGE_TICKET, JSON.stringify(appState.ticketStates)); } catch (e) { window._sirIgnora?.(e, 'shared-notes:68'); }
  try { localStorage.setItem(LS_NOTES_SRV_IDS, JSON.stringify([..._snServerIds])); } catch (e) { window._sirIgnora?.(e, 'shared-notes:69'); }
}
function _snApplyServer(id, n) {
  const cur = appState.ticketStates[id] || {};
  const list = Array.isArray(n.list) ? n.list : [];
  appState.ticketStates[id] = {
    ...cur, notes: list, obs: list.length ? list[list.length - 1].t : '',
    obsStatus: n.st || 'none', eventColor: n.tag || 'none', ev: n.ev || null, ts: Date.now()
  };
  _snServerIds.add(id);
}

function _snWhen(ts) {
  if (!ts) return '';
  const d = new Date(ts);
  return d.toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }).replace(',', '');
}
/* v58 — cada nota só pode ser editada/excluída por quem escreveu.
   Notas antigas sem autor continuam livres. */
function _snNormName(v) { return String(v || '').trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' '); }
function canManageNote(n) {
  if (!n || !n.by) return true;
  return _snMeusNomes().includes(_snNormName(n.by));
}
function noteMetaText(n) {
  return `${n.by ? n.by + ' · ' : ''}${_snWhen(n.at)}${n.et ? ' (editada)' : ''}`;
}
/* v146: nome de quem escreveu em destaque, antes do horário */
function noteMetaHTML(n) {
  return `${n.cr ? '<span class="note-cr-selo" title="Nota do Cop Rede">COP REDE</span> ' : ''}${n.by ? `<span class="note-by">${escapeHtml(n.by)}</span> · ` : ''}${escapeHtml(_snWhen(n.at))}${n.et ? ' (editada)' : ''}`;
}

/* v318: quem escreveu cada nota. Com 2+ pessoas no mesmo ticket, cada uma recebe uma cor
   (pela ordem em que comentou) e as iniciais; com 1 pessoa só, a nota fica no destaque padrão.
   Notas antigas sem autor não contam como pessoa. */
function noteAutores(list) {
  const meus = _snMeusNomes(), ordem = new Map();
  const chave = n => { const k = _snNormName(n && n.by); return k && meus.includes(k) ? '\u0000eu' : k; };
  (list || []).forEach(n => { const k = chave(n); if (k && !ordem.has(k)) ordem.set(k, ordem.size); });
  const varios = ordem.size > 1;
  return {
    total: ordem.size, varios,
    classe: n => { const k = chave(n); return varios && k ? ` note-autor note-a${ordem.get(k) % 6 + 1}` : ''; },
    selo: n => varios && chave(n) ? `<span class="note-av" aria-hidden="true">${escapeHtml(_snIniciais(n.by))}</span>` : '',
    resumo: () => varios ? `<div class="note-pessoas">${ordem.size} pessoas comentaram</div>` : ''
  };
}
function _snIniciais(nome) {
  const p = String(nome || '').trim().split(/\s+/).filter(Boolean);
  if (!p.length) return '';
  const a = [...p[0]], b = p.length > 1 ? [...p[p.length - 1]] : [];
  return (a[0] + (b[0] || a[1] || '')).toUpperCase();
}

/* v150: tipo do evento para o mapa — HFC/Qualidade vêm da tela (modal) aberta,
   porque a identidade das linhas de HFC/Qualidade começa com "ral". */
function _snTkEvento(row) {
  const k = (typeof appState !== 'undefined' && appState.currentModalKey) || '';
  if (typeof isHfcKey === 'function' && isHfcKey(k)) return 'hfc';
  if (typeof isFtthKey === 'function' && isFtthKey(k)) return 'ftth';   /* v336: ainda fora do mapa */
  if (typeof QKEY === 'string' && k.startsWith(QKEY)) return 'qual';
  return String(row.dataset.identity || '').startsWith('rec') ? 'rec' : 'ral';
}

/* v224: formatação segura de notas (preserva quebras de linha e organiza notas densas em 1 linha) */
const _SN_KEY_RE = '(?:DESIGNA[CÇ][ÕO]ES?(?:\\s+DE\\s+\\w+)?|MEDIDO|ESPERADO|ATENUADO|STATUS|PREVIS[ÃA]O|ENDERE[CÇ]O|CONTATO|T[ÉE]CNICO|EQUIPE|MOTIVO|CAUSA|A[CÇ][ÃA]O|PONTO|DIST[ÂA]NCIA|ATUALIZA[CÇ][ÃA]O|OBS(?:ERVA[CÇ][ÃA]O)?)';
const _SN_TOK_RE = new RegExp(
  `(${_SN_KEY_RE}:(?!\\/\\/)|^[A-Za-zÀ-Ú][A-Za-zÀ-Ú0-9 _\\/-]{1,22}:(?!\\/\\/))` +
  `|\\b([A-Z]{2,}\\d{2,}[A-Z0-9]*_[A-Z0-9-]+)\\b` +
  `|(-?\\d+(?:[.,]\\d+)?\\s*(?:DBM|DB|KM|M|MIN|H|%)\\b)`,
  'gi'
);
function _snFormatLineTokens(rawLine) {
  let out = '', last = 0;
  _SN_TOK_RE.lastIndex = 0;
  for (let m; (m = _SN_TOK_RE.exec(rawLine)) !== null; ) {
    if (m.index > last) out += escapeHtml(rawLine.slice(last, m.index));
    const full = m[0];
    if (m[1]) {
      const lbl = m[1].slice(0, -1).trim();
      const nextCh = rawLine.charAt(m.index + full.length);
      out += `<span class="note-k">${escapeHtml(lbl)}:</span>` + (nextCh && !/\s/.test(nextCh) ? ' ' : '');
    } else if (m[2]) {
      out += `<code class="note-code">${escapeHtml(m[2])}</code>`;
    } else if (m[3]) {
      out += `<span class="note-num">${escapeHtml(m[3])}</span>`;
    }
    last = m.index + full.length;
  }
  if (last < rawLine.length) out += escapeHtml(rawLine.slice(last));
  return out;
}
function formatNoteHTML(rawText) {
  let s = String(rawText ?? '').replace(/\r\n?/g, '\n').trim();
  if (!s) return '';
  if (!s.includes('\n') && s.length > 55) {
    s = s
      .replace(/\.\s+(?=[A-ZÀ-Ú]{3,})/g, '.\n')
      .replace(/\s+(?=[A-Z]{2,}\d{2,}[A-Z0-9]*_[A-Z0-9-]+)/g, '\n• ')
      .replace(new RegExp(`\\s+(?=(?:DESIGNA[CÇ][ÕO]ES?(?:\\s+DE\\s+\\w+)?|MEDIDO|STATUS|PREVIS[ÃA]O|ENDERE[CÇ]O|CONTATO|T[ÉE]CNICO|EQUIPE|MOTIVO|CAUSA|A[CÇ][ÃA]O|PONTO|DIST[ÂA]NCIA|ATUALIZA[CÇ][ÃA]O|OBS(?:ERVA[CÇ][ÃA]O)?)\\s*:)`, 'gi'), '\n');
  }
  const lines = s.split('\n');
  let html = '', prevGap = false;
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) {
      if (html && !prevGap) { html += '<div class="note-gap" aria-hidden="true"></div>'; prevGap = true; }
      continue;
    }
    prevGap = false;
    const bullet = line.match(/^[•\-*]\s+(.+)$/);
    if (bullet) {
      html += `<div class="note-line note-line-bullet"><span class="note-dot" aria-hidden="true">•</span><span class="note-line-body">${_snFormatLineTokens(bullet[1])}</span></div>`;
    } else {
      html += `<div class="note-line">${_snFormatLineTokens(line)}</div>`;
    }
  }
  return html || escapeHtml(s);
}

/* ── Desenho da célula de notas ── */
/* v289 (7c-4): com as linhas do React, o desenho passa pelo React (window.SirDecor.notas) */
function renderNotesCell(row) {
  if (!row) return;
  if (typeof _tbLinhaDoReact === 'function' && _tbLinhaDoReact(row)) { _tbDecorar('notas', [row]); return; }
  _renderNotesCell(row);
}
(window.SirDecor = window.SirDecor || {}).notas = tr => _renderNotesCell(tr);
function _renderNotesCell(row) {
  if (!row) return;
  const cell = row.querySelector('td.obs-cell');
  if (!cell || cell.querySelector('.obs-input')) return;   /* não mexe enquanto alguém digita */
  const list = getTicketNotes(row.dataset.identity);
  cell.classList.toggle('has-obs', list.length > 0);
  const temCr = list.some(n => n.cr);   /* v149: nota do Cop Rede destaca a linha do ticket */
  cell.classList.toggle('has-cr', temCr); row.classList.toggle('row-nota-cr', temCr);
  const aut = noteAutores(list);
  cell.innerHTML =
    (typeof acionamentoMarcacaoHTML === 'function' ? acionamentoMarcacaoHTML(row.dataset.identity) : '') +   /* v380: técnico acionado */
    (typeof localAlertaHTML === 'function' ? localAlertaHTML(row) : '') + (typeof causaHTML === 'function' ? causaHTML(row) : '') +   /* v324: risco do local, antes das notas */
    (list.length ? `<div class="notes-list">${aut.resumo()}${list.map(n => `
      <div class="note-item${n.cr ? ' note-cr' : ''}${aut.classe(n)}" data-nid="${escapeHtml(n.i)}">
        <div class="note-text">${formatNoteHTML(n.t)}</div>
        <div class="note-foot">
          ${aut.selo(n)}
          <span class="note-meta" title="${escapeHtml(noteMetaText(n))}">${noteMetaHTML(n)}</span>
          ${canManageNote(n) ? `<button type="button" class="note-btn" data-act="edit" title="Editar nota" aria-label="Editar nota">✎</button>
          <button type="button" class="note-btn note-del" data-act="del" title="Excluir nota" aria-label="Excluir nota">✕</button>` : `<span class="note-lock" title="Só ${escapeHtml(n.by)} pode editar ou excluir esta nota" aria-label="Nota de outra pessoa">🔒</span>`}
        </div>
      </div>`).join('')}</div>` : '') +
    /* v380: uma linha só — Nota, Copiar e Acionamento à esquerda; a ferramenta do ticket à direita */
    `<div class="tk-rodape">` +
      `<button type="button" class="btn-add-obs${list.length ? ' btn-add-more' : ''}" onclick="startAddObs(this)" title="Adicionar nota">${list.length ? '+ Nota' : '+'}</button>` +
      `<button type="button" class="btn-copy-ticket" onclick="copyTicketWA(this)" title="Copiar para enviar no WhatsApp">Copiar</button>` +
      (typeof acionamentoBotaoHTML === 'function' ? acionamentoBotaoHTML(row.dataset.identity) : '') +
      /* v376: Inserir evento, Histórico e Nota fixa ficam na ferramenta do ticket */
      `<span class="tk-rodape-ferr">${_snFerramentas(row)}</span>` +
    `</div>`
}

/* v376: ferramentas do ticket — Inserir evento, Histórico (REC e RAL) e Nota fixa abrem num painel de vidro */
const _snFerrAbertos = new Set();
const _SN_FERR_ICONE = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>';
function _snFerramentas(row) {
  const tk = row.dataset.ticket || '', ev = _snTkEvento(row), botoes = [];
  let paineis = '';
  if (typeof mapaBotaoHTML === 'function' && tk && ev !== 'ftth' && !(typeof portalTicketRestrito === 'function' && portalTicketRestrito(row.dataset.identity)))
    botoes.push(mapaBotaoHTML(ev, { ticket: tk, hfc: ev === 'hfc', extra: ev === 'qual' ? 'QUALIDADE' : '' }));
  if (typeof histBotaoHTML === 'function' && ev === 'rec') { botoes.push(histBotaoHTML(tk)); paineis += histPainelHTML(tk); }
  if (typeof ralHistBotaoHTML === 'function' && ev === 'ral') { botoes.push(ralHistBotaoHTML(tk)); paineis += ralHistPainelHTML(tk); }
  if (typeof localBotaoHTML === 'function' && !(typeof portalTicketRestrito === 'function' && portalTicketRestrito(row.dataset.identity))) { const l = localBotaoHTML(row); if (l) botoes.push(l); }
  const lista = botoes.filter(Boolean);
  if (!lista.length) return paineis;
  const ab = _snFerrAbertos.has(tk);
  return `<div class="sn-ferr${ab ? ' is-on' : ''}" data-sn-ferr-tk="${escapeHtml(tk)}">
    <button type="button" class="sn-ferr-btn" data-sn-ferr="${escapeHtml(tk)}" aria-expanded="${ab}" aria-label="Ferramentas do ticket" title="Ferramentas">${_SN_FERR_ICONE}</button>
    ${ab ? `<div class="sn-ferr-pop" role="group" aria-label="Ferramentas do ticket">${lista.join('')}</div>` : ''}
  </div>` + paineis;
}
document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('#modal-tbody [data-sn-ferr]');
  if (!b) {
    if (e.target.closest && e.target.closest('.sn-ferr')) return;
    if (!_snFerrAbertos.size) return;
    const fechar = [..._snFerrAbertos];
    _snFerrAbertos.clear();
    fechar.forEach(tk => document.querySelectorAll('#modal-tbody tr.ticket-row').forEach(tr => { if (tr.dataset.ticket === tk) _renderNotesCell(tr); }));
    return;
  }
  e.stopPropagation();
  const tk = b.dataset.snFerr, tr = b.closest('tr');
  if (tr && tr.querySelector('.obs-input')) return;
  if (_snFerrAbertos.has(tk)) _snFerrAbertos.delete(tk); else _snFerrAbertos.add(tk);
  if (tr) _renderNotesCell(tr);
  tr && tr.querySelector('[data-sn-ferr]')?.focus({ preventScroll: true });
}, true);

function _snLogado() { return typeof sirUsuario === 'function' && !!sirUsuario() && !!_snUser(); }
function _snInputHTML(value, withName) {
  const txt = String(value || '');
  return `<div class="obs-input-wrap${withName ? ' with-name' : ''}">
    <textarea class="obs-input obs-textarea" rows="3" maxlength="300" placeholder="Digite ou cole a nota (Enter quebra linha)..." autocomplete="off">${escapeHtml(txt)}</textarea>
    <div class="obs-input-bar">
      <span class="obs-hint">Enter: nova linha · Ctrl+Enter: salvar</span>
      <span class="obs-count" aria-live="polite">${txt.length}/300</span>
      <button type="button" class="btn-obs-cancel" title="Cancelar">Cancelar</button>
      <button type="button" class="btn-obs-confirm" title="Salvar nota (Ctrl+Enter)">✓ Salvar</button>
    </div>
    ${withName && _snLogado() ? `<div class="note-who note-who-conta">Nota como <b>${escapeHtml(_snUser())}</b>
      <button type="button" class="note-who-alt" onclick="event.stopPropagation(); if (typeof abrirMeusDados === 'function') abrirMeusDados()" title="Escolher como quer ser chamado">alterar</button>
    </div>` : withName ? `<label class="note-who" title="Responsável pela nota">
      <span>Responsável</span>
      <input type="text" class="note-who-input" maxlength="30" placeholder="Nome" autocomplete="name" value="${escapeHtml(_snUser())}">
    </label>` : ''}
  </div>`;
}
/* onSave(texto, responsável) */
function _snOpenInput(container, value, onSave, onCancel, withName) {
  /* v290 (7c-5): na BACKUP com o React pronto, a caixa de nota é o EditorNota (react/src/EdicaoTicket.jsx) */
  if (typeof SIR_RECURSOS !== 'undefined' && SIR_RECURSOS && window.SirReact && SirReact.montarEditorNota) {
    const host = document.createElement('div');
    host.className = 'sir-react-nota'; host.style.display = 'contents';
    container.appendChild(host);
    const fechar = () => { SirReact.desmontar(host); host.remove(); };
    SirReact.montarEditorNota(host, {
      valor: value, comNome: !!withName, logado: _snLogado(), usuario: _snUser(),
      aoSalvar: (v, name) => {
        if (name) { try { localStorage.setItem(LS_USER_NAME, name); } catch (e) { window._sirIgnora?.(e, 'shared-notes:react'); } }
        fechar(); onSave(v, name);
      },
      aoCancelar: () => { fechar(); onCancel(); },
      aoAlterarNome: () => { if (typeof abrirMeusDados === 'function') abrirMeusDados(); },
    });
    return;
  }
  container.insertAdjacentHTML('beforeend', _snInputHTML(value, withName));
  const wrap = container.querySelector('.obs-input-wrap:last-child');
  const inp = wrap.querySelector('.obs-input');
  const who = wrap.querySelector('.note-who-input');
  const cnt = wrap.querySelector('.obs-count');
  const fit = () => {
    inp.style.height = 'auto';
    inp.style.height = Math.min(220, Math.max(68, inp.scrollHeight)) + 'px';
    if (cnt) cnt.textContent = `${inp.value.length}/300`;
  };
  const save = () => {
    const v = inp.value.replace(/\r\n?/g, '\n').replace(/[ \t]+\n/g, '\n').trim();
    if (!v) return onCancel();
    const name = who ? who.value.trim().slice(0, 30) : '';
    if (who && name) { try { localStorage.setItem(LS_USER_NAME, name); } catch (e) { window._sirIgnora?.(e, 'shared-notes:161'); } }   /* vira o padrão da próxima */
    onSave(v, name);
  };
  inp.addEventListener('input', fit);
  wrap.querySelector('.btn-obs-confirm').addEventListener('click', e => { e.stopPropagation(); save(); });
  wrap.querySelector('.btn-obs-cancel').addEventListener('click', e => { e.stopPropagation(); onCancel(); });
  inp.addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); save(); }
    else if (e.key === 'Escape') onCancel();
  });
  if (who) who.addEventListener('keydown', e => {
    if (e.key === 'Enter') { e.preventDefault(); save(); }
    else if (e.key === 'Escape') onCancel();
  });
  inp.focus();
  fit();
  if (value) inp.setSelectionRange(inp.value.length, inp.value.length);
}

/* ── Operações ── */
async function notesOp(identity, op, args = {}) {
  /* 1) aplica na hora, neste aparelho */
  if (op === 'edit' || op === 'del') {
    const alvo = getTicketNotes(identity).find(x => x.i === args.nid);
    if (alvo && !canManageNote(alvo)) {
      if (typeof showActionToast === 'function') showActionToast(`Só ${alvo.by} pode ${op === 'del' ? 'excluir' : 'editar'} esta nota`, 'error');
      return;
    }
  }
  const list = getTicketNotes(identity).filter(n => n.i !== 'legacy' || op !== 'del' || args.nid !== 'legacy');
  const alvoNota = (op === 'edit' || op === 'del') ? getTicketNotes(identity).find(x => x.i === args.nid) : null;
  const user = (op === 'add' && args.by) ? args.by : alvoNota ? _snAutorDaNota(alvoNota) : _snUser();
  let nid = args.nid;
  if (op === 'add') { nid = _snNewId(); list.push({ i: nid, t: args.text, by: user, at: Date.now(), ...(typeof sirNivel === 'function' && sirNivel() === 'coprede' ? { cr: 1 } : {}) }); }
  if (op === 'edit') { const n = list.find(x => x.i === nid); if (n) { n.t = args.text; n.et = Date.now(); } }
  if (op === 'del') { const k = list.findIndex(x => x.i === nid); if (k > -1) list.splice(k, 1); }
  _snSetLocal(identity, { notes: list });
  _snRefreshOpenModal();

  /* 2) envia para a equipe */
  if (!sharedNotesReady()) return;
  const key = _snKey();
  if (!key) { _snAskKey(); return; }
  try {
    const legacy = nid === 'legacy';
    const r = legacy
      ? await _snPost('/note', { key, id: identity, op: op === 'del' ? 'meta' : 'add', text: args.text, by: user })
      : await _snPost('/note', { key, id: identity, op, nid, text: args.text, by: user, ...(args.lote ? { lote: args.lote } : {}), ...(args.semAviso ? { semAviso: true } : {}) });   /* v251: nota em lote avisa o gestor uma vez só */
    if (r.status === 403) { try { localStorage.removeItem('sir_push_key'); } catch (e) { window._sirIgnora?.(e, 'shared-notes:200'); } _snKeyAsked = false; _snAskKey(); return; }
    if (r.status === 409 && r.body && r.body.error === 'autor') {     /* servidor recusou: nota de outra pessoa */
      if (typeof showActionToast === 'function') showActionToast('Esta nota é de outra pessoa: só o autor pode mudar', 'error');
      if (r.body.note) { _snApplyServer(identity, r.body.note); _snSaveLocal(); _snRefreshOpenModal(); }
      return;
    }
    if (r.status === 200) {
      if (r.body.note) _snApplyServer(identity, r.body.note);
      else { _snServerIds.delete(identity); _snSetLocal(identity, { notes: [], obsStatus: 'none', eventColor: 'none' }); }
      _snSaveLocal();
      _snRefreshOpenModal();
    }
  } catch (e) {
    if (typeof showActionToast === 'function') showActionToast('Sem conexão: a nota ficou só neste aparelho por enquanto', 'error');
  }
}

async function _snPushMeta(identity) {
  if (!sharedNotesReady() || !identity) return;
  const key = _snKey();
  if (!key) { _snAskKey(); return; }
  const st = appState.ticketStates[identity] || {};
  const tag = typeof getTicketTag === 'function' && getTicketTag(st.eventColor) ? st.eventColor : 'none';
  try {
    const r = await _snPost('/note', { key, id: identity, op: 'meta', st: st.obsStatus || 'none', tag, by: _snUser() });
    if (r.status === 200) {
      if (r.body.note) _snApplyServer(identity, r.body.note); else _snServerIds.delete(identity);
      _snSaveLocal();
      _snRefreshOpenModal();
    }
  } catch (e) { window._sirIgnora?.(e, 'shared-notes:230'); }
}

/* ── Baixa tudo da equipe ── */
async function pullSharedNotes(force) {
  if (!sharedNotesReady() || _snPulling) return;
  if (!force && Date.now() - _snLastPull < 3000) return;
  const key = _snKey();
  if (!key) { _snAskKey(); return; }
  _snPulling = true;
  try {
    const r = await _snPost('/notes', { key });
    if (r.status === 403) { try { localStorage.removeItem('sir_push_key'); } catch (e) { window._sirIgnora?.(e, 'shared-notes:242'); } _snKeyAsked = false; _snAskKey(); return; }
    if (r.status !== 200 || !r.body.notes) return;
    const notes = r.body.notes;

    /* 1ª vez nesta versão: envia o que existia só neste aparelho */
    let migrated = false; try { migrated = localStorage.getItem(LS_NOTES_MIGR) === '1'; } catch (e) { window._sirIgnora?.(e, 'shared-notes:247'); }
    if (!migrated) {
      for (const [id, st] of Object.entries(appState.ticketStates)) {
        if (notes[id] || _snServerIds.has(id)) continue;
        for (const n of getTicketNotes(id)) {
          const res = await _snPost('/note', { key, id, op: 'add', text: n.t, by: n.by || _snUser() });
          if (res.body && res.body.note) notes[id] = res.body.note;
        }
        const tag = typeof getTicketTag === 'function' && getTicketTag(st.eventColor) ? st.eventColor : 'none';
        if ((st.obsStatus && st.obsStatus !== 'none') || tag !== 'none') {
          const res = await _snPost('/note', { key, id, op: 'meta', st: st.obsStatus || 'none', tag, by: _snUser() });
          if (res.body && res.body.note) notes[id] = res.body.note;
        }
      }
      try { localStorage.setItem(LS_NOTES_MIGR, '1'); } catch (e) { window._sirIgnora?.(e, 'shared-notes:261'); }
    }

    for (const [id, n] of Object.entries(notes)) _snApplyServer(id, n);
    /* Itens apagados por alguém da equipe */
    for (const id of [..._snServerIds]) {
      if (notes[id]) continue;
      delete appState.ticketStates[id];
      _snServerIds.delete(id);
    }
    _snLastPull = Date.now();
    _snSaveLocal();
    _snRefreshOpenModal();
  } catch (e) {
    console.warn('notas:', e && e.message);
  } finally { _snPulling = false; }
}

/* ── Nome de quem escreve (uma vez por aparelho) ── */
function _snAskName() {
  if (_snUser() || document.querySelector('.nt-name') || typeof _ntShowCard !== 'function') return;
  const html = `
    <div class="nt-head">
      <span class="nt-badge nt-sum">Notas da equipe</span>
      <button class="nt-close" type="button" aria-label="Fechar">×</button>
    </div>
    <div class="nt-desig">Suas notas e classificações aparecem para todos que usam o SIR. Como você quer aparecer nelas?</div>
    <form class="nt-keyform">
      <input type="text" class="nt-keyinput" maxlength="30" placeholder="Seu nome" autocomplete="name" required>
      <button type="submit" class="nt-btn nt-primary">Salvar</button>
    </form>`;
  const card = _ntShowCard(html, c => {
    c.classList.add('nt-key', 'nt-name');
    c.querySelector('form').addEventListener('submit', e => {
      e.preventDefault();
      const v = c.querySelector('input').value.trim().slice(0, 30);
      if (!v) return;
      try { localStorage.setItem(LS_USER_NAME, v); } catch (err) { window._sirIgnora?.(err, 'shared-notes:298'); }
      _ntRemove(c);
    });
  });
  if (typeof _ntPause === 'function') _ntPause(card);
}

/* ── Atualiza a lista aberta ── */
function _snRefreshOpenModal() {
  const ov = document.getElementById('modal-overlay');
  if (!ov || !ov.classList.contains('active')) return;
  document.querySelectorAll('#modal-tbody tr.ticket-row').forEach(row => {
    const st = appState.ticketStates[row.dataset.identity] || {};
    renderNotesCell(row);
    const tagKey = st.eventColor || 'none';
    if ((row.dataset.eventColor || 'none') !== tagKey) row.dataset.eventColor = tagKey;
    const status = st.obsStatus || 'none';
    if ((row.dataset.obsStatus || 'none') !== status) {
      row.dataset.obsStatus = status;
      row.classList.toggle('pinned-bottom', status !== 'none');
      const sc = row.querySelector('td.obs-status-col');
      if (sc) sc.innerHTML = buildObsStatusHTML(status);
    }
  });
  if (typeof renderAllTicketTags === 'function') renderAllTicketTags();
  /* v161: alguém da equipe pode ter normalizado (ou reaberto) um ticket: reordena */
  const ordem = [...document.querySelectorAll('#modal-tbody tr.ticket-row')];
  const fora = ordem.some((r, i) => r.dataset.eventColor === 'pend-encerramento' && ordem[i + 1] && ordem[i + 1].dataset.eventColor !== 'pend-encerramento' && ordem[i + 1].dataset.ev === r.dataset.ev);
  const voltou = [...document.querySelectorAll('#modal-tbody tr.norm-separator-row ~ tr.ticket-row')].some(r => r.dataset.eventColor !== 'pend-encerramento');
  if ((fora || voltou) && !document.querySelector('#modal-tbody .obs-input, #tag-picker-popup, #obs-picker-popup')) applyPinnedSort();
}

/* ── Ligações com o código existente ── */
document.addEventListener('DOMContentLoaded', () => {
  /* Botão "+" (nova nota) */
  startAddObs = function (btn) {
    const row = btn.closest('tr'), cell = btn.closest('td');
    btn.remove();
    _snOpenInput(cell, '',
      (text, by) => { cell.querySelector('.obs-input-wrap')?.remove(); notesOp(row.dataset.identity, 'add', { text, by }); },
      () => { cell.querySelector('.obs-input-wrap')?.remove(); renderNotesCell(row); },
      true);
  };
  /* Editar / excluir (cliques dentro da lista de notas) */
  document.addEventListener('click', e => {
    const b = e.target.closest('#modal-tbody .note-btn');
    if (!b) return;
    e.stopPropagation();
    const row = b.closest('tr'), item = b.closest('.note-item');
    const nid = item.dataset.nid, identity = row.dataset.identity;
    const alvo = getTicketNotes(identity).find(x => x.i === nid);
    if (alvo && !canManageNote(alvo)) { renderNotesCell(row); return; }
    if (b.dataset.act === 'edit') {
      const n = getTicketNotes(identity).find(x => x.i === nid);
      if (!n) return;
      item.innerHTML = '';
      _snOpenInput(item, n.t,
        text => { item.querySelector('.obs-input-wrap')?.remove(); notesOp(identity, 'edit', { nid, text }); },
        () => { item.querySelector('.obs-input-wrap')?.remove(); renderNotesCell(row); });
    }
    if (b.dataset.act === 'del') {
      if (!b.classList.contains('confirm')) {          /* 1º toque: pede confirmação */
        b.classList.add('confirm'); b.textContent = 'Excluir?';
        setTimeout(() => { if (b.isConnected) { b.classList.remove('confirm'); b.textContent = '✕'; } }, 3000);
        return;
      }
      notesOp(identity, 'del', { nid });
    }
  }, true);   /* captura: a janela da lista bloqueia a propagação dos cliques */

  if (typeof persistTicketState === 'function') {
    const _orig = persistTicketState;
    persistTicketState = function (identity, updates) {
      const r = _orig.apply(this, arguments);
      if (updates && ('obsStatus' in updates || 'eventColor' in updates)) {
        _snPushMeta(identity);
        if (!_snUser() && ((updates.obsStatus && updates.obsStatus !== 'none') || (updates.eventColor && updates.eventColor !== 'none'))) _snAskName();
      }
      return r;
    };
  }
  if (typeof applyTicketStatesToTbody === 'function') {
    const _apply = applyTicketStatesToTbody;
    applyTicketStatesToTbody = function () { const r = _apply.apply(this, arguments); _snRefreshOpenModal(); return r; };
  }
  if (typeof openModal === 'function') {
    const _open = openModal;
    openModal = function () { const r = _open.apply(this, arguments); pullSharedNotes(); return r; };
  }
  document.addEventListener('sir-key-saved', () => pullSharedNotes(true));
});

window.addEventListener('load', () => {
  if (!sharedNotesReady()) return;
  setTimeout(() => pullSharedNotes(true), 800);
  setInterval(() => { if (document.visibilityState === 'visible') pullSharedNotes(); }, SN_POLL_MS);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') pullSharedNotes(); });
});
