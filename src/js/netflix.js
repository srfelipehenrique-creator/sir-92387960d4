/* ══════════════════════════════════════════════════════════════
   Visual Netflix (v93) — Hero Billboard ao vivo + atalhos rápidos
   Só aparece com a chave "Visual Netflix" ligada (css/rec-netflix.css).
   - Não altera nem substitui nenhuma função existente do painel:
     apenas lê modalData / getUserSavedAreas / calcSla e chama os
     próprios handlers reais (openModal, openTorpedos, openMascaras…).
   - Atualiza a cada renderização do painel e troca de escopo.
   ══════════════════════════════════════════════════════════════ */
(function () {
  const ligado = () => typeof SirRecursos === 'undefined' || SirRecursos.ativo('netflix');

  /* v154 — no computador o Hero ocupa a largura toda e o bloco da direita
     (medidores + Novas Entradas, que o Hero já mostra) sai da tela.
     A lista completa abre por cima, pelo "Ver todas" / "Novas entradas". */
  const MQ_PC = window.matchMedia ? matchMedia('(min-width: 1101px)') : null;
  const MQ_DOBRA = window.matchMedia ? matchMedia('(horizontal-viewport-segments: 2)') : null;   /* dobrável aberto: mantém a lista na 2ª tela */
  let _voltaFoco = null;
  function posicionarHero(el) {
    const largo = !!(MQ_PC && MQ_PC.matches) && !(MQ_DOBRA && MQ_DOBRA.matches) && ligado() && !!el && !el.hidden;
    document.body.classList.toggle('nf-hero-largo', largo);
    if (!largo) fecharEntradas();
    if (!el) return;
    const shell = document.querySelector('.page-shell');
    const col = document.querySelector('.v2-dash-col');
    const grid = document.getElementById('main-grid');
    if (largo && shell && el.parentNode !== shell) shell.insertBefore(el, shell.firstChild);
    else if (!largo && col && grid && grid.parentNode === col && el.parentNode !== col) col.insertBefore(el, grid);
    if (typeof sirFitTela === 'function') sirFitTela();
    if (typeof sirTelaCheia === 'function') sirTelaCheia();   /* v235: painel em tela cheia no celular */
  }
  function _botaoFechar(sec) {
    if (sec.querySelector('.nf-inbox-fechar')) return;
    const alvo = sec.querySelector('.inbox-header > div:last-child') || sec;
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'nf-inbox-fechar'; b.textContent = '×';
    b.title = 'Fechar'; b.setAttribute('aria-label', 'Fechar novas entradas');
    b.addEventListener('click', fecharEntradas);
    alvo.appendChild(b);
  }
  function abrirEntradas(origem) {
    const sec = document.getElementById('inbox-section');
    if (!sec) return;
    if (typeof setInboxBodyVisible === 'function') setInboxBodyVisible(true);
    if (!document.body.classList.contains('nf-hero-largo')) {
      sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    if (!document.body.classList.contains('nf-entradas-aberto')) _voltaFoco = origem || document.activeElement;
    _botaoFechar(sec);
    sec.setAttribute('role', 'dialog');
    sec.setAttribute('aria-label', 'Novas entradas');
    document.body.classList.add('nf-entradas-aberto');
    const b = sec.querySelector('.nf-inbox-fechar');
    if (b) b.focus({ preventScroll: true });
  }
  function fecharEntradas() {
    if (!document.body.classList.contains('nf-entradas-aberto')) return;
    document.body.classList.remove('nf-entradas-aberto');
    const sec = document.getElementById('inbox-section');
    if (sec) { sec.removeAttribute('role'); sec.removeAttribute('aria-label'); }
    if (_voltaFoco && document.contains(_voltaFoco) && _voltaFoco.offsetParent) _voltaFoco.focus({ preventScroll: true });
    _voltaFoco = null;
  }
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape' || !document.body.classList.contains('nf-entradas-aberto')) return;
    /* com uma janela aberta por cima (ex.: ticket aberto pela lista), o Esc fecha só ela */
    if (!document.querySelector('.modal-overlay.active')) fecharEntradas();
  });
  document.addEventListener('pointerdown', e => {
    if (!document.body.classList.contains('nf-entradas-aberto')) return;
    const sec = document.getElementById('inbox-section');
    if (sec && !sec.contains(e.target) && !e.target.closest('[data-nf-act="inbox"], .modal-overlay, .nt-card')) fecharEntradas();
  }, true);
  [MQ_PC, MQ_DOBRA].forEach(mq => { if (mq && mq.addEventListener) mq.addEventListener('change', () => posicionarHero(document.getElementById('nf-hero'))); });

  function esc(s) {
    return typeof escapeHtml === 'function'
      ? escapeHtml(s)
      : String(s ?? '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  }

  function calcularResumo() {
    const areas = typeof getUserSavedAreas === 'function' ? getUserSavedAreas() : [];
    const hasMine = Array.isArray(areas) && areas.length > 0;
    const scope = hasMine && typeof getV2Scope === 'function' ? getV2Scope() : 'all';
    const baseKey = scope === 'mine' ? 'MY_AREAS_V2' : 'ALL';

    const ralList = ((typeof modalData !== 'undefined' && modalData && modalData.ral && modalData.ral[baseKey]) || []).filter(it => !it.assoc && !it.ralMae);
    const recList = (typeof modalData !== 'undefined' && modalData && modalData.rec && modalData.rec[baseKey]) || [];
    const qualList = (typeof modalData !== 'undefined' && modalData && modalData.ral && modalData.ral['Q:' + baseKey]) || [];

    let totalSla = 0, noPrazo = 0, vence30 = 0, fora = 0;
    /* v150: "no prazo agora" separado por tipo (RAL 6h / REC 4h) para o descritivo do Hero */
    const slaRal = { tot: 0, ok: 0 }, slaRec = { tot: 0, ok: 0 };
    const contar = (list, isRal) => {
      if (typeof calcSla !== 'function') return;
      const acc = isRal ? slaRal : slaRec;
      for (const it of list) {
        const s = calcSla(it.abertura, isRal);
        if (!s) continue;
        totalSla++; acc.tot++;
        if (s.remaining > 0) {
          noPrazo++; acc.ok++;
          if (s.remaining <= 30 * 60000) vence30++;
        } else {
          fora++;
        }
      }
    };
    contar(ralList, true);
    contar(recList, false);

    /* Ranking "Em alta agora": CFs com mais tickets abertos no escopo atual */
    const porCf = [];
    if (typeof REGIONS !== 'undefined' && typeof modalData !== 'undefined' && modalData) {
      for (const cfs of Object.values(REGIONS)) {
        for (const cf of Object.keys(cfs)) {
          if (scope === 'mine' && !areas.includes(cf)) continue;
          const r = ((modalData.ral && modalData.ral[cf]) || []).filter(it => !it.assoc && !it.ralMae).length;
          const c = (modalData.rec && modalData.rec[cf] || []).length;
          if (r + c > 0) {
            porCf.push({
              cf,
              nome: (typeof CF_NAMES !== 'undefined' && CF_NAMES[cf]) || '',
              ral: r,
              rec: c,
              total: r + c,
              crit: r >= 10 || c >= 10
            });
          }
        }
      }
    }
    porCf.sort((a, b) => (b.crit - a.crit) || (b.ral - a.ral) || (b.total - a.total));

    const novas = parseInt((document.getElementById('inbox-count') || {}).textContent, 10) || 0;
    const pct = totalSla > 0 ? Math.round((noPrazo / totalSla) * 100) : 100;

    /* v150: novas entradas (as mesmas de "Novas Entradas") para o letreiro do Hero
       v223: se não houver entradas recentes na fila, alimenta com os chamados abertos em tela */
    const _tkMap = (it, tk) => {
      const s = typeof calcSla === 'function' ? calcSla(it.abertura, tk === 'ral') : null;
      return {
        tk,
        ticket: it.ticket || 'N/D',
        sub: tk === 'ral'
          ? (it.designacao && it.designacao !== 'N/D' ? it.designacao : (it.extra || ''))
          : (it.extra && it.extra !== 'N/D' ? it.extra : (it.designacao || '')),
        cf: it.cfOrigem || '',
        ab: 1, id: 'a:' + tk + ':' + it.ticket,
        _rem: s ? s.remaining : Infinity
      };
    };
    const entradas = (typeof appState !== 'undefined' && Array.isArray(appState.inboxItems) ? appState.inboxItems : [])
      .map(it => ({
        tk: it.typeKey,
        ticket: it.ticket || 'N/D',
        sub: it.typeKey === 'ral'
          ? (it.designacao && it.designacao !== 'N/D' ? it.designacao : (it.extra || ''))
          : (it.extra && it.extra !== 'N/D' ? it.extra : (it.designacao || '')),
        cf: it.cfOrigem || '',
        id: 'n:' + it.typeKey + ':' + it.ticket
      }));
    /* v372: o que saiu da tela nas últimas 24h passa como encerrado */
    const encerrados = (typeof trashRecentes === 'function' ? trashRecentes(24 * 3600000, 30, scope === 'mine' ? areas : null) : []).map(e => ({
      tk: e.tk, fim: 1, id: 'f:' + e.id, lixo: e.id, ticket: e.item.ticket || 'N/D', cf: e.item.cfOrigem || '',
      sub: (e.tk === 'ral' ? [e.item.designacao, e.item.extra] : [e.item.extra, e.item.designacao]).find(x => x && x !== 'N/D') || '',
      hora: new Date(e.at).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
    }));
    const emTela = [
      ...ralList.map(it => _tkMap(it, 'ral')),
      ...recList.map(it => _tkMap(it, 'rec'))
    ].sort((a, b) => a._rem - b._rem).slice(0, 24);

    return {
      scope, baseKey,
      ral: ralList.length, rec: recList.length, qual: qualList.length,
      totalSla, pct, vence30, fora, novas,
      slaRal, slaRec, entradas, emTela, encerrados,
      top: porCf.slice(0, 3)
    };
  }

  function garantirHero() {
    let el = document.getElementById('nf-hero');
    if (el) {   /* já existe: garante os filhos fixos (DOM antigo em cache) */
      if (!document.getElementById('nf-hero-grid')) {
        const g = document.createElement('div'); g.id = 'nf-hero-grid'; g.className = 'nf-hero-grid';
        while (el.firstChild) g.appendChild(el.firstChild);
        el.appendChild(g);
      }
      if (!document.getElementById('nf-ticker')) {
        const t = document.createElement('div'); t.id = 'nf-ticker'; t.className = 'nf-ticker'; t.hidden = true;
        el.appendChild(t);
      }
      if (!document.getElementById('nf-hero-kpis')) {
        const k = document.createElement('div');
        k.id = 'nf-hero-kpis';
        k.className = 'nf-hero-kpis';
        k.setAttribute('aria-label', 'Resumo geral por escopo e região');
        k.hidden = true;
        const tickerEl = document.getElementById('nf-ticker');
        el.insertBefore(k, tickerEl || null);
      }
      return el;
    }
    const col = document.querySelector('.v2-dash-col');
    const grid = document.getElementById('main-grid');
    if (!col || !grid) return null;
    el = document.createElement('section');
    el.id = 'nf-hero';
    el.className = 'nf-hero';
    el.setAttribute('aria-label', 'Destaque operacional ao vivo');
    col.insertBefore(el, grid);

    /* v150/v221: filhos fixos — grade principal, faixa integrada de totais e letreiro */
    const gridWrap = document.createElement('div');
    gridWrap.id = 'nf-hero-grid';
    gridWrap.className = 'nf-hero-grid';
    const kpiSlot = document.createElement('div');
    kpiSlot.id = 'nf-hero-kpis';
    kpiSlot.className = 'nf-hero-kpis';
    kpiSlot.setAttribute('aria-label', 'Resumo geral por escopo e região');
    kpiSlot.hidden = true;
    const ticker = document.createElement('div');
    ticker.id = 'nf-ticker';
    ticker.className = 'nf-ticker';
    ticker.hidden = true;
    el.appendChild(gridWrap);
    el.appendChild(kpiSlot);
    el.appendChild(ticker);

    /* Delegação única de cliques no Hero (sem duplicar ouvintes a cada atualização) */
    el.addEventListener('click', e => {
      const btn = e.target.closest('[data-nf-act]');
      if (!btn) return;
      const act = btn.dataset.nfAct;
      try {
        if (act === 'open-modal') {
          const key = btn.dataset.nfKey || 'ALL';
          const isRal = btn.dataset.nfRal !== '0';
          const title = btn.dataset.nfTitle || 'Chamados';
          if (typeof openModal === 'function') openModal(key, isRal, title);
        } else if (act === 'tk-onoff') {
          const p = tkPref(); p.on = !p.on; tkSalvar(p);
          if (!p.on) { const bx = document.getElementById('nf-ticker'); if (bx) bx.classList.remove('nf-tk-paused'); }
          tkRedesenhar('tk-onoff');
        } else if (act === 'tk-vel') {
          const p = tkPref(); const i = TK_VEL.findIndex(v => v.k === p.vel);
          p.vel = TK_VEL[(i + 1) % TK_VEL.length].k; tkSalvar(p); tkRedesenhar('tk-vel');
        } else if (act === 'tk-toggle') {
          const box = document.getElementById('nf-ticker');
          if (box) {
            const p = box.classList.toggle('nf-tk-paused');
            btn.setAttribute('aria-pressed', p);
            btn.textContent = p ? '▶' : '⏸';
            const lbl = p ? 'Retomar o letreiro' : 'Pausar o letreiro';
            btn.title = lbl; btn.setAttribute('aria-label', lbl);
          }
        }
        else if (act === 'dobra') alternarDobra();
        else if (act === 'lixeira' && typeof openTrash === 'function') openTrash();
        else if (act === 'enderecos' && typeof openNodes === 'function') openNodes(btn);
        else if (act === 'torpedos' && typeof openTorpedos === 'function') openTorpedos();
        else if (act === 'mascaras' && typeof openMascaras === 'function') openMascaras();
        else if (act === 'scripts' && typeof openScripts === 'function') openScripts();
        else if (act === 'siglas' && typeof openSiglas === 'function') openSiglas();
        else if (act === 'areas' && typeof openSettings === 'function') openSettings(btn);
        else if (act === 'escala' && typeof openEscala === 'function') openEscala();
        else if (act === 'inbox') {
          abrirEntradas(btn);
        }
        else if (act === 'clima' && typeof SirClima !== 'undefined') {
          SirClima.atualizar();
        }
      } catch (err) { console.warn('netflix act', err); }
    });
    ligarCliqueLetreiro(el);
    return el;
  }

  function integrarKpis(el) {
    const grid = document.getElementById('main-grid');
    if (!grid) return;
    const slot = el ? document.getElementById('nf-hero-kpis') : null;
    const kpis = (slot && slot.querySelector(':scope > .v2-kpis')) || grid.querySelector(':scope > .v2-kpis');
    if (!kpis) { if (slot) slot.hidden = true; return; }
    if (ligado() && slot && el && !el.hidden) {
      slot.hidden = false;
      if (kpis.parentNode !== slot) slot.appendChild(kpis);
    } else {
      if (slot) slot.hidden = true;
      const regs = grid.querySelector(':scope > .v2-regions');
      if (kpis.parentNode !== grid) grid.insertBefore(kpis, regs || grid.firstChild);
    }
  }

  /* v324: o destaque nunca diz "estável"/"ao vivo" sem dados recentes.
     Vale o mais novo entre a última mudança dos dados e o último envio do coletor. */
  const NF_VELHO_MS = 25 * 60000;   /* mesmo limite do servidor para "coletor parado" */
  function nfDados() {
    const ds = appState.dataSource;
    const col = typeof _colDevStatus !== 'undefined' && _colDevStatus && _colDevStatus.coletor;
    const at = Math.max((ds && ds.at) || 0, (ds && col && Date.parse(col.ultimoEnvio)) || 0,
      (ds && !ds.at && typeof _staleGh !== 'undefined' && _staleGh.at) || 0);
    if (!ds) return { ok: false, at: 0, vazio: true };
    if (!appState.isOffline && at && Date.now() - at < NF_VELHO_MS) return { ok: true, at };
    const quando = at ? new Date(at).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }).replace(',', ' às') : '';
    return { ok: false, at, quando };
  }
  function renderHero() {
    const existing = document.getElementById('nf-hero');
    if (typeof sirPreviaAplicar === 'function') sirPreviaAplicar();
    if (!ligado()) {
      if (existing) existing.hidden = true;
      integrarKpis(existing);
      posicionarHero(existing);
      return;
    }
    const el = garantirHero();
    if (!el) return;
    el.hidden = false;
    posicionarHero(el);

    const d = calcularResumo();
    const critico = d.top[0] && d.top[0].crit;
    el.classList.toggle('nf-hero-crit', !!(critico || d.fora > 0));

    const escopoLbl = d.scope === 'mine' ? 'MINHAS ÁREAS' : 'TODAS AS ÁREAS';
    const dados = nfDados();
    const titulo = !dados.ok && d.ral + d.rec === 0
      ? (dados.vazio ? 'Aguardando os primeiros dados' : dados.quando ? `Sem dados novos desde ${dados.quando}` : 'Sem dados do SIR')
      : critico
      ? `Destaque crítico: ${d.top[0].cf} · ${d.top[0].ral} RAL e ${d.top[0].rec} REC`
      : (d.ral + d.rec > 0
          ? `${d.ral} RAL · ${d.rec} REC em tela`
          : 'Operação estável · nenhum chamado aberto');

    const sub = !dados.ok
      ? (dados.vazio ? 'Ainda não dá para dizer se há chamados abertos.'
        : `${dados.quando && d.ral + d.rec > 0 ? `Dados de ${dados.quando}. ` : ''}Pode haver chamados novos que não aparecem aqui.`)
      : critico
      ? `${d.top[0].nome ? d.top[0].nome + ' — ' : ''}${d.ral} RAL e ${d.rec} REC no total (${escopoLbl.toLowerCase()}).`
      : `Acompanhamento em tempo real do COP REDE Fibra RJ/ES (${escopoLbl.toLowerCase()}).`;

    const matchCls = d.pct < 75 ? 'crit' : d.pct < 90 ? 'warn' : '';
    const matchTxt = d.totalSla > 0 ? `${d.pct}% no prazo` : 'Sem prazo ativo';

    /* v150: "no prazo agora" por tipo (igual aos medidores), dentro do descritivo */
    const slaItem = (nome, prazo, c) => {
      if (!c.tot) return '';
      const pc = Math.round(c.ok / c.tot * 100);
      const cls = pc >= 90 ? 'ok' : pc >= 60 ? 'warn' : 'crit';
      return `<span class="nf-sla-item">
        <span class="nf-sla-pct nf-sla-${cls}">${pc}%</span>
        <span class="nf-sla-txt"><b>${nome} no prazo</b><small>${c.ok} de ${c.tot} · prazo ${prazo}</small></span>
      </span>`;
    };
    const slaHTML = (d.slaRal.tot || d.slaRec.tot)
      ? `<div class="nf-hero-sla" aria-label="Tickets no prazo agora">
           ${slaItem('RAL', '6h', d.slaRal)}${slaItem('REC', '4h', d.slaRec)}
         </div>`
      : '';

    /* Botão principal: abre a área crítica ou a lista principal do escopo */
    const playKey = critico ? d.top[0].cf : d.baseKey;
    const playIsRal = critico ? (d.top[0].ral >= d.top[0].rec) : (d.ral > 0 || d.rec === 0);
    const playTitle = critico
      ? (typeof listTitle === 'function' ? listTitle(playIsRal ? 'ral' : 'rec', playKey) : `${playIsRal ? 'RAL' : 'REC'} · ${playKey}`)
      : (typeof listTitle === 'function' ? listTitle(playIsRal ? 'ral' : 'rec', playKey) : `${playIsRal ? 'RAL' : 'REC'} · ${escopoLbl}`);
    const playLabel = critico ? `Abrir ${d.top[0].cf}` : `Ver ${playIsRal ? 'RAL' : 'REC'}`;

    const topHTML = d.top.length
      ? d.top.map((item, idx) => {
          const isRal = item.ral >= item.rec;
          const tit = typeof listTitle === 'function'
            ? listTitle(isRal ? 'ral' : 'rec', item.cf)
            : `${isRal ? 'RAL' : 'REC'} · ${item.cf}`;
          return `<button type="button" class="nf-top-item" data-nf-act="open-modal" data-nf-key="${esc(item.cf)}" data-nf-ral="${isRal ? '1' : '0'}" data-nf-title="${esc(tit)}" title="Abrir tickets de ${esc(item.cf)}">
            <span class="nf-top-rank" aria-hidden="true">${idx + 1}</span>
            <span class="nf-top-info">
              <span class="nf-top-cf">${esc(item.cf)}</span>
              <span class="nf-top-name">${esc(item.nome || 'Centro de Fusão')}</span>
            </span>
            <span class="nf-top-nums"><span class="${item.ral >= 10 ? 'crit' : ''}">${item.ral}</span>/<span class="${item.rec >= 10 ? 'crit' : ''}">${item.rec}</span></span>
          </button>`;
        }).join('')
      : '<div class="nf-top-empty">Nenhuma área com tickets no momento.</div>';

    const climaHTML = typeof SirClima !== 'undefined' ? SirClima.renderPillHTML() : '';

    const gridWrap = document.getElementById('nf-hero-grid') || el;
    gridWrap.innerHTML = `
      <div class="nf-hero-main">
        <div class="nf-eyebrow">
          <span class="nf-n-mark" aria-hidden="true">S</span>
          <span>COP REDE FIBRA · ${esc(escopoLbl)}</span>
          ${dados.ok ? '<span class="nf-live-pill">AO VIVO</span>' : `<span class="nf-live-pill nf-live-off">${dados.vazio ? 'AGUARDANDO' : 'DESATUALIZADO'}</span>`}
        </div>
        <h2 class="nf-hero-title">${esc(titulo)}</h2>
        <p class="nf-hero-sub">${esc(sub)}</p>
        ${slaHTML}
        <div class="nf-hero-meta">
          <span id="nf-clima-slot" class="nf-clima-slot">${climaHTML}</span>
          <span class="nf-match ${matchCls}">${esc(matchTxt)}</span>
          <span class="nf-tag">RAL 6H</span>
          <span class="nf-tag">REC 4H</span>
          ${d.qual > 0 ? `<span class="nf-tag">${d.qual} QUAL</span>` : ''}
          ${d.vence30 > 0 ? `<span class="nf-tag warn">${d.vence30} vencem &lt; 30m</span>` : ''}
          ${d.fora > 0 ? `<span class="nf-tag crit">${d.fora} fora do prazo</span>` : ''}
          ${d.novas > 0 ? `<button type="button" class="nf-tag crit" data-nf-act="inbox" title="Abrir Novas Entradas">${d.novas} nova${d.novas > 1 ? 's' : ''}</button>` : ''}
        </div>
        <div class="nf-hero-actions">
          <div class="nf-hero-primary">
            <button type="button" class="nf-btn-play" data-nf-act="open-modal" data-nf-key="${esc(playKey)}" data-nf-ral="${playIsRal ? '1' : '0'}" data-nf-title="${esc(playTitle)}">
              <span aria-hidden="true">▶</span> ${esc(playLabel)}
            </button>
            <button type="button" class="nf-btn-end" data-nf-act="enderecos" title="Buscar endereço de node ou sigla">
              <span class="nf-end-base" aria-hidden="true"></span>
              <span class="nf-end-face"><svg class="nf-end-pino" viewBox="0 0 24 31" aria-hidden="true"><defs><radialGradient id="nf-pino-g" cx="35%" cy="24%" r="80%"><stop offset="0" stop-color="#FFC9B0"/><stop offset=".38" stop-color="#FF6B45"/><stop offset="1" stop-color="#B3261A"/></radialGradient></defs><ellipse cx="12" cy="29" rx="5.5" ry="1.7" fill="#04163F" opacity=".5"/><path d="M12 28C8.6 21.6 2.8 17.4 2.8 11a9.2 9.2 0 0 1 18.4 0c0 6.4-5.8 10.6-9.2 17Z" fill="url(#nf-pino-g)"/><circle cx="12" cy="11" r="3.7" fill="#fff"/></svg><span class="nf-end-txt">Endereços</span></span>
            </button>
            <button type="button" class="nf-btn-end nf-btn-areas" data-nf-act="areas" title="Escolher as áreas que você monitora">
              <span class="nf-end-base" aria-hidden="true"></span>
              <span class="nf-end-face"><svg class="nf-end-pino nf-end-camadas" viewBox="0 0 28 28" aria-hidden="true"><path class="c3" d="M14 25.5 2.5 19.6 14 13.7l11.5 5.9Z" fill="#0B4F47"/><path class="c2" d="M14 20.2 2.5 14.3 14 8.4l11.5 5.9Z" fill="#5EEAD4"/><path class="c1" d="M14 14.6 2.5 8.7 14 2.8l11.5 5.9Z" fill="#FFFFFF"/><path class="c1" d="m9.6 8.7 3.2 1.8 5.6-3.3" fill="none" stroke="#0F766E" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg><span class="nf-end-txt">Minhas Áreas</span></span>
            </button>
            <button type="button" class="nf-btn-end nf-btn-escala" data-nf-act="escala" title="Escala dos técnicos">
              <span class="nf-end-base" aria-hidden="true"></span>
              <span class="nf-end-face"><svg class="nf-end-pino nf-end-cal" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4.5" width="18" height="16.5" rx="3"/><path d="M3 9.5h18M8 2.5v4M16 2.5v4"/><path d="M8 14h2M14 14h2M8 17.5h2" stroke="#5EEAD4"/></svg><span class="nf-end-txt">Escala</span></span>
            </button>
          </div>
        </div>
      </div>
      <div class="nf-hero-top" aria-label="Áreas com mais chamados agora">
        <div class="nf-top-hd"><span>Em alta agora</span><b>TOP ${Math.max(1, d.top.length)}</b></div>
        <div class="nf-top-list">${topHTML}</div>
      </div>`;

    aplicarDobra(el);
    renderTicker(d.entradas, { fallback: d.emTela, encerrados: d.encerrados, totalAbertos: d.ral + d.rec, playKey, playIsRal, playTitle });
    integrarKpis(el);
  }

  /* ── v372: tocar num chamado do letreiro abre direto nele, pausado ou passando ──
     Vale o chamado que estava sob o dedo ao encostar: ao soltar, a faixa já andou. */
  let _tkItens = new Map(), _tkAlvo = null;
  function ligarCliqueLetreiro(el) {
    const noLetreiro = e => e.target.closest && e.target.closest('.nf-tk-viewport');
    el.addEventListener('pointerdown', e => {
      const b = noLetreiro(e) && e.target.closest('[data-tk-id]');
      _tkAlvo = b && !e.button ? { id: b.dataset.tkId, x: e.clientX, y: e.clientY, at: Date.now() } : null;
    });
    el.addEventListener('click', e => {
      const vp = noLetreiro(e); if (!vp) return;
      const a = _tkAlvo; _tkAlvo = null;
      const b = e.target.closest('[data-tk-id]');
      if (e.detail && a && Math.hypot(e.clientX - a.x, e.clientY - a.y) > 14) return;   /* arrastou: não é toque */
      const x = _tkItens.get(e.detail && a && Date.now() - a.at < 1500 ? a.id : b ? b.dataset.tkId : '');
      if (!x) return;
      if (x.fim) { if (typeof openTrashTicket === 'function') openTrashTicket(x.lixo); }
      else if (typeof notifyOpenTicket === 'function') notifyOpenTicket(x.cf, x.tk, x.ticket);
    });
    /* pelo teclado o item focado rola para dentro da faixa; ao sair, ela volta ao começo */
    el.addEventListener('focusout', e => { const vp = noLetreiro(e); if (vp && !vp.contains(e.relatedTarget)) vp.scrollLeft = 0; });
  }

  /* ── v372: a faixa do destaque recolhe e abre; recolhida, fica só o letreiro, maior (salvo no aparelho) ── */
  const LS_DOBRA = 'sir_destaque_recolhido_v1';
  let _dobra = null;
  function dobrada() {
    if (_dobra === null) { try { _dobra = localStorage.getItem(LS_DOBRA) === '1'; } catch (e) { _dobra = false; } }
    return _dobra;
  }
  function aplicarDobra(el) {
    el.classList.toggle('nf-hero-recolhido', dobrada());
    document.body.classList.toggle('nf-destaque-recolhido', dobrada());
  }
  const botaoDobra = r => `<button type="button" class="nf-tk-dobra" data-nf-act="dobra" aria-expanded="${!r}" title="${r ? 'Abrir a faixa do topo' : 'Recolher a faixa do topo'}" aria-label="${r ? 'Abrir a faixa do topo' : 'Recolher a faixa do topo'}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${r ? 'm6 9 6 6 6-6' : 'm6 15 6-6 6 6'}"/></svg><span class="nf-tk-ctl-txt">${r ? 'Abrir' : 'Recolher'}</span></button>`;
  function alternarDobra() {
    const el = document.getElementById('nf-hero'); if (!el) return;
    const antes = el.offsetHeight;
    _dobra = !dobrada();
    try { localStorage.setItem(LS_DOBRA, _dobra ? '1' : '0'); } catch (e) { window._sirIgnora?.(e, 'netflix:dobra'); }
    renderHero();
    const b = el.querySelector('[data-nf-act="dobra"]'); if (b) b.focus({ preventScroll: true });
    const fim = () => { if (typeof sirFitTela === 'function') sirFitTela(); window.dispatchEvent(new Event('resize')); };
    const depois = el.offsetHeight;
    if (!el.animate || matchMedia('(prefers-reduced-motion: reduce)').matches || Math.abs(depois - antes) < 4) { fim(); return; }
    el.animate([{ height: antes + 'px', minHeight: '0px', overflow: 'hidden' }, { height: depois + 'px', minHeight: '0px', overflow: 'hidden' }], { duration: 340, easing: 'cubic-bezier(.2,.8,.2,1)' }).onfinish = fim;
  }

  /* ── v150: Letreiro das novas entradas (corre da direita para a esquerda) ──
     Atualizado só quando a lista muda, para o movimento não reiniciar a cada
     atualização do painel. Informa o nº da RAL/REC, a designação e o CF.
     v223: sempre visível no Hero — usa os chamados em tela quando não há novas entradas. */
  let _tickSig = null, _tickLast = [], _tickOpts = {};
  /* v156: letreiro ligado/desligado e velocidade (salvos no aparelho) */
  const LS_TK = 'sir_letreiro_v1';
  /* v271: velocidade em pixels por segundo (antes era por item: listas longas aceleravam e o laço "pulava") */
  const TK_VEL = [
    { k: 'lento',   nome: 'Bem devagar', seg: 18, px: 26 },
    { k: 'devagar', nome: 'Devagar',     seg: 14, px: 36 },
    { k: 'mod',     nome: 'Moderado',    seg: 10, px: 50 }
  ];
  /* v271: fase do letreiro guardada entre redesenhos — a lista muda e o texto continua de onde estava */
  let _tkT0 = 0, _tkDur = 0;
  function tkAjustar(track, vel) {
    requestAnimationFrame(() => {
      const run = track.firstElementChild;
      const w = run ? run.getBoundingClientRect().width : 0;
      if (!w) return;
      const dur = Math.max(6, w / vel.px);
      const agora = performance.now();
      const frac = _tkDur && _tkT0 ? (((agora - _tkT0) / 1000) % _tkDur) / _tkDur : 0;
      _tkDur = dur; _tkT0 = agora - frac * dur * 1000;
      track.style.setProperty('--nf-tk-dur', dur.toFixed(2) + 's');
      track.style.animationDelay = `-${(frac * dur).toFixed(2)}s`;
      track.classList.add('nf-tk-pronto');
    });
  }
  const tkPrevia = () => typeof sirPrevia !== 'function' || sirPrevia();
  function tkPref() {
    if (!tkPrevia()) return { on: true, vel: 'mod', fixo: true };   /* fora da prévia: como na v155 */
    let p = {};
    try { p = JSON.parse(localStorage.getItem(LS_TK) || '{}') || {}; } catch (e) { p = {}; }
    return { on: p.on !== false, vel: TK_VEL.some(v => v.k === p.vel) ? p.vel : 'mod' };
  }
  function tkSalvar(p) { try { localStorage.setItem(LS_TK, JSON.stringify(p)); } catch (e) { window._sirIgnora?.(e, 'netflix:380'); } }
  function tkRedesenhar(focoAct) {
    _tickSig = null;
    renderTicker(_tickLast, _tickOpts);
    if (focoAct) { const b = document.querySelector(`#nf-ticker [data-nf-act="${focoAct}"]`); if (b) b.focus({ preventScroll: true }); }
  }
  function renderTicker(entradas, opts) {
    const box = document.getElementById('nf-ticker');
    if (!box) return;
    _tickOpts = opts || _tickOpts || {};
    const novas = Array.isArray(entradas) ? entradas : [];
    const fallback = Array.isArray(_tickOpts.fallback) ? _tickOpts.fallback : [];
    const usandoAbertos = novas.length === 0 && fallback.length > 0;
    const fins = Array.isArray(_tickOpts.encerrados) ? _tickOpts.encerrados : [];
    const base = novas.length ? novas : fallback;
    /* alterna aberto e encerrado, para nenhum dos dois esperar a volta inteira */
    const lista = [];
    for (let i = 0; i < Math.max(base.length, fins.length); i++) { if (base[i]) lista.push(base[i]); if (fins[i]) lista.push(fins[i]); }
    const soFins = !base.length && fins.length > 0, recolhida = dobrada();
    _tickLast = novas;

    const pref = tkPref();
    const vel = TK_VEL.find(v => v.k === pref.vel) || TK_VEL[2];
    const mode = novas.length ? 'n' : (fallback.length ? 'a' : 'v');
    const dados = nfDados();
    const sig = (dados.ok ? '' : 'x' + (dados.at || 0)) + mode + ':' + (pref.fixo ? 'f' : '') + (pref.on ? '1' : '0') + vel.k + (recolhida ? 'r' : '') + '#' + lista.map(e => e.id).join('|') + '#' + (_tickOpts.totalAbertos || 0);
    if (sig === _tickSig && !box.hidden) return;   /* nada mudou: deixa correndo */
    _tickSig = sig;
    box.hidden = false;

    if (!lista.length) {
      box.classList.remove('nf-tk-off');
      box.innerHTML = `
      <button type="button" class="nf-tk-label" data-nf-act="inbox" title="Abrir novas entradas" aria-label="Novas entradas: 0">
        <span class="nf-tk-live${dados.ok ? ' nf-tk-live-ok' : ''}" aria-hidden="true"></span><span class="nf-tk-lbl-txt">Novas entradas</span>
        <span class="nf-tk-count">0</span>
      </button>
      <div class="nf-tk-viewport nf-tk-parado"><span class="nf-tk-msg">${dados.ok ? 'Operação estável · aguardando novas entradas' : dados.vazio ? 'Aguardando os primeiros dados' : 'Sem dados novos' + (dados.quando ? ' desde ' + dados.quando : '')}</span></div>
      <button type="button" class="nf-tk-all" data-nf-act="inbox" title="Abrir a lista de novas entradas">Ver todas</button>${botaoDobra(recolhida)}`;
      return;
    }

    _tkItens = new Map(lista.map(e => [e.id, e]));
    const rotulo = e => (e.fim ? `${e.tk.toUpperCase()} encerrada` : e.ab ? e.tk.toUpperCase() : e.tk === 'ral' ? 'RAL aberta' : 'REC nova');
    const item = (e, copia) => `<li class="nf-tk-item${e.fim ? ' nf-tk-fim' : ''}"><button type="button" class="nf-tk-ir" data-tk-id="${esc(e.id)}"${copia ? ' tabindex="-1"' : ''} title="Abrir ${esc(e.ticket)}">
        <span class="nf-tk-dot nf-tk-${e.tk}" aria-hidden="true"></span>
        <b class="nf-tk-tipo">${rotulo(e)}</b>
        <span class="nf-tk-num">${esc(e.ticket)}</span>
        ${e.cf ? `<span class="nf-tk-cf">${esc(e.cf)}</span>` : ''}
        ${e.sub ? `<span class="nf-tk-sub">${esc(e.sub)}</span>` : ''}
        ${e.hora ? `<span class="nf-tk-hora">às ${esc(e.hora)}</span>` : ''}
      </button></li>`;
    const seq = lista.map(e => item(e)).join(''), seq2 = lista.map(e => item(e, true)).join('');
    /* a faixa é duplicada para o laço ficar contínuo; velocidade acompanha a quantidade */
    const dur = Math.min(vel.seg * 18, Math.max(Math.round(vel.seg * 3.4), lista.length * vel.seg));
    const n = usandoAbertos ? (_tickOpts.totalAbertos || base.length) : soFins ? fins.length : base.length;
    const lblTxt = soFins ? 'Encerradas em 24h' : usandoAbertos ? 'Em tela' : 'Novas entradas';
    const dotCls = usandoAbertos || soFins ? 'nf-tk-live nf-tk-live-ok' : 'nf-tk-live';
    const actAttrs = usandoAbertos
      ? `data-nf-act="open-modal" data-nf-key="${esc(_tickOpts.playKey || 'ALL')}" data-nf-ral="${_tickOpts.playIsRal === false ? '0' : '1'}" data-nf-title="${esc(_tickOpts.playTitle || 'Chamados em tela')}"`
      : soFins ? 'data-nf-act="lixeira"' : `data-nf-act="inbox"`;

    const paused = box.classList.contains('nf-tk-paused');
    box.classList.toggle('nf-tk-off', !pref.on);
    const iVel = TK_VEL.indexOf(vel);
    const proxVel = TK_VEL[(iVel + 1) % TK_VEL.length];
    const ctrl = pref.fixo ? '' : `
      <button type="button" class="nf-tk-onoff" data-nf-act="tk-onoff" aria-pressed="${pref.on}"
        title="${pref.on ? 'Desligar o letreiro' : 'Ligar o letreiro'}" aria-label="Letreiro ${pref.on ? 'ligado' : 'desligado'} — ${pref.on ? 'desligar' : 'ligar'}">
        <span class="nf-tk-sw" aria-hidden="true"></span><span class="nf-tk-ctl-txt">Letreiro</span>
      </button>
      ${pref.on ? `<button type="button" class="nf-tk-vel" data-nf-act="tk-vel" data-vel="${iVel}"
        title="Velocidade: ${vel.nome} (clique para ${proxVel.nome.toLowerCase()})" aria-label="Velocidade do letreiro: ${vel.nome}. Mudar para ${proxVel.nome}">
        <span class="nf-tk-vel-ico" aria-hidden="true"><i></i><i></i><i></i></span><span class="nf-tk-ctl-txt">${vel.nome}</span>
      </button>` : ''}`;
    if (!pref.on) {
      box.innerHTML = `
      <button type="button" class="nf-tk-label" ${actAttrs} title="Ver lista (${lblTxt})" aria-label="${lblTxt}: ${n}. Ver todas">
        <span class="${dotCls}" aria-hidden="true"></span><span class="nf-tk-lbl-txt">${lblTxt}</span>
        <span class="nf-tk-count">${n}</span>
      </button>
      <div class="nf-tk-viewport nf-tk-parado"><span class="nf-tk-msg">Letreiro desligado · ${n} ${soFins ? (n === 1 ? 'encerrada' : 'encerradas') : usandoAbertos ? (n === 1 ? 'chamado aberto' : 'chamados abertos') : (n === 1 ? 'nova entrada' : 'novas entradas')}</span></div>
      ${ctrl}
      <button type="button" class="nf-tk-all" ${actAttrs} title="Abrir a lista completa">Ver todas</button>${botaoDobra(recolhida)}`;
      return;
    }
    box.innerHTML = `
      <button type="button" class="nf-tk-label" ${actAttrs} title="Ver lista (${lblTxt})" aria-label="${lblTxt}: ${n}. Ver todas">
        <span class="${dotCls}" aria-hidden="true"></span><span class="nf-tk-lbl-txt">${lblTxt}</span>
        <span class="nf-tk-count">${n}</span>
      </button>
      <button type="button" class="nf-tk-pause" data-nf-act="tk-toggle" aria-pressed="${paused}" title="${paused ? 'Retomar o letreiro' : 'Pausar o letreiro'}" aria-label="${paused ? 'Retomar o letreiro' : 'Pausar o letreiro'}">${paused ? '▶' : '⏸'}</button>
      <div class="nf-tk-viewport" tabindex="0" role="region" aria-label="${lblTxt} passando — ${n} no total; use Ver todas para a lista completa">
        <div class="nf-tk-track" style="--nf-tk-dur:${dur}s${_tkDur && _tkT0 ? `;animation-delay:-${(((performance.now() - _tkT0) / 1000) % _tkDur).toFixed(2)}s` : ''}">
          <ul class="nf-tk-run" role="list" aria-label="${lblTxt}">${seq}</ul>
          <ul class="nf-tk-run" role="list" aria-hidden="true">${seq2}</ul>
        </div>
      </div>
      ${ctrl}
      <button type="button" class="nf-tk-all" ${actAttrs} title="Abrir a lista completa">Ver todas</button>${botaoDobra(recolhida)}`;
    const trk = box.querySelector('.nf-tk-track');
    if (trk && typeof SIR_RECURSOS !== 'undefined' && SIR_RECURSOS) tkAjustar(trk, vel);   /* v272: novo letreiro (v296: nas duas versões) */
  }

  /* ── Carrossel horizontal estilo Netflix no computador (v95) ── */
  function atualizarSetas(body, tiles) {
    const prev = body.querySelector(':scope > .nf-rail-prev');
    const next = body.querySelector(':scope > .nf-rail-next');
    if (!prev || !next) return;
    if (!ligado() || window.innerWidth <= 640) {
      prev.hidden = true; next.hidden = true;
      return;
    }
    const max = tiles.scrollWidth - tiles.clientWidth;
    prev.hidden = !(max > 4 && tiles.scrollLeft > 4);
    next.hidden = !(max > 4 && tiles.scrollLeft < max - 4);
  }

  function setupRails() {
    const bodies = document.querySelectorAll('#main-grid .v2-region-body');
    bodies.forEach(body => {
      const tiles = body.querySelector(':scope > .v2-tiles');
      if (!tiles) return;
      let prev = body.querySelector(':scope > .nf-rail-prev');
      let next = body.querySelector(':scope > .nf-rail-next');
      if (!prev) {
        prev = document.createElement('button');
        prev.type = 'button';
        prev.className = 'nf-rail-btn nf-rail-prev';
        prev.setAttribute('aria-label', 'Rolar áreas para a esquerda');
        prev.textContent = '‹';
        prev.addEventListener('click', () => {
          const step = Math.max(244, Math.floor(tiles.clientWidth * 0.78));
          tiles.scrollBy({ left: -step, behavior: 'smooth' });
        });
        body.appendChild(prev);
      }
      if (!next) {
        next = document.createElement('button');
        next.type = 'button';
        next.className = 'nf-rail-btn nf-rail-next';
        next.setAttribute('aria-label', 'Rolar áreas para a direita');
        next.textContent = '›';
        next.addEventListener('click', () => {
          const step = Math.max(244, Math.floor(tiles.clientWidth * 0.78));
          tiles.scrollBy({ left: step, behavior: 'smooth' });
        });
        body.appendChild(next);
      }
      if (!tiles._nfRailBound) {
        tiles._nfRailBound = true;
        tiles.addEventListener('scroll', () => atualizarSetas(body, tiles), { passive: true });
      }
      atualizarSetas(body, tiles);
    });
  }

  /* Transição da barra superior ao rolar (estilo Netflix) */
  let _scrollTick = false;
  window.addEventListener('scroll', () => {
    if (_scrollTick) return;
    _scrollTick = true;
    requestAnimationFrame(() => {
      _scrollTick = false;
      document.body.classList.toggle('nf-scrolled', ligado() && window.scrollY > 12);
    });
  }, { passive: true });
  let _resizeTick = false;
  window.addEventListener('resize', () => {
    if (_resizeTick) return;
    _resizeTick = true;
    requestAnimationFrame(() => {
      _resizeTick = false;
      try { setupRails(); } catch (e) { window._sirIgnora?.(e, 'netflix:521'); }
    });
  }, { passive: true });

  /* Engancha sem interferir na renderização original */
  if (typeof renderDashboardV2 === 'function') {
    const _orig = renderDashboardV2;
    renderDashboardV2 = function () {
      const r = _orig.apply(this, arguments);
      try { renderHero(); setupRails(); requestAnimationFrame(() => { try { setupRails(); } catch (e) { window._sirIgnora?.(e, 'netflix:530'); } }); } catch (e) { console.warn('netflix hero', e); }
      return r;
    };
  }
  if (typeof toggleV2Tile === 'function') {
    const _tv = toggleV2Tile;
    toggleV2Tile = function () {
      const r = _tv.apply(this, arguments);
      setTimeout(() => { try { setupRails(); } catch (e) { window._sirIgnora?.(e, 'netflix:538'); } }, 40);
      return r;
    };
  }
  if (typeof renderInbox === 'function') {
    const _ri = renderInbox;
    renderInbox = function () {
      const r = _ri.apply(this, arguments);
      try { renderHero(); } catch (e) { window._sirIgnora?.(e, 'netflix:546'); }
      return r;
    };
  }
  document.addEventListener('sir-recursos', e => {
    if (!e.detail || e.detail.id === 'netflix') {
      document.body.classList.toggle('nf-scrolled', ligado() && window.scrollY > 12);
      try { renderHero(); setupRails(); } catch (err) { window._sirIgnora?.(err, 'netflix:553'); }
    }
  });
  document.addEventListener('DOMContentLoaded', () => {
    try { renderHero(); setupRails(); } catch (e) { window._sirIgnora?.(e, 'netflix:557'); }
  });
  /* v324: redesenha só quando os dados passam de recentes para parados (ou voltam) */
  let _nfDadosSig = '';
  window.SirDados = nfDados;   /* v325: a fila usa a mesma regra */
  const nfConferirDados = () => {
    const x = nfDados(), sig = `${x.ok}|${x.ok ? '' : x.at}`;
    if (sig === _nfDadosSig) return;
    _nfDadosSig = sig;
    try { renderHero(); setupRails(); } catch (e) { window._sirIgnora?.(e, 'netflix:dados'); }
  };
  document.addEventListener('sir-coletor-status', nfConferirDados);
  document.addEventListener('DOMContentLoaded', () => {
    setInterval(() => { if (!document.hidden) nfConferirDados(); }, 60000);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) nfConferirDados(); });
  });

  /* API pública mínima (usada pelos ganchos acima e por verificações) */
  window.SirNetflix = { renderHero, renderTicker, calcularResumo, abrirEntradas, fecharEntradas,
    inboxOculta: () => document.body.classList.contains('nf-hero-largo') && !document.body.classList.contains('nf-entradas-aberto') };
})();
