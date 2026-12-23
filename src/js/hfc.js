/* ══════════════════════════════════════════════════════════════
   v102 — HFC: acompanhamento por CF (sem base de dados)
   - Botão "HFC" em cada card de CF, ao lado de RAL / REC / QUAL.
   - Tudo é inserido à mão (botão "Inserir" na aba HFC da tela do CF).
     O número do ticket é o OUTAGE.
   - SLA: 6h para todos (v336; antes Interrupção era 4h).
   - Mesma tela de RAL/REC: notas, classificação, status, inserir evento,
     copiar, associar, filtro e CSV. Lista em modalData.ral['H:<área>'].
   - Se o OUTAGE já existe, só as informações são atualizadas (notas,
     classificação e registros ficam). "Encerrar" tira o OUTAGE da tela.
   - Guardado neste aparelho (sir_hfc_v1) e, desde a v178, no servidor:
     todos veem os OUTAGEs inseridos por qualquer pessoa (hfcSincronizar).
   ══════════════════════════════════════════════════════════════ */

const HKEY = 'H:';
const LS_HFC = 'sir_hfc_v1';   /* { items: [{ ticket, cfOrigem, designacao, abertura, extra, by, at }] } */
const HFC_TIPOS = { 'PERFORMANCE': 6, 'INTERRUPÇÃO': 6 };

function isHfcKey(k) { return typeof k === 'string' && k.startsWith(HKEY); }
function hfcSlaHoras() { return 6; }

function _hfcRead() {
  try { const v = JSON.parse(localStorage.getItem(LS_HFC) || 'null'); if (v && Array.isArray(v.items)) return v; } catch (e) { window._sirIgnora?.(e, 'hfc:22'); }
  return { items: [] };
}
function _hfcWrite(v) { try { localStorage.setItem(LS_HFC, JSON.stringify(v)); } catch (e) { window._sirIgnora?.(e, 'hfc:25'); } }
function _hfcNorm(t) { return String(t || '').trim().toUpperCase().replace(/\s+/g, ''); }
function _hfcItem(r) {
  return { ticket: r.ticket, cfOrigem: r.cfOrigem, designacao: r.designacao || '', abertura: r.abertura || '',
    extra: r.extra || 'PERFORMANCE', slaH: hfcSlaHoras(r.extra), hfc: true, manualBy: r.by || '', manualAt: r.at, hfcSrv: r.srv };
}

/* ── Listas para a tela de tickets (chamada a cada atualização do painel) ── */
function buildHfcModalData(areas) {
  const all = _hfcRead().items.map(_hfcItem);
  const by = cfs => all.filter(i => cfs.includes(i.cfOrigem));
  for (const [rn, cfs] of Object.entries(REGIONS)) {
    const keys = Object.keys(cfs);
    keys.forEach(cf => { modalData.ral[HKEY + cf] = by([cf]); });
    modalData.ral[HKEY + rn] = by(keys);
  }
  modalData.ral[HKEY + 'ALL'] = all;
  modalData.ral[HKEY + 'MY_AREAS_V2'] = by(Array.isArray(areas) ? areas : []);
}
function hfcCount(key) { return ((modalData.ral && modalData.ral[HKEY + key]) || []).length; }

/* Redesenha painel e lista aberta depois de inserir/encerrar */
function _hfcAtualizarTela() {
  const areas = typeof getUserSavedAreas === 'function' ? getUserSavedAreas() : [];
  buildHfcModalData(areas);
  document.querySelectorAll('[data-hfc-cf]').forEach(b => {
    const n = hfcCount(b.dataset.hfcCf), v = b.querySelector(".animate-num");
    if (v) { v.textContent = n; v.dataset.val = n; }
    b.classList.toggle('v2-zero', !n);
  });
  const ov = document.getElementById('modal-overlay');
  if (ov && ov.classList.contains('active') && isHfcKey(appState.currentModalKey))
    openModal(appState.currentModalKey, true, document.getElementById('modal-title')?.textContent || 'HFC');
}

