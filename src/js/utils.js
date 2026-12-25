const normalizeStr = s => String(s||'').toUpperCase().normalize('NFD').replace(/[̀-ͯ]/g,'');
/* v123: texto com acento "quebrado" (UTF-8 lido como Latin-1: "DesignaÃ§Ã£o") volta ao normal */
const fixMojibake = s => {
  s = String(s || '');
  if (!/[ÃÂ][\u0080-\u00BF]/.test(s)) return s;
  try { return decodeURIComponent(escape(s)); } catch (e) { return s; }
};
/* v275: confere tamanho e extensão de arquivo escolhido pelo usuário antes de ler */
window.sirArquivoOk = (f, maxMB, exts) => {
  if (!f) return false;
  const ext = (String(f.name || '').toLowerCase().match(/\.[a-z0-9]+$/) || [''])[0];
  if (exts && exts.length && !exts.includes(ext)) { try { typeof showActionToast === 'function' ? showActionToast(`Tipo de arquivo não aceito (${ext || 'sem extensão'})`, 'error') : alert(`Tipo de arquivo não aceito (${ext || 'sem extensão'})`); } catch (e) { window._sirIgnora?.(e, 'arquivo'); } return false; }
  if (f.size > maxMB * 1024 * 1024) { try { typeof showActionToast === 'function' ? showActionToast(`Arquivo grande demais (máx. ${maxMB} MB)`, 'error') : alert(`Arquivo grande demais (máx. ${maxMB} MB)`); } catch (e) { window._sirIgnora?.(e, 'arquivo'); } return false; }
  return true;
};
const escapeHtml   = s => String(s??'').replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
/* v176 — Montagem de HTML segura por padrão (use em código novo no lugar de `...${x}...`):
     el.innerHTML = sirHtml`<b>${ticket.designacao}</b> ${sirSeguro(iconeSvg)}`;
   Tudo o que entra em ${} é escapado; só o que vier dentro de sirSeguro(...) entra como HTML
   (use sirSeguro só para HTML montado pelo próprio painel, nunca para dado de ticket/usuário).
   Listas: sirHtml`<ul>${sirSeguro(itens.map(i => sirHtml`<li>${i}</li>`).join(''))}</ul>` */
class SirHtmlSeguro { constructor(v) { this.v = String(v ?? ''); } toString() { return this.v; } }
const sirSeguro = v => new SirHtmlSeguro(v);
function sirHtml(partes, ...vals) {
  let out = partes[0];
  vals.forEach((v, i) => { out += (v instanceof SirHtmlSeguro ? v.v : escapeHtml(v)) + partes[i + 1]; });
  return new SirHtmlSeguro(out);
}
const normTicket   = t => String(t||'').replace(/\s+/g,'').replace(/[^A-Za-z0-9/-]/g,'').toUpperCase();

const makeIdentityRaw = (tk, i) => i.idFixa ||   /* v337: tickets do portal têm identidade fixa, igual em todos os aparelhos */
  `${tk}::${normTicket(i.ticket)}::${normalizeStr(i.cfOrigem)}::${normalizeStr(i.designacao)}::${normalizeStr(i.extra)}`;

/* v101 — apelidos de identidade: quando os dados de um ticket mudam (inserção manual
   ou o SIR atualizou CF/designação/tipo), a identidade nova aponta para a antiga e
   as notas, a classificação e os registros continuam no mesmo ticket.
   { identidadeNova: { to: identidadeAntiga, at } } — guardado neste aparelho, 60 dias. */
