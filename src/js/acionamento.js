/* ══════════════════════════════════════════════════════════════
   v380 — Acionamento: escolher o técnico de plantão do dia para o ticket
   - Botão "Acionamento" em cada ticket. Lista os técnicos de plantão de HOJE
     na área do ticket (escala, op 'hoje'). A ordem da seleção define o papel:
     1º = técnico principal (acionado), 2º em diante = apoio.
   - A marcação aparece no próprio ticket: "TÉCNICO X ACIONADO" e "Y de apoio".
   - v383: visível para toda a equipe; a marcação fica salva no servidor (SIR_KV, chave acion:<ticket>).
   ══════════════════════════════════════════════════════════════ */
(function () {
  const LS_KEY = 'sir_acionamento_v1';
  const TURNOS_PLANTAO = ['M', 'T', 'N', 'P', 'TR'];

  const pode = () => true;
  let mapa = null;            /* cópia do servidor: identidade → [{id,nome}] */
  let carregado = false, carregando = false;
  const ler = () => {
    if (mapa) return mapa;
    try { return JSON.parse(localStorage.getItem(LS_KEY) || '{}') || {}; } catch (e) { window._sirIgnora?.(e, 'acion:ler'); return {}; }
  };
  const salvarLocal = m => { try { localStorage.setItem(LS_KEY, JSON.stringify(m)); } catch (e) { window._sirIgnora?.(e, 'acion:salvar'); } };
  const esc = s => (typeof escapeHtml === 'function' ? escapeHtml(s) : String(s || ''));
  const primeiroNome = n => String(n || '').trim().split(/\s+/).slice(0, 2).join(' ');

  /* ── Marcação no ticket ── */
  function marcacaoHTML(identity) {
    if (!carregado && !carregando) carregarMapa();
    const lista = (ler()[identity] || []).filter(x => x && x.nome);
    if (!lista.length) return '';
    const [p, ...ap] = lista;
    return `<div class="tk-acion">
      <span class="tk-acion-tit">Técnico ${esc(primeiroNome(p.nome))} acionado</span>
      ${ap.length ? `<span class="tk-acion-apoio">${esc(ap.map(a => primeiroNome(a.nome)).join(', '))} de apoio</span>` : ''}
    </div>`;
  }
  function botaoHTML(identity) {
    if (!pode()) return '';
    return `<button type="button" class="btn-acionar" data-acion-id="${esc(identity)}" onclick="abrirAcionamento(this)" title="Acionar técnico de plantão">Acionamento</button>`;
  }

  /* ── Dados de hoje (escala) ── */
  function sessaoBase() {
    const base = typeof SIR_PUSH_URL === 'string' && SIR_PUSH_URL ? SIR_PUSH_URL.replace(/\/+$/, '') : '';
    const s = typeof sirSessao === 'function' ? sirSessao() : null;
    return base && s && s.token ? { base, token: s.token } : null;
  }

  /* ── Servidor: a marcação é a mesma para toda a equipe ── */
  async function carregarMapa() {
    const ses = sessaoBase(); if (!ses) return;
    carregando = true;
    try {
      const r = await fetch(ses.base + '/acionamento', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key: ses.token, op: 'todos' })
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok || !j.ok) return;
      const antes = Object.keys(ler());
      mapa = j.mapa || {};
      carregado = true;
      salvarLocal(mapa);
      const tocar = new Set([...antes, ...Object.keys(mapa)]);
      if (typeof window.acionadoCampoAtualizar === 'function') window.acionadoCampoAtualizar();
      document.querySelectorAll('tr.ticket-row[data-identity]').forEach(row => {
        if (tocar.has(row.dataset.identity)) refazerTicket(row.dataset.identity);
      });
    } catch (e) { window._sirIgnora?.(e, 'acion:carregar'); }
    finally { carregando = false; }
  }
  async function gravarServidor(identity, lista) {
    const ses = sessaoBase(); if (!ses) return;
    try {
      const r = await fetch(ses.base + '/acionamento', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key: ses.token, op: 'set', identity, lista })
      });
      if (!r.ok) throw new Error('http-' + r.status);
      const j = await r.json().catch(() => ({}));
      /* a classificação mudou no servidor: atualiza o ticket na tela */
      if (typeof window.acionadoCampoAtualizar === 'function') window.acionadoCampoAtualizar();
      if (j.note && typeof _snApplyServer === 'function') {
        _snApplyServer(identity, j.note);
        if (typeof _snSaveLocal === 'function') _snSaveLocal();
        if (typeof _snRefreshOpenModal === 'function') _snRefreshOpenModal();
      }
    } catch (e) { window._sirIgnora?.(e, 'acion:gravar'); }
  }
  async function plantaoDoDia(cf) {
    const ses = sessaoBase(); if (!ses) throw new Error('sessao');
    const now = new Date(), p2 = n => String(n).padStart(2, '0');
    const mes = `${now.getFullYear()}-${p2(now.getMonth() + 1)}`, dia = now.getDate();
    const r = await fetch(ses.base + '/escala', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ key: ses.token, op: 'hoje', mes, dia, cf })
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(j.error || ('http-' + r.status));
    const out = [];
    for (const t of Object.values(j.tec || {})) {
      const c = (j.dias || {})[t.id] && j.dias[t.id][dia];
      if (c && TURNOS_PLANTAO.includes(c.c)) out.push({ id: t.id, nome: t.nome || '', turno: c.c });
    }
    return out;
  }

  /* ── Janela de escolha ── */
  let atual = null;   /* { identity, cf, tecs: [], sel: [] } */
  async function abrirAcionamento(btn) {
    const row = btn.closest('tr.ticket-row'); if (!row) return;
    const identity = row.dataset.identity;
    const cf = (row.querySelector('.cf-tag')?.textContent || '').trim().toUpperCase();
    const salvos = (ler()[identity] || []).map(x => x.id);
    atual = { identity, cf, tecs: [], sel: [] };
    abrirJanela('<p class="acion-msg">Buscando plantão de hoje…</p>', '');
    try {
      atual.tecs = await plantaoDoDia(cf);
      atual.sel = salvos.filter(id => atual.tecs.some(t => t.id === id));
      desenhar();
    } catch (e) {
      window._sirIgnora?.(e, 'acion:busca');
      abrirJanela(`<p class="acion-msg">Não consegui buscar o plantão de hoje${e && e.message === 'sessao' ? ' (entre com a sua conta)' : ''}.</p>`, '');
    }
  }
  function desenhar() {
    const lista = atual.tecs.length
      ? atual.tecs.map(t => {
          const ordem = atual.sel.indexOf(t.id);
          return `<button type="button" class="acion-tec${ordem >= 0 ? ' on' : ''}${ordem === 0 ? ' principal' : ''}" data-acion-tec="${esc(t.id)}" aria-pressed="${ordem >= 0}">
            <span class="acion-bolha" aria-hidden="true">${ordem >= 0 ? ordem + 1 : ''}</span>
            <span class="acion-nome">${esc(t.nome)}</span>
            <span class="acion-papel">${ordem === 0 ? 'Principal' : ordem > 0 ? 'Apoio' : ''}</span>
            <span class="acion-turno">${esc(t.turno)}</span></button>`;
        }).join('')
      : '<p class="acion-msg">Ninguém de plantão hoje nesta área.</p>';
    abrirJanela(`<p class="acion-dica">A ordem do toque define: 1º = principal, os seguintes = apoio.</p>
      <div class="acion-lista">${lista}</div>`,
      `<button type="button" class="acion-limpar" data-acion-act="limpar">Limpar</button>
       <button type="button" class="acion-ok" data-acion-act="salvar">Salvar</button>`);
  }
  function abrirJanela(corpo, acoes) {
    let ov = document.getElementById('acion-ov');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'acion-ov'; ov.className = 'acion-ov';
      ov.innerHTML = '<div class="acion-box" role="dialog" aria-modal="true" aria-label="Acionamento"><div class="acion-hd"><b>Acionamento de hoje</b><button type="button" class="acion-x" data-acion-act="fechar" aria-label="Fechar">×</button></div><div class="acion-corpo"></div><div class="acion-ft"></div></div>';
      document.body.appendChild(ov);
      ov.addEventListener('click', e => {
        if (e.target === ov) return fechar();
        const t = e.target.closest('[data-acion-tec]');
        if (t && atual) {
          const id = t.dataset.acionTec, i = atual.sel.indexOf(id);
          if (i >= 0) atual.sel.splice(i, 1); else atual.sel.push(id);
          return desenhar();
        }
        const a = e.target.closest('[data-acion-act]');
        if (!a) return;
        const act = a.dataset.acionAct;
        if (act === 'fechar') fechar();
        else if (act === 'limpar' && atual) { atual.sel = []; desenhar(); }
        else if (act === 'salvar' && atual) {
          const m = ler();
          const byId = Object.fromEntries(atual.tecs.map(t => [t.id, t]));
          const lista = atual.sel.map(id => byId[id]).filter(Boolean).map(t => ({ id: t.id, nome: t.nome }));
          if (lista.length) m[atual.identity] = lista; else delete m[atual.identity];
          salvarLocal(m);
          mapa = m;
          gravarServidor(atual.identity, lista);
          const identity = atual.identity;
          fechar();
          refazerTicket(identity);
        }
      });
    }
    ov.querySelector('.acion-corpo').innerHTML = corpo;
    ov.querySelector('.acion-ft').innerHTML = acoes;
    ov.querySelector('.acion-ft').hidden = !acoes;
    ov.classList.add('on');
  }
  function fechar() {
    const ov = document.getElementById('acion-ov'); if (ov) ov.classList.remove('on');
    atual = null;
  }
  /* repinta a célula do ticket com a marcação nova */
  function refazerTicket(identity) {
    const row = document.querySelector(`tr.ticket-row[data-identity="${CSS.escape(identity)}"]`);
    if (row && typeof renderNotesCell === 'function') renderNotesCell(row);
  }

  /* efeito 3D: o botão inclina e acende onde o mouse está */
  document.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    const b = e.target.closest && e.target.closest('.acion-tec');
    if (!b) return;
    const r = b.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
    b.style.setProperty('--mx', (px * 100).toFixed(0) + '%');
    b.style.setProperty('--my', (py * 100).toFixed(0) + '%');
    b.style.setProperty('--rx', ((.5 - py) * 10).toFixed(1) + 'deg');
    b.style.setProperty('--ry', ((px - .5) * 12).toFixed(1) + 'deg');
  }, { passive: true });
  document.addEventListener('pointerout', e => {
    const b = e.target.closest && e.target.closest('.acion-tec');
    if (b && !b.contains(e.relatedTarget)) { b.style.setProperty('--rx', '0deg'); b.style.setProperty('--ry', '0deg'); }
  }, { passive: true });

  window.acionamentoMapa = () => ler();
  window.acionamentoListaDo = identity => (ler()[identity] || []).filter(x => x && x.nome);
  window.acionamentoMarcacaoHTML = marcacaoHTML;
  window.acionamentoBotaoHTML = botaoHTML;
  window.abrirAcionamento = abrirAcionamento;
})();