/* ── Inserir / atualizar ── */
function salvarHfc(d) {
  const ticket = _hfcNorm(d.outage);
  if (!ticket) return { erro: 'Informe o número do OUTAGE.' };
  if (typeof REGIONS === 'undefined' || !Object.values(REGIONS).some(c => c[d.cf])) return { erro: 'Escolha o CF.' };
  const st = _hfcRead();
  const ant = st.items.find(r => _hfcNorm(r.ticket) === ticket);
  const novo = {
    ticket, cfOrigem: d.cf,
    designacao: d.designacao.trim() || (ant ? ant.designacao : ''),
    abertura: d.abertura.trim() || (ant ? ant.abertura : ''),
    extra: HFC_TIPOS[d.tipo] ? d.tipo : (ant ? ant.extra : 'PERFORMANCE'),
    by: ant ? ant.by : (localStorage.getItem('sir_user_name') || ''), at: ant ? ant.at : Date.now(), et: ant ? Date.now() : undefined,
    srv: false   /* v178: ainda não enviado ao servidor */
  };
  /* Notas, classificação e registros continuam no OUTAGE */
  if (ant && typeof setIdentityAlias === 'function')
    setIdentityAlias(makeIdentityRaw('ral', _hfcItem(novo)), makeIdentity('ral', _hfcItem(ant)));
  st.items = st.items.filter(r => r !== ant);
  st.items.push(novo);
  if (st.del) st.del = st.del.filter(x => x !== ticket);   /* v178: reinserido depois de encerrar */
  _hfcWrite(st);
  hfcSincronizar();   /* v178: envia para a equipe */
  return { ok: true, existia: !!ant, ticket };
}
/* v152 — histórico de HFC encerrados (para o relatório gerencial): guarda hora do
   fechamento e se foi dentro do prazo. Guardado 2 anos neste aparelho. */
const LS_HFC_FECHADOS = 'sir_hfc_fechados_v1';
function hfcFechados() { try { return JSON.parse(localStorage.getItem(LS_HFC_FECHADOS) || '[]'); } catch (e) { return []; } }
function _hfcRegistrarFechado(r) {
  try {
    const ab = typeof parseAbertura === 'function' ? parseAbertura(r.abertura) : 0;
    const fim = Date.now();
    const slaH = hfcSlaHoras(r.extra);
    const noPrazo = ab ? (fim - ab) <= slaH * 3600000 : null;
    const lista = hfcFechados();
    lista.push({ ticket: r.ticket, cf: r.cfOrigem || r.cf || '', extra: r.extra || 'PERFORMANCE', ab, fim, slaH, noPrazo });
    const corte = Date.now() - 730 * 86400000;   /* 2 anos */
    localStorage.setItem(LS_HFC_FECHADOS, JSON.stringify(lista.filter(x => (x.fim || 0) > corte).slice(-5000)));
  } catch (e) { window._sirIgnora?.(e, 'hfc:96'); }
}
function encerrarHfc(ticket) {
  const st = _hfcRead(), k = _hfcNorm(ticket);
  const n = st.items.length;
  const alvo = st.items.find(r => _hfcNorm(r.ticket) === k);   /* v152: registra antes de remover */
  st.items = st.items.filter(r => _hfcNorm(r.ticket) !== k);
  if (st.items.length === n) return;
  if (alvo) _hfcRegistrarFechado(alvo);
  st.del = Array.from(new Set([...(st.del || []), k]));   /* v178: encerra para todos */
  _hfcWrite(st);
  hfcSincronizar();
  if (typeof showActionToast === 'function') showActionToast(`OUTAGE ${ticket} encerrado e retirado da tela`, 'success');
  _hfcAtualizarTela();
}

/* ── Janela ── */
function abrirInserirHfc() {
  const ov = _hfcJanela();
  let base = String(appState.currentModalKey || '');
  if (isHfcKey(base)) base = base.slice(HKEY.length);
  const cfSel = ov.querySelector('#hfc-cf');
  if ([...cfSel.options].some(o => o.value === base)) cfSel.value = base;
  ov.querySelector('#hfc-out').value = '';
  ov.querySelector('#hfc-desig').value = '';
  ov.querySelector('#hfc-ab').value = '';
  ov.querySelector('#hfc-ab').placeholder = typeof _mtAgoraTxt === 'function' ? _mtAgoraTxt() : '';
  ov.querySelector('input[name="hfc-tipo"][value="PERFORMANCE"]').checked = true;
  _hfcConferir();
  ov.classList.add('active');
  setTimeout(() => ov.querySelector('#hfc-out').focus(), 60);
}
function fecharInserirHfc() { document.getElementById('hfc-modal')?.classList.remove('active'); }

