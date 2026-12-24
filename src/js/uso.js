/* ══════════════════════════════════════════════════════════════
   v346 — Contagem de uso (alimenta Menu → Estatísticas, só Desenvolvedor)
   - Conta: abertura do painel (ou volta depois de 5 min fora), tempo com o painel à vista e em uso,
     tema em uso, trocas de tema feitas pela pessoa e quais telas ela abriu.
   - Não conta: conteúdo (tickets, notas, buscas) nem a versão backup.
   - Só envia para quem aceitou a versão atual dos termos (o servidor confere de novo).
   ══════════════════════════════════════════════════════════════ */
/* id → [nome, seletor da tela, nível mínimo] */
const USO_TELAS = {
  'apoio':        ['Apoio Técnico', '#apoio-tecnico-hub', 'apoio'],
  'tickets':      ['Lista de tickets', '#modal-overlay', 'apoio'],
  'cf':           ['Tela do CF', '#cf-hub-overlay', 'apoio'],
  'painel-geral': ['Painel Geral', '#painel-geral-overlay', 'apoio'],
  'sir-visao':    ['Ficha do SIR', '#sir-visao-overlay', 'apoio'],
  'areas':        ['Minhas Áreas', '#settings-modal', 'apoio'],
  'enderecos':    ['Endereços', '#nodes-modal', 'apoio'],
  'historico':    ['Histórico', '#historico-modal', 'apoio'],
  'qualidade':    ['Qualidade', '#qualidade-modal, #ql-summary-overlay', 'apoio'],
  'hfc':          ['HFC', '#hfc-modal', 'apoio'],
  'config':       ['Configurações', '#personalizacao-modal', 'apoio'],
  'conta':        ['Minha conta', '#meus-dados-modal', 'apoio'],
  'ftth':         ['FTTH', '#ftth-modal', 'gestor'],
  'escala':       ['Escala', '#escala-modal', 'gestor'],
  'gestao':       ['BFM e Fidere', '#gs-hub', 'gestor'],
  'bfm':          ['BFM completo', '#bfm-dash-hub', 'gestor'],
  'ops':          ['Tratamento OPS', '#ops-dash-hub', 'gestor'],
  'calor':        ['Mapa de Calor', '#mapa-calor-dash-hub', 'gestor'],
  'alimentacao':  ['Alimentação manual', '#portal-modal', 'gestor'],
  'coletor':      ['Baixar coletor', '#guia-coletor', 'gestor'],
  'usuarios':     ['Usuários e acessos', '#usuarios-modal', 'gestor'],
  'avisos':       ['Quem recebe avisos', '#quem-recebe-modal', 'gestor'],
  'relatorios':   ['Relatórios', '#relatorios-modal', 'gmaster'],
};
(function () {
  const PASSO = 2, RAPIDO = 8, PARADO = 10 * 60000, VOLTA = 5 * 60000, ENVIO = 10 * 60000;
  const novo = () => ({ a: 0, t: {}, tt: {}, f: {} });
  let p = novo(), abertas = [], mexeu = Date.now(), saiu = 0, mudou = null, enviado = Date.now(), enviando = false;
  const tema = () => (typeof window.getThemeModePref === 'function' ? window.getThemeModePref() : 'dark');
  const pode = () => {
    if (location.protocol !== 'https:' || /\/backup(\/|$)/.test(location.pathname)) return false;
    const u = typeof sirUsuario === 'function' ? sirUsuario() : null;
    return !!u && u.termosAtualizar === false;
  };
  const visivel = el => {
    if (el.hidden || !el.getClientRects().length) return false;
    const c = getComputedStyle(el); return c.visibility !== 'hidden' && c.opacity !== '0';
  };
  const f = id => p.f[id] || (p.f[id] = [0, 0, 0]);

  function olharTelas() {
    const agora = Date.now(), vistas = Object.keys(USO_TELAS).filter(id => [...document.querySelectorAll(USO_TELAS[id][1])].some(visivel));
    abertas = abertas.filter(x => {
      if (vistas.includes(x.id)) return true;
      if (agora - x.at < RAPIDO * 1000) f(x.id)[2]++;
      return false;
    });
    vistas.forEach(id => { if (!abertas.some(x => x.id === id)) { abertas.push({ id, at: agora }); f(id)[0]++; } });
  }
  function passo() {
    if (document.hidden || !pode()) return;
    marcar(); olharTelas(); fecharTroca();
    if (Date.now() - mexeu > PARADO) return;   /* tela aberta sem ninguém mexer não é tempo de uso */
    const t = tema(); p.t[t] = (p.t[t] || 0) + PASSO;
    const topo = abertas[abertas.length - 1]; if (topo) f(topo.id)[1] += PASSO;   /* o tempo vai para a tela aberta por último */
    if (Date.now() - enviado > ENVIO) enviar();
  }
  async function enviar(saindo) {
    if (enviando || !pode() || !navigator.onLine || typeof _pushUrl !== 'function' || !_pushUrl()) return;
    if (!p.a && !Object.keys(p.t).length && !Object.keys(p.f).length && !Object.keys(p.tt).length) return;
    const lote = p; p = novo(); enviando = true; enviado = Date.now();
    try {
      const r = await fetch(_pushUrl() + '/uso', { method: 'POST', keepalive: !!saindo, headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key: _pushKey(), op: 'somar', d: { ...lote, cel: window.matchMedia('(pointer: coarse)').matches } }) });
      if (r.status >= 500) throw new Error('servidor');
    } catch (e) {   /* não chegou: junta de volta para a próxima vez */
      p.a += lote.a;
      for (const k of ['t', 'tt']) for (const [x, n] of Object.entries(lote[k])) p[k][x] = (p[k][x] || 0) + n;
      for (const [x, v] of Object.entries(lote.f)) { const y = f(x); v.forEach((n, i) => { y[i] += n; }); }
      window._sirIgnora?.(e, 'uso:enviar');
    } finally { enviando = false; }
  }
  /* Troca de tema feita pela pessoa (a mudança automática de Natal/Virada não passa por aqui) */
  const troca = window.setThemeMode;
  if (typeof troca === 'function') window.setThemeMode = function () {
    const de = tema(), r = troca.apply(this, arguments), para = tema();
    if (!mudou && de !== para) mudou = { de };
    if (mudou) mudou.at = Date.now();
    return r;
  };
  /* só vale a escolha que ficou (15 s): alternar pelos temas até achar um conta como uma troca */
  function fecharTroca(ja) {
    if (!mudou || (!ja && Date.now() - mudou.at < 15000)) return;
    const para = tema(); if (para !== mudou.de) p.tt[mudou.de + '>' + para] = (p.tt[mudou.de + '>' + para] || 0) + 1;
    mudou = null;
  }
  /* Recarregar a página (F5 ou versão nova) não é acesso novo. Fechar e abrir, voltar depois de 5 min ou entrar de novo com a conta é. */
  const CHAVE = 'sir_uso_visto', sessaoId = () => String((typeof sirSessao === 'function' && sirSessao() || {}).expira || '');
  const marcar = () => { try { sessionStorage.setItem(CHAVE, Date.now() + '|' + sessaoId()); } catch (e) { /* sem armazenamento: conta */ } };
  function recarregou() {
    try { const [at, s] = (sessionStorage.getItem(CHAVE) || '0|').split('|'); return Date.now() - at < VOLTA && s === sessaoId(); } catch (e) { return false; }
  }
  function acesso() { p.a++; enviar(); }

  document.addEventListener('DOMContentLoaded', () => {
    ['pointerdown', 'keydown', 'wheel', 'touchstart'].forEach(ev => window.addEventListener(ev, () => { mexeu = Date.now(); }, { passive: true, capture: true }));
    if (!recarregou()) setTimeout(acesso, 3000);
    marcar();
    setInterval(passo, PASSO * 1000);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) { saiu = Date.now(); if (pode()) fecharTroca(true); enviar(true); return; }
      mexeu = Date.now();
      if (saiu && Date.now() - saiu >= VOLTA) acesso();
    });
  });
})();
