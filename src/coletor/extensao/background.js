/* ══════════════════════════════════════════════════════════════
   Coletor SIR — Service Worker (Chrome / Edge Manifest V3)
   Roda em segundo plano a cada 60 segundos via chrome.alarms.
   Autentica no SIR da intranet com o login próprio do usuário ou
   reaproveita a sessão aberta no navegador, enviando ao /ingest.
   ══════════════════════════════════════════════════════════════ */

import {
  REC_PATH,
  RAL_PATH,
  F_FILTRO,
  F_LISTA,
  HEAD_RAL,
  HEAD_REC,
  decodificarBytes,
  juntarUrl,
  quadros,
  limpo,
  formularios,
  ehLogin,
  textoCelula,
  linhasTabela,
  paraCsv,
  linkDaCelula,
  ehCfAlvo,
  extrairRecsDaPagina,
  formatarAssociadas,
  ordenarRedes,
  RX_REC,
  urlFichaRec,
  extrairHistorico,
  proximasTelas,
  consultaSegura,
  retratoFicha,
  ehPaginaDeAcao,
  mapaPagina,
  urlTicket,
  extrairFechamentoTecnico
} from './parser.js';

const ALARM_NAME = 'sir-coleta';
const STATE_KEY = 'sir_ext_state';
const CACHE_ASS_KEY = 'sir_ext_cache_ass';
const CACHE_HIST_KEY = 'sir_ext_hist_rec';
const HIST_TRILHA_KEY = 'sir_ext_hist_trilha';
const HIST_POR_CICLO = 1;                     /* v1.4.1: no máximo uma aba por minuto */
const HIST_ABAS_KEY = 'sir_ext_hist_abas';    /* abas abertas por nós, para fechar as que sobrarem */
const HIST_PRAZO_MS = 50000;
const HIST_ABA_MS = 28000;                    /* tempo máximo por REC na aba em segundo plano */
const HIST_RENOVA_MS = 5 * 60 * 1000;
const HIST_TENTA_MS = 30 * 60 * 1000;         /* falhou: não insiste antes disso */
const CACHE_FEC_KEY = 'sir_ext_fec';          /* v1.5: fechamentos técnicos lidos, à espera do próximo envio */
const FEC_ABA_KEY = 'sir_ext_fec_aba';        /* { falhas, ate }: descanso da leitura por aba */
const FEC_PRAZO_MS = 40000;
const SESSION_PASS_KEY = 'sir_ext_session_pass';

const DEFAULT_STATE = {
  ativo: false,
  rodando: false,
  modo: 'login',
  usuario: '',
  apelido: '',
  senhaSalva: '',
  lembrar: true,
  redePref: 'auto',
  redeAtual: null,
  logado: false,
  ultimoEnvio: 0,
  ultimoStatus: 'idle',
  ralCount: 0,
  qualCount: 0,
  recCount: 0,
  assocCount: 0,
  assocRals: 0,
  novos: 0,
  erroMsg: '',
  erroFriendly: '',
  trilha: []
};

let cicloEmAndamento = null;
let cicloSeq = 0;

async function lerConfig() {
  const r = await fetch(chrome.runtime.getURL('config.json'));
  const j = await r.json();
  return {
    serverUrl: String(j.serverUrl || '').replace(/\/+$/, ''),
    token: String(j.token || '')
  };
}

function configValida(cfg) {
  return Boolean(
    cfg &&
    cfg.serverUrl && !cfg.serverUrl.includes('__SIR_URL__') &&
    cfg.token && !cfg.token.includes('__SIR_TOKEN__') && cfg.token.length >= 20
  );
}

async function lerEstado() {
  const res = await chrome.storage.local.get([STATE_KEY]);
  return { ...DEFAULT_STATE, ...(res[STATE_KEY] || {}) };
}

async function salvarEstado(patch) {
  const atual = await lerEstado();
  const prox = { ...atual, ...patch };
  await chrome.storage.local.set({ [STATE_KEY]: prox });
  await atualizarBadge(prox);
  return prox;
}

async function lerSenhaSessao() {
  if (!chrome.storage.session) return '';
  try {
    const res = await chrome.storage.session.get([SESSION_PASS_KEY]);
    return String(res[SESSION_PASS_KEY] || '');
  } catch (e) {
    return '';
  }
}

async function salvarSenhaSessao(senha) {
  if (!chrome.storage.session) return;
  try {
    if (senha) await chrome.storage.session.set({ [SESSION_PASS_KEY]: senha });
    else await chrome.storage.session.remove([SESSION_PASS_KEY]);
  } catch (e) {
    /* chrome.storage.session opcional em navegadores antigos */
  }
}

async function obterSenhaEfetiva(st) {
  if (st.lembrar && st.senhaSalva) return st.senhaSalva;
  return lerSenhaSessao();
}

function fmtHoraCurta(ms) {
  if (!ms) return '';
  return new Date(ms).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
}

async function atualizarBadge(st) {
  try {
    let text = 'OFF';
    let color = '#475569';
    let title = 'Coletor SIR — Desligado (não está enviando)';

    if (st.rodando) {
      text = '...';
      color = '#d97706';
      title = 'Coletor SIR — Enviando atualização para o painel...';
    } else if (!st.ativo) {
      text = 'OFF';
      color = '#475569';
      title = 'Coletor SIR — Desligado (não está enviando)';
    } else if (st.ultimoStatus === 'error') {
      text = 'ERR';
      color = '#dc2626';
      title = `Coletor SIR — NÃO ESTÁ FUNCIONANDO: ${st.erroFriendly || 'erro na coleta'}`;
    } else if (st.ultimoStatus === 'ok' && st.ultimoEnvio) {
      text = 'OK';
      color = '#16a34a';
      title = `Coletor SIR — FUNCIONANDO · Último envio às ${fmtHoraCurta(st.ultimoEnvio)} (${st.ralCount || 0} RAL · ${st.qualCount || 0} QUAL · ${st.recCount || 0} REC)`;
    } else {
      text = 'ON';
      color = '#2563eb';
      title = 'Coletor SIR — Ligado, aguardando envio';
    }

    await chrome.action.setBadgeText({ text });
    await chrome.action.setBadgeBackgroundColor({ color });
    if (chrome.action.setTitle) await chrome.action.setTitle({ title });
  } catch (e) {
    /* ignora se action não estiver disponível durante desligamento */
  }
}

async function configurarAlarme(ativo) {
  await chrome.alarms.clear(ALARM_NAME);
  if (ativo) {
    await chrome.alarms.create(ALARM_NAME, { periodInMinutes: 1 });
  }
}