function _hfcConferir() {
  const ov = document.getElementById('hfc-modal');
  if (!ov) return;
  const t = _hfcNorm(ov.querySelector('#hfc-out').value);
  const ex = t && _hfcRead().items.find(r => _hfcNorm(r.ticket) === t);
  ov.querySelector('.mt-aviso').textContent = ex
    ? `OUTAGE ${t} já está na tela (CF ${ex.cfOrigem}, ${ex.extra}). Ao salvar, as informações são atualizadas; notas, classificação e registros ficam. Campo em branco mantém o valor atual.` : '';
  ov.querySelector('.mt-salvar').textContent = ex ? 'Atualizar OUTAGE' : 'Inserir OUTAGE';
  const tipo = ov.querySelector('input[name="hfc-tipo"]:checked');
  ov.querySelector('.hfc-sla').textContent = `SLA: ${tipo ? HFC_TIPOS[tipo.value] : 6}h`;
}

function _hfcSalvarForm() {
  const ov = document.getElementById('hfc-modal');
  const outage = ov.querySelector('#hfc-out').value;
  const r = salvarHfc({
    outage, cf: ov.querySelector('#hfc-cf').value,
    designacao: ov.querySelector('#hfc-desig').value,
    abertura: ov.querySelector('#hfc-ab').value || (_hfcRead().items.some(x => _hfcNorm(x.ticket) === _hfcNorm(outage)) ? '' : (typeof _mtAgoraTxt === 'function' ? _mtAgoraTxt() : '')),
    tipo: (ov.querySelector('input[name="hfc-tipo"]:checked') || {}).value
  });
  if (r.erro) { ov.querySelector('.mt-aviso').textContent = r.erro; ov.querySelector('#hfc-out').focus(); return; }
  fecharInserirHfc();
  if (typeof showActionToast === 'function')
    showActionToast(r.existia ? `OUTAGE ${r.ticket} atualizado — notas, classificação e registros mantidos` : `OUTAGE ${r.ticket} inserido`, 'success');
  _hfcAtualizarTela();
}

function _hfcJanela() {
  let ov = document.getElementById('hfc-modal');
  if (ov) return ov;
  const cfs = [];
  for (const [rn, grupo] of Object.entries(REGIONS)) for (const cf of Object.keys(grupo)) cfs.push(`<option value="${escapeHtml(cf)}">${escapeHtml(cf)} · ${escapeHtml(rn)}</option>`);
  ov = document.createElement('div');
  ov.className = 'modal-overlay mpe-overlay'; ov.id = 'hfc-modal';
  ov.innerHTML = `<div class="modal-content mpe-box mt-box" role="dialog" aria-modal="true" aria-labelledby="hfc-tit" onclick="event.stopPropagation()">
    <div class="modal-header">
      <div><div class="modal-title" id="hfc-tit">Inserir HFC</div>
      <div class="mpe-sub">Se o OUTAGE já existir, só as informações dele são atualizadas.</div></div>
      <button class="modal-close-btn" onclick="fecharInserirHfc()" aria-label="Fechar">&times;</button>
    </div>
    <form class="mpe-body mt-form" onsubmit="event.preventDefault(); _hfcSalvarForm();">
      <div class="mt-seg" role="radiogroup" aria-label="Tipo de HFC">
        <label><input type="radio" name="hfc-tipo" value="PERFORMANCE" onchange="_hfcConferir()"> Performance · 6h</label>
        <label><input type="radio" name="hfc-tipo" value="INTERRUPÇÃO" onchange="_hfcConferir()"> Interrupção · 6h</label>
      </div>
      <div class="mt-grid">
        <label class="mt-campo"><span>OUTAGE *</span><input id="hfc-out" class="mpe-input" required placeholder="Número do OUTAGE" autocomplete="off" oninput="_hfcConferir()"></label>
        <label class="mt-campo"><span>CF *</span><select id="hfc-cf" class="mpe-input">${cfs.join('')}</select></label>
        <label class="mt-campo"><span>Designação / local</span><input id="hfc-desig" class="mpe-input" autocomplete="off"></label>
        <label class="mt-campo"><span>Abertura</span><input id="hfc-ab" class="mpe-input" autocomplete="off"></label>
      </div>
      <div class="hfc-sla mpe-sub"></div>
      <div class="mt-aviso" aria-live="polite"></div>
      <div class="mpe-acoes">
        <span class="mpe-esp"></span>
        <button type="button" class="mpe-btn" onclick="fecharInserirHfc()">Cancelar</button>
        <button type="submit" class="mpe-btn mpe-btn-pri mt-salvar">Inserir OUTAGE</button>
      </div>
    </form>
  </div>`;
  ov.addEventListener('click', fecharInserirHfc);
  ov.addEventListener('keydown', e => { if (e.key === 'Escape') fecharInserirHfc(); });
  document.body.appendChild(ov);
  return ov;
}