const LS_IDENT_ALIAS = 'sir_ident_alias_v1';
const _identAlias = (() => {
  try {
    const v = JSON.parse(localStorage.getItem(LS_IDENT_ALIAS) || '{}') || {};
    const lim = Date.now() - 60 * 86400000;
    for (const k of Object.keys(v)) if (!v[k] || !v[k].to || Math.max(v[k].at || 0, v[k].hit || 0) < lim) delete v[k];
    return v;
  } catch (e) { return {}; }
})();
function resolveIdentity(id) {
  let cur = id, n = 0;
  while (_identAlias[cur] && n++ < 10) { _identAlias[cur].hit = Date.now(); cur = _identAlias[cur].to; }
  return cur;
}
function setIdentityAlias(from, to) {
  if (!from || !to) return;
  to = resolveIdentity(to);
  if (from === to || resolveIdentity(from) === to) return;
  _identAlias[from] = { to, at: Date.now() };
  for (const k of Object.keys(_identAlias)) if (_identAlias[k].to === from) _identAlias[k] = { to, at: Date.now() };
  try {   /* junta com o que a outra versão (principal/backup) gravou nesse meio-tempo */
    const disco = JSON.parse(localStorage.getItem(LS_IDENT_ALIAS) || '{}') || {};
    for (const k of Object.keys(disco)) if (!_identAlias[k]) _identAlias[k] = disco[k];
    localStorage.setItem(LS_IDENT_ALIAS, JSON.stringify(_identAlias));
  } catch (e) { window._sirIgnora?.(e, 'utils:42'); }
}
const makeIdentity = (tk, i) => resolveIdentity(makeIdentityRaw(tk, i));

function animateValue(el, start, end, dur) {
  /* v68: sem animação quando o sistema pede "reduzir movimento" */
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) { el.innerHTML = end; return; }
  let ts = null;
  const step = t => {
    if (!ts) ts = t;
    const p = Math.min((t - ts) / dur, 1);
    el.innerHTML = Math.floor((1 - Math.pow(1 - p, 4)) * (end - start) + start);
    p < 1 ? requestAnimationFrame(step) : (el.innerHTML = end);
  };
  requestAnimationFrame(step);
}

function parseAbertura(str) {
  if (!str || str === '—') return 0;
  const s = String(str).trim();
  let m = s.match(/(\d{1,2})\/(\d{1,2})\/(\d{2,4})\s*[-–]\s*(\d{1,2}):(\d{2})(?::(\d{2}))?/);
  if (m) { const y = +m[3] < 100 ? 2000 + +m[3] : +m[3]; return new Date(y, +m[2]-1, +m[1], +m[4], +m[5], +(m[6]||0)).getTime(); }
  m = s.match(/(\d{1,2})\/(\d{1,2})\/(\d{2,4})[T\s]+(\d{1,2}):(\d{2})(?::(\d{2}))?/);
  if (m) { const y = +m[3] < 100 ? 2000 + +m[3] : +m[3]; return new Date(y, +m[2]-1, +m[1], +m[4], +m[5], +(m[6]||0)).getTime(); }
  m = s.match(/(\d{4})-(\d{1,2})-(\d{1,2})[T\s]+(\d{1,2}):(\d{2})(?::(\d{2}))?/);
  if (m) return new Date(+m[1], +m[2]-1, +m[3], +m[4], +m[5], +(m[6]||0)).getTime();
  return 0;
}

function ralTypeRank(tipo) {
  const n = normalizeStr(String(tipo || '')).trim();
  const idx = RAL_TYPE_ORDER.findIndex(t => n === t || n.includes(t));
  return idx === -1 ? RAL_TYPE_ORDER.length : idx;
}

function generateTicketURL(ticketStr, isRal, desig) {
  if (!ticketStr || ticketStr === 'N/D') return null;
  const m = ticketStr.match(/(?:RAL|REC)?-?(\d+)\/(\d{4})/i);
  if (!m) return null;
  const num = m[1], ano = m[2], rec = parseInt(num, 10) + 17267511;
  if (isRal)
    return `${sirOrigem()}/navegacao/framesetNivel2TarefaRal.cfm?iorigem=Consulta&tipo=RAL&num_recup=${num}&ano_recup=${ano}&recuperacao=${rec}&acaoDesc=&flag=999`;
  return `${sirOrigem()}/navegacao/framesetNivel2TarefaRec.cfm?exibe_msg=SIM&iorigem=Consulta&itemAtual=1&tipo=REC&num_recup=${num}&designacao=${encodeURIComponent(desig||'')}&ano_recup=${ano}&recuperacao=${rec}&acaoDesc=&flag=999`;
}

