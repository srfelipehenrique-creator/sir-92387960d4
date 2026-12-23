/* ══════════════════════════════════════════════════════════════
   v325 — "Atacar agora": fila de decisão (só BACKUP até o usuário liberar)
   Ordem por faixa: vence em até 2 h, vencidos, com folga, equipe acionada.
   Na 1ª faixa vale só a hora (quem vence antes vem antes). Nas outras: hora, reincidência, VIDE com vários tickets e RAL de backbone/fotônico.
   NORMALIZADO e VALIDAR não entram: só falta encerrar.
   Risco do local não muda a ordem; aparece como cuidado.
   A equipe vem da escala do CF (não há localização dos técnicos).
   ══════════════════════════════════════════════════════════════ */
(function () {
  const H = 3600000, MIN = 60000;
  /* v327: só Gestor Master e Gerência (e o Desenvolvedor, que mantém e testa) */
  const on = () => typeof SIR_IS_BACKUP !== 'undefined' && SIR_IS_BACKUP && ['gmaster', 'gerencia', 'dev'].includes(sirNivel());
  const esc = s => escapeHtml(String(s ?? ''));
  const FORA = new Set(['pend-encerramento', 'validacao']);
  const TRAB = { M: ['07:00', '16:00'], T: ['13:00', '22:00'], N: ['22:00', '07:00'], P: ['08:00', '20:00'] };   /* TR e BP não atendem chamado */
  let aberta = false, equipes = new Map(), ultSig = '';

  function dur(ms) {
    const m = Math.floor(Math.abs(ms) / MIN), h = Math.floor(m / 60);
    return h >= 48 ? `${Math.floor(h / 24)} dias` : h ? `${h}h${String(m % 60).padStart(2, '0')}` : `${m} min`;
  }
  function pontuar(tk, it) {
    const id = makeIdentity(tk, it), st = appState.ticketStates[id] || {};
    if (FORA.has(st.eventColor)) return null;
    const s = calcSla(it.abertura, tk === 'ral', it.slaH), por = [];
    let pts, cls = '', faixa = 2;
    if (!s) { pts = 30; por.push('sem data de abertura'); }
    else if (s.remaining <= 0) { pts = 70 - Math.min(60, -s.remaining / H / 2); faixa = 1; cls = 'lost'; por.push(`prazo vencido há ${dur(s.remaining)}`); }
    else if (s.remaining < H) { pts = 100 - s.remaining / H * 10; faixa = 0; cls = 'crit'; por.push(s.remaining < MIN ? 'vence em menos de 1 min' : `vence em ${dur(s.remaining)}${s.remaining >= 10 * MIN ? ': ainda dá para salvar' : ''}`); }
    else if (s.remaining < 2 * H) { pts = 85 - (s.remaining - H) / H * 10; faixa = 0; cls = 'warn'; por.push(`vence em ${dur(s.remaining)}`); }
    else { pts = Math.max(20, 50 - s.remaining / H * 5); por.push(`vence em ${dur(s.remaining)}`); }
    const c = causaDe(tk, it.ticket, it.designacao);
    if (c && c.n60) pts += Math.min(24, c.n60 * 8);
    if (tk === 'ral' && typeof ralTypeRank === 'function' && ralTypeRank(it.extra) < 2) { pts += 6; por.push(String(it.extra).toLowerCase()); }
    if (st.eventColor === 'tratativa') { faixa = 3; por.push('equipe já acionada'); }
    const local = localAlerta(it.designacao);
    const risco = local ? local.t : (st.eventColor === 'area-risco' || st.obsStatus === 'area-de-risco') ? 'Classificado como área de risco' : '';
    return { tk, it, id, pts, faixa, falta: s ? s.remaining : Infinity, cls, por, causa: causaTexto(c, tk), risco };
  }
  function calcular() {
    const areas = typeof getUserSavedAreas === 'function' ? getUserSavedAreas() || [] : [];
    const key = areas.length && typeof getV2Scope === 'function' && getV2Scope() === 'mine' ? 'MY_AREAS_V2' : 'ALL';
    const md = typeof modalData !== 'undefined' ? modalData : {};
    const itens = [...((md.ral && md.ral[key]) || []).filter(i => !i.assoc && !i.ralMae).map(i => ['ral', i]),
      ...((md.rec && md.rec[key]) || []).map(i => ['rec', i])];
    /* VIDE: conta os membros em tela e só esconde o associado se o principal também estiver em tela */
    const ids = new Set(itens.map(([tk, i]) => makeIdentity(tk, i))), n = new Map();
    for (const id of ids) { const e = (appState.ticketStates[id] || {}).ev; if (e && e.id) n.set(e.id, (n.get(e.id) || 0) + 1); }
    const vistos = new Set(), out = [];
    for (const [tk, i] of itens) {
      const id = makeIdentity(tk, i);
      if (vistos.has(id)) continue; vistos.add(id);
      const st = appState.ticketStates[id], e = st && st.ev;
      if (e && e.k === 'vide') { if (e.pi && e.pi !== id && ids.has(e.pi) && !FORA.has((appState.ticketStates[e.pi] || {}).eventColor)) continue; }
      const x = pontuar(tk, i);
      if (!x) continue;
      const q = e && e.k === 'vide' && n.get(e.id);
      if (q > 1) { x.pts += Math.min(12, (q - 1) * 3); x.por.push(`${q} tickets no mesmo VIDE`); }
      out.push(x);
    }
    return out.sort((a, b) => a.faixa - b.faixa || (a.faixa === 0 ? a.falta - b.falta : 0) || b.pts - a.pts || (parseAbertura(a.it.abertura) - parseAbertura(b.it.abertura)));
  }

  /* ── Quem está na escala agora, por CF ── */
  const min = h => { const m = /^(\d\d):(\d\d)$/.exec(h || ''); return m ? +m[1] * 60 + +m[2] : null; };
  function emServico(cel, t, agora, ontem) {
    const p = cel && TRAB[cel.c]; if (!p) return false;
    const a = min(cel.hi || t.hi || p[0]), b = min(cel.hf || t.hf || p[1]);
    if (a === null || b === null) return null;   /* escalado, sem horário */
    if (ontem) return b <= a && agora < b;   /* turno de ontem que virou a noite */
    return b > a ? agora >= a && agora < b : agora >= a;
  }
  async function buscarEquipe(cf) {
    const e = equipes.get(cf);
    if (e && (e.busca || Date.now() - e.at < 10 * MIN)) return;
    equipes.set(cf, { ...(e || {}), at: Date.now(), busca: true });
    const d = new Date(), agora = d.getHours() * 60 + d.getMinutes();
    let nomes = null, temEscala = false;
    try {
      const dia = async (x, ontem) => {
        const r = await _snPost('/escala', { key: _snKey(), op: 'hoje', mes: `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}`, dia: x.getDate(), cf });
        if (r.status !== 200) throw new Error('escala ' + r.status);
        if (!ontem && Object.keys(r.body.dias || {}).length) temEscala = true;
        return Object.values(r.body.tec || {}).filter(t => emServico(((r.body.dias || {})[t.id] || {})[x.getDate()], t, agora, ontem));
      };
      const l = await dia(d, false);
      if (agora < 12 * 60) { const o = new Date(d); o.setDate(o.getDate() - 1); l.push(...await dia(o, true)); }
      nomes = [...new Map(l.map(t => [t.id, String(t.nome || '').trim().split(/\s+/)])).values()].map(p => p.length > 1 ? p[0] + ' ' + p[p.length - 1] : p[0]).filter(Boolean).sort();
    } catch (err) { window._sirIgnora?.(err, 'fila:escala'); }
    equipes.set(cf, { at: Date.now(), nomes, temEscala });
    desenhar();
  }
  function equipeTxt(cf) {
    const e = equipes.get(cf);
    if (!e || (e.busca && !e.nomes)) return '';
    if (!e.nomes) return 'Escala não carregou';
    if (!e.nomes.length) return e.temEscala ? 'Sem equipe na escala agora' : 'Escala de hoje não preenchida';
    return `Na escala agora: ${e.nomes.slice(0, 3).join(', ')}${e.nomes.length > 3 ? ` e mais ${e.nomes.length - 3}` : ''}`;
  }

  function garantir() {
    let el = document.getElementById('sir-fila');
    if (!el) {
      el = document.createElement('section');
      el.id = 'sir-fila'; el.className = 'sir-fila'; el.setAttribute('aria-labelledby', 'sir-fila-tit');
      el.addEventListener('click', e => {
        const b = e.target.closest('[data-fila]'); if (!b) return;
        if (b.dataset.fila === 'mais') { aberta = !aberta; desenhar(); el.querySelector('[data-fila="mais"]')?.focus({ preventScroll: true }); }
        else if (b.dataset.fila === 'resultado') window.abrirResultado?.();
        else if (b.dataset.fila === 'abrir') notifyOpenTicket(b.dataset.cf, b.dataset.tk, b.dataset.ticket);
      });
    }
    const grid = document.getElementById('main-grid');
    /* v327: sempre logo abaixo do destaque, antes dos cartões de CF */
    const ref = grid;
    if (!ref) return null;
    if (el.nextElementSibling !== ref) ref.parentNode.insertBefore(el, ref);
    return el;
  }
  function desenhar() {
    if (!on() || !appState.dataSource) return;
    const el = garantir(); if (!el) return;
    const l = calcular(), mostra = l.slice(0, aberta ? 10 : 3);
    new Set(mostra.map(x => x.it.cfOrigem).filter(Boolean)).forEach(buscarEquipe);
    const dados = window.SirDados ? SirDados() : { ok: true };
    const html = `<div class="sf-top"><h2 id="sir-fila-tit">Atacar agora</h2>
        <button type="button" class="sf-link" data-fila="resultado">Resultado</button></div>
      ${dados.ok ? '' : `<p class="sf-velho">${dados.quando ? `Dados de ${esc(dados.quando)}.` : 'Sem dados recentes.'} Confira no SIR antes.</p>`}
      ${mostra.length ? `<ol class="sf-lista">${mostra.map((x, i) => `<li><button type="button" class="sf-item sf-${x.cls || 'ok'}" data-fila="abrir" data-cf="${esc(x.it.cfOrigem)}" data-tk="${x.tk}" data-ticket="${esc(x.it.ticket)}">
          <span class="sf-n" aria-hidden="true">${i + 1}</span>
          <span class="sf-corpo"><span class="sf-tk"><b>${x.tk.toUpperCase()} ${esc(String(x.it.ticket).replace(/^(RAL|REC)-?/i, ''))}</b> · ${esc(x.it.cfOrigem)}</span>
            <span class="sf-por">${esc(x.por.join(' · ').replace(/^./, c => c.toUpperCase()))}</span>
            ${x.causa ? `<span class="sf-causa">🔁 ${esc(x.causa)}</span>` : ''}
            ${x.risco ? `<span class="sf-risco">⚠️ ${esc(x.risco)}</span>` : ''}
            ${equipeTxt(x.it.cfOrigem) ? `<span class="sf-eq">${esc(equipeTxt(x.it.cfOrigem))}</span>` : ''}</span></button></li>`).join('')}</ol>`
        : `<p class="sf-vazio">${dados.ok ? 'Nenhum chamado para atacar agora.' : 'Sem chamados na tela.'}</p>`}
      <div class="sf-pe">${l.length > 3 ? `<button type="button" class="sf-mais" data-fila="mais" aria-expanded="${aberta}">${aberta ? 'Mostrar só os 3 primeiros' : `Ver mais (${Math.min(10, l.length) - 3})`}</button>` : ''}
      <details class="sf-regra"${el.querySelector('.sf-regra')?.open ? ' open' : ''}><summary>Como é a ordem</summary>Primeiro o que vence em até 2 horas: quem vence antes vem antes. Depois os vencidos, depois o que ainda tem folga e, por último, quem já tem equipe acionada. Nesses grupos pesam a hora, a reincidência, o VIDE com vários tickets e a RAL de backbone ou fotônico. NORMALIZADO e VALIDAR não entram.</details></div>`;
    if (html === ultSig && el.childElementCount) return;   /* nada mudou: não tira o foco */
    const foco = el.contains(document.activeElement) ? document.activeElement.dataset : null;
    const alvo = foco && foco.fila ? `[data-fila="${foco.fila}"]${foco.ticket ? `[data-ticket="${CSS.escape(foco.ticket)}"]` : ''}` : '';
    ultSig = html; el.innerHTML = html;
    if (alvo) el.querySelector(alvo)?.focus({ preventScroll: true });
  }
  const seguro = () => { try { desenhar(); } catch (e) { console.warn('fila', e); } };
  if (typeof renderDashboardV2 === 'function') {
    const _o = renderDashboardV2;
    renderDashboardV2 = function () { const r = _o.apply(this, arguments); if (on()) { seguro(); causaPuxar(); } return r; };
  }
  /* ao fechar a lista, mostra logo as classificações que mudaram */
  document.addEventListener('click', e => { if (on() && e.target.closest?.('.modal-close-btn')) setTimeout(seguro, 300); }, true);
  document.addEventListener('sir-causa', seguro);
  document.addEventListener('sir-locais', seguro);
  window.addEventListener('sir:trash-ready', seguro);
  document.addEventListener('DOMContentLoaded', () => {
    if (!on()) return;
    setInterval(() => { if (!document.hidden) seguro(); }, 60000);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) seguro(); });
  });
  window.SirFila = { calcular, desenhar: seguro };
})();