/* Número do OUTAGE na linha/cartão (sem link para o SIR) + botão Encerrar */
/* v180: selo de compartilhamento — ☁ todos veem · ⏳ ainda só neste aparelho · ⚠ o servidor recusou */
function _hfcSeloSrv(item) {
  if (!_hfcSrv()) return '';
  const s = item.hfcSrv;
  if (s === true) return `<span class="hfc-srv hfc-srv-ok" title="Compartilhado: toda a equipe vê este OUTAGE${hfcSincronizar._ok ? ' · conferido às ' + new Date(hfcSincronizar._ok).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) : ''}">☁ equipe</span>`;
  if (s === 'erro') return `<span class="hfc-srv hfc-srv-erro" title="O servidor recusou este OUTAGE (CF ou número inválido). Corrija em Inserir.">⚠ não compartilhado</span>`;
  return `<span class="hfc-srv hfc-srv-pend" title="Ainda só neste aparelho — será enviado à equipe assim que houver conexão">⏳ enviando</span>`;
}
function hfcTicketHTML(item) {
  if (item.portal) return portalTicketHTML(item);   /* v336: veio do CSV do portal */
  return `<span class="hfc-out" title="OUTAGE">${escapeHtml(item.ticket)}</span>${_hfcSeloSrv(item)}`
    + `<button type="button" class="manual-badge hfc-encerrar" data-hfc-fim="${escapeHtml(item.ticket)}" title="Encerrar este OUTAGE (sai da tela; as notas ficam guardadas)">Encerrar</button>`;
}

/* ── Célula HFC no card do CF ── */
if (window.SirUI) {
  SirUI.celulaHfc = function ({ cf, valor, chave, titulo }) {
    const c = escapeHtml(cf);
    return `<button class="v2-cell v2-hfc${valor ? '' : ' v2-zero'}" data-hfc-cf="${c}" onclick="${SirUI.abrirLista(chave, true, titulo)}"
              title="HFC ${c}" aria-label="HFC ${c}: ${SirUI.plural(valor, 'OUTAGE', 'OUTAGEs')}">
      <span class="v2-cell-lbl">HFC</span>
      <span class="v2-cell-val animate-num" data-val="${valor}">${valor}</span>
    </button>`;
  };
  const _card = SirUI.cardCF;
  SirUI.cardCF = function (p) {
    const html = _card.apply(this, arguments);
    const cel = SirUI.celulaHfc({ cf: p.cf, valor: hfcCount(p.cf), chave: HKEY + p.cf, titulo: listTitle('hfc', p.cf) });
    /* entra logo depois da célula QUAL */
    return html.replace(/(<button class="v2-cell v2-qual[\s\S]*?<\/button>)/, `$1\n      ${cel}`);
  };
}

/* ── v103: HFC também nos cards de total (Minhas áreas, Total RRE, regiões) ── */
if (window.SirUI && SirUI.cardTotal) {
  const _tot = SirUI.cardTotal;
  SirUI.cardTotal = function (p) {
    const html = _tot.apply(this, arguments);
    const chave = p.chave || '', n = hfcCount(chave), r = escapeHtml(p.rotulo || '');
    const btn = `<button class="v2-kpi-btn v2-kpi-hfc${n ? '' : ' v2-zero'}" data-hfc-cf="${escapeHtml(chave)}" onclick="${SirUI.abrirLista(HKEY + chave, true, listTitle('hfc', chave))}" title="HFC" aria-label="HFC ${r}: ${n}">
        <span class="v2-kpi-type">HFC</span><span class="animate-num" data-val="${n}">${n}</span>
      </button>`;
    return html.replace(/(<button class="v2-kpi-btn v2-kpi-qual"[\s\S]*?<\/button>)/, `$1
      ${btn}`);
  };
}

document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('[data-hfc-fim]');
  if (!b) return;
  e.stopPropagation();
  if (confirm(`Encerrar o OUTAGE ${b.dataset.hfcFim}? Ele sai da tela; as notas ficam guardadas.`)) encerrarHfc(b.dataset.hfcFim);
}, true);