function addTrilha(trilha, linha) {
  trilha.push(String(linha || '').slice(0, 180));
  if (trilha.length > 35) trilha.shift();
}

function safePath(u) {
  try { return new URL(u).pathname; } catch (e) { return String(u || ''); }
}

async function abrir(url, { method = 'GET', campos = null, timeoutMs = 45000 } = {}, trilha = []) {
  let finalTarget = url;
  const init = {
    method,
    credentials: 'include',
    redirect: 'follow',
    cache: 'no-store'
  };
  if (campos && Object.keys(campos).length > 0) {
    const params = new URLSearchParams();
    for (const [k, v] of Object.entries(campos)) {
      params.append(k, String(v ?? ''));
    }
    if (method === 'GET') {
      const sep = url.includes('?') ? '&' : '?';
      finalTarget = `${url}${sep}${params.toString()}`;
    } else {
      init.headers = { 'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8' };
      init.body = params.toString();
    }
  }
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  init.signal = ctrl.signal;

  let res;
  try {
    res = await fetch(finalTarget, init);
  } finally {
    clearTimeout(timer);
  }
  const buf = await res.arrayBuffer();
  const html = decodificarBytes(buf);
  const respUrl = res.url || finalTarget;
  const qs = quadros(html).map(q => q.nome).filter(Boolean).join(',');
  const nt = (html.match(/<table\b/gi) || []).length;
  const nf = (html.match(/<form\b/gi) || []).length;
  addTrilha(trilha, `${method} ${safePath(url)} -> ${res.status} ${safePath(respUrl)} | q:[${qs}] f:${nf} t:${nt} login:${ehLogin(html)}`);
  return { html, url: respUrl, status: res.status };
}

async function escolherBase(redePref, trilha) {
  const lista = ordenarRedes(redePref);
  let ultimoErro = '';
  for (const r of lista) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 12000);
    try {
      const res = await fetch(r.base + r.entrada, {
        method: 'GET',
        credentials: 'include',
        redirect: 'follow',
        cache: 'no-store',
        signal: ctrl.signal
      });
      clearTimeout(timer);
      if (res.status > 0) {
        addTrilha(trilha, `Base ativa: ${r.nome} (${r.base}) [${res.status}]`);
        return r;
      }
    } catch (e) {
      clearTimeout(timer);
      ultimoErro = e && e.message ? e.message : String(e);
      addTrilha(trilha, `Base falhou: ${r.nome} (${ultimoErro})`);
    }
  }
  throw new Error('rede:' + (ultimoErro || 'nenhum servidor SIR respondeu'));
}

async function acharFormLogin(url, prof, trilha) {
  const p = await abrir(url, {}, trilha);
  for (const f of formularios(p.html)) {
    const ks = Object.keys(f.campos);
    if (ks.includes('usuario') || ks.some(k => /^(usuario|login|user)/i.test(k))) {
      return { form: f, url: p.url };
    }
  }
  if (prof < 3) {
    for (const q of quadros(p.html)) {
      const sub = await acharFormLogin(juntarUrl(p.url, q.src), prof + 1, trilha);
      if (sub) return sub;
    }
  }
  return null;
}

async function entrarSir(usuario, senha, redePref, trilha) {
  if (!usuario || !senha) throw new Error('credenciais');
  const rede = await escolherBase(redePref, trilha);
  let fl = await acharFormLogin(rede.base + rede.entrada, 0, trilha);
  if (!fl) fl = await acharFormLogin(rede.base + '/', 0, trilha);
  if (!fl) {
    /* Se o navegador já estiver autenticado no SIR, o /NOVAlistaDeTarefas pode já responder */
    const check = await abrir(rede.base + REC_PATH, {}, trilha);
    if (!ehLogin(check.html) && /<table\b/i.test(check.html)) {
      addTrilha(trilha, 'Sessão SIR já estava autenticada neste navegador.');
      return rede;
    }
    throw new Error('estrutura:não achei a tela de login do SIR');
  }
  const f = fl.form;
  const campos = { ...f.campos };
  const keys = Object.keys(campos);
  const nu = keys.find(k => /^(usuario|login|user)/i.test(k));
  const ns = keys.find(k => /^(senha|pass)/i.test(k));
  if (!nu || !ns) throw new Error('estrutura:campos de usuário/senha não encontrados');
  campos[nu] = usuario;
  campos[ns] = senha;
  const btnEntries = Object.entries(f.botoes);
  if (btnEntries.length > 0) campos[btnEntries[0][0]] = btnEntries[0][1];

  await abrir(juntarUrl(fl.url, f.action), { method: f.method, campos }, trilha);
  const testRec = await abrir(rede.base + REC_PATH, {}, trilha);
  if (ehLogin(testRec.html)) throw new Error('login');
  return rede;
}

async function detectarSessaoAberta(redePref, trilha) {
  const rede = await escolherBase(redePref, trilha);
  const testRec = await abrir(rede.base + REC_PATH, {}, trilha);
  if (ehLogin(testRec.html) || !/<table\b/i.test(testRec.html)) {
    throw new Error('login');
  }
  return rede;
}

async function coletarRec(base, repetindo, trilha) {
  const p = await abrir(base + REC_PATH, {}, trilha);
  if (ehLogin(p.html)) throw new Error('sessao');
  if (!/<table\b/i.test(p.html)) {
    if (repetindo) throw new Error('vazio:REC (página sem tabela mesmo depois de entrar de novo)');
    throw new Error('sessao');
  }
  const tab = linhasTabela(p.html);
  /* v1.2: guarda o link que o próprio SIR usa para abrir cada REC (2º caminho até a Ficha Técnica) */
  const links = {};
  tab.linhas.forEach((r, i) => {
    const m = RX_REC.exec((r[2] || '').trim());
    const l = m && (linkDaCelula(tab.brutas[i][2]) || tab.brutas[i].map(linkDaCelula).find(x => x && /TarefaRec/i.test(x)));
    /* só a tela da REC (…TarefaRec.cfm), sem nenhum pedido de ação nos parâmetros */
    if (l && /TarefaRec\.cfm$/i.test(l.split('?')[0]) && !/[?&]acao\w*=[^&]/i.test(l)) { try { links[`REC-${m[2]}/${m[3]}`] = juntarUrl(p.url, l); } catch (e) { /* link inválido */ } }
  });
  return { ...paraCsv(tab, HEAD_REC, 'REC'), links };
}

