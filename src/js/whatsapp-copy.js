/* ══════════════════════════════════════════════════════════════
   Copiar RAL/REC formatado para WhatsApp
   - Botão "Copiar" em cada ticket da lista
   - Botão "Copiar todos" no topo da lista (respeita o filtro)
   Usa *negrito* do WhatsApp. SLA é calculado no momento da cópia.
   ══════════════════════════════════════════════════════════════ */

function _waSla(abertura, isRal, horas) {
  const r = calcSla(abertura || '', isRal, horas);
  if (!r) return '';
  const fmt = ms => {
    const h = Math.floor(ms / 3600000), m = Math.floor((ms % 3600000) / 60000);
    return h > 0 ? `${h}h${String(m).padStart(2, '0')}` : `${m}min`;
  };
  if (r.remaining <= 0) return `⛔ SLA PERDIDO (+${fmt(Math.abs(r.remaining))})`;
  /* Mesmas faixas de cor da lista: verde > 2h, amarelo < 2h, vermelho < 1h */
  const dot = r.remaining < 3600000 ? '🔴' : r.remaining < 7200000 ? '🟡' : '🟢';
  return `${dot} ${fmt(r.remaining)} restantes (${+horas > 0 ? horas + 'h' : isRal ? '6h' : '4h'})`;
}

const _WA_STATUS_EMOJI = { 'sem-acesso': '🚫', 'area-de-risco': '⚠️', 'liberacao-noc': '📡' };

function _waWhen(ts) {
  return new Date(ts).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }).replace(',', '');
}

function _waTicketLabel(ticket, isRal) {
  const t = String(ticket || 'N/D').trim();
  return /^[A-Za-z]/.test(t) ? t : `${isRal ? 'RAL' : 'REC'} ${t}`;
}

function formatTicketWA(item, isRal, opts) {
  const st = appState.ticketStates[makeIdentity(isRal ? 'ral' : 'rec', item)] || {};
  const status = st.obsStatus && st.obsStatus !== 'none'
    ? (OBS_STATUSES.find(s => s.key === st.obsStatus) || {}).label : '';
  const isQual = !!(item && item.extra === 'QUALIDADE');
  const isHfc = !!(item && (item.hfc || item.ftth));   /* v336 */
  const incluirAberturaESla = isQual || isHfc;

  /* v58 — classificação primeiro; v228 — RAL e REC padrão sem Abertura e SLA (mantém em Qualidade e HFC) */
  const alertaLocal = typeof localAlerta === 'function' ? localAlerta(item.designacao) : null;   /* v324: vai junto na mensagem para o técnico */
  const lines = [
    ...(alertaLocal ? [`⚠️ *ALERTA DO LOCAL:* ${alertaLocal.t}`] : []),
    ...(typeof getTicketTag === 'function' && getTicketTag(st.eventColor)
        ? [`${getTicketTag(st.eventColor).emoji} *${getTicketTag(st.eventColor).label}*`] : []),
    /* v387: técnicos acionados logo abaixo da classificação: 1º = Técnico, os seguintes = Apoio técnico */
    ...(typeof acionamentoListaDo === 'function'
        ? acionamentoListaDo(makeIdentity(isRal ? 'ral' : 'rec', item)).map((x, i) => i === 0 ? `Técnico ${x.nome}` : `Apoio técnico ${x.nome}`) : []),
    `🏷️ *${item.ftth ? 'FTTH · ' + item.ticket : item.hfc ? 'HFC · OUTAGE ' + item.ticket : _waTicketLabel(item.ticket, isRal)}* -📍 CF ${item.cfOrigem || 'N/D'}`,
    ...(isHfc ? [`📶 Tipo: ${item.extra}`] : []),
    `📋 ${item.portal ? 'Topologia' : 'Designação'}: ${item.designacao || 'N/D'}`,
  ];
  if (!isRal && item.extra && item.extra !== 'N/D') lines.push(`👤 Cliente: ${item.extra}`);
  if (incluirAberturaESla) {
    if (item.abertura) lines.push(`📅 Abertura: ${item.abertura}`);
    const sla = _waSla(item.abertura, isRal, item.slaH || 0);
    if (sla) lines.push(`⏳ SLA: ${sla}`);
  }
  const notes = opts && Array.isArray(opts.notes)
    ? opts.notes
    : (typeof getTicketNotes === 'function'
      ? getTicketNotes(makeIdentity(isRal ? 'ral' : 'rec', item))
      : (st.obs ? [{ t: st.obs }] : []));
  if (notes.length) lines.push('');
  if (notes.length === 1) {
    const t = String(notes[0].t || '');
    const meta = notes[0].at ? ' (' + _waWhen(notes[0].at) + (notes[0].by ? ' · ' + notes[0].by : '') + ')' : '';
    lines.push(t.includes('\n') ? `📝 Nota${meta}:\n${t}` : `📝 Nota${meta}: ${t}`);
  } else if (notes.length > 1) {
    lines.push(`📝 Notas:`);
    notes.forEach(n => {
      const t = String(n.t || '').replace(/\n/g, '\n     ');
      lines.push(`   • ${n.at ? _waWhen(n.at) + (n.by ? ' · ' + n.by : '') + ' — ' : ''}${t}`);
    });
  }
  if (status) lines.push(`${_WA_STATUS_EMOJI[st.obsStatus] || '📌'} Status: ${status}`);
  return lines.join('\n');
}