/* ══ v178 — HFC compartilhado com a equipe ═══════════════════════
   O servidor (rota /hfc) guarda os OUTAGEs inseridos por qualquer pessoa.
   - Ao inserir/atualizar/encerrar: grava aqui e envia ao servidor.
   - Sem internet: fica pendente (srv:false / st.del) e é enviado depois.
   - A cada minuto (aba visível) baixa a lista do servidor, que manda.
   - Mudança feita por outra pessoa mantém notas e classificação (apelido de identidade).
   - OUTAGEs já existentes neste aparelho sobem sozinhos na 1ª sincronização. */
const HFC_SYNC_MS = 60000;
function _hfcSrv() {
  return typeof _pushUrl === 'function' && _pushUrl() && typeof _pushKey === 'function' && _pushKey() && location.protocol === 'https:';
}
async function _hfcPost(payload) {
  const r = await fetch(_pushUrl() + '/hfc', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ key: _pushKey(), by: localStorage.getItem('sir_user_name') || '', ...payload })
  });
  let j = {}; try { j = await r.json(); } catch (e) { window._sirIgnora?.(e, 'hfc:post'); }
  if (!r.ok) throw new Error(j.error || ('HTTP ' + r.status));
  return j;
}
const _hfcAssinatura = it => [it.ticket, it.cfOrigem, it.designacao, it.abertura, it.extra].join('|');
let _hfcSyncP = null;
function hfcSincronizar() {
  if (!_hfcSrv()) return Promise.resolve();
  if (_hfcSyncP) { _hfcSyncP.denovo = true; return _hfcSyncP; }
  const p = (async () => {
    /* 1) encerramentos pendentes primeiro, depois inserções/alterações pendentes.
          Cada resultado é aplicado relendo o armazenamento (nada inserido no meio se perde). */
    const ini = _hfcRead();
    for (const t of (ini.del || [])) {
      try {
        await _hfcPost({ op: 'del', ticket: t });
        const cur = _hfcRead(); cur.del = (cur.del || []).filter(x => x !== t); _hfcWrite(cur);
      } catch (e) { if (e.message === 'chave') throw e; window._sirIgnora?.(e, 'hfc:encerrar'); }
    }
    /* v179: todo OUTAGE aberto neste aparelho sobe, qualquer que seja a idade (antes: só 7 dias) */
    for (const r of ini.items.filter(x => x.srv !== true && x.srv !== 'erro')) {
      const assin = _hfcAssinatura(r);
      let marca = true;
      try { await _hfcPost({ op: 'set', item: r }); }
      catch (e) {
        if (e.message === 'chave') throw e;
        if (/^(outage|cf)$/.test(e.message)) {   /* o servidor recusou: não insiste a cada minuto */
          marca = 'erro';
          if (typeof showActionToast === 'function') showActionToast(`OUTAGE ${r.ticket} não foi compartilhado (${e.message === 'cf' ? 'CF inválido' : 'número inválido'})`, 'error');
        } else { window._sirIgnora?.(e, 'hfc:enviar'); continue; }
      }
      const cur = _hfcRead(), it = cur.items.find(x => _hfcNorm(x.ticket) === _hfcNorm(r.ticket));
      if (it && _hfcAssinatura(it) === assin) { it.srv = marca; _hfcWrite(cur); }   /* editado no meio: fica pendente */
    }
    /* 2) a lista do servidor passa a valer */
    const j = await _hfcPost({ op: 'list' });
    const atual = _hfcRead(), del = new Set(atual.del || []);
    const doSrv = (j.itens || []).filter(x => x && x.ticket && !del.has(_hfcNorm(x.ticket))).map(x => ({ ...x, srv: true }));
    /* v182: um OUTAGE só sai deste aparelho se o servidor disser que foi ENCERRADO (e por quem).
       Se ele simplesmente não estiver no servidor, volta a ser enviado — nada some sem motivo. */
    const fimPor = new Map((j.encerrados || []).map(x => [_hfcNorm(x.ticket), x]));
    const pend = [];
    let sumiram = 0, zerados = 0;
    for (const r of atual.items) {
      const k = _hfcNorm(r.ticket);
      if (doSrv.some(x => _hfcNorm(x.ticket) === k)) continue;
      const fim = fimPor.get(k);
      if (fim && (fim.fim || 0) >= Math.max(r.et || 0, r.at || 0)) {
        if (fim.zerado) zerados++;   /* v341: um aviso só, no fim */
        else if (r.srv === true && typeof showActionToast === 'function')
          showActionToast(`OUTAGE ${r.ticket} foi encerrado${fim.by ? ' por ' + fim.by : ''}`, 'success');
        continue;
      }
      if (r.srv === true) sumiram++;
      pend.push(r.srv === true ? { ...r, srv: false } : r);
    }
    if (zerados && typeof showActionToast === 'function') showActionToast(`HFC zerado: ${zerados} incidente(s) saíram da tela`, 'success');
    if (sumiram) setTimeout(hfcSincronizar, 2000);   /* reenvia já o que faltava no servidor */
    /* mantém notas/classificação quando outra pessoa muda CF, designação ou tipo */
    for (const n of doSrv) {
      const ant = atual.items.find(r => _hfcNorm(r.ticket) === _hfcNorm(n.ticket));
      if (ant && _hfcAssinatura(ant) !== _hfcAssinatura(n) && typeof setIdentityAlias === 'function')
        setIdentityAlias(makeIdentityRaw('ral', _hfcItem(n)), makeIdentity('ral', _hfcItem(ant)));
    }
    const assinSrv = it => _hfcAssinatura(it) + '|' + String(it.srv);
    const antes = atual.items.map(assinSrv).sort().join('\n');
    atual.items = doSrv.concat(pend);
    _hfcWrite(atual);
    hfcSincronizar._ok = Date.now(); hfcSincronizar._avisou = false;
    if (atual.items.map(assinSrv).sort().join('\n') !== antes) _hfcAtualizarTela();
  })().catch(e => {
    console.warn('hfc', e);
    if (typeof sirErro === 'function') sirErro(e, 'hfc: compartilhar com a equipe');
    if (!hfcSincronizar._avisou && typeof showActionToast === 'function') {
      hfcSincronizar._avisou = true;
      showActionToast('HFC: não foi possível compartilhar com a equipe agora (' + (e.message === 'chave' ? 'sessão expirada — entre de novo' : e.message) + ')', 'error');
    }
  }).finally(() => {
    const again = p.denovo; _hfcSyncP = null;
    if (again) hfcSincronizar();
  });
  _hfcSyncP = p;
  return p;
}
setTimeout(hfcSincronizar, 1500);
setInterval(() => { if (!document.hidden) hfcSincronizar(); }, HFC_SYNC_MS);
document.addEventListener('visibilitychange', () => { if (!document.hidden) hfcSincronizar(); });

/* v180: ao abrir uma lista HFC, confere na hora com o servidor */
document.addEventListener('click', e => {
  if (e.target.closest && e.target.closest('[data-hfc-cf], .v2-hfc, .v2-kpi-hfc')) setTimeout(hfcSincronizar, 50);
}, true);