async function acharLista(html, url, prof, trilha) {
  const r = linhasTabela(html);
  if (r.cols === 13 && r.linhas.length > 0) {
    r.url = url;
    return r;
  }
  if (prof >= 4) return null;
  const qs = quadros(html);
  const ord = [
    ...qs.filter(q => F_LISTA.includes(q.nome)),
    ...qs.filter(q => !F_LISTA.includes(q.nome) && q.nome !== F_FILTRO)
  ];
  for (const q of ord) {
    const p = await abrir(juntarUrl(url, q.src), {}, trilha);
    if (ehLogin(p.html)) throw new Error('sessao');
    const x = await acharLista(p.html, p.url, prof + 1, trilha);
    if (x) return x;
  }
  return null;
}

async function recsDaPaginaRecursivo(html, url, ralNum, prof, achadas, trilha) {
  const res = extrairRecsDaPagina(html, ralNum, achadas);
  if (prof < 3) {
    for (const q of res.quadros) {
      try {
        const p = await abrir(juntarUrl(url, q.src), {}, trilha);
        if (ehLogin(p.html)) throw new Error('sessao');
        await recsDaPaginaRecursivo(p.html, p.url, ralNum, prof + 1, achadas, trilha);
      } catch (e) {
        if (e && e.message === 'sessao') throw e;
      }
    }
  }
}

async function anexarAssociadas(lista, trilha) {
  const rawCache = await chrome.storage.local.get([CACHE_ASS_KEY]);
  const stored = rawCache[CACHE_ASS_KEY] || { ciclo: 0, itens: {} };
  const ciclo = (stored.ciclo || 0) + 1;
  const cache = stored.itens || {};

  const novas = [];
  let nRal = 0;
  let nRec = 0;

  for (let i = 0; i < lista.linhas.length; i++) {
    const r = lista.linhas[i];
    let val = '';
    const ralNum = r[3] || '';
    const assNum = parseInt(String(r[8] || '').replace(/\D/g, ''), 10) || 0;
    const cfAlvo = ehCfAlvo(r[7] || '');

    if (assNum > 0 && cfAlvo && /^RAL/i.test(ralNum)) {
      nRal++;
      const c = cache[ralNum];
      if (c && c.n === assNum && (ciclo - c.ciclo) < 7) {
        val = c.val;
      } else {
        const link = linkDaCelula(lista.brutas[i][8] || '');
        if (!link) {
          if (c) val = c.val;
        } else {
          try {
            const p = await abrir(juntarUrl(lista.url, link), {}, trilha);
            if (ehLogin(p.html)) throw new Error('sessao');
            const ach = {};
            await recsDaPaginaRecursivo(p.html, p.url, ralNum, 0, ach, trilha);
            val = formatarAssociadas(ach);
            cache[ralNum] = { n: assNum, val, ciclo };
          } catch (e) {
            if (e && e.message === 'sessao') throw e;
            if (c) val = c.val;
          }
        }
      }
      if (val) nRec += val.split(' | ').length;
    }
    novas.push([...r, val]);
  }

  const vivas = new Set(lista.linhas.map(r => r[3]));
  for (const k of Object.keys(cache)) {
    if (!vivas.has(k)) delete cache[k];
  }
  await chrome.storage.local.set({ [CACHE_ASS_KEY]: { ciclo, itens: cache } });

  addTrilha(trilha, `Associadas: ${nRec} em ${nRal} RAL`);
  return { cols: lista.cols + 1, linhas: novas, url: lista.url, nRal, nRec };
}

async function coletarRal(base, trilha) {
  const top = await abrir(base + RAL_PATH, {}, trilha);
  if (ehLogin(top.html)) throw new Error('sessao');
  const qf = quadros(top.html).find(q => q.nome === F_FILTRO);
  if (!qf) throw new Error(`estrutura:quadro ${F_FILTRO} não encontrado`);
  const fp = await abrir(juntarUrl(top.url, qf.src), {}, trilha);
  const f = formularios(fp.html).find(x => Object.prototype.hasOwnProperty.call(x.selects, 'indic_tipo_recup'));
  if (!f) throw new Error('estrutura:filtro de tipo (indic_tipo_recup) não encontrado');
  const ops = f.selects.indic_tipo_recup || [];
  if (!ops.includes('RAL')) {
    throw new Error(`estrutura:opção RAL não existe no filtro (${ops.join(',')})`);
  }
  const campos = { ...f.campos, indic_tipo_recup: 'RAL' };
  /* Limpa filtros de CF/regional/tipo eventualmente marcados na aba do SIR para coletar todas as CFs e RALs de Qualidade */
  for (const [selName, selOps] of Object.entries(f.selects || {})) {
    if (selName === 'indic_tipo_recup') continue;
    if (!/(cf|area|reg|tipo|anorm|qual|exec|centr|unid|uf|est)/i.test(selName)) continue;
    const allOpt = (selOps || []).find(v => {
      const u = String(v || '').trim().toUpperCase();
      return u === '' || u === '0' || u === 'TODOS' || u === 'TODAS' || u === 'ALL';
    });
    if (allOpt !== undefined) campos[selName] = allOpt;
  }
  if (Object.prototype.hasOwnProperty.call(f.botoes, 'confirma')) {
    campos.confirma = f.botoes.confirma;
  }
  const res = await abrir(juntarUrl(fp.url, f.action), { method: f.method, campos }, trilha);
  if (ehLogin(res.html)) throw new Error('sessao');
  let lista = await acharLista(res.html, res.url, 0, trilha);
  if (!lista) {
    const top2 = await abrir(base + RAL_PATH, {}, trilha);
    if (ehLogin(top2.html)) throw new Error('sessao');
    lista = await acharLista(top2.html, top2.url, 0, trilha);
  }
  if (!lista) throw new Error('estrutura:lista de RAL não encontrada depois do filtro');
  const comAss = await anexarAssociadas(lista, trilha);
  const csv = paraCsv(comAss, [...HEAD_RAL, 'RECs Assoc.'], 'RAL');
  const linhasDados = comAss.linhas.filter(r => !(r[0] === HEAD_RAL[0] && r[1] === HEAD_RAL[1]));
  const nQual = linhasDados.filter(r => r.join(' ').toUpperCase().includes('QUALIDADE')).length;
  const nRalOp = Math.max(0, csv.n - nQual);
  return { ...csv, nRalOp, nQual, nRalAss: comAss.nRal, nRecAss: comAss.nRec };
}

