/* ══════════════════════════════════════════════════════════════
   v330 — BFM e Fidere em uma tela simples, feita para o celular
   (Gestor para cima)
   - Uma resposta grande no topo, filtros com contagem, uma quebra
     que a pessoa escolhe ("Ver por") e a lista em cartões.
   - Filtros e quebra ficam salvos no aparelho.
   - "Enviar arquivo": o próprio gestor atualiza por Excel ou CSV,
     confere o que vai mudar antes e pode desfazer.
   A tela antiga do BFM (edição) e a página do Fidere continuam iguais.
   ══════════════════════════════════════════════════════════════ */
(function (global) {
  'use strict';
  const LS = 'sir_gestao_simples_v1', FIDERE_URL = 'https://ots-fidere.pages.dev';
  const XLSX_URL = 'https://cdn.sheetjs.com/xlsx-0.20.3/package/dist/xlsx.full.min.js';
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const norm = s => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().replace(/[^A-Z0-9]+/g, ' ').trim();
  const plural = (n, um, mais) => `${n.toLocaleString('pt-BR')} ${n === 1 ? um : mais}`;
  const pode = () => ['gestor', 'gmaster', 'gerencia', 'dev'].includes(sirNivel());
  const VAZIO = '(vazio)';

  function brMs(s) { const m = /^(\d\d)\/(\d\d)\/(\d{4})(?:\s+(\d\d):(\d\d))?/.exec(String(s || '')); return m ? new Date(+m[3], +m[2] - 1, +m[1], +(m[4] || 0), +(m[5] || 0)).getTime() : 0; }
  const diaDe = r => (brMs(r.DT_TERMINO) ? r.DT_TERMINO : r.DT_INICIO || '').slice(0, 10);
  const tel = t => { const d = String(t || '').replace(/\D/g, ''); return d.length >= 10 && d.length <= 11 ? d : ''; };
  const ocup = o => (o.capacidade > 0 && o.ocupacao != null ? Math.round(o.ocupacao / o.capacidade * 100) : null);
  const faixaOc = o => { const p = ocup(o); return p == null ? 'Sem dado' : p >= 75 ? '75% ou mais' : p >= 50 ? '50 a 75%' : p >= 25 ? '25 a 50%' : 'Até 25%'; };
  const ultimaNota = o => o._notas[0];

  /* ── O que cada painel mostra ── */
  const P = {
    bfm: {
      nome: 'BFM', item: ['fechamento', 'fechamentos'], dims: [
        ['gestor', 'Gestor', r => r.GESTOR], ['area', 'Área', r => r._area], ['critica', 'Caixa crítica', r => (r.CAIXA_CRITICA === 'SIM' ? 'Sim' : 'Não')],
        ['cidade', 'Cidade', r => r.CIDADE], ['servico', 'Serviço', r => r.SERVICO], ['tecnico', 'Técnico', r => r.NOME_TECNICO],
        ['dia', 'Dia', diaDe], ['motivo', 'Motivo crítico', r => r.DESCRICAO_CRITICIDADE], ['caixa', 'Tipo de caixa', r => r.TIPO_CAIXA],
        ['segmento', 'Segmento', r => r.AREA], ['projeto', 'Projeto', r => r.NOME_PROJETO], ['bairro', 'Bairro', r => r.BAIRRO]],
      busca: r => [r.ID_DADOS, r.OS_WF, r.TAG, r.POP_ORIGEM, r.CIDADE, r.BAIRRO, r.ENDERECO, r.NOME_TECNICO, r.GESTOR, r.SERVICO, r.NOME_PROJETO, r.DESCRICAO_CRITICIDADE, r.OBSERVACAO, r.OBSERVACAO2],
      ordem: (a, b) => brMs(b.DT_TERMINO || b.DT_INICIO) - brMs(a.DT_TERMINO || a.DT_INICIO),
      cartao: r => ({ titulo: r.TAG || 'Sem TAG', selo: r.CAIXA_CRITICA === 'SIM' ? ['ruim', 'Crítica'] : null, l1: [r.SERVICO, r.CIDADE, r.BAIRRO], l2: r.NOME_TECNICO, l3: r.DT_TERMINO || r.DT_INICIO, alerta: r.CAIXA_CRITICA === 'SIM' ? r.DESCRICAO_CRITICIDADE : '' }),
      ficha: r => [['Gestor', r.GESTOR], ['Área', r._area], ['Técnico', r.NOME_TECNICO], ['Serviço', r.SERVICO], ['Endereço', [r.ENDERECO, r.BAIRRO, r.CIDADE].filter(Boolean).join(', ')], ['Início', r.DT_INICIO], ['Término', r.DT_TERMINO], ['Motivo crítico', r.DESCRICAO_CRITICIDADE], ['Tipo de caixa', r.TIPO_CAIXA], ['POP', r.POP_ORIGEM], ['Projeto', r.NOME_PROJETO], ['OS WF', r.OS_WF], ['ID', r.ID_DADOS], ['Observação', [r.OBSERVACAO, r.OBSERVACAO2].filter(Boolean).join('\n')]],
      acoes: r => { const t = tel(r.TELEFONE), g = String(r.LATLONG || '').trim() || [r.ENDERECO, r.CIDADE].filter(Boolean).join(', ');
        return [t && [`tel:+55${t}`, 'Ligar'], t && [`https://wa.me/55${t}`, 'WhatsApp'], g && [`https://maps.google.com/?q=${encodeURIComponent(g)}`, 'Mapa']].filter(Boolean); },
    },
    fidere: {
      nome: 'Fidere', item: ['designação', 'designações'], dims: [
        ['prioridade', 'Prioridade', o => o.prioridade || 'Sem prioridade'], ['ral', 'RAL', o => (o.ral === 'Sim' ? 'Com RAL' : 'Sem RAL')], ['status', 'Status', o => o.status],
        ['responsavel', 'Responsável', o => o.responsavel], ['cf', 'Área executora', o => o.cfExec], ['uf', 'UF', o => o.uf], ['ocup', 'Ocupação', faixaOc],
        ['cabo', 'Dono do cabo', o => o.propriedade], ['nota', 'Nota', o => (o._notas.length ? 'Com nota' : 'Sem nota')], ['regional', 'Regional', o => o.regional]],
      busca: o => [o.designacao, o.numRal, o.ralRef, o.sgir, o.cfExec, o.status, o.responsavel, o.justificativa, ...o._notas.map(n => n.texto)],
      /* o que falta fazer vem primeiro: P0 sem RAL no topo */
      ordem: (a, b) => (a.prioridade || 'P9').localeCompare(b.prioridade || 'P9') || (a.ral === 'Sim') - (b.ral === 'Sim') || (ocup(b) ?? -1) - (ocup(a) ?? -1),
      cartao: o => ({ titulo: o.designacao, selo: o.ral === 'Sim' ? ['ok', o.numRal ? `RAL ${o.numRal}` : 'Com RAL'] : ['ruim', 'Sem RAL'], pri: o.prioridade, l1: [o.status || 'Sem status'], l2: o.responsavel, l3: ocup(o) == null ? '' : `${ocup(o)}% ocupado`, alerta: '' }),
      ficha: o => [['Prioridade', o.prioridade], ['Criticidade', o.criticidade], ['RAL', o.ral === 'Sim' ? o.numRal || 'Sim, sem número' : 'Não'], ['SGIR', o.sgir], ['Status', o.status], ['Responsável', o.responsavel], ['Área executora', o.cfExec], ['Ocupação', ocup(o) == null ? '' : `${o.ocupacao} de ${o.capacidade} canais (${ocup(o)}%)`], ['Dono do cabo', o.propriedade], ['Origem', o.origem], ['UF', o.uf], ['Justificativa', o.justificativa]],
      acoes: () => [[FIDERE_URL, 'Editar no Fidere']],
    },
  };
  const S = { p: 'bfm', d: { bfm: null, fidere: null }, f: { bfm: {}, fidere: {} }, q: '', por: { bfm: 'gestor', fidere: 'status' }, lim: 20, aberto: false, erro: {}, envio: null };
  let hub = null, folha = null, foco = null;

  function guardar() { try { localStorage.setItem(LS, JSON.stringify({ p: S.p, f: S.f, por: S.por })); } catch (e) { global._sirIgnora?.(e, 'gestao-simples'); } }
  function lembrar() {
    let j = null; try { j = JSON.parse(localStorage.getItem(LS) || 'null'); } catch (e) { global._sirIgnora?.(e, 'gestao-simples'); }
    if (!j) return false;
    for (const p of ['bfm', 'fidere']) {
      const f = (j.f || {})[p] || {}; S.f[p] = {};
      for (const [k] of P[p].dims) if (Array.isArray(f[k]) && f[k].length) S.f[p][k] = f[k].map(String);
      if (P[p].dims.some(d => d[0] === (j.por || {})[p])) S.por[p] = j.por[p];
    }
    if (P[j.p]) S.p = j.p;
    return true;
  }
  const api = (rota, corpo) => _snPost(rota, { key: _snKey(), ...corpo });

  /* ── Dados ── */
  async function carregar(p) {
    S.erro[p] = '';
    try {
      if (p === 'bfm') {
        let r = await api('/gestao-dados', { op: 'get', modulo: 'bfm' }), d = r.status === 200 && r.body.found ? r.body.data : null, m = r.body || {};
        if (r.status === 200 && !d) { r = await api('/gestao-dados', { op: 'base', modulo: 'bfm' }); d = r.status === 200 && r.body.data; m = {}; }
        if (!d) throw new Error('http ' + r.status);
        const areas = new Map((d.gestores || []).map(g => [norm(g.gestor), g.area]));
        S.d.bfm = { itens: (d.fechamentos || []).map(x => ({ ...x, _area: areas.get(norm(x.GESTOR)) || 'Sem área' })), gestores: d.gestores || [], por: m.updatedBy || '', em: m.updatedAt ? Date.parse(m.updatedAt) : 0 };
      } else {
        const r = await api('/ots', { op: 'pstate' });
        if (r.status !== 200 || !r.body.ots) throw new Error('http ' + r.status);
        const notas = {}, nomes = r.body.names || {};
        for (const n of Object.values(r.body.notes || {})) (notas[n.ots] = notas[n.ots] || []).push({ autor: n.autor || nomes[n.uid] || '', area: n.area, texto: n.texto, at: n.at });
        const itens = Object.entries(r.body.ots).map(([id, o]) => ({ id, ...o, _notas: [...(notas[id] || []).sort((a, b) => b.at - a.at), ...(o.legado || [])] }));
        const u = itens.map(o => o.upd).filter(Boolean).sort((a, b) => b.at - a.at)[0];
        S.d.fidere = { itens, por: u ? u.byName || nomes[u.by] || '' : '', em: u ? u.at : 0 };
      }
    } catch (e) { global._sirIgnora?.(e, 'gestao-simples:dados'); S.erro[p] = S.d[p] ? 'Sem conexão. Os números podem estar desatualizados.' : 'Não consegui carregar. Confira a conexão.'; }
    if (S.aberto && S.p === p) desenhar();
  }

  const val = (dim, x) => String(dim[2](x) || '').trim() || VAZIO;
  function filtrar(menos) {
    const c = P[S.p], f = S.f[S.p], q = norm(S.q);
    const ativos = c.dims.filter(d => d[0] !== menos && f[d[0]]?.length);
    return (S.d[S.p]?.itens || []).filter(x => ativos.every(d => f[d[0]].includes(val(d, x))) && (!q || norm(c.busca(x).join(' ')).includes(q)));
  }
  function contar(l, dim) {
    const m = new Map(); for (const x of l) { const k = val(dim, x); m.set(k, (m.get(k) || 0) + 1); }
    const r = [...m.entries()].map(([k, n]) => ({ k, n }));
    if (dim[0] === 'dia') return r.sort((a, b) => brMs(b.k) - brMs(a.k));
    if (dim[0] === 'prioridade') return r.sort((a, b) => a.k.localeCompare(b.k));
    return r.sort((a, b) => b.n - a.n || a.k.localeCompare(b.k, 'pt-BR'));
  }

  /* ── A resposta grande ── */
  function resposta(l) {
    if (S.p === 'fidere') {
      const pri = l.filter(o => o.prioridade), com = pri.filter(o => o.ral === 'Sim').length, p0 = pri.filter(o => o.prioridade === 'P0' && o.ral !== 'Sim').length;
      return { n: p0, t: p0 === 1 ? 'P0 sem RAL' : 'P0 sem RAL', ruim: p0 > 0, pct: pri.length ? com / pri.length * 100 : null, barra: `${com} de ${pri.length} priorizadas já têm RAL`,
        lado: [[l.length, plural(l.length, 'designação', 'designações').replace(/^\S+ /, '')], [l.filter(o => (ocup(o) || 0) >= 75).length, 'cheias (75% ou mais)']] };
    }
    const f = S.f.bfm, soMeta = Object.keys(f).every(k => !f[k]?.length || k === 'gestor' || k === 'area') && !S.q;
    const gs = S.d.bfm.gestores.filter(g => (!f.gestor?.length || f.gestor.some(x => norm(x) === norm(g.gestor))) && (!f.area?.length || f.area.includes(g.area || 'Sem área')));
    const meta = gs.reduce((s, g) => s + (Number(g.meta) || 0), 0), crit = l.filter(r => r.CAIXA_CRITICA === 'SIM').length;
    return { n: l.length, t: l.length === 1 ? 'fechamento' : 'fechamentos', pct: soMeta && meta ? l.length / meta * 100 : null, barra: soMeta && meta ? `da meta de ${meta.toLocaleString('pt-BR')}` : '',
      lado: [[crit, crit === 1 ? 'caixa crítica' : 'caixas críticas', 'critica', 'Sim'], [new Set(l.map(r => r.NOME_TECNICO).filter(Boolean)).size, 'técnicos']] };
  }

  /* ── Tela ── */
  function desenhar() {
    const c = P[S.p], d = S.d[S.p], corpo = hub.querySelector('#gs-corpo');
    hub.querySelectorAll('[data-gs-p]').forEach(b => b.setAttribute('aria-pressed', b.dataset.gsP === S.p));
    if (!d) { corpo.innerHTML = S.erro[S.p] ? `<div class="gs-vazio"><p>${S.erro[S.p]}</p><button type="button" class="gs-btn" data-gs="recarregar">Tentar de novo</button></div>` : '<div class="gs-vazio"><p>Carregando…</p></div>'; return; }
    const l = filtrar().sort(c.ordem), r = resposta(l), f = S.f[S.p], dim = c.dims.find(x => x[0] === S.por[S.p]);
    const g = contar(filtrar(dim[0]), dim), max = Math.max(1, ...g.map(x => x.n)), nf = Object.values(f).filter(v => v?.length).length;
    const rol = corpo.querySelector('.gs-filtros')?.scrollLeft || 0, rolP = corpo.querySelector('.gs-dims')?.scrollLeft || 0;
    corpo.innerHTML = `
      ${S.erro[S.p] ? `<p class="gs-aviso">${S.erro[S.p]}</p>` : ''}
      <section class="gs-topo" aria-live="polite">
        <div class="gs-num${r.ruim ? ' ruim' : ''}"><b>${r.n.toLocaleString('pt-BR')}</b><span>${r.t}</span></div>
        ${r.pct != null ? `<div class="gs-meta"><div class="gs-trilho"><span style="width:${Math.min(100, r.pct).toFixed(1)}%"></span></div><p><b>${Math.round(r.pct)}%</b> ${esc(r.barra)}</p></div>` : ''}
        <div class="gs-lado">${r.lado.map(([n, t, k, v]) => (k ? `<button type="button" data-gs-tog="${k}" data-v="${v}" aria-pressed="${!!f[k]?.includes(v)}"><b>${n}</b> ${t}</button>` : `<span><b>${n}</b> ${t}</span>`)).join('')}</div>
      </section>
      <div class="gs-busca"><input type="search" id="gs-q" enterkeyhint="search" autocomplete="off" aria-label="Buscar" placeholder="${S.p === 'bfm' ? 'TAG, técnico, endereço, OS…' : 'Designação, RAL, SGIR, nota…'}" value="${esc(S.q)}"></div>
      <div class="gs-filtros" role="group" aria-label="Filtros">${nf || S.q ? '<button type="button" class="gs-limpar" data-gs="limpar">Limpar</button>' : ''}${[...c.dims].sort((a, b) => !!f[b[0]]?.length - !!f[a[0]]?.length).map(x => { const v = f[x[0]] || []; return `<button type="button" data-gs-f="${x[0]}" class="${v.length ? 'on' : ''}">${v.length ? esc(v.length === 1 ? `${x[1]}: ${v[0]}` : `${x[1]}: ${v.length}`) : x[1]}<span aria-hidden="true">▾</span></button>`; }).join('')}</div>
      <section class="gs-bloco"><h3>Ver por</h3>
        <div class="gs-dims" role="group" aria-label="Ver por">${c.dims.map(x => `<button type="button" data-gs-por="${x[0]}" aria-pressed="${x[0] === dim[0]}">${x[1]}</button>`).join('')}</div>
        <div class="gs-barras">${g.slice(0, S.todas ? 999 : 6).map(x => `<button type="button" data-gs-tog="${dim[0]}" data-v="${esc(x.k)}" aria-pressed="${!!f[dim[0]]?.includes(x.k)}"><span class="gs-rot">${esc(x.k)}</span><span class="gs-n">${x.n}</span><span class="gs-b"><i style="width:${(x.n / max * 100).toFixed(1)}%"></i></span></button>`).join('')}</div>
        ${g.length > 6 ? `<button type="button" class="gs-mais" data-gs="todas">${S.todas ? 'Mostrar menos' : `Ver todos (${g.length})`}</button>` : ''}</section>
      <section class="gs-bloco"><h3>${plural(l.length, ...c.item)}</h3>
        ${l.length ? `<ul class="gs-lista">${l.slice(0, S.lim).map(x => { const k = c.cartao(x); return `<li><button type="button" data-gs-item="${esc(x.id ?? x.ID_DADOS)}"><span class="gs-l0">${k.pri ? `<b class="gs-pri ${esc(k.pri)}">${esc(k.pri)}</b>` : ''}<b>${esc(k.titulo)}</b>${k.selo ? `<span class="gs-selo ${k.selo[0]}">${esc(k.selo[1])}</span>` : ''}</span><span>${esc(k.l1.filter(Boolean).join(' · '))}</span><span class="gs-l2">${esc([k.l2, k.l3].filter(Boolean).join(' · '))}</span>${k.alerta ? `<span class="gs-al">⚠️ ${esc(k.alerta)}</span>` : ''}</button></li>`; }).join('')}</ul>
          ${l.length > S.lim ? `<button type="button" class="gs-btn" data-gs="lim">Mostrar mais ${Math.min(20, l.length - S.lim)}</button>` : ''}`
        : '<div class="gs-vazio"><p>Nada com esses filtros.</p><button type="button" class="gs-btn" data-gs="limpar">Limpar filtros</button></div>'}</section>
      <p class="gs-pe">${d.em ? `Última atualização: ${new Date(d.em).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }).replace(',', ' às')}${d.por ? `, por ${esc(d.por)}` : ''}.` : 'Dados da planilha original.'}
        ${S.p === 'bfm' ? '<button type="button" data-gs="completo">Abrir o BFM completo</button>' : `<a href="${FIDERE_URL}" target="_blank" rel="noopener">Abrir a página do Fidere</a>`}</p>`;
    corpo.querySelector('.gs-filtros').scrollLeft = rol; corpo.querySelector('.gs-dims').scrollLeft = rolP;
  }
  function mudar(k, v) {
    const f = S.f[S.p], a = f[k] || []; f[k] = a.includes(v) ? a.filter(x => x !== v) : [...a, v]; if (!f[k].length) delete f[k];
    S.lim = 20; guardar(); desenhar(); const r = hub.querySelector('.gs-filtros'); if (r) r.scrollLeft = 0;
  }

  /* ── Folha que sobe de baixo (filtro, ficha, envio) ── */
  function abrirFolha(titulo, html) {
    if (!folha.open) { foco = document.activeElement; folha.showModal(); }
    folha.innerHTML = `<div class="gs-ft"><h3 id="gs-ft" tabindex="-1">${esc(titulo)}</h3><button type="button" class="gs-x" data-gs="fecha" aria-label="Fechar">&times;</button></div><div class="gs-fc">${html}</div>`;
    folha.scrollTop = 0; folha.querySelector('#gs-ft').focus();
  }
  function fecharFolha() { if (S.envio?.enviando) return; S.envio = null; if (folha.open) folha.close(); }
  function folhaFiltro(k) {
    const dim = P[S.p].dims.find(x => x[0] === k), ops = contar(filtrar(k), dim), sel = S.f[S.p][k] || [];
    for (const v of sel) if (!ops.some(o => o.k === v)) ops.push({ k: v, n: 0 });
    abrirFolha(dim[1], `${ops.length > 8 ? '<input type="search" id="gs-fq" placeholder="Procurar na lista" aria-label="Procurar na lista" autocomplete="off">' : ''}
      <div class="gs-ops">${ops.map(o => `<label><input type="checkbox" value="${esc(o.k)}" data-gs-op="${k}"${sel.includes(o.k) ? ' checked' : ''}><span>${esc(o.k)}</span><b>${o.n}</b></label>`).join('')}</div>
      <div class="gs-fp"><button type="button" class="gs-btn" data-gs-zera="${k}">Limpar</button><button type="button" class="gs-btn pri" data-gs="fecha">Ver ${plural(filtrar().length, ...P[S.p].item)}</button></div>`);
  }
  function folhaItem(id) {
    const c = P[S.p], x = S.d[S.p].itens.find(i => String(i.id ?? i.ID_DADOS) === id); if (!x) return;
    abrirFolha(c.cartao(x).titulo, `<div class="gs-acoes">${c.acoes(x).map(([u, t]) => `<a class="gs-btn" href="${esc(u)}" target="_blank" rel="noopener">${t}</a>`).join('')}</div>
      <dl class="gs-dl">${c.ficha(x).filter(([, v]) => v !== '' && v != null).map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
      ${x._notas?.length ? `<h4>Notas</h4>${x._notas.map(n => `<div class="gs-nota"><p>${esc(n.texto)}</p><small>${esc([n.autor, n.area, n.at ? new Date(n.at).toLocaleDateString('pt-BR') : ''].filter(Boolean).join(' · '))}</small></div>`).join('')}` : ''}`);
  }

  /* ══ Enviar arquivo ══ */
  const CAMPOS = {
    bfm: { chave: 'ID_DADOS', datas: ['DT_INICIO', 'DT_TERMINO'], c: {
      ID_DADOS: 'ID', OS_WF: 'OS WF|WF', SERVICO: 'SERVICO', AREA: 'AREA|SEGMENTO', AREA_USUARIO: '', TIPO_CAIXA: 'TIPO DE CAIXA', EMPRESA: '', CLUSTER: '', GESTOR: 'NOME GESTOR', NOME_TECNICO: 'TECNICO|NOME DO TECNICO', USR_TECNICO: '', TELEFONE: 'CELULAR|TEL', UF: '', CIDADE: 'MUNICIPIO', BAIRRO: '', ENDERECO: '', TAG: '', POP_ORIGEM: 'POP', NOME_PROJETO: 'PROJETO|NOME DO PROJETO', DT_INICIO: 'DATA INICIO|INICIO', DT_TERMINO: 'DATA TERMINO|TERMINO|DATA FIM', CAIXA_CRITICA: '', DESCRICAO_CRITICIDADE: 'CRITICIDADE', LATLONG: 'LAT LONG|COORDENADAS', OCORRENCIA: '', USR_ALTERACAO: '', EVENTO_GERADO: '', NUMERO_EVENTO: '', OBSERVACAO_EVENTO: '', OBSERVACAO: 'OBSERVACAO 1|OBS', OBSERVACAO2: 'OBSERVACAO 2|OBS2' } },
    fidere: { chave: 'designacao', datas: [], c: {
      designacao: 'DESIGNACAO|DESIGNACOES|OTS|CIRCUITO', prioridade: 'PRIORIDADE|PRIOR|PRIORIDADE P0 P1 P2', criticidade: '', ral: 'RAL|POSSUI RAL|TEM RAL', numRal: 'N RAL|NUM RAL|NUMERO RAL|NUMERO DA RAL|NO RAL', ralRef: 'RAL REFERENCIA|RAL REF', sgir: '', cfExec: 'CF EXEC|CF EXECUTOR|AREA EXECUTORA', status: 'SITUACAO', responsavel: 'RESP', area: 'AREA|AREA COLUNA AREA', origem: '', propriedade: 'PROPRIEDADE DO CABO|DONO DO CABO', classif: 'CLASSIF REDE|CLASSIFICACAO|CLASSIFICACAO DA REDE', uf: 'ESTADO', regional: '', mes: '', capacidade: 'CAPACIDADE MAX CANAIS|CAPACIDADE MAXIMA|CAPACIDADE MAX', ocupacao: 'OCUPACAO CANAIS', justificativa: '' } },
  };
  for (const c of Object.values(CAMPOS)) { c.mapa = new Map(); for (const [k, al] of Object.entries(c.c)) for (const n of [k, ...al.split('|')]) if (n) { const x = norm(n); if (!c.mapa.has(x)) c.mapa.set(x, k); } }
  /* Fidere guarda nomes sem espaço (cfExec): o cabeçalho exportado também é aceito */

  function planilhas(wb) {   /* acha, em cada aba, a linha de cabeçalho e a que painel ela pertence */
    const out = [];
    for (const nome of wb.SheetNames) {
      const linhas = global.XLSX.utils.sheet_to_json(wb.Sheets[nome], { header: 1, raw: true, defval: '', blankrows: false });
      let melhor = null;
      linhas.slice(0, 20).forEach((l, i) => {
        for (const p of ['bfm', 'fidere']) {
          const cols = l.map(h => CAMPOS[p].mapa.get(norm(h)) || ''), n = new Set(cols.filter(Boolean)).size;
          if (cols.includes(CAMPOS[p].chave) && n >= 3 && (!melhor || n > melhor.n)) melhor = { nome, p, i, n, cab: l.map(String), cols, linhas };
        }
        const h = l.map(norm);
        if (!melhor && h.includes('GESTOR') && h.includes('META')) melhor = { nome, p: 'gestores', i, n: 2, h, linhas };
      });
      if (melhor) out.push(melhor);
    }
    return out;
  }
  function dataTxt(v) {
    const p2 = n => String(n).padStart(2, '0');
    if (typeof v === 'number') { const d = global.XLSX.SSF.parse_date_code(v); return d && d.y > 1990 ? `${p2(d.d)}/${p2(d.m)}/${d.y} ${p2(d.H)}:${p2(d.M)}` : ''; }
    const s = String(v ?? '').trim(); let m = /^(\d{1,2})\/(\d{1,2})\/(\d{2,4})(?:[ T,]+(\d{1,2}):(\d{2}))?/.exec(s);
    if (m) return `${p2(m[1])}/${p2(m[2])}/${m[3].length === 2 ? '20' + m[3] : m[3]}${m[4] ? ` ${p2(m[4])}:${m[5]}` : ''}`;
    m = /^(\d{4})-(\d\d)-(\d\d)(?:[ T](\d\d):(\d\d))?/.exec(s);
    return m ? `${m[3]}/${m[2]}/${m[1]}${m[4] ? ` ${m[4]}:${m[5]}` : ''}` : s;
  }
  function linhasDe(a) {
    const c = CAMPOS[a.p], out = [], vistos = new Set(); let semChave = 0, repetidas = 0;
    for (const l of a.linhas.slice(a.i + 1)) {
      const o = {};
      a.cols.forEach((k, i) => { if (!k || o[k]) return; const v = l[i]; const t = c.datas.includes(k) ? dataTxt(v) : k === 'mes' && typeof v === 'number' && v > 30000 ? dataTxt(v).slice(6, 10) + '-' + dataTxt(v).slice(3, 5) : String(v ?? '').trim(); if (t) o[k] = t; });
      if (!Object.keys(o).length) continue;
      if (!o[c.chave]) { semChave++; continue; }
      if (a.p === 'bfm') { if (o.CAIXA_CRITICA) o.CAIXA_CRITICA = /^S/.test(norm(o.CAIXA_CRITICA)) ? 'SIM' : 'NÃO'; if (o.TELEFONE) o.TELEFONE = o.TELEFONE.replace(/\D/g, ''); }
      else if (o.ral) { const n = norm(o.ral); if (/^\d{4,}/.test(n)) { o.numRal = o.numRal || o.ral; o.ral = 'Sim'; } else o.ral = /^S/.test(n) ? 'Sim' : /^N/.test(n) ? 'Não' : (delete o.ral, undefined); if (!o.ral) delete o.ral; }
      const ch = norm(o[c.chave]); if (vistos.has(ch)) { repetidas++; continue; } vistos.add(ch); out.push(o);
    }
    return { out, semChave, repetidas };
  }
  function folhaEnviar(erro) {
    S.envio = { p: S.p };
    abrirFolha('Enviar arquivo', `<p>Atualize o <b>BFM</b> ou o <b>Fidere</b> com a planilha que você já usa. Aceita Excel e CSV, e o painel reconhece sozinho qual dos dois é.</p>
      ${erro ? `<p class="gs-aviso" role="alert">${esc(erro)}</p>` : ''}
      <label class="gs-btn pri gs-arq">Escolher arquivo<input type="file" id="gs-arq" accept=".xlsx,.xls,.xlsm,.csv"></label>
      <p class="gs-dica">Nada muda antes de você conferir e confirmar.</p>
      <h4>Não tem a planilha?</h4><p>Baixe os dados atuais, altere no Excel e envie de volta.</p>
      <button type="button" class="gs-btn" data-gs="modelo">Baixar dados do ${P[S.p].nome}</button>`);
  }
  async function lerArquivo(file) {
    abrirFolha('Lendo o arquivo', `<p>${esc(file.name)}</p><p class="gs-dica">Isso leva alguns segundos.</p>`);
    try {
      if (file.size > 15e6) return folhaEnviar('O arquivo passa de 15 MB. Envie só a aba com os dados.');
      if (!global.XLSX) await global.SirLazy.loadJs(XLSX_URL);
      const csv = /\.csv$/i.test(file.name); let wb;
      if (csv) {
        const b = await file.arrayBuffer(); let t = new TextDecoder('utf-8').decode(b); if (t.includes('\ufffd')) t = new TextDecoder('windows-1252').decode(b);
        const l0 = t.split('\n')[0]; wb = global.XLSX.read(t.replace(/^\ufeff/, ''), { type: 'string', raw: true, FS: l0.split(';').length > l0.split(',').length ? ';' : ',' });
      } else wb = global.XLSX.read(await file.arrayBuffer(), { type: 'array' });
      const abas = planilhas(wb), a = abas.filter(x => x.p !== 'gestores').sort((x, y) => (y.p === S.p) - (x.p === S.p) || y.linhas.length - x.linhas.length)[0], g = abas.find(x => x.p === 'gestores');
      if (!a) return folhaEnviar('Não reconheci esta planilha. O BFM precisa da coluna ID_DADOS e o Fidere, da coluna Designação.');
      const { out, semChave, repetidas } = linhasDe(a);
      if (!out.length) return folhaEnviar('A planilha não tem nenhuma linha com dados.');
      if (out.length > 8000) return folhaEnviar('São mais de 8.000 linhas. Envie um período menor.');
      S.envio = { p: a.p, arquivo: file.name, aba: a.nome, linhas: out, semChave, repetidas, modo: 'somar', ignoradas: a.cab.filter((h, i) => h.trim() && !a.cols[i]) };
      if (a.p === 'bfm' && g) { const iG = g.h.indexOf('GESTOR'), iM = g.h.indexOf('META'), iA = g.h.findIndex(x => /^AREA/.test(x));
        S.envio.gestores = g.linhas.slice(g.i + 1).map(l => ({ gestor: String(l[iG] ?? '').trim().toUpperCase(), meta: Number(l[iM]) || 0, area: iA > -1 ? String(l[iA] ?? '').trim() : '' })).filter(x => x.gestor && !/^TOTAL/.test(x.gestor)); }
      await conferir();
    } catch (e) { global._sirIgnora?.(e, 'gestao-simples:arquivo'); folhaEnviar(navigator.onLine ? 'Não consegui ler o arquivo. Confira se ele abre no Excel e não tem senha.' : 'Sem internet. Conecte e tente de novo.'); }
  }
  const pedido = op => ({ destino: S.envio.p, op, modo: S.envio.modo, linhas: S.envio.linhas, gestores: S.envio.gestores });
  const ROT = { numRal: 'Nº RAL', ralRef: 'RAL de referência', cfExec: 'Área executora', propriedade: 'Dono do cabo', classif: 'Classificação', ral: 'RAL', sgir: 'SGIR', uf: 'UF', ocupacao: 'Ocupação', responsavel: 'Responsável' };
  const ERROS = { nivel: 'Só Gestor para cima pode enviar.', sessao: 'Sua sessão expirou. Entre de novo.', mudou: 'Alguém mudou os dados depois do envio. Para não apagar isso, não dá mais para desfazer.' };
  async function conferir() {
    const E = S.envio, n = E.n = (E.n || 0) + 1, r = await api('/gestao-importar', pedido('conferir')).catch(() => null);
    if (S.envio !== E || E.n !== n) return;
    if (!r || r.status !== 200) return folhaEnviar(ERROS[r?.body?.error] || 'O servidor não respondeu. Nada foi alterado.');
    E.r = r.body; const x = r.body, nada = !x.novos && !x.atualizados && !x.retirados && !x.gestores;
    abrirFolha('Confira antes de enviar', `<p><b>${esc(E.arquivo)}</b><br>Aba ${esc(E.aba)} · vai para o <b>${P[E.p].nome}</b></p>
      <div class="gs-conf"><div><b>${x.novos}</b><span>${x.novos === 1 ? 'novo' : 'novos'}</span></div><div><b>${x.atualizados}</b><span>${x.atualizados === 1 ? 'atualizado' : 'atualizados'}</span></div><div><b>${x.iguais}</b><span>sem mudança</span></div>${x.retirados ? `<div class="ruim"><b>${x.retirados}</b><span>${x.retirados === 1 ? 'sai' : 'saem'}</span></div>` : ''}</div>
      ${x.gestores ? `<p>${plural(x.gestores, 'gestor com meta ou área nova', 'gestores com meta ou área nova')}.</p>` : ''}
      ${E.p === 'bfm' ? `<fieldset class="gs-modo"><legend>O que fazer com os fechamentos que já estão no painel</legend><label><input type="radio" name="gs-modo" value="somar"${E.modo === 'somar' ? ' checked' : ''}> <span><b>Manter e atualizar</b>Acrescenta os novos e corrige os que mudaram.</span></label><label><input type="radio" name="gs-modo" value="trocar"${E.modo === 'trocar' ? ' checked' : ''}> <span><b>Trocar tudo pelo arquivo</b>Use quando começar um mês novo.</span></label></fieldset>` : x.fora ? `<p class="gs-dica">${plural(x.fora, 'designação que não está', 'designações que não estão')} no arquivo continuam como estão.</p>` : ''}
      ${x.exemplos?.length ? `<details><summary>Ver exemplos do que muda</summary><ul class="gs-ex">${x.exemplos.map(e => `<li><b>${esc(e.id)}</b> ${esc(ROT[e.campo] || e.campo.replace(/_/g, ' '))}: ${esc(e.de || VAZIO)} → ${esc(e.para)}</li>`).join('')}</ul></details>` : ''}
      ${E.semChave || E.repetidas ? `<p class="gs-dica">${[E.semChave && `${plural(E.semChave, 'linha sem identificação', 'linhas sem identificação')}`, E.repetidas && plural(E.repetidas, 'linha repetida', 'linhas repetidas')].filter(Boolean).join(' e ')} ${E.semChave + E.repetidas === 1 ? 'fica' : 'ficam'} de fora.</p>` : ''}
      ${E.ignoradas.length ? `<p class="gs-dica">Colunas que o painel não usa: ${esc(E.ignoradas.slice(0, 12).join(', '))}${E.ignoradas.length > 12 ? '…' : ''}.</p>` : ''}
      <p class="gs-dica">Célula vazia no arquivo não apaga o que já está no painel. A mudança aparece para toda a equipe${E.p === 'fidere' ? ', inclusive na página do Fidere' : ''}.</p>
      <div class="gs-fp"><button type="button" class="gs-btn" data-gs="fecha">Cancelar</button><button type="button" class="gs-btn pri" data-gs="confirmar"${nada ? ' disabled' : ''}>${nada ? 'Nada para mudar' : 'Confirmar envio'}</button></div>`);
  }
  async function confirmar() {
    const E = S.envio; if (!E || E.enviando) return; E.enviando = true;
    const b = folha.querySelector('[data-gs="confirmar"]'); b.disabled = true; b.textContent = 'Enviando…';
    const r = await api('/gestao-importar', pedido('importar')).catch(() => null); E.enviando = false;
    if (!r || r.status !== 200) return folhaEnviar(ERROS[r?.body?.error] || 'O envio falhou. Abra o painel de novo para conferir se algo mudou antes de repetir.');
    S.p = E.p; S.envio = { p: E.p }; carregar(E.p); guardar(); desenhar();
    abrirFolha('Atualizado', `<p class="gs-feito">${[r.body.novos && plural(r.body.novos, 'novo', 'novos'), r.body.atualizados && plural(r.body.atualizados, 'atualizado', 'atualizados'), r.body.retirados && plural(r.body.retirados, 'retirado', 'retirados')].filter(Boolean).join(', ') || 'Metas atualizadas'}.</p><p>O ${P[E.p].nome} já está com os dados novos para toda a equipe.</p>
      <div class="gs-fp"><button type="button" class="gs-btn" data-gs="desfazer">Desfazer</button><button type="button" class="gs-btn pri" data-gs="fecha">Ver o painel</button></div>`);
  }
  async function desfazer(b) {
    b.disabled = true; b.textContent = 'Desfazendo…'; const p = S.envio.p;
    const r = await api('/gestao-importar', { destino: p, op: 'desfazer' }).catch(() => null), ok = r && r.status === 200;
    if (ok) carregar(p);
    abrirFolha(ok ? 'Desfeito' : 'Não deu para desfazer', `<p>${ok ? `O ${P[p].nome} voltou a ficar como estava antes do envio.` : ERROS[r?.body?.error] || 'O servidor não respondeu. Tente de novo.'}</p><div class="gs-fp"><button type="button" class="gs-btn pri" data-gs="fecha">Fechar</button></div>`);
  }
  async function modelo(b) {
    const p = S.p, cols = Object.keys(CAMPOS[p].c), t = b.textContent; if (!S.d[p]) return;
    b.disabled = true; b.textContent = 'Preparando…';
    try {
      if (!global.XLSX) await global.SirLazy.loadJs(XLSX_URL);
      const X = global.XLSX, wb = X.utils.book_new();
      const rot = { cfExec: 'CF_EXEC', numRal: 'NUM RAL', ralRef: 'RAL REF' };
      X.utils.book_append_sheet(wb, X.utils.aoa_to_sheet([cols.map(c => rot[c] || c.toUpperCase()), ...S.d[p].itens.map(x => cols.map(c => (typeof x[c] === 'string' ? x[c].replace(/_x000D_/g, '') : x[c] ?? '')))]), P[p].nome);
      if (p === 'bfm') X.utils.book_append_sheet(wb, X.utils.aoa_to_sheet([['GESTOR', 'AREA', 'META'], ...S.d.bfm.gestores.map(g => [g.gestor, g.area, g.meta])]), 'Metas');
      X.writeFile(wb, `${P[p].nome} ${new Date().toLocaleDateString('pt-BR').replace(/\//g, '-')}.xlsx`);
    } catch (e) { global._sirIgnora?.(e, 'gestao-simples:modelo'); showActionToast('Não consegui gerar o arquivo. Confira a internet', 'error'); }
    b.disabled = false; b.textContent = t;
  }

  /* ── Eventos ── */
  function clique(e) {
    const b = e.target.closest('button,a,label'); if (!b) { if (e.target === folha) fecharFolha(); return; }
    const d = b.dataset;
    if (d.gsP) { S.p = d.gsP; S.q = ''; S.lim = 20; S.todas = false; guardar(); desenhar(); hub.querySelector('#gs-corpo').scrollTop = 0; if (!S.d[S.p]) carregar(S.p); }
    else if (d.gsTog) { const s = `[data-gs-tog="${d.gsTog}"][data-v="${CSS.escape(d.v)}"]`; mudar(d.gsTog, d.v); hub.querySelector(s)?.focus({ preventScroll: true }); }
    else if (d.gsF) folhaFiltro(d.gsF);
    else if (d.gsPor) { S.por[S.p] = d.gsPor; S.todas = false; guardar(); desenhar(); hub.querySelector(`[data-gs-por="${d.gsPor}"]`)?.focus({ preventScroll: true }); }
    else if (d.gsItem !== undefined) folhaItem(d.gsItem);
    else if (d.gsZera) { delete S.f[S.p][d.gsZera]; guardar(); desenhar(); folhaFiltro(d.gsZera); }
    else if (d.gs === 'limpar') { S.f[S.p] = {}; S.q = ''; S.lim = 20; guardar(); desenhar(); }
    else if (d.gs === 'todas') { S.todas = !S.todas; desenhar(); }
    else if (d.gs === 'lim') { S.lim += 20; desenhar(); }
    else if (d.gs === 'recarregar') { S.erro[S.p] = ''; desenhar(); carregar(S.p); }
    else if (d.gs === 'fecha') fecharFolha();
    else if (d.gs === 'voltar') fechar();
    else if (d.gs === 'enviar') folhaEnviar();
    else if (d.gs === 'modelo') modelo(b);
    else if (d.gs === 'confirmar') confirmar();
    else if (d.gs === 'desfazer') desfazer(b);
    else if (d.gs === 'completo') { fechar(); global.openBfmDash(); }
  }
  function montar() {
    hub = document.createElement('div'); hub.id = 'gs-hub'; hub.className = 'gs-hub'; hub.setAttribute('role', 'dialog'); hub.setAttribute('aria-modal', 'true'); hub.setAttribute('aria-label', 'BFM e Fidere');
    hub.innerHTML = `<header class="gs-cab"><button type="button" class="gs-volta" data-gs="voltar" aria-label="Voltar">←</button><div class="gs-seg" role="group" aria-label="Painel"><button type="button" data-gs-p="bfm">BFM</button><button type="button" data-gs-p="fidere">Fidere</button></div><button type="button" class="gs-env" data-gs="enviar">Enviar arquivo</button></header><div id="gs-corpo"></div><dialog class="gs-folha" aria-labelledby="gs-ft"></dialog>`;
    document.body.appendChild(hub); folha = hub.querySelector('dialog');
    hub.addEventListener('click', clique);
    folha.addEventListener('cancel', e => { if (S.envio?.enviando) e.preventDefault(); });
    folha.addEventListener('close', () => { if (foco && document.contains(foco)) foco.focus({ preventScroll: true }); foco = null; });
    hub.addEventListener('input', e => {
      if (e.target.id === 'gs-q') { S.q = e.target.value; S.lim = 20; const p = e.target.selectionStart; clearTimeout(S.t); S.t = setTimeout(() => { desenhar(); const i = hub.querySelector('#gs-q'); i.focus({ preventScroll: true }); try { i.setSelectionRange(p, p); } catch (x) { global._sirIgnora?.(x, 'gestao-simples:q'); } }, 220); }
      else if (e.target.id === 'gs-fq') { const q = norm(e.target.value); folha.querySelectorAll('.gs-ops label').forEach(l => { l.hidden = !!q && !norm(l.querySelector('span').textContent).includes(q); }); }
    });
    hub.addEventListener('change', e => {
      if (e.target.dataset.gsOp) { mudar(e.target.dataset.gsOp, e.target.value); const b = folha.querySelector('.gs-fp .pri'); if (b) b.textContent = `Ver ${plural(filtrar().length, ...P[S.p].item)}`; }
      else if (e.target.id === 'gs-arq' && e.target.files[0]) lerArquivo(e.target.files[0]);
      else if (e.target.name === 'gs-modo') { S.envio.modo = e.target.value; const b = folha.querySelector('[data-gs="confirmar"]'); b.disabled = true; b.textContent = 'Conferindo…'; conferir(); }
    });
    /* botão Voltar do celular: fecha primeiro a folha, depois a tela */
    window.addEventListener('popstate', () => { if (!S.aberto) return; if (folha.open) { fecharFolha(); history.pushState({ gs: 1 }, ''); } else fechar(true); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && S.aberto && !folha.open) fechar(); });
  }
  let _antes = null;
  function abrir(p) {
    if (!pode()) return;
    if (!hub) { montar(); S.lembrou = lembrar(); }
    if (P[p]) S.p = p;
    if (typeof closeAppMenu === 'function') closeAppMenu();
    if (!S.aberto) { _antes = document.activeElement; history.pushState({ gs: 1 }, ''); }
    S.aberto = true; hub.classList.add('active'); document.body.style.overflow = 'hidden';
    desenhar(); hub.querySelector('.gs-volta').focus({ preventScroll: true });
    carregar(S.p).then(() => {
      /* 1ª vez: um gestor que está na lista do BFM já abre nos próprios números */
      if (S.lembrou || !S.d.bfm || S.p !== 'bfm') return; S.lembrou = true;
      const eu = norm((sirUsuario() || {}).nome).split(' ').filter(Boolean);
      const g = eu.length > 1 && sirNivel() === 'gestor' ? S.d.bfm.itens.map(r => r.GESTOR).find(n => { const w = norm(n).split(' '); return w[0] === eu[0] && w[w.length - 1] === eu[eu.length - 1]; }) : '';
      if (g) { S.f.bfm.gestor = [g]; guardar(); desenhar(); showActionToast('Mostrando os seus números. Toque em Limpar para ver todos', 'info'); }
    });
  }
  function fechar(peloVoltar) { S.aberto = false; if (peloVoltar !== true && history.state && history.state.gs) history.back(); hub.classList.remove('active'); document.body.style.overflow = ''; if (_antes && document.contains(_antes)) _antes.focus({ preventScroll: true }); }
  global.openGestaoSimples = abrir;
  global.SirGestaoSimples = { planilhas, linhasDe };
})(window);
