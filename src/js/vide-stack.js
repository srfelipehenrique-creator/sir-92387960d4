/* ══════════════════════════════════════════════════════════════
   Pilha VIDE (v151) — empilha as associadas DENTRO do card do principal.
   - Vale para VIDE automático (RECs ligadas à RAL no SIR) e manual.
   - As associadas somem como card próprio e viram uma lista compacta no
     principal: número + designação + SLA pequeno (verde dentro / laranja
     perto / vermelho fora), mantendo o PRAZO ORIGINAL de cada uma (RAL 6h
     ou REC 4h — o mesmo cálculo do sistema).
   - A nota, o evento e a classificação ficam uma única vez, no principal,
     valendo para todas (o card é um só). O mapa de calor recebe um pino/
     símbolo único, porque só o "Inserir evento" do principal aparece.
   - Ao desfazer o VIDE ou tirar uma associada (manual), ela volta a ser um
     card normal, com nota/evento/classificação próprios (nada foi mexido
     nela enquanto esteve empilhada).
   - Brilho: a linha do número + designação brilha na cor do SLA
     (mesmas cores da regra que já existe), de forma discreta.
   ══════════════════════════════════════════════════════════════ */
(function () {
  const esc = s => (typeof escapeHtml === 'function' ? escapeHtml(s) : String(s == null ? '' : s));
  const _isRal = () => (typeof appState !== 'undefined' && appState.currentModalType === 'ral');

  /* Situação do SLA de um ticket, pelo prazo original (RAL 6h / REC 4h ou slaH do item) */
  function _sla(abertura, isRal, slaH) {
    if (typeof calcSla !== 'function') return null;
    const r = calcSla(abertura, isRal, +slaH || 0);
    if (!r) return null;
    const rem = r.remaining;
    if (rem <= 0) {
      const o = Math.abs(rem), h = Math.floor(o / 3600000), m = Math.floor((o % 3600000) / 60000);
      return { cls: 'lost', txt: h > 0 ? `+${h}h${String(m).padStart(2, '0')}m` : `+${m}m` };
    }
    const h = Math.floor(rem / 3600000), m = Math.floor((rem % 3600000) / 60000);
    const cls = rem < 3600000 ? 'urgent' : rem < 7200000 ? 'warn' : 'ok';   /* perto de estourar = urgent/warn */
    return { cls, txt: h > 0 ? `${h}h${String(m).padStart(2, '0')}m` : `${m}m` };
  }
  /* 3 cores da regra: dentro = verde · perto = laranja · fora = vermelho */
  const _glow = cls => cls === 'lost' ? 'sla-glow-lost' : cls === 'ok' ? 'sla-glow-ok' : 'sla-glow-warn';

  /* Brilho da linha (número + designação) conforme o SLA — em todas as linhas de ticket */
  function brilhoLinhas() {
    const isRal = _isRal();
    /* v288 (7c-3): com as linhas do React, o brilho vira estado do React ('' = sem brilho) */
    const tbR = document.getElementById('modal-tbody');
    if (typeof _tbDoReact === 'function' && _tbDoReact(tbR)) {
      const m = new Map();
      tbR.querySelectorAll('tr.ticket-row').forEach(row => {
        const info = _sla(row.dataset.abertura || '', isRal, row.dataset.slaH);
        m.set(row.dataset.uid, info ? _glow(info.cls) : '');
      });
      _tbVis({ slaBrilho: m });
      return;
    }
    document.querySelectorAll('#modal-tbody tr.ticket-row').forEach(row => {
      row.classList.remove('sla-glow-ok', 'sla-glow-warn', 'sla-glow-lost');
      const info = _sla(row.dataset.abertura || '', isRal, row.dataset.slaH);
      if (info) row.classList.add(_glow(info.cls));
    });
  }

  function _linhaHTML(r, isRal) {
    const info = _sla(r.dataset.abertura || '', isRal, r.dataset.slaH);
    const desigEl = r.querySelector('td:nth-child(4)');
    const desig = desigEl ? (typeof desigDaLinha === 'function' ? desigDaLinha(r) : desigEl.textContent.trim()) : '';
    const alerta = typeof localAlerta === 'function' ? localAlerta(desig) : null;   /* v324: risco do local também no ticket empilhado */
    return `<div class="vide-linha ${info ? _glow(info.cls) : ''}" data-ab="${esc(r.dataset.abertura || '')}" data-slah="${esc(r.dataset.slaH || '')}">
        <span class="vide-num">${esc(r.dataset.ticket || '')}</span>
        <span class="vide-desig">${esc(desig) || '—'}</span>
        ${info ? `<span class="sla-badge vide-sla sla-${info.cls}">${esc(info.txt)}</span>` : ''}${alerta ? `<span class="vide-alerta"><b>⚠️ Alerta do local:</b> ${esc(alerta.t)}</span>` : ''}
      </div>`;
  }

  /* linha escondida pelo filtro de status/tags (mesma regra do events.js) */
  const _filtrada = r => r.classList.contains('tag-hidden') || r.style.display === 'none';

  /* Monta a pilha dentro do principal e esconde as associadas (e o cabeçalho do grupo) */
  function montarPilhas() {
    const tb = document.getElementById('modal-tbody');
    if (!tb) return;
    /* v287 (7c-2): com as linhas do React, as pilhas viram estado do React */
    if (typeof _tbDoReact === 'function' && _tbDoReact(tb) && typeof evInList === 'function') return montarPilhasReact(tb);
    tb.querySelectorAll('.vide-pilha').forEach(el => el.remove());
    tb.querySelectorAll('tr.ticket-row.vide-oculto').forEach(r => r.classList.remove('vide-oculto'));
    tb.querySelectorAll('tr.vide-head-oculto').forEach(r => r.classList.remove('vide-head-oculto'));
    if (typeof evInList !== 'function') return;
    const isRal = _isRal();
    /* v285 (parte 7b-3): na BACKUP quem empilha onde vem do modelo (SirLista.pilhasVide) */
    const todas = [...tb.querySelectorAll('tr.ticket-row')];
    const porId = new Map(todas.map(r => [r.dataset.identity, r]));
    let pilhas;
    if (typeof SIR_RECURSOS !== 'undefined' && SIR_RECURSOS && typeof SirLista !== 'undefined' && SirLista.pilhasVide) {
      const grupos = [...evInList()].map(([evId, g]) => ({ evId, ev: g.ev, membros: todas.filter(r => g.ids.includes(r.dataset.identity)).map(r => r.dataset.identity) }));
      pilhas = SirLista.pilhasVide(grupos, id => { const r = porId.get(id); return !!r && !_filtrada(r); })
        .map(p => ({ id: p.evId, ev: p.ev, principal: porId.get(p.principal), assoc: p.associadas.map(i => porId.get(i)) }));
    } else {
      pilhas = [];
      for (const [id, g] of evInList()) {
        if (!g.ev || g.ev.k !== 'vide' || !g.ev.pi) continue;   /* só VIDE com principal presente */
        const rows = todas.filter(r => g.ids.includes(r.dataset.identity));
        const principal = rows.find(r => r.dataset.identity === g.ev.pi);
        if (!principal || _filtrada(principal)) continue;   /* principal fora do filtro: não empilha */
        const assoc = rows.filter(r => r !== principal && !_filtrada(r));   /* só associadas visíveis no filtro */
        if (!assoc.length) continue;
        pilhas.push({ id, ev: g.ev, principal, assoc });
      }
    }
    for (const { id, ev: e, principal, assoc } of pilhas) {
      const toolbar = `<button type="button" class="ev-btn" data-evact="copy" title="Copiar os tickets deste VIDE">Copiar</button>` +
        (typeof evLoteBotoesHTML === 'function' ? evLoteBotoesHTML(assoc.length + 1) : '') +
        (e.auto
          ? `<span class="ev-auto" title="Vínculo automático: RECs associadas a esta RAL no SIR">automático</span>`
          : `<button type="button" class="ev-btn" data-evact="edit" title="Incluir ou tirar tickets">Editar</button>
             <button type="button" class="ev-btn ev-btn-del" data-evact="del" title="Desfazer a associação (os tickets voltam para a lista)">Desfazer</button>`);
      const bloco = document.createElement('div');
      bloco.className = 'vide-pilha';
      bloco.innerHTML =
        `<div class="vide-pilha-hd">
           <span class="vide-pilha-kind">VIDE</span>
           <b class="vide-pilha-tt" title="${esc(e.n)}">${esc(e.n)}</b>
           <span class="vide-pilha-ct">${assoc.length + 1} tickets</span>
           <span class="vide-pilha-sp"></span>${toolbar}
         </div>
         <div class="vide-pilha-lista">${assoc.map(r => _linhaHTML(r, isRal)).join('')}</div>
         <div class="vide-pilha-pe">Use “Nota p/ todos” e “Local p/ todos” para inserir nos ${assoc.length + 1} tickets de uma vez.</div>`;
      const host = principal.querySelector('td:nth-child(4)') || principal.querySelector('td.obs-cell');
      if (host) host.appendChild(bloco);

      assoc.forEach(r => r.classList.add('vide-oculto'));
      /* some com o cabeçalho/rodapé do subgrupo: agora é um card só */
      tb.querySelectorAll('tr.ev-head, tr.ev-foot').forEach(h => { if (h.dataset.ev === id) h.classList.add('vide-head-oculto'); });
    }
  }

  /* v287 (7c-2): mesma pilha de montarPilhas, mas entregue ao React (Tbody.jsx) como estado */
  function _pilhaHTML(e, assoc, isRal) {
    const toolbar = `<button type="button" class="ev-btn" data-evact="copy" title="Copiar os tickets deste VIDE">Copiar</button>` +
      (typeof evLoteBotoesHTML === 'function' ? evLoteBotoesHTML(assoc.length + 1) : '') +
      (e.auto
        ? `<span class="ev-auto" title="Vínculo automático: RECs associadas a esta RAL no SIR">automático</span>`
        : `<button type="button" class="ev-btn" data-evact="edit" title="Incluir ou tirar tickets">Editar</button>
             <button type="button" class="ev-btn ev-btn-del" data-evact="del" title="Desfazer a associação (os tickets voltam para a lista)">Desfazer</button>`);
    return `<div class="vide-pilha-hd">
           <span class="vide-pilha-kind">VIDE</span>
           <b class="vide-pilha-tt" title="${esc(e.n)}">${esc(e.n)}</b>
           <span class="vide-pilha-ct">${assoc.length + 1} tickets</span>
           <span class="vide-pilha-sp"></span>${toolbar}
         </div>
         <div class="vide-pilha-lista">${assoc.map(r => _linhaHTML(r, isRal)).join('')}</div>
         <div class="vide-pilha-pe">Use “Nota p/ todos” e “Local p/ todos” para inserir nos ${assoc.length + 1} tickets de uma vez.</div>`;
  }
  function montarPilhasReact(tb) {
    const isRal = _isRal();
    const todas = [...tb.querySelectorAll('tr.ticket-row')];
    const porId = new Map(todas.map(r => [r.dataset.identity, r]));
    const grupos = [...evInList()].map(([evId, g]) => ({ evId, ev: g.ev, membros: todas.filter(r => g.ids.includes(r.dataset.identity)).map(r => r.dataset.identity) }));
    const pilhas = new Map(), videOcultas = new Set(), headVide = new Set();
    for (const p of SirLista.pilhasVide(grupos, id => { const r = porId.get(id); return !!r && !_filtrada(r); })) {
      const principal = porId.get(p.principal), assoc = p.associadas.map(i => porId.get(i));
      pilhas.set(principal.dataset.uid, _pilhaHTML(p.ev, assoc, isRal));
      assoc.forEach(r => videOcultas.add(r.dataset.uid));
      headVide.add(p.evId);
    }
    _tbVis({ pilhas, videOcultas, headVide, pilhaRev: ((_tbR.vis.pilhaRev || 0) + 1) });
  }

  /* Atualização leve do SLA (a cada 30 s): só recalcula badges e brilho, sem remontar */
  function refreshSla() {
    const isRal = _isRal();
    document.querySelectorAll('#modal-tbody .vide-linha').forEach(l => {
      const info = _sla(l.dataset.ab || '', isRal, l.dataset.slah);
      l.classList.remove('sla-glow-ok', 'sla-glow-warn', 'sla-glow-lost');
      const b = l.querySelector('.vide-sla');
      if (info) {
        l.classList.add(_glow(info.cls));
        if (b) { b.className = `sla-badge vide-sla sla-${info.cls}`; b.textContent = info.txt; }
      }
    });
    brilhoLinhas();
  }

  function atualizar() { try { montarPilhas(); } catch (e) { window._sirIgnora?.(e, 'vide-stack:120'); } try { brilhoLinhas(); } catch (e) { window._sirIgnora?.(e, 'vide-stack:120'); } }

  /* Ganchos — sem substituir o que já existe */
  if (typeof layoutEventGroups === 'function') {
    const _orig = layoutEventGroups;
    layoutEventGroups = function () { const r = _orig.apply(this, arguments); atualizar(); return r; };
  }
  if (typeof updateSlaCells === 'function') {
    const _u = updateSlaCells;
    updateSlaCells = function () { const r = _u.apply(this, arguments); try { refreshSla(); } catch (e) { window._sirIgnora?.(e, 'vide-stack:129'); } return r; };
  }
  /* mudar o filtro de status remonta a pilha (o filtro sozinho não passa por layoutEventGroups) */
  if (typeof applyTagFilter === 'function') {
    const _f = applyTagFilter;
    applyTagFilter = function () { const r = _f.apply(this, arguments); try { atualizar(); } catch (e) { window._sirIgnora?.(e, 'vide-stack:134'); } return r; };
  }
  /* 1ª montagem depois que a lista abre */
  document.addEventListener('DOMContentLoaded', () => setTimeout(atualizar, 300));
  window.SirVide = { atualizar, montarPilhas, brilhoLinhas, refreshSla };
})();