/* ── v1.1: histórico das RECs (Ficha Técnica) ──
   Roda depois do envio normal, sem segurar o ciclo; qualquer falha aqui não afeta RAL/REC.
   O que for lido segue junto com o próximo envio. */
let histEmAndamento = null;

async function lerCacheHist() {
  const r = await chrome.storage.local.get([CACHE_HIST_KEY]);
  return r[CACHE_HIST_KEY] || {};
}

async function histPendente() {
  const out = {};
  for (const [k, x] of Object.entries(await lerCacheHist())) {
    if (x.l && !x.env) out[k] = { d: x.d, at: x.at, l: x.l };
  }
  return out;
}

/* v1.3: segue a Ficha Técnica como o navegador faria: formulário do menu, redirecionamento por script e quadros */
async function procurarHistorico(url, trilha, prazo, rec) {
  const host = new URL(url).host;
  const fila = [{ url, method: 'GET', campos: null }];
  const vistos = new Set();
  while (fila.length && vistos.size < 16 && Date.now() < prazo) {
    const t = fila.shift();
    const chave = t.method + t.url + JSON.stringify(t.campos);
    if (vistos.has(chave)) continue;
    vistos.add(chave);
    const p = await abrir(t.url, { method: t.method, campos: t.campos, timeoutMs: 15000 }, trilha);
    if (ehLogin(p.html)) throw new Error('sessao');
    const h = extrairHistorico(p.html);
    if (h) return h;
    const naFicha = !!t.ficha || /ficha/i.test(safePath(t.url)) || /ficha/i.test(safePath(p.url));
    const mesmoSir = rel => {
      try {
        const x = new URL(juntarUrl(p.url, rel));
        if (x.host === host) return x.toString();
        if (naFicha) addTrilha(trilha, `Outro servidor: ${x.host}${x.pathname}`);
      } catch (e) { /* endereço inválido */ }
      return '';
    };
    const prox = proximasTelas(p.html, rec, naFicha).map(x => ({ ...x, url: mesmoSir(x.url), ficha: true })).filter(x => x.url);
    if (naFicha) addTrilha(trilha, `Ficha ${safePath(t.url).split('/').pop()}: ${retratoFicha(p.html)}`);
    else if (!prox.length) addTrilha(trilha, `Links em ${safePath(t.url)}: ${mapaPagina(p.html).join(' ') || 'nenhum'}`);
    fila.unshift(...prox);
    fila.push(...quadros(p.html).filter(q => consultaSegura(q.src)).map(q => ({ url: mesmoSir(q.src), method: 'GET', campos: null, ficha: naFicha })).filter(x => x.url));
  }
  return null;
}

/* ── v1.4: lê como uma pessoa faria ──
   Abre a REC em uma aba em segundo plano, clica em "Ficha Téc.", abre "Últimas Recuperações",
   lê número, causa e fechamento e fecha a aba. Não clica em mais nada. */
const semUrl = e => String(e && e.message ? e.message : e).replace(/https?:\/\/\S+/g, '<url>');   /* o endereço leva a designação: fora do diagnóstico */
const dormir = ms => new Promise(r => setTimeout(r, ms));
const comPrazo = (p, ms) => Promise.race([p, dormir(ms).then(() => { throw new Error('a página não respondeu'); })]);

/* Roda dentro de cada quadro da página (não pode usar nada de fora dela).
   clicar: '' = só olha · 'ficha' = clica na aba · 'ult' = abre a seção (vez = 0, 1, 2: título, ícone ao lado, linha) */
function naPagina(clicar, vez) {
  const norm = t => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').trim().toUpperCase();
  /* a aba é só nossa: um aviso do SIR não pode travar a leitura, e nenhuma confirmação é aceita */
  window.alert = () => {}; window.confirm = () => false; window.prompt = () => null;
  const RX = { ficha: /^FICHA TEC(N(ICA|\.)?|\.)?$/, ult: /^[+\-\s]*ULTIMAS? RECUPERAC(OES|AO)$/ };
  const achar = rx => [...document.querySelectorAll('a,td,th,li,div,span,button,font,b,strong,p,label,legend,h1,h2,h3,h4,h5,input,img,area')].filter(e => {
    if (e.childElementCount > 5) return false;
    const t = e.matches('input') ? e.value : e.matches('img,area') ? e.alt || e.title : e.textContent;
    return t && t.length < 80 && rx.test(norm(t));
  }).pop();   /* o último é o mais interno: o clique sobe até quem trata */
  if (clicar) {
    let e = achar(RX[clicar]);
    if (!e) return { ok: false };
    if (vez) {
      /* só dentro da barra do próprio título: sobe enquanto o texto continuar sendo só "Últimas Recuperações" */
      let barra = e;
      while (barra.parentElement && RX[clicar].test(norm(barra.parentElement.textContent))) barra = barra.parentElement;
      const alvo = vez === 1 ? [...barra.querySelectorAll('img')].find(i => !/assum|exec|grav|salv|exclu|encerr|alter|cancel|finaliz|remov|submit/i.test((i.getAttribute('onclick') || '') + (i.alt || '') + (i.title || '') + ((i.closest('a') || {}).href || ''))) : barra;
      if (!alvo || (vez === 1 && alvo.closest('form') && alvo.closest('button,input'))) return { ok: false };
      e = alvo;
    }
    /* responde antes de clicar: o clique pode trocar a página */
    setTimeout(() => e.click(), 0);
    return { ok: true };
  }
  const out = { p: location.pathname, h: location.host, login: !!document.querySelector('input[type=password]'), tab: document.querySelectorAll('table').length };
  out.fora = [...document.querySelectorAll('iframe,frame')].map(f => { try { const u = new URL(f.src); return /^http/.test(u.protocol) && u.host !== location.host ? u.host + u.pathname : ''; } catch (x) { return ''; } }).filter(Boolean);
  for (const t of document.querySelectorAll('table')) {
    let col = null; const l = [];
    for (const tr of t.rows) {
      const c = [...tr.cells].map(x => (x.textContent || '').replace(/\s+/g, ' ').trim()), h = c.map(norm);
      if (!col) {
        const n = h.findIndex(x => x.length < 40 && /RECUPERACAO$|RECUP\.?$/.test(x)), ca = h.findIndex(x => x.length < 40 && /\bCAUSA\b/.test(x)), f = h.findIndex(x => x.length < 40 && /^(DATA (DE |DO )?)?FECHAMENTO/.test(x));
        if (n > -1 && ca > -1 && f > -1) col = { n, ca, f, r: h.findIndex(x => /^RESPONS/.test(x)), t: h.findIndex(x => /^TEMPO/.test(x)) };
        continue;
      }
      const m = /(\d{4,8})\s*\/\s*(20\d\d)/.exec(c[col.n] || '');
      if (m) l.push({ n: `REC-${m[1]}/${m[2]}`, c: c[col.ca] || '', f: c[col.f] || '', r: c[col.r] || '', t: c[col.t] || '' });
    }
    if (col && (!out.linhas || l.length > out.linhas.length)) out.linhas = l.slice(0, 10);
  }
  out.ficha = !!achar(RX.ficha);
  out.ult = !!achar(RX.ult);
  out.nada = out.ult && /(NENHUMA?|NAO HA|NAO EXISTEM?|NAO FORAM|SEM) .{0,40}RECUPERAC/.test(norm(document.body && document.body.textContent).slice(0, 200000));
  return out;
}