function isLinkableDesig(desig) {
  if (!desig || desig === 'N/D') return false;
  return /^[A-Z0-9]{2,8}\/IP\/[A-Z0-9]+$/i.test(desig) || /^\d{4,}$/.test(desig);
}

function makeTicketHTML(ticket, isRal, desig) {
  const url = generateTicketURL(ticket, isRal, desig);
  const txt = escapeHtml(ticket);
  if (!url) return txt;
  return `<button class="ticket-link" data-url="${escapeHtml(url)}">${txt}</button>`;
}

/* v343: rede escolhida em Menu → Rede preferencial. NET = Rede 2 · Embratel = Rede 1 · '' = ainda não escolheu */
const LS_REDE_PREF = 'sir_rede_pref';
const CRITEL_REDES = { net: 'http://200.255.253.12/grb/critel/', embratel: 'http://www-critel.embratel.net.br/critel/' };
function redePreferencial() {
  try { const v = localStorage.getItem(LS_REDE_PREF); return v === 'embratel' || v === 'net' ? v : ''; } catch (e) { return ''; }
}
function critelBase() { return CRITEL_REDES[redePreferencial() || 'net']; }
/* v344: o número da RAL ou REC abre o SIR na mesma rede. Quem ainda não escolheu fica como sempre foi: SIR pela Rede 1, Critel pela Rede 2 */
const SIR_ORIGENS = { net: 'http://10.53.224.155', embratel: 'http://10.13.54.150:20020' };
function sirOrigem() { return SIR_ORIGENS[redePreferencial() || 'embratel']; }
function sirNaRede(url) {
  const de = Object.values(SIR_ORIGENS).find(b => String(url).startsWith(b + '/'));
  return de ? sirOrigem() + String(url).slice(de.length) : url;
}
/* Link já desenhado na tela: passa para a rede escolhida agora */
function critelNaRede(url) {
  const de = Object.values(CRITEL_REDES).find(b => String(url).startsWith(b));
  return de ? critelBase() + String(url).slice(de.length) : url;
}
function abrirDesignacao(url) {
  const w = 1200, h = 800;
  window.open(critelNaRede(url), 'DesigWin', `width=${w},height=${h},top=${Math.floor((screen.height - h) / 2)},left=${Math.floor((screen.width - w) / 2)},scrollbars=yes,resizable=yes`);
}

const critelBusca = q => `${critelBase()}index.php?submitted=1&mcid=&query=${encodeURIComponent(q)}&cliente=1&backbone=1&grafico=0&exibir=designacao&agrupar=nao&range=0.25&tipo=medias&plotar=1`;
/* v344: testa de uma vez as designações das RECs visíveis em "caixa" (respeita busca e filtros).
   v350: o Critel junta tudo numa página com "A OR B OR C" (é OR, não OU: conferido pelo usuário no Critel em 24/12/2026). */
