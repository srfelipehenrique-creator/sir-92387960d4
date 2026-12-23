/* ══════════════════════════════════════════════════════════════
   v331 — "Atacar agora" de cada área: fica dentro da página do CF (só BACKUP até o usuário liberar)
   Ordem por faixa: vence em até 2 h, vencidos, com folga, equipe acionada.
   Na 1ª faixa vale só a hora (quem vence antes vem antes). Nas outras: hora, reincidência, VIDE com vários tickets e RAL de backbone/fotônico.
   NORMALIZADO e VALIDAR não entram: só falta encerrar.
   Risco do local não muda a ordem; aparece como cuidado.
   Quem está em campo já aparece na própria página do CF.
   ══════════════════════════════════════════════════════════════ */
(function () {
  const H = 3600000, MIN = 60000;
  /* v327: só Gestor Master e Gerência (e o Desenvolvedor, que mantém e testa) */
  const on = () => typeof SIR_IS_BACKUP !== 'undefined' && SIR_IS_BACKUP && ['gmaster', 'gerencia', 'dev'].includes(sirNivel());
  const esc = s => escapeHtml(String(s ?? ''));
  const FORA = new Set(['pend-encerramento', 'validacao']);
  let aberta = false, cfAtual = '', ultSig = '';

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
  function calcular(cf) {
    const md = typeof modalData !== 'undefined' ? modalData : {}, key = cf || 'ALL';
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

  function desenhar() {
    const el = document.getElementById('cfh-fila-slot');
    if (!el || el.closest('[hidden]:not(#cfh-fila-slot)')) return;
    if (!on() || !appState.dataSource) { el.hidden = true; return; }
    el.hidden = false;
    const cf = el.dataset.cf;
    if (cf !== cfAtual) { cfAtual = cf; aberta = false; }
    if (!el._fila) {
      el._fila = true; ultSig = '';
      el.addEventListener('click', e => {
        const b = e.target.closest('[data-fila]'); if (!b) return;
        if (b.dataset.fila === 'mais') { aberta = !aberta; desenhar(); el.querySelector('[data-fila="mais"]')?.focus({ preventScroll: true }); }
        else if (b.dataset.fila === 'resultado') window.abrirResultado?.();
        else if (b.dataset.fila === 'abrir') notifyOpenTicket(b.dataset.cf, b.dataset.tk, b.dataset.ticket);
      });
    }
    const l = calcular(cf), mostra = l.slice(0, aberta ? 10 : 3);
    const dados = window.SirDados ? SirDados() : { ok: true };
    const html = `<div class="sf-top"><h2 id="sir-fila-tit">Atacar agora em ${esc(cf)}</h2>
        <button type="button" class="sf-link" data-fila="resultado">Resultado</button></div>
      ${dados.ok ? '' : `<p class="sf-velho">${dados.quando ? `Dados de ${esc(dados.quando)}.` : 'Sem dados recentes.'} Confira no SIR antes.</p>`}
      ${mostra.length ? `<ol class="sf-lista">${mostra.map((x, i) => `<li><button type="button" class="sf-item sf-${x.cls || 'ok'}" data-fila="abrir" data-cf="${esc(cf)}" data-tk="${x.tk}" data-ticket="${esc(x.it.ticket)}">
          <span class="sf-n" aria-hidden="true">${i + 1}</span>
          <span class="sf-corpo"><span class="sf-tk"><b>${x.tk.toUpperCase()} ${esc(String(x.it.ticket).replace(/^(RAL|REC)-?/i, ''))}</b></span>
            ${x.it.designacao ? `<span class="sf-des">${esc(x.it.designacao)}</span>` : ''}
            <span class="sf-por">${esc(x.por.join(' · ').replace(/^./, c => c.toUpperCase()))}</span>
            ${x.causa ? `<span class="sf-causa">🔁 ${esc(x.causa)}</span>` : ''}
            ${x.risco ? `<span class="sf-risco">⚠️ ${esc(x.risco)}</span>` : ''}</span></button></li>`).join('')}</ol>`
        : `<p class="sf-vazio">${dados.ok ? 'Nenhum chamado para atacar agora nesta área.' : 'Sem chamados desta área na tela.'}</p>`}
      <div class="sf-pe">${l.length > 3 ? `<button type="button" class="sf-mais" data-fila="mais" aria-expanded="${aberta}">${aberta ? 'Mostrar só os 3 primeiros' : `Ver mais (${Math.min(10, l.length) - 3})`}</button>` : ''}
      ${mostra.length ? `<details class="sf-regra"${el.querySelector('.sf-regra')?.open ? ' open' : ''}><summary>Como é a ordem</summary>Primeiro o que vence em até 2 horas: quem vence antes vem antes. Depois os vencidos, depois o que ainda tem folga e, por último, quem já tem equipe acionada. Nesses grupos pesam a hora, a reincidência, o VIDE com vários tickets e a RAL de backbone ou fotônico. NORMALIZADO e VALIDAR não entram.</details>` : ''}</div>`;
    if (html === ultSig && el.childElementCount) return;   /* nada mudou: não tira o foco */
    const foco = el.contains(document.activeElement) ? document.activeElement : null;
    const fd = foco && foco.dataset, alvo = !foco ? '' : foco.tagName === 'SUMMARY' ? '.sf-regra summary' : fd.fila ? `[data-fila="${fd.fila}"]${fd.ticket ? `[data-ticket="${CSS.escape(fd.ticket)}"]` : ''}` : '';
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