/* v1.4.1: se o navegador encerrar a extensão no meio da leitura, a aba ficava aberta. Fecha só as que nós abrimos. */
async function fecharAbasHist() {
  const ids = (await chrome.storage.session.get([HIST_ABAS_KEY]))[HIST_ABAS_KEY] || [];
  for (const id of ids) await chrome.tabs.remove(id).catch(() => { /* já fechada */ });
  if (ids.length) await chrome.storage.session.remove([HIST_ABAS_KEY]);
}

async function lerPelaAba(url, trilha, prazo) {
  await fecharAbasHist();
  const aba = await chrome.tabs.create({ url, active: false });
  await chrome.storage.session.set({ [HIST_ABAS_KEY]: [aba.id] }).catch(() => { /* a leitura segue */ });
  const ini = Date.now(), fim = Math.min(prazo, ini + HIST_ABA_MS);
  const rodar = async (args, quadro) => comPrazo(chrome.scripting.executeScript({
    target: quadro === undefined ? { tabId: aba.id, allFrames: true } : { tabId: aba.id, frameIds: [quadro] },
    world: 'MAIN', func: naPagina, args
  }), 6000);
  let nF = 0, nU = 0, tF = 0, tU = 0, vazia = 0, ult = [], erro = '';
  try {
    while (Date.now() < fim) {
      await dormir(500);
      try { ult = (await rodar(['', 0])).filter(x => x && x.result); erro = ''; }
      catch (e) {
        erro = semUrl(e);
        if (!(await chrome.tabs.get(aba.id).catch(() => null))) throw new Error('a aba do SIR foi fechada antes de terminar');
        continue;   /* a página ainda está trocando */
      }
      const com = ult.find(x => x.result.linhas && x.result.linhas.length) || ult.find(x => x.result.linhas);
      if (com && (com.result.linhas.length || ++vazia > 4)) {
        return com.result.linhas.map(r => ({ n: r.n, c: limpo(r.c).slice(0, 80), r: limpo(r.r).slice(0, 12), t: limpo(r.t).slice(0, 12), f: limpo(r.f).slice(0, 16) }));
      }
      if (com) continue;
      if (ult.some(x => x.result.login)) throw new Error('sessao');
      const agora = Date.now(), carregou = ((await chrome.tabs.get(aba.id).catch(() => null)) || {}).status === 'complete';
      if (!carregou && agora - ini < 8000) continue;
      const u = ult.find(x => x.result.ult), f = ult.find(x => x.result.ficha);
      if (u) {
        if (nU && u.result.nada) return [];
        if (nU < 3 && agora - tU > 4000) { await rodar(['ult', nU], u.frameId).catch(() => 0); nU++; tU = Date.now(); }
      } else if (f && nF < 3 && agora - tF > 8000) { await rodar(['ficha', 0], f.frameId).catch(() => 0); nF++; tF = Date.now(); }
    }
    /* diagnóstico: só caminhos de página e o que foi achado, nunca dados do cliente */
    addTrilha(trilha, `Aba: cliques Ficha ${nF} · Últimas ${nU}${erro ? ' · ' + erro : ''}`);
    for (const x of ult.slice(0, 12)) addTrilha(trilha, `Quadro ${x.result.p} t:${x.result.tab}${x.result.ficha ? ' [Ficha Téc.]' : ''}${x.result.ult ? ' [Últimas Rec.]' : ''}${x.result.fora.length ? ' outro servidor: ' + x.result.fora.join(',') : ''}`);
    return null;
  } finally {
    await chrome.tabs.remove(aba.id).catch(() => { /* já fechada */ });
    await chrome.storage.session.remove([HIST_ABAS_KEY]).catch(() => { /* extra */ });
  }
}

/* v1.2: resumo que segue no envio, para o painel dizer por que o histórico não veio */
async function resumoHist() {
  const c = Object.values(await lerCacheHist());
  const t = (await chrome.storage.local.get([HIST_TRILHA_KEY]))[HIST_TRILHA_KEY] || [];
  const falhas = c.filter(x => x.falha && !x.l).length;
  const login = t.some(x => /pediu login/.test(x));
  return { v: chrome.runtime.getManifest().version, ok: c.filter(x => x.l).length, falhas, login, diag: falhas || login ? t.slice(-24) : [] };
}