const CRITEL_SEP = ' OR ';
const CRITEL_MAX = 100;
function testarTodasCritel(caixa, linha) {
  const vis = caixa ? [...caixa.querySelectorAll(linha)].filter(r => r.getClientRects().length) : [];
  testarDesignacoesCritel(vis.map(r => r.querySelector('.desig-link')?.textContent), 'Nenhuma REC na tela tem designação para testar');
}
/* v350: uma designação por REC (vazia = REC sem designação) */
function testarDesignacoesCritel(lista, vazio) {
  const todas = lista.map(d => String(d || '').trim().toUpperCase());
  const ds = [...new Set(todas.filter(isLinkableDesig))];
  const aviso = (t, tipo) => { if (typeof showActionToast === 'function') showActionToast(t, tipo); };
  if (!ds.length) { aviso(vazio, 'error'); return; }
  const l = ds.slice(0, CRITEL_MAX), sem = todas.filter(d => !isLinkableDesig(d)).length;
  abrirDesignacao(critelBusca(l.join(CRITEL_SEP)));
  aviso(`Critel: ${l.length} ${l.length === 1 ? 'designação' : 'designações'}${ds.length > l.length ? ` de ${ds.length} (máximo por vez; use o filtro para ver o resto)` : ''}${sem ? ` · ${sem} REC sem designação ficou de fora`.replace('ficou', sem > 1 ? 'ficaram' : 'ficou') : ''}`, 'success');
}

function makeDesigHTML(desig, isRal) {
  const txt = escapeHtml(desig);
  if (isRal || !isLinkableDesig(desig)) return txt;
  const url = critelBusca(desig);
  return `<button class="desig-link" data-url="${escapeHtml(url)}">${txt}</button>`;
}

function openTicketWindow(url) {
  url = sirNaRede(url);
  const w = 1200, h = 800;
  const l = Math.floor((screen.width - w) / 2);
  const t = Math.floor((screen.height - h) / 2);
  window.open(url, 'TicketWin', `width=${w},height=${h},top=${t},left=${l},scrollbars=yes,resizable=yes,status=no,toolbar=no,menubar=no`);
}

/* v332: coloca um menu flutuante (position: fixed) junto do botão, sempre inteiro dentro da tela.
   Abre embaixo; sem espaço, abre em cima; se for mais alto que a tela, ganha rolagem.
   Mede o menu já desenhado, então desconta a ampliação das telas largas (body { zoom }, telas.css). */
function posicionarMenu(menu, ancora, { direita = false, folga = 6 } = {}) {
  const M = 8, vw = window.innerWidth, vh = window.innerHeight, st = menu.style;
  st.animation = 'none';   /* a animação de entrada encolhe o menu e atrapalharia a medida */
  st.left = st.top = '0px'; st.right = st.bottom = 'auto'; st.maxHeight = 'none';
  const b = menu.getBoundingClientRect();
  const k = (menu.offsetWidth && b.width / menu.offsetWidth) || 1;
  const alt = Math.min(b.height, vh - 2 * M);
  let y = ancora.bottom + folga;
  if (y + alt > vh - M) y = ancora.top - folga - alt >= M ? ancora.top - folga - alt : vh - M - alt;
  const x = Math.max(M, Math.min(direita ? ancora.right - b.width : ancora.left, vw - b.width - M));
  st.left = (x - b.left) / k + 'px';
  st.top = (Math.max(M, y) - b.top) / k + 'px';
  if (b.height > alt) { st.maxHeight = alt / k + 'px'; st.overflowX = 'hidden'; st.overflowY = 'auto'; st.boxSizing = 'border-box'; }
  st.animation = '';
}

/* v371: gestor(es) de uma área para os títulos da Escala e da CF, do que tem mais técnicos para o que tem menos */
window.sirGestoresDaArea = nomes => {
  const n = new Map();
  nomes.forEach(x => {
    const nome = String(x || '').trim().replace(/\s+/g, ' '); if (!nome) return;
    const k = nome.toLocaleLowerCase('pt-BR'); n.set(k, (n.get(k) || 0) + 1);
  });
  const l = [...n].sort((a, b) => b[1] - a[1]).map(([k]) => k.split(' ').map((w, i) => (i && /^(d[aeo]s?|e)$/.test(w) ? w : w.charAt(0).toLocaleUpperCase('pt-BR') + w.slice(1))).join(' '));
  return l.slice(0, 2).join(' e ') + (l.length > 2 ? ` +${l.length - 2}` : '');
};