function _waCurrentList() {
  const tk = appState.currentModalType, key = appState.currentModalKey;
  return { tk, isRal: tk === 'ral', list: (tk && modalData[tk] && modalData[tk][key]) || [] };
}

async function _waWrite(text) {
  try {
    if (navigator.clipboard && window.isSecureContext !== false) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch (e) { /* tenta o método antigo abaixo */ }
  try {
    const ta = document.createElement('textarea');
    ta.value = text; ta.setAttribute('readonly', '');
    ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0;font-size:16px;';
    document.body.appendChild(ta);
    ta.select(); ta.setSelectionRange(0, text.length);
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch (e) { return false; }
}

function _waFlash(btn, ok) {
  if (!btn) return;
  const old = btn.dataset.label || btn.textContent;
  btn.dataset.label = old;
  btn.textContent = ok ? 'Copiado ✓' : 'Falhou';
  btn.classList.toggle('copied', ok);
  clearTimeout(btn._waT);
  btn._waT = setTimeout(() => { btn.textContent = old; btn.classList.remove('copied'); }, 1600);
}

function _waCloseNotesPicker() {
  const el = document.getElementById('wa-notes-backdrop');
  if (!el) return;
  if (el._cleanup) el._cleanup();
  el.remove();
}

function _waOpenNotesPicker(btn, item, isRal, notes) {
  _waCloseNotesPicker();
  if (typeof removeTagFilterMenu === 'function') removeTagFilterMenu();
  if (typeof removeAssocMenu === 'function') removeAssocMenu();

  const esc = typeof escapeHtml === 'function'
    ? escapeHtml
    : s => String(s ?? '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));

  const bd = document.createElement('div');
  bd.id = 'wa-notes-backdrop';
  bd.className = 'wa-np-backdrop';

  const ticketTit = `${item.ftth ? 'FTTH · ' + item.ticket : item.hfc ? 'HFC · OUTAGE ' + item.ticket : _waTicketLabel(item.ticket, isRal)} · CF ${item.cfOrigem || 'N/D'}`;
  const notesHtml = notes.map((n, idx) => {
    const isLast = notes.length > 1 && idx === notes.length - 1;
    const author = n.by ? esc(n.by) : 'Equipe';
    const when = n.at ? esc(_waWhen(n.at)) : '';
    return `<label class="wa-np-item">
      <input type="checkbox" data-wa-idx="${idx}" checked>
      <div class="wa-np-item-body">
        <div class="wa-np-item-meta">
          ${n.cr ? '<span class="wa-np-badge wa-np-badge-cr">COP REDE</span>' : ''}
          <strong class="wa-np-author">${author}</strong>
          ${when ? `<span class="wa-np-when">· ${when}</span>` : ''}
          ${n.et ? '<span class="wa-np-when">(editada)</span>' : ''}
          ${isLast ? '<span class="wa-np-badge wa-np-badge-last">Mais recente</span>' : ''}
        </div>
        <div class="wa-np-item-txt">${esc(String(n.t || ''))}</div>
      </div>
    </label>`;
  }).join('');

  bd.innerHTML = `<div class="wa-np-box" role="dialog" aria-modal="true" aria-labelledby="wa-np-title">
    <div class="wa-np-hd">
      <div class="wa-np-hd-info">
        <div class="wa-np-title" id="wa-np-title">${esc(ticketTit)}</div>
        <div class="wa-np-sub">Escolha quais notas enviar na atualização (${item.extra === 'QUALIDADE' || item.hfc || item.ftth ? 'com' : 'sem'} abertura e SLA)</div>
      </div>
      <button type="button" class="wa-np-x" id="wa-np-close" aria-label="Fechar" title="Fechar">&times;</button>
    </div>
    <div class="wa-np-presets" role="group" aria-label="Atalhos de seleção">
      <button type="button" class="wa-np-preset on" data-wa-preset="all">Todas (${notes.length})</button>
      ${notes.length > 1 ? '<button type="button" class="wa-np-preset" data-wa-preset="last">Só a última</button>' : ''}
      <button type="button" class="wa-np-preset" data-wa-preset="none">Nenhuma</button>
    </div>
    <div class="wa-np-list" id="wa-np-list">${notesHtml}</div>
    <details class="wa-np-prev">
      <summary>Prévia da mensagem</summary>
      <pre id="wa-np-preview"></pre>
    </details>
    <div class="wa-np-ft">
      <span class="wa-np-count" id="wa-np-count" aria-live="polite"></span>
      <button type="button" class="wa-np-btn wa-np-cancel" id="wa-np-cancel">Cancelar</button>
      <button type="button" class="wa-np-btn wa-np-copy" id="wa-np-copy">Copiar mensagem</button>
    </div>
  </div>`;

  document.body.appendChild(bd);

  const box = bd.querySelector('.wa-np-box');
  const checks = Array.from(bd.querySelectorAll('input[data-wa-idx]'));
  const presetBtns = Array.from(bd.querySelectorAll('.wa-np-preset'));
  const countEl = bd.querySelector('#wa-np-count');
  const previewEl = bd.querySelector('#wa-np-preview');
  const copyBtn = bd.querySelector('#wa-np-copy');

  function selectedNotes() {
    return checks.filter(c => c.checked).map(c => notes[Number(c.dataset.waIdx)]).filter(Boolean);
  }

  function syncState() {
    const sel = selectedNotes();
    const n = sel.length, tot = notes.length;
    if (n === 0) countEl.textContent = 'Sem notas (só dados do card)';
    else if (n === tot) countEl.textContent = tot === 1 ? '1 nota selecionada' : `Todas as notas (${tot})`;
    else countEl.textContent = `${n} de ${tot} nota${tot > 1 ? 's' : ''} selecionada${n > 1 ? 's' : ''}`;

    const isLastOnly = tot > 1 && n === 1 && checks[tot - 1].checked;
    presetBtns.forEach(pb => {
      const k = pb.dataset.waPreset;
      pb.classList.toggle('on', (k === 'all' && n === tot) || (k === 'last' && isLastOnly) || (k === 'none' && n === 0));
    });

    previewEl.textContent = formatTicketWA(item, isRal, { notes: sel });
  }

  async function doCopy() {
    const sel = selectedNotes();
    const text = formatTicketWA(item, isRal, { notes: sel });
    const ok = await _waWrite(text);
    _waCloseNotesPicker();
    _waFlash(btn, ok);
    if (typeof showActionToast === 'function') {
      const sufixo = sel.length === 0 ? 'sem notas' : sel.length === 1 ? 'com 1 nota' : `com ${sel.length} notas`;
      showActionToast(ok ? `Copiado ${sufixo} — cole no WhatsApp` : 'Não foi possível copiar', ok ? 'success' : 'error');
    }
  }

  box.addEventListener('click', e => e.stopPropagation());
  bd.addEventListener('click', _waCloseNotesPicker);
  bd.querySelector('#wa-np-close').addEventListener('click', _waCloseNotesPicker);
  bd.querySelector('#wa-np-cancel').addEventListener('click', _waCloseNotesPicker);
  copyBtn.addEventListener('click', doCopy);

  presetBtns.forEach(pb => {
    pb.addEventListener('click', () => {
      const k = pb.dataset.waPreset;
      checks.forEach((c, idx) => {
        if (k === 'all') c.checked = true;
        else if (k === 'none') c.checked = false;
        else if (k === 'last') c.checked = idx === notes.length - 1;
      });
      syncState();
    });
  });

  checks.forEach(c => c.addEventListener('change', syncState));

  const onKey = e => {
    if (e.key === 'Escape') {
      e.stopImmediatePropagation();
      e.preventDefault();
      _waCloseNotesPicker();
    } else if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
      e.stopImmediatePropagation();
      e.preventDefault();
      doCopy();
    }
  };
  window.addEventListener('keydown', onKey, true);
  bd._cleanup = () => window.removeEventListener('keydown', onKey, true);

  syncState();
  copyBtn.focus();
}

async function copyTicketWA(btn) {
  const row = btn.closest('tr.ticket-row');
  if (!row) return;
  const { tk, isRal, list } = _waCurrentList();
  const id = row.dataset.identity;
  const item = list.find(i => makeIdentity(tk, i) === id)
            || (modalData[tk]['ALL'] || []).find(i => makeIdentity(tk, i) === id);
  if (!item) return;

  /* v333: RAL Qualidade e HFC também abrem a escolha das notas (seguem com Abertura e SLA na mensagem) */
  const st = appState.ticketStates[id] || {};
  const notes = typeof getTicketNotes === 'function'
    ? getTicketNotes(id)
    : (st.obs ? [{ i: 'legacy', t: st.obs, by: st.noteBy || '', at: st.noteAt || st.ts || 0 }] : []);

  if (!notes.length) {
    const ok = await _waWrite(formatTicketWA(item, isRal, { notes: [] }));
    _waFlash(btn, ok);
    if (typeof showActionToast === 'function')
      showActionToast(ok ? 'Copiado — cole no WhatsApp' : 'Não foi possível copiar', ok ? 'success' : 'error');
    return;
  }

  _waOpenNotesPicker(btn, item, isRal, notes);
}

async function copyAllWA(btn) {
  const { tk, isRal, list } = _waCurrentList();
  if (!list.length) return;
  /* Fonte: as linhas que estão na tela (respeita filtro, ordenação e fixados).
     Se a lista usa rolagem virtual (muitas linhas no PC), filtra os dados pelo mesmo texto. */
  const q = (document.getElementById('modal-filter-input')?.value || '').toLowerCase().trim();
  const rows = Array.from(document.querySelectorAll('#modal-tbody tr.ticket-row'));
  let ordered;
  if (rows.length >= list.length && typeof SIR_RECURSOS !== 'undefined' && SIR_RECURSOS && typeof SirLista !== 'undefined' && SirLista.itensDasLinhas) {
    /* v285 (parte 7b-4): na BACKUP o casamento linhas → tickets vem do modelo */
    ordered = SirLista.itensDasLinhas(list, tk, rows.filter(r => r.style.display !== 'none').map(r => r.dataset.identity));
  } else if (rows.length >= list.length) {
    const pool = new Map();
    list.forEach(i => { const k = makeIdentity(tk, i); if (!pool.has(k)) pool.set(k, []); pool.get(k).push(i); });
    ordered = rows.filter(r => r.style.display !== 'none').map(r => (pool.get(r.dataset.identity) || []).shift()).filter(Boolean);
  } else {
    ordered = (!q ? list : list.filter(i =>
      [i.ticket, i.cfOrigem, i.designacao, i.extra, i.abertura].join(' ').toLowerCase().includes(q)))
      .slice().sort((a, b) => parseAbertura(b.abertura) - parseAbertura(a.abertura));
  }
  const items = ordered;
  if (!items.length) return;

  const title = (document.getElementById('modal-title')?.textContent || '').trim();
  const now = new Date().toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
  const head = `🚨 *COP REDE — ${title}*\n📊 ${items.length} ${isRal ? 'RAL' : 'REC'}${items.length > 1 ? 's' : ''} · 📅 ${now}`;
  const text = head + '\n\n' + ordered.map(i => formatTicketWA(i, isRal)).join('\n\n');

  const ok = await _waWrite(text);
  _waFlash(btn, ok);
  if (typeof showActionToast === 'function')
    showActionToast(ok ? `${items.length} copiado${items.length > 1 ? 's' : ''} — cole no WhatsApp` : 'Não foi possível copiar', ok ? 'success' : 'error');
}

/* Ao abrir outra lista, fecha o seletor de notas e zera o filtro */
document.addEventListener('DOMContentLoaded', () => {
  if (typeof closeModal === 'function') {
    const _close = closeModal;
    closeModal = function () { _waCloseNotesPicker(); return _close.apply(this, arguments); };
  }
  if (typeof openModal !== 'function') return;
  const _open = openModal;
  openModal = function () {
    _waCloseNotesPicker();
    const f = document.getElementById('modal-filter-input');
    if (f) f.value = '';
    const r = _open.apply(this, arguments);
    if (typeof filterModalTable === 'function') filterModalTable();
    return r;
  };
});