async function coletarHistoricos(base, recCsv, enviados, seq, links = {}, pedidos = []) {
  await fecharAbasHist().catch(() => { /* extra */ });
  const cache = await lerCacheHist();
  for (const k of enviados) if (cache[k]) cache[k].env = true;
  const vivas = new Map();
  for (const linha of recCsv.split('\n').slice(1)) {
    const c = linha.split(';');
    const m = RX_REC.exec((c[2] || '').trim());
    if (m && ehCfAlvo(c[6] || '')) vivas.set(`REC-${m[2]}/${m[3]}`, { num: m[2], ano: m[3], desig: (c[4] || '').trim() });
  }
  for (const k of Object.keys(cache)) if (!vivas.has(k)) delete cache[k];

  const agora = Date.now();
  /* v1.4.1: só lê a REC cujo Histórico alguém abriu no painel; antes varria todas e enchia o navegador de abas */
  const pedida = k => pedidos.includes(k);
  const fila = [...vivas.entries()]
    .filter(([k]) => { const x = cache[k]; return pedida(k) && (!x || agora - (x.tent || 0) > (x.falha ? HIST_TENTA_MS : HIST_RENOVA_MS)); })
    .sort(([a], [b]) => (cache[a] ? cache[a].tent || 0 : 0) - (cache[b] ? cache[b].tent || 0 : 0))
    .slice(0, HIST_POR_CICLO);
  const trilha = [];
  let ok = 0;
  let falhas = 0;
  const prazo = agora + HIST_PRAZO_MS;
  for (const [k, r] of fila) {
    if (seq !== cicloSeq || Date.now() > prazo - (ok + falhas ? 12000 : 0)) break;
    const antes = cache[k] || {};
    const passos = [];
    try {
      const url = urlFichaRec(base, r.num, r.ano, r.desig);
      let l = null, semAba = false;
      try { l = await lerPelaAba(url, passos, prazo); }
      catch (e) {
        if (e && /sessao|foi fechada/.test(e.message)) throw e;
        semAba = true;
        addTrilha(passos, `Sem aba (${semUrl(e)}); lendo sem abrir a página`);
      }
      if (semAba) l = await procurarHistorico(url, passos, prazo, r);
      if (semAba && !l && links[k] && new URL(links[k]).host === new URL(base).host) {
        addTrilha(passos, '2º caminho: link da lista de REC');
        l = await procurarHistorico(links[k], passos, prazo, r);
      }
      if (!l) throw new Error('tabela não encontrada');
      cache[k] = { d: r.desig, at: Date.now(), tent: Date.now(), l: l.filter(x => x.n !== k), env: false };
      ok++;
    } catch (e) {
      if (e && e.message === 'sessao') { trilha.push(...passos.slice(-22), 'Histórico: a Ficha Técnica pediu login'); break; }
      cache[k] = { ...antes, tent: Date.now(), falha: true };
      if (!falhas++) trilha.push(...passos.slice(-22), `Histórico ${k}: ${e && e.message ? e.message : e}`.slice(0, 180));
    }
  }
  await chrome.storage.local.set({ [CACHE_HIST_KEY]: cache });
  if (fila.length && seq === cicloSeq) {
    /* chave própria: não regrava o estado do coletor fora do ciclo */
    await chrome.storage.local.set({ [HIST_TRILHA_KEY]: [...trilha, `Histórico: ${ok} lida(s), ${falhas} sem tabela, de ${vivas.size} REC`] });
  }
}

/* ── v1.5: Fechamento Técnico dos tickets da Lixeira ──
   O painel pede (até 10 por minuto); aqui abre a tela de consulta da RAL ou da REC, lê só a data e a hora, e envia no
   próximo ciclo. Primeiro lê sem abrir nada; só se não achar o campo usa uma aba em segundo plano (no máximo 1 por minuto). */
let fecEmAndamento = null;
async function lerFec() { return (await chrome.storage.local.get([CACHE_FEC_KEY]))[CACHE_FEC_KEY] || {}; }
/* Roda dentro de cada quadro da aba: devolve a página com os valores dos campos. Não clica em nada. */
function paginaComValores() {
  window.alert = () => {}; window.confirm = () => false; window.prompt = () => null;
  if (document.querySelector('input[type=password]')) return { login: true, html: '' };
  document.querySelectorAll('input').forEach(i => { if (!/^(hidden|password)$/i.test(i.type)) i.setAttribute('value', i.value); });
  return { login: false, html: document.documentElement ? document.documentElement.outerHTML.slice(0, 600000) : '' };
}
async function fechamentoPelaAba(url, prazo) {
  await fecharAbasHist();
  const aba = await chrome.tabs.create({ url, active: false });
  await chrome.storage.session.set({ [HIST_ABAS_KEY]: [aba.id] }).catch(() => { /* a leitura segue */ });
  const fim = Math.min(prazo, Date.now() + 15000);
  let vazio = 0;
  try {
    while (Date.now() < fim) {
      await dormir(1000);
      let rs;
      try { rs = await comPrazo(chrome.scripting.executeScript({ target: { tabId: aba.id, allFrames: true }, world: 'MAIN', func: paginaComValores }), 6000); }
      catch (e) { if (!(await chrome.tabs.get(aba.id).catch(() => null))) return null; continue; }
      if (rs.some(x => x && x.result && x.result.login)) throw new Error('sessao');
      const l = rs.map(x => (x && x.result ? extrairFechamentoTecnico(x.result.html) : null));
      const f = l.find(Boolean);
      if (f) return f;
      if (l.includes('') && ++vazio > 2) return '';
    }
    return vazio ? '' : null;
  } finally {
    await chrome.tabs.remove(aba.id).catch(() => { /* já fechada */ });
    await chrome.storage.session.remove([HIST_ABAS_KEY]).catch(() => { /* extra */ });
  }
}
async function fechamentoSemAba(url, prazo) {
  const host = new URL(url).host, fila = [url], vistos = new Set();
  let achou = null;
  while (fila.length && vistos.size < 10 && Date.now() < prazo) {
    const u = fila.shift();
    if (vistos.has(u)) continue;
    vistos.add(u);
    const p = await abrir(u, { timeoutMs: 12000 }, []);
    if (ehLogin(p.html)) throw new Error('sessao');
    const f = extrairFechamentoTecnico(p.html);
    if (f) return f;
    if (f === '') achou = '';
    for (const q of quadros(p.html)) {
      if (!consultaSegura(q.src)) continue;
      try { const x = new URL(juntarUrl(p.url, q.src)); if (x.host === host) fila.push(x.toString()); } catch (e) { /* endereço inválido */ }
    }
  }
  return achou;
}
async function coletarFechamentos(base, pedidos, enviados, seq) {
  const lidos = await lerFec();
  for (const k of enviados) delete lidos[k];
  const prazo = Date.now() + FEC_PRAZO_MS;
  const aba = (await chrome.storage.local.get([FEC_ABA_KEY]))[FEC_ABA_KEY] || { falhas: 0, ate: 0 };
  let usouAba = Date.now() < aba.ate;
  for (const { id, d } of pedidos.slice(0, 10)) {
    if (seq !== cicloSeq || Date.now() > prazo - 5000) break;
    const url = urlTicket(base, id, d);
    if (!url) continue;
    try {
      let f = await fechamentoSemAba(url, prazo);
      if (f === null && !usouAba && Date.now() < prazo - 12000) {
        usouAba = true;
        f = await fechamentoPelaAba(url, prazo);
        /* a aba também não achou o campo 3 vezes seguidas: descansa 6 h, para não ficar abrindo aba à toa */
        const falhas = f === null ? aba.falhas + 1 : 0;
        await chrome.storage.local.set({ [FEC_ABA_KEY]: falhas >= 3 ? { falhas: 0, ate: Date.now() + 6 * 3600000 } : { falhas, ate: 0 } });
      }
      lidos[id] = f === null ? '?' : f;   /* v1.5.1: '?' = abriu a tela e não achou o campo */
    } catch (e) {
      if (e && e.message === 'sessao') break;   /* o próximo ciclo entra de novo; o servidor pede outra vez */
      lidos[id] = '?';
    }
  }
  await chrome.storage.local.set({ [CACHE_FEC_KEY]: lidos });
}

