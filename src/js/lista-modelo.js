/* ══ SIR · Modelo da lista de tickets (v283 — parte 7b da migração React) ══
   Regras da lista em forma de DADOS, sem tocar no DOM. É a base para o React desenhar as linhas (parte 7c).
   ORDEM e SEPARADORES (antes calculados dentro de applyPinnedSort, em modal.js) e, desde a v284, os FILTROS
   (busca por texto e "Filtrar status ▾"):
     1. novos (NOVO), por abertura, mais recente primeiro
     2. separador "Anteriores — ordenados por abertura" (se houver novos e anteriores/aguardando)
     3. anteriores, pela ordenação escolhida (abertura ou tipo de RAL)
     4. separador "Aguardando — fora da ordenação" + quem tem status (Sem acesso, Área de risco, Lib. NOC)
     5. separador "Normalizados" + os classificados como pendente de encerramento
   Entrada: linhas = [{ id, abertura, extra, nova, cor, status }]; sort = { col, dir } (modalSortState).
   Saída: [{ tipo: 'linha', id } | { tipo: 'sep', classe, texto }]. */
const SirLista = (() => {
  const SEP_ANTERIORES = 'Anteriores — ordenados por abertura';

  function _cmpSort(sort) {
    return (a, b) => {
      const col = sort && sort.col, asc = sort && sort.dir === 'asc';
      if (col === 'abertura') {
        const va = parseAbertura(a.abertura || ''), vb = parseAbertura(b.abertura || '');
        return asc ? va - vb : vb - va;
      }
      if (col === 'extra') {
        const va = ralTypeRank(a.extra || ''), vb = ralTypeRank(b.extra || '');
        if (va !== vb) return asc ? va - vb : vb - va;
        return parseAbertura(b.abertura || '') - parseAbertura(a.abertura || '');
      }
      return 0;
    };
  }

  function ordem(linhas, sort) {
    const isNorm  = l => l.cor === 'pend-encerramento';
    const aguarda = l => !!l.status && l.status !== 'none';
    const porAbertura = (a, b) => parseAbertura(b.abertura || '') - parseAbertura(a.abertura || '');
    const novas     = linhas.filter(l => !isNorm(l) && l.nova).sort(porAbertura);
    const anteriores = linhas.filter(l => !isNorm(l) && !l.nova && !aguarda(l)).sort(porAbertura);
    const aguardando = linhas.filter(l => !isNorm(l) && !l.nova && aguarda(l));
    const norm      = linhas.filter(isNorm).sort(porAbertura);
    anteriores.sort(_cmpSort(sort));
    norm.sort(_cmpSort(sort));
    const out = [];
    const L = l => out.push({ tipo: 'linha', id: l.id });
    novas.forEach(L);
    if (novas.length && (anteriores.length + aguardando.length)) out.push({ tipo: 'sep', classe: '', texto: SEP_ANTERIORES });
    anteriores.forEach(L);
    if (aguardando.length) {
      out.push({ tipo: 'sep', classe: 'pinned-separator-row', texto: 'Aguardando — fora da ordenação' });
      aguardando.forEach(L);
    }
    if (norm.length) {
      out.push({ tipo: 'sep', classe: 'norm-separator-row', texto: 'Normalizados' });
      norm.forEach(L);
    }
    return out;
  }

  /* Lê uma linha da tabela atual (<tr class="ticket-row">) para o formato do modelo */
  function daLinha(tr) {
    return {
      id: tr.dataset.identity, abertura: tr.dataset.abertura || '', extra: tr.dataset.extra || '',
      nova: tr.classList.contains('is-new'), cor: tr.dataset.eventColor || 'none', status: tr.dataset.obsStatus || 'none',
    };
  }

  /* Monta as linhas direto dos DADOS (sem ler a tela): tickets de modalData, NOVO de allNewIdentities,
     cor/status do estado da equipe (appState.ticketStates). É o que o React vai usar para desenhar (parte 7c). */
  function linhasDe(tk, chave) {
    const itens = (modalData[tk] && modalData[tk][chave]) || [];
    const novos = (appState.allNewIdentities && appState.allNewIdentities[tk]) || new Set();
    /* mesma ordem de entrada da tela (partitionAndSort em modal.js): novos na ordem dos dados, depois os demais
       por abertura — decide o desempate de tickets abertos no mesmo minuto */
    const { newItems, oldItems } = partitionAndSort(itens, tk);
    return newItems.concat(oldItems).map(item => {
      const id = makeIdentity(tk, item);
      const st = appState.ticketStates[id] || {};
      return {
        id, item, abertura: item.abertura || '', extra: item.extra || '', nova: novos.has(id),
        cor: st.eventColor || 'none', status: st.obsStatus || 'none',
      };
    });
  }

  /* ── v284 (parte 7b-2): filtros como regras de dados ── */

  /* Busca por texto (caixa "Filtrar tickets…"): o texto da linha contém o que foi digitado, sem diferenciar
     maiúsculas. textoLinha já vem em minúsculas. Sem busca, tudo passa. */
  function passaTexto(textoLinha, busca) {
    const q = String(busca || '').toLowerCase().trim();
    return !q || String(textoLinha || '').includes(q);
  }
  /* "N de M" ao lado da busca (vazio sem busca) */
  function contagemTexto(visiveis, total, busca) {
    return String(busca || '').trim() ? `${visiveis} de ${total}` : '';
  }

  /* Filtro "Filtrar status ▾": classificações marcadas ('none' = sem classificação) e eventos ('ev:<id>').
     Nada marcado = tudo passa. Uma classificação que não existe mais conta como 'none'. */
  function chaveEtiqueta(cor) {
    return cor && typeof getTicketTag === 'function' && getTicketTag(cor) ? cor : 'none';
  }
  function passaEtiqueta(cor, marcados, eventoId) {
    if (!marcados || !marcados.size) return true;
    return marcados.has(chaveEtiqueta(cor)) || (!!eventoId && marcados.has('ev:' + eventoId));
  }
  /* Mostrar "Nenhum ticket com as classificações selecionadas." — só com classificação marcada (sem evento),
     havendo linhas e nenhuma passando */
  function vazioPorEtiqueta(marcados, totalLinhas, visiveis) {
    const temEvento = [...(marcados || [])].some(k => String(k).startsWith('ev:'));
    return !!(marcados && marcados.size) && !temEvento && totalLinhas > 0 && visiveis === 0;
  }

  /* ── v285 (parte 7b-3): grupos de EVENTO / VIDE como dados (antes só dentro de layoutEventGroups, events.js) ──
     linhas: tickets na ordem atual [{ id, cor }]; evDe(id) → evento do ticket ({ id, k, n, pi, auto }) ou null.
     Saída: { grupos: [{ evId, ev, membros: [ids], principal, noFim }], resto: [ids fora de eventos] }
       - grupos na ordem em que o 1º ticket de cada um aparece
       - membros: normalizados por último; o principal (e.pi) primeiro
       - noFim: grupo com todos os tickets normalizados vai para o fim da lista
       - principal: só em VIDE (o selo ★ PRINCIPAL) */
  function agrupar(linhas, evDe) {
    const mapa = new Map();
    for (const l of linhas) {
      const e = evDe(l.id); if (!e) continue;
      if (!mapa.has(e.id)) mapa.set(e.id, { ev: e, ids: [] });
      mapa.get(e.id).ids.push(l.id);
    }
    const porId = new Map(linhas.map(l => [l.id, l]));
    const eN = id => ((porId.get(id) || {}).cor === 'pend-encerramento' ? 1 : 0);
    const grupos = [], membros = new Set();
    for (const [evId, g] of mapa) {
      const e = g.ev;
      const lista = linhas.filter(l => g.ids.includes(l.id)).map(l => l.id);
      lista.sort((a, b) => eN(a) - eN(b) || (b === e.pi) - (a === e.pi));
      lista.forEach(id => membros.add(id));
      grupos.push({ evId, ev: e, membros: lista, principal: e.k === 'vide' ? e.pi : null, noFim: lista.length > 0 && lista.every(id => eN(id)) });
    }
    return { grupos, resto: linhas.filter(l => !membros.has(l.id)).map(l => l.id) };
  }

  /* VIDE empilhado (vide-stack.js): o principal visível recebe a lista das associadas visíveis.
     visivel(id) → passa nos filtros. Saída: [{ evId, ev, principal, associadas: [ids] }] */
  function pilhasVide(grupos, visivel) {
    const out = [];
    for (const g of grupos) {
      const e = g.ev;
      if (!e || e.k !== 'vide' || !e.pi) continue;
      if (!g.membros.includes(e.pi) || !visivel(e.pi)) continue;
      const assoc = g.membros.filter(id => id !== e.pi && visivel(id));
      if (assoc.length) out.push({ evId: g.evId, ev: e, principal: e.pi, associadas: assoc });
    }
    return out;
  }

  /* ── v285 (parte 7b-4): o que os outros módulos leem da lista ── */

  /* Estado da tabela gravado no aparelho (persistence.js → saveTableState), na ordem da lista.
     linhas: [{ id, cor, status, obs }] */
  function estadoParaSalvar(linhas) {
    return linhas.map(l => ({ identity: l.id || '', eventColor: l.cor || 'none', obs: l.obs || '', obsStatus: l.status || 'none' }));
  }

  /* Tickets (dados) na ordem das linhas visíveis — "Copiar todos" do WhatsApp (whatsapp-copy.js).
     Identidades repetidas casam com os itens na ordem em que aparecem. */
  function itensDasLinhas(itens, tk, idsVisiveis) {
    const pool = new Map();
    itens.forEach(i => { const k = makeIdentity(tk, i); if (!pool.has(k)) pool.set(k, []); pool.get(k).push(i); });
    return idsVisiveis.map(id => (pool.get(id) || []).shift()).filter(Boolean);
  }

  return {
    ordem, daLinha, linhasDe, passaTexto, contagemTexto, chaveEtiqueta, passaEtiqueta, vazioPorEtiqueta,
    agrupar, pilhasVide, estadoParaSalvar, itensDasLinhas,
  };
})();
