/* ══ SIR · Modelo da lista de tickets (v283 — parte 7b da migração React) ══
   Regras da lista em forma de DADOS, sem tocar no DOM. É a base para o React desenhar as linhas (parte 7c).
   Por enquanto só a ORDEM e os SEPARADORES (antes calculados dentro de applyPinnedSort, em modal.js):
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

  return { ordem, daLinha, linhasDe };
})();