async function enviarServidor(cfg, ralCsv, recCsv, usuario, apelido, hist = {}, ext = null, fec = {}) {
  const ident = String(apelido || usuario || '').trim();
  const by = ident ? `Extensão SIR (${ident})` : 'Extensão SIR';
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 50000);
  let res;
  try {
    res = await fetch(cfg.serverUrl + '/ingest', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify({
        token: cfg.token,
        ral: ralCsv,
        rec: recCsv,
        ...(Object.keys(hist).length ? { hist } : {}),
        ...(ext ? { ext } : {}),
        ...(Object.keys(fec).length ? { fec } : {}),
        ...(fecEmAndamento ? {} : { fecLivre: true }),
        by: by.slice(0, 40)
      }),
      signal: ctrl.signal
    });
  } catch (e) {
    clearTimeout(timer);
    throw new Error('servidor:rede ' + (e && e.message ? e.message : String(e)));
  }
  clearTimeout(timer);
  if (res.status === 403) throw new Error('servidor:codigo');
  if (!res.ok) throw new Error(`servidor:resposta ${res.status}`);
  return res.json();
}

function explicarErro(msg, modo) {
  const str = String(msg || '');
  const tipo = str.split(':')[0];
  switch (tipo) {
    case 'config':
      return 'Extensão sem código do servidor. Peça um novo .zip pelo SIR Dashboard (Meu coletor).';
    case 'credenciais':
      return 'Informe seu usuário e senha do SIR, ou troque para "Sessão aberta".';
    case 'login':
      return modo === 'sessao'
        ? 'Sessão do SIR não está aberta ou expirou no navegador. Entre no SIR em uma aba ou use "Login do SIR".'
        : 'O SIR não aceitou seu usuário ou senha. Confira e digite novamente (coletor pausado por segurança).';
    case 'estrutura':
      return `A tela do SIR está diferente do esperado (${str}).`;
    case 'formato':
      return `A lista do SIR veio com colunas diferentes (${str}).`;
    case 'vazio':
      return `A lista (${str}) veio vazia. Tentaremos de novo na próxima coleta.`;
    case 'servidor':
      if (str === 'servidor:codigo') {
        return 'Esta cópia da extensão ficou antiga ou foi revogada. Peça um novo .zip no SIR Dashboard.';
      }
      return `Não consegui entregar os dados ao painel (${str}).`;
    default:
      return 'Não consegui acessar o SIR. Confira se este computador está na intranet da Claro ou na VPN.';
  }
}

async function executarCicloInterno(forcarLogin = false, seq = cicloSeq) {
  const st = await lerEstado();
  const trilha = [];
  await salvarEstado({ rodando: true });

  const modoUsado = st.modo;
  try {
    const cfg = await lerConfig();
    if (!configValida(cfg)) throw new Error('config');

    const senha = await obterSenhaEfetiva(st);
    let rede = st.redeAtual;

    const garantirLogin = async (forcar) => {
      if (st.modo === 'sessao') {
        rede = await detectarSessaoAberta(st.redePref, trilha);
      } else if (!st.logado || !rede || forcar) {
        rede = await entrarSir(st.usuario, senha, st.redePref, trilha);
      }
      return rede;
    };

    rede = await garantirLogin(forcarLogin);

    let rec, ral;
    try {
      rec = await coletarRec(rede.base, false, trilha);
      ral = await coletarRal(rede.base, trilha);
    } catch (e) {
      if (e && e.message === 'sessao') {
        addTrilha(trilha, 'Sessão SIR expirou; reconectando...');
        rede = await garantirLogin(true);
        rec = await coletarRec(rede.base, true, trilha);
        ral = await coletarRal(rede.base, trilha);
      } else {
        throw e;
      }
    }

    if (seq !== cicloSeq) {
      await salvarEstado({ rodando: false });
      return { ok: false, cancelled: true };
    }

    addTrilha(trilha, `Enviando ao painel (RAL ${ral.n} · REC ${rec.n})...`);
    const hist = await histPendente();
    const fec = fecEmAndamento ? {} : await lerFec().catch(() => ({}));
    const j = await enviarServidor(cfg, ral.csv, rec.csv, st.usuario, st.apelido, hist, await resumoHist().catch(() => null), fec);

    if (seq !== cicloSeq) {
      await salvarEstado({ rodando: false });
      return { ok: false, cancelled: true };
    }

    await salvarEstado({
      rodando: false,
      logado: true,
      redeAtual: rede,
      ultimoEnvio: Date.now(),
      ultimoStatus: 'ok',
      ralCount: ral.nRalOp != null ? ral.nRalOp : ral.n,
      qualCount: ral.nQual || 0,
      recCount: rec.n,
      assocCount: ral.nRecAss || 0,
      assocRals: ral.nRalAss || 0,
      novos: Number(j && j.novos ? j.novos : 0),
      erroMsg: '',
      erroFriendly: '',
      trilha
    });
    if (!histEmAndamento && !fecEmAndamento) {   /* v1.5: uma aba de leitura por vez */
      const enviados = j && j.histOk ? Object.keys(hist) : [];
      histEmAndamento = coletarHistoricos(rede.base, rec.csv, enviados, seq, rec.links, j && Array.isArray(j.pedidos) ? j.pedidos : [])
        .catch(() => { /* o histórico é extra: não derruba a coleta */ })
        .finally(() => { histEmAndamento = null; });
    }
    if (!fecEmAndamento) {
      /* depois do histórico: os dois usam a mesma aba de leitura */
      fecEmAndamento = Promise.resolve(histEmAndamento)
        .then(() => coletarFechamentos(rede.base, j && Array.isArray(j.fecPedidos) ? j.fecPedidos : [], j && j.fecOk ? Object.keys(fec) : [], seq))
        .catch(() => { /* extra: não derruba a coleta */ })
        .finally(() => { fecEmAndamento = null; });
    }
    return { ok: true };
  } catch (e) {
    if (seq !== cicloSeq) {
      await salvarEstado({ rodando: false });
      return { ok: false, cancelled: true };
    }
    const msg = e && e.message ? e.message : String(e);
    const friendly = explicarErro(msg, modoUsado);
    const desativar = msg === 'login' && modoUsado === 'login';
    if (desativar) await configurarAlarme(false);

    const atual = await lerEstado();
    await salvarEstado({
      rodando: false,
      ativo: desativar ? false : !!atual.ativo,
      logado: msg.startsWith('servidor') ? !!atual.logado : false,
      ultimoStatus: 'error',
      erroMsg: msg,
      erroFriendly: friendly,
      trilha
    });
    return { ok: false, error: friendly };
  }
}

function executarCiclo(forcarLogin = false, seq = cicloSeq) {
  if (cicloEmAndamento) return cicloEmAndamento;
  cicloEmAndamento = executarCicloInterno(forcarLogin, seq).finally(() => {
    cicloEmAndamento = null;
  });
  return cicloEmAndamento;
}

chrome.runtime.onInstalled.addListener(async () => {
  try {
    await chrome.storage.local.remove([CACHE_HIST_KEY, HIST_TRILHA_KEY, FEC_ABA_KEY]);   /* versão nova tenta tudo de novo */
    const st = await lerEstado();
    const atualizado = st.rodando && !cicloEmAndamento ? await salvarEstado({ rodando: false }) : st;
    await atualizarBadge(atualizado);
    await configurarAlarme(!!atualizado.ativo);
    if (atualizado.ativo) await executarCiclo(false);
  } catch (e) {
    /* evita erro não tratado em evento de instalação MV3 */
  }
});

chrome.runtime.onStartup.addListener(async () => {
  try {
    const st = await lerEstado();
    const patch = { rodando: false };
    if (!st.lembrar && st.modo === 'login') {
      patch.ativo = false;
      await configurarAlarme(false);
    } else {
      await configurarAlarme(!!st.ativo);
    }
    const atualizado = await salvarEstado(patch);
    if (atualizado.ativo) await executarCiclo(true);
  } catch (e) {
    /* evita erro não tratado em evento de inicialização MV3 */
  }
});

chrome.alarms.onAlarm.addListener(async (alarm) => {
  if (alarm.name !== ALARM_NAME) return;
  try {
    let st = await lerEstado();
    if (st.rodando && !cicloEmAndamento) st = await salvarEstado({ rodando: false });
    if (!st.ativo) {
      await configurarAlarme(false);
      return;
    }
    await executarCiclo(false);
  } catch (e) {
    /* evita erro não tratado em evento de alarme MV3 */
  }
});

chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  (async () => {
    const tipo = msg && msg.type;
    if (tipo === 'GET_STATE') {
      let st = await lerEstado();
      if (st.rodando && !cicloEmAndamento) st = await salvarEstado({ rodando: false });
      const [cfg, senha, ht] = await Promise.all([lerConfig(), obterSenhaEfetiva(st), chrome.storage.local.get([HIST_TRILHA_KEY])]);
      sendResponse({
        ok: true,
        configOk: configValida(cfg),
        state: {
          ...st,
          trilha: [...(st.trilha || []), ...(ht[HIST_TRILHA_KEY] || [])],
          senhaSalva: undefined,
          temSenha: Boolean(senha)
        }
      });
      return;
    }

    if (tipo === 'START') {
      const modo = msg.modo === 'sessao' ? 'sessao' : 'login';
      const usuario = String(msg.usuario || '').trim();
      const apelido = String(msg.apelido || '').trim().slice(0, 22);
      const senhaInput = String(msg.senha || '');
      const lembrar = msg.lembrar !== false;
      const redePref = ['auto', '1', '2'].includes(msg.redePref) ? msg.redePref : 'auto';
      const stAtual = await lerEstado();
      const senhaFinal = senhaInput || (await obterSenhaEfetiva(stAtual));

      if (modo === 'login' && (!usuario || !senhaFinal)) {
        sendResponse({ ok: false, error: 'Informe o usuário e a senha do SIR.' });
        return;
      }

      const seq = ++cicloSeq;
      if (cicloEmAndamento) {
        try { await cicloEmAndamento; } catch (e) { /* aguarda término do ciclo substituído */ }
      }

      if (lembrar) {
        await salvarSenhaSessao('');
      } else {
        await salvarSenhaSessao(senhaFinal);
      }

      await salvarEstado({
        ativo: true,
        modo,
        usuario,
        apelido,
        senhaSalva: lembrar ? senhaFinal : '',
        lembrar,
        redePref,
        logado: false,
        erroMsg: '',
        erroFriendly: ''
      });
      await configurarAlarme(true);
      const r = await executarCiclo(true, seq);
      const stPos = await lerEstado();
      sendResponse({
        ...r,
        state: { ...stPos, senhaSalva: undefined, temSenha: Boolean(await obterSenhaEfetiva(stPos)) }
      });
      return;
    }

    if (tipo === 'STOP') {
      cicloSeq++;
      await fecharAbasHist().catch(() => { /* extra */ });
      await configurarAlarme(false);
      const stPos = await salvarEstado({ ativo: false, rodando: false });
      sendResponse({ ok: true, state: { ...stPos, senhaSalva: undefined, temSenha: Boolean(await obterSenhaEfetiva(stPos)) } });
      return;
    }

    if (tipo === 'SYNC_NOW') {
      const st = await lerEstado();
      if (!st.ativo) await configurarAlarme(true);
      await salvarEstado({ ativo: true });
      const r = await executarCiclo(false, cicloSeq);
      const stPos = await lerEstado();
      sendResponse({
        ...r,
        state: { ...stPos, senhaSalva: undefined, temSenha: Boolean(await obterSenhaEfetiva(stPos)) }
      });
      return;
    }

    if (tipo === 'CLEAR_CREDS') {
      cicloSeq++;
      await configurarAlarme(false);
      await salvarSenhaSessao('');
      await chrome.storage.local.remove([CACHE_HIST_KEY, HIST_TRILHA_KEY]);
      const stPos = await salvarEstado({
        ativo: false,
        rodando: false,
        logado: false,
        usuario: '',
        apelido: '',
        senhaSalva: '',
        ultimoStatus: 'idle',
        erroMsg: '',
        erroFriendly: ''
      });
      sendResponse({ ok: true, state: { ...stPos, senhaSalva: undefined, temSenha: false } });
      return;
    }

    sendResponse({ ok: false, error: 'Comando desconhecido' });
  })().catch(e => {
    sendResponse({ ok: false, error: e && e.message ? e.message : String(e) });
  });
  return true;
});
