/* GERADO por scripts/gerar.mjs — não edite aqui; edite os arquivos de origem listados em scripts/pacote.json */
;/* ── js/acoes-index.js ── */
/* v273: busca com espera (debounce) — na BACKUP filtra 180 ms depois da última tecla; na Principal continua na hora */
const _sirDebT = {};
function _sirDeb(id, fn) {
  if (!/\/backup\//.test(location.pathname)) { fn(); return; }
  clearTimeout(_sirDebT[id]); _sirDebT[id] = setTimeout(fn, 180);
}
/* v176 — Ações dos botões do index.html (antes eram onclick="..." escritos na página).
   GERADO na migração: cada número corresponde ao atributo data-acao-<evento>="N" no index.html.
   Para um botão novo no index.html: acrescente aqui a próxima ação e use data-acao-click="N".
   Ligadas por js/acoes.js. Mantém o mesmo comportamento: `this` = o elemento, `event` = o evento. */
const SIR_ACOES_INDEX = {
  1: function (event) { openAppMenu(); },   /* click */
  2: function (event) { loadNow(); },   /* click */
  3: function (event) { toggleNotifications(); },   /* click */
  4: function (event) { cycleThemeMode(); },   /* click */
  5: function (event) { closeAppMenu(); },   /* click */
  6: function (event) { closeAppMenu(); },   /* click */
  7: function (event) { openSettings(); },   /* click */
  8: function (event) { openTrash(); },   /* click */
  9: function (event) { toggleSirSubmenu(this); },   /* click */
  10: function (event) { openSirVisao('rede1'); },   /* click */
  11: function (event) { openSirVisao('rede2'); },   /* click */
  12: function (event) { closeAppMenu(); openPersonalizacao(); },   /* click */
  13: function (event) { dismissToast(); },   /* click */
  14: function (event) { toggleInboxBody(true); },   /* click */
  15: function (event) { if(event.key==='Enter'||event.key===' '){event.preventDefault();toggleInboxBody(true);}; },   /* keydown */
  16: function (event) { setInboxView('cards'); },   /* click */
  17: function (event) { setInboxView('list'); },   /* click */
  18: function (event) { acknowledgeAllInboxItems(); },   /* click */
  19: function (event) { openPersonalizacao(); },   /* click */
  20: function (event) { triggerPWAInstall(); },   /* click */
  21: function (event) { closeTorpedos(); },   /* click */
  22: function (event) { event.stopPropagation(); },   /* click */
  23: function (event) { pinModule('torpedo-modal'); },   /* click */
  24: function (event) { closeTorpedos(); },   /* click */
  25: function (event) { criarNovoTorpedo(); },   /* click */
  26: function (event) { salvarDadosTorpedo(); },   /* input */
  27: function (event) { calcSlaPanel(); },   /* input */
  28: function (event) { calcSlaPanel(); },   /* input */
  29: function (event) { calcSlaPanel(); },   /* input */
  30: function (event) { calcSlaPanel(); },   /* input */
  31: function (event) { aplicarSlaAoTorpedo(); },   /* click */
  32: function (event) { toggleSlaCalc(); },   /* click */
  33: function (event) { copiarTorpedo(); },   /* click */
  34: function (event) { encerrarTorpedo(); },   /* click */
  35: function (event) { closeMascaras(); },   /* click */
  36: function (event) { event.stopPropagation(); },   /* click */
  37: function (event) { pinModule('mascaras-modal'); },   /* click */
  38: function (event) { closeMascaras(); },   /* click */
  39: function (event) { salvarNomeMascara(); atualizarPreviewMascara(); },   /* input */
  40: function (event) { copiarMascaraVazia(); },   /* click */
  41: function (event) { adicionarMascaraVariacao(); },   /* click */
  42: function (event) { copiarMascaraCustom(); },   /* click */
  43: function (event) { limparMascaraCustom(); },   /* click */
  44: function (event) { closeScripts(); },   /* click */
  45: function (event) { event.stopPropagation(); },   /* click */
  46: function (event) { pinModule('scripts-modal'); },   /* click */
  47: function (event) { closeScripts(); },   /* click */
  48: function (event) { saveScript(); },   /* click */
  49: function (event) { cancelEditScript(); },   /* click */
  50: function (event) { _sirDeb('scripts', renderScriptsGrid); },   /* input — v273: espera a pessoa parar de digitar (BACKUP) */
  51: function (event) { closeHistorico(); },   /* click */
  52: function (event) { event.stopPropagation(); },   /* click */
  53: function (event) { exportarHistoricos(); },   /* click */
  54: function (event) { pinModule('historico-modal'); },   /* click */
  55: function (event) { closeHistorico(); },   /* click */
  56: function (event) { salvarHistorico(); },   /* click */
  57: function (event) { _sirDeb('hist', renderHistoricoList); },   /* input */
  58: function (event) { closeModal(); },   /* click */
  59: function (event) { event.stopPropagation(); },   /* click */
  60: function (event) { copyDesignations(); },   /* click */
  61: function (event) { copySelectedWA(this); },   /* click */
  62: function (event) { copyAllWA(this); },   /* click */
  63: function (event) { exportModalCSV(); },   /* click */
  64: function (event) { closeModal(); },   /* click */
  65: function (event) { _sirDeb('modal', filterModalTable); },   /* input */
  66: function (event) { sortModalTable('tag'); },   /* click */
  67: function (event) { sortModalTable('abertura'); },   /* click */
  68: function (event) { sortModalTable('extra'); },   /* click */
  69: function (event) { closeSettings(); },   /* click */
  70: function (event) { event.stopPropagation(); },   /* click */
  71: function (event) { closeSettings(); },   /* click */
  72: function (event) { deselectAll(); },   /* click */
  73: function (event) { startSavePreset(); },   /* click */
  74: function (event) { applySettings(); },   /* click */
  75: function (event) { switchTimerMode('cronometro'); },   /* click */
  76: function (event) { switchTimerMode('temporizador'); },   /* click */
  77: function (event) { toggleTimerFloat(); },   /* click */
  78: function (event) { timerStartPause(); },   /* click */
  79: function (event) { timerReset(); },   /* click */
  80: function (event) { adjustCountdown(60); },   /* click */
  81: function (event) { adjustCountdown(-60); },   /* click */
  82: function (event) { adjustCountdown(1); },   /* click */
  83: function (event) { adjustCountdown(-1); },   /* click */
  84: function (event) { timerCdStartPause(); },   /* click */
  85: function (event) { timerCdReset(); },   /* click */
  86: function (event) { closeSiglas(); },   /* click */
  87: function (event) { event.stopPropagation(); },   /* click */
  88: function (event) { pinModule('siglas-modal'); },   /* click */
  89: function (event) { closeSiglas(); },   /* click */
  90: function (event) { closeBackupModal(); },   /* click */
  91: function (event) { event.stopPropagation(); },   /* click */
  92: function (event) { closeBackupModal(); },   /* click */
  93: function (event) { exportBackup(); },   /* click */
  94: function (event) { handleBackupFileSelect(); },   /* change */
  95: function (event) { importBackup(); },   /* click */
  96: function (event) { cancelPersonalizacao(); },   /* click */
  97: function (event) { event.stopPropagation(); },   /* click */
  98: function (event) { cancelPersonalizacao(); },   /* click */
  99: function (event) { toggleCfgSection(this); },   /* click */
  100: function (event) { setDensity('normal'); },   /* click */
  101: function (event) { setDensity('compact'); },   /* click */
  102: function (event) { setViewMode('cards'); },   /* click */
  103: function (event) { setViewMode('bars'); },   /* click */
  104: function (event) { setViewMode('bubbles'); },   /* click */
  105: function (event) { setViewMode('heatmap'); },   /* click */
  106: function (event) { toggleCfgSection(this); },   /* click */
  107: function (event) { toggleCfgSection(this); },   /* click */
  108: function (event) { toggleCfgSection(this); },   /* click */
  109: function (event) { toggleSound(); syncCfgToggles(); },   /* click */
  110: function (event) { toggleContrast(); syncCfgToggles(); },   /* click */
  111: function (event) { toggleCfgSection(this); },   /* click */
  112: function (event) { triggerPWAInstall(); },   /* click */
  113: function (event) { toggleCfgSection(this); },   /* click */
  114: function (event) { cancelPersonalizacao(); openColetor(); },   /* click */
  115: function (event) { exportBackup(); },   /* click */
  116: function (event) { openBackupModal(); },   /* click */
  117: function (event) { cancelPersonalizacao(); },   /* click */
  118: function (event) { savePersonalizacao(); },   /* click */
  119: function (event) { closeQualidade(); },   /* click */
  120: function (event) { event.stopPropagation(); },   /* click */
  121: function (event) { closeQualidade(); },   /* click */
};
;/* ── js/acoes.js ── */
/* ══════════════════════════════════════════════════════════════
   v176 — Liga as ações dos elementos com data-acao-<evento>="N"
   (substitui onclick="..." / oninput="..." escritos no HTML, que a
   política de segurança CSP só aceita com 'unsafe-inline').

   Cada elemento recebe o próprio addEventListener, então o comportamento
   é o mesmo do atributo antigo: roda no próprio elemento, `this` é o
   elemento, event.stopPropagation() continua funcionando, e
   `return false` cancela a ação padrão.

   SirAcoes.ligar(raiz) liga o que estiver dentro de `raiz` e que ainda não
   foi ligado (para HTML criado depois, por exemplo por innerHTML).
   SirAcoes.registrar(fn) devolve o número para usar em data-acao-*.
   ══════════════════════════════════════════════════════════════ */
const SirAcoes = (function () {
  'use strict';
  const TIPOS = ['click', 'change', 'input', 'keydown', 'submit', 'keyup', 'focus', 'blur'];
  const tabela = Object.assign({}, typeof SIR_ACOES_INDEX === 'object' ? SIR_ACOES_INDEX : {});
  let proximo = 100000;   /* números dinâmicos não colidem com os do index.html */
  const ligados = new WeakMap();

  function ligarElemento(el) {
    let feitos = ligados.get(el);
    for (const tipo of TIPOS) {
      const id = el.getAttribute('data-acao-' + tipo);
      if (!id) continue;
      if (feitos && feitos.has(tipo)) continue;
      const fn = tabela[id];
      if (typeof fn !== 'function') {
        if (typeof sirErro === 'function') sirErro(new Error(`Ação ${id} (${tipo}) não existe`), 'acoes');
        continue;
      }
      el.addEventListener(tipo, function (ev) {
        /* um erro aqui chega ao coletor global (js/erros.js) com a pilha completa */
        if (fn.call(this, ev) === false) ev.preventDefault();
      });
      if (!feitos) { feitos = new Set(); ligados.set(el, feitos); }
      feitos.add(tipo);
    }
  }

  function ligar(raiz) {
    const r = raiz || document;
    const seletor = TIPOS.map(t => `[data-acao-${t}]`).join(',');
    if (r.nodeType === 1 && r.matches && r.matches(seletor)) ligarElemento(r);
    r.querySelectorAll(seletor).forEach(ligarElemento);
  }

  function registrar(fn) { const id = String(++proximo); tabela[id] = fn; return id; }

  return { ligar, registrar };
})();
window.SirAcoes = SirAcoes;
SirAcoes.ligar(document);
;/* ── js/rede.js ── */
/* ══════════════════════════════════════════════════════════════
   v273 — Camada de rede do painel (por enquanto só na BACKUP)
   Envolve o fetch do navegador, sem mudar nenhuma chamada existente:
   1. Chamadas duplicadas: o mesmo GET pedido de novo enquanto o primeiro
      ainda não voltou reaproveita a mesma resposta (uma ida ao servidor só).
   2. Tempo limite: GET para fora do painel que não tem limite próprio
      desiste em 12 s (antes podia ficar pendurado para sempre).
   3. Cache por aparelho dos dados que quase não mudam e são muito
      consultados: municípios do IBGE (7 dias), endereço por coordenada
      (7 dias), localização por IP (1 dia) e clima (10 min).
   4. Rastreio de lentidão: cada chamada que passa de 2,5 s fica registrada
      (últimas 50) — no console do navegador: sirLentas().
   O que vai para o nosso servidor (notas, lixeira, login…) só ganha os
   itens 1 e 4: nada é guardado em cache nem cortado por tempo.
   ══════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (!/\/backup\//.test(location.pathname) || !window.fetch) return;
  const nativo = window.fetch.bind(window);
  const voando = new Map();          /* url → Promise<Response> (GET em andamento) */
  const lentas = [];
  const LENTA_MS = 2500, TEMPO_MS = 12000;
  const CACHE = 'sir-api-v1';
  const TTL = [
    [/servicodados\.ibge\.gov\.br/, 7 * 864e5],
    [/nominatim\.openstreetmap\.org/, 7 * 864e5],
    [/api\.bigdatacloud\.net/, 864e5],
    [/api\.open-meteo\.com/, 10 * 6e4]
  ];
  const ttlDe = url => { const t = TTL.find(([re]) => re.test(url)); return t ? t[1] : 0; };

  function anotar(url, ms, ok) {
    if (ms < LENTA_MS) return;
    const u = url.replace(/([?&](key|token|k)=)[^&]+/gi, '$1…');   /* nada de chave no registro */
    lentas.push({ quando: new Date().toLocaleTimeString('pt-BR'), ms: Math.round(ms), ok, url: u.slice(0, 160) });
    if (lentas.length > 50) lentas.shift();
    console.info(`[SIR rede] lenta: ${Math.round(ms)} ms ${ok ? '' : '(falhou) '}— ${u.slice(0, 120)}`);
  }
  window.sirLentas = () => { console.table(lentas); return lentas.slice(); };

  async function doCache(url, ttl) {
    try {
      const c = await caches.open(CACHE), r = await c.match(url);
      if (!r) return null;
      const em = +r.headers.get('x-sir-em') || 0;
      return Date.now() - em < ttl ? r : null;
    } catch (e) { return null; }
  }
  async function guardar(url, res) {
    try {
      if (!res.ok) return;
      const corpo = await res.clone().blob();
      const h = new Headers(res.headers); h.set('x-sir-em', String(Date.now()));
      const c = await caches.open(CACHE);
      await c.put(url, new Response(corpo, { status: res.status, statusText: res.statusText, headers: h }));
    } catch (e) { window._sirIgnora?.(e, 'rede:cache'); }
  }

  window.fetch = function (entrada, opcoes) {
    let url, metodo;
    try {
      url = typeof entrada === 'string' ? entrada : (entrada && entrada.url) || String(entrada);
      metodo = ((opcoes && opcoes.method) || (entrada && entrada.method) || 'GET').toUpperCase();
    } catch (e) { return nativo(entrada, opcoes); }
    const t0 = performance.now();
    const fora = /^https?:/i.test(url) && new URL(url, location.href).origin !== location.origin;
    const nossoServidor = typeof SIR_PUSH_URL === 'string' && SIR_PUSH_URL && url.startsWith(SIR_PUSH_URL.replace(/\/+$/, ''));

    if (metodo !== 'GET' || (opcoes && opcoes.body)) {
      return nativo(entrada, opcoes).then(r => { anotar(url, performance.now() - t0, r.ok); return r; },
                                          e => { anotar(url, performance.now() - t0, false); throw e; });
    }

    const ttl = fora && !nossoServidor ? ttlDe(url) : 0;
    /* só GET simples (URL sem cabeçalhos/credenciais próprias) é deduplicado ou cortado por tempo */
    const simples = typeof entrada === 'string' && !(opcoes && (opcoes.headers || opcoes.credentials || opcoes.cache));
    const semLimite = simples && !(opcoes && opcoes.signal);
    const chave = url;
    if (voando.has(chave) && semLimite) return voando.get(chave).then(r => r.clone());

    const p = (async () => {
      if (ttl) { const c = await doCache(url, ttl); if (c) return c; }
      let op = opcoes, timer = null;
      if (fora && !nossoServidor && semLimite && typeof AbortController === 'function') {
        const ac = new AbortController();
        timer = setTimeout(() => ac.abort(new DOMException('Tempo esgotado (12 s)', 'TimeoutError')), TEMPO_MS);
        op = Object.assign({}, opcoes, { signal: ac.signal });
      }
      try {
        const r = await nativo(entrada, op);
        anotar(url, performance.now() - t0, r.ok);
        if (ttl) guardar(url, r);
        return r;
      } catch (e) { anotar(url, performance.now() - t0, false); throw e; }
      finally { if (timer) clearTimeout(timer); }
    })();
    if (semLimite) {
      voando.set(chave, p);
      p.then(() => voando.delete(chave), () => voando.delete(chave));
      return p.then(r => r.clone());
    }
    return p;
  };
})();
;/* ── js/config.js ── */
const URLS = {
  /* v143: o repositório público sir-dados saiu (está vazio). Os dados vêm do servidor do SIR,
     que só entrega para quem entrou com conta. */
  ral:         '',
  rec:         '',
  status:      '',
  /* v247: reserva pública de terceiros removida. Para voltar, restaure estes endereços:
     fallbackRal: 'https://raw.githubusercontent.com/cpralonrj-pralon/embratel-sir/refs/heads/main/dados_ral.csv'
     fallbackRec: 'https://raw.githubusercontent.com/cpralonrj-pralon/embratel-sir/refs/heads/main/dados_rec.csv' */
  fallbackRal: '',
  fallbackRec: ''
};

/* v267: regiões que o login do coletor ainda não enxerga no SIR (liberação pendente).
   Enquanto a região vier toda zerada, o cabeçalho dela mostra um aviso discreto "sem fonte".
   Quando o acesso ao ES for liberado, basta deixar a lista vazia: [] */
const REGIOES_SEM_FONTE = ['ES'];

const INTERVAL   = 120000; /* 2 min */
const CF_COL     = 'CF Exec.';

const STORAGE_TABLE  = 'sir_table_state_v5';
const STORAGE_INBOX  = 'sir_inbox_state_v5';
const STORAGE_TICKET = 'sir_ticket_state_v5';

const EVENT_COLORS = ['none','red','blue','green','yellow','purple','orange'];

const SWATCH_COLORS = [
  { key: 'none',   label: 'Limpar',  bg: '' },
  { key: 'red',    label: 'Verm.',   bg: '#ef4444' },
  { key: 'blue',   label: 'Azul',    bg: '#3b82f6' },
  { key: 'green',  label: 'Verde',   bg: '#10b981' },
  { key: 'yellow', label: 'Amar.',   bg: '#f59e0b' },
  { key: 'purple', label: 'Roxo',    bg: '#8b5cf6' },
  { key: 'orange', label: 'Laran.',  bg: '#f97316' },
];

const OBS_STATUSES = [
  { key: 'sem-acesso',    label: 'SEM ACESSO',    short: 'S.ACESSO', color: '#f59e0b' },
  { key: 'area-de-risco', label: 'ÁREA DE RISCO', short: 'A.RISCO',  color: '#ef4444' },
  { key: 'liberacao-noc', label: 'LIB. NOC',      short: 'LIB.NOC',  color: '#6366f1' }
];

const RAL_TYPE_ORDER = ['FOTONICO', 'BACKBONE', 'COLETOR', 'PPC', 'ACESSO CLIENTE'];

const REGIONS = {
  'CAPITAL': {
    'NO1': ['RT/RJO /NO1/NET/FO','RC/RJO /NO1/NET/FO'],
    'NO2': ['RT/RJO /NO2/NET/FO','RC/RJO /NO2/NET/FO'],
    'NO3': ['RT/RJO /NO3/PCS/FO','RC/RJO /NO3/NET/FO'],
    'OE1': ['RT/RJO /OE1/NET/FO','RC/RJO /OE1/NET/FO'],
    'SU2': ['RT/RJO /SU2/NET/FO','RC/RJO /SU2/NET/FO'],
    'CZS': ['RT/RJO /CZS/NET/FO','RC/RJO /CZS/NET/FO']
  },
  'INTERIOR': {
    'SUF': ['RT/RJO /SUF/NET/FO','RC/RJO /SUF/NET/FO'],
    'SEF': ['RT/RJO /SEF/NET/FO','RC/RJO /SEF/NET/FO'],
    'NOF': ['RT/RJO /NOF/NET/FO','RC/RJO /NOF/NET/FO'],
    'LGS': ['RT/RJO /LGS/NET/FO','RC/RJO /LGS/NET/FO'],
    'BX1': ['RT/RJO /BX1/NET/FO','RC/RJO /BX1/NET/FO'],
    'MTP': ['RT/RJO /MTP/NET/FO','RC/RJO /MTP/NET/FO']
  },
  'ES': {
    'MTN':  ['RT/VTA /MTN/FFA/FO'],
    'MTS':  ['RT/VTA /MTS/FFA/FO'],
    'NOR':  ['RT/VTA /NOR/FFA/FO'],
    'SUL':  ['RT/VTA /SUL/FFA/FO']
    /* v123: CF ESRC (RC-ES) removida do grupo ES a pedido do usuário */
  }
};

const CF_NAMES = {
  'MTN': 'Metropolitana Norte - ES',
  'MTS': 'Metropolitana Sul - ES',
  'NOR': 'Norte - ES',
  'SUL': 'Sul - ES',
  'SUF': 'Sul Fluminense - RJ',
  'SEF': 'Serra Fluminense - RJ',
  'NOF': 'Norte Fluminense - RJ',
  'LGS': 'Região Lagos - RJ',
  'CZS': 'Centro Zona Sul - RJ',
  'SU2': 'Sul 2 - RJ',
  'OE1': 'Oeste - RJ',
  'NO1': 'Norte 1 - RJ',
  'NO2': 'Norte 2 - RJ',
  'BX1': 'Baixada Fluminense - RJ',
  'MTP': 'Metropolitana - RJ',
  'NO3': 'Norte 3',
};

const patternToCF = {};
for (const [, cfs] of Object.entries(REGIONS))
  for (const [cfKey, patterns] of Object.entries(cfs))
    for (const p of patterns) patternToCF[p] = cfKey;
;/* ── js/store.js ── */
/* ══════════════════════════════════════════════════════════════
   v67 — Store: um lugar só para as preferências do painel
   (boa prática vinda do React Native: estado central em vez de
   localStorage espalhado pelos arquivos).

   - Cada preferência tem um nome, a chave no aparelho e o valor padrão.
     As chaves são as mesmas de antes → nada do que já estava salvo
     (nem os backups) se perde.
   - SirStore.get(nome)            → lê (já convertido; nunca quebra)
   - SirStore.set(nome, valor)     → grava e avisa quem depende
   - SirStore.update(nome, fn)     → lê, altera e grava de uma vez
   - SirStore.on(nome, fn)         → avisa quando mudar (também quando
     mudar em outra aba/janela do SIR aberta no mesmo aparelho)
   ══════════════════════════════════════════════════════════════ */
const SirStore = (function () {
  /* json: true → objeto/lista guardado como JSON; false → texto simples */
  const KEYS = {
    layout:         { ls: 'sir_layout',            def: 'v2',   json: false },   /* 'v2' | 'classic' */
    scope:          { ls: 'sir_v2_scope',          def: 'mine', json: false },   /* 'all' | 'mine' */
    ticketView:     { ls: 'sir_ticket_view',       def: '',     json: false },   /* 'cards' | 'list' | '' */
    openCards:      { ls: 'sir_v2_open',           def: [],     json: true  },   /* CFs com o resumo aberto */
    chartGroups:    { ls: 'sir_charts_groups',     def: {},     json: true  },   /* { ES: true } → gráfico encolhido */
    chartsAllClosed:{ ls: 'sir_charts_collapsed',  def: '',     json: false },   /* escolha antiga ('1') */
    timeline:       { ls: 'sir_timeline_v3',       def: {},     json: true  },   /* { PAINEL: { tk, win, area, closed } } */
    mapaFechado:    { ls: 'sir_mapa_fechado',      def: '0',    json: false },   /* v84: celular — '1' = mapa recolhido */
    mapaPeriodo:    { ls: 'sir_mapa_periodo',      def: '60',   json: false },   /* v71: '1' | '7' | '30' | '60' dias */
    mapaCamada:     { ls: 'sir_mapa_camada',       def: 'ambos', json: false },  /* v132: 'pinos' | 'calor' | 'ambos' */
    areaFav:        { ls: 'sir_area_fav',          def: '',     json: false },
    mapaCF:         { ls: 'sir_mapa_cf',           def: '',     json: false },   /* v136: filtro do mapa — CF ('' = todas) */
    mapaClasse:     { ls: 'sir_mapa_classe',       def: '',     json: false },   /* v136: filtro do mapa — classificação ('' = todas, '-' = sem) */   /* v132: região ou CF favorita (atalho no topo) */
    mapaTipo:       { ls: 'sir_mapa_tipo',         def: 'ambos',json: false },   /* 'ral' | 'rec' | 'ambos' */
    mapaCache:      { ls: 'sir_mapa_cache',        def: {},     json: true  },   /* última lista do servidor (abre sem internet) */
  };
  const subs = {};
  const byLs = {};
  Object.entries(KEYS).forEach(([n, k]) => { byLs[k.ls] = n; });

  const clone = v => (v && typeof v === 'object') ? JSON.parse(JSON.stringify(v)) : v;
  const sameType = (v, def) => Array.isArray(def) ? Array.isArray(v) : (typeof def === 'object' ? (v && typeof v === 'object' && !Array.isArray(v)) : typeof v === 'string');

  function get(name) {
    const k = KEYS[name];
    if (!k) throw new Error('SirStore: preferência desconhecida ' + name);
    let raw = null;
    try { raw = localStorage.getItem(k.ls); } catch (e) { window._sirIgnora?.(e, 'store:45'); }
    if (raw === null || raw === '') return clone(k.def);
    if (!k.json) return raw;
    try { const v = JSON.parse(raw); return sameType(v, k.def) ? v : clone(k.def); } catch (e) { return clone(k.def); }
  }
  function emit(name, value) { (subs[name] || []).slice().forEach(fn => { try { fn(value); } catch (e) { console.warn('SirStore', name, e); } }); }
  function set(name, value) {
    const k = KEYS[name];
    if (!k) throw new Error('SirStore: preferência desconhecida ' + name);
    try { localStorage.setItem(k.ls, k.json ? JSON.stringify(value) : String(value)); } catch (e) { window._sirIgnora?.(e, 'store:54'); }
    emit(name, value);
  }
  function update(name, fn) { const v = fn(get(name)); set(name, v); return v; }
  function on(name, fn) { (subs[name] = subs[name] || []).push(fn); return () => { subs[name] = subs[name].filter(f => f !== fn); }; }

  /* Mudança feita em outra aba/janela do SIR */
  window.addEventListener('storage', e => { const n = e.key && byLs[e.key]; if (n) emit(n, get(n)); });

  return { get, set, update, on, KEYS };
})();
;/* ── js/morph.js ── */
/* ══════════════════════════════════════════════════════════════
   v67 — Atualizar só o que mudou (ideia do React: "reconciliação")
   sirMorph(alvo, html): compara o painel que está na tela com o novo
   e altera apenas números, cores e cards que mudaram. Os elementos
   que não mudaram continuam os mesmos → sem piscar, sem perder o
   foco do teclado, sem fechar o que está aberto e sem recomeçar
   animações.
   - data-key: identifica um card (ex.: CF) mesmo se a ordem mudar.
   - data-morph-keep: o conteúdo é desenhado por outro código
     (gráficos, linha do tempo) e não é apagado aqui.
   ══════════════════════════════════════════════════════════════ */
function _morphKey(n) { return n.nodeType === 1 ? n.getAttribute('data-key') : null; }

function _morphAttrs(from, to) {
  for (const a of Array.from(from.attributes)) if (!to.hasAttribute(a.name)) from.removeAttribute(a.name);
  for (const a of Array.from(to.attributes)) if (from.getAttribute(a.name) !== a.value) from.setAttribute(a.name, a.value);
}

function _morphNode(from, to) {
  if (from.nodeType !== to.nodeType || from.nodeName !== to.nodeName || _morphKey(from) !== _morphKey(to)) {
    from.replaceWith(to); return;
  }
  if (from.nodeType === 3 || from.nodeType === 8) {
    if (from.nodeValue !== to.nodeValue) from.nodeValue = to.nodeValue;
    return;
  }
  if (from.nodeType !== 1) return;
  _morphAttrs(from, to);
  if (from.hasAttribute('data-morph-keep')) return;
  _morphChildren(from, to);
}

function _morphChildren(from, to) {
  const keyed = new Map();
  for (const c of Array.from(from.childNodes)) { const k = _morphKey(c); if (k) keyed.set(k, c); }
  const next = Array.from(to.childNodes);
  let cur = from.firstChild;
  for (const nc of next) {
    const k = _morphKey(nc);
    let match = null;
    if (k && keyed.has(k)) { match = keyed.get(k); keyed.delete(k); }
    else if (!k && cur && !_morphKey(cur)) match = cur;
    if (match) {
      if (match !== cur) from.insertBefore(match, cur);
      cur = match.nextSibling;
      _morphNode(match, nc);           /* pode trocar o nó; a posição se mantém */
    } else {
      from.insertBefore(nc, cur);
    }
  }
  while (cur) { const nx = cur.nextSibling; cur.remove(); cur = nx; }
}

/* Atualiza o conteúdo de "alvo" para ficar igual a "html".
   Na primeira vez (alvo vazio) apenas insere o HTML. */
function sirMorph(target, html) {
  if (!target.firstChild) { target.innerHTML = html; return; }
  const tpl = document.createElement('template');
  tpl.innerHTML = html;
  _morphChildren(target, tpl.content);
}

/* Atualiza um elemento (e o que tem dentro) para ficar igual ao HTML novo,
   que deve ter um único elemento de topo. */
function sirMorphEl(el, html) {
  const tpl = document.createElement('template');
  tpl.innerHTML = html.trim();
  const neo = tpl.content.firstElementChild;
  if (neo) _morphNode(el, neo);
}
;/* ── js/utils.js ── */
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

const makeIdentityRaw = (tk, i) =>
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
    return `http://10.13.54.150:20020/navegacao/framesetNivel2TarefaRal.cfm?iorigem=Consulta&tipo=RAL&num_recup=${num}&ano_recup=${ano}&recuperacao=${rec}&acaoDesc=&flag=999`;
  return `http://10.13.54.150:20020/navegacao/framesetNivel2TarefaRec.cfm?exibe_msg=SIM&iorigem=Consulta&itemAtual=1&tipo=REC&num_recup=${num}&designacao=${encodeURIComponent(desig||'')}&ano_recup=${ano}&recuperacao=${rec}&acaoDesc=&flag=999`;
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

function makeDesigHTML(desig, isRal) {
  const txt = escapeHtml(desig);
  if (isRal || !isLinkableDesig(desig)) return txt;
  const url = `http://200.255.253.12/grb/critel/index.php?submitted=1&mcid=&query=${encodeURIComponent(desig)}&cliente=1&backbone=1&grafico=0&exibir=designacao&agrupar=nao&range=0.25&tipo=medias&plotar=1`;
  return `<button class="desig-link" data-url="${escapeHtml(url)}">${txt}</button>`;
}

function openTicketWindow(url) {
  const w = 1200, h = 800;
  const l = Math.floor((screen.width - w) / 2);
  const t = Math.floor((screen.height - h) / 2);
  window.open(url, 'TicketWin', `width=${w},height=${h},top=${t},left=${l},scrollbars=yes,resizable=yes,status=no,toolbar=no,menubar=no`);
}
;/* ── js/db.js ── */
﻿const DB_NAME    = 'sir-dashboard';
const DB_VERSION = 1;

let _db = null;

function openDB() {
  if (_db) return Promise.resolve(_db);
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = e => {
      const db = e.target.result;
      if (!db.objectStoreNames.contains('historico')) {
        const hs = db.createObjectStore('historico', { keyPath: 'id', autoIncrement: true });
        hs.createIndex('designacao', 'designacao', { unique: false });
        hs.createIndex('ts', 'ts', { unique: false });
      }
      if (!db.objectStoreNames.contains('snapshots')) {
        db.createObjectStore('snapshots', { keyPath: 'key' });
      }
    };
    req.onsuccess = e => { _db = e.target.result; resolve(_db); };
    req.onerror   = () => reject(req.error);
  });
}

function tx(storeName, mode, fn) {
  return openDB().then(db => new Promise((resolve, reject) => {
    const t  = db.transaction(storeName, mode);
    const st = t.objectStore(storeName);
    const req = fn(st);
    if (req) {
      req.onsuccess = () => resolve(req.result);
      req.onerror   = () => reject(req.error);
    } else {
      t.oncomplete = () => resolve();
      t.onerror    = () => reject(t.error);
    }
  }));
}

/* ── Histórico ── */
async function dbGetAllHistorico() {
  return tx('historico', 'readonly', st => st.getAll());
}

async function dbSaveHistorico(entry) {
  return tx('historico', 'readwrite', st => st.add(entry));
}

async function dbUpdateHistorico(entry) {
  return tx('historico', 'readwrite', st => st.put(entry));
}

async function dbDeleteHistorico(id) {
  return tx('historico', 'readwrite', st => st.delete(id));
}

async function dbClearHistorico() {
  const db = await openDB();
  const t  = db.transaction('historico', 'readwrite');
  t.objectStore('historico').clear();
  return new Promise((res, rej) => { t.oncomplete = res; t.onerror = rej; });
}

async function dbMigrateHistoricoFromLS() {
  const key = 'cop_rede_historicos_v1';
  const raw = localStorage.getItem(key);
  if (!raw) return;
  try {
    const items = JSON.parse(raw);
    if (!Array.isArray(items) || !items.length) return;
    const existing = await dbGetAllHistorico();
    if (existing.length > 0) return;
    const db = await openDB();
    const t  = db.transaction('historico', 'readwrite');
    const st = t.objectStore('historico');
    items.forEach(h => st.add({ designacao: h.designacao||'', observacao: h.observacao||'', texto: h.texto||'', ts: h.ts || Date.now() }));
    await new Promise((res, rej) => { t.oncomplete = res; t.onerror = rej; });
    localStorage.removeItem(key);
  } catch(e) { console.warn('Historico migration:', e); }
}

/* ── Snapshots CSV (modo offline) ── */
async function dbSaveSnapshot(ralText, recText) {
  return tx('snapshots', 'readwrite', st => st.put({ key: 'latest', ralText, recText, ts: Date.now() }));
}

async function dbGetSnapshot() {
  return tx('snapshots', 'readonly', st => st.get('latest'));
}
;/* ── js/state.js ── */
﻿const appState = {
  currentSnapshot:        { ral: new Map(), rec: new Map() },
  lastSnapshotKeys:       { ral: new Set(), rec: new Set() },
  allNewIdentities:       { ral: new Set(), rec: new Set() },
  previousCounts:         { ral: {}, rec: {} },
  currentCounts:          { ral: {}, rec: {} },
  inboxItems:             [],
  acknowledgedInboxKeys:  new Set(),
  currentModalType:       null,
  currentModalKey:        null,
  inboxBodyVisible:       true,
  ticketStates:           {},
  isOffline:              false,
};

const modalData = { ral: {}, rec: {} };

const modalSortState = { col: 'abertura', dir: 'desc' };
;/* ── js/ui.js ── */
﻿let soundEnabled = JSON.parse(localStorage.getItem('sir_sound_enabled') ?? 'true');
let lastInboxCount = 0;

function showActionToast(msg, type = 'success') {
  const wrap = document.getElementById('action-toasts');
  if (!wrap) return;
  const el = document.createElement('div');
  el.className = `action-toast ${type}`;
  el.textContent = msg;
  wrap.appendChild(el);
  setTimeout(() => { el.classList.add('fade-out'); setTimeout(() => el.remove(), 320); }, 2800);
}

function updatePageTitle() {
  const n = appState.inboxItems.length;
  /* v237: o título da aba é o mesmo nas duas versões (o selo BACKUP continua no rodapé) */
  const base = 'SIR · Dashboard';
  document.title = n > 0 ? `(${n}) ${base}` : base;
}

function playInboxSound() {
  const n = appState.inboxItems.length;
  if (!soundEnabled || n <= lastInboxCount) { lastInboxCount = n; return; }
  lastInboxCount = n;
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain); gain.connect(ctx.destination);
    osc.frequency.setValueAtTime(880, ctx.currentTime);
    osc.frequency.setValueAtTime(660, ctx.currentTime + 0.1);
    gain.gain.setValueAtTime(0.18, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.4);
    setTimeout(() => ctx.close(), 600);
  } catch (e) { window._sirIgnora?.(e, 'ui:36'); }
}

function toggleSound() {
  soundEnabled = !soundEnabled;
  localStorage.setItem('sir_sound_enabled', JSON.stringify(soundEnabled));
  const icon = document.getElementById('sound-icon');
  if (icon) {
    icon.setAttribute('data-lucide', soundEnabled ? 'volume-2' : 'volume-x');
    if (typeof lucide !== 'undefined') lucide.createIcons({ nodes: [icon.closest('button')] });
  }
  showActionToast(soundEnabled ? 'Alerta sonoro ativado' : 'Alerta sonoro desativado');
}

function toggleContrast() {
  document.body.classList.toggle('high-contrast');
  localStorage.setItem('sir_high_contrast', document.body.classList.contains('high-contrast'));
  showActionToast(document.body.classList.contains('high-contrast') ? 'Alto contraste ativado' : 'Alto contraste desativado');
}

function toggleCompact() {
  document.body.classList.toggle('compact');
  localStorage.setItem('sir_compact', document.body.classList.contains('compact'));
  showActionToast(document.body.classList.contains('compact') ? 'Modo compacto ativado' : 'Modo compacto desativado');
}

function dismissToast() {
  const t = document.getElementById('warning-toast');
  if (!t) return;
  t.classList.add('toast-out');
  setTimeout(() => t.remove(), 320);
}

function setOfflineBanner(offline) {
  const el = document.getElementById('offline-banner');
  if (!el) return;
  el.classList.toggle('show', offline);
}

/* ── PWA install prompt ── */
let _pwaInstallEvent = null;

window.addEventListener('beforeinstallprompt', e => {
  e.preventDefault();
  _pwaInstallEvent = e;
  const btn = document.getElementById('btn-pwa-install');
  if (btn) btn.style.display = '';
});

window.addEventListener('appinstalled', () => {
  _pwaInstallEvent = null;
  const btn = document.getElementById('btn-pwa-install');
  if (btn) btn.style.display = 'none';
  showActionToast('App instalado com sucesso!', 'success');
});

function triggerPWAInstall() {
  if (!_pwaInstallEvent) return;
  _pwaInstallEvent.prompt();
  _pwaInstallEvent.userChoice.then(choice => {
    if (choice.outcome === 'accepted') showActionToast('Instalando app...', 'success');
    _pwaInstallEvent = null;
  });
}

function initPreferences() {
  if (localStorage.getItem('sir_high_contrast') === 'true') document.body.classList.add('high-contrast');
  if (localStorage.getItem('sir_compact') === 'true') document.body.classList.add('compact');
  if (!soundEnabled) {
    const icon = document.getElementById('sound-icon');
    if (icon) icon.setAttribute('data-lucide', 'volume-x');
  }
}
;/* ── js/persistence.js ── */
﻿/* ── Ticket states ── */
function loadTicketStates() {
  try {
    const raw    = JSON.parse(localStorage.getItem(STORAGE_TICKET) || '{}');
    const cutoff = Date.now() - 24 * 3600 * 1000;
    appState.ticketStates = {};
    for (const [id, data] of Object.entries(raw)) {
      if (!data.ts || data.ts > cutoff) appState.ticketStates[id] = data;
    }
  } catch(e) { appState.ticketStates = {}; }
}

function persistTicketState(identity, updates) {
  if (!identity) return;
  const cur  = appState.ticketStates[identity] || {};
  const next = { ...cur, ...updates, ts: Date.now() };
  const isNeutral = (!next.eventColor || next.eventColor === 'none')
                  && !next.obs
                  && (!next.obsStatus || next.obsStatus === 'none');
  if (isNeutral) delete appState.ticketStates[identity];
  else           appState.ticketStates[identity] = next;
  localStorage.setItem(STORAGE_TICKET, JSON.stringify(appState.ticketStates));
}

/* ── Table state ── */
function saveTableState(currentModalType, currentModalKey, tbodyEl) {
  if (!tbodyEl || !currentModalKey) return;
  const key   = `${currentModalType}::${currentModalKey}`;
  let order = [];
  /* v285 (parte 7b-4): na BACKUP o formato salvo vem do modelo (js/lista-modelo.js) */
  if (typeof SIR_IS_BACKUP !== 'undefined' && SIR_IS_BACKUP && typeof SirLista !== 'undefined' && SirLista.estadoParaSalvar) {
    order = SirLista.estadoParaSalvar([...tbodyEl.querySelectorAll('tr.ticket-row')].map(row => {
      const obsEl = row.querySelector('.obs-text');
      return { id: row.dataset.identity, cor: row.dataset.eventColor, status: row.dataset.obsStatus, obs: obsEl ? obsEl.textContent : '' };
    }));
  } else tbodyEl.querySelectorAll('tr.ticket-row').forEach(row => {
    const obsEl = row.querySelector('.obs-text');
    order.push({
      identity:   row.dataset.identity || '',
      eventColor: row.dataset.eventColor || 'none',
      obs:        obsEl ? obsEl.textContent : '',
      obsStatus:  row.dataset.obsStatus || 'none'
    });
  });
  const all = JSON.parse(localStorage.getItem(STORAGE_TABLE) || '{}');
  all[key] = order;
  if (!all._ts) all._ts = {};
  all._ts[key] = Date.now();
  localStorage.setItem(STORAGE_TABLE, JSON.stringify(all));
}

function loadTableState(typeKey, dataKey) {
  const k      = `${typeKey}::${dataKey}`;
  const all    = JSON.parse(localStorage.getItem(STORAGE_TABLE) || '{}');
  const ts     = (all._ts || {})[k];
  const cutoff = Date.now() - 24 * 3600 * 1000;
  if (ts && ts < cutoff) return null;
  return all[k] || null;
}

/* ── Inbox state ── */
function saveInboxState() {
  localStorage.setItem(STORAGE_INBOX, JSON.stringify({
    inboxItems:       appState.inboxItems,
    acknowledgedKeys: Array.from(appState.acknowledgedInboxKeys),
    lastSnapshotKeys: {
      ral: Array.from(appState.lastSnapshotKeys.ral),
      rec: Array.from(appState.lastSnapshotKeys.rec)
    }
  }));
}

function loadInboxState() {
  try {
    const state = JSON.parse(localStorage.getItem(STORAGE_INBOX));
    if (state) {
      appState.inboxItems = state.inboxItems || [];
      appState.acknowledgedInboxKeys = new Set(state.acknowledgedKeys || []);
      if (state.lastSnapshotKeys) {
        appState.lastSnapshotKeys.ral = new Set(state.lastSnapshotKeys.ral || []);
        appState.lastSnapshotKeys.rec = new Set(state.lastSnapshotKeys.rec || []);
      }
    }
  } catch(e) { console.error('Inbox state load:', e); }
}

/* ── Storage cleanup ── */
function cleanupStorage() {
  const cutoff24h = Date.now() - 24 * 3600 * 1000;

  try {
    const all = JSON.parse(localStorage.getItem(STORAGE_TABLE) || '{}');
    const ts  = all._ts || {};
    let changed = false;
    Object.keys(ts).forEach(k => {
      if (ts[k] < cutoff24h) { delete all[k]; delete ts[k]; changed = true; }
    });
    if (changed) { all._ts = ts; localStorage.setItem(STORAGE_TABLE, JSON.stringify(all)); }
  } catch (e) { window._sirIgnora?.(e, 'persistence:93'); }

  try {
    const ts = JSON.parse(localStorage.getItem(STORAGE_TICKET) || '{}');
    let changed = false;
    for (const id of Object.keys(ts)) {
      if (ts[id].ts && ts[id].ts < cutoff24h) { delete ts[id]; changed = true; }
    }
    if (changed) localStorage.setItem(STORAGE_TICKET, JSON.stringify(ts));
  } catch (e) { window._sirIgnora?.(e, 'persistence:102'); }

  try {
    const state = JSON.parse(localStorage.getItem(STORAGE_INBOX) || '{}');
    if (state.inboxItems?.length) {
      const antes = state.inboxItems.length;
      state.inboxItems = state.inboxItems.filter(i => !i.ts || i.ts > cutoff24h);
      if (state.inboxItems.length < antes) localStorage.setItem(STORAGE_INBOX, JSON.stringify(state));
    }
    if (state.acknowledgedKeys?.length > 500) {
      state.acknowledgedKeys = state.acknowledgedKeys.slice(-500);
      localStorage.setItem(STORAGE_INBOX, JSON.stringify(state));
    }
  } catch (e) { window._sirIgnora?.(e, 'persistence:115'); }
}
;/* ── js/dashboard.js ── */
﻿/* ── Modos de exibição de CFs ── */
function _cfTitle(type, cf) {
  const name = CF_NAMES[cf];
  const label = type === 'ral' ? "RAL's" : "REC's";
  return name
    ? `${label} em tela no CF ${cf} - ${name}`
    : `${label} em tela no CF ${cf}`;
}

function _cfClass(val) {
  if (val > 9) return 'bg-red';
  if (val > 5) return 'bg-yellow';
  return 'bg-green';
}
function _cfHex(val) {
  if (val > 9) return '#c62828';
  if (val > 5) return '#d49800';
  return '#2e7d32';
}

function buildCFCard(cf, val, isRal, title, deltaHTML) {
  const mode  = (typeof getViewMode === 'function') ? getViewMode() : 'cards';
  const cls   = _cfClass(val);
  const hex   = _cfHex(val);
  /* Escapa aspas simples para uso seguro dentro de onclick="..."
     Nota: &#39; não funciona (browser decodifica antes do JS); \' sim. */
  const safeT = title.replace(/'/g, "\\'");

  if (mode === 'bars') {
    const pct = val === 0 ? 3 : Math.min(100, 8 + val * 9);
    return `<div class="cf-col-bar">
      <button class="cf-bar-btn" onclick="openModal('${cf}',${isRal},'${safeT}')">
        <span class="cf-bar-cf">${escapeHtml(cf)} ${deltaHTML}</span>
        <div class="cf-bar-track">
          <div class="cf-bar-fill ${cls}" style="--bar-w:${pct}%"></div>
        </div>
        <span class="cf-bar-val">${val}</span>
      </button>
    </div>`;
  }

  if (mode === 'bubbles') {
    const size = Math.max(52, Math.min(90, 52 + val * 3));
    const orbits = Math.min(val, 8);
    const orbitDots = Array.from({length: orbits}, (_, i) => {
      const angle = (360 / orbits) * i;
      const delay = (i * (2 / orbits)).toFixed(2);
      return `<span class="bubble-dot" style="--angle:${angle}deg;--delay:${delay}s;background:${hex};"></span>`;
    }).join('');
    return `<div class="cf-col">
      <div class="label-top">${escapeHtml(cf)} ${deltaHTML}</div>
      <button class="cf-bubble-wrap" onclick="openModal('${cf}',${isRal},'${safeT}')" style="--bsize:${size}px;--bcolor:${hex};">
        <div class="cf-bubble-core ${cls}">${val}</div>
        ${val > 0 ? `<div class="cf-bubble-ring">${orbitDots}</div>` : ''}
        ${val > 8 ? `<span class="bubble-extra">+${val-8}</span>` : ''}
      </button>
    </div>`;
  }

  if (mode === 'heatmap') {
    const maxVal = 20;
    const intensity = Math.min(1, val / maxVal);
    const alpha = (0.15 + intensity * 0.85).toFixed(2);
    return `<div class="cf-col">
      <div class="label-top">${escapeHtml(cf)} ${deltaHTML}</div>
      <button class="cf-heat-btn" onclick="openModal('${cf}',${isRal},'${safeT}')"
              style="--heat-color:${hex};--heat-alpha:${alpha};">
        <span class="cf-heat-val">${val}</span>
      </button>
    </div>`;
  }

  /* default: cards */
  return `<div class="cf-col">
    <div class="label-top">${escapeHtml(cf)} ${deltaHTML}</div>
    <button class="card cf-card ${cls}" onclick="openModal('${cf}',${isRal},'${safeT}')">
      <span class="animate-num" data-val="${val}">0</span>
    </button>
  </div>`;
}

function getFlatCFData(rd) {
  const flat = {};
  for (const reg in rd)
    for (const cf in rd[reg].items) flat[cf] = rd[reg].items[cf];
  return flat;
}

function computeFlatCFCounts(ral, rec) {
  appState.currentCounts.ral = getFlatCFData(ral);
  appState.currentCounts.rec = getFlatCFData(rec);
}

function buildRegionData(counts, detailsMap, isRal) {
  const result = {};
  const tk = isRal ? 'ral' : 'rec';
  modalData[tk] = {};
  let grand = [];
  for (const [rn, cfs] of Object.entries(REGIONS)) {
    const cfData = {};
    let rt = 0, rArr = [];
    for (const [cfKey, patterns] of Object.entries(cfs)) {
      let n = 0, cfArr = [];
      for (const p of patterns) {
        n += (counts[p] || 0);
        if (detailsMap[p]) cfArr.push(...detailsMap[p]);
      }
      cfData[cfKey] = n; rt += n;
      modalData[tk][cfKey] = cfArr;
      rArr.push(...cfArr);
    }
    result[rn] = { items: cfData, total: rt };
    modalData[tk][rn] = rArr;
    grand.push(...rArr);
  }
  modalData[tk]['ALL'] = grand;
  return result;
}

function getDeltaIndicator(tk, cf, val) {
  const p = appState.previousCounts[tk][cf];
  if (p === undefined || val <= p) return '';
  return `<span class="delta-indicator" title="Aumento desde a última atualização">+${val - p}</span>`;
}

function _gridClass() {
  const mode = (typeof getViewMode === 'function') ? getViewMode() : 'cards';
  return mode === 'bars' ? 'cfs-grid cfs-grid--bars' : 'cfs-grid';
}

function generateMyAreasHTML(title, regionData, isRal, userSavedAreas) {
  if (!userSavedAreas || !userSavedAreas.length) return '';
  const flat = getFlatCFData(regionData);
  const tk   = isRal ? 'ral' : 'rec';
  const key  = `MY_AREAS_${title}`;
  modalData[tk][key] = [];
  let total = 0, cfCards = '';

  userSavedAreas.forEach(cf => {
    const val = flat[cf] || 0; total += val;
    if (modalData[tk][cf]) modalData[tk][key].push(...modalData[tk][cf]);
    let cls = 'bg-green';
    if (val > 9) cls = 'bg-red'; else if (val > 5) cls = 'bg-yellow';
    const dh = getDeltaIndicator(tk, cf, val);
    cfCards += buildCFCard(cf, val, isRal, _cfTitle(isRal ? 'ral' : 'rec', cf), dh);
  });

  let rtCls = 'bg-green';
  if (total > 49) rtCls = 'bg-red'; else if (total > 29) rtCls = 'bg-yellow';

  return `<div class="region-row my-areas-row">
    <div class="region-total-col">
      <div class="label-top" style="color:#fff;">MINHAS ÁREAS</div>
      <button class="card region-card ${rtCls}" onclick="openModal('${key}',${isRal},'MINHAS ÁREAS ${title}')">
        <span class="animate-num" data-val="${total}">0</span>
      </button>
    </div>
    <div class="${_gridClass()}">${cfCards}</div>
  </div>`;
}

function generateColumnHTML(title, regionData, totalRecords, isRal, userSavedAreas) {
  let gCls = 'bg-green';
  if (totalRecords > 49) gCls = 'bg-red'; else if (totalRecords > 29) gCls = 'bg-yellow';

  let html = `<div class="dashboard-col">
    <div class="col-title">${title}</div>
    <div class="grand-total-section">
      <div class="label-top">TOTAL ${title} RRE</div>
      <button class="card grand-card ${gCls}" onclick="openModal('ALL',${isRal},'TOTAL ${title} RRE')">
        <span class="animate-num" data-val="${totalRecords}">0</span>
      </button>
    </div>`;

  if (userSavedAreas && userSavedAreas.length) {
    html += generateMyAreasHTML(title, regionData, isRal, userSavedAreas);
  } else {
    for (const [rn, data] of Object.entries(regionData)) {
      let rtCls = 'bg-green';
      if (data.total > 49) rtCls = 'bg-red'; else if (data.total > 29) rtCls = 'bg-yellow';
      html += `<div class="region-row">
        <div class="region-total-col">
          <div class="label-top">TOTAL ${title} ${rn}</div>
          <button class="card region-card ${rtCls}" onclick="openModal('${rn}',${isRal},'TOTAL ${title} ${rn}')">
            <span class="animate-num" data-val="${data.total}">0</span>
          </button>
        </div><div class="${_gridClass()}">`;
      for (const [cfKey, val] of Object.entries(data.items)) {
        let cls = 'bg-green';
        if (val > 9) cls = 'bg-red'; else if (val > 5) cls = 'bg-yellow';
        const dh = getDeltaIndicator(isRal ? 'ral' : 'rec', cfKey, val);
        html += buildCFCard(cfKey, val, isRal, _cfTitle(isRal ? 'ral' : 'rec', cfKey), dh);
      }
      html += `</div></div>`;
    }
  }
  html += `</div>`;
  return html;
}
;/* ── js/lista-modelo.js ── */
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
;/* ── js/modal.js ── */
/* ── SLA ── */
let slaInterval = null;

function calcSla(aberturaStr, isRal, horas) {
  const opened = parseAbertura(aberturaStr);
  if (!opened) return null;
  const limitMs  = (+horas > 0 ? +horas : (isRal ? 6 : 4)) * 3600000;   /* v102: horas do item (HFC) */
  const deadline = opened + limitMs;
  return { remaining: deadline - Date.now(), deadline };
}

function buildSlaCellHTML(aberturaStr, isRal, horas) {
  const result = calcSla(aberturaStr, isRal, horas);
  if (!result) return `<span class="sla-badge" style="color:#3d4754;">—</span>`;
  const { remaining } = result;
  if (remaining <= 0) {
    const over = Math.abs(remaining);
    const oh = Math.floor(over / 3600000);
    const om = Math.floor((over % 3600000) / 60000);
    return `<span class="sla-badge sla-lost">SLA PERDIDO<br><span style="font-size:10px;font-weight:400;">${oh > 0 ? `+${oh}h${String(om).padStart(2,'0')}m` : `+${om}m`}</span></span>`;
  }
  const h = Math.floor(remaining / 3600000);
  const m = Math.floor((remaining % 3600000) / 60000);
  const timeStr = h > 0 ? `${h}h ${String(m).padStart(2,'0')}m` : `${m}m`;
  let cls = 'sla-ok';
  if (remaining < 3600000) cls = 'sla-urgent';
  else if (remaining < 7200000) cls = 'sla-warn';
  return `<span class="sla-badge ${cls}">${timeStr}</span>`;
}

function updateSlaCells() {
  const tbody = document.getElementById('modal-tbody');
  if (!tbody) return;
  const isRal = appState.currentModalType === 'ral';
  tbody.querySelectorAll('tr.ticket-row').forEach(row => {
    const cell = row.querySelector('td.sla-col');
    if (cell) cell.innerHTML = buildSlaCellHTML(row.dataset.abertura || '', isRal, +row.dataset.slaH || 0);
  });
}

function startSlaTimer() {
  stopSlaTimer();
  slaInterval = setInterval(() => { if (!document.hidden) updateSlaCells(); }, 30000);   /* v176 */
  if (!startSlaTimer._vis) { startSlaTimer._vis = true; document.addEventListener('visibilitychange', () => { if (!document.hidden && slaInterval) updateSlaCells(); }); }
}

function stopSlaTimer() {
  if (slaInterval) { clearInterval(slaInterval); slaInterval = null; }
}

/* ── OBS HTML builders ── */
function buildObsStatusHTML(status) {
  if (status === 'none') return `<button class="btn-obs-trigger" onclick="showObsPicker(event,this)" title="Definir status">···</button>`;
  const s = OBS_STATUSES.find(x => x.key === status);
  if (!s) return `<button class="btn-obs-trigger" onclick="showObsPicker(event,this)" title="Definir status">···</button>`;
  return `<button class="btn-obs-trigger" style="background:${s.color}1c;border-color:${s.color}66;color:${s.color};font-size:9px;" onclick="showObsPicker(event,this)" title="${s.label} — clique para alterar">${s.short}</button>`;
}

function buildObsHTML(obs) {
  if (!obs) return `<button class="btn-add-obs" onclick="startAddObs(this)" title="Adicionar nota">+</button>`;
  return `<div class="obs-content">
    <span class="obs-text" title="${escapeHtml(obs)}">${escapeHtml(obs)}</span>
    <button class="btn-obs-del" onclick="deleteObs(this)" title="Excluir">×</button>
  </div>`;
}

function startAddObs(btn) {
  const cell = btn.closest('td');
  cell.innerHTML = `<div class="obs-input-wrap">
    <input type="text" class="obs-input" maxlength="100" placeholder="Digite a nota..." autocomplete="off">
    <button class="btn-obs-confirm" onclick="confirmObs(this)" title="Confirmar">✓</button>
    <button class="btn-obs-cancel"  onclick="cancelObs(this)"  title="Cancelar">×</button>
  </div>`;
  const inp = cell.querySelector('.obs-input');
  inp.focus();
  inp.addEventListener('keydown', e => {
    if (e.key === 'Enter')  confirmObs(cell.querySelector('.btn-obs-confirm'));
    if (e.key === 'Escape') cancelObs(cell.querySelector('.btn-obs-cancel'));
  });
}

function confirmObs(btn) {
  const wrap = btn.closest('.obs-input-wrap');
  const val  = wrap.querySelector('.obs-input').value.trim();
  const row  = btn.closest('tr');
  const cell = wrap.closest('td');
  cell.innerHTML = buildObsHTML(val);
  cell.classList.toggle('has-obs', !!val);
  if (row) persistTicketState(row.dataset.identity, { obs: val });
  saveTableState(appState.currentModalType, appState.currentModalKey, document.getElementById('modal-tbody'));
}

function cancelObs(btn) {
  btn.closest('td').innerHTML = buildObsHTML('');
}

function deleteObs(btn) {
  const row  = btn.closest('tr');
  const cell = btn.closest('td');
  cell.innerHTML = buildObsHTML('');
  cell.classList.remove('has-obs');
  if (row) persistTicketState(row.dataset.identity, { obs: '' });
  saveTableState(appState.currentModalType, appState.currentModalKey, document.getElementById('modal-tbody'));
}

/* ── Color picker ── */
function showColorPicker(e, row) {
  e.preventDefault();
  removeColorPicker();
  const current = row.dataset.eventColor || 'none';
  const menu = document.createElement('div');
  menu.id = 'color-picker-popup';
  menu.className = 'cpicker';
  menu.innerHTML =
    `<div class="cpicker-label">Marcar ticket</div>` +
    `<div class="cpicker-swatches">` +
    SWATCH_COLORS.map(c =>
      `<button class="cpicker-sw${c.key === current ? ' active' : ''}" data-color="${c.key}" title="${c.label}" style="${c.bg ? 'background:' + c.bg : ''}"></button>`
    ).join('') +
    `</div><div class="cpicker-hint">clique para aplicar</div>`;
  document.body.appendChild(menu);
  const mw = 230, mh = 90;
  const x = Math.max(8, Math.min(e.clientX, window.innerWidth  - mw - 8));
  const y = Math.max(8, Math.min(e.clientY, window.innerHeight - mh - 8));
  menu.style.left = x + 'px'; menu.style.top = y + 'px';
  menu.querySelectorAll('.cpicker-sw').forEach(btn => {
    btn.addEventListener('click', ev => {
      ev.stopPropagation();
      const color = btn.dataset.color;
      row.dataset.eventColor = color;
      const dot = row.querySelector('.color-cycle-dot');
      if (dot) dot.className = `color-cycle-dot ev-${color}`;
      persistTicketState(row.dataset.identity, { eventColor: color });
      saveTableState(appState.currentModalType, appState.currentModalKey, document.getElementById('modal-tbody'));
      removeColorPicker();
    });
  });
  const onClose = ev => { if (!menu.contains(ev.target)) removeColorPicker(); };
  const onKey   = ev => { if (ev.key === 'Escape') removeColorPicker(); };
  setTimeout(() => { document.addEventListener('click', onClose); document.addEventListener('contextmenu', onClose); }, 0);
  document.addEventListener('keydown', onKey);
  menu._cleanup = () => {
    document.removeEventListener('click', onClose);
    document.removeEventListener('contextmenu', onClose);
    document.removeEventListener('keydown', onKey);
  };
}

function removeColorPicker() {
  const menu = document.getElementById('color-picker-popup');
  if (!menu) return;
  if (menu._cleanup) menu._cleanup();
  menu.remove();
}

function cycleEventColor(dot) {
  const row = dot.closest('tr');
  const cur = row.dataset.eventColor || 'none';
  const nxt = EVENT_COLORS[(EVENT_COLORS.indexOf(cur) + 1) % EVENT_COLORS.length];
  row.dataset.eventColor = nxt;
  dot.className = `color-cycle-dot ev-${nxt}`;
  persistTicketState(row.dataset.identity, { eventColor: nxt });
  saveTableState(appState.currentModalType, appState.currentModalKey, document.getElementById('modal-tbody'));
}

/* ── OBS status picker ── */
function showObsPicker(e, triggerBtn) {
  e.stopPropagation();
  removeObsPicker();
  const row     = triggerBtn.closest('tr');
  const current = row.dataset.obsStatus || 'none';
  const picker  = document.createElement('div');
  picker.id = 'obs-picker-popup';
  picker.className = 'obs-picker';
  /* v282: na BACKUP com o React pronto, o conteúdo vem de react/src/MenusTicket.jsx (mesmas classes e data-key) */
  const usarReact = typeof SIR_IS_BACKUP !== 'undefined' && SIR_IS_BACKUP && window.SirReact && SirReact.montarMenuStatus;
  if (!usarReact) picker.innerHTML =
    `<div class="obs-picker-header">Definir Status</div>` +
    OBS_STATUSES.map(s =>
      `<button class="obs-picker-option${current === s.key ? ' active' : ''}" data-key="${s.key}">
         <span class="obs-picker-dot" style="background:${s.color};"></span>${s.label}
       </button>`
    ).join('') +
    `<div class="obs-picker-sep"></div>
     <button class="obs-picker-clear" data-key="none">× Remover status</button>`;
  document.body.appendChild(picker);
  if (usarReact) { SirReact.montarMenuStatus(picker, { status: OBS_STATUSES, atual: current }); picker._sirReact = true; }
  const rect = triggerBtn.getBoundingClientRect();
  const pw = 175, ph = 155;
  const x = Math.max(8, Math.min(rect.left, window.innerWidth - pw - 8));
  const y = rect.bottom + 4 + ph > window.innerHeight - 8 ? rect.top - ph - 4 : rect.bottom + 4;
  picker.style.left = x + 'px'; picker.style.top = y + 'px';
  picker.querySelectorAll('[data-key]').forEach(btn => {
    btn.addEventListener('click', ev => {
      ev.stopPropagation();
      applyObsStatus(row, btn.dataset.key);
      removeObsPicker();
    });
  });
  const onClose = ev => { if (!picker.contains(ev.target)) removeObsPicker(); };
  const onKey   = ev => { if (ev.key === 'Escape') removeObsPicker(); };
  setTimeout(() => { document.addEventListener('click', onClose); document.addEventListener('keydown', onKey); }, 0);
  picker._cleanup = () => {
    document.removeEventListener('click', onClose);
    document.removeEventListener('keydown', onKey);
  };
}

function removeObsPicker() {
  const p = document.getElementById('obs-picker-popup');
  if (!p) return;
  if (p._cleanup) p._cleanup();
  if (p._sirReact && window.SirReact) SirReact.desmontar(p);   /* v282 */
  p.remove();
}

function applyObsStatus(row, status) {
  row.dataset.obsStatus = status;
  row.classList.toggle('pinned-bottom', status !== 'none');
  const cell = row.querySelector('td.obs-status-col');
  if (cell) cell.innerHTML = buildObsStatusHTML(status);
  persistTicketState(row.dataset.identity, { obsStatus: status });
  applyPinnedSort();
  saveTableState(appState.currentModalType, appState.currentModalKey, document.getElementById('modal-tbody'));
}

/* ── Sort ── */
function sortRowsArray(rows) {
  rows.sort((a, b) => {
    const col = modalSortState.col;
    if (col === 'abertura') {
      const va = parseAbertura(a.dataset.abertura || '');
      const vb = parseAbertura(b.dataset.abertura || '');
      return modalSortState.dir === 'asc' ? va - vb : vb - va;
    }
    if (col === 'extra') {
      const va = ralTypeRank(a.dataset.extra || '');
      const vb = ralTypeRank(b.dataset.extra || '');
      if (va !== vb) return modalSortState.dir === 'asc' ? va - vb : vb - va;
      return parseAbertura(b.dataset.abertura || '') - parseAbertura(a.dataset.abertura || '');
    }
    return 0;
  });
}

/* ── v286 (parte 7c): na BACKUP com o React pronto, o React é o DONO das linhas de #modal-tbody ──
   (react/src/Tbody.jsx). Aqui fica a "lista de entradas" (linhas, separadores, eventos) que ele desenha.
   Cada linha recebe data-uid (único mesmo se a identidade se repetir) e é criada uma vez só. */
const _tbR = { geracao: 0, linhas: new Map(), entradas: [] };
function _tbReact() {
  if (typeof SIR_IS_BACKUP === 'undefined' || !SIR_IS_BACKUP || typeof SirLista === 'undefined') return false;
  if (window.SirReact && typeof SirReact.montarTbody === 'function') return true;
  /* ainda não carregou (já fica guardado no aparelho): pede agora; esta abertura vai pelo caminho antigo */
  if (window.SirLazy && !_tbReact._pedido) { _tbReact._pedido = true; SirLazy.loadJs('js/react-ilhas.js').catch(() => { _tbReact._pedido = false; }); }
  return false;
}
/* o tbody atual é do React (todas as linhas de ticket vieram dele)? */
function _tbDoReact(tbody) {
  if (!_tbReact() || !tbody) return false;
  const rows = tbody.querySelectorAll('tr.ticket-row');
  return rows.length > 0 && [...rows].every(r => r.dataset.uid && _tbR.linhas.has(r.dataset.uid));
}
function _tbDesenhar(entradas) {
  _tbR.entradas = entradas;
  SirReact.montarTbody(document.getElementById('modal-tbody'), { entradas, linhas: _tbR.linhas, geracao: _tbR.geracao });
}
window._tbReact = _tbReact; window._tbDoReact = _tbDoReact; window._tbDesenhar = _tbDesenhar; window._tbR = _tbR;

/* v283 (parte 7b): na BACKUP a ordem vem do modelo de dados (js/lista-modelo.js) e aqui só se arruma o DOM */
function _applyPinnedSortModelo(tbody, allRows, tickets) {
  const porId = new Map(tickets.map(r => [r.dataset.identity, r]));
  const sepRow = allRows.find(r => r.classList.contains('separator-row') && !r.classList.contains('pinned-separator-row') && !r.classList.contains('norm-separator-row'));
  const ordem = SirLista.ordem(tickets.map(SirLista.daLinha), modalSortState);
  const foco = tbody.contains(document.activeElement) ? document.activeElement : null;
  tbody.innerHTML = '';
  for (const e of ordem) {
    if (e.tipo === 'linha') { const r = porId.get(e.id); if (r) tbody.appendChild(r); continue; }
    if (!e.classe && sepRow) { tbody.appendChild(sepRow); continue; }   /* reaproveita o separador de "Anteriores" */
    const tr = document.createElement('tr');
    tr.className = ('separator-row ' + e.classe).trim() + (e.classe ? '' : ' ');
    tr.innerHTML = `<td colspan="10">${escapeHtml(e.texto)}</td>`;
    tbody.appendChild(tr);
  }
  /* linhas sem identidade (não deveria haver) não somem */
  tickets.forEach(r => { if (!r.isConnected) tbody.appendChild(r); });
  const q = document.getElementById('modal-filter-input');
  if (q && q.value.trim()) filterModalTable();
  if (foco && foco.isConnected) foco.focus({ preventScroll: true });
}

function applyPinnedSort() {
  const tbody = document.getElementById('modal-tbody');
  if (!tbody) return;
  const allRows  = Array.from(tbody.querySelectorAll('tr'));
  const tickets  = allRows.filter(r => r.classList.contains('ticket-row'));
  if (!tickets.length) return;
  if (_tbDoReact(tbody)) {   /* v286 (7c): o React reordena; ninguém mexe no DOM das linhas à mão */
    const foco = tbody.contains(document.activeElement) ? document.activeElement : null;
    const ordem = SirLista.ordem(tickets.map(r => Object.assign(SirLista.daLinha(r), { id: r.dataset.uid })), modalSortState);
    _tbDesenhar(ordem.map(e => e.tipo === 'linha' ? e : { tipo: 'sep', classe: e.classe, html: escapeHtml(e.texto) }));
    const q = document.getElementById('modal-filter-input');
    if (q && q.value.trim()) filterModalTable();
    if (foco && foco.isConnected) foco.focus({ preventScroll: true });
    return;
  }
  if (typeof SIR_IS_BACKUP !== 'undefined' && SIR_IS_BACKUP && typeof SirLista !== 'undefined'
      && new Set(tickets.map(r => r.dataset.identity)).size === tickets.length) {
    return _applyPinnedSortModelo(tbody, allRows, tickets);
  }
  const sepRow   = allRows.find(r => r.classList.contains('separator-row') && !r.classList.contains('pinned-separator-row') && !r.classList.contains('norm-separator-row'));
  const isNorm   = r => r.dataset.eventColor === 'pend-encerramento';
  const aguarda  = r => !!r.dataset.obsStatus && r.dataset.obsStatus !== 'none';
  /* Ordem de abertura como base: quem deixa de ser normalizado volta para o lugar certo */
  const porAbertura = (a, b) => parseAbertura(b.dataset.abertura || '') - parseAbertura(a.dataset.abertura || '');
  const newRows   = tickets.filter(r => !isNorm(r) && r.classList.contains('is-new')).sort(porAbertura);
  const normalOld = tickets.filter(r => !isNorm(r) && !r.classList.contains('is-new') && !aguarda(r)).sort(porAbertura);
  const pinned    = tickets.filter(r => !isNorm(r) && !r.classList.contains('is-new') && aguarda(r));
  const norm      = tickets.filter(isNorm).sort(porAbertura);
  sortRowsArray(normalOld);
  sortRowsArray(norm);
  const separador = (cls, texto) => {
    const tr = document.createElement('tr');
    tr.className = 'separator-row ' + cls;
    tr.innerHTML = `<td colspan="10">${texto}</td>`;
    return tr;
  };
  const foco = tbody.contains(document.activeElement) ? document.activeElement : null;
  tbody.innerHTML = '';
  newRows.forEach(r => tbody.appendChild(r));
  if (newRows.length && (normalOld.length + pinned.length)) tbody.appendChild(sepRow || separador('', 'Anteriores — ordenados por abertura'));
  normalOld.forEach(r => tbody.appendChild(r));
  if (pinned.length) {
    tbody.appendChild(separador('pinned-separator-row', 'Aguardando — fora da ordenação'));
    pinned.forEach(r => tbody.appendChild(r));
  }
  if (norm.length) {
    tbody.appendChild(separador('norm-separator-row', 'Normalizados'));
    norm.forEach(r => tbody.appendChild(r));
  }
  const q = document.getElementById('modal-filter-input');
  if (q && q.value.trim()) filterModalTable();
  if (foco && foco.isConnected) foco.focus({ preventScroll: true });
}

function sortModalTable(col) {
  if (modalSortState.col === col) modalSortState.dir = modalSortState.dir === 'asc' ? 'desc' : 'asc';
  else { modalSortState.dir = col === 'abertura' ? 'desc' : 'asc'; }
  modalSortState.col = col;
  updateSortHeaders();
  applyPinnedSort();
}

function updateSortHeaders() {
  document.querySelectorAll('.data-table th[data-sort-col]').forEach(th => {
    const col = th.dataset.sortCol;
    const si  = th.querySelector('.sort-icon');
    th.classList.toggle('sort-active', col === modalSortState.col);
    if (!si) return;
    si.textContent = col === modalSortState.col ? (modalSortState.dir === 'asc' ? '↑' : '↓') : '↕';
  });
}

/* ── Table state restore ── */
function restoreTableState(saved) {
  const tbody = document.getElementById('modal-tbody');
  if (!tbody || !saved) return;
  const byId = {};
  tbody.querySelectorAll('tr.ticket-row').forEach(r => { byId[r.dataset.identity] = r; });
  saved.forEach(entry => {
    const row = byId[entry.identity];
    if (!row) return;
    /* v161: classificação e status valem pelo estado atual (equipe), não pela cópia antiga da tabela */
    const atual = appState.ticketStates[entry.identity] || {};
    const color = atual.eventColor || 'none';
    row.dataset.eventColor = color;
    const dot = row.querySelector('.color-cycle-dot');
    if (dot) dot.className = `color-cycle-dot ev-${color}`;
    const notaCell = row.querySelector('td.obs-cell');
    if (notaCell) { notaCell.innerHTML = buildObsHTML(entry.obs || ''); notaCell.classList.toggle('has-obs', !!(entry.obs)); }
    const obsStatus = atual.obsStatus || 'none';
    row.dataset.obsStatus = obsStatus;
    if (obsStatus !== 'none') row.classList.add('pinned-bottom');
    const obsStatusCell = row.querySelector('td.obs-status-col');
    if (obsStatusCell) obsStatusCell.innerHTML = buildObsStatusHTML(obsStatus);
  });
}

function applyTicketStatesToTbody() {
  const tbody = document.getElementById('modal-tbody');
  if (!tbody) return;
  tbody.querySelectorAll('tr.ticket-row').forEach(row => {
    const identity = row.dataset.identity;
    if (!identity) return;
    const st = appState.ticketStates[identity];
    if (!st) return;
    if (st.eventColor && st.eventColor !== 'none') {
      row.dataset.eventColor = st.eventColor;
      const dot = row.querySelector('.color-cycle-dot');
      if (dot) dot.className = `color-cycle-dot ev-${st.eventColor}`;
    }
    if (st.obs !== undefined && st.obs !== '') {
      const obsCell = row.querySelector('td.obs-cell');
      if (obsCell) obsCell.innerHTML = buildObsHTML(st.obs);
    }
    if (st.obsStatus && st.obsStatus !== 'none') {
      row.dataset.obsStatus = st.obsStatus;
      row.classList.add('pinned-bottom');
      const obsStatusCell = row.querySelector('td.obs-status-col');
      if (obsStatusCell) obsStatusCell.innerHTML = buildObsStatusHTML(st.obsStatus);
    }
  });
}

/* ── Partition + sort for open ── */
function partitionAndSort(arr, tk) {
  const newIds   = appState.allNewIdentities[tk] || new Set();
  const newItems = [], oldItems = [];
  arr.forEach(item => newIds.has(makeIdentity(tk, item)) ? newItems.push(item) : oldItems.push(item));
  oldItems.sort((a, b) => parseAbertura(b.abertura) - parseAbertura(a.abertura));
  return { newItems, oldItems };
}

/* ── Open modal ── */
function openModal(dataKey, isRal, titleOverride, highlightTicket = null) {
  const tk  = isRal ? 'ral' : 'rec';
  const arr = modalData[tk][dataKey] || [];

  appState.currentModalType = tk;
  appState.currentModalKey  = dataKey;

  document.getElementById('modal-title').textContent = titleOverride;
  modalSortState.col = 'abertura'; modalSortState.dir = 'desc';

  const extraLabel = isRal ? 'Tipo RAL' : 'Cliente';
  document.getElementById('col-extra-header').innerHTML = `${extraLabel} ${isRal ? '<span class="sort-icon">↕</span>' : ''}`;

  const thAb = document.getElementById('th-abertura');
  if (thAb) { const si = thAb.querySelector('.sort-icon'); if (si) si.textContent = '↓'; }
  document.querySelectorAll('.data-table th.sort-active').forEach(t => t.classList.remove('sort-active'));
  if (thAb) thAb.classList.add('sort-active');

  const copyBtn = document.getElementById('copy-desig-btn');
  if (!isRal) {
    const valid = arr.filter(i => isLinkableDesig(i.designacao)).map(i => i.designacao);
    if (valid.length) {
      window._sirDesig = valid.join(' OU ');
      copyBtn.style.display = 'inline-block'; copyBtn.textContent = 'Copiar Designações';
    } else {
      copyBtn.style.display = 'none'; window._sirDesig = '';
    }
  } else {
    copyBtn.style.display = 'none'; window._sirDesig = '';
  }

  const tbody = document.getElementById('modal-tbody');
  const scrollContainer = document.getElementById('modal-body-scroll');

  const usarReact = _tbReact();   /* v286 (7c) */
  if (usarReact) {
    _tbR.geracao++; _tbR.linhas = new Map();
    tbody.querySelector('.tf-empty-row')?.remove();   /* aviso do filtro (fora do React) não passa para a nova lista */
  }
  if (!arr.length) {
    if (usarReact) _tbDesenhar([{ tipo: 'vazio', html: 'Nenhum ticket mapeado nesta seleção.' }]);
    else tbody.innerHTML = `<tr><td colspan="10"><div class="empty-state">Nenhum ticket mapeado nesta seleção.</div></td></tr>`;
  } else {
    const { newItems, oldItems } = partitionAndSort(arr, tk);
    const buildRowHTML = (item, isNew) => {
      const iden    = makeIdentity(tk, item);
      const mae     = item.ralMae || item.vide || '';
      const hlClass = highlightTicket && normTicket(item.ticket) === normTicket(highlightTicket) ? 'row-highlight' : '';
      return `<tr class="ticket-row ${isNew ? 'is-new' : ''} ${mae ? 'is-assoc' : ''} ${item.manual ? 'is-manual' : ''} ${hlClass}"
          data-ticket="${escapeHtml(item.ticket)}"
          data-identity="${escapeHtml(iden)}"
          data-ral-mae="${escapeHtml(mae)}"
          data-event-color="none"
          data-obs-status="none"
          data-abertura="${escapeHtml(item.abertura || '')}"${item.slaH ? ` data-sla-h="${+item.slaH}"` : ''}
          data-extra="${escapeHtml(item.extra || '')}">
        <td class="color-cycle-col"><span class="color-cycle-dot ev-none" onclick="cycleEventColor(this)" title="Clique para colorir"></span></td>
        <td><span class="cf-tag">${escapeHtml(item.cfOrigem)}</span></td>
        <td>${item.hfc && typeof hfcTicketHTML === 'function' ? hfcTicketHTML(item) : makeTicketHTML(item.ticket, isRal, item.designacao)}${isNew ? '<span class="new-badge">NOVO</span>' : ''}${typeof manualSeloHTML === 'function' ? manualSeloHTML(tk, item) : ''}${mae ? `<span class="ticket-mae-badge" title="Associado ao ticket principal no SIR: ${escapeHtml(mae)}">🔗 Associado a ${escapeHtml(mae)}</span>` : ''}</td>
        <td>${item.designacao && item.designacao !== 'N/D' ? makeDesigHTML(item.designacao, isRal) : '<span style="color:var(--text-muted)">—</span>'}</td>
        <td style="white-space:nowrap;font-size:12px;color:var(--text-muted);">${escapeHtml(item.abertura || '—')}</td>
        <td class="sla-col">${buildSlaCellHTML(item.abertura || '', isRal, item.slaH || 0)}</td>
        <td>${escapeHtml(item.extra)}</td>
        <td class="obs-cell">${buildObsHTML('')}${typeof mapaBotaoHTML === 'function' ? mapaBotaoHTML(tk, item) : ''}</td>
        <td class="obs-status-col">${buildObsStatusHTML('none')}</td>
        <td class="copy-col"><button class="btn-copy-ticket" onclick="copyTicketWA(this)" title="Copiar para enviar no WhatsApp">Copiar</button></td>
      </tr>`;
    };

    const newRowsHTML = newItems.map(i => buildRowHTML(i, true));
    const oldRowsHTML = oldItems.map(i => buildRowHTML(i, false));

    const sepHTML = newItems.length && oldItems.length
      ? `<tr class="separator-row"><td colspan="10">Anteriores — ordenados por abertura</td></tr>`
      : '';

    const allHTML = [...newRowsHTML, ...(sepHTML ? [sepHTML] : []), ...oldRowsHTML];

    /* v161: sempre a lista inteira. A rolagem virtual (só no modo tabela, +80 linhas) ordenava,
       classificava e exportava apenas as linhas desenhadas na hora. */
    if (usarReact) {
      /* v286 (7c): as MESMAS células de buildRowHTML, mas a linha (<tr>) é criada pelo React */
      const vistos = new Map();
      const entrada = (item, isNew) => {
        const iden = makeIdentity(tk, item);
        const nVez = (vistos.get(iden) || 0) + 1; vistos.set(iden, nVez);
        const uid = nVez === 1 ? iden : iden + '#' + nVez;
        const html = buildRowHTML(item, isNew);
        const ini = html.indexOf('>') + 1, fim = html.lastIndexOf('</tr>');
        const mae = item.ralMae || item.vide || '';
        const hl = highlightTicket && normTicket(item.ticket) === normTicket(highlightTicket);
        _tbR.linhas.set(uid, {
          uid, identity: iden, ticket: String(item.ticket == null ? '' : item.ticket), ralMae: mae,
          abertura: item.abertura || '', slaH: item.slaH ? String(+item.slaH) : '', extra: item.extra || '',
          classe: ['ticket-row', isNew && 'is-new', mae && 'is-assoc', item.manual && 'is-manual', hl && 'row-highlight'].filter(Boolean).join(' '),
          celulas: html.slice(ini, fim),
        });
        return { tipo: 'linha', id: uid };
      };
      const ent = newItems.map(i => entrada(i, true));
      if (sepHTML) ent.push({ tipo: 'sep', classe: '', html: 'Anteriores — ordenados por abertura' });
      oldItems.forEach(i => ent.push(entrada(i, false)));
      _tbDesenhar(ent);
    } else tbody.innerHTML = allHTML.join('');

    const saved = loadTableState(tk, dataKey);
    if (saved) restoreTableState(saved);
    applyTicketStatesToTbody();
    applyPinnedSort();

    tbody.onclick = e => {
      const tl = e.target.closest('.ticket-link');
      if (tl && tl.dataset.url) { openTicketWindow(tl.dataset.url); return; }
      const dl = e.target.closest('.desig-link');
      if (dl && dl.dataset.url) {
        const w = 1200, h = 800;
        window.open(dl.dataset.url, 'DesigWin', `width=${w},height=${h},top=${Math.floor((screen.height-h)/2)},left=${Math.floor((screen.width-w)/2)},scrollbars=yes,resizable=yes`);
      }
    };
    tbody.oncontextmenu = e => {
      const row = e.target.closest('tr.ticket-row');
      if (row) showColorPicker(e, row);
    };
  }

  document.getElementById('modal-overlay').classList.add('active');
  startSlaTimer();

  if (arr.length && highlightTicket) {
    setTimeout(() => {
      const target = Array.from(document.querySelectorAll('#modal-tbody tr[data-ticket]'))
        .find(r => normTicket(r.dataset.ticket) === normTicket(highlightTicket));
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 100);
  }
}

function closeModal() {
  saveTableState(appState.currentModalType, appState.currentModalKey, document.getElementById('modal-tbody'));
  stopSlaTimer();
  removeColorPicker();
  removeObsPicker();
  document.getElementById('modal-overlay').classList.remove('active');
}

function filterModalTable() {
  const inp    = document.getElementById('modal-filter-input');
  const countEl = document.getElementById('modal-filter-count');
  const tbody  = document.getElementById('modal-tbody');
  if (!inp || !tbody) return;
  const q = inp.value.toLowerCase().trim();
  const rows = Array.from(tbody.querySelectorAll('tr.ticket-row, tr.separator-row'));
  let visible = 0, total = 0;
  /* v284 (parte 7b-2): na BACKUP a regra vem do modelo (js/lista-modelo.js) */
  if (typeof SIR_IS_BACKUP !== 'undefined' && SIR_IS_BACKUP && typeof SirLista !== 'undefined' && SirLista.passaTexto) {
    rows.forEach(row => {
      if (row.classList.contains('separator-row')) { row.style.display = q ? 'none' : ''; return; }
      total++;
      const show = SirLista.passaTexto(row.textContent.toLowerCase(), q);
      row.style.display = show ? '' : 'none';
      if (show) visible++;
    });
    if (countEl) countEl.textContent = SirLista.contagemTexto(visible, total, q);
    return;
  }
  rows.forEach(row => {
    if (row.classList.contains('separator-row')) return;
    total++;
    if (!q) { row.style.display = ''; visible++; return; }
    const show = row.textContent.toLowerCase().includes(q);
    row.style.display = show ? '' : 'none';
    if (show) visible++;
  });
  tbody.querySelectorAll('tr.separator-row').forEach(sep => { sep.style.display = q ? 'none' : ''; });
  if (countEl) countEl.textContent = q ? `${visible} de ${total}` : '';
}

function exportModalCSV() {
  const tbody = document.getElementById('modal-tbody');
  if (!tbody) return;
  const rows = Array.from(tbody.querySelectorAll('tr.ticket-row'));
  if (!rows.length) return;
  const esc = v => `"${String(v||'').replace(/"/g,'""')}"`;
  const lines = [['CF','Ticket','Ticket Mãe','Designação','Abertura','SLA','Detalhe','Nota','Status OBS'].map(esc).join(',')];
  rows.forEach(row => {
    lines.push([
      row.querySelector('.cf-tag')?.textContent || '',
      (row.querySelector('.ticket-link')?.textContent || row.dataset.ticket || '').trim(),
      row.dataset.ralMae || '',
      (row.querySelector('.desig-link, td:nth-child(4)')?.textContent || row.children[3]?.textContent || '').trim(),
      row.dataset.abertura || '',
      row.querySelector('.sla-badge')?.textContent.trim() || '',
      row.dataset.extra || '',
      (typeof getTicketNotes === 'function' ? getTicketNotes(row.dataset.identity).map(n => (n.at ? new Date(n.at).toLocaleString('pt-BR') + ' ' : '') + n.t).join(' | ') : (row.querySelector('.obs-text')?.textContent || '')),
      row.querySelector('.btn-obs-trigger')?.textContent.trim() || ''
    ].map(esc).join(','));
  });
  const blob = new Blob(['﻿' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `${(document.getElementById('modal-title')?.textContent || 'tickets').replace(/[^a-z0-9]+/gi,'_')}_${new Date().toLocaleDateString('pt-BR').replace(/\//g,'-')}.csv`;
  document.body.appendChild(a); a.click();
  setTimeout(() => { document.body.removeChild(a); URL.revokeObjectURL(a.href); }, 400);
  showActionToast('CSV exportado');
}

function copyDesignations() {
  const desig = window._sirDesig || '';
  if (!desig) return;
  navigator.clipboard.writeText(desig).then(() => {
    const btn = document.getElementById('copy-desig-btn');
    btn.textContent = 'COPIADO!';
    btn.style.background = '#10b981'; btn.style.color = '#000';
    setTimeout(() => { btn.textContent = 'Copiar Designações'; btn.style.background = ''; btn.style.color = ''; }, 2000);
  });
}
;/* ── js/whatsapp-copy.js ── */
/* ══════════════════════════════════════════════════════════════
   Copiar RAL/REC formatado para WhatsApp
   - Botão "Copiar" em cada ticket da lista
   - Botão "Copiar todos" no topo da lista (respeita o filtro)
   Usa *negrito* do WhatsApp. SLA é calculado no momento da cópia.
   ══════════════════════════════════════════════════════════════ */

function _waSla(abertura, isRal, horas) {
  const r = calcSla(abertura || '', isRal, horas);
  if (!r) return '';
  const fmt = ms => {
    const h = Math.floor(ms / 3600000), m = Math.floor((ms % 3600000) / 60000);
    return h > 0 ? `${h}h${String(m).padStart(2, '0')}` : `${m}min`;
  };
  if (r.remaining <= 0) return `⛔ SLA PERDIDO (+${fmt(Math.abs(r.remaining))})`;
  /* Mesmas faixas de cor da lista: verde > 2h, amarelo < 2h, vermelho < 1h */
  const dot = r.remaining < 3600000 ? '🔴' : r.remaining < 7200000 ? '🟡' : '🟢';
  return `${dot} ${fmt(r.remaining)} restantes (${+horas > 0 ? horas + 'h' : isRal ? '6h' : '4h'})`;
}

const _WA_STATUS_EMOJI = { 'sem-acesso': '🚫', 'area-de-risco': '⚠️', 'liberacao-noc': '📡' };

function _waWhen(ts) {
  return new Date(ts).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }).replace(',', '');
}

function _waTicketLabel(ticket, isRal) {
  const t = String(ticket || 'N/D').trim();
  return /^[A-Za-z]/.test(t) ? t : `${isRal ? 'RAL' : 'REC'} ${t}`;
}

function formatTicketWA(item, isRal, opts) {
  const st = appState.ticketStates[makeIdentity(isRal ? 'ral' : 'rec', item)] || {};
  const status = st.obsStatus && st.obsStatus !== 'none'
    ? (OBS_STATUSES.find(s => s.key === st.obsStatus) || {}).label : '';
  const isQual = !!(item && item.extra === 'QUALIDADE');
  const isHfc = !!(item && item.hfc);
  const incluirAberturaESla = isQual || isHfc;

  /* v58 — classificação primeiro; v228 — RAL e REC padrão sem Abertura e SLA (mantém em Qualidade e HFC) */
  const lines = [
    ...(typeof getTicketTag === 'function' && getTicketTag(st.eventColor)
        ? [`${getTicketTag(st.eventColor).emoji} *${getTicketTag(st.eventColor).label}*`] : []),
    `🏷️ *${item.hfc ? 'HFC · OUTAGE ' + item.ticket : _waTicketLabel(item.ticket, isRal)}* -📍 CF ${item.cfOrigem || 'N/D'}`,
    ...(item.hfc ? [`📶 Tipo: ${item.extra}`] : []),
    `📋 Designação: ${item.designacao || 'N/D'}`,
  ];
  if (!isRal && item.extra && item.extra !== 'N/D') lines.push(`👤 Cliente: ${item.extra}`);
  if (incluirAberturaESla) {
    if (item.abertura) lines.push(`📅 Abertura: ${item.abertura}`);
    const sla = _waSla(item.abertura, isRal, item.slaH || 0);
    if (sla) lines.push(`⏳ SLA: ${sla}`);
  }
  const notes = opts && Array.isArray(opts.notes)
    ? opts.notes
    : (typeof getTicketNotes === 'function'
      ? getTicketNotes(makeIdentity(isRal ? 'ral' : 'rec', item))
      : (st.obs ? [{ t: st.obs }] : []));
  if (notes.length) lines.push('');
  if (notes.length === 1) {
    const t = String(notes[0].t || '');
    const meta = notes[0].at ? ' (' + _waWhen(notes[0].at) + (notes[0].by ? ' · ' + notes[0].by : '') + ')' : '';
    lines.push(t.includes('\n') ? `📝 Nota${meta}:\n${t}` : `📝 Nota${meta}: ${t}`);
  } else if (notes.length > 1) {
    lines.push(`📝 Notas:`);
    notes.forEach(n => {
      const t = String(n.t || '').replace(/\n/g, '\n     ');
      lines.push(`   • ${n.at ? _waWhen(n.at) + (n.by ? ' · ' + n.by : '') + ' — ' : ''}${t}`);
    });
  }
  if (status) lines.push(`${_WA_STATUS_EMOJI[st.obsStatus] || '📌'} Status: ${status}`);
  return lines.join('\n');
}

function _waCurrentList() {
  const tk = appState.currentModalType, key = appState.currentModalKey;
  return { tk, isRal: tk === 'ral', list: (tk && modalData[tk] && modalData[tk][key]) || [] };
}

async function _waWrite(text) {
  try {
    if (navigator.clipboard && window.isSecureContext !== false) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch (e) { /* tenta o método antigo abaixo */ }
  try {
    const ta = document.createElement('textarea');
    ta.value = text; ta.setAttribute('readonly', '');
    ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0;font-size:16px;';
    document.body.appendChild(ta);
    ta.select(); ta.setSelectionRange(0, text.length);
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch (e) { return false; }
}

function _waFlash(btn, ok) {
  if (!btn) return;
  const old = btn.dataset.label || btn.textContent;
  btn.dataset.label = old;
  btn.textContent = ok ? 'Copiado ✓' : 'Falhou';
  btn.classList.toggle('copied', ok);
  clearTimeout(btn._waT);
  btn._waT = setTimeout(() => { btn.textContent = old; btn.classList.remove('copied'); }, 1600);
}

function _waCloseNotesPicker() {
  const el = document.getElementById('wa-notes-backdrop');
  if (!el) return;
  if (el._cleanup) el._cleanup();
  el.remove();
}

function _waOpenNotesPicker(btn, item, isRal, notes) {
  _waCloseNotesPicker();
  if (typeof removeTagFilterMenu === 'function') removeTagFilterMenu();
  if (typeof removeAssocMenu === 'function') removeAssocMenu();

  const esc = typeof escapeHtml === 'function'
    ? escapeHtml
    : s => String(s ?? '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));

  const bd = document.createElement('div');
  bd.id = 'wa-notes-backdrop';
  bd.className = 'wa-np-backdrop';

  const ticketTit = `${_waTicketLabel(item.ticket, isRal)} · CF ${item.cfOrigem || 'N/D'}`;
  const notesHtml = notes.map((n, idx) => {
    const isLast = notes.length > 1 && idx === notes.length - 1;
    const author = n.by ? esc(n.by) : 'Equipe';
    const when = n.at ? esc(_waWhen(n.at)) : '';
    return `<label class="wa-np-item">
      <input type="checkbox" data-wa-idx="${idx}" checked>
      <div class="wa-np-item-body">
        <div class="wa-np-item-meta">
          ${n.cr ? '<span class="wa-np-badge wa-np-badge-cr">COP REDE</span>' : ''}
          <strong class="wa-np-author">${author}</strong>
          ${when ? `<span class="wa-np-when">· ${when}</span>` : ''}
          ${n.et ? '<span class="wa-np-when">(editada)</span>' : ''}
          ${isLast ? '<span class="wa-np-badge wa-np-badge-last">Mais recente</span>' : ''}
        </div>
        <div class="wa-np-item-txt">${esc(String(n.t || ''))}</div>
      </div>
    </label>`;
  }).join('');

  bd.innerHTML = `<div class="wa-np-box" role="dialog" aria-modal="true" aria-labelledby="wa-np-title">
    <div class="wa-np-hd">
      <div class="wa-np-hd-info">
        <div class="wa-np-title" id="wa-np-title">${esc(ticketTit)}</div>
        <div class="wa-np-sub">Escolha quais notas enviar na atualização (sem abertura e SLA)</div>
      </div>
      <button type="button" class="wa-np-x" id="wa-np-close" aria-label="Fechar" title="Fechar">&times;</button>
    </div>
    <div class="wa-np-presets" role="group" aria-label="Atalhos de seleção">
      <button type="button" class="wa-np-preset on" data-wa-preset="all">Todas (${notes.length})</button>
      ${notes.length > 1 ? '<button type="button" class="wa-np-preset" data-wa-preset="last">Só a última</button>' : ''}
      <button type="button" class="wa-np-preset" data-wa-preset="none">Nenhuma</button>
    </div>
    <div class="wa-np-list" id="wa-np-list">${notesHtml}</div>
    <details class="wa-np-prev">
      <summary>Prévia da mensagem</summary>
      <pre id="wa-np-preview"></pre>
    </details>
    <div class="wa-np-ft">
      <span class="wa-np-count" id="wa-np-count" aria-live="polite"></span>
      <button type="button" class="wa-np-btn wa-np-cancel" id="wa-np-cancel">Cancelar</button>
      <button type="button" class="wa-np-btn wa-np-copy" id="wa-np-copy">Copiar mensagem</button>
    </div>
  </div>`;

  document.body.appendChild(bd);

  const box = bd.querySelector('.wa-np-box');
  const checks = Array.from(bd.querySelectorAll('input[data-wa-idx]'));
  const presetBtns = Array.from(bd.querySelectorAll('.wa-np-preset'));
  const countEl = bd.querySelector('#wa-np-count');
  const previewEl = bd.querySelector('#wa-np-preview');
  const copyBtn = bd.querySelector('#wa-np-copy');

  function selectedNotes() {
    return checks.filter(c => c.checked).map(c => notes[Number(c.dataset.waIdx)]).filter(Boolean);
  }

  function syncState() {
    const sel = selectedNotes();
    const n = sel.length, tot = notes.length;
    if (n === 0) countEl.textContent = 'Sem notas (só dados do card)';
    else if (n === tot) countEl.textContent = tot === 1 ? '1 nota selecionada' : `Todas as notas (${tot})`;
    else countEl.textContent = `${n} de ${tot} nota${tot > 1 ? 's' : ''} selecionada${n > 1 ? 's' : ''}`;

    const isLastOnly = tot > 1 && n === 1 && checks[tot - 1].checked;
    presetBtns.forEach(pb => {
      const k = pb.dataset.waPreset;
      pb.classList.toggle('on', (k === 'all' && n === tot) || (k === 'last' && isLastOnly) || (k === 'none' && n === 0));
    });

    previewEl.textContent = formatTicketWA(item, isRal, { notes: sel });
  }

  async function doCopy() {
    const sel = selectedNotes();
    const text = formatTicketWA(item, isRal, { notes: sel });
    const ok = await _waWrite(text);
    _waCloseNotesPicker();
    _waFlash(btn, ok);
    if (typeof showActionToast === 'function') {
      const sufixo = sel.length === 0 ? 'sem notas' : sel.length === 1 ? 'com 1 nota' : `com ${sel.length} notas`;
      showActionToast(ok ? `Copiado ${sufixo} — cole no WhatsApp` : 'Não foi possível copiar', ok ? 'success' : 'error');
    }
  }

  box.addEventListener('click', e => e.stopPropagation());
  bd.addEventListener('click', _waCloseNotesPicker);
  bd.querySelector('#wa-np-close').addEventListener('click', _waCloseNotesPicker);
  bd.querySelector('#wa-np-cancel').addEventListener('click', _waCloseNotesPicker);
  copyBtn.addEventListener('click', doCopy);

  presetBtns.forEach(pb => {
    pb.addEventListener('click', () => {
      const k = pb.dataset.waPreset;
      checks.forEach((c, idx) => {
        if (k === 'all') c.checked = true;
        else if (k === 'none') c.checked = false;
        else if (k === 'last') c.checked = idx === notes.length - 1;
      });
      syncState();
    });
  });

  checks.forEach(c => c.addEventListener('change', syncState));

  const onKey = e => {
    if (e.key === 'Escape') {
      e.stopImmediatePropagation();
      e.preventDefault();
      _waCloseNotesPicker();
    } else if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
      e.stopImmediatePropagation();
      e.preventDefault();
      doCopy();
    }
  };
  window.addEventListener('keydown', onKey, true);
  bd._cleanup = () => window.removeEventListener('keydown', onKey, true);

  syncState();
  copyBtn.focus();
}

async function copyTicketWA(btn) {
  const row = btn.closest('tr.ticket-row');
  if (!row) return;
  const { tk, isRal, list } = _waCurrentList();
  const id = row.dataset.identity;
  const item = list.find(i => makeIdentity(tk, i) === id)
            || (modalData[tk]['ALL'] || []).find(i => makeIdentity(tk, i) === id);
  if (!item) return;

  const isQual = (item.extra === 'QUALIDADE') || (typeof isQualKey === 'function' && isQualKey(appState.currentModalKey));
  const isHfc = !!item.hfc || (typeof isHfcKey === 'function' && isHfcKey(appState.currentModalKey));
  if (isQual || isHfc) {
    const ok = await _waWrite(formatTicketWA(item, isRal));
    _waFlash(btn, ok);
    if (typeof showActionToast === 'function')
      showActionToast(ok ? 'Copiado — cole no WhatsApp' : 'Não foi possível copiar', ok ? 'success' : 'error');
    return;
  }

  const st = appState.ticketStates[id] || {};
  const notes = typeof getTicketNotes === 'function'
    ? getTicketNotes(id)
    : (st.obs ? [{ i: 'legacy', t: st.obs, by: st.noteBy || '', at: st.noteAt || st.ts || 0 }] : []);

  if (!notes.length) {
    const ok = await _waWrite(formatTicketWA(item, isRal, { notes: [] }));
    _waFlash(btn, ok);
    if (typeof showActionToast === 'function')
      showActionToast(ok ? 'Copiado — cole no WhatsApp' : 'Não foi possível copiar', ok ? 'success' : 'error');
    return;
  }

  _waOpenNotesPicker(btn, item, isRal, notes);
}

async function copyAllWA(btn) {
  const { tk, isRal, list } = _waCurrentList();
  if (!list.length) return;
  /* Fonte: as linhas que estão na tela (respeita filtro, ordenação e fixados).
     Se a lista usa rolagem virtual (muitas linhas no PC), filtra os dados pelo mesmo texto. */
  const q = (document.getElementById('modal-filter-input')?.value || '').toLowerCase().trim();
  const rows = Array.from(document.querySelectorAll('#modal-tbody tr.ticket-row'));
  let ordered;
  if (rows.length >= list.length && typeof SIR_IS_BACKUP !== 'undefined' && SIR_IS_BACKUP && typeof SirLista !== 'undefined' && SirLista.itensDasLinhas) {
    /* v285 (parte 7b-4): na BACKUP o casamento linhas → tickets vem do modelo */
    ordered = SirLista.itensDasLinhas(list, tk, rows.filter(r => r.style.display !== 'none').map(r => r.dataset.identity));
  } else if (rows.length >= list.length) {
    const pool = new Map();
    list.forEach(i => { const k = makeIdentity(tk, i); if (!pool.has(k)) pool.set(k, []); pool.get(k).push(i); });
    ordered = rows.filter(r => r.style.display !== 'none').map(r => (pool.get(r.dataset.identity) || []).shift()).filter(Boolean);
  } else {
    ordered = (!q ? list : list.filter(i =>
      [i.ticket, i.cfOrigem, i.designacao, i.extra, i.abertura].join(' ').toLowerCase().includes(q)))
      .slice().sort((a, b) => parseAbertura(b.abertura) - parseAbertura(a.abertura));
  }
  const items = ordered;
  if (!items.length) return;

  const title = (document.getElementById('modal-title')?.textContent || '').trim();
  const now = new Date().toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
  const head = `🚨 *COP REDE — ${title}*\n📊 ${items.length} ${isRal ? 'RAL' : 'REC'}${items.length > 1 ? 's' : ''} · 📅 ${now}`;
  const text = head + '\n\n' + ordered.map(i => formatTicketWA(i, isRal)).join('\n\n');

  const ok = await _waWrite(text);
  _waFlash(btn, ok);
  if (typeof showActionToast === 'function')
    showActionToast(ok ? `${items.length} copiado${items.length > 1 ? 's' : ''} — cole no WhatsApp` : 'Não foi possível copiar', ok ? 'success' : 'error');
}

/* Ao abrir outra lista, fecha o seletor de notas e zera o filtro */
document.addEventListener('DOMContentLoaded', () => {
  if (typeof closeModal === 'function') {
    const _close = closeModal;
    closeModal = function () { _waCloseNotesPicker(); return _close.apply(this, arguments); };
  }
  if (typeof openModal !== 'function') return;
  const _open = openModal;
  openModal = function () {
    _waCloseNotesPicker();
    const f = document.getElementById('modal-filter-input');
    if (f) f.value = '';
    const r = _open.apply(this, arguments);
    if (typeof filterModalTable === 'function') filterModalTable();
    return r;
  };
});
;/* ── js/ticket-tags.js ── */
/* ══════════════════════════════════════════════════════════════
   Classificação do ticket (bolinha de cor)
   - Clique na bolinha → lista com as 10 classificações (ordem alfabética, v137)
   - A escolhida aparece como etiqueta colorida abaixo do SLA,
     pinta a bolinha e a faixa lateral do ticket
   - Compartilhada com todos (via notas da equipe — shared-notes.js)
   - Entra no texto copiado para WhatsApp com a bolinha da mesma cor
   ══════════════════════════════════════════════════════════════ */

/* v137: em ordem alfabética (o rótulo manda) + FORMATAÇÃO DE FIBRA. As chaves (key) não mudam:
   classificações já salvas continuam valendo. */
const TICKET_TAGS = [
  { key: 'acesso',            label: 'ACESSO',             bg: '#8c8c8c', fg: '#ffffff', emoji: '⚪' },
  { key: 'area-risco',        label: 'ÁREA DE RISCO',      bg: '#ff0000', fg: '#ffffff', emoji: '🔴' },
  { key: 'conjunta',          label: 'CONJUNTA',           bg: '#f79646', fg: '#3d1a00', emoji: '🟠' },
  { key: 'tratativa',         label: 'EQUIPE ACIONADA',    bg: '#4f8fd8', fg: '#ffffff', emoji: '🔵' },
  { key: 'falha-concorrente', label: 'FALHA CONCORRENTE',  bg: '#f7cbaa', fg: '#5a2e10', emoji: '🟠' },
  { key: 'formatacao-fibra',  label: 'FORMATAÇÃO DE FIBRA', bg: '#0f9f8f', fg: '#ffffff', emoji: '🟢' },
  { key: 'indisp-tecnica',    label: 'INDISP. TÉCNICA',    bg: '#c00000', fg: '#ffffff', emoji: '🔴' },
  { key: 'pend-encerramento', label: 'NORMALIZADO',        bg: '#ffff00', fg: '#3a3500', emoji: '🟡' },
  { key: 'transferir',        label: 'TRANSFERIR',         bg: '#c9bee0', fg: '#2b2140', emoji: '🟣' },
  { key: 'validacao',         label: 'VALIDAR',            bg: '#c4d79b', fg: '#24320a', emoji: '🟢' },
];
function getTicketTag(key) { return TICKET_TAGS.find(t => t.key === key) || null; }

/* v161: ticket classificado como NORMALIZADO vai para o fim de qualquer lista */
const TAG_NORMALIZADO = 'pend-encerramento';
function isNormalizado(tk, item) {
  const st = (typeof appState !== 'undefined' && appState.ticketStates) ? appState.ticketStates[makeIdentity(tk, item)] : null;
  return !!st && st.eventColor === TAG_NORMALIZADO;
}
/* Mantém a ordem que a lista já tinha e só empurra os normalizados para baixo */
function normalizadosNoFim(lista, eNorm) {
  return lista.filter(x => !eNorm(x)).concat(lista.filter(x => eNorm(x)));
}

/* Desenha a classificação de uma linha/cartão */
function renderTicketTag(row) {
  if (!row) return;
  const tag = getTicketTag(row.dataset.eventColor);
  const dot = row.querySelector('.color-cycle-dot');
  if (dot) {
    dot.className = 'color-cycle-dot' + (tag ? ' ev-tag' : ' ev-none');
    dot.style.background  = tag ? tag.bg : '';
    dot.style.borderColor = tag ? tag.bg : '';
    dot.title = tag ? `${tag.label} — clique para alterar` : 'Clique para classificar';
  }
  if (tag) { row.style.setProperty('--tag-color', tag.bg); row.setAttribute('data-tag-on', ''); }
  else { row.style.removeProperty('--tag-color'); row.removeAttribute('data-tag-on'); }

  /* v183: classificação por extenso ACIMA do número do ticket (modo cartões; a pílula abaixo
     do SLA continua no modo tabela) */
  const tdTk = row.querySelector('td:nth-child(3)');
  if (tdTk) {
    tdTk.querySelector('.tag-extenso')?.remove();
    if (tag) {
      const lab = document.createElement('button');
      lab.type = 'button';
      lab.className = 'tag-extenso';
      lab.style.background = tag.bg;
      lab.style.color = tag.fg;
      lab.textContent = tag.label;
      lab.title = 'Classificação — clique para alterar';
      lab.addEventListener('click', e => { e.stopPropagation(); showTagPicker(e, row); });
      tdTk.insertBefore(lab, tdTk.firstChild);
    }
  }

  const sla = row.querySelector('td.sla-col');
  if (sla) {
    sla.querySelector('.tag-pill')?.remove();
    if (tag) {
      const pill = document.createElement('div');
      pill.className = 'tag-pill';
      pill.style.background = tag.bg;
      pill.style.color = tag.fg;
      pill.textContent = tag.label;
      pill.title = 'Clique para alterar a classificação';
      pill.addEventListener('click', e => showTagPicker(e, row));
      sla.appendChild(pill);
    }
  }
}
function renderAllTicketTags() {
  document.querySelectorAll('#modal-tbody tr.ticket-row').forEach(row => {
    /* Cores antigas (pessoais) que não são classificações → sem marcação */
    if (row.dataset.eventColor && row.dataset.eventColor !== 'none' && !getTicketTag(row.dataset.eventColor))
      row.dataset.eventColor = 'none';
    renderTicketTag(row);
  });
}

/* ── Lista de classificações ── */
function removeTagPicker() {
  const m = document.getElementById('tag-picker-popup');
  if (!m) return;
  if (m._cleanup) m._cleanup();
  if (m._sirReact && window.SirReact) SirReact.desmontar(m);   /* v282 */
  m.remove();
}
function showTagPicker(e, row) {
  if (e) { e.preventDefault(); e.stopPropagation(); }
  removeTagPicker();
  if (typeof removeColorPicker === 'function') removeColorPicker();
  const current = row.dataset.eventColor || 'none';
  const menu = document.createElement('div');
  menu.id = 'tag-picker-popup';
  menu.className = 'tag-picker';
  /* v282: na BACKUP com o React pronto, o conteúdo vem de react/src/MenusTicket.jsx (mesmas classes e data-key;
     o clique continua sendo tratado aqui embaixo, pelo data-key) */
  const usarReact = typeof SIR_IS_BACKUP !== 'undefined' && SIR_IS_BACKUP && window.SirReact && SirReact.montarMenuClassificar;
  if (!usarReact) menu.innerHTML =
    `<div class="tag-picker-head">Classificar ticket</div>` +
    TICKET_TAGS.map(t =>
      `<button type="button" class="tag-opt${t.key === current ? ' active' : ''}" data-key="${t.key}" style="background:${t.bg};color:${t.fg}">${t.label}</button>`
    ).join('') +
    `<button type="button" class="tag-opt tag-clear${current === 'none' ? ' active' : ''}" data-key="none">Sem classificação</button>`;
  document.body.appendChild(menu);
  if (usarReact) { SirReact.montarMenuClassificar(menu, { tags: TICKET_TAGS, atual: current }); menu._sirReact = true; }

  /* Posição: perto da bolinha no PC; folha embaixo no celular */
  if (window.matchMedia && matchMedia('(max-width: 640px)').matches) {
    menu.classList.add('tag-sheet');
  } else {
    const src = (e && e.currentTarget && e.currentTarget.getBoundingClientRect) ? e.currentTarget.getBoundingClientRect()
              : row.getBoundingClientRect();
    const mw = 230, mh = menu.offsetHeight || 340;
    menu.style.left = Math.max(8, Math.min(src.left, innerWidth - mw - 8)) + 'px';
    menu.style.top  = Math.max(8, Math.min(src.bottom + 6, innerHeight - mh - 8)) + 'px';
  }

  menu.addEventListener('click', ev => {
    const b = ev.target.closest('.tag-opt');
    if (!b) return;
    ev.stopPropagation();
    const key = b.dataset.key;
    row.dataset.eventColor = key;
    renderTicketTag(row);
    persistTicketState(row.dataset.identity, { eventColor: key });
    if (typeof applyPinnedSort === 'function') applyPinnedSort();
    if (typeof renderInbox === 'function') renderInbox();
    if (typeof saveTableState === 'function')
      saveTableState(appState.currentModalType, appState.currentModalKey, document.getElementById('modal-tbody'));
    removeTagPicker();
  });
  const onClose = ev => { if (!menu.contains(ev.target)) removeTagPicker(); };
  const onKey   = ev => { if (ev.key === 'Escape') { ev.stopImmediatePropagation(); ev.preventDefault(); removeTagPicker(); } };
  setTimeout(() => { document.addEventListener('click', onClose, true); document.addEventListener('contextmenu', onClose); }, 0);
  window.addEventListener('keydown', onKey, true);
  menu._cleanup = () => {
    document.removeEventListener('click', onClose, true);
    document.removeEventListener('contextmenu', onClose);
    window.removeEventListener('keydown', onKey, true);
  };
}

/* ── Substitui a bolinha antiga (cores pessoais) pela classificação ── */
document.addEventListener('DOMContentLoaded', () => {
  cycleEventColor = function (dot) { showTagPicker({ preventDefault() {}, stopPropagation() {}, currentTarget: dot }, dot.closest('tr')); };
  showColorPicker = function (e, row) { showTagPicker(e, row); };

  if (typeof applyTicketStatesToTbody === 'function') {
    const _apply = applyTicketStatesToTbody;
    applyTicketStatesToTbody = function () { const r = _apply.apply(this, arguments); renderAllTicketTags(); return r; };
  }
  /* Ordenar por classificação (na ordem da equipe; sem classificação por último) */
  if (typeof sortRowsArray === 'function') {
    const _sort = sortRowsArray;
    sortRowsArray = function (rows) {
      if (modalSortState.col !== 'tag') return _sort(rows);
      const rank = r => { const i = TICKET_TAGS.findIndex(t => t.key === r.dataset.eventColor); return i < 0 ? 99 : i; };
      rows.sort((a, b) => {
        const d = modalSortState.dir === 'asc' ? rank(a) - rank(b) : (rank(b) === 99 ? -1 : rank(a) === 99 ? 1 : rank(b) - rank(a));
        return d || (parseAbertura(b.dataset.abertura || '') - parseAbertura(a.dataset.abertura || ''));
      });
    };
  }
  if (typeof updateSlaCells === 'function') {
    const _sla = updateSlaCells;
    updateSlaCells = function () { const r = _sla.apply(this, arguments); renderAllTicketTags(); return r; };
  }
});

/* ══════════════════════════════════════════════════════════════
   Filtro por classificação (na linha "Ordenar:") + Copiar selecionados
   - Marque uma ou mais classificações: só esses tickets aparecem
   - Nada marcado: tudo aparece normalmente
   - "Copiar selecionados": texto só dos tickets das classificações marcadas
   ══════════════════════════════════════════════════════════════ */
const tagFilter = new Set();    /* chaves marcadas ('none' = sem classificação) */

function _tfLabel() {
  if (!tagFilter.size) return 'Filtrar status';
  if (tagFilter.size === 1) { const k = [...tagFilter][0]; if (k.startsWith('ev:')) { const g = typeof evInList === 'function' && evInList().get(k.slice(3)); return g ? g.ev.n : 'Evento'; } return k === 'none' ? 'Sem classificação' : (getTicketTag(k)?.label || k); }
  return `Filtrar status (${tagFilter.size})`;
}
function _tfButton() {
  let b = document.getElementById('tag-filter-btn');
  if (!b) {
    b = document.createElement('button');
    b.type = 'button'; b.id = 'tag-filter-btn'; b.className = 'tag-filter-btn';
    b.addEventListener('click', e => { e.stopPropagation(); toggleTagFilterMenu(b); });
  }
  b.innerHTML = `<span class="tf-dots">${[...tagFilter].filter(k => getTicketTag(k) || k.startsWith('ev:')).slice(0, 4).map(k => `<i style="background:${getTicketTag(k) ? getTicketTag(k).bg : (typeof evColor === 'function' ? evColor(k.slice(3)) : '#38bdf8')}"></i>`).join('')}</span><span class="tf-text">${escapeHtml(_tfLabel())}</span><span class="tf-caret">▾</span>`;
  b.classList.toggle('on', tagFilter.size > 0);
  b.title = tagFilter.size ? 'Filtrando por classificação — clique para alterar' : 'Mostrar só as classificações escolhidas';
  return b;
}
/* Coloca o botão na linha "Ordenar:" (cartões) ou na barra de filtro (tabela) */
function placeTagFilter() {
  const ov = document.getElementById('modal-overlay');
  if (!ov) return;
  const b = _tfButton();
  let host;
  if (ov.classList.contains('v2-cards')) {
    let th = document.getElementById('tag-filter-th');
    if (!th) { th = document.createElement('th'); th.id = 'tag-filter-th'; th.className = 'tag-filter-th'; }
    const tr = ov.querySelector('.data-table thead tr');
    if (tr && th.parentNode !== tr) tr.appendChild(th);
    host = th;
  } else {
    document.getElementById('tag-filter-th')?.remove();
    host = document.getElementById('modal-filter-bar');
  }
  if (host && b.parentNode !== host) host.appendChild(b);
  _tfButton();
  const cp = document.getElementById('btn-modal-copy-sel');
  if (cp) { cp.disabled = !tagFilter.size; cp.title = tagFilter.size ? 'Copiar só os tickets dos itens selecionados (classificações e eventos)' : 'Selecione em "Filtrar status ▾" para usar'; }
}

function applyTagFilter() {
  /* v284 (parte 7b-2): na BACKUP a regra vem do modelo (js/lista-modelo.js) */
  const modelo = typeof SIR_IS_BACKUP !== 'undefined' && SIR_IS_BACKUP && typeof SirLista !== 'undefined' && SirLista.passaEtiqueta;
  document.querySelectorAll('#modal-tbody tr.ticket-row').forEach(r => {
    /* aqui só classificações (eventoId null); os eventos ('ev:') são acrescentados em events.js */
    if (modelo) { r.classList.toggle('tag-hidden', !SirLista.passaEtiqueta(r.dataset.eventColor, tagFilter, null)); return; }
    const k = getTicketTag(r.dataset.eventColor) ? r.dataset.eventColor : 'none';
    r.classList.toggle('tag-hidden', tagFilter.size > 0 && !tagFilter.has(k));
  });
  const tb = document.getElementById('modal-tbody');
  if (tb) {
    let empty = tb.querySelector('.tf-empty-row');
    const anyVisible = !!tb.querySelector('tr.ticket-row:not(.tag-hidden)');
    const vazio = modelo
      ? SirLista.vazioPorEtiqueta(tagFilter, tb.querySelectorAll('tr.ticket-row').length, tb.querySelectorAll('tr.ticket-row:not(.tag-hidden)').length)
      : (tagFilter.size && !anyVisible && tb.querySelector('tr.ticket-row'));
    if (vazio) {
      if (!empty) { empty = document.createElement('tr'); empty.className = 'tf-empty-row'; empty.innerHTML = '<td colspan="10">Nenhum ticket com as classificações selecionadas.</td>'; tb.appendChild(empty); }
    } else empty?.remove();
  }
  placeTagFilter();
}

function removeTagFilterMenu() { const m = document.getElementById('tag-filter-menu'); if (m) { m._cleanup?.(); m.remove(); } }
function toggleTagFilterMenu(btn) {
  if (document.getElementById('tag-filter-menu')) return removeTagFilterMenu();
  removeTagPicker();
  const counts = {};
  document.querySelectorAll('#modal-tbody tr.ticket-row').forEach(r => {
    const k = getTicketTag(r.dataset.eventColor) ? r.dataset.eventColor : 'none';
    counts[k] = (counts[k] || 0) + 1;
  });
  /* Só as classificações que têm ticket nesta lista (as já marcadas continuam, para poder desmarcar) */
  const opts = [...TICKET_TAGS.map(t => ({ key: t.key, label: t.label, bg: t.bg, fg: t.fg })), { key: 'none', label: 'Sem classificação', bg: '', fg: '' }]
    .filter(o => (counts[o.key] || 0) > 0 || tagFilter.has(o.key));
  const m = document.createElement('div');
  m.id = 'tag-filter-menu'; m.className = 'tag-picker tag-filter-menu';
  m.innerHTML = `<div class="tag-picker-head">Mostrar só</div>` +
    (opts.some(o => o.key !== 'none') ? '' : `<div class="tf-hint">Nenhum ticket classificado nesta lista.</div>`) +
    opts.map(o => `<label class="tf-opt${o.key === 'none' ? ' tf-none' : ''}" ${o.bg ? `style="--c:${o.bg};--fg:${o.fg}"` : ''}>
        <input type="checkbox" value="${o.key}" ${tagFilter.has(o.key) ? 'checked' : ''}>
        <span class="tf-name">${escapeHtml(o.label)}</span><span class="tf-count">${counts[o.key] || 0}</span>
      </label>`).join('') +
    `<button type="button" class="tag-opt tag-clear tf-clear">Mostrar todos</button>`;
  document.body.appendChild(m);
  if (window.matchMedia && matchMedia('(max-width: 640px)').matches) m.classList.add('tag-sheet');
  else {
    const r = btn.getBoundingClientRect(), mw = 250, mh = m.offsetHeight || 380;
    m.style.left = Math.max(8, Math.min(r.left, innerWidth - mw - 8)) + 'px';
    m.style.top = Math.max(8, Math.min(r.bottom + 6, innerHeight - mh - 8)) + 'px';
  }
  m.addEventListener('click', e => e.stopPropagation());
  m.addEventListener('change', e => {
    const cb = e.target.closest('input[type=checkbox]');
    if (!cb) return;
    cb.checked ? tagFilter.add(cb.value) : tagFilter.delete(cb.value);
    applyTagFilter();
  });
  m.querySelector('.tf-clear').addEventListener('click', () => { tagFilter.clear(); applyTagFilter(); removeTagFilterMenu(); });
  const onClose = ev => { if (!m.contains(ev.target) && ev.target !== btn && !btn.contains(ev.target)) removeTagFilterMenu(); };
  const onKey = ev => { if (ev.key === 'Escape') { ev.stopImmediatePropagation(); ev.preventDefault(); removeTagFilterMenu(); } };
  setTimeout(() => document.addEventListener('click', onClose, true), 0);
  window.addEventListener('keydown', onKey, true);   /* Esc fecha só a lista, não a janela */
  m._cleanup = () => { document.removeEventListener('click', onClose, true); window.removeEventListener('keydown', onKey, true); };
}

/* Copiar selecionados: tickets das classificações marcadas, agrupados na ordem da equipe */
async function copySelectedWA(btn) {
  if (!tagFilter.size) { if (typeof showActionToast === 'function') showActionToast('Escolha em "Filtrar status ▾"', 'error'); return; }
  const tk = appState.currentModalType, isRal = tk === 'ral';
  const list = (modalData[tk] && modalData[tk][appState.currentModalKey]) || [];
  const keyOf = i => { const k = (appState.ticketStates[makeIdentity(tk, i)] || {}).eventColor; return getTicketTag(k) ? k : 'none'; };
  const rank = k => { if (k === TAG_NORMALIZADO) return 100; const x = TICKET_TAGS.findIndex(t => t.key === k); return x < 0 ? 99 : x; };
  const items = list.filter(i => tagFilter.has(keyOf(i)))
    .sort((a, b) => (rank(keyOf(a)) - rank(keyOf(b))) || (parseAbertura(b.abertura) - parseAbertura(a.abertura)));
  if (!items.length) { if (typeof showActionToast === 'function') showActionToast('Nenhum ticket com essas classificações', 'error'); return; }
  const title = (document.getElementById('modal-title')?.textContent || '').trim();
  const now = new Date().toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
  const sel = [...tagFilter].map(k => k === 'none' ? '⚪ Sem classificação' : `${getTicketTag(k).emoji} ${getTicketTag(k).label}`).join(' · ');
  const head = `🚨 *COP REDE — ${title}*\n🏷️ ${sel}\n📊 ${items.length} ${isRal ? 'RAL' : 'REC'}${items.length > 1 ? 's' : ''} · 📅 ${now}`;
  const text = head + '\n\n' + items.map(i => formatTicketWA(i, isRal)).join('\n\n');
  const ok = await _waWrite(text);
  _waFlash(btn, ok);
  if (typeof showActionToast === 'function')
    showActionToast(ok ? `${items.length} copiado${items.length > 1 ? 's' : ''} — cole no WhatsApp` : 'Não foi possível copiar', ok ? 'success' : 'error');
}

document.addEventListener('DOMContentLoaded', () => {
  /* Reaplica o filtro sempre que as classificações forem redesenhadas */
  const _rat = renderAllTicketTags;
  renderAllTicketTags = function () { const r = _rat.apply(this, arguments); applyTagFilter(); return r; };
  const _rt = renderTicketTag;
  renderTicketTag = function () { const r = _rt.apply(this, arguments); if (tagFilter.size) applyTagFilter(); return r; };
  const _open = openModal;
  openModal = function () { removeTagFilterMenu(); const r = _open.apply(this, arguments); setTimeout(applyTagFilter, 0); return r; };
  const _close = typeof closeModal === 'function' ? closeModal : null;
  if (_close) closeModal = function () { removeTagFilterMenu(); return _close.apply(this, arguments); };
});
;/* ── js/inbox.js ── */
﻿function updateInboxWithNewEntries(userSavedAreas, isStartup = false) {
  if (!userSavedAreas.length) { renderInbox(); return; }
  let changed = false;

  ['ral', 'rec'].forEach(tk => {
    const prev    = appState.lastSnapshotKeys[tk];
    const current = appState.currentSnapshot[tk];
    if (prev.size === 0) return;
    current.forEach((item, identity) => {
      if (prev.has(identity)) return;
      if (!userSavedAreas.includes(item.cfOrigem)) return;
      if (appState.acknowledgedInboxKeys.has(identity)) return;
      if (appState.inboxItems.some(e => e.identity === identity)) return;
      appState.inboxItems.unshift({ identity, typeKey: tk, ts: Date.now(), isBrandNew: true, ...item });
      changed = true;
    });
  });

  if (changed || isStartup) { renderInbox(); saveInboxState(); }
}

function renderInbox() {
  const total = appState.inboxItems.length;
  document.getElementById('inbox-count').textContent = total;
  const btnAll = document.getElementById('btn-inbox-ack-all');
  if (btnAll) btnAll.style.display = total > 0 ? '' : 'none';
  _autoInboxCollapse(total);
  renderInboxType('ral', appState.inboxItems.filter(i => i.typeKey === 'ral'));
  renderInboxType('rec', appState.inboxItems.filter(i => i.typeKey === 'rec'));
  updatePageTitle();
  playInboxSound();
  setTimeout(() => { appState.inboxItems.forEach(i => { delete i.isBrandNew; }); }, 3000);
}

function renderInboxType(tk, items) {
  const container = document.getElementById(`inbox-tbody-${tk}`);
  const empty     = document.getElementById(`inbox-empty-${tk}`);
  const countEl   = document.getElementById(`inbox-count-${tk}`);
  const isRal     = tk === 'ral';
  items = normalizadosNoFim(items, i => isNormalizado(tk, i));
  if (countEl) countEl.textContent = items.length;
  if (!items.length) {
    container.innerHTML = '';
    empty.style.display = 'block';
    return;
  }
  empty.style.display = 'none';
  const listView = getInboxView() === 'list';
  container.classList.toggle('inbox-as-list', listView);
  if (listView) {
    /* Lista compacta: número, designação (RAL) ou cliente (REC) e o CF à direita */
    container.innerHTML = items.map(item => {
      const sub = isRal ? (item.designacao && item.designacao !== 'N/D' ? item.designacao : (item.extra || ''))
                        : (item.extra && item.extra !== 'N/D' ? item.extra : (item.designacao || ''));
      return `<div class="inbox-card inbox-row inbox-row-${tk}" data-identity="${escapeHtml(item.identity)}" role="button" tabindex="0" title="Toque para abrir o ticket na lista do CF">
        <div class="ir-main"><div class="ir-ticket">${escapeHtml(item.ticket || 'N/D')}</div><div class="ir-sub">${escapeHtml(sub || '—')}</div></div>
        <span class="ir-cf">${escapeHtml(item.cfOrigem)}</span>
        <button type="button" class="ir-ok" data-act="ciente" title="Ciente (tirar da lista)" aria-label="Ciente">✓</button>
      </div>`;
    }).join('');
  } else
  /* Mesmo visual do aviso de ticket novo (cartão com SLA e botões Ver / Copiar / Ciente) */
  container.innerHTML = (() => {
  const typeLbl  = isRal ? 'RAL' : 'REC';
  const extraLbl = isRal ? 'Tipo' : 'Cliente';
  return items.map(item => {
    const ticketHTML = item.ticket ? makeTicketHTML(item.ticket, isRal, item.designacao) : 'N/D';
    const desigHTML  = item.designacao ? makeDesigHTML(item.designacao, isRal) : '—';
    const sla        = typeof _ntSla === 'function' ? _ntSla(item, isRal) : null;
    const hasExtra   = item.extra && item.extra !== 'N/D';
    return `<div class="nt-card nt-in inbox-card" data-identity="${escapeHtml(item.identity)}">
      <div class="nt-head">
        <span class="nt-badge nt-${tk}">${typeLbl} nova</span>
        <span class="cf-tag">${escapeHtml(item.cfOrigem)}</span>
        ${sla ? `<span class="nt-sla nt-sla-${sla.cls}">${escapeHtml(sla.txt)}</span>` : ''}
      </div>
      <div class="nt-ticket">${ticketHTML}</div>
      <div class="nt-desig">${desigHTML}</div>
      <div class="nt-meta">
        ${hasExtra ? `<span>${extraLbl}: ${escapeHtml(item.extra)}</span>` : ''}
        ${item.abertura ? `<span>Abertura ${escapeHtml(item.abertura.replace(' - ', ' · '))}</span>` : ''}
      </div>
      <div class="nt-actions">
        <button type="button" class="nt-btn nt-primary" data-act="ver">Ver</button>
        <button type="button" class="nt-btn nt-copy" data-act="copiar">Copiar</button>
        <button type="button" class="nt-btn" data-act="ciente">Ciente</button>
      </div>
    </div>`;
  }).join('');
  })();

  container.onclick = async e => {
    const actBtn = e.target.closest('[data-act]');
    if (actBtn) {
      const identity = actBtn.closest('.inbox-card')?.dataset.identity;
      const item = appState.inboxItems.find(i => i.identity === identity);
      if (!item) return;
      const act = actBtn.dataset.act;
      if (act === 'ciente') acknowledgeInboxItem(item.identity);
      if (act === 'ver' && typeof notifyOpenTicket === 'function') notifyOpenTicket(item.cfOrigem, tk, item.ticket);
      if (act === 'copiar' && typeof formatTicketWA === 'function' && typeof _waWrite === 'function') {
        const ok = await _waWrite(formatTicketWA(item, isRal));
        if (typeof _waFlash === 'function') _waFlash(actBtn, ok);
      }
      return;
    }
    const row = e.target.closest('.inbox-row');
    if (row) {
      const item = appState.inboxItems.find(i => i.identity === row.dataset.identity);
      if (item && typeof notifyOpenTicket === 'function') notifyOpenTicket(item.cfOrigem, tk, item.ticket);
      return;
    }
    const tl = e.target.closest('.ticket-link');
    if (tl && tl.dataset.url) { openTicketWindow(tl.dataset.url); return; }
    const dl = e.target.closest('.desig-link');
    if (dl && dl.dataset.url) {
      const w = 1200, h = 800;
      window.open(dl.dataset.url, 'DesigWin', `width=${w},height=${h},top=${Math.floor((screen.height-h)/2)},left=${Math.floor((screen.width-w)/2)},scrollbars=yes,resizable=yes`);
    }
  };
}

/* Novas Entradas em Cards (padrão) ou Lista compacta — escolha salva neste aparelho */
const LS_INBOX_VIEW = 'sir_inbox_view';
function getInboxView() { try { return localStorage.getItem(LS_INBOX_VIEW) === 'list' ? 'list' : 'cards'; } catch (e) { return 'cards'; } }
function _paintInboxViewSeg() {
  const v = getInboxView();
  document.querySelectorAll('[data-inbox-view]').forEach(b => { const on = b.dataset.inboxView === v; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); });
  document.getElementById('inbox-section')?.classList.toggle('inbox-list-mode', v === 'list');
}
function setInboxView(v) {
  try { localStorage.setItem(LS_INBOX_VIEW, v === 'list' ? 'list' : 'cards'); } catch (e) { window._sirIgnora?.(e, 'inbox:132'); }
  _paintInboxViewSeg();
  renderInboxType('ral', appState.inboxItems.filter(i => i.typeKey === 'ral'));
  renderInboxType('rec', appState.inboxItems.filter(i => i.typeKey === 'rec'));
}
document.addEventListener('DOMContentLoaded', _paintInboxViewSeg);
document.addEventListener('keydown', e => {
  if (e.key !== 'Enter') return;
  const row = e.target.closest && e.target.closest('.inbox-row');
  if (row && e.target === row) row.click();
});

function acknowledgeAllInboxItems() {
  appState.inboxItems.forEach(i => appState.acknowledgedInboxKeys.add(i.identity));
  appState.inboxItems = [];
  renderInbox();
  saveInboxState();
}

function acknowledgeInboxItem(identity) {
  appState.acknowledgedInboxKeys.add(identity);
  appState.inboxItems = appState.inboxItems.filter(i => i.identity !== identity);
  renderInbox();
  saveInboxState();
}

/* ── Recolher / expandir o card "Novas Entradas" ──
   Sem avisos: fica recolhido numa linha só. Chegou aviso novo: abre sozinho.
   Tocar no título sempre abre ou recolhe (com ou sem avisos). */
let _inboxLastTotal = -1;
function setInboxBodyVisible(v) {
  appState.inboxBodyVisible = !!v;
  document.getElementById('inbox-body-wrap')?.classList.toggle('collapsed', !v);
  document.getElementById('inbox-section')?.classList.toggle('inbox-collapsed', !v);
  document.getElementById('inbox-title-toggle')?.setAttribute('aria-expanded', String(!!v));
}
function toggleInboxBody() { setInboxBodyVisible(!appState.inboxBodyVisible); }
function _autoInboxCollapse(total) {
  if (total === 0) { if (_inboxLastTotal !== 0) setInboxBodyVisible(false); }   /* esvaziou: recolhe (uma vez) */
  else if (total > _inboxLastTotal) setInboxBodyVisible(true);   /* chegou coisa nova */
  _inboxLastTotal = total;
}
document.addEventListener('DOMContentLoaded', () => setInboxBodyVisible(false));
;/* ── js/push-config.js ── */
/* Endereço do servidor de notificações (Cloudflare Worker).
   Preenchido depois da primeira publicação em .github/workflows/deploy-push.yml */
const SIR_PUSH_URL = 'https://sir-push.srfelipehenrique.workers.dev';
;/* ── js/notify.js ── */
/* ══════════════════════════════════════════════════════════════
   Notificações de RAL/REC novas (somente das suas Minhas Áreas)
   - Aviso (balão) para cada ticket novo, dentro do cartão "Novas Entradas"
   - Notificação do sistema quando o SIR está aberto em segundo plano
     (aba escondida no PC, app minimizado no celular)
   - Botão de sino no topo: liga/desliga (salvo em 'sir_notify')
   Usa a mesma detecção do Inbox: só tickets novos, das suas áreas,
   que você ainda não marcou como "Ciente".
   ══════════════════════════════════════════════════════════════ */

const LS_NOTIFY      = 'sir_notify';          // 'on' | 'off'
const _ntNarrow = () => !!(window.matchMedia && matchMedia('(max-width: 640px)').matches);
const NOTIFY_MAX_PC = 3, NOTIFY_MAX_PHONE = 2;  // pop-ups individuais por atualização
const NOTIFY_TIMEOUT = 25000;                 // some sozinho após 25 s (pausa ao passar o mouse/tocar)

function notifyEnabled() { try { return localStorage.getItem(LS_NOTIFY) !== 'off'; } catch (e) { return true; } }

function _ntEsc(s) { return typeof escapeHtml === 'function' ? escapeHtml(s) : String(s ?? ''); }

function _ntSla(item, isRal) {
  if (typeof calcSla !== 'function') return null;
  const r = calcSla(item.abertura || '', isRal);
  if (!r) return null;
  const fmt = ms => { const h = Math.floor(ms / 3600000), m = Math.floor((ms % 3600000) / 60000); return h > 0 ? `${h}h${String(m).padStart(2,'0')}` : `${m}min`; };
  if (r.remaining <= 0) return { cls: 'lost', txt: `SLA perdido +${fmt(-r.remaining)}` };
  return { cls: r.remaining < 3600000 ? 'urgent' : r.remaining < 7200000 ? 'warn' : 'ok', txt: `SLA ${fmt(r.remaining)}` };
}

function _ntContainer() {
  let c = document.getElementById('notify-stack');
  if (!c) {
    c = document.createElement('div');
    c.id = 'notify-stack';
    c.setAttribute('aria-live', 'polite');
    document.body.appendChild(c);
  }
  return c;
}

/* Avisos de RAL/REC novas: aparecem só dentro do cartão "Novas Entradas" */
function _ntInboxContainer() {
  /* v154: com a lista escondida (Hero largo no computador), o aviso sai no canto da tela */
  if (typeof SirNetflix !== 'undefined' && SirNetflix.inboxOculta && SirNetflix.inboxOculta()) return _ntContainer();
  let c = document.getElementById('inbox-notify');
  if (c) return c;
  const sec = document.getElementById('inbox-section');
  if (!sec) return _ntContainer();
  c = document.createElement('div');
  c.id = 'inbox-notify';
  c.setAttribute('aria-live', 'polite');
  const wrap = document.getElementById('inbox-body-wrap');
  sec.insertBefore(c, wrap || null);
  return c;
}

function _ntRemove(card) {
  if (!card || card._closing) return;
  card._closing = true;
  clearTimeout(card._t);
  card.classList.add('nt-out');
  setTimeout(() => card.remove(), 260);
}

function _ntArmTimer(card) {
  clearTimeout(card._t);
  card._left = card._left ?? NOTIFY_TIMEOUT;
  card._start = Date.now();
  card.style.setProperty('--nt-dur', card._left + 'ms');
  card.classList.remove('nt-paused');
  card._t = setTimeout(() => _ntRemove(card), card._left);
}
function _ntPause(card) {
  if (card._closing) return;
  clearTimeout(card._t);
  card._left = Math.max(1500, card._left - (Date.now() - card._start));
  card.classList.add('nt-paused');
}

function _ntShowCard(html, onBuild, inInbox) {
  const stack = inInbox ? _ntInboxContainer() : _ntContainer();
  const card = document.createElement('div');
  card.className = 'nt-card';
  card.innerHTML = html + '<div class="nt-progress"></div>';
  stack.prepend(card);
  /* No máximo 4 na tela */
  Array.from(stack.children).slice(_ntNarrow() ? 3 : 4).forEach(_ntRemove);
  card.addEventListener('mouseenter', () => _ntPause(card));
  card.addEventListener('mouseleave', () => _ntArmTimer(card));
  card.addEventListener('touchstart', () => _ntPause(card), { passive: true });
  card.querySelector('.nt-close')?.addEventListener('click', () => _ntRemove(card));
  if (onBuild) onBuild(card);
  requestAnimationFrame(() => card.classList.add('nt-in'));
  _ntArmTimer(card);
  return card;
}

/* Abre a lista do CF com o ticket já filtrado */
function notifyOpenTicket(cf, tk, ticket) {
  const isRal = tk === 'ral';
  const title = typeof _cfTitle === 'function' ? _cfTitle(tk, cf) : `${isRal ? 'RAL' : 'REC'} · ${cf}`;
  openModal(cf, isRal, title);
  setTimeout(() => {
    const f = document.getElementById('modal-filter-input');
    if (f && ticket) { f.value = ticket; if (typeof filterModalTable === 'function') filterModalTable(); }
  }, 120);
}

function _ntTicketCard(item) {
  const tk = item.typeKey, isRal = tk === 'ral';
  const sla = _ntSla(item, isRal);
  const extraLbl = isRal ? 'Tipo' : 'Cliente';
  const html = `
    <div class="nt-head">
      <span class="nt-badge nt-${tk}">${isRal ? 'RAL' : 'REC'} nova</span>
      <span class="cf-tag">${_ntEsc(item.cfOrigem)}</span>
      ${sla ? `<span class="nt-sla nt-sla-${sla.cls}">${_ntEsc(sla.txt)}</span>` : ''}
      <button class="nt-close" type="button" aria-label="Fechar">×</button>
    </div>
    <div class="nt-ticket">${_ntEsc(item.ticket || 'N/D')}</div>
    <div class="nt-desig">${_ntEsc(item.designacao || '—')}</div>
    <div class="nt-meta">
      ${item.extra && item.extra !== 'N/D' ? `<span>${extraLbl}: ${_ntEsc(item.extra)}</span>` : ''}
      ${item.abertura ? `<span>Abertura ${_ntEsc(item.abertura.replace(' - ', ' · '))}</span>` : ''}
    </div>
    <div class="nt-actions">
      <button type="button" class="nt-btn nt-primary" data-act="ver">Ver</button>
      <button type="button" class="nt-btn nt-copy" data-act="copiar">Copiar</button>
      <button type="button" class="nt-btn" data-act="ciente">Ciente</button>
    </div>`;
  _ntShowCard(html, card => {
    card.addEventListener('click', async e => {
      const act = e.target.closest('[data-act]')?.dataset.act;
      if (!act) return;
      if (act === 'ver') { notifyOpenTicket(item.cfOrigem, tk, item.ticket); _ntRemove(card); }
      if (act === 'ciente') { if (typeof acknowledgeInboxItem === 'function') acknowledgeInboxItem(item.identity); _ntRemove(card); }
      if (act === 'copiar' && typeof formatTicketWA === 'function') {
        const ok = await _waWrite(formatTicketWA(item, isRal));
        _waFlash(e.target.closest('[data-act]'), ok);
      }
    });
  }, true);
}

function _ntSummaryCard(rest) {
  const ral = rest.filter(i => i.typeKey === 'ral').length, rec = rest.length - ral;
  const parts = [ral ? `${ral} RAL${ral > 1 ? 's' : ''}` : '', rec ? `${rec} REC${rec > 1 ? 's' : ''}` : ''].filter(Boolean).join(' e ');
  const html = `
    <div class="nt-head">
      <span class="nt-badge nt-sum">+${rest.length} novos</span>
      <button class="nt-close" type="button" aria-label="Fechar">×</button>
    </div>
    <div class="nt-desig">Mais ${_ntEsc(parts)} nas suas áreas, na lista abaixo.</div>
    <div class="nt-actions"><button type="button" class="nt-btn nt-primary" data-act="inbox">Ver a lista</button></div>`;
  _ntShowCard(html, card => {
    card.querySelector('[data-act="inbox"]').addEventListener('click', () => {
      const sec = document.getElementById('inbox-section');
      if (typeof SirNetflix !== 'undefined' && SirNetflix.abrirEntradas && document.body.classList.contains('nf-hero-largo')) SirNetflix.abrirEntradas();
      else if (sec) { if (!appState.inboxBodyVisible && typeof toggleInboxBody === 'function') toggleInboxBody(); sec.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
      _ntRemove(card);
    });
  }, true);
}

/* Notificação do sistema (fora do navegador) — só com o SIR em segundo plano */
async function _ntSystem(items) {
  if (!('Notification' in window) || Notification.permission !== 'granted') return;
  if (typeof pushActive === 'function' && pushActive()) return;   /* o servidor já envia */
  if (document.visibilityState === 'visible' && document.hasFocus()) return;
  const first = items[0], isRal = first.typeKey === 'ral';
  const title = items.length === 1
    ? `${isRal ? 'RAL' : 'REC'} nova · ${first.cfOrigem}`
    : `${items.length} tickets novos nas suas áreas`;
  const body = items.length === 1
    ? `${first.ticket || ''} — ${first.designacao || ''}${first.extra && first.extra !== 'N/D' ? '\n' + first.extra : ''}`
    : items.slice(0, 4).map(i => `${i.typeKey === 'ral' ? 'RAL' : 'REC'} ${i.cfOrigem} · ${i.ticket}`).join('\n') + (items.length > 4 ? `\n+${items.length - 4}` : '');
  const opts = {
    body, tag: 'sir-novos', renotify: true, requireInteraction: true, vibrate: [200, 100, 200],
    icon: 'assets/icon-192.png', badge: 'assets/icon-192.png',
    data: items.length === 1 ? { cf: first.cfOrigem, tk: first.typeKey, ticket: first.ticket } : { inbox: true }
  };
  try {
    const reg = navigator.serviceWorker && await navigator.serviceWorker.getRegistration();
    if (reg && reg.showNotification) { await reg.showNotification(title, opts); return; }
  } catch (e) { /* cai para o método simples */ }
  try {
    const n = new Notification(title, opts);
    n.onclick = () => { window.focus(); if (opts.data.cf) notifyOpenTicket(opts.data.cf, opts.data.tk, opts.data.ticket); n.close(); };
  } catch (e) { window._sirIgnora?.(e, 'notify:188'); }
}

function notifyNewTickets(items) {
  if (!items.length || !notifyEnabled()) return;
  /* Mais antigos primeiro, para o mais novo ficar no topo da pilha */
  const ordered = items.slice().sort((a, b) =>
    (typeof parseAbertura === 'function' ? parseAbertura(a.abertura) - parseAbertura(b.abertura) : 0));
  const max = _ntNarrow() ? NOTIFY_MAX_PHONE : NOTIFY_MAX_PC;
  const show = ordered.slice(-max), rest = ordered.slice(0, -max);
  if (rest.length) _ntSummaryCard(rest);
  show.forEach(_ntTicketCard);
  _ntSystem(ordered.slice().reverse());
}

/* ── Botão do sino ── */
function _ntUpdateButton() {
  const btn = document.getElementById('btn-notify');
  if (!btn) return;
  const on = notifyEnabled();
  const sys = ('Notification' in window) ? Notification.permission : 'unsupported';
  const icon = on ? 'bell-ring' : 'bell-off';
  if (btn.dataset.icon !== icon) {
    btn.dataset.icon = icon;
    btn.innerHTML = `<i data-lucide="${icon}"></i>`;
    if (typeof lucide !== 'undefined') lucide.createIcons({ nodes: [btn.firstChild] });
  }
  btn.classList.toggle('nt-off', !on);
  const t = on
    ? `Notificações ligadas (pop-up${typeof pushActive === 'function' && pushActive() ? ' + aviso com o app fechado' : sys === 'granted' ? ' + aviso do sistema' : ''}) — toque para desligar`
    : 'Notificações desligadas — toque para ligar';
  btn.title = t; btn.setAttribute('aria-label', t);
}

async function toggleNotifications() {
  const turningOn = !notifyEnabled();
  try { localStorage.setItem(LS_NOTIFY, turningOn ? 'on' : 'off'); } catch (e) { window._sirIgnora?.(e, 'notify:224'); }
  if (turningOn && 'Notification' in window && Notification.permission === 'default') {
    try { await Notification.requestPermission(); } catch (e) { window._sirIgnora?.(e, 'notify:226'); }
  }
  _ntUpdateButton();
  if (typeof showActionToast === 'function') {
    const sys = ('Notification' in window) && Notification.permission === 'granted';
    showActionToast(turningOn ? `Notificações ligadas${sys ? '' : ' (só dentro do app)'}` : 'Notificações desligadas', 'success');
  }
}

/* Pedido de permissão do sistema: só depois de um toque (exigência do iPhone e navegadores) */
function _ntAskOnFirstTap() {
  if (!('Notification' in window) || Notification.permission !== 'default' || !notifyEnabled()) return;
  const ask = () => {
    document.removeEventListener('pointerdown', ask, true);
    if (Notification.permission === 'default')
      Notification.requestPermission().then(p => { _ntUpdateButton(); if (p === 'granted' && typeof syncPushSubscription === 'function') syncPushSubscription({ interactive: true, test: true }); }).catch(() => {});
  };
  document.addEventListener('pointerdown', ask, true);
}

/* ── Liga na detecção do Inbox ── */
document.addEventListener('DOMContentLoaded', () => {
  if (typeof updateInboxWithNewEntries === 'function') {
    const _orig = updateInboxWithNewEntries;
    updateInboxWithNewEntries = function (areas, isStartup) {
      const before = new Set(appState.inboxItems.map(i => i.identity));
      const r = _orig.apply(this, arguments);
      const added = appState.inboxItems.filter(i => !before.has(i.identity));
      if (added.length) notifyNewTickets(added);
      return r;
    };
  }
  _ntUpdateButton();
  _ntAskOnFirstTap();

  /* Clique numa notificação do sistema (vinda do service worker) */
  if (navigator.serviceWorker) {
    navigator.serviceWorker.addEventListener('message', e => {
      const d = e.data || {};
      if (d.type !== 'sir-notification-click') return;
      if (d.pendentes) { if (typeof abrirUsuarios === 'function') abrirUsuarios('pend'); return; }   /* v132 */
      if (d.cf) notifyOpenTicket(d.cf, d.tk, d.ticket);
      else if (typeof SirNetflix !== 'undefined' && SirNetflix.abrirEntradas && document.body.classList.contains('nf-hero-largo')) SirNetflix.abrirEntradas();
      else document.getElementById('inbox-section')?.scrollIntoView({ behavior: 'smooth' });
    });
  }
});
window.addEventListener('load', _ntUpdateButton);

/* ══════════════════════════════════════════════════════════════
   Push (com o SIR fechado/minimizado) — servidor em SIR_PUSH_URL
   ══════════════════════════════════════════════════════════════ */
const LS_PUSH_KEY = 'sir_push_key';
const LS_PUSH_OK  = 'sir_push_ok';

function _pushUrl() { return (typeof SIR_PUSH_URL === 'string' && SIR_PUSH_URL) ? SIR_PUSH_URL.replace(/\/+$/, '') : ''; }
function pushSupported() {
  return !!(_pushUrl() && location.protocol === 'https:' && 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window);
}
function pushActive() { try { return localStorage.getItem(LS_PUSH_OK) === '1'; } catch (e) { return false; } }
function _pushKey() { try { return localStorage.getItem(LS_PUSH_KEY) || ''; } catch (e) { return ''; } }
function _b64uToU8(s) { s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; return Uint8Array.from(atob(s), c => c.charCodeAt(0)); }

async function _pushPost(path, payload) {
  const r = await fetch(_pushUrl() + path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
  let j = {}; try { j = await r.json(); } catch (e) { window._sirIgnora?.(e, 'notify:291'); }
  return { status: r.status, body: j };
}

let _pushBusy = false;
/* Inscreve/atualiza este aparelho no servidor (áreas + ligado/desligado) */
async function syncPushSubscription(opts = {}) {
  if (!pushSupported() || _pushBusy) return false;
  if (Notification.permission !== 'granted') return false;
  const key = _pushKey();
  if (!key) { if (opts.interactive) _ntAskKeyCard(); return false; }
  _pushBusy = true;
  try {
    const reg = await navigator.serviceWorker.ready;
    let sub = await reg.pushManager.getSubscription();
    if (!sub) {
      if (!notifyEnabled()) return false;
      const v = await (await fetch(_pushUrl() + '/vapid')).json();
      sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: _b64uToU8(v.publicKey) });
    }
    const areas = typeof getUserSavedAreas === 'function' ? getUserSavedAreas() : [];
    const device = (navigator.userAgentData && navigator.userAgentData.platform) || (/iPhone|iPad/.test(navigator.userAgent) ? 'iPhone/iPad' : /Android/.test(navigator.userAgent) ? 'Android' : 'PC');
    const res = await _pushPost('/subscribe', { key, subscription: sub.toJSON(), areas, enabled: notifyEnabled(), device });
    if (res.status === 403) {
      try { localStorage.removeItem(LS_PUSH_KEY); localStorage.removeItem(LS_PUSH_OK); } catch (e) { window._sirIgnora?.(e, 'notify:315'); }
      if (opts.interactive) _ntAskKeyCard('Chave incorreta. Digite novamente.');
      return false;
    }
    const ok = res.status === 200;
    try { localStorage.setItem(LS_PUSH_OK, ok && notifyEnabled() ? '1' : '0'); } catch (e) { window._sirIgnora?.(e, 'notify:320'); }
    if (ok && opts.test) {
      await _pushPost('/test', { key, subscription: sub.toJSON(), delay: 10 });
      if (typeof showActionToast === 'function') showActionToast('Teste em 10 s — saia do SIR para ver a notificação chegar', 'success');
    }
    _ntUpdateButton();
    return ok;
  } catch (e) {
    console.warn('push:', e && e.message);
    return false;
  } finally { _pushBusy = false; }
}

/* Pede a chave dentro de um pop-up (aparelhos que entraram antes desta versão) */
function _ntAskKeyCard(msg) {
  if (document.querySelector('.nt-key')) return;
  const html = `
    <div class="nt-head">
      <span class="nt-badge nt-sum">Chave do SIR neste aparelho</span>
      <button class="nt-close" type="button" aria-label="Fechar">×</button>
    </div>
    <div class="nt-desig">${msg ? '<b>' + _ntEsc(msg) + '</b><br>' : ''}Digite a chave de acesso uma vez neste aparelho para ver as <b>notas da equipe</b> e receber <b>avisos com o app fechado</b>.</div>
    <form class="nt-keyform">
      <input type="password" class="nt-keyinput" autocomplete="current-password" placeholder="Chave de acesso" required>
      <button type="submit" class="nt-btn nt-primary">Ativar</button>
    </form>`;
  const card = _ntShowCard(html, c => {
    c.classList.add('nt-key');
    c.querySelector('form').addEventListener('submit', async e => {
      e.preventDefault();
      const v = c.querySelector('input').value.trim();
      if (!v) return;
      try { localStorage.setItem(LS_PUSH_KEY, v); } catch (err) { window._sirIgnora?.(err, 'notify:352'); }
      _ntRemove(c);
      document.dispatchEvent(new Event('sir-key-saved'));
      const ok = await syncPushSubscription({ interactive: true, test: true });
      if (ok && typeof showActionToast === 'function') showActionToast('Avisos com o app fechado ativados', 'success');
      else if (typeof showActionToast === 'function') showActionToast('Chave salva neste aparelho', 'success');
    });
  });
  _ntPause(card);   /* não some sozinho */
}

/* Liga o push junto com o sino e mantém as áreas atualizadas no servidor */
document.addEventListener('DOMContentLoaded', () => {
  if (typeof toggleNotifications === 'function') {
    const _tOrig = toggleNotifications;
    toggleNotifications = async function () {
      await _tOrig.apply(this, arguments);
      if (pushSupported()) await syncPushSubscription({ interactive: true, test: notifyEnabled() });
    };
  }
  if (typeof saveSettings === 'function') {
    const _sOrig = saveSettings;
    saveSettings = function (cb) { return _sOrig(function () { if (cb) cb(); syncPushSubscription(); }); };
  }
});
window.addEventListener('load', () => {
  if (!pushSupported() || !notifyEnabled()) return;
  if (Notification.permission === 'granted') syncPushSubscription({ interactive: !_pushKey() });
});
;/* ── js/shared-notes.js ── */
/* ══════════════════════════════════════════════════════════════
   Notas da equipe (compartilhadas)
   - Várias notas por ticket, em ordem de data e hora
   - Cada nota: adicionar, editar, excluir (com autor e horário)
   - Status OBS e classificação (bolinha) também compartilhados
   - Tudo fica no servidor (SIR_PUSH_URL) para todos com a chave;
     sem servidor/chave, funciona só neste aparelho
   - Atualiza a cada 1 min, ao abrir uma lista e ao voltar ao app
   ══════════════════════════════════════════════════════════════ */

const LS_USER_NAME     = 'sir_user_name';
const LS_NOTES_MIGR    = 'sir_notes_migrated2';
const LS_NOTES_SRV_IDS = 'sir_notes_server_ids';
const SN_POLL_MS       = 60000;

let _snServerIds = new Set();
try { _snServerIds = new Set(JSON.parse(localStorage.getItem(LS_NOTES_SRV_IDS) || '[]')); } catch (e) { window._sirIgnora?.(e, 'shared-notes:17'); }
let _snLastPull = 0, _snPulling = false, _snKeyAsked = false;

function _snUrl()  { return typeof _pushUrl === 'function' ? _pushUrl() : ''; }
function _snKey()  { return typeof _pushKey === 'function' ? _pushKey() : ''; }
function _snUser() {
  if (typeof sirNomeExibicao === 'function') { const n = sirNomeExibicao(); if (n) return n; }   /* v146: nome da conta, como a pessoa quer ser chamada */
  try { return localStorage.getItem(LS_USER_NAME) || ''; } catch (e) { return ''; }
}
/* v146: todos os nomes desta pessoa (atual, cadastro e apelidos anteriores) */
function _snMeusNomes() {
  const l = typeof sirMeusNomes === 'function' ? sirMeusNomes() : [];
  return [...l, _snUser()].filter(Boolean).map(_snNormName);
}
/* Nome com que a nota foi escrita, se for minha (o servidor confere o autor pelo nome) */
function _snAutorDaNota(n) {
  if (n && n.by && _snMeusNomes().includes(_snNormName(n.by))) return n.by;
  return _snUser();
}
function sharedNotesReady() { return !!(_snUrl() && location.protocol === 'https:'); }
function _snNewId() { return 'n' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }

async function _snPost(path, payload) {
  const r = await fetch(_snUrl() + path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
  let j = {}; try { j = await r.json(); } catch (e) { window._sirIgnora?.(e, 'shared-notes:41'); }
  return { status: r.status, body: j };
}
function _snAskKey() {
  if (_snKeyAsked || typeof _ntAskKeyCard !== 'function') return;
  _snKeyAsked = true;
  _ntAskKeyCard();
}

/* ── Notas de um ticket (sempre em lista, ordem cronológica) ── */
function getTicketNotes(identity) {
  const st = appState.ticketStates[identity] || {};
  let list = Array.isArray(st.notes) ? st.notes.slice() : [];
  if (!list.length && st.obs) list = [{ i: 'legacy', t: st.obs, by: st.noteBy || '', at: st.noteAt || st.ts || Date.now() }];
  return list.sort((a, b) => (a.at || 0) - (b.at || 0));
}
function _snSetLocal(identity, patch) {
  const cur = appState.ticketStates[identity] || {};
  const next = { ...cur, ...patch, ts: Date.now() };
  if ('notes' in patch) next.obs = next.notes.length ? next.notes[next.notes.length - 1].t : '';
  const empty = !(next.notes && next.notes.length) && !next.obs
             && (!next.obsStatus || next.obsStatus === 'none')
             && (!next.eventColor || next.eventColor === 'none') && !next.ev;
  if (empty) delete appState.ticketStates[identity]; else appState.ticketStates[identity] = next;
  _snSaveLocal();
}
function _snSaveLocal() {
  try { localStorage.setItem(STORAGE_TICKET, JSON.stringify(appState.ticketStates)); } catch (e) { window._sirIgnora?.(e, 'shared-notes:68'); }
  try { localStorage.setItem(LS_NOTES_SRV_IDS, JSON.stringify([..._snServerIds])); } catch (e) { window._sirIgnora?.(e, 'shared-notes:69'); }
}
function _snApplyServer(id, n) {
  const cur = appState.ticketStates[id] || {};
  const list = Array.isArray(n.list) ? n.list : [];
  appState.ticketStates[id] = {
    ...cur, notes: list, obs: list.length ? list[list.length - 1].t : '',
    obsStatus: n.st || 'none', eventColor: n.tag || 'none', ev: n.ev || null, ts: Date.now()
  };
  _snServerIds.add(id);
}

function _snWhen(ts) {
  if (!ts) return '';
  const d = new Date(ts);
  return d.toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }).replace(',', '');
}
/* v58 — cada nota só pode ser editada/excluída por quem escreveu.
   Notas antigas sem autor continuam livres. */
function _snNormName(v) { return String(v || '').trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' '); }
function canManageNote(n) {
  if (!n || !n.by) return true;
  return _snMeusNomes().includes(_snNormName(n.by));
}
function noteMetaText(n) {
  return `${n.by ? n.by + ' · ' : ''}${_snWhen(n.at)}${n.et ? ' (editada)' : ''}`;
}
/* v146: nome de quem escreveu em destaque, antes do horário */
function noteMetaHTML(n) {
  return `${n.cr ? '<span class="note-cr-selo" title="Nota do Cop Rede">COP REDE</span> ' : ''}${n.by ? `<span class="note-by">${escapeHtml(n.by)}</span> · ` : ''}${escapeHtml(_snWhen(n.at))}${n.et ? ' (editada)' : ''}`;
}

/* v150: tipo do evento para o mapa — HFC/Qualidade vêm da tela (modal) aberta,
   porque a identidade das linhas de HFC/Qualidade começa com "ral". */
function _snTkEvento(row) {
  const k = (typeof appState !== 'undefined' && appState.currentModalKey) || '';
  if (typeof isHfcKey === 'function' && isHfcKey(k)) return 'hfc';
  if (typeof QKEY === 'string' && k.startsWith(QKEY)) return 'qual';
  return String(row.dataset.identity || '').startsWith('rec') ? 'rec' : 'ral';
}

/* v224: formatação segura de notas (preserva quebras de linha e organiza notas densas em 1 linha) */
const _SN_KEY_RE = '(?:DESIGNA[CÇ][ÕO]ES?(?:\\s+DE\\s+\\w+)?|MEDIDO|ESPERADO|ATENUADO|STATUS|PREVIS[ÃA]O|ENDERE[CÇ]O|CONTATO|T[ÉE]CNICO|EQUIPE|MOTIVO|CAUSA|A[CÇ][ÃA]O|PONTO|DIST[ÂA]NCIA|ATUALIZA[CÇ][ÃA]O|OBS(?:ERVA[CÇ][ÃA]O)?)';
const _SN_TOK_RE = new RegExp(
  `(${_SN_KEY_RE}:(?!\\/\\/)|^[A-Za-zÀ-Ú][A-Za-zÀ-Ú0-9 _\\/-]{1,22}:(?!\\/\\/))` +
  `|\\b([A-Z]{2,}\\d{2,}[A-Z0-9]*_[A-Z0-9-]+)\\b` +
  `|(-?\\d+(?:[.,]\\d+)?\\s*(?:DBM|DB|KM|M|MIN|H|%)\\b)`,
  'gi'
);
function _snFormatLineTokens(rawLine) {
  let out = '', last = 0;
  _SN_TOK_RE.lastIndex = 0;
  for (let m; (m = _SN_TOK_RE.exec(rawLine)) !== null; ) {
    if (m.index > last) out += escapeHtml(rawLine.slice(last, m.index));
    const full = m[0];
    if (m[1]) {
      const lbl = m[1].slice(0, -1).trim();
      const nextCh = rawLine.charAt(m.index + full.length);
      out += `<span class="note-k">${escapeHtml(lbl)}:</span>` + (nextCh && !/\s/.test(nextCh) ? ' ' : '');
    } else if (m[2]) {
      out += `<code class="note-code">${escapeHtml(m[2])}</code>`;
    } else if (m[3]) {
      out += `<span class="note-num">${escapeHtml(m[3])}</span>`;
    }
    last = m.index + full.length;
  }
  if (last < rawLine.length) out += escapeHtml(rawLine.slice(last));
  return out;
}
function formatNoteHTML(rawText) {
  let s = String(rawText ?? '').replace(/\r\n?/g, '\n').trim();
  if (!s) return '';
  if (!s.includes('\n') && s.length > 55) {
    s = s
      .replace(/\.\s+(?=[A-ZÀ-Ú]{3,})/g, '.\n')
      .replace(/\s+(?=[A-Z]{2,}\d{2,}[A-Z0-9]*_[A-Z0-9-]+)/g, '\n• ')
      .replace(new RegExp(`\\s+(?=(?:DESIGNA[CÇ][ÕO]ES?(?:\\s+DE\\s+\\w+)?|MEDIDO|STATUS|PREVIS[ÃA]O|ENDERE[CÇ]O|CONTATO|T[ÉE]CNICO|EQUIPE|MOTIVO|CAUSA|A[CÇ][ÃA]O|PONTO|DIST[ÂA]NCIA|ATUALIZA[CÇ][ÃA]O|OBS(?:ERVA[CÇ][ÃA]O)?)\\s*:)`, 'gi'), '\n');
  }
  const lines = s.split('\n');
  let html = '', prevGap = false;
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) {
      if (html && !prevGap) { html += '<div class="note-gap" aria-hidden="true"></div>'; prevGap = true; }
      continue;
    }
    prevGap = false;
    const bullet = line.match(/^[•\-*]\s+(.+)$/);
    if (bullet) {
      html += `<div class="note-line note-line-bullet"><span class="note-dot" aria-hidden="true">•</span><span class="note-line-body">${_snFormatLineTokens(bullet[1])}</span></div>`;
    } else {
      html += `<div class="note-line">${_snFormatLineTokens(line)}</div>`;
    }
  }
  return html || escapeHtml(s);
}

/* ── Desenho da célula de notas ── */
function renderNotesCell(row) {
  if (!row) return;
  const cell = row.querySelector('td.obs-cell');
  if (!cell || cell.querySelector('.obs-input')) return;   /* não mexe enquanto alguém digita */
  const list = getTicketNotes(row.dataset.identity);
  cell.classList.toggle('has-obs', list.length > 0);
  const temCr = list.some(n => n.cr);   /* v149: nota do Cop Rede destaca a linha do ticket */
  cell.classList.toggle('has-cr', temCr); row.classList.toggle('row-nota-cr', temCr);
  cell.innerHTML =
    (list.length ? `<div class="notes-list">${list.map(n => `
      <div class="note-item${n.cr ? ' note-cr' : ''}" data-nid="${escapeHtml(n.i)}">
        <div class="note-text">${formatNoteHTML(n.t)}</div>
        <div class="note-foot">
          <span class="note-meta" title="${escapeHtml(noteMetaText(n))}">${noteMetaHTML(n)}</span>
          ${canManageNote(n) ? `<button type="button" class="note-btn" data-act="edit" title="Editar nota" aria-label="Editar nota">✎</button>
          <button type="button" class="note-btn note-del" data-act="del" title="Excluir nota" aria-label="Excluir nota">✕</button>` : `<span class="note-lock" title="Só ${escapeHtml(n.by)} pode editar ou excluir esta nota" aria-label="Nota de outra pessoa">🔒</span>`}
        </div>
      </div>`).join('')}</div>` : '') +
    `<button type="button" class="btn-add-obs${list.length ? ' btn-add-more' : ''}" onclick="startAddObs(this)" title="Adicionar nota">${list.length ? '+ Nota' : '+'}</button>` +
    /* v101: "Inserir evento" ao lado de adicionar nota · v150: HFC/Qualidade pelo tipo do modal aberto */
    (typeof mapaBotaoHTML === 'function' && row.dataset.ticket
      ? mapaBotaoHTML(_snTkEvento(row), { ticket: row.dataset.ticket, hfc: _snTkEvento(row) === 'hfc', extra: _snTkEvento(row) === 'qual' ? 'QUALIDADE' : '' }) : '');
}

function _snLogado() { return typeof sirUsuario === 'function' && !!sirUsuario() && !!_snUser(); }
function _snInputHTML(value, withName) {
  const txt = String(value || '');
  return `<div class="obs-input-wrap${withName ? ' with-name' : ''}">
    <textarea class="obs-input obs-textarea" rows="3" maxlength="300" placeholder="Digite ou cole a nota (Enter quebra linha)..." autocomplete="off">${escapeHtml(txt)}</textarea>
    <div class="obs-input-bar">
      <span class="obs-hint">Enter: nova linha · Ctrl+Enter: salvar</span>
      <span class="obs-count" aria-live="polite">${txt.length}/300</span>
      <button type="button" class="btn-obs-cancel" title="Cancelar">Cancelar</button>
      <button type="button" class="btn-obs-confirm" title="Salvar nota (Ctrl+Enter)">✓ Salvar</button>
    </div>
    ${withName && _snLogado() ? `<div class="note-who note-who-conta">Nota como <b>${escapeHtml(_snUser())}</b>
      <button type="button" class="note-who-alt" onclick="event.stopPropagation(); if (typeof abrirMeusDados === 'function') abrirMeusDados()" title="Escolher como quer ser chamado">alterar</button>
    </div>` : withName ? `<label class="note-who" title="Responsável pela nota">
      <span>Responsável</span>
      <input type="text" class="note-who-input" maxlength="30" placeholder="Nome" autocomplete="name" value="${escapeHtml(_snUser())}">
    </label>` : ''}
  </div>`;
}
/* onSave(texto, responsável) */
function _snOpenInput(container, value, onSave, onCancel, withName) {
  container.insertAdjacentHTML('beforeend', _snInputHTML(value, withName));
  const wrap = container.querySelector('.obs-input-wrap:last-child');
  const inp = wrap.querySelector('.obs-input');
  const who = wrap.querySelector('.note-who-input');
  const cnt = wrap.querySelector('.obs-count');
  const fit = () => {
    inp.style.height = 'auto';
    inp.style.height = Math.min(220, Math.max(68, inp.scrollHeight)) + 'px';
    if (cnt) cnt.textContent = `${inp.value.length}/300`;
  };
  const save = () => {
    const v = inp.value.replace(/\r\n?/g, '\n').replace(/[ \t]+\n/g, '\n').trim();
    if (!v) return onCancel();
    const name = who ? who.value.trim().slice(0, 30) : '';
    if (who && name) { try { localStorage.setItem(LS_USER_NAME, name); } catch (e) { window._sirIgnora?.(e, 'shared-notes:161'); } }   /* vira o padrão da próxima */
    onSave(v, name);
  };
  inp.addEventListener('input', fit);
  wrap.querySelector('.btn-obs-confirm').addEventListener('click', e => { e.stopPropagation(); save(); });
  wrap.querySelector('.btn-obs-cancel').addEventListener('click', e => { e.stopPropagation(); onCancel(); });
  inp.addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); save(); }
    else if (e.key === 'Escape') onCancel();
  });
  if (who) who.addEventListener('keydown', e => {
    if (e.key === 'Enter') { e.preventDefault(); save(); }
    else if (e.key === 'Escape') onCancel();
  });
  inp.focus();
  fit();
  if (value) inp.setSelectionRange(inp.value.length, inp.value.length);
}

/* ── Operações ── */
async function notesOp(identity, op, args = {}) {
  /* 1) aplica na hora, neste aparelho */
  if (op === 'edit' || op === 'del') {
    const alvo = getTicketNotes(identity).find(x => x.i === args.nid);
    if (alvo && !canManageNote(alvo)) {
      if (typeof showActionToast === 'function') showActionToast(`Só ${alvo.by} pode ${op === 'del' ? 'excluir' : 'editar'} esta nota`, 'error');
      return;
    }
  }
  const list = getTicketNotes(identity).filter(n => n.i !== 'legacy' || op !== 'del' || args.nid !== 'legacy');
  const alvoNota = (op === 'edit' || op === 'del') ? getTicketNotes(identity).find(x => x.i === args.nid) : null;
  const user = (op === 'add' && args.by) ? args.by : alvoNota ? _snAutorDaNota(alvoNota) : _snUser();
  let nid = args.nid;
  if (op === 'add') { nid = _snNewId(); list.push({ i: nid, t: args.text, by: user, at: Date.now(), ...(typeof sirNivel === 'function' && sirNivel() === 'coprede' ? { cr: 1 } : {}) }); }
  if (op === 'edit') { const n = list.find(x => x.i === nid); if (n) { n.t = args.text; n.et = Date.now(); } }
  if (op === 'del') { const k = list.findIndex(x => x.i === nid); if (k > -1) list.splice(k, 1); }
  _snSetLocal(identity, { notes: list });
  _snRefreshOpenModal();

  /* 2) envia para a equipe */
  if (!sharedNotesReady()) return;
  const key = _snKey();
  if (!key) { _snAskKey(); return; }
  try {
    const legacy = nid === 'legacy';
    const r = legacy
      ? await _snPost('/note', { key, id: identity, op: op === 'del' ? 'meta' : 'add', text: args.text, by: user })
      : await _snPost('/note', { key, id: identity, op, nid, text: args.text, by: user, ...(args.lote ? { lote: args.lote } : {}), ...(args.semAviso ? { semAviso: true } : {}) });   /* v251: nota em lote avisa o gestor uma vez só */
    if (r.status === 403) { try { localStorage.removeItem('sir_push_key'); } catch (e) { window._sirIgnora?.(e, 'shared-notes:200'); } _snKeyAsked = false; _snAskKey(); return; }
    if (r.status === 409 && r.body && r.body.error === 'autor') {     /* servidor recusou: nota de outra pessoa */
      if (typeof showActionToast === 'function') showActionToast('Esta nota é de outra pessoa: só o autor pode mudar', 'error');
      if (r.body.note) { _snApplyServer(identity, r.body.note); _snSaveLocal(); _snRefreshOpenModal(); }
      return;
    }
    if (r.status === 200) {
      if (r.body.note) _snApplyServer(identity, r.body.note);
      else { _snServerIds.delete(identity); _snSetLocal(identity, { notes: [], obsStatus: 'none', eventColor: 'none' }); }
      _snSaveLocal();
      _snRefreshOpenModal();
    }
  } catch (e) {
    if (typeof showActionToast === 'function') showActionToast('Sem conexão: a nota ficou só neste aparelho por enquanto', 'error');
  }
}

async function _snPushMeta(identity) {
  if (!sharedNotesReady() || !identity) return;
  const key = _snKey();
  if (!key) { _snAskKey(); return; }
  const st = appState.ticketStates[identity] || {};
  const tag = typeof getTicketTag === 'function' && getTicketTag(st.eventColor) ? st.eventColor : 'none';
  try {
    const r = await _snPost('/note', { key, id: identity, op: 'meta', st: st.obsStatus || 'none', tag, by: _snUser() });
    if (r.status === 200) {
      if (r.body.note) _snApplyServer(identity, r.body.note); else _snServerIds.delete(identity);
      _snSaveLocal();
      _snRefreshOpenModal();
    }
  } catch (e) { window._sirIgnora?.(e, 'shared-notes:230'); }
}

/* ── Baixa tudo da equipe ── */
async function pullSharedNotes(force) {
  if (!sharedNotesReady() || _snPulling) return;
  if (!force && Date.now() - _snLastPull < 3000) return;
  const key = _snKey();
  if (!key) { _snAskKey(); return; }
  _snPulling = true;
  try {
    const r = await _snPost('/notes', { key });
    if (r.status === 403) { try { localStorage.removeItem('sir_push_key'); } catch (e) { window._sirIgnora?.(e, 'shared-notes:242'); } _snKeyAsked = false; _snAskKey(); return; }
    if (r.status !== 200 || !r.body.notes) return;
    const notes = r.body.notes;

    /* 1ª vez nesta versão: envia o que existia só neste aparelho */
    let migrated = false; try { migrated = localStorage.getItem(LS_NOTES_MIGR) === '1'; } catch (e) { window._sirIgnora?.(e, 'shared-notes:247'); }
    if (!migrated) {
      for (const [id, st] of Object.entries(appState.ticketStates)) {
        if (notes[id] || _snServerIds.has(id)) continue;
        for (const n of getTicketNotes(id)) {
          const res = await _snPost('/note', { key, id, op: 'add', text: n.t, by: n.by || _snUser() });
          if (res.body && res.body.note) notes[id] = res.body.note;
        }
        const tag = typeof getTicketTag === 'function' && getTicketTag(st.eventColor) ? st.eventColor : 'none';
        if ((st.obsStatus && st.obsStatus !== 'none') || tag !== 'none') {
          const res = await _snPost('/note', { key, id, op: 'meta', st: st.obsStatus || 'none', tag, by: _snUser() });
          if (res.body && res.body.note) notes[id] = res.body.note;
        }
      }
      try { localStorage.setItem(LS_NOTES_MIGR, '1'); } catch (e) { window._sirIgnora?.(e, 'shared-notes:261'); }
    }

    for (const [id, n] of Object.entries(notes)) _snApplyServer(id, n);
    /* Itens apagados por alguém da equipe */
    for (const id of [..._snServerIds]) {
      if (notes[id]) continue;
      delete appState.ticketStates[id];
      _snServerIds.delete(id);
    }
    _snLastPull = Date.now();
    _snSaveLocal();
    _snRefreshOpenModal();
  } catch (e) {
    console.warn('notas:', e && e.message);
  } finally { _snPulling = false; }
}

/* ── Nome de quem escreve (uma vez por aparelho) ── */
function _snAskName() {
  if (_snUser() || document.querySelector('.nt-name') || typeof _ntShowCard !== 'function') return;
  const html = `
    <div class="nt-head">
      <span class="nt-badge nt-sum">Notas da equipe</span>
      <button class="nt-close" type="button" aria-label="Fechar">×</button>
    </div>
    <div class="nt-desig">Suas notas e classificações aparecem para todos que usam o SIR. Como você quer aparecer nelas?</div>
    <form class="nt-keyform">
      <input type="text" class="nt-keyinput" maxlength="30" placeholder="Seu nome" autocomplete="name" required>
      <button type="submit" class="nt-btn nt-primary">Salvar</button>
    </form>`;
  const card = _ntShowCard(html, c => {
    c.classList.add('nt-key', 'nt-name');
    c.querySelector('form').addEventListener('submit', e => {
      e.preventDefault();
      const v = c.querySelector('input').value.trim().slice(0, 30);
      if (!v) return;
      try { localStorage.setItem(LS_USER_NAME, v); } catch (err) { window._sirIgnora?.(err, 'shared-notes:298'); }
      _ntRemove(c);
    });
  });
  if (typeof _ntPause === 'function') _ntPause(card);
}

/* ── Atualiza a lista aberta ── */
function _snRefreshOpenModal() {
  const ov = document.getElementById('modal-overlay');
  if (!ov || !ov.classList.contains('active')) return;
  document.querySelectorAll('#modal-tbody tr.ticket-row').forEach(row => {
    const st = appState.ticketStates[row.dataset.identity] || {};
    renderNotesCell(row);
    const tagKey = st.eventColor || 'none';
    if ((row.dataset.eventColor || 'none') !== tagKey) row.dataset.eventColor = tagKey;
    const status = st.obsStatus || 'none';
    if ((row.dataset.obsStatus || 'none') !== status) {
      row.dataset.obsStatus = status;
      row.classList.toggle('pinned-bottom', status !== 'none');
      const sc = row.querySelector('td.obs-status-col');
      if (sc) sc.innerHTML = buildObsStatusHTML(status);
    }
  });
  if (typeof renderAllTicketTags === 'function') renderAllTicketTags();
  /* v161: alguém da equipe pode ter normalizado (ou reaberto) um ticket: reordena */
  const ordem = [...document.querySelectorAll('#modal-tbody tr.ticket-row')];
  const fora = ordem.some((r, i) => r.dataset.eventColor === 'pend-encerramento' && ordem[i + 1] && ordem[i + 1].dataset.eventColor !== 'pend-encerramento' && ordem[i + 1].dataset.ev === r.dataset.ev);
  const voltou = [...document.querySelectorAll('#modal-tbody tr.norm-separator-row ~ tr.ticket-row')].some(r => r.dataset.eventColor !== 'pend-encerramento');
  if ((fora || voltou) && !document.querySelector('#modal-tbody .obs-input, #tag-picker-popup, #obs-picker-popup')) applyPinnedSort();
}

/* ── Ligações com o código existente ── */
document.addEventListener('DOMContentLoaded', () => {
  /* Botão "+" (nova nota) */
  startAddObs = function (btn) {
    const row = btn.closest('tr'), cell = btn.closest('td');
    btn.remove();
    _snOpenInput(cell, '',
      (text, by) => { cell.querySelector('.obs-input-wrap')?.remove(); notesOp(row.dataset.identity, 'add', { text, by }); },
      () => { cell.querySelector('.obs-input-wrap')?.remove(); renderNotesCell(row); },
      true);
  };
  /* Editar / excluir (cliques dentro da lista de notas) */
  document.addEventListener('click', e => {
    const b = e.target.closest('#modal-tbody .note-btn');
    if (!b) return;
    e.stopPropagation();
    const row = b.closest('tr'), item = b.closest('.note-item');
    const nid = item.dataset.nid, identity = row.dataset.identity;
    const alvo = getTicketNotes(identity).find(x => x.i === nid);
    if (alvo && !canManageNote(alvo)) { renderNotesCell(row); return; }
    if (b.dataset.act === 'edit') {
      const n = getTicketNotes(identity).find(x => x.i === nid);
      if (!n) return;
      item.innerHTML = '';
      _snOpenInput(item, n.t,
        text => { item.querySelector('.obs-input-wrap')?.remove(); notesOp(identity, 'edit', { nid, text }); },
        () => { item.querySelector('.obs-input-wrap')?.remove(); renderNotesCell(row); });
    }
    if (b.dataset.act === 'del') {
      if (!b.classList.contains('confirm')) {          /* 1º toque: pede confirmação */
        b.classList.add('confirm'); b.textContent = 'Excluir?';
        setTimeout(() => { if (b.isConnected) { b.classList.remove('confirm'); b.textContent = '✕'; } }, 3000);
        return;
      }
      notesOp(identity, 'del', { nid });
    }
  }, true);   /* captura: a janela da lista bloqueia a propagação dos cliques */

  if (typeof persistTicketState === 'function') {
    const _orig = persistTicketState;
    persistTicketState = function (identity, updates) {
      const r = _orig.apply(this, arguments);
      if (updates && ('obsStatus' in updates || 'eventColor' in updates)) {
        _snPushMeta(identity);
        if (!_snUser() && ((updates.obsStatus && updates.obsStatus !== 'none') || (updates.eventColor && updates.eventColor !== 'none'))) _snAskName();
      }
      return r;
    };
  }
  if (typeof applyTicketStatesToTbody === 'function') {
    const _apply = applyTicketStatesToTbody;
    applyTicketStatesToTbody = function () { const r = _apply.apply(this, arguments); _snRefreshOpenModal(); return r; };
  }
  if (typeof openModal === 'function') {
    const _open = openModal;
    openModal = function () { const r = _open.apply(this, arguments); pullSharedNotes(); return r; };
  }
  document.addEventListener('sir-key-saved', () => pullSharedNotes(true));
});

window.addEventListener('load', () => {
  if (!sharedNotesReady()) return;
  setTimeout(() => pullSharedNotes(true), 800);
  setInterval(() => { if (document.visibilityState === 'visible') pullSharedNotes(); }, SN_POLL_MS);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') pullSharedNotes(); });
});
;/* ── js/settings.js ── */
let userSavedAreas = (JSON.parse(localStorage.getItem('sir_minhas_areas')) || []).filter(cf => cf !== 'ESRC');   /* v123: ESRC saiu do grupo ES */
let userPresets    = (JSON.parse(localStorage.getItem('sir_presets')) || []).map(p => (p && Array.isArray(p.areas) ? { ...p, areas: p.areas.filter(cf => cf !== 'ESRC') } : p));

function getUserSavedAreas() { return userSavedAreas; }
function getUserPresets()    { return userPresets; }

function openSettings() {
  renderPresetsRow();
  renderAreasList();
  document.getElementById('settings-modal').classList.add('active');
}

function closeSettings() {
  document.getElementById('settings-modal').classList.remove('active');
}

function renderPresetsRow() {
  const row = document.getElementById('presets-row');
  if (!userPresets.length) {
    row.innerHTML = '<span class="presets-empty">Nenhuma predefinição salva.</span>';
    return;
  }
  row.innerHTML = userPresets.map((p, idx) => `
    <div class="preset-chip" onclick="applyPreset(${idx})">
      <span class="preset-chip-name">${escapeHtml(p.name)}</span>
      <button class="preset-del" onclick="deletePreset(event,${idx})" title="Excluir">×</button>
    </div>`).join('');
}

function renderAreasList() {
  const container = document.getElementById('settings-cf-list');
  if (!container) return;
  let html = '';
  for (const reg in REGIONS) {
    const cfs = Object.keys(REGIONS[reg]);
    const allSel = cfs.every(cf => userSavedAreas.includes(cf));
    html += `
      <div class="region-block">
        <div class="region-block-hd">
          <span class="region-block-name">${escapeHtml(reg)}</span>
          <button class="btn-region-all" onclick="toggleAllInRegion('${escapeHtml(reg)}', this)">
            ${allSel ? 'Desmarcar todos' : 'Selecionar todos'}
          </button>
        </div>
        <div class="region-cfs-grid">`;
    for (const cf in REGIONS[reg]) {
      const checked = userSavedAreas.includes(cf) ? 'checked' : '';
      const name = (typeof CF_NAMES !== 'undefined' && CF_NAMES[cf]) ? CF_NAMES[cf] : '';
      html += `
          <label class="cf-checkbox-label cf-checkbox-rich">
            <input type="checkbox" class="cf-checkbox" value="${cf}" ${checked}>
            <div class="cf-check-info">
              <span class="cf-check-code">${cf}</span>
              ${name ? `<span class="cf-check-name">${escapeHtml(name)}</span>` : ''}
            </div>
          </label>`;
    }
    html += `</div></div>`;
  }
  container.innerHTML = html;
}

function toggleAllInRegion(reg, btn) {
  const cfs = Object.keys(REGIONS[reg] || {});
  const checkboxes = cfs.map(cf => document.querySelector(`.cf-checkbox[value="${cf}"]`)).filter(Boolean);
  const allChecked = checkboxes.every(cb => cb.checked);
  checkboxes.forEach(cb => { cb.checked = !allChecked; });
  if (btn) btn.textContent = allChecked ? 'Selecionar todos' : 'Desmarcar todos';
}

function applyPreset(idx) {
  const preset = userPresets[idx];
  if (!preset) return;
  document.querySelectorAll('.cf-checkbox').forEach(cb => { cb.checked = preset.areas.includes(cb.value); });
}

function deletePreset(e, idx) {
  e.stopPropagation();
  userPresets.splice(idx, 1);
  localStorage.setItem('sir_presets', JSON.stringify(userPresets));
  renderPresetsRow();
}

function startSavePreset() {
  const wrap = document.getElementById('preset-name-form-wrap');
  if (wrap.querySelector('.preset-name-form')) return;
  wrap.innerHTML = `
    <div class="preset-name-form">
      <input type="text" id="preset-name-input" class="preset-name-input"
             maxlength="30" placeholder="Nome da predefinição..." autocomplete="off">
      <button class="btn-settings-act" onclick="confirmSavePreset()">Salvar</button>
      <button class="btn-settings-act" onclick="cancelSavePreset()">×</button>
    </div>`;
  const inp = document.getElementById('preset-name-input');
  inp.focus();
  inp.addEventListener('keydown', e => {
    if (e.key === 'Enter')  confirmSavePreset();
    if (e.key === 'Escape') cancelSavePreset();
  });
}

function confirmSavePreset() {
  const inp  = document.getElementById('preset-name-input');
  const name = inp ? inp.value.trim() : '';
  if (!name) { cancelSavePreset(); return; }
  const areas = Array.from(document.querySelectorAll('.cf-checkbox:checked')).map(cb => cb.value);
  if (!areas.length) { cancelSavePreset(); return; }
  userPresets.push({ name, areas });
  localStorage.setItem('sir_presets', JSON.stringify(userPresets));
  cancelSavePreset();
  renderPresetsRow();
}

function cancelSavePreset() {
  document.getElementById('preset-name-form-wrap').innerHTML = '';
}

function deselectAll() {
  document.querySelectorAll('.cf-checkbox').forEach(cb => { cb.checked = false; });
}

function saveSettings(onSaved) {
  userSavedAreas = Array.from(document.querySelectorAll('.cf-checkbox:checked')).map(cb => cb.value);
  localStorage.setItem('sir_minhas_areas', JSON.stringify(userSavedAreas));
  closeSettings();
  renderSelectedCfTags();
  if (onSaved) onSaved();
}

function renderSelectedCfTags() {
  const container = document.getElementById('selected-cfs');
  if (!container) return;
  if (!userSavedAreas.length) { container.innerHTML = ''; return; }
  container.innerHTML = userSavedAreas
    .map(cf => `<span class="selected-cf-tag" title="Área monitorada">${escapeHtml(cf)}</span>`)
    .join('');
}
;/* ── js/torpedos.js ── */
﻿const TORPEDO_KEY    = 'cop_rede_premium_data';
const TORPEDO_CAMPOS = ['rec','ral','cluster','cidade','ref','desig','hab','hrec','haci','motivo','status','prev','causa','e4','e6','hf'];

let torpedos         = [];
let idTorpedoAtivo   = null;
let contadorTorpedos = 1;
let torpedoTimer     = null;

function salvarCacheTorpedo() {
  localStorage.setItem(TORPEDO_KEY, JSON.stringify({ torpedos, contadorTorpedos, idTorpedoAtivo, salvoEm: Date.now() }));
}

function carregarCacheTorpedo() {
  let s = null;
  try {
    s = JSON.parse(localStorage.getItem(TORPEDO_KEY));
    if (s) { torpedos = Array.isArray(s.torpedos) ? s.torpedos : []; contadorTorpedos = s.contadorTorpedos || 1; idTorpedoAtivo = s.idTorpedoAtivo || null; }
  } catch (e) { window._sirIgnora?.(e, 'torpedos:18'); }
  /* v82: formato antigo (só "tempo") → prazo por horário (venceEm). "tempo"/"atrasado" continuam gravados
     para a versão principal antiga ler. */
  /* Sem "salvoEm" = quem gravou por último foi a versão principal antiga (que só atualiza "tempo"):
     recalcula o horário de todos a partir do tempo. */
  const agora = Date.now(), daPrincipal = !(s && s.salvoEm);
  torpedos.forEach(t => { if (daPrincipal || !t.venceEm) t.venceEm = agora + (t.atrasado ? -1 : 1) * (Number(t.tempo) || 0) * 1000; });
}
/* Recalcula tempo/atrasado a partir do horário do prazo; devolve true se o estado (alerta) mudou */
function _torpedoSync(t, agora) {
  if (!t.venceEm) t.venceEm = agora + (t.atrasado ? -1 : 1) * (Number(t.tempo) || 0) * 1000;
  const d = Math.round((t.venceEm - agora) / 1000), era = t.atrasado;
  if (d > 0) { t.atrasado = false; t.tempo = d; } else { t.atrasado = true; t.tempo = -d; }
  return era !== t.atrasado;
}

function openTorpedos() {
  renderizarListaTorpedos();
  if (idTorpedoAtivo) carregarDadosTorpedo();
  document.getElementById('torpedo-modal').classList.add('active');
}

function closeTorpedos() {
  salvarDadosTorpedo();
  document.getElementById('torpedo-modal').classList.remove('active');
}

function renderizarListaTorpedos() {
  const list = document.getElementById('torpedo-list');
  if (!list) return;
  if (!torpedos.length) {
    list.innerHTML = `<div class="torpedo-list-empty">Nenhum evento ativo.</div>`;
    mostrarFormTorpedo(false); return;
  }
  list.innerHTML = torpedos.map(t => {
    const m = Math.floor(Math.abs(t.tempo) / 60).toString().padStart(2,'0');
    const s = (Math.abs(t.tempo) % 60).toString().padStart(2,'0');
    const txt = t.atrasado ? `⚠ ALERTA +${m}:${s}` : `${m}:${s}`;
    return `<div id="titem-${t.id}" class="torpedo-list-item${t.id === idTorpedoAtivo ? ' tactive' : ''}${t.atrasado ? ' talerta' : ''}" onclick="selecionarTorpedo('${t.id}')">
      <div class="torpedo-item-header">
        <span class="torpedo-item-nome" title="${escapeHtml(t.nome)}">${escapeHtml(t.nome)}</span>
        <button class="torpedo-rename-btn" onclick="renomearTorpedo(event,'${t.id}')" title="Renomear">✏️</button>
      </div>
      <div class="torpedo-item-timer${t.atrasado ? ' talerta' : ''}">${txt}</div>
    </div>`;
  }).join('');
  mostrarFormTorpedo(!!idTorpedoAtivo);
  atualizarBotoesTorpedo();
}

function mostrarFormTorpedo(show) {
  const form  = document.getElementById('torpedo-form-wrap');
  const empty = document.getElementById('torpedo-form-empty');
  if (form)  form.style.display  = show ? 'flex' : 'none';
  if (empty) empty.style.display = show ? 'none'  : 'flex';
}

function criarNovoTorpedo() {
  const nome   = `EVENTO ${String(contadorTorpedos).padStart(3,'0')}`;
  const novoId = Date.now().toString();
  const novo   = { id: novoId, nome, tempo: 3600, atrasado: false, venceEm: Date.now() + 3600000, dados: {} };
  TORPEDO_CAMPOS.forEach(c => novo.dados[c] = '');
  torpedos.push(novo); contadorTorpedos++;
  salvarDadosTorpedo(); idTorpedoAtivo = novoId;
  renderizarListaTorpedos(); carregarDadosTorpedo(); salvarCacheTorpedo();
  setTimeout(() => { const el = document.getElementById('tf_rec'); if (el) el.focus(); }, 60);
}

function selecionarTorpedo(id) {
  if (id === idTorpedoAtivo) return;
  salvarDadosTorpedo(); idTorpedoAtivo = id;
  renderizarListaTorpedos(); carregarDadosTorpedo(); salvarCacheTorpedo();
}

function salvarDadosTorpedo() {
  const t = torpedos.find(t => t.id === idTorpedoAtivo);
  if (!t) return;
  TORPEDO_CAMPOS.forEach(c => { const el = document.getElementById(`tf_${c}`); if (el) t.dados[c] = el.textContent; });
  salvarCacheTorpedo();
}

function carregarDadosTorpedo() {
  const t = torpedos.find(t => t.id === idTorpedoAtivo);
  if (!t) return;
  TORPEDO_CAMPOS.forEach(c => { const el = document.getElementById(`tf_${c}`); if (el) el.textContent = t.dados[c] || ''; });
}

function atualizarBotoesTorpedo() {
  const btn = document.getElementById('btn-torpedo-encerrar');
  if (btn) { btn.disabled = false; btn.classList.add('ready'); }
}

function renomearTorpedo(e, id) {
  e.stopPropagation();
  const item = document.getElementById(`titem-${id}`);
  if (!item) return;
  const nomeSpan = item.querySelector('.torpedo-item-nome');
  const t = torpedos.find(t => t.id === id);
  if (!t || !nomeSpan) return;
  const inp = document.createElement('input');
  inp.type = 'text'; inp.value = t.nome; inp.className = 'torpedo-rename-input';
  inp.onclick = ev => ev.stopPropagation();
  const confirmar = () => { const novo = inp.value.trim().toUpperCase(); if (novo) t.nome = novo; salvarCacheTorpedo(); renderizarListaTorpedos(); };
  inp.addEventListener('keydown', ev => {
    if (ev.key === 'Enter')  { ev.preventDefault(); confirmar(); }
    if (ev.key === 'Escape') renderizarListaTorpedos();
  });
  inp.addEventListener('blur', confirmar);
  nomeSpan.replaceWith(inp); inp.select();
}

function montarTextoTorpedo() {
  const notepad = document.getElementById('torpedo-notepad');
  if (!notepad) return '';
  let text = '';
  notepad.querySelectorAll('.tline').forEach((line, idx, arr) => {
    let lineText = '';
    line.childNodes.forEach(node => {
      if (node.nodeType === Node.TEXT_NODE) lineText += node.textContent;
      else if (node.nodeType === Node.ELEMENT_NODE) lineText += node.innerText || node.textContent || '';
    });
    text += lineText + (idx < arr.length - 1 ? '\n' : '');
  });
  return text;
}

async function copiarTorpedo() {
  salvarDadosTorpedo();
  const texto = montarTextoTorpedo();
  if (!texto) return;
  await navigator.clipboard.writeText(texto);
  const t = torpedos.find(t => t.id === idTorpedoAtivo);
  if (t) { t.tempo = 3600; t.atrasado = false; t.venceEm = Date.now() + 3600000; }
  salvarCacheTorpedo(); renderizarTimersSidebar();
  const btn = document.getElementById('btn-torpedo-copiar');
  if (btn) { btn.textContent = 'COPIADO!'; btn.style.background = '#10b981'; btn.style.color = '#000'; setTimeout(() => { btn.textContent = 'COPIAR'; btn.style.background = ''; btn.style.color = ''; }, 1500); }
}

function encerrarTorpedo() {
  const btn = document.getElementById('btn-torpedo-encerrar');
  if (btn && btn.disabled) return;
  torpedos = torpedos.filter(t => t.id !== idTorpedoAtivo);
  idTorpedoAtivo = torpedos.length ? torpedos[torpedos.length - 1].id : null;
  renderizarListaTorpedos();
  if (idTorpedoAtivo) carregarDadosTorpedo();
  salvarCacheTorpedo();
}

function toggleSlaCalc() {
  const panel = document.getElementById('sla-calc-panel');
  const btn   = document.getElementById('btn-torpedo-calc');
  const open  = panel.style.display === 'none' || panel.style.display === '';
  panel.style.display = open ? 'flex' : 'none';
  if (btn) btn.classList.toggle('active', open);
}

function calcSlaPanel() {
  function compute(totalId, foraId, resultId) {
    const total = parseInt(document.getElementById(totalId).value) || 0;
    const fora  = parseInt(document.getElementById(foraId).value)  || 0;
    const el    = document.getElementById(resultId);
    if (total <= 0) { el.textContent = '—'; el.className = 'sla-calc-result'; return; }
    const pct = Math.round(((total - Math.min(fora, total)) / total) * 100);
    el.textContent = pct + '%';
    el.className   = 'sla-calc-result' + (pct >= 90 ? ' good' : pct >= 70 ? ' warn' : ' bad');
  }
  compute('sc_ral_total', 'sc_ral_fora', 'sc_ral_result');
  compute('sc_rec_total', 'sc_rec_fora', 'sc_rec_result');
}

function aplicarSlaAoTorpedo() {
  const getVal = id => { const t = document.getElementById(id).textContent; return (t && t !== '—') ? t.replace('%','') : ''; };
  const e6 = getVal('sc_ral_result'); const e4 = getVal('sc_rec_result');
  if (e6) document.getElementById('tf_e6').textContent = e6;
  if (e4) document.getElementById('tf_e4').textContent = e4;
  salvarDadosTorpedo();
  document.getElementById('sla-calc-panel').style.display = 'none';
  document.getElementById('btn-torpedo-calc')?.classList.remove('active');
}

function renderizarTimersSidebar() {
  torpedos.forEach(t => {
    const item = document.getElementById(`titem-${t.id}`);
    if (!item) return;
    const el = item.querySelector('.torpedo-item-timer');
    if (!el) return;
    const m = Math.floor(Math.abs(t.tempo) / 60).toString().padStart(2,'0');
    const s = (Math.abs(t.tempo) % 60).toString().padStart(2,'0');
    el.textContent = t.atrasado ? `⚠ ALERTA +${m}:${s}` : `${m}:${s}`;
    el.classList.toggle('talerta', t.atrasado);
    item.classList.toggle('talerta', t.atrasado);
  });
  const ta    = torpedos.find(t => t.id === idTorpedoAtivo);
  const badge = document.getElementById('torpedo-timer-badge');
  if (badge && ta) {
    const m = Math.floor(Math.abs(ta.tempo) / 60).toString().padStart(2,'0');
    const s = (Math.abs(ta.tempo) % 60).toString().padStart(2,'0');
    badge.textContent = ta.atrasado ? `⚠ ALERTA DE PRAZO +${m}:${s}` : `ATUALIZAÇÃO EM ${m}:${s}`;
    badge.classList.toggle('talerta', ta.atrasado);
  }
}

function iniciarTimerTorpedo() {
  if (torpedoTimer) return;
  torpedoTimer = setInterval(() => {
    if (!torpedos.length) return;
    const agora = Date.now();
    let mudou = false;
    torpedos.forEach(t => { if (_torpedoSync(t, agora)) mudou = true; });
    /* v82: grava quando o estado muda ou a cada 30 s (antes gravava a cada segundo) */
    if (mudou || agora - (iniciarTimerTorpedo._salvo || 0) > 30000) { salvarCacheTorpedo(); iniciarTimerTorpedo._salvo = agora; }
    const modalAberto = document.getElementById('torpedo-modal')?.classList.contains('active');
    if (modalAberto) renderizarTimersSidebar();
  }, 1000);
}
;/* ── js/mascaras.js ── */
﻿const MASCARAS_KEY   = 'minhas_variacoes_bw';
const NOME_KEY       = 'usuario_nome_bw';
const mascarasPadrao = ['EQUIPE ACIONADA, EM DESLOCAMENTO.'];

let variacoesMascara    = JSON.parse(localStorage.getItem(MASCARAS_KEY)) || mascarasPadrao;
let mascaraPreviewTimer = null;

function openMascaras() {
  const nome = localStorage.getItem(NOME_KEY) || '';
  document.getElementById('m_userName').value = nome;
  atualizarPreviewMascara(); atualizarChipsMascara();
  document.getElementById('mascaras-modal').classList.add('active');
  if (mascaraPreviewTimer) clearInterval(mascaraPreviewTimer);   /* v82: sem timer órfão */
  mascaraPreviewTimer = setInterval(atualizarPreviewMascara, 1000);
  document.getElementById('m_userName').focus();
}

function closeMascaras() {
  document.getElementById('mascaras-modal').classList.remove('active');
  if (mascaraPreviewTimer) { clearInterval(mascaraPreviewTimer); mascaraPreviewTimer = null; }
}

function obterHorarioArredondado() {
  const agora = new Date();
  let min = agora.getMinutes(), h = agora.getHours();
  const resto = min % 5;
  if (resto !== 0) min += (5 - resto);
  if (min >= 60) { min = 0; h += 1; }
  if (h >= 24) h = 0;
  return `@@ ${String(agora.getDate()).padStart(2,'0')}/${String(agora.getMonth()+1).padStart(2,'0')} ${String(h).padStart(2,'0')}:${String(min).padStart(2,'0')}`;
}

function gerarMascaraBase() {
  const nome = (document.getElementById('m_userName').value || 'NOME').toUpperCase();
  return `${obterHorarioArredondado()} ${nome}:`;
}

function atualizarPreviewMascara() {
  const el = document.getElementById('m_preview');
  if (el) el.textContent = gerarMascaraBase();
}

function salvarNomeMascara() {
  localStorage.setItem(NOME_KEY, document.getElementById('m_userName').value.toUpperCase());
}

function copiarMascaraTexto(texto) {
  navigator.clipboard.writeText(texto).then(() => {
    const el = document.getElementById('m_lastCopied');
    if (el) el.textContent = texto.length > 60 ? texto.substring(0,60)+'…' : texto;
  });
}

function copiarMascaraVazia() {
  copiarMascaraTexto(gerarMascaraBase() + ' ');
  const btn = event?.target?.closest('button');
  if (btn) { const orig = btn.textContent; btn.textContent = '✓'; setTimeout(() => btn.textContent = orig, 1200); }
}

function copiarMascaraCustom() {
  const custom = document.getElementById('m_customText').value.trim();
  copiarMascaraTexto(`${gerarMascaraBase()} ${custom}`);
  const btn = document.querySelector('#mascaras-modal .btn-mascaras.primary');
  if (btn) { const orig = btn.textContent; btn.textContent = '✓ Copiado!'; btn.style.background = '#10b981'; btn.style.color = '#000'; btn.style.borderColor = '#10b981'; setTimeout(() => { btn.textContent = orig; btn.style.background = ''; btn.style.color = ''; btn.style.borderColor = ''; }, 1300); }
}

function copiarDoChipMascara(valor, chip) {
  copiarMascaraTexto(`${gerarMascaraBase()} ${valor}`);
  chip.classList.add('mcopiado');
  const txt = chip.querySelector('.mchip-text');
  const orig = txt.textContent; txt.textContent = '✓ Copiado';
  setTimeout(() => { chip.classList.remove('mcopiado'); txt.textContent = orig; }, 1000);
}

function limparMascaraCustom() {
  document.getElementById('m_customText').value = '';
  document.getElementById('m_customText').focus();
}

function atualizarChipsMascara() {
  const container = document.getElementById('m_chips');
  if (!container) return;
  if (!variacoesMascara.length) {
    container.innerHTML = `<span style="font-size:12px;color:#3d4754;font-style:italic;">Nenhuma variação. Adicione uma abaixo.</span>`;
    return;
  }
  container.innerHTML = '';
  variacoesMascara.forEach((v, idx) => {
    const display = v.length > 35 ? v.substring(0,35)+'…' : v;
    const chip = document.createElement('div');
    chip.className = 'mchip'; chip.title = v;
    chip.innerHTML = `<span class="mchip-text">${escapeHtml(display)}</span><button class="mchip-del" title="Excluir">×</button>`;
    chip.querySelector('.mchip-text').onclick = () => copiarDoChipMascara(v, chip);
    chip.querySelector('.mchip-del').onclick  = e => { e.stopPropagation(); deletarMascaraVariacao(idx); };
    container.appendChild(chip);
  });
}

function adicionarMascaraVariacao() {
  const inp  = document.getElementById('m_newVariation');
  const nova = inp.value.trim().toUpperCase();
  if (!nova) return;
  variacoesMascara.push(nova);
  localStorage.setItem(MASCARAS_KEY, JSON.stringify(variacoesMascara));
  inp.value = ''; inp.focus();
  atualizarChipsMascara();
}

function deletarMascaraVariacao(idx) {
  variacoesMascara.splice(idx, 1);
  localStorage.setItem(MASCARAS_KEY, JSON.stringify(variacoesMascara));
  atualizarChipsMascara();
}
;/* ── js/scripts.js ── */
﻿const SCRIPTS_KEY = 'minha_central_scripts';
let scriptBank = JSON.parse(localStorage.getItem(SCRIPTS_KEY)) || [];
let scriptEditIdx = -1;
let scriptCatFilter = 'Todos';

function openScripts() {
  renderScriptsGrid();
  document.getElementById('scripts-modal').classList.add('active');
  document.getElementById('scripts-nome').focus();
}

function closeScripts() {
  document.getElementById('scripts-modal').classList.remove('active');
}

function renderScriptsGrid() {
  const grid    = document.getElementById('scripts-grid');
  const catsEl  = document.getElementById('scripts-cats');
  const search  = (document.getElementById('scripts-search')?.value || '').toLowerCase().trim();
  const cats    = ['Todos', ...new Set(scriptBank.map(s => s.categoria).filter(Boolean))];
  if (catsEl) {
    /* v167: a categoria vai pelo índice, não pelo texto — uma categoria com aspas (ex.: D'Ávila)
       não quebra o botão nem vira código dentro do onclick */
    _scriptCats = cats;
    catsEl.innerHTML = cats.map((c, i) =>
      `<button class="scripts-cat-chip${c === scriptCatFilter ? ' active' : ''}" onclick="setScriptCatIdx(${i})">${escapeHtml(c)}</button>`
    ).join('');
  }
  let filtered = scriptBank.map((s, i) => ({ ...s, _idx: i }));
  if (scriptCatFilter !== 'Todos') filtered = filtered.filter(s => s.categoria === scriptCatFilter);
  if (search) filtered = filtered.filter(s => s.nome.toLowerCase().includes(search));
  if (!filtered.length) { grid.innerHTML = `<div class="scripts-empty-state">Nenhum script encontrado.</div>`; return; }
  grid.innerHTML = filtered.map(s => `
    <div class="script-card" id="script-card-${s._idx}">
      <button class="script-copy-btn" onclick="copyScript(${s._idx})">${escapeHtml(s.nome)}${s.categoria ? `<span style="font-size:9px;color:var(--text-dim);display:block;margin-top:2px;">${escapeHtml(s.categoria)}</span>` : ''}</button>
      <button class="script-edit-btn" onclick="editScript(${s._idx})" title="Editar">✏</button>
      <button class="script-del-btn" onclick="deleteScript(${s._idx})" title="Excluir">×</button>
    </div>`).join('');
}

function setScriptCat(cat) { scriptCatFilter = cat; renderScriptsGrid(); }
let _scriptCats = ['Todos'];
function setScriptCatIdx(i) { setScriptCat(_scriptCats[i] ?? 'Todos'); }

function saveScript() {
  const nomeEl  = document.getElementById('scripts-nome');
  const textoEl = document.getElementById('scripts-texto');
  const catEl   = document.getElementById('scripts-categoria');
  const nome    = nomeEl.value.trim();
  const texto   = textoEl.value.trim();
  const cat     = catEl ? catEl.value.trim() : '';
  if (!nome || !texto) return;
  if (scriptEditIdx >= 0) {
    scriptBank[scriptEditIdx] = { nome, texto, categoria: cat };
    scriptEditIdx = -1;
    document.getElementById('scripts-edit-badge').style.display = 'none';
    document.getElementById('btn-scripts-save').textContent = 'Salvar';
    document.getElementById('btn-scripts-cancel').style.display = 'none';
    document.querySelector('.scripts-form-panel')?.classList.remove('scripts-form-editing');
    showActionToast('Script atualizado', 'success');
  } else {
    scriptBank.push({ nome, texto, categoria: cat });
    showActionToast('Script salvo', 'success');
  }
  localStorage.setItem(SCRIPTS_KEY, JSON.stringify(scriptBank));
  nomeEl.value = ''; textoEl.value = '';
  if (catEl) catEl.value = '';
  nomeEl.focus(); renderScriptsGrid();
}

function editScript(idx) {
  const s = scriptBank[idx];
  if (!s) return;
  scriptEditIdx = idx;
  document.getElementById('scripts-nome').value  = s.nome;
  document.getElementById('scripts-texto').value = s.texto;
  const catEl = document.getElementById('scripts-categoria');
  if (catEl) catEl.value = s.categoria || '';
  document.getElementById('scripts-edit-badge').style.display = 'block';
  document.getElementById('btn-scripts-save').textContent = 'Salvar Edição';
  document.getElementById('btn-scripts-cancel').style.display = 'block';
  document.querySelector('.scripts-form-panel')?.classList.add('scripts-form-editing');
  document.getElementById('scripts-nome').focus();
}

function cancelEditScript() {
  scriptEditIdx = -1;
  document.getElementById('scripts-nome').value  = '';
  document.getElementById('scripts-texto').value = '';
  const catEl = document.getElementById('scripts-categoria');
  if (catEl) catEl.value = '';
  document.getElementById('scripts-edit-badge').style.display = 'none';
  document.getElementById('btn-scripts-save').textContent = 'Salvar';
  document.getElementById('btn-scripts-cancel').style.display = 'none';
  document.querySelector('.scripts-form-panel')?.classList.remove('scripts-form-editing');
}

function copyScript(idx) {
  const script = scriptBank[idx];
  if (!script) return;
  navigator.clipboard.writeText(script.texto).then(() => {
    const btn = document.querySelector(`#script-card-${idx} .script-copy-btn`);
    if (!btn) return;
    btn.classList.add('copied'); btn.textContent = 'Copiado';
    setTimeout(() => { btn.classList.remove('copied'); btn.textContent = script.nome; }, 900);
  });
}

function deleteScript(idx) {
  scriptBank.splice(idx, 1);
  localStorage.setItem(SCRIPTS_KEY, JSON.stringify(scriptBank));
  renderScriptsGrid();
}
;/* ── js/historico.js ── */
﻿let historicoBank = [];

async function initHistorico() {
  await dbMigrateHistoricoFromLS();
  historicoBank = await dbGetAllHistorico();
}

function openHistorico() {
  renderHistoricoList();
  document.getElementById('historico-modal').classList.add('active');
  document.getElementById('hist-designacao').focus();
}

function closeHistorico() {
  document.getElementById('historico-modal').classList.remove('active');
}

function renderHistoricoList() {
  const list      = document.getElementById('hist-list');
  const countEl   = document.getElementById('hist-count');
  const exportBtn = document.getElementById('btn-hist-export');
  const search    = (document.getElementById('hist-search')?.value || '').toLowerCase().trim();

  const sorted   = [...historicoBank].sort((a, b) => (b.ts || 0) - (a.ts || 0));
  let filtered   = sorted;
  if (search) filtered = filtered.filter(h => h.designacao.toLowerCase().includes(search) || (h.observacao||'').toLowerCase().includes(search));

  if (countEl)   countEl.textContent = filtered.length;
  if (exportBtn) exportBtn.disabled  = !historicoBank.length;

  if (!filtered.length) {
    list.innerHTML = `<div class="historico-list-empty">${search ? 'Nenhum histórico encontrado para "'+escapeHtml(search)+'".' : 'Nenhum histórico salvo.<br>Adicione um pelo painel ao lado.'}</div>`;
    return;
  }
  list.innerHTML = filtered.map(h => {
    const preview = (h.texto || '').substring(0, 140);
    return `<div class="historico-item" id="hist-item-${h.id}">
      <div class="historico-item-header">
        <div class="historico-item-titles">
          <div class="historico-item-desig">${escapeHtml(h.designacao)}</div>
          ${h.observacao ? `<div class="historico-item-obs">${escapeHtml(h.observacao)}</div>` : ''}
        </div>
        <div class="historico-item-actions">
          <button class="btn-hist-expand" onclick="toggleHistoricoExpand(${h.id})" title="Expandir">▾</button>
          <button class="btn-hist-edit"   onclick="toggleHistoricoEdit(${h.id})"   title="Editar">✏</button>
          <button class="btn-hist-del"    onclick="deletarHistorico(${h.id})"      title="Excluir">×</button>
        </div>
      </div>
      <div class="historico-item-preview">${escapeHtml(preview)}</div>
      <div class="historico-item-full">${escapeHtml(h.texto || '')}</div>
      <div class="historico-item-edit-form" id="hist-edit-form-${h.id}">
        <input type="text" class="historico-input" id="hist-edit-desig-${h.id}" value="${escapeHtml(h.designacao)}" placeholder="Designação">
        <input type="text" class="historico-input" id="hist-edit-obs-${h.id}"   value="${escapeHtml(h.observacao||'')}" placeholder="Observação">
        <textarea class="historico-textarea" id="hist-edit-texto-${h.id}" placeholder="Texto">${escapeHtml(h.texto||'')}</textarea>
        <div class="hist-edit-actions">
          <button class="btn-hist-save-edit"   onclick="salvarEdicaoHistorico(${h.id})">Salvar</button>
          <button class="btn-hist-cancel-edit" onclick="cancelarEdicaoHistorico(${h.id})">Cancelar</button>
        </div>
      </div>
    </div>`;
  }).join('');
}

function toggleHistoricoExpand(id) {
  const item = document.getElementById(`hist-item-${id}`);
  if (!item) return;
  item.classList.toggle('expanded');
  const btn = item.querySelector('.btn-hist-expand');
  if (btn) btn.textContent = item.classList.contains('expanded') ? '▴' : '▾';
}

function toggleHistoricoEdit(id) {
  const form = document.getElementById(`hist-edit-form-${id}`);
  if (!form) return;
  const open = form.classList.toggle('open');
  if (open) { const inp = document.getElementById(`hist-edit-desig-${id}`); if (inp) inp.focus(); }
}

async function salvarEdicaoHistorico(id) {
  const desig = document.getElementById(`hist-edit-desig-${id}`)?.value.trim();
  const obs   = document.getElementById(`hist-edit-obs-${id}`)?.value.trim();
  const texto = document.getElementById(`hist-edit-texto-${id}`)?.value.trim();
  if (!desig || !texto) return;
  const entry = historicoBank.find(h => h.id === id);
  if (!entry) return;
  Object.assign(entry, { designacao: desig, observacao: obs, texto });
  await dbUpdateHistorico(entry);
  showActionToast('Histórico atualizado', 'success');
  renderHistoricoList();
}

function cancelarEdicaoHistorico(id) {
  const form = document.getElementById(`hist-edit-form-${id}`);
  if (form) form.classList.remove('open');
}

async function salvarHistorico() {
  const desigEl = document.getElementById('hist-designacao');
  const obsEl   = document.getElementById('hist-observacao');
  const textoEl = document.getElementById('hist-texto');
  const desig   = desigEl.value.trim();
  const obs     = obsEl.value.trim();
  const texto   = textoEl.value.trim();
  if (!desig || !texto) return;
  const newId = await dbSaveHistorico({ designacao: desig, observacao: obs, texto, ts: Date.now() });
  historicoBank.unshift({ id: newId, designacao: desig, observacao: obs, texto, ts: Date.now() });
  desigEl.value = ''; obsEl.value = ''; textoEl.value = '';
  desigEl.focus();
  renderHistoricoList();
  showActionToast('Histórico salvo', 'success');
}

async function deletarHistorico(id) {
  await dbDeleteHistorico(id);
  historicoBank = historicoBank.filter(h => h.id !== id);
  renderHistoricoList();
}

async function exportarHistoricos() {
  if (!historicoBank.length) return;
  const sanitize = s => (s || 'historico').replace(/[<>:"/\\|?*\x00-\x1f]/g, '_').substring(0, 80).trim() || 'historico';

  if (typeof JSZip !== 'undefined') {
    const zip = new JSZip();
    const usedNames = {};
    historicoBank.forEach(h => {
      let nome = sanitize(h.designacao);
      usedNames[nome] = (usedNames[nome] || 0) + 1;
      if (usedNames[nome] > 1) nome = `${nome}_${usedNames[nome]}`;
      const header = h.observacao ? `DESIGNAÇÃO: ${h.designacao}\nOBSERVAÇÃO: ${h.observacao}\n\n` : `DESIGNAÇÃO: ${h.designacao}\n\n`;
      zip.file(`${nome}.txt`, header + h.texto);
    });
    const blob = await zip.generateAsync({ type: 'blob' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `historicos_cop_${new Date().toLocaleDateString('pt-BR').replace(/\//g,'-')}.zip`;
    document.body.appendChild(a); a.click();
    setTimeout(() => { document.body.removeChild(a); URL.revokeObjectURL(a.href); }, 500);
    return;
  }
  historicoBank.forEach(h => {
    const nome   = sanitize(h.designacao);
    const header = h.observacao ? `DESIGNAÇÃO: ${h.designacao}\nOBSERVAÇÃO: ${h.observacao}\n\n` : `DESIGNAÇÃO: ${h.designacao}\n\n`;
    const blob = new Blob([header + h.texto], { type: 'text/plain;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = `${nome}.txt`;
    document.body.appendChild(a); a.click();
    setTimeout(() => { document.body.removeChild(a); URL.revokeObjectURL(a.href); }, 300);
  });
}
;/* ── js/timer.js ── */
/* ── Cronômetro / Temporizador ── */

let timerMode       = 'cronometro';

/* cronômetro */
let timerSeconds    = 0;
let timerRunning    = false;
let timerInterval   = null;

/* temporizador */
let timerCdInitial  = 600;   // segundos (padrão: 10 min)
let timerCdRemaining = 600;
let timerCdRunning  = false;
let timerCdInterval = null;
let timerCdFired    = false;

/* ── Abrir / fechar / drag ── */
function toggleTimerFloat() {
  document.getElementById('timer-float')?.classList.toggle('visible');
}

function initTimerDrag() {
  const handle = document.getElementById('timer-drag-handle');
  const el     = document.getElementById('timer-float');
  if (!handle || !el) return;
  let ox = 0, oy = 0;
  handle.style.touchAction = 'none';
  handle.addEventListener('pointerdown', e => {
    if (e.target.closest('button')) return;
    e.preventDefault();
    const r = el.getBoundingClientRect();
    ox = e.clientX - r.left; oy = e.clientY - r.top;
    const onMove = ev => {
      el.style.right = 'auto'; el.style.bottom = 'auto';
      el.style.left = Math.max(0, Math.min(ev.clientX - ox, window.innerWidth  - el.offsetWidth))  + 'px';
      el.style.top  = Math.max(0, Math.min(ev.clientY - oy, window.innerHeight - el.offsetHeight)) + 'px';
    };
    const onUp = () => {
      document.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerup', onUp);
      document.removeEventListener('pointercancel', onUp);
    };
    document.addEventListener('pointermove', onMove);
    document.addEventListener('pointerup', onUp);
    document.addEventListener('pointercancel', onUp);
  });
}

/* ── Troca de modo ── */
function switchTimerMode(mode) {
  timerMode = mode;
  document.getElementById('tab-crono')?.classList.toggle('tmtab-active', mode === 'cronometro');
  document.getElementById('tab-timer')?.classList.toggle('tmtab-active', mode === 'temporizador');
  document.getElementById('timer-crono-body').style.display  = mode === 'cronometro'  ? '' : 'none';
  document.getElementById('timer-cd-body').style.display     = mode === 'temporizador' ? '' : 'none';
}

/* ════════════════════════════════
   CRONÔMETRO
════════════════════════════════ */
function timerStartPause() {
  if (timerRunning) {
    clearInterval(timerInterval); timerInterval = null; timerRunning = false;
    const btn = document.getElementById('timer-start-btn');
    if (btn) { btn.textContent = 'Retomar'; btn.className = 'timer-btn t-start'; }
  } else {
    timerRunning = true;
    const btn = document.getElementById('timer-start-btn');
    if (btn) { btn.textContent = 'Pausar'; btn.className = 'timer-btn t-pause'; }
    timerInterval = setInterval(() => { timerSeconds++; _updateCronoDisplay(); }, 1000);
  }
}

function timerReset() {
  clearInterval(timerInterval); timerInterval = null; timerRunning = false; timerSeconds = 0;
  const btn = document.getElementById('timer-start-btn');
  if (btn) { btn.textContent = 'Iniciar'; btn.className = 'timer-btn t-start'; }
  const disp = document.getElementById('timer-display');
  if (disp) { disp.textContent = '00:00'; disp.className = 'timer-display'; }
}

function _updateCronoDisplay() {
  const disp = document.getElementById('timer-display');
  if (!disp) return;
  const h = Math.floor(timerSeconds / 3600);
  const m = Math.floor((timerSeconds % 3600) / 60);
  const s = timerSeconds % 60;
  disp.textContent = h > 0
    ? `${pad(h)}:${pad(m)}:${pad(s)}`
    : `${pad(m)}:${pad(s)}`;
  disp.className = `timer-display${timerRunning ? ' running' : ''}`;
}

/* ════════════════════════════════
   TEMPORIZADOR
════════════════════════════════ */
function adjustCountdown(delta) {
  if (timerCdRunning) return;
  timerCdInitial = Math.max(1, Math.min(5999, timerCdInitial + delta));
  timerCdRemaining = timerCdInitial;
  timerCdFired = false;
  _renderCdSetup();
}

function timerCdStartPause() {
  if (timerCdInitial === 0) return;

  if (timerCdFired) { timerCdReset(); return; }

  if (timerCdRunning) {
    clearInterval(timerCdInterval); timerCdInterval = null; timerCdRunning = false;
    const btn = document.getElementById('timer-cd-start-btn');
    if (btn) { btn.textContent = 'Retomar'; btn.className = 'timer-btn t-start'; }
    _showCdRunning(false);
  } else {
    timerCdRunning = true;
    const btn = document.getElementById('timer-cd-start-btn');
    if (btn) { btn.textContent = 'Pausar'; btn.className = 'timer-btn t-pause'; }
    _showCdRunning(true);
    _updateCdDisplay();
    timerCdInterval = setInterval(() => {
      timerCdRemaining = Math.max(0, timerCdRemaining - 1);
      _updateCdDisplay();
      if (timerCdRemaining <= 0) {
        clearInterval(timerCdInterval); timerCdInterval = null; timerCdRunning = false;
        timerCdFired = true;
        const btn2 = document.getElementById('timer-cd-start-btn');
        if (btn2) { btn2.textContent = 'Reset'; btn2.className = 'timer-btn t-reset'; }
        _fireCdAlert();
      }
    }, 1000);
  }
}

function timerCdReset() {
  clearInterval(timerCdInterval); timerCdInterval = null;
  timerCdRunning = false; timerCdFired = false;
  timerCdRemaining = timerCdInitial;
  const btn = document.getElementById('timer-cd-start-btn');
  if (btn) { btn.textContent = 'Iniciar'; btn.className = 'timer-btn t-start'; }
  const disp = document.getElementById('timer-cd-display');
  if (disp) disp.className = 'timer-display';
  _showCdRunning(false);
  _renderCdSetup();
}

function _showCdRunning(running) {
  const setup = document.getElementById('timer-cd-setup');
  const disp  = document.getElementById('timer-cd-display');
  if (setup) setup.style.display = running ? 'none' : '';
  if (disp)  disp.style.display  = running ? ''     : 'none';
}

function _renderCdSetup() {
  const m = Math.floor(timerCdInitial / 60);
  const s = timerCdInitial % 60;
  const mEl = document.getElementById('cd-min-val');
  const sEl = document.getElementById('cd-sec-val');
  if (mEl) mEl.textContent = pad(m);
  if (sEl) sEl.textContent = pad(s);
}

function _updateCdDisplay() {
  const disp = document.getElementById('timer-cd-display');
  if (!disp) return;
  const rem = timerCdRemaining;
  const h   = Math.floor(rem / 3600);
  const m   = Math.floor((rem % 3600) / 60);
  const s   = rem % 60;
  disp.textContent = h > 0 ? `${pad(h)}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`;
  if (!timerCdFired) disp.className = `timer-display${timerCdRunning ? ' running' : ''}`;
}

function _fireCdAlert() {
  const disp = document.getElementById('timer-cd-display');
  if (disp) { disp.textContent = '00:00'; disp.className = 'timer-display alerting'; }
  showActionToast('Temporizador — tempo esgotado!', 'error');
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    [0, 0.28, 0.56, 0.84].forEach((delay, i) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.connect(g); g.connect(ctx.destination);
      o.frequency.value = i % 2 === 0 ? 880 : 660;
      g.gain.setValueAtTime(0.22, ctx.currentTime + delay);
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + delay + 0.22);
      o.start(ctx.currentTime + delay); o.stop(ctx.currentTime + delay + 0.22);
    });
    setTimeout(() => ctx.close(), 1400);
  } catch (e) { window._sirIgnora?.(e, 'timer:189'); }
}

function pad(n) { return String(n).padStart(2, '0'); }
;/* ── js/desig-cache.js ── */
/* ══════════════════════════════════════════════════════════════
   v123 — Designação e cliente sempre visíveis (offline first)
   - Toda designação/cliente válida que chega (de qualquer fonte) fica
     guardada no aparelho por ticket (7 dias).
   - Ticket que chega sem designação ("N/D" ou vazio) é completado com o
     que está guardado — funciona sem internet.
   - Se ainda faltar e houver internet, busca a fonte pública uma vez
     (no máximo a cada 5 min), completa os tickets e atualiza a tela.
   ══════════════════════════════════════════════════════════════ */

const LS_DESIG_CACHE = 'sir_desig_cache_v1';
const DESIG_TTL_MS   = 7 * 24 * 3600 * 1000;
const DESIG_MAX      = 4000;
let _desigCache = null;
let _desigPubAt = 0;
let _desigPubBusy = false;

const _dcVazio = v => { const s = String(v || '').trim().toUpperCase(); return !s || s === 'N/D' || s === 'ND' || s === '-' || s === '—'; };
const _dcKey   = t => String(t || '').replace(/\s+/g, '').replace(/[^A-Za-z0-9/-]/g, '').toUpperCase();

function _dcLoad() {
  if (_desigCache) return _desigCache;
  try { _desigCache = JSON.parse(localStorage.getItem(LS_DESIG_CACHE) || '{}') || {}; } catch (e) { _desigCache = {}; }
  return _desigCache;
}
function _dcSave() {
  const c = _dcLoad(), lim = Date.now() - DESIG_TTL_MS;
  let ks = Object.keys(c).filter(k => (c[k].t || 0) >= lim);
  if (ks.length > DESIG_MAX) ks = ks.sort((a, b) => c[b].t - c[a].t).slice(0, DESIG_MAX);
  const out = {}; ks.forEach(k => { out[k] = c[k]; });
  _desigCache = out;
  try { localStorage.setItem(LS_DESIG_CACHE, JSON.stringify(out)); } catch (e) { window._sirIgnora?.(e, 'desig-cache:32'); }
}

/* Preenche e mantém as notas/classificação na mesma identidade do ticket
   (a identidade inclui designação e cliente — o apelido aponta a nova para a antiga) */
function _dcAplicar(it, isRal, d, c) {
  const tk = isRal ? 'ral' : 'rec';
  const antiga = typeof makeIdentity === 'function' ? makeIdentity(tk, it) : '';
  let mudou = false;
  if (d && _dcVazio(it.designacao)) { it.designacao = d; mudou = true; }
  if (!isRal && c && _dcVazio(it.extra)) { it.extra = c; mudou = true; }
  if (mudou && antiga && typeof setIdentityAlias === 'function' && typeof makeIdentityRaw === 'function')
    setIdentityAlias(makeIdentityRaw(tk, it), antiga);
  return mudou;
}

/* Percorre todos os tickets de um resultado já lido */
function _dcItens(res, isRal, fn) {
  if (!res) return;
  ['details', 'qualidadeDetails'].forEach(g => {
    const grp = res[g]; if (!grp) return;
    Object.keys(grp).forEach(p => (grp[p] || []).forEach(it => fn(it, isRal)));
  });
  (res.dpDetails || []).forEach(it => fn(it, isRal));
}

/* Aprende o que veio preenchido; devolve os tickets que continuam sem designação */
function _dcAprenderCompletar(ralRes, recRes) {
  const c = _dcLoad(), now = Date.now(), faltam = [];
  let mudou = false;
  const passo = (it, isRal) => {
    const k = _dcKey(it.ticket); if (!k || k === 'ND') return;
    const temD = !_dcVazio(it.designacao), temC = !isRal && !_dcVazio(it.extra);
    if (temD || temC) {
      const e = c[k] || {};
      if (temD && e.d !== it.designacao) { e.d = it.designacao; mudou = true; }
      if (temC && e.c !== it.extra) { e.c = it.extra; mudou = true; }
      if (!e.t || now - e.t > 3600000) { e.t = now; mudou = true; }
      c[k] = e;
    }
    const e = c[k];
    if (e && (!temD || !temC)) _dcAplicar(it, isRal, e.d, e.c);
    if (_dcVazio(it.designacao)) faltam.push({ it, isRal, k });
  };
  _dcItens(ralRes, true, passo);
  _dcItens(recRes, false, passo);
  if (mudou) _dcSave();
  return faltam;
}

/* Chamado no início de onDataReady (data-loader.js) */
function completarDesignacoes(ralRes, recRes) {
  let faltam = [];
  try { faltam = _dcAprenderCompletar(ralRes, recRes); } catch (e) { return; }
  if (!faltam.length || !navigator.onLine || _desigPubBusy) return;
  if (Date.now() - _desigPubAt < 5 * 60000) return;
  if (typeof URLS === 'undefined' || !URLS.fallbackRal || !URLS.fallbackRec || typeof parseRawInline !== 'function') return;
  _desigPubBusy = true; _desigPubAt = Date.now();
  const ts = Date.now();
  const get = u => (typeof _fetchLimite === 'function' ? _fetchLimite(`${u}?_=${ts}`, { cache: 'no-store' }, 20000) : fetch(`${u}?_=${ts}`, { cache: 'no-store' }))
    .then(r => r.ok ? r.text() : '').catch(() => '');
  Promise.all([get(URLS.fallbackRal), get(URLS.fallbackRec)]).then(([rt, ct]) => {
    if (!rt && !ct) return;
    _dcAprenderCompletar(rt ? parseRawInline(rt, true) : null, ct ? parseRawInline(ct, false) : null);
    const c = _dcLoad();
    let fixes = 0;
    faltam.forEach(({ it, isRal, k }) => {
      const e = c[k]; if (!e) return;
      if (_dcAplicar(it, isRal, e.d, e.c)) fixes++;
    });
    if (fixes && typeof _refreshOpenTicketModal === 'function') _refreshOpenTicketModal();
  }).finally(() => { _desigPubBusy = false; });
}
;/* ── js/data-loader.js ── */
let countdownVal   = INTERVAL / 1000;
let countdownTimer = null;
let isFirstLoad    = true;
let isLoading      = false;
let csvWorker      = null;

const IS_FILE = location.protocol === 'file:';
const LS_LAST_FETCH = 'sir_last_fetch_ts';

function resetForReload() { isFirstLoad = true; _sirForcar = true; }

/* ── v249: velocidade ──
   - _sirUltimaSig: assinatura dos últimos dados processados. Se a próxima busca trouxer
     exatamente os mesmos dados, o painel não reprocessa nem redesenha (só atualiza a hora).
   - _sirUltimoBruto: cópia dos últimos dados recebidos. Trocar "Todas/Minhas", o layout ou
     as áreas redesenha na hora com eles, sem esperar a rede.
   - Tela pronta: o HTML do painel fica guardado no aparelho e aparece na abertura seguinte
     antes mesmo dos dados (ver index.html, logo depois de #main-grid). */
let _sirUltimaSig = '', _sirForcar = false, _sirUltimoBruto = null;
const LS_TELA = 'sir_tela_v1' + (/\/backup\//.test(location.pathname) ? '_bk' : '');
function _sirClonar(o) {
  try { return typeof structuredClone === 'function' ? structuredClone(o) : JSON.parse(JSON.stringify(o)); }
  catch (e) { return null; }
}
let _sirTelaT = 0;
function _sirGuardarTela() {
  clearTimeout(_sirTelaT);
  _sirTelaT = setTimeout(() => {
    const salvar = () => {
      try {
        const g = document.getElementById('main-grid');
        if (!g || g.classList.contains('sir-pre')) return;
        const html = g.innerHTML;
        if (!html || html.length > 600000) return;
        localStorage.setItem(LS_TELA, JSON.stringify({ v: typeof SIR_APP_VERSION === 'string' ? SIR_APP_VERSION : '', at: Date.now(), html }));
      } catch (e) { window._sirIgnora?.(e, 'data-loader:tela'); }
    };
    if (typeof requestIdleCallback === 'function') requestIdleCallback(salvar, { timeout: 4000 }); else salvar();
  }, 2500);
}
/* Tira a tela guardada (pré-pintada) antes do primeiro desenho de verdade */
function _sirLimparPrePintura() {
  const g = document.getElementById('main-grid');
  if (!g || !g.classList.contains('sir-pre')) return;
  g.innerHTML = '';
  g.classList.remove('sir-pre');
  document.querySelectorAll('#nf-hero-kpis > .v2-kpis').forEach(n => n.remove());
}
/* Redesenha com os últimos dados recebidos, sem ir à rede. Devolve false se ainda não há dados. */
function reprocessarLocal(userSavedAreas) {
  if (!_sirUltimoBruto) return false;
  const b = _sirClonar(_sirUltimoBruto);
  if (!b) return false;
  if (!userSavedAreas) userSavedAreas = getUserSavedAreas();
  window._sirReproc = true;
  try {
    onDataReady(b.ralRes, b.recRes, b.ralText, b.recText, userSavedAreas);
    setDataSource(b.src, b.srcAt, b.merged);
    _sirForcar = false;
    return true;
  } catch (e) { console.warn('reprocessarLocal', e); return false; }
  finally { window._sirReproc = false; }
}
/* Busca trouxe os mesmos dados: só confirma que está ao vivo */
function _sirDadosIguais(src, srcAt, merged) {
  const now = Date.now();
  appState.isOffline = false;
  setOfflineBanner(false);
  try { localStorage.setItem(LS_LAST_FETCH, now); localStorage.setItem('sir_rc_last_ok', String(now)); } catch (e) { window._sirIgnora?.(e, 'data-loader:igual'); }
  document.getElementById('status-dot').style.background = '#2e7d32';
  document.getElementById('last-update').textContent = `Última atualização: ${new Date(now).toLocaleTimeString('pt-BR')}`;
  setDataSource(src, srcAt, merged);
}

function loadNow(userSavedAreas) {
  _sirForcar = true;
  if (!userSavedAreas) userSavedAreas = getUserSavedAreas();
  if (countdownTimer) clearInterval(countdownTimer);
  document.getElementById('countdown').textContent = 'Atualizando...';
  const btn = document.getElementById('btn-refresh-now');
  if (btn) btn.classList.add('spinning');
  loadAll(userSavedAreas).finally(() => {
    if (btn) btn.classList.remove('spinning');
  });
}

/* ── Inline CSV parser (used on file:// where Workers are blocked) ── */
/* "REC-1/2026 ^ Cliente ^ Designação ^ Abertura ^ Tipo ^ CF | RAL-2/2026 ^ ..." → lista
   (link da coluna Ass.). Pode trazer REC e RAL; sem prefixo = REC. Repetidas entram 1 vez. */
function parseRecsAssoc(v) {
  const out = [], seen = new Set();
  String(v || '').split('|').forEach(part => {
    const f = part.split('^').map(x => x.trim());
    const m = (f[0] || '').match(/(?:\b(RAL|REC)\s*-?\s*)?(\d{4,8})\s*\/\s*(20\d\d)/i);
    if (!m) return;
    const kind = (m[1] || 'REC').toUpperCase() === 'RAL' ? 'ral' : 'rec';
    const ticket = `${kind.toUpperCase()}-${m[2]}/${m[3]}`;
    if (seen.has(ticket)) return;
    seen.add(ticket);
    out.push({ ticket, kind, cliente: f[1] || '', designacao: f[2] || '', abertura: f[3] || '', tipo: f[4] || '', cf: f[5] || '' });
  });
  return out;
}

function parseRawInline(text, isRal) {
  const lines = text.split('\n');
  if (lines.length < 2) return { counts:{}, details:{}, total:0 };
  let headerLine = '', headerIdx = 0;
  for (let i = 0; i < lines.length; i++) {
    const t = lines[i].trim();
    if (t) { headerLine = t; headerIdx = i; break; }
  }
  const clean = s => fixMojibake(s).replace(/^["'\s]+|["'\s]+$/g,'').trim();
  const trySep = sep => {
    const a = headerLine.split(sep).map(clean);
    const i = a.findIndex(h => h.toLowerCase() === CF_COL.toLowerCase());
    return i !== -1 ? { sep, idx: i, hArray: a } : null;
  };
  const vs = trySep(',') || trySep(';');
  if (!vs) return { counts:{}, details:{}, total:0 };

  const { sep, idx: cfIdx, hArray: headers } = vs;
  const getIdx = kw => headers.findIndex(h => normalizeStr(h).includes(kw));

  let numIdx = getIdx('NUM.RECUP');
  if (numIdx === -1) numIdx = getIdx('NUM.RAL');
  if (numIdx === -1) numIdx = headers.findIndex(h => { const n = normalizeStr(h); return n === 'TICKET' || n === 'NUMERO' || n === 'NUM'; });

  let desigIdx      = getIdx('DESIGNA');
  const tipoIdx     = getIdx('TIPO RAL');
  let cliIdx        = getIdx('CLIENTE');
  const aberturaIdx = getIdx('ABERTURA');
  const durIdx      = getIdx('DURA');
  const tecIdx      = headers.findIndex(h => { const n = normalizeStr(h).trim(); return n === 'TECN.' || n === 'TECN' || n === 'TECNICO'; });
  const itemIdx     = headers.findIndex(h => normalizeStr(h).trim() === 'ITEM');
  /* RECs associadas à RAL: "Ass." = quantidade; "RECs Assoc." = lista (só o seu coletor envia) */
  const assIdx      = headers.findIndex(h => { const n = normalizeStr(h).trim(); return n === 'ASS.' || n === 'ASS'; });
  const recsAssIdx  = getIdx('RECS ASSOC');

  /* v123: cabeçalho com acento estragado ou trocado → usa a posição padrão do SIR */
  if (desigIdx === -1) desigIdx = isRal ? (tipoIdx === 1 ? 0 : -1) : (numIdx === 2 ? 4 : -1);
  if (!isRal && cliIdx === -1 && numIdx === 2) cliIdx = 3;

  const allP = Object.keys(patternToCF);
  const normCF = s => String(s || '').toUpperCase().replace(/\s*\/\s*/g, '/').replace(/\s+/g, ' ').trim();
  const normToPattern = {};
  allP.forEach(p => { normToPattern[normCF(p)] = p; });
  const counts = {}, details = {}, qualidadeDetails = {};
  const dpDetails = [];
  allP.forEach(p => { counts[p] = 0; details[p] = []; qualidadeDetails[p] = []; });
  let total = 0;
  const normTk = t => (typeof normTicket === 'function' ? normTicket(t) : String(t || '').replace(/\s+/g, '').replace(/[^A-Za-z0-9/-]/g, '').toUpperCase());
  const seenMain = new Map();
  const seenQual = new Set();
  const seenDp   = new Set();

  for (let i = headerIdx + 1; i < lines.length; i++) {
    const line = lines[i];
    if (!line || line.trim() === '') continue;
    if (isRal && line.toUpperCase().indexOf('QUALIDADE') !== -1) {
      /* Captura RALs de Qualidade em estrutura separada em vez de descartar */
      const qCells = line.split(sep).map(clean);
      if (qCells.length > cfIdx) {
        const qp = normToPattern[normCF(qCells[cfIdx])];
        if (qp) {
          const qTk = numIdx > -1 && qCells[numIdx] ? qCells[numIdx] : 'N/D';
          const qKey = normTk(qTk);
          if (qKey && qKey !== 'N/D' && qKey !== 'ND') {
            if (seenQual.has(qKey)) continue;
            seenQual.add(qKey);
          }
          qualidadeDetails[qp].push({
            ticket:     qTk,
            designacao: desigIdx > -1 && qCells[desigIdx] ? qCells[desigIdx]   : 'N/D',
            cfOrigem:   patternToCF[qp],
            abertura:   aberturaIdx > -1 && qCells[aberturaIdx] ? qCells[aberturaIdx] : '',
          });
        }
      }
      continue;
    }
    const cells = line.split(sep).map(clean);
    if (cells.length <= cfIdx) continue;
    const cf = cells[cfIdx];
    if (!cf) continue;

    const buildItem = cfCod => {
      const ticket   = numIdx > -1 && cells[numIdx]     ? cells[numIdx]   : 'N/D';
      const desig    = desigIdx > -1 && cells[desigIdx] ? cells[desigIdx] : 'N/D';
      const abertura = aberturaIdx > -1 && cells[aberturaIdx] ? cells[aberturaIdx] : '';
      let extra = 'N/D';
      if (isRal && tipoIdx > -1 && cells[tipoIdx])  extra = cells[tipoIdx];
      else if (!isRal && cliIdx > -1 && cells[cliIdx]) extra = cells[cliIdx];
      const it = { ticket, designacao: desig, extra, cfOrigem: cfCod, abertura, cfRaw: cf };
      if (durIdx > -1 && cells[durIdx])   it.duracao = cells[durIdx];
      if (tecIdx > -1 && cells[tecIdx])   it.tecnico = cells[tecIdx];
      if (itemIdx > -1 && cells[itemIdx]) it.item    = cells[itemIdx];
      if (isRal && assIdx > -1) {
        it.ass = parseInt(String(cells[assIdx] || '').replace(/\D/g, ''), 10) || 0;
        if (recsAssIdx > -1) it.recs = parseRecsAssoc(cells[recsAssIdx]);
      }
      return it;
    };

    const ncf = normCF(cf);
    const matchedP = normToPattern[ncf];
    if (matchedP) {
      const it = buildItem(patternToCF[matchedP]);
      const tkKey = normTk(it.ticket);
      if (tkKey && tkKey !== 'N/D' && tkKey !== 'ND') {
        const prev = seenMain.get(tkKey);
        if (prev) {
          if (isRal && (it.ass || 0) > (prev.ass || 0)) prev.ass = it.ass;
          if (isRal && Array.isArray(it.recs) && it.recs.length && (!prev.recs || !prev.recs.length)) prev.recs = it.recs;
          continue;
        }
        seenMain.set(tkKey, it);
      }
      counts[matchedP]++; total++;
      details[matchedP].push(it);
    } else if (ncf.startsWith('DP/')) {
      const it = buildItem('DP');
      const tkKey = normTk(it.ticket);
      if (tkKey && tkKey !== 'N/D' && tkKey !== 'ND') {
        if (seenDp.has(tkKey) || seenMain.has(tkKey)) continue;
        seenDp.add(tkKey);
      }
      dpDetails.push(it);
    }
  }
  return { counts, details, total, qualidadeDetails, dpDetails };
}

/* v216: cópia do servidor parada há mais de 15 min (coletor fora) → usa a fonte pública direto */
const OWN_STALE_MS = 15 * 60000;

/* ── Fonte dos dados ──
   1º o seu servidor (SIR_PUSH_URL + chave de acesso); se não responder,
   a fonte pública entra como reserva. O rodapé mostra qual está em uso. */
function _ownSource() {
  try {
    const url = (typeof SIR_PUSH_URL === 'string' && SIR_PUSH_URL) ? SIR_PUSH_URL.replace(/\/+$/, '') : '';
    /* v143: com conta, a sessão vale como chave (a chave antiga deixou de valer) */
    const s = typeof sirSessao === 'function' ? sirSessao() : null;
    const key = (s && s.token) || localStorage.getItem('sir_push_key') || '';
    return (url && key) ? { url, key } : null;
  } catch (e) { return null; }
}
const DATA_SRC_LABEL = {
  github:  ['Fonte: meu GitHub', 'own'],
  coletor: ['Fonte: meu coletor', 'own'],
  espelho: ['Fonte: meu servidor', 'mir'],
  publica: ['Fonte: pública (reserva)', 'pub'],
};
function setDataSource(src, at, merged) {
  appState.dataSource = { src, at: at || 0, merged: !!merged };
  let el = document.getElementById('data-source');
  if (!el) {
    const footer = document.querySelector('.page-footer');
    if (!footer) return;
    el = document.createElement('span');
    el.id = 'data-source';
    footer.insertBefore(el, footer.lastElementChild);
  }
  const [txt, cls] = DATA_SRC_LABEL[src] || DATA_SRC_LABEL.publica;
  const isOff = appState.isOffline || cls === 'pub';
  el.textContent = txt;
  el.className = 'data-source ds-' + cls + (isOff ? ' ds-off' : '');
  const desc = src === 'github'
    ? 'Dados coletados no seu repositório GitHub (srfelipehenrique-creator/sir-dados)'
    : src === 'coletor'
      ? 'Dados coletados no SIR com o seu login (Worker)'
      : src === 'espelho'
        ? 'Dados lidos do seu servidor (Cloudflare Worker)'
        : 'O servidor do SIR não respondeu. Mostrando a última cópia disponível.';
  const extraMerge = merged ? ' · demais áreas complementadas pela reserva (Pralon)' : '';
  el.title = desc + extraMerge + (at ? ' · última mudança ' + new Date(at).toLocaleString('pt-BR') : '') + ' — toque para ver detalhes';
  el.setAttribute('role', 'button'); el.tabIndex = 0;
}

/* v82: fetch com limite de tempo (rede travada não prende o painel) */
function _fetchLimite(url, opt, ms = 30000) {
  /* o limite cobre também a leitura do conteúdo (.text/.json) */
  const ac = new AbortController(), t = setTimeout(() => ac.abort(), ms);
  return fetch(url, { ...(opt || {}), signal: ac.signal }).then(r => {
    if (!r.ok) clearTimeout(t);
    const ler = f => r[f]().finally(() => clearTimeout(t));
    return { ok: r.ok, status: r.status, text: () => ler('text'), json: () => ler('json') };
  }, e => { clearTimeout(t); throw e; });
}

function _needsAreaSupplementInline(ralRes, recRes, src) {
  const covered = new Set();
  for (const p of Object.keys(patternToCF)) {
    const qLen = (ralRes.qualidadeDetails && ralRes.qualidadeDetails[p]) ? ralRes.qualidadeDetails[p].length : 0;
    if ((ralRes.counts[p] || 0) > 0 || (recRes.counts[p] || 0) > 0 || qLen > 0) covered.add(patternToCF[p]);
  }
  const hasRegion = reg => Object.keys(REGIONS[reg] || {}).some(cf => covered.has(cf));
  const missingRegs = Object.keys(REGIONS).filter(reg => !hasRegion(reg));
  if (src === 'coletor') {
    if (!missingRegs.length) return { needs: false, covered };
    const keep = new Set();
    for (const reg of Object.keys(REGIONS)) {
      if (hasRegion(reg)) for (const cf of Object.keys(REGIONS[reg])) keep.add(cf);
    }
    return { needs: true, covered: keep };
  }
  return { needs: covered.size < 8 || missingRegs.length > 0, covered };
}

function _mergeWithFallbackInline(primary, fallback, coveredCFs) {
  if (!fallback || !fallback.counts) return primary;
  const normTk = t => (typeof normTicket === 'function' ? normTicket(t) : String(t || '').replace(/\s+/g, '').replace(/[^A-Za-z0-9/-]/g, '').toUpperCase());
  const seen = new Set();
  for (const p of Object.keys(patternToCF)) {
    if (coveredCFs.has(patternToCF[p])) {
      for (const it of (primary.details[p] || [])) {
        const k = normTk(it.ticket);
        if (k && k !== 'N/D' && k !== 'ND') seen.add(k);
      }
    }
  }
  for (const p of Object.keys(patternToCF)) {
    if (!coveredCFs.has(patternToCF[p])) {
      const kept = [];
      for (const it of (fallback.details[p] || [])) {
        const k = normTk(it.ticket);
        if (k && k !== 'N/D' && k !== 'ND') {
          if (seen.has(k)) continue;
          seen.add(k);
        }
        kept.push(it);
      }
      primary.details[p] = kept;
      primary.counts[p] = kept.length;
      if (primary.qualidadeDetails && fallback.qualidadeDetails) {
        primary.qualidadeDetails[p] = fallback.qualidadeDetails[p] || [];
      }
    }
  }
  primary.total = Object.values(primary.counts).reduce((a, b) => a + b, 0);
  if ((!primary.dpDetails || primary.dpDetails.length === 0) && fallback.dpDetails && fallback.dpDetails.length > 0) {
    primary.dpDetails = fallback.dpDetails.filter(it => {
      const k = normTk(it.ticket);
      if (k && k !== 'N/D' && k !== 'ND') {
        if (seen.has(k)) return false;
        seen.add(k);
      }
      return true;
    });
  }
  return primary;
}

/* Garante zero duplicidade final após mesclar offline, manuais e associadas.
   Regra: RAL associada a RAL fica na tabela de RAL (sinalizada), mas NÃO soma na contagem de RAL.
   E nenhuma RAL entra nem soma na tabela/contagem de REC. */
function dedupeParsedResult(res, isRal) {
  if (!res || !res.details) return res;
  const normTk = t => (typeof normTicket === 'function' ? normTicket(t) : String(t || '').replace(/\s+/g, '').replace(/[^A-Za-z0-9/-]/g, '').toUpperCase());
  const seen = new Set();
  let total = 0;
  for (const p of Object.keys(patternToCF)) {
    const arr = res.details[p] || [];
    const kept = [];
    let cnt = 0;
    for (const it of arr) {
      if (!isRal && /^RAL\b/i.test(String((it && it.ticket) || '').trim())) continue;
      const k = normTk(it && it.ticket);
      if (k && k !== 'N/D' && k !== 'ND') {
        if (seen.has(k)) continue;
        seen.add(k);
      }
      kept.push(it);
      if (!(isRal && (it.assoc || it.ralMae))) cnt++;
    }
    res.details[p] = kept;
    res.counts[p] = cnt;
    total += cnt;
  }
  res.total = total;
  if (Array.isArray(res.dpDetails) && res.dpDetails.length) {
    const seenDp = new Set(seen);
    res.dpDetails = res.dpDetails.filter(it => {
      if (!isRal && /^RAL\b/i.test(String((it && it.ticket) || '').trim())) return false;
      const k = normTk(it && it.ticket);
      if (k && k !== 'N/D' && k !== 'ND') {
        if (seenDp.has(k)) return false;
        seenDp.add(k);
      }
      return true;
    });
  }
  return res;
}

async function fetchAndParseInline(userSavedAreas) {
  let ralText = null, recText = null, src = 'publica', srcAt = 0, merged = false, staleOwn = null;
  const ts = Date.now();
  /* 1º: seu repositório GitHub (srfelipehenrique-creator/sir-dados) — desligado na v143 (URLS.ral vazio) */
  if (URLS.ral) try {
    const [ralResp, recResp, stResp] = await Promise.all([
      _fetchLimite(`${URLS.ral}?_=${ts}`, { cache: 'no-store' }, 15000),
      _fetchLimite(`${URLS.rec}?_=${ts}`, { cache: 'no-store' }, 15000),
      URLS.status ? _fetchLimite(`${URLS.status}?_=${ts}`, { cache: 'no-store' }, 8000).catch(() => null) : Promise.resolve(null)
    ]);
    if (ralResp.ok && recResp.ok) {
      const [rt, ct] = await Promise.all([ralResp.text(), recResp.text()]);
      if (rt && rt.trim().length > 20 && ct && ct.trim().length > 20) {
        ralText = rt; recText = ct; src = 'github';
        if (stResp && stResp.ok) {
          try { const j = await stResp.json(); if (j && j.atualizadoEm) srcAt = Date.parse(j.atualizadoEm) || 0; } catch (e) { window._sirIgnora?.(e, 'data-loader:336'); }
        }
      }
    }
  } catch (e) { window._sirIgnora?.(e, 'data-loader:340'); }
  /* 2º: seu servidor Cloudflare Worker */
  if (ralText === null) {
    const own = _ownSource();
    if (own) {
      try {
        const r = await _fetchLimite(own.url + '/data', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ key: own.key }), cache: 'no-store' }, 12000);
        if (r.ok) {
          const d = await r.json();
          if (d && d.ral && d.rec) {
            let coletorVivo = !(d.at && Date.now() - d.at > OWN_STALE_MS);
            if (!coletorVivo && d.src === 'coletor') {
              try {
                const stR = await _fetchLimite(own.url + '/', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ key: own.key }), cache: 'no-store' }, 6000);
                if (stR.ok) {
                  const stJ = await stR.json();
                  if (stJ && stJ.coletor && stJ.coletor.ativo) {
                    coletorVivo = true;
                    if (stJ.coletor.ultimoEnvio) d.at = Date.parse(stJ.coletor.ultimoEnvio) || d.at;
                  }
                }
              } catch (e) { window._sirIgnora?.(e, 'data-loader:hb'); }
            }
            if (coletorVivo) { ralText = d.ral; recText = d.rec; src = d.src || 'espelho'; srcAt = d.at || 0; }
            else staleOwn = { ral: d.ral, rec: d.rec, src: d.src || 'espelho', at: d.at || 0 };
          }
        }
      } catch (e) { window._sirIgnora?.(e, 'data-loader:348'); }
    }
  }
  /* 3º (reserva): repositório público do Pralon (se falhar e houver cópia do Worker >15min, usa ela em vez de derrubar) */
  const fbRal = URLS.fallbackRal || URLS.ral, fbRec = URLS.fallbackRec || URLS.rec;
  if (ralText === null && (!fbRal || !fbRec)) {
    if (staleOwn) { ralText = staleOwn.ral; recText = staleOwn.rec; src = staleOwn.src; srcAt = staleOwn.at; }
    else throw new Error('servidor do SIR indisponível');
  }
  if (ralText === null) {
    try {
      const [ralResp, recResp] = await Promise.all([
        _fetchLimite(`${fbRal}?_=${ts}`, { cache: 'no-store' }),
        _fetchLimite(`${fbRec}?_=${ts}`, { cache: 'no-store' })
      ]);
      if (!ralResp.ok || !recResp.ok) throw new Error(`HTTP ${ralResp.status}/${recResp.status}`);
      [ralText, recText] = await Promise.all([ralResp.text(), recResp.text()]);
      src = 'publica';
    } catch (fbErr) {
      if (staleOwn) {
        ralText = staleOwn.ral; recText = staleOwn.rec; src = staleOwn.src; srcAt = staleOwn.at;
      } else {
        throw fbErr;
      }
    }
  }
  let ralRes = parseRawInline(ralText, true);
  let recRes = parseRawInline(recText, false);
  if (src !== 'publica' && fbRal && fbRec) {
    const chk = _needsAreaSupplementInline(ralRes, recRes, src);
    if (chk.needs) {
      try {
        const [fbRalResp, fbRecResp] = await Promise.all([
          _fetchLimite(`${fbRal}?_=${ts}`, { cache: 'no-store' }, 20000),
          _fetchLimite(`${fbRec}?_=${ts}`, { cache: 'no-store' }, 20000)
        ]);
        if (fbRalResp.ok && fbRecResp.ok) {
          const [fbRalTxt, fbRecTxt] = await Promise.all([fbRalResp.text(), fbRecResp.text()]);
          ralRes = _mergeWithFallbackInline(ralRes, parseRawInline(fbRalTxt, true), chk.covered);
          recRes = _mergeWithFallbackInline(recRes, parseRawInline(fbRecTxt, false), chk.covered);
          merged = true;
          if (chk.covered.size <= 3) { ralText = fbRalTxt; recText = fbRecTxt; }
        }
      } catch (e) { window._sirIgnora?.(e, 'data-loader:379'); }
    }
  }
  onDataReady(ralRes, recRes, ralText, recText, userSavedAreas);
  setDataSource(src, srcAt, merged);
}

/* ── Worker path (http/https only) ── */
function getWorker() {
  if (!csvWorker) csvWorker = new Worker('js/csv-worker.js');
  return csvWorker;
}

async function fetchAndParseWorker(userSavedAreas) {
  const worker = getWorker();
  return new Promise((resolve, reject) => {
    worker.onmessage = msg => {
      if (msg.data.type === 'ERROR') { clearTimeout(limite); reject(new Error(msg.data.message)); return; }
      if (msg.data.type === 'SAME') {
        clearTimeout(limite);
        try { _sirDadosIguais(msg.data.src, msg.data.srcAt, msg.data.merged); resolve(); }
        catch (e) { console.warn('dados iguais', e); reject(e); }
        return;
      }
      if (msg.data.type === 'RESULT') {
        clearTimeout(limite);
        const { ralRes, recRes, ralText, recText, src, srcAt, merged, sig } = msg.data;
        /* v249: guarda uma cópia para redesenhar sem rede (escopo, layout, áreas) */
        _sirUltimoBruto = _sirClonar({ ralRes, recRes, ralText, recText, src, srcAt, merged });
        /* v82: erro em qualquer módulo não pode deixar a atualização presa para sempre */
        try {
          onDataReady(ralRes, recRes, ralText, recText, userSavedAreas); setDataSource(src, srcAt, merged);
          _sirUltimaSig = sig || ''; _sirForcar = false;
          resolve();
        }
        catch (e) { _sirUltimaSig = ''; console.warn('onDataReady', e); reject(e); }
      }
    };
    worker.onerror = err => { clearTimeout(limite); if (csvWorker === worker) csvWorker = null; reject(err); };
    /* v82: rede travada → desiste em 45 s e usa o último snapshot */
    const limite = setTimeout(() => {
      try { worker.terminate(); } catch (e) { window._sirIgnora?.(e, 'data-loader:408'); }
      if (csvWorker === worker) csvWorker = null;
      reject(new Error('tempo esgotado ao buscar os dados'));
    }, 45000);
    worker.postMessage({
      type: 'FETCH_PARSE',
      ralUrl: URLS.ral, recUrl: URLS.rec, statusUrl: URLS.status || '',
      fallbackRalUrl: URLS.fallbackRal || '', fallbackRecUrl: URLS.fallbackRec || '',
      own: _ownSource(),
      /* v249: só pula o reprocessamento em atualização automática, com o painel ao vivo */
      lastSig: (_sirForcar || isFirstLoad || appState.isOffline) ? '' : _sirUltimaSig
    });
  });
}

/* ── Shared state update ── */
function buildSnapshotMap(tk) {
  const snap = new Map();
  (modalData[tk]['ALL'] || []).forEach(i => snap.set(makeIdentity(tk, i), { ...i }));
  return snap;
}

function renderDashboard(ralRes, ralR, recRes, recR, userSavedAreas) {
  document.getElementById('main-grid').innerHTML =
    generateColumnHTML('RAL', ralR, ralRes.total, true,  userSavedAreas) +
    generateColumnHTML('REC', recR, recRes.total, false, userSavedAreas);

  document.querySelectorAll('.animate-num').forEach(el => {
    const v = parseInt(el.getAttribute('data-val'), 10);
    isFirstLoad && !window.SirCarregando ? animateValue(el, 0, v, 320) : (el.innerHTML = v);
  });
}

function onDataReady(ralRes, recRes, ralText, recText, userSavedAreas) {
  /* Tickets do "Alimentar off-line" que ainda não estão na fonte */
  if (typeof mergeOfflineFeed === 'function') mergeOfflineFeed(ralRes, recRes, ralText, recText);
  /* v101: RAL/REC inseridas à mão na tela do CF */
  if (typeof mergeManualTickets === 'function') mergeManualTickets(ralRes, recRes);
  /* v123: designação/cliente que vieram vazios são completados (guardado no aparelho / fonte pública) */
  if (typeof completarDesignacoes === 'function') completarDesignacoes(ralRes, recRes);
  appState._snapTexts = null;

  /* Alimenta o módulo de qualidade com as RALs capturadas separadamente */
  if (typeof buildQualidadeData === 'function' && ralRes.qualidadeDetails)
    buildQualidadeData(ralRes.qualidadeDetails);

  /* RECs e RALs associadas (inclusive de RALs em DP) entram com ticket mãe */
  if (typeof mergeAssociatedRecs === 'function') mergeAssociatedRecs(ralRes, recRes);

  /* Garantia final: nenhuma RAL ou REC repetida é contabilizada (e RAL associada não soma na contagem) */
  dedupeParsedResult(ralRes, true);
  dedupeParsedResult(recRes, false);

  /* Captura de DP para a Visualização SIR e o Painel Geral (v123: sem ESRC) */
  appState.sirExtra = {
    dp: { ral: Array.isArray(ralRes.dpDetails) ? ralRes.dpDetails : [], rec: Array.isArray(recRes.dpDetails) ? recRes.dpDetails : [] },
    updatedAt: Date.now()
  };

  const ralR = buildRegionData(ralRes.counts, ralRes.details, true);
  const recR = buildRegionData(recRes.counts, recRes.details, false);
  if (typeof buildRecVideMap === 'function') buildRecVideMap();
  computeFlatCFCounts(ralR, recR);

  appState.currentSnapshot.ral = buildSnapshotMap('ral');
  appState.currentSnapshot.rec = buildSnapshotMap('rec');

  if (!isFirstLoad) {
    appState.allNewIdentities = { ral: new Set(), rec: new Set() };
    ['ral', 'rec'].forEach(tk => {
      if (appState.lastSnapshotKeys[tk].size === 0) return;
      appState.currentSnapshot[tk].forEach((item, identity) => {
        if (!appState.lastSnapshotKeys[tk].has(identity))
          appState.allNewIdentities[tk].add(identity);
      });
    });
  }

  _sirLimparPrePintura();
  renderDashboard(ralRes, ralR, recRes, recR, userSavedAreas);
  _sirGuardarTela();

  if (isFirstLoad) {
    loadInboxState();
    if (appState.lastSnapshotKeys.ral.size > 0 || appState.lastSnapshotKeys.rec.size > 0)
      updateInboxWithNewEntries(userSavedAreas, true);
    else
      renderInbox();
  } else {
    updateInboxWithNewEntries(userSavedAreas, false);
  }

  appState.previousCounts = { ral: { ...appState.currentCounts.ral }, rec: { ...appState.currentCounts.rec } };
  appState.lastSnapshotKeys.ral = new Set(appState.currentSnapshot.ral.keys());
  appState.lastSnapshotKeys.rec = new Set(appState.currentSnapshot.rec.keys());
  saveInboxState();

  isFirstLoad = false;
  if (typeof _assocToast === 'function') _assocToast();
  appState.isOffline = false;
  setOfflineBanner(false);

  const now = Date.now();
  localStorage.setItem(LS_LAST_FETCH, now);

  document.getElementById('status-dot').style.background = '#2e7d32';
  document.getElementById('last-update').textContent = `Última atualização: ${new Date(now).toLocaleTimeString('pt-BR')}`;
  const flashEl = document.getElementById('status-flash');
  if (flashEl) { flashEl.classList.add('show'); setTimeout(() => flashEl.classList.remove('show'), 2200); }

  if (ralText && recText && !window._sirReproc) dbSaveSnapshot(ralText, recText).catch(() => {});

  _refreshOpenTicketModal();

  try { window.dispatchEvent(new CustomEvent('sir:data-ready', { detail: { at: now } })); } catch (e) { window._sirIgnora?.(e, 'data-loader:518'); }
}

/* ── Offline snapshot fallback ── */
async function loadFromSnapshot(userSavedAreas) {
  let snap = await dbGetSnapshot().catch(() => null);
  /* Sem cópia guardada, mas com tickets do "Alimentar off-line": mostra só eles */
  if ((!snap || !snap.ralText || !snap.recText) && typeof offlineFeedCount === 'function' && offlineFeedCount() > 0)
    snap = { ralText: 'CF Exec.\n', recText: 'CF Exec.\n', ts: Date.now(), vazio: true };
  if (!snap || !snap.ralText || !snap.recText) {
    document.getElementById('main-grid').innerHTML =
      `<div style="text-align:center;grid-column:1/-1;color:#c62828;font-size:16px;padding-top:40px;">
        Sem conexão e sem snapshot em cache. Verifique sua rede.
      </div>`;
    return false;
  }

  try {
    const ralRes = parseRawInline(snap.ralText, true);
    const recRes = parseRawInline(snap.recText, false);
    appState._snapTexts = snap.vazio ? null : [snap.ralText, snap.recText];
    onDataReady(ralRes, recRes, null, null, userSavedAreas);
    appState.isOffline = true;
    setOfflineBanner(true);
    document.getElementById('data-source')?.classList.add('ds-off');
    document.getElementById('last-update').textContent = `Offline — snapshot de ${new Date(snap.ts).toLocaleTimeString('pt-BR')}`;
    return true;
  } catch(e) {
    return false;
  }
}

/* Se o modal de tickets do 1º dashboard estiver aberto (e não for Lixeira, nem houver
   popup aberto ou digitação em andamento), atualiza na hora para refletir entradas/saídas */
function _refreshOpenTicketModal() {
  try {
    const mOv = document.getElementById('modal-overlay');
    const isTrash = typeof isTrashKey === 'function' && isTrashKey(appState.currentModalKey);
    const hasPopup = !!document.querySelector('#tag-picker-popup, #obs-picker-popup, #color-picker-popup');
    if (mOv && mOv.classList.contains('active') && appState.currentModalType && appState.currentModalKey && !isTrash && !hasPopup) {
      const typing = mOv.querySelector('.obs-input:focus, .note-who-input:focus, #modal-filter-input:focus');
      if (!typing && typeof openModal === 'function') {
        const sc = document.getElementById('modal-body-scroll');
        const prevY = sc ? sc.scrollTop : 0;
        const prevFilter = document.getElementById('modal-filter-input')?.value || '';
        const titleTxt = document.getElementById('modal-title')?.textContent || '';
        openModal(appState.currentModalKey, appState.currentModalType === 'ral', titleTxt);
        if (prevFilter) {
          const inp = document.getElementById('modal-filter-input');
          if (inp) { inp.value = prevFilter; if (typeof filterModalTable === 'function') filterModalTable(); }
        }
        if (sc && prevY) sc.scrollTop = prevY;
      }
    }
  } catch (e) { window._sirIgnora?.(e, 'data-loader:572'); }

}

/* ── Main load cycle ── */
async function loadAll(userSavedAreas) {
  if (isLoading) return;
  isLoading = true;
  document.getElementById('status-dot').style.background = '#d49800';
  if (countdownTimer) clearInterval(countdownTimer);

  let mostrouSnap = false;
  let snapTs = 0;

  if (isFirstLoad) {
    /* v249: tela guardada de outra versão do app → descarta */
    try {
      const g = document.getElementById('main-grid');
      if (g && g.classList.contains('sir-pre') && typeof SIR_APP_VERSION === 'string' && window.__sirTelaV !== SIR_APP_VERSION) _sirLimparPrePintura();
    } catch (e) { window._sirIgnora?.(e, 'data-loader:prepint'); }
    try {
      const snap = await dbGetSnapshot().catch(() => null);
      if (snap && snap.ralText && snap.recText) {
        const ralRes = parseRawInline(snap.ralText, true);
        const recRes = parseRawInline(snap.recText, false);
        onDataReady(ralRes, recRes, null, null, userSavedAreas);
        mostrouSnap = true;
        snapTs = snap.ts || Date.now();
        document.getElementById('status-dot').style.background = '#d49800';
        document.getElementById('last-update').textContent = `Atualizando… (último: ${new Date(snapTs).toLocaleTimeString('pt-BR')})`;
      }
    } catch (e) { window._sirIgnora?.(e, 'data-loader:snap'); }

    /* v273: na BACKUP o esqueleto novo (carregando.js) já está na tela — não troca por este */
    if (!mostrouSnap && !document.getElementById('main-grid').classList.contains('sir-pre') && !document.querySelector('#main-grid > .sk-painel')) {
      document.getElementById('main-grid').innerHTML =
        `<div class="dashboard-col">
          <div class="skeleton-card" style="height:68px;margin-bottom:18px;"></div>
          <div class="skeleton-card" style="height:104px;margin-bottom:16px;"></div>
          <div class="skeleton-card" style="height:104px;margin-bottom:16px;"></div>
        </div>
        <div class="dashboard-col">
          <div class="skeleton-card" style="height:68px;margin-bottom:18px;"></div>
          <div class="skeleton-card" style="height:104px;margin-bottom:16px;"></div>
          <div class="skeleton-card" style="height:104px;margin-bottom:16px;"></div>
        </div>`;
    }
  }

  try {
  try {
    if (IS_FILE) {
      await fetchAndParseInline(userSavedAreas);
    } else {
      await fetchAndParseWorker(userSavedAreas);
    }
  } catch(err) {
    document.getElementById('status-dot').style.background = '#c62828';
    document.getElementById('data-source')?.classList.add('ds-off');
    if (mostrouSnap) {
      appState.isOffline = true;
      setOfflineBanner(true);
      document.getElementById('last-update').textContent = `Offline — snapshot de ${new Date(snapTs).toLocaleTimeString('pt-BR')}`;
    } else {
      let fallback = false;
      try { fallback = await loadFromSnapshot(userSavedAreas); } catch (e) { window._sirIgnora?.(e, 'data-loader:608'); }
      if (!fallback) {
        document.getElementById('main-grid').innerHTML =
          `<div style="text-align:center;grid-column:1/-1;color:#c62828;font-size:22px;padding-top:40px;">
            Falha de comunicação: ${escapeHtml(String(err.message || err))}
          </div>`;
      }
    }
  }

  } finally {
    isLoading = false;   /* v82: sempre libera a próxima atualização */
    resetCountdown(userSavedAreas);
  }
}

/* v82: a contagem usa o relógio (não o número de "tiques"): em segundo plano o navegador
   atrasa os timers, então ao voltar para o app ele atualiza na hora se o prazo já passou.
   Quando algum usuário está logado no 2º dashboard/Visualização SIR, acelera para 60s. */
function getActivePollInterval() {
  try {
    if (typeof getSirVisaoState === 'function' && getSirVisaoState().loggedIn) return 60000;
  } catch (e) { window._sirIgnora?.(e, 'data-loader:629'); }
  return INTERVAL;
}
let nextLoadAt = 0, _lastAreas = null;
function resetCountdown(userSavedAreas) {
  const stepMs = getActivePollInterval();
  countdownVal = stepMs / 1000;
  nextLoadAt = Date.now() + stepMs; _lastAreas = userSavedAreas;
  if (countdownTimer) clearInterval(countdownTimer);
  const baseAt = Date.now();
  countdownTimer = setInterval(() => {
    /* v132: app em segundo plano (tela bloqueada, outro app, aba escondida) → busca a cada 5 min
       no máximo, para poupar bateria e dados. Ao voltar, atualiza na hora (ver visibilitychange). */
    if (document.hidden) {
      if (Date.now() < Math.max(nextLoadAt, baseAt + SEGUNDO_PLANO_MS)) return;
    } else {
      countdownVal = Math.max(0, Math.round((nextLoadAt - Date.now()) / 1000));
      document.getElementById('countdown').textContent =
        `Atualiza em ${Math.floor(countdownVal / 60)}:${String(countdownVal % 60).padStart(2,'0')}`;
      if (countdownVal > 0) return;
    }
    {
      clearInterval(countdownTimer);
      document.getElementById('countdown').textContent = 'Atualizando...';
      loadAll(userSavedAreas);
    }
  }, 1000);
}

function searchTicket(userSavedAreas) {
  const input = document.getElementById('ticket-search-input');
  const query = (input.value || '').replace(/\s+/g,'').replace(/[^A-Za-z0-9/-]/g,'').toUpperCase();
  if (!query) { input.focus(); return; }

  let found = null;
  for (const { tk, isRal } of [{ tk:'ral', isRal:true }, { tk:'rec', isRal:false }]) {
    const match = (modalData[tk]['ALL'] || []).find(i =>
      (i.ticket||'').replace(/\s+/g,'').replace(/[^A-Za-z0-9/-]/g,'').toUpperCase().includes(query)
    );
    if (match) {
      found = { tk, isRal, item: match, dataKey: match.cfOrigem, title: `${tk.toUpperCase()} :: ${match.cfOrigem}` };
      break;
    }
  }

  if (!found) {
    input.value = ''; input.placeholder = 'Ticket não encontrado';
    setTimeout(() => { input.placeholder = 'Buscar Ticket...'; }, 1800);
    return;
  }
  openModal(found.dataKey, found.isRal, found.title, found.item.ticket);
  input.select();
}

const SEGUNDO_PLANO_MS = 5 * 60000;
let _ocultoDesde = 0;
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { _ocultoDesde = Date.now(); return; }
  if (isLoading || !nextLoadAt) return;
  /* v132: volta ao app → atualiza na hora se o prazo passou ou se ficou 1 min ou mais fora */
  const longe = _ocultoDesde && Date.now() - _ocultoDesde >= 60000;
  _ocultoDesde = 0;
  if (Date.now() >= nextLoadAt || longe) { if (countdownTimer) clearInterval(countdownTimer); loadAll(_lastAreas || getUserSavedAreas()); }
});
;/* ── js/componentes/celula.js ── */
/* ══════════════════════════════════════════════════════════════
   v69 — Componentes do painel (boa prática do React Native)
   Cada peça da tela é uma função pequena que recebe só os dados de
   que precisa ("props") e devolve o HTML. Não lê nada global além
   de escapeHtml → dá para mudar uma peça sem quebrar as outras.

   Este arquivo: utilitários comuns + Célula (RAL / REC / QUAL).
   Outros: card-cf.js · card-total.js · grupo.js
   ══════════════════════════════════════════════════════════════ */
const SirUI = window.SirUI || {};
window.SirUI = SirUI;

/* Texto seguro dentro de onclick="...('texto')" */
SirUI.js = s => String(s).replace(/\\/g, '\\\\').replace(/'/g, "\\'");
SirUI.plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;

/* Cor pela quantidade */
SirUI.sevCF = v => v >= 10 ? 'crit' : v >= 6 ? 'warn' : v >= 1 ? 'ok' : 'zero';   /* card de CF */
SirUI.sevTotal = v => v > 49 ? 'crit' : v > 29 ? 'warn' : 'ok';                    /* cards de total */

/* Ação de abrir a lista de tickets */
SirUI.abrirLista = (chave, isRal, titulo) => `openModal('${SirUI.js(chave)}',${isRal},'${SirUI.js(titulo)}')`;

/* Botão de copiar o resumo (aparece nos cards abertos) */
SirUI.botaoCopiar = () => `<button type="button" class="v2-sum-copy" data-v2copy title="Copiar resumo para enviar por mensagem" aria-label="Copiar resumo">
    <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
  </button>`;

/* ── Célula RAL / REC de um CF ──
   props: { tipo: 'ral'|'rec', cf, valor, delta, titulo } */
SirUI.celula = function ({ tipo, cf, valor, delta = 0, titulo }) {
  const isRal = tipo === 'ral', T = isRal ? 'RAL' : 'REC', c = escapeHtml(cf);
  return `<button class="v2-cell v2-cell-${isRal ? 'ral' : 'rec'} v2-${SirUI.sevCF(valor)}" onclick="${SirUI.abrirLista(cf, isRal, titulo)}"
            title="${T} ${c}" aria-label="${T} ${c}: ${SirUI.plural(valor, 'ticket', 'tickets')}${delta > 0 ? `, mais ${delta} desde a última atualização` : ''}">
    <span class="v2-cell-lbl">${T}</span>
    <span class="v2-cell-val animate-num" data-val="${valor}">${valor}</span>
    ${delta > 0 ? `<span class="v2-delta" title="Aumento desde a última atualização">+${delta}</span>` : ''}
  </button>`;
};

/* ── Célula QUAL (RAL de Qualidade) de um CF ──
   props: { cf, valor, chave, titulo } */
SirUI.celulaQual = function ({ cf, valor, chave, titulo }) {
  const c = escapeHtml(cf);
  return `<button class="v2-cell v2-qual${valor ? '' : ' v2-zero'}" onclick="${SirUI.abrirLista(chave, true, titulo)}"
            title="RAL de Qualidade ${c}" aria-label="RAL de Qualidade ${c}: ${SirUI.plural(valor, 'ticket', 'tickets')}">
    <span class="v2-cell-lbl">QUAL</span>
    <span class="v2-cell-val animate-num" data-val="${valor}">${valor}</span>
  </button>`;
};
;/* ── js/componentes/card-cf.js ── */
/* ══════════════════════════════════════════════════════════════
   v69 — Componente: Card de CF (ex.: "MTN · Metropolitana Norte")
   Título que abre/fecha o resumo, botão de copiar, células
   RAL / REC / QUAL e o resumo por classificação.
   props: {
     cf, nome, minha, aberto, resumoHTML,
     ral: { valor, delta, titulo },
     rec: { valor, delta, titulo },
     qual: { valor, chave, titulo }
   }
   ══════════════════════════════════════════════════════════════ */
SirUI.cardCF = function ({ cf, nome = '', minha = false, aberto = false, resumoHTML = '', ral, rec, qual }) {
  const c = escapeHtml(cf);
  return `<div class="v2-tile v2-exp${minha ? ' v2-mine' : ''}${aberto ? ' v2-open' : ''}" data-v2card data-cf="${c}" data-key="cf:${c}">
    <div class="v2-card-top">
      <button type="button" class="v2-tile-head" data-cf-hub="${c}" title="Abrir painel completo do CF ${c}">
        <span class="v2-tile-cf">${c}</span>
        <span class="v2-tile-name">${escapeHtml(nome)}</span>
        <i class="v2-chev v2-chev-hub" aria-hidden="true"></i>
      </button>
      ${SirUI.botaoCopiar()}
    </div>
    <div class="v2-tile-cells">
      ${SirUI.celula({ tipo: 'ral', cf, ...ral })}
      ${SirUI.celula({ tipo: 'rec', cf, ...rec })}
      ${SirUI.celulaQual({ cf, ...qual })}
    </div>
    <div class="v2-sum"${aberto ? '' : ' hidden'}>${aberto ? resumoHTML : ''}</div>
  </div>`;
};
;/* ── js/componentes/card-total.js ── */
/* ══════════════════════════════════════════════════════════════
   v69 — Componente: Card de total (Total RRE, Minhas áreas, ES,
   Interior, Capital). Só o de "Minhas áreas" abre o resumo.
   props: {
     rotulo, chave, destaque, expansivel, aberto, resumoHTML, idCard,
     ral: { valor, titulo }, rec: { valor, titulo },
     qual: { valor, chave, titulo }
   }
   ══════════════════════════════════════════════════════════════ */
SirUI.cardTotal = function ({ rotulo, chave, destaque = false, expansivel = false, aberto = false, resumoHTML = '', idCard = '', ral, rec, qual }) {
  const r = escapeHtml(rotulo);
  aberto = expansivel && aberto;
  const head = expansivel
    ? `<div class="v2-card-top">
         <button type="button" class="v2-kpi-lbl v2-kpi-toggle" data-v2toggle aria-expanded="${aberto}" title="Toque para ${aberto ? 'fechar' : 'ver'} o resumo por classificação">${r}<i class="v2-chev" aria-hidden="true"></i></button>
         ${SirUI.botaoCopiar()}
       </div>`
    : `<div class="v2-kpi-lbl">${r}</div>`;
  const botao = (tipo, isRal, d) => `<button class="v2-kpi-btn v2-kpi-${isRal ? 'ral' : 'rec'} v2-t-${SirUI.sevTotal(d.valor)}${d.valor ? '' : ' v2-zero'}" onclick="${SirUI.abrirLista(chave, isRal, d.titulo)}" aria-label="${tipo} ${r}: ${d.valor}">
        <span class="v2-kpi-type">${tipo}</span><span class="animate-num" data-val="${d.valor}">${d.valor}</span>
      </button>`;
  return `<div class="v2-kpi${destaque ? ' v2-kpi-accent' : ''}${expansivel ? ' v2-exp' : ''}${aberto ? ' v2-open' : ''}"${expansivel ? ` data-v2card data-cf="${idCard}"` : ''} data-key="kpi:${escapeHtml(chave)}">
    ${head}
    <div class="v2-kpi-vals">
      ${botao('RAL', true, ral)}
      ${botao('REC', false, rec)}
      <button class="v2-kpi-btn v2-kpi-qual" onclick="${SirUI.abrirLista(qual.chave, true, qual.titulo)}" title="RALs de Qualidade" aria-label="RAL de Qualidade ${r}: ${qual.valor}">
        <span class="v2-kpi-type">QUAL</span><span class="animate-num" data-val="${qual.valor}">${qual.valor}</span>
      </button>
    </div>
    ${expansivel ? `<div class="v2-sum"${aberto ? '' : ' hidden'}>${aberto ? resumoHTML : ''}</div>` : ''}
  </div>`;
};
;/* ── js/componentes/grupo.js ── */
/* ══════════════════════════════════════════════════════════════
   v69 — Componente: Grupo de áreas (ES, Interior, Capital)
   Cabeçalho com nome e quantidade de CFs, cards dos CFs e,
   opcionalmente, o botão e a área dos gráficos do grupo.
   props: { nome, qtdCFs, cardsHTML, botaoGraficoHTML, graficosHTML, tilesAttrs }
   tilesAttrs (v281): atributos extras de .v2-tiles (na BACKUP o React desenha os cards ali dentro)
   ══════════════════════════════════════════════════════════════ */
SirUI.grupo = function ({ nome, qtdCFs, cardsHTML, botaoGraficoHTML = '', graficosHTML = '', semFonte = false, tilesAttrs = '' }) {
  const n = escapeHtml(nome);
  return `<section class="v2-region" data-region="${n}" data-key="reg:${n}">
      <div class="v2-region-head">
        <span class="v2-region-name">${n}</span>
        <span class="v2-region-count">${qtdCFs} CF${qtdCFs > 1 ? 's' : ''}</span>
        ${semFonte ? '<span class="v2-region-nofonte" title="Sem fonte de dados: acesso a esta região no SIR pendente de liberação. Os zeros não indicam ausência de chamados.">sem fonte</span>' : ''}
        ${botaoGraficoHTML}
      </div>
      <div class="v2-region-body">
        <div class="v2-tiles"${tilesAttrs}>${cardsHTML}</div>
        ${graficosHTML}
      </div>
    </section>`;
};
;/* ── js/layout-v2.js ── */
/* ══════════════════════════════════════════════════════════════
   Layout v2 — painel compacto (notebook) + inbox lateral
   Substitui apenas a renderização do grid. Dados, modal, inbox
   e ferramentas continuam usando o código original.
   Alternância Painel/Grafana (antes Novo/Clássico) salva em localStorage ('sir_layout').
   ══════════════════════════════════════════════════════════════ */


/* v67: preferências lidas e gravadas pelo SirStore (js/store.js) */
function getLayout() { return SirStore.get('layout'); }
/* Com áreas salvas, o padrão é mostrar só elas (em qualquer aparelho) */
function getV2Scope() { return SirStore.get('scope'); }

/* Ao aplicar "Minhas Áreas", o painel passa a mostrar só elas.
   As demais voltam quando você clicar em "Todas as áreas". */
if (typeof saveSettings === 'function') {
  const _saveSettingsOrig = saveSettings;
  saveSettings = function (onSaved) {
    return _saveSettingsOrig(function () {
      if (getUserSavedAreas().length) SirStore.set('scope', 'mine');
      if (onSaved) onSaved();
    });
  };
}

/* Lista de tickets em cartões ou em lista (tabela).
   Você escolhe na própria tela de tickets ('sir_ticket_view'); sem escolha,
   vale o padrão: cartões no layout novo e no celular. */
function getTicketView() {
  const v = SirStore.get('ticketView');
  if (v === 'cards' || v === 'list') return v;
  const narrow = !!(window.matchMedia && matchMedia('(max-width: 640px)').matches);
  return (getLayout() === 'v2' || narrow) ? 'cards' : 'list';
}
function setTicketView(v) { SirStore.set('ticketView', v === 'list' ? 'list' : 'cards'); }
function useTicketCards() { return getTicketView() === 'cards'; }
if (typeof openModal === 'function') {
  const _openModalOrig = openModal;
  openModal = function () {
    const ov = document.getElementById('modal-overlay');
    if (ov) ov.classList.toggle('v2-cards', useTicketCards());
    return _openModalOrig.apply(this, arguments);
  };
}

/* Guarda a renderização original para o modo clássico */
const _renderDashboardClassic = renderDashboard;

/* v69: cores e escape ficam nos componentes (js/componentes/celula.js) */
const _sev = SirUI.sevCF, _sevTotal = SirUI.sevTotal, _q = SirUI.js;

function _v2Cell(tk, cf, val, delta) {
  return SirUI.celula({ tipo: tk, cf, valor: val, delta, titulo: _cfTitle(tk, cf) });
}

/* ── RALs de Qualidade por área ──
   Ficam em modalData.ral com a chave 'Q:<área>' (ex.: 'Q:BX1', 'Q:ALL'),
   assim a tela de tickets é a mesma de RAL/REC: notas, classificação,
   status, copiar, associar, filtro e CSV funcionam igual. */
const QKEY = 'Q:';
function isQualKey(k) { return typeof k === 'string' && k.startsWith(QKEY); }
function _isCfKey(k) { return Object.values(REGIONS).some(cfs => k in cfs); }
function _qualAll() {
  return (typeof qualidadeItems !== 'undefined' ? qualidadeItems : []).map(i => ({
    ticket: i.ticket, designacao: i.designacao, extra: 'QUALIDADE', cfOrigem: i.cfOrigem, abertura: i.abertura || ''
  }));
}
function buildQualModalData(areas) {
  const all = _qualAll();
  const by = cfs => all.filter(i => cfs.includes(i.cfOrigem));
  for (const [rn, cfs] of Object.entries(REGIONS)) {
    const keys = Object.keys(cfs);
    keys.forEach(cf => { modalData.ral[QKEY + cf] = by([cf]); });
    modalData.ral[QKEY + rn] = by(keys);
  }
  modalData.ral[QKEY + 'ALL'] = all;
  modalData.ral[QKEY + 'MY_AREAS_V2'] = by(Array.isArray(areas) ? areas : []);
}
function qualCount(key) { return (modalData.ral[QKEY + key] || []).length; }

/* Título da tela de tickets para cada tipo (ral | rec | qual) e área */
function listTitle(kind, base) {
  if (kind === 'hfc') {   /* v102 */
    if (_isCfKey(base)) { const nm = CF_NAMES[base]; return `HFC em tela no CF ${base}${nm ? ' - ' + nm : ''}`; }
    return `HFC · ${base === 'ALL' ? 'Total RRE' : base === 'MY_AREAS_V2' ? 'Minhas áreas' : base}`;
  }
  if (_isCfKey(base)) {
    if (kind !== 'qual') return _cfTitle(kind, base);
    const name = CF_NAMES[base];
    return `RAL's de Qualidade em tela no CF ${base}${name ? ' - ' + name : ''}`;
  }
  const label = base === 'ALL' ? 'Total RRE' : base === 'MY_AREAS_V2' ? 'Minhas áreas' : base;
  return `${kind === 'qual' ? 'RAL Qualidade' : kind.toUpperCase()} · ${label}`;
}

function _v2QCell(cf) {
  return SirUI.celulaQual({ cf, valor: qualCount(cf), chave: QKEY + cf, titulo: listTitle('qual', cf) });
}

function _delta(tk, cf, val) {
  const p = appState.previousCounts[tk][cf];
  return (p === undefined || val <= p) ? 0 : val - p;
}

/* ── Card expandido: resumo por classificação ──
   Toque no título do card (ex.: "NO2" ou "Minhas áreas") para abrir/fechar.
   Os cards abertos ficam salvos neste aparelho ('sir_v2_open').
   Card aberto ganha o botão de copiar o resumo (mensagem com emojis). */
const V2_MY = 'MY_AREAS_V2';
function _v2OpenSet() { return new Set(SirStore.get('openCards')); }
function _v2SaveOpen(set) { SirStore.set('openCards', [...set]); }

function _v2TagCounts(tk, cf) {
  const list = (modalData[tk] && modalData[tk][cf]) || [];
  const cnt = {};
  for (const item of list) {
    const k = ((appState.ticketStates[makeIdentity(tk, item)] || {}).eventColor);
    if (typeof getTicketTag === 'function' && getTicketTag(k)) cnt[k] = (cnt[k] || 0) + 1;
  }
  return (typeof TICKET_TAGS !== 'undefined' ? TICKET_TAGS : []).filter(t => cnt[t.key]).map(t => ({ t, n: cnt[t.key] }));
}
function _v2SumCol(tk, cf) {
  const rows = _v2TagCounts(tk, cf);
  const body = rows.length
    ? rows.map(({ t, n }) => `<div class="v2-sum-row" title="${escapeHtml(t.label)}"><i class="v2-sum-dot" style="background:${t.bg}"></i><span class="v2-sum-lbl">${escapeHtml(t.label)}</span><b class="v2-sum-n">${n}</b></div>`).join('')
    : '<div class="v2-sum-empty">Sem classificação</div>';
  return `<div class="v2-sum-col"><div class="v2-sum-h">${tk.toUpperCase()}</div>${body}</div>`;
}
function _v2SumHTML(cf) { return _v2SumCol('ral', cf) + _v2SumCol('rec', cf); }

function _v2CopyBtn() { return SirUI.botaoCopiar(); }

/* ── Texto do resumo para WhatsApp (o mesmo que aparece no card) ── */
function _v2SumLines(tk, cf) {
  const n = ((modalData[tk] && modalData[tk][cf]) || []).length;
  const rows = _v2TagCounts(tk, cf);
  const L = [`${tk === 'ral' ? '📕' : '📗'} *${tk.toUpperCase()}* (${n} ticket${n === 1 ? '' : 's'})`];
  if (rows.length) rows.forEach(({ t, n }) => L.push(`${t.emoji} ${t.label}: *${n}*`));
  else L.push('▫️ Sem classificação');
  return L;
}
function v2SummaryText(cf) {
  const now = new Date().toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }).replace(',', '');
  if (cf !== V2_MY) {
    const name = CF_NAMES[cf] || '';
    return [`📊 *RESUMO ${cf}*${name ? ` — ${name}` : ''}`, `🕒 ${now}`, '',
    ..._v2SumLines('ral', cf), '', ..._v2SumLines('rec', cf)].join('\n');
  }
  /* Minhas áreas: 1 mensagem com o total e cada área separada */
  const areas = getUserSavedAreas();
  const L = [`📊 *RESUMO — MINHAS ÁREAS*`, `🕒 ${now}`, '', '🧮 *TOTAL*', ..._v2SumLines('ral', V2_MY), ..._v2SumLines('rec', V2_MY)];
  for (const a of areas) {
    const name = CF_NAMES[a] || '';
    L.push('', '━━━━━━━━━━', `📍 *${a}*${name ? ` — ${name}` : ''}`, ..._v2SumLines('ral', a), ..._v2SumLines('rec', a));
  }
  return L.join('\n');
}
async function copyV2Summary(cf, btn) {
  const text = v2SummaryText(cf);
  const ok = typeof _waWrite === 'function' ? await _waWrite(text)
    : await navigator.clipboard.writeText(text).then(() => true, () => false);
  if (btn) { btn.classList.toggle('done', ok); setTimeout(() => btn.classList.remove('done'), 1500); }
  if (typeof showActionToast === 'function')
    showActionToast(ok ? `Resumo ${cf === V2_MY ? 'de Minhas áreas' : cf} copiado — cole na conversa` : 'Não foi possível copiar', ok ? 'success' : 'error');
}

function _v2CardEl(cf) {
  const s = CSS.escape(cf);
  return document.querySelector(`#main-grid [data-v2card][data-cf="${s}"], #nf-hero-kpis [data-v2card][data-cf="${s}"]`);
}
/* Atualiza os resumos abertos (após classificar ou receber notas da equipe) */
function refreshV2Summaries() {
  if (_v2React.ultimo) _v2ReactDesenhar();   /* v280: resumos abertos na faixa React (BACKUP) */
  document.querySelectorAll('#main-grid [data-v2card].v2-open, #nf-hero-kpis [data-v2card].v2-open').forEach(el => {
    const box = el.querySelector('.v2-sum');
    if (box) box.innerHTML = _v2SumHTML(el.dataset.cf);
  });
}
function toggleV2Tile(cf) {
  const set = _v2OpenSet();
  set.has(cf) ? set.delete(cf) : set.add(cf);
  _v2SaveOpen(set);
  const el = _v2CardEl(cf);
  if (!el) return;
  const open = set.has(cf);
  el.classList.toggle('v2-open', open);
  el.querySelector('[data-v2toggle]').setAttribute('aria-expanded', open);
  const box = el.querySelector('.v2-sum');
  if (open) { box.innerHTML = _v2SumHTML(cf); box.hidden = false; } else { box.hidden = true; box.innerHTML = ''; }
}

/* v69: só reúne os dados (props) e chama o componente (js/componentes/card-cf.js) */
function _v2Tile(cf, ralV, recV, mine) {
  return SirUI.cardCF({
    cf, nome: CF_NAMES[cf] || '', minha: !!mine, aberto: false,
    resumoHTML: '',
    ral: { valor: ralV, delta: _delta('ral', cf, ralV), titulo: _cfTitle('ral', cf) },
    rec: { valor: recV, delta: _delta('rec', cf, recV), titulo: _cfTitle('rec', cf) },
    qual: { valor: qualCount(cf), chave: QKEY + cf, titulo: listTitle('qual', cf) },
  });
}
document.addEventListener('click', e => {
  if (!e.target.closest) return;
  const c = e.target.closest('#main-grid [data-v2copy], #nf-hero-kpis [data-v2copy]');
  if (c) { copyV2Summary(c.closest('[data-v2card]').dataset.cf, c); return; }
  const hubBtn = e.target.closest('#main-grid [data-cf-hub], #nf-hero-kpis [data-cf-hub]');
  if (hubBtn) { if (typeof openCfHub === 'function') openCfHub(hubBtn.dataset.cfHub); return; }
  const h = e.target.closest('#main-grid [data-v2toggle], #nf-hero-kpis [data-v2toggle]');
  if (h) { toggleV2Tile(h.closest('[data-v2card]').dataset.cf); return; }
  const tile = e.target.closest('#main-grid .v2-tile[data-v2card][data-cf]');
  if (tile && !e.target.closest('button, a, input, select, .v2-cell, .v2-sum')) {
    if (typeof openCfHub === 'function') openCfHub(tile.dataset.cf);
  }
});

/* v69: só reúne os dados (props) e chama o componente (js/componentes/card-total.js) */
function _v2Kpi(label, key, ralV, recV, accent) {
  const expansivel = key === V2_MY;   /* só o card "Minhas áreas" expande */
  const aberto = expansivel && _v2OpenSet().has(V2_MY);
  return SirUI.cardTotal({
    rotulo: label, chave: key, destaque: !!accent, expansivel, aberto, idCard: V2_MY,
    resumoHTML: aberto ? _v2SumHTML(V2_MY) : '',
    ral: { valor: ralV, titulo: 'RAL · ' + label },
    rec: { valor: recV, titulo: 'REC · ' + label },
    qual: { valor: qualCount(key), chave: QKEY + key, titulo: listTitle('qual', key) },
  });
}

/* ── v280: parte 4 da migração React — faixa de totais em React, por enquanto só na BACKUP ──
   Os dados são os mesmos de _v2Kpi; o React (js/react-ilhas.js → SirReact.montarTotais) desenha o mesmo HTML
   do cartão antigo, então os temas não mudam. Sem o React (ainda baixando, erro, offline), fica o cartão antigo. */
const _v2React = { el: null, ultimo: null, pedido: false, args: null };
function _v2KpiDados(label, key, ralV, recV, accent) {
  const temHfc = typeof hfcCount === 'function' && typeof HKEY !== 'undefined';
  return {
    rotulo: label, chave: key, destaque: !!accent, expansivel: key === V2_MY,
    ral: { valor: ralV, sev: SirUI.sevTotal(ralV), titulo: 'RAL · ' + label },
    rec: { valor: recV, sev: SirUI.sevTotal(recV), titulo: 'REC · ' + label },
    qual: { valor: qualCount(key), chave: QKEY + key, titulo: listTitle('qual', key) },
    hfc: temHfc ? { valor: hfcCount(key), chave: HKEY + key, titulo: listTitle('hfc', key) } : null,
  };
}
const _v2ReactAcoes = {
  abrir: (chave, isRal, titulo) => openModal(chave, isRal, titulo),
  alternar: chave => {
    const set = _v2OpenSet();
    set.has(chave) ? set.delete(chave) : set.add(chave);
    _v2SaveOpen(set);
    _v2ReactDesenhar();
  },
  copiar: (chave, btn) => copyV2Summary(chave, btn),
  resumo: chave => _v2SumHTML(chave),
};
function _v2ReactDesenhar() {
  const el = document.querySelector('[data-sir-react="totais"]');
  if (!el || !_v2React.ultimo || !window.SirReact) return;
  if (_v2React.el && _v2React.el !== el) SirReact.desmontar(_v2React.el);   /* o painel foi redesenhado do zero */
  _v2React.el = el;
  const abertos = _v2OpenSet();
  SirReact.montarTotais(el, _v2React.ultimo.map(c => Object.assign({}, c, { aberto: abertos.has(c.chave) })), _v2ReactAcoes);
}
/* v281: parte 5 — cards de CF de cada grupo em React (mesmo HTML de componentes/card-cf.js + celula.js) */
function _v2TileDados(cf, ralV, recV, mine) {
  const temHfc = typeof hfcCount === 'function' && typeof HKEY !== 'undefined';
  return {
    cf, nome: CF_NAMES[cf] || '', minha: !!mine,
    ral: { valor: ralV, delta: _delta('ral', cf, ralV), sev: SirUI.sevCF(ralV), titulo: _cfTitle('ral', cf) },
    rec: { valor: recV, delta: _delta('rec', cf, recV), sev: SirUI.sevCF(recV), titulo: _cfTitle('rec', cf) },
    qual: { valor: qualCount(cf), chave: QKEY + cf, titulo: listTitle('qual', cf) },
    hfc: temHfc ? { valor: hfcCount(cf), chave: HKEY + cf, titulo: listTitle('hfc', cf) } : null,
    mini: typeof SirUI.miniTile === 'function' ? SirUI.miniTile(cf) : '',
  };
}
const _v2ReactTilesEls = new Map();   /* grupo → elemento .v2-tiles onde o React está montado */
function _v2ReactDesenharTiles() {
  if (!_v2React.tiles || !window.SirReact || !SirReact.montarTiles) return;
  const vistos = new Set();
  document.querySelectorAll('#main-grid [data-sir-react="tiles"]').forEach(el => {
    const rn = el.dataset.reg, lista = _v2React.tiles[rn];
    if (!lista) return;
    vistos.add(rn);
    const antes = _v2ReactTilesEls.get(rn);
    if (antes && antes !== el) SirReact.desmontar(antes);   /* grupo redesenhado do zero */
    _v2ReactTilesEls.set(rn, el);
    /* o mini-gráfico é recalculado aqui (a Lixeira pode ter chegado depois do último desenho) */
    SirReact.montarTiles(el, lista.map(c => Object.assign({}, c, { mini: typeof SirUI.miniTile === 'function' ? SirUI.miniTile(c.cf) : '' })), _v2ReactAcoes);
  });
  for (const [rn, el] of _v2ReactTilesEls) if (!vistos.has(rn)) { SirReact.desmontar(el); _v2ReactTilesEls.delete(rn); }
}
window._v2ReactDesenharTiles = _v2ReactDesenharTiles;

function _v2ReactPronto() {
  if (typeof SIR_IS_BACKUP === 'undefined' || !SIR_IS_BACKUP) return false;
  if (window.SirReact && SirReact.montarTotais) return true;
  if (!_v2React.pedido && window.SirLazy) {   /* baixa uma vez e redesenha com os últimos dados */
    _v2React.pedido = true;
    SirLazy.loadJs('js/react-ilhas.js')
      .then(() => { if (_v2React.args) renderDashboardV2.apply(null, _v2React.args); })
      .catch(e => { _v2React.pedido = false; window._sirIgnora?.(e, 'layout-v2:react'); });
  }
  return false;
}

function _buildMyAreasModalData(areas) {
  ['ral', 'rec'].forEach(tk => {
    const arr = [];
    areas.forEach(cf => { if (modalData[tk][cf]) arr.push(...modalData[tk][cf]); });
    modalData[tk]['MY_AREAS_V2'] = arr;
  });
}

function renderDashboardV2(ralRes, ralR, recRes, recR, userSavedAreas) {
  _v2React.args = Array.from(arguments);
  const usarReact = _v2ReactPronto();
  const kpiLista = [];
  const areas = Array.isArray(userSavedAreas) ? userSavedAreas : [];
  const hasMine = areas.length > 0;
  const scope = hasMine ? getV2Scope() : 'all';

  /* ── Faixa de totais ── */
  let kpiMine = '';
  if (hasMine) {
    _buildMyAreasModalData(areas);
    const fRal = getFlatCFData(ralR), fRec = getFlatCFData(recR);
    const mRal = areas.reduce((s, cf) => s + (fRal[cf] || 0), 0);
    const mRec = areas.reduce((s, cf) => s + (fRec[cf] || 0), 0);
    kpiMine = _v2Kpi('Minhas áreas', V2_MY, mRal, mRec, true);
    if (usarReact) kpiLista.push(_v2KpiDados('Minhas áreas', V2_MY, mRal, mRec, true));
  }
  let kpis;
  if (scope === 'mine') {
    /* Só as suas áreas: totais das regiões ficam ocultos */
    kpis = kpiMine;
  } else {
    kpis = _v2Kpi('Total RRE', 'ALL', ralRes.total, recRes.total, false) + kpiMine;
    for (const rn of Object.keys(REGIONS))
      kpis += _v2Kpi(rn, rn, ralR[rn].total, recR[rn].total, false);
    if (usarReact) {   /* mesma ordem do HTML antigo: Total RRE, Minhas áreas, regiões */
      const mine = kpiLista.splice(0);
      kpiLista.push(_v2KpiDados('Total RRE', 'ALL', ralRes.total, recRes.total, false), ...mine);
      for (const rn of Object.keys(REGIONS)) kpiLista.push(_v2KpiDados(rn, rn, ralR[rn].total, recR[rn].total, false));
    }
  }

  /* ── Regiões ── */
  let regions = '';
  const tilesReact = {};
  for (const [rn, cfs] of Object.entries(REGIONS)) {
    let cfKeys = Object.keys(cfs);
    if (scope === 'mine') cfKeys = cfKeys.filter(cf => areas.includes(cf));
    if (!cfKeys.length) continue;
    /* v281: na BACKUP com o React pronto, os cards de CF vão como dados (React desenha dentro de .v2-tiles) */
    const tiles = usarReact ? '' : cfKeys.map(cf =>
      _v2Tile(cf, ralR[rn].items[cf] || 0, recR[rn].items[cf] || 0, hasMine && scope === 'all' && areas.includes(cf))
    ).join('');
    if (usarReact) tilesReact[rn] = cfKeys.map(cf =>
      _v2TileDados(cf, ralR[rn].items[cf] || 0, recR[rn].items[cf] || 0, hasMine && scope === 'all' && areas.includes(cf)));
    /* Cada grupo traz o seu gráfico (RAL e REC das áreas do grupo) e o botão de encolher */
    const hasCharts = typeof _v2RegionChartsShell === 'function';
    /* v267: região sem fonte de dados (ex.: ES sem acesso no SIR) e toda zerada → aviso discreto */
    const semFonte = typeof REGIOES_SEM_FONTE !== 'undefined' && REGIOES_SEM_FONTE.includes(rn)
      && !(ralR[rn] && ralR[rn].total) && !(recR[rn] && recR[rn].total);
    regions += SirUI.grupo({
      nome: rn, qtdCFs: cfKeys.length, cardsHTML: tiles, semFonte,
      tilesAttrs: usarReact ? ` data-morph-keep data-sir-react="tiles" data-reg="${escapeHtml(rn)}"` : '',
      botaoGraficoHTML: hasCharts ? _v2RegionToggleBtn(rn) : '',
      graficosHTML: hasCharts ? _v2RegionChartsShell(rn) : '',
    });
  }

  /* v67: na primeira vez desenha tudo; depois só altera o que mudou (js/morph.js).
     A Linha do Tempo, logo abaixo, é mantida e atualizada pelo próprio código dela. */
  const grid = document.getElementById('main-grid');
  /* v280: na BACKUP com o React pronto, a faixa vem vazia com data-morph-keep e o React desenha os cartões dentro */
  const kHtml = usarReact
    ? `<div class="v2-kpis${scope === 'mine' ? ' v2-kpis-mine' : ''}" data-morph-keep data-sir-react="totais"></div>`
    : `<div class="v2-kpis${scope === 'mine' ? ' v2-kpis-mine' : ''}">${kpis}</div>`;
  const rHtml = `<div class="v2-regions">${regions}</div>`;
  const heroKpiSlot = document.getElementById('nf-hero-kpis');
  const oldK = (heroKpiSlot && heroKpiSlot.querySelector(':scope > .v2-kpis'))
    || grid.querySelector(':scope > .v2-kpis');
  const oldR = grid.querySelector(':scope > .v2-regions');
  if (oldK && oldR && typeof sirMorphEl === 'function') { sirMorphEl(oldK, kHtml); sirMorphEl(oldR, rHtml); }
  else grid.innerHTML = kHtml + rHtml;

  if (usarReact) { _v2React.ultimo = kpiLista; _v2ReactDesenhar(); _v2React.tiles = tilesReact; _v2ReactDesenharTiles(); }

  document.querySelectorAll('#main-grid .animate-num, #nf-hero-kpis .animate-num').forEach(el => {
    const v = parseInt(el.getAttribute('data-val'), 10);
    /* v271: com a tela de carregamento, o número entra girando (odometro.js) — sem a contagem 0 → valor */
    if (isFirstLoad) { if (window.SirCarregando) el.textContent = v; else { el.textContent = '0'; animateValue(el, 0, v, 700); } }
  });

  renderV2Bar();
}

/* Substitui a função global usada por onDataReady() */
renderDashboard = function (ralRes, ralR, recRes, recR, userSavedAreas) {
  applyLayoutClass();
  buildQualModalData(userSavedAreas);
  if (typeof buildHfcModalData === 'function') buildHfcModalData(userSavedAreas);   /* v102: HFC */
  if (getLayout() === 'classic')
    return _renderDashboardClassic(ralRes, ralR, recRes, recR, userSavedAreas);
  return renderDashboardV2(ralRes, ralR, recRes, recR, userSavedAreas);
};

/* ── Controles do painel ──
   Escopo (Todas as áreas / Só minhas): na barra de cima, ao lado de "SIR".
   Layout (Painel / Grafana): dentro do menu lateral (☰).
   A legenda de cores (1–5 · 6–9 · 10+) fica só dentro dos gráficos. */
function renderV2Bar() {
  const layout = getLayout();
  const hasMine = getUserSavedAreas().length > 0;
  const scope = hasMine ? getV2Scope() : 'all';

  const bar = document.getElementById('v2-bar');
  if (bar) bar.innerHTML = '';

  const hs = document.getElementById('hdr-scope');
  if (hs) {
    if (layout !== 'v2') { hs.innerHTML = ''; hs.hidden = true; }
    else {
      hs.hidden = false;
      /* v134: um botão só, que alterna entre "Todas as áreas" e "Só minhas".
         Sem áreas salvas ele não fica travado: abre "Minhas Áreas" para escolher. */
      const proximo = !hasMine ? 'Escolher minhas áreas' : scope === 'mine' ? 'Mostrar todas as áreas' : 'Mostrar só as minhas áreas';
      hs.innerHTML = `<button type="button" class="hdr-scope-opt hdr-scope-alt on" onclick="alternarV2Scope()"
          title="${proximo}" aria-label="Áreas exibidas: ${scope === 'mine' ? 'só as minhas' : 'todas'}. ${proximo}">
          <span>${scope === 'mine' ? 'Só minhas' : 'Todas as áreas'}</span><i aria-hidden="true" class="hdr-scope-ico">⇄</i></button>${_v2FavHTML()}`;
    }
  }

  const ml = document.getElementById('menu-layout');
  if (ml) {
    const opt = (val, lbl, icon) => `<button type="button" class="menu-layout-seg-opt${layout === val ? ' on' : ''}"
        aria-pressed="${layout === val}" onclick="setLayout('${val}')">
        <i data-lucide="${icon}"></i><span>${lbl}</span></button>`;
    ml.innerHTML = `<div class="menu-layout-seg-wrap"><span class="menu-layout-seg-lbl">Layout</span><div class="menu-layout-seg" role="group" aria-label="Layout do painel">
      ${opt('v2', 'Painel', 'layout-dashboard')}
      ${opt('classic', 'Grafana', 'bar-chart-3')}
    </div></div>`;
    if (typeof lucide !== 'undefined') lucide.createIcons({ nodes: Array.from(ml.querySelectorAll('[data-lucide]')) });
  }
  const mv = document.getElementById('app-menu-ver');
  if (mv) {
    mv.textContent = SIR_APP_VERSION + (SIR_IS_BACKUP ? ' · BACKUP' : '');
    mv.classList.toggle('is-backup', SIR_IS_BACKUP);
  }
}

/* v132 — Área favorita: atalho no topo que leva direto à região ou CF prioritária
   (sem rolar o painel inteiro). Escolher no seletor salva como favorita neste aparelho. */
function _v2FavHTML() {
  const fav = SirStore.get('areaFav') || '';
  const opts = Object.entries(REGIONS).map(([rn, cfs]) =>
    `<optgroup label="${escapeHtml(rn)}"><option value="reg:${escapeHtml(rn)}">${escapeHtml(rn)} (região)</option>${Object.keys(cfs).map(cf => `<option value="cf:${escapeHtml(cf)}">${escapeHtml(cf)}</option>`).join('')}</optgroup>`).join('');
  const nome = escapeHtml(fav.replace(/^(reg|cf):/, ''));
  return `<div class="hdr-fav">
      ${fav ? `<button type="button" class="hdr-fav-ir" onclick="irAreaFavorita()" title="Ir para ${nome} (favorita)" aria-label="Ir para a área favorita ${nome}">★ ${nome}</button>` : ''}
      <label class="hdr-fav-sel-wrap" title="Escolher área favorita"><span class="sr-only">Área favorita</span>
        <select class="hdr-fav-sel" onchange="escolherAreaFavorita(this)" aria-label="${fav ? 'Trocar a área favorita (atual: ' + nome + ')' : 'Escolher área favorita'}"><option value="">${fav ? 'Trocar' : '★ Favorita'}</option>${opts}</select></label>
    </div>`;
}
function escolherAreaFavorita(sel) {
  if (!sel.value) return;
  SirStore.set('areaFav', sel.value);
  renderV2Bar();
  irAreaFavorita();
}
function irAreaFavorita() {
  const fav = SirStore.get('areaFav') || ''; if (!fav) return;
  const [tipo, nome] = fav.split(':');
  const alvo = () => tipo === 'reg'
    ? document.querySelector(`#main-grid .v2-region[data-region="${CSS.escape(nome)}"]`)
    : document.querySelector(`#main-grid .v2-tile[data-cf="${CSS.escape(nome)}"]`);
  let el = alvo();
  if (!el && getV2Scope() === 'mine') { setV2Scope('all'); setTimeout(() => _v2Destacar(alvo()), 700); return; }
  _v2Destacar(el);
}
function _v2Destacar(el) {
  if (!el) { if (typeof showActionToast === 'function') showActionToast('Área favorita não está no painel', 'info'); return; }
  const reduz = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  el.scrollIntoView({ behavior: reduz ? 'auto' : 'smooth', block: 'center' });
  el.classList.remove('v2-fav-pulso'); void el.offsetWidth; el.classList.add('v2-fav-pulso');
  setTimeout(() => el.classList.remove('v2-fav-pulso'), 2200);
}

function _rerender() {
  if (typeof resetForReload === 'function') resetForReload();
  /* v249: troca de escopo/layout redesenha na hora com os dados já recebidos */
  if (typeof reprocessarLocal === 'function' && reprocessarLocal(getUserSavedAreas())) return;
  loadAll(getUserSavedAreas());
}

function setV2Scope(s) { SirStore.set('scope', s); _rerender(); }
function alternarV2Scope() {
  if (!getUserSavedAreas().length) {
    if (typeof openSettings === 'function') openSettings();
    if (typeof showActionToast === 'function') showActionToast('Escolha suas áreas para usar "Só minhas"', 'info');
    return;
  }
  setV2Scope(getV2Scope() === 'mine' ? 'all' : 'mine');
}
function setLayout(l) { SirStore.set('layout', l); applyLayoutClass(); _rerender(); }

function applyLayoutClass() {
  document.body.classList.toggle('layout-v2', getLayout() === 'v2');
}

/* Versão do app (aparece no rodapé — útil para conferir se o celular atualizou) */
const SIR_APP_VERSION = 'v286';
/* v70: mesma base de código nas duas versões; a de testes fica na pasta /backup/ */
const SIR_IS_BACKUP = /\/backup\//.test(location.pathname);

/* Garante os botões originais ocultos e mantém a Lixeira como última função da lista do menu. */
function _addAreasToToolGrid() {
  document.querySelector('#header-action-btns')?.closest('.header-actions')?.classList.add('has-tool-areas');
  const menuBody = document.querySelector('#app-menu .app-menu-body');
  if (!menuBody) return;
  let wrap = document.getElementById('menu-lixeira-wrap');
  if (!wrap) {
    wrap = document.createElement('div');
    wrap.id = 'menu-lixeira-wrap';
    wrap.className = 'menu-lixeira-wrap';
    const t = document.createElement('button');
    t.className = 'menu-layout-opt tool-trash-btn';
    t.type = 'button';
    t.title = 'Lixeira — tickets que saíram da tela';
    t.setAttribute('aria-label', 'Lixeira');
    t.addEventListener('click', () => openTrash());
    t.innerHTML = '<i data-lucide="trash-2"></i><span>Lixeira</span><b class="trash-count" hidden></b>';
    wrap.appendChild(t);
    menuBody.appendChild(wrap);
    if (typeof lucide !== 'undefined') lucide.createIcons({ nodes: [t.querySelector('[data-lucide]')] });
  } else if (menuBody.lastElementChild !== wrap) {
    menuBody.appendChild(wrap);
  }
  if (typeof updateTrashBadge === 'function') updateTrashBadge();
}

/* O app sempre abre no topo, com os botões à vista */
try { if ('scrollRestoration' in history) history.scrollRestoration = 'manual'; } catch (e) { window._sirIgnora?.(e, 'layout-v2:425'); }
window.addEventListener('load', () => window.scrollTo(0, 0));

document.addEventListener('DOMContentLoaded', () => {
  applyLayoutClass(); renderV2Bar();

  /* Resumos abertos acompanham as classificações (sua e da equipe) */
  if (typeof persistTicketState === 'function') {
    const _pts = persistTicketState;
    persistTicketState = function () { const r = _pts.apply(this, arguments); setTimeout(refreshV2Summaries, 0); return r; };
  }
  if (typeof pullSharedNotes === 'function') {
    const _psn = pullSharedNotes;
    pullSharedNotes = function () { return Promise.resolve(_psn.apply(this, arguments)).finally(refreshV2Summaries); };
  }

  if (typeof renderToolbarButtons === 'function') {
    const _rtbOrig = renderToolbarButtons;
    renderToolbarButtons = function () { const r = _rtbOrig.apply(this, arguments); _addAreasToToolGrid(); return r; };
  }
  _addAreasToToolGrid();

  const footer = document.querySelector('.page-footer');
  if (footer && !document.getElementById('app-version')) {
    const v = document.createElement('span');
    v.id = 'app-version'; v.textContent = 'SIR ' + SIR_APP_VERSION;
    if (SIR_IS_BACKUP) v.insertAdjacentHTML('beforeend', ' <b class="sir-backup-tag" title="Versão backup — onde as mudanças são testadas antes de ir para a principal">BACKUP</b>');
    footer.insertBefore(v, footer.lastElementChild);
  }
});
;/* ── js/charts-v2.js ── */
/* ══════════════════════════════════════════════════════════════
   Gráficos do layout novo — um par (RAL e REC) dentro de cada grupo
   de áreas (ES, Interior, Capital)
   - Mostra as áreas daquele grupo; em "Só minhas áreas", só as áreas
     selecionadas de cada grupo.
   - Cada coluna segue a mesma regra de cor dos cards, pela quantidade:
     1–5 verde · 6–9 amarelo · 10+ vermelho (legenda em cada gráfico).
   - Cada grupo tem o seu botão "Encolher / Expandir" o gráfico; a
     escolha fica salva neste aparelho ('sir_charts_groups').
   - Tocar numa coluna abre a lista daquela área.
   Desenho próprio em SVG (sem biblioteca externa → funciona offline).
   ══════════════════════════════════════════════════════════════ */

function _chartsGroups() { return SirStore.get('chartGroups'); }   /* v67: via SirStore */
function chartsCollapsed(rn) {
  const g = _chartsGroups();
  if (rn in g) return !!g[rn];
  return SirStore.get('chartsAllClosed') === '1';
}
/* Cor da coluna pela quantidade — mesma regra dos cards (_sev) */
function _v2ChartSev(v) { return v >= 10 ? 'crit' : v >= 6 ? 'warn' : 'ok'; }
let _v2ChartData = null;

function _v2ChartAreas(ralR, recR) {
  const areas = getUserSavedAreas();
  const scope = areas.length ? getV2Scope() : 'all';
  const out = [];
  for (const [rn, cfs] of Object.entries(REGIONS)) {
    for (const cf of Object.keys(cfs)) {
      if (scope === 'mine' && !areas.includes(cf)) continue;
      out.push({ rn, cf, ral: ralR[rn].items[cf] || 0, rec: recR[rn].items[cf] || 0, mine: areas.includes(cf) && scope === 'all' });
    }
  }
  return out;
}


/* ── Barra em 3D (frente com degradê + lateral escura + tampa clara) ──
   x = esquerda da frente · w = largura · top/base = y do topo e da base
   fillId = id do degradê da frente · col = cor (CSS) · d = profundidade */
function _bar3D(x, w, top, base, fillId, col, d, opt) {
  opt = opt || {};
  const h = Math.max(0, base - top);
  if (h <= 0) return '';
  const f = n => n.toFixed(1), cls = opt.cls ? ` class="${opt.cls}"` : '';
  const side = `M${f(x + w)} ${f(base)} L${f(x + w + d)} ${f(base - d)} L${f(x + w + d)} ${f(top - d)} L${f(x + w)} ${f(top)} Z`;
  const cap  = `M${f(x)} ${f(top)} L${f(x + d)} ${f(top - d)} L${f(x + w + d)} ${f(top - d)} L${f(x + w)} ${f(top)} Z`;
  return `<g${cls}>
    <path d="${side}" style="fill:${col}" fill-opacity=".9"/><path d="${side}" fill="#000" fill-opacity=".42"/>
    <rect x="${f(x)}" y="${f(top)}" width="${f(w)}" height="${f(h)}" fill="url(#${fillId})" style="stroke:${col}" stroke-opacity=".7" stroke-width=".8"/>
    ${opt.shineId ? `<rect x="${f(x)}" y="${f(top)}" width="${f(w)}" height="${f(h)}" fill="url(#${opt.shineId})" pointer-events="none"/>` : ''}
    ${opt.noCap ? '' : `<path d="${cap}" style="fill:${col}"/><path d="${cap}" fill="#fff" fill-opacity=".38"/>`}
  </g>`;
}
/* Degradê de "brilho" lateral (dá volume à frente da barra) */
function _shineDef(id) {
  return `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0%" stop-color="#fff" stop-opacity=".05"/><stop offset="28%" stop-color="#fff" stop-opacity=".28"/>
    <stop offset="55%" stop-color="#fff" stop-opacity="0"/><stop offset="100%" stop-color="#000" stop-opacity=".28"/></linearGradient>`;
}
/* Degradê vertical leve de uma cor */
function _vGradDef(id, col, a1, a2) {
  return `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" style="stop-color:${col}" stop-opacity="${a1}"/><stop offset="100%" style="stop-color:${col}" stop-opacity="${a2}"/></linearGradient>`;
}

/* Topo do eixo Y em número "redondo" (4 faixas iguais) */
function _niceMax(v) {
  if (v <= 4) return 4;
  const raw = v / 4, p = Math.pow(10, Math.floor(Math.log10(raw)));
  const m = [1, 2, 2.5, 5, 10].find(m => m * p >= raw);
  return m * p * 4;
}

/* v132 — celular (gráfico estreito): barras deitadas, uma linha por área,
   nome à esquerda sem inclinar e o número no fim da barra. Grade vertical sutil. */
function _v2ChartSVGH(tk, rows, width, uid) {
  const W = Math.max(240, Math.round(width));
  const rowH = 30, padL = 46, padR = 34, padT = 18, padB = 8;
  const n = rows.length, H = padT + padB + rowH * Math.max(1, n);
  const max = _niceMax(Math.max(1, ...rows.map(r => r[tk])));
  const iw = W - padL - padR, x = v => padL + (v / max) * iw, bh = 16;
  const id = 'gh' + tk + (uid || '');
  let g = `<defs>${['ok', 'warn', 'crit'].map(sv => `<linearGradient id="${id + sv}" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" style="stop-color:var(--v2-${sv})" stop-opacity=".62"/><stop offset="100%" style="stop-color:var(--v2-${sv})" stop-opacity="1"/></linearGradient>`).join('')}</defs>`;
  for (let k = 0; k <= 4; k++) {
    const v = (max / 4) * k, xx = x(v);
    g += `<line class="g-grid" x1="${xx.toFixed(1)}" x2="${xx.toFixed(1)}" y1="${padT - 4}" y2="${H - padB}" stroke-dasharray="${k ? '3 4' : ''}" opacity="${k ? .4 : .9}"/>`;
    g += `<text class="g-axis" x="${xx.toFixed(1)}" y="${padT - 7}" text-anchor="middle">${Math.round(v * 10) / 10}</text>`;
  }
  rows.forEach((r, i) => {
    const v = r[tk], cy = padT + rowH * i + rowH / 2, sv = _v2ChartSev(v), col = `var(--v2-${sv})`;
    const label = `${tk.toUpperCase()} ${r.cf}: ${v}`, w = Math.max(0, x(v) - padL);
    g += `<g class="g-col" data-chart-cf="${escapeHtml(r.cf)}" data-chart-tk="${tk}" role="button" tabindex="0" aria-label="${label}">
      <title>${label} — toque para abrir a lista</title>
      <rect class="g-hit" x="0" y="${(cy - rowH / 2).toFixed(1)}" width="${W}" height="${rowH}"/>
      <text class="g-x${r.mine ? ' mine' : ''}" x="${padL - 8}" y="${(cy + 4).toFixed(1)}" text-anchor="end">${escapeHtml(r.cf)}</text>
      ${v ? `<rect class="g-bar" x="${padL}" y="${(cy - bh / 2).toFixed(1)}" width="${w.toFixed(1)}" height="${bh}" rx="4" fill="url(#${id + sv})"/>
        <text class="g-val" x="${(padL + w + 6).toFixed(1)}" y="${(cy + 4).toFixed(1)}" style="fill:${col}">${v}</text>`
        : `<line class="g-zero" x1="${padL}" x2="${padL + 8}" y1="${cy}" y2="${cy}" stroke-width="2"/><text class="g-val g-val-zero" x="${padL + 14}" y="${(cy + 4).toFixed(1)}">0</text>`}
    </g>`;
  });
  return `<svg class="v2-chart-svg v2-chart-h" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="group" aria-label="${tk.toUpperCase()} por área">${g}</svg>`;
}

function _v2ChartSVG(tk, rows, width, uid) {
  if (width < 420 && rows.length > 4) return _v2ChartSVGH(tk, rows, width, uid);   /* v132: celular */
  const W = Math.max(260, Math.round(width));
  /* Pouco espaço por área (celular) → nomes inclinados, todos visíveis */
  const tilt = rows.length && (W - 40) / rows.length < 26;
  const H = 172, padL = 30, padR = 10, padT = 24, padB = tilt ? 36 : 26;
  const vals = rows.map(r => r[tk]);
  const max = _niceMax(Math.max(1, ...vals));
  const n = rows.length;
  const iw = W - padL - padR, ih = H - padT - padB;
  const band = n ? iw / n : iw;                                   /* espaço de cada área */
  const x = i => padL + band * (i + 0.5);                          /* centro da coluna */
  const dep = Math.max(3, Math.min(8, band * 0.12));               /* profundidade 3D */
  const bw = Math.max(6, Math.min(34, band * 0.62 - dep));         /* largura da coluna */
  const y = v => padT + ih - (v / max) * ih;
  const id = 'g' + tk + (uid || '');

  /* Um degradê leve por faixa de quantidade (verde, amarelo, vermelho) + brilho 3D */
  let g = `<defs>${['ok', 'warn', 'crit'].map(sv => _vGradDef(id + sv, `var(--v2-${sv})`, 1, .62)).join('')}${_shineDef(id + 'sh')}</defs>`;
  /* linhas de grade + eixo Y */
  for (let k = 0; k <= 4; k++) {
    const v = (max / 4) * k, yy = y(v);
    g += `<line class="g-grid" x1="${padL}" x2="${W - padR}" y1="${yy}" y2="${yy}" stroke-dasharray="${k ? '3 4' : ''}" opacity="${k ? .55 : .9}"/>`;
    g += `<text class="g-axis" x="${padL - 6}" y="${yy + 3.5}" text-anchor="end">${Math.round(v * 10) / 10}</text>`;
  }
  /* rótulos do eixo X: todos; inclinados quando falta espaço */
  rows.forEach((r, i) => {
    const t = escapeHtml(r.cf), cls = `g-x${r.mine ? ' mine' : ''}`;
    g += tilt
      ? `<text class="${cls}" x="${x(i)}" y="${H - padB + 12}" text-anchor="end" transform="rotate(-50 ${x(i)} ${H - padB + 12})" style="font-size:9px">${t}</text>`
      : `<text class="${cls}" x="${x(i)}" y="${H - 8}" text-anchor="middle">${t}</text>`;
  });
  if (n) {
    const y0 = y(0);
    rows.forEach((r, i) => {
      const v = r[tk], cx = x(i), top = y(v), h = Math.max(0, y0 - top);
      const sv = _v2ChartSev(v), col = `var(--v2-${sv})`;
      const label = `${tk.toUpperCase()} ${r.cf}: ${v}`;
      /* coluna em 3D */
      const bar = h > 0
        ? _bar3D(cx - (bw + dep) / 2, bw, top, y0, id + sv, col, dep, { cls: 'g-bar', shineId: id + 'sh' })
        : `<line class="g-zero" x1="${cx - bw / 2}" x2="${cx + bw / 2}" y1="${y0 - 0.5}" y2="${y0 - 0.5}" stroke-width="2"/>`;
      g += `<g class="g-col" data-chart-cf="${escapeHtml(r.cf)}" data-chart-tk="${tk}" role="button" tabindex="0" aria-label="${label}">
        <title>${label} — toque para abrir a lista</title>
        <rect class="g-hit" x="${(cx - band / 2).toFixed(1)}" y="${padT - 8}" width="${band.toFixed(1)}" height="${ih + 8}"/>
        ${bar}
        ${v ? `<text class="g-val" x="${cx}" y="${top - dep - 5}" text-anchor="middle" style="fill:${col}">${v}</text>` : ''}
      </g>`;
    });
  }
  return `<svg class="v2-chart-svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" preserveAspectRatio="xMidYMid meet" role="group" aria-label="${tk.toUpperCase()} por área">${g}</svg>`;
}

function renderV2Charts() {
  if (!_v2ChartData) return;
  document.querySelectorAll('#main-grid .v2-reg-charts').forEach((box, gi) => {
    const rn = box.dataset.regCharts;
    if (chartsCollapsed(rn)) return;             /* encolhido: nada para desenhar */
    const rows = _v2ChartData.filter(r => r.rn === rn);
    box.querySelectorAll('.v2-chart').forEach(card => {
      const tk = card.dataset.tk;
      const holder = card.querySelector('.v2-chart-body');
      const w = holder.clientWidth || 320;
      holder.innerHTML = rows.length ? _v2ChartSVG(tk, rows, w, gi) : '<div class="v2-chart-empty">Nenhuma área para mostrar</div>';
      const tot = rows.reduce((s, r) => s + r[tk], 0);
      card.querySelector('.v2-chart-sub').textContent = `${tot} no total · ${rows.length} área${rows.length === 1 ? '' : 's'}`;
    });
  });
}

/* Gráficos de um grupo (ficam logo abaixo dos cards das áreas do grupo) */
function _v2RegionChartsShell(rn) {
  const c = chartsCollapsed(rn), name = escapeHtml(rn);
  const legend = `<span class="v2-legend v2-chart-legend" aria-label="Cores por quantidade">
      <span><i class="v2-dot v2-dot-ok"></i>1–5</span><span><i class="v2-dot v2-dot-warn"></i>6–9</span><span><i class="v2-dot v2-dot-crit"></i>10+</span></span>`;
  const card = (tk, title) => `<div class="v2-chart" data-tk="${tk}" data-morph-keep><div class="v2-chart-head"><span class="v2-chart-title">${title} · ${name}</span>${legend}<span class="v2-chart-sub"></span></div><div class="v2-chart-body"></div></div>`;
  return `<div class="v2-charts v2-reg-charts" data-reg-charts="${name}"${c ? ' hidden' : ''}>
      ${card('ral', 'RAL por área')}
      ${card('rec', 'REC por área')}
    </div>`;
}
function _v2ChartsToggleLabel(collapsed) { return collapsed ? 'Mostrar gráfico' : 'Esconder gráfico'; }
function _v2RegionToggleBtn(rn) {
  const c = chartsCollapsed(rn), name = escapeHtml(rn);
  return `<button type="button" class="v2-charts-toggle v2-charts-icon${c ? '' : ' on'}" data-reg-toggle="${name}" aria-expanded="${!c}" aria-label="${_v2ChartsToggleLabel(c)} do grupo ${name}" title="${_v2ChartsToggleLabel(c)} do grupo ${name}"><span aria-hidden="true">📊</span></button>`;
}

/* Encolhe ou expande o gráfico de um grupo */
function toggleV2Charts(rn) {
  const c = !chartsCollapsed(rn);
  SirStore.update('chartGroups', g => ({ ...g, [rn]: c }));
  const sec = [...document.querySelectorAll('#main-grid .v2-region')].find(s => s.dataset.region === rn);
  if (!sec) return;
  const box = sec.querySelector('.v2-reg-charts'), btn = sec.querySelector('[data-reg-toggle]');
  if (box) box.hidden = c;
  if (btn) {
    const t = `${_v2ChartsToggleLabel(c)} do grupo ${rn}`;
    btn.classList.toggle('on', !c); btn.setAttribute('aria-expanded', String(!c));
    btn.setAttribute('aria-label', t); btn.title = t;
  }
  if (!c) renderV2Charts();
}
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-reg-toggle]'); if (b) toggleV2Charts(b.dataset.regToggle); });

/* Desenha os gráficos sempre que o painel (layout novo) é redesenhado */
if (typeof renderDashboardV2 === 'function') {
  const _rdv2 = renderDashboardV2;
  renderDashboardV2 = function (ralRes, ralR, recRes, recR, userSavedAreas) {
    const r = _rdv2.apply(this, arguments);
    try {
      _v2ChartData = _v2ChartAreas(ralR, recR);
      renderV2Charts();
    } catch (e) { console.warn('gráficos', e); }
    return r;
  };
}

/* Tocar num ponto → abre a lista daquela área */
function _openChartPoint(el) {
  const cf = el.dataset.chartCf, isRal = el.dataset.chartTk === 'ral';
  openModal(cf, isRal, (typeof _cfTitle === 'function') ? _cfTitle(isRal ? 'ral' : 'rec', cf) : cf);
}
document.addEventListener('click', e => { const el = e.target.closest && e.target.closest('[data-chart-cf]'); if (el) _openChartPoint(el); });
document.addEventListener('keydown', e => { if (e.key !== 'Enter') return; const el = e.target.closest && e.target.closest('[data-chart-cf]'); if (el) _openChartPoint(el); });

/* Redesenha ao mudar o tamanho da tela (girar o celular, janela dividida etc.) */
let _v2ChartRz = 0;
window.addEventListener('resize', () => { clearTimeout(_v2ChartRz); _v2ChartRz = setTimeout(renderV2Charts, 150); });
;/* ── js/timeline.js ── */
/* ══════════════════════════════════════════════════════════════
   LINHA DO TEMPO (RAL / REC) — um gráfico só, no fim do painel
   (abaixo de todos os grupos de áreas)  — v53: por hora do dia
   - Eixo X: as 24 horas do dia, de 00h até 23:59 (hora de abertura).
   - Eixo Y: volume de tickets abertos naquela hora.
   - Cada coluna empilha: ciano = aberto nas últimas 24h ·
     laranja = aberto há mais de 24h (dias anteriores).
   - A coluna da hora atual fica destacada (etiqueta "agora"); a faixa
     leve vai até o relógio — as colunas depois dela (≤ 24h) são de ontem.
   - Dois cartões no topo: dentro de 24h e mais de 24h (quantidade e %).
   - Escolhas: RAL ou REC · Todas, ≤ 24h ou > 24h · área: todas (completo),
     minhas áreas, um grupo (ES / Interior / Capital) ou um CF só.
     Ficam salvas neste aparelho, junto com o Recolher / Expandir.
   - Tocar numa coluna abre a lista dos tickets daquela hora.
   Desenho próprio em SVG (sem biblioteca externa → funciona offline).
   ══════════════════════════════════════════════════════════════ */

const TL_KEY = 'PAINEL';
const TL_PAD_L = 32, TL_PAD_R = 16;   /* margens do gráfico (usadas também na rolagem) */
const TL_HOURS = Array.from({ length: 24 }, (_, h) => h);
const _tlHH = h => String(h).padStart(2, '0');

function _tlAll() { return SirStore.get('timeline'); }   /* v67: via SirStore */
function _tlOpts(rn) {
  const o = _tlAll()[rn] || {};
  return { tk: o.tk === 'rec' ? 'rec' : 'ral', win: ['le', 'gt'].includes(o.win) ? o.win : 'all', area: o.area || 'ALL', closed: !!o.closed };
}
function _tlSave(rn, p) {
  const all = _tlAll(), o = { ..._tlOpts(rn), ...p };
  all[rn] = o;
  SirStore.set('timeline', all);
  return o;
}

/* Áreas de cada escolha: ALL (todas), MINE (minhas), G:<grupo> ou um CF */
const _tlAllCfs = () => Object.values(REGIONS).flatMap(c => Object.keys(c));
function _tlAreaCfs(area) {
  if (area === 'MINE') return getUserSavedAreas();
  if (String(area).startsWith('G:')) return Object.keys(REGIONS[area.slice(2)] || {});
  if (area && area !== 'ALL') return [area];
  return _tlAllCfs();
}
function _tlArea(rn, o) {
  const a = o.area || 'ALL';
  if (a === 'MINE') return getUserSavedAreas().length ? a : 'ALL';
  if (a.startsWith('G:')) return REGIONS[a.slice(2)] ? a : 'ALL';
  return a === 'ALL' || _tlAllCfs().includes(a) ? a : 'ALL';
}
function _tlAreaName(area) {
  if (area === 'ALL') return 'Todas as áreas';
  if (area === 'MINE') return 'Minhas áreas';
  if (area.startsWith('G:')) return area.slice(2);
  return area;
}
function _tlItems(tk, rn, area) {
  const md = (modalData && modalData[tk]) || {};
  return _tlAreaCfs(area).flatMap(cf => md[cf] || []);
}

/* Separa os tickets pela hora de abertura (0–23) e pelo tempo decorrido (≤ 24h / > 24h) */
function _tlData(tk, rn, area) {
  const now = Date.now(), b = {};
  TL_HOURS.forEach(h => b[h] = { le: [], gt: [] });
  let semData = 0, le = 0, gt = 0;
  for (const it of _tlItems(tk, rn, area)) {
    const t = parseAbertura(it.abertura);
    if (!t) { semData++; continue; }
    const hr = new Date(t).getHours(), old = (now - t) / 3600000 > 24;
    b[hr][old ? 'gt' : 'le'].push(it);
    old ? gt++ : le++;
  }
  return { b, le, gt, total: le + gt, semData };
}
function _tlHourItems(d, h, win) {
  const c = d.b[h];
  return win === 'le' ? c.le : win === 'gt' ? c.gt : c.le.concat(c.gt);
}

/* v78: barras planas empilhadas (sem 3D), laranja para "> 24h", coluna da hora atual
   destacada e animação de entrada (só quando .tl-anim está na seção) */
/* v79: cores da Linha do Tempo vêm de --tl-le / --tl-gt (ajustes.css), mais escuras nos temas claros */
function _tlBarPath(x, w, top, bot, r) {
  const h = bot - top; if (h <= 0) return '';
  r = Math.max(0, Math.min(r, w / 2, h));
  return `M${x.toFixed(1)} ${bot.toFixed(1)}V${(top + r).toFixed(1)}Q${x.toFixed(1)} ${top.toFixed(1)} ${(x + r).toFixed(1)} ${top.toFixed(1)}` +
    `H${(x + w - r).toFixed(1)}Q${(x + w).toFixed(1)} ${top.toFixed(1)} ${(x + w).toFixed(1)} ${(top + r).toFixed(1)}V${bot.toFixed(1)}Z`;
}
function _tlSVG(tk, d, win, width, uid, geo) {
  const W = Math.max(300, Math.round(width));
  const H = 236, padL = TL_PAD_L, padR = TL_PAD_R, padT = 40, padB = 42;
  const iw = W - padL - padR, ih = H - padT - padB, band = iw / 24;
  const showLe = win !== 'gt', showGt = win !== 'le';
  const vLe = h => showLe ? d.b[h].le.length : 0, vGt = h => showGt ? d.b[h].gt.length : 0;
  const max = _niceMax(Math.max(1, ...TL_HOURS.map(h => vLe(h) + vGt(h))));
  if (geo) Object.assign(geo, { max, H, padT, ih });
  const xL = h => padL + band * h;
  const y = v => padT + ih - (v / max) * ih, y0 = y(0);
  const bw = Math.max(4, Math.min(28, band * 0.66));
  const step = band >= 30 ? 1 : band >= 15 ? 2 : band >= 10 ? 3 : 6;
  const nd = new Date(), curH = nd.getHours(), nowH = curH + nd.getMinutes() / 60, xNow = padL + band * nowH;

  let g = `<defs><linearGradient id="tl-now${uid}" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" style="stop-color:var(--tl-le)" stop-opacity="0"/><stop offset="100%" style="stop-color:var(--tl-le)" stop-opacity=".07"/></linearGradient></defs>`;
  /* faixa leve de "hoje até agora" (as colunas depois dela são de ontem) */
  g += `<rect x="${padL}" y="${padT - 6}" width="${(xNow - padL).toFixed(1)}" height="${(ih + 6).toFixed(1)}" fill="url(#tl-now${uid})" pointer-events="none"/>`;
  /* coluna da hora atual */
  g += `<rect class="tl-cur-bg" x="${(xL(curH) + 1).toFixed(1)}" y="${padT - 8}" width="${(band - 2).toFixed(1)}" height="${(ih + 8).toFixed(1)}" rx="6" pointer-events="none"/>`;

  /* grade + eixo Y */
  for (let k = 0; k <= 4; k++) {
    const v = (max / 4) * k, yy = y(v);
    g += `<line class="g-grid" x1="${padL}" x2="${W - padR}" y1="${yy}" y2="${yy}" stroke-dasharray="${k ? '3 4' : ''}" opacity="${k ? .4 : .9}"/>`;
    g += `<text class="g-axis" x="${padL - 6}" y="${yy + 3.5}" text-anchor="end">${Math.round(v * 10) / 10}</text>`;
  }
  /* eixo X */
  TL_HOURS.forEach(h => {
    if (h % step) return;
    g += `<text class="g-x${h === curH ? ' tl-x-cur' : ''}" x="${(xL(h) + band / 2).toFixed(1)}" y="${y0 + 17}" text-anchor="middle">${_tlHH(h)}h</text>`;
  });
  g += `<text class="g-axis tl-ax-t" x="${padL + iw / 2}" y="${H - 6}" text-anchor="middle">hora de abertura</text>`;

  /* v132: hora de pico em destaque (faixa + etiqueta "pico") */
  let picoH = -1, picoV = 0;
  TL_HOURS.forEach(h => { const t = vLe(h) + vGt(h); if (t > picoV) { picoV = t; picoH = h; } });
  if (picoH >= 0) g += `<rect class="tl-pico-bg" x="${(xL(picoH) + 1).toFixed(1)}" y="${padT - 8}" width="${(band - 2).toFixed(1)}" height="${(ih + 8).toFixed(1)}" rx="6" pointer-events="none"/>`;

  /* colunas: ≤ 24h embaixo, > 24h em cima, 2px de respiro entre as duas */
  TL_HOURS.forEach(h => {
    const a = vLe(h), bq = vGt(h), tot = a + bq, cx = xL(h) + band / 2, x0 = cx - bw / 2;
    const tA = y(a), gap = a && bq ? 2 : 0;
    const tT = bq ? Math.min(y(tot), tA - gap - 2) : y(tot);   /* v79: laranja nunca some (mín. 2px) */
    const dl = (h * 0.035).toFixed(3);
    let bar = '';
    if (a) bar += `<path class="tl-seg-le" style="animation-delay:${dl}s" d="${_tlBarPath(x0, bw, tA, y0, bq ? 0 : 3.5)}"/>`;
    if (bq) bar += `<path class="tl-seg-gt" style="animation-delay:${(+dl + .25).toFixed(3)}s" d="${_tlBarPath(x0, bw, tT, tA - gap, 3.5)}"/>`;
    if (!tot) bar = `<line class="g-zero" x1="${(cx - bw / 2).toFixed(1)}" x2="${(cx + bw / 2).toFixed(1)}" y1="${y0 - 0.5}" y2="${y0 - 0.5}" stroke-width="2"/>`;
    const lbl = `${tk.toUpperCase()} ${_tlHH(h)}:00–${_tlHH(h)}:59`;
    const det = [showLe ? `${a} nas últimas 24h` : '', showGt ? `${bq} há mais de 24h` : ''].filter(Boolean).join(', ');
    g += `<g class="g-col tl-col${h === curH ? ' tl-cur' : ''}${h === picoH ? ' tl-pico' : ''}" data-tl-bucket="${h}" data-le="${a}" data-gt="${bq}" data-win="${win}" role="button" tabindex="0" aria-label="${lbl}: ${tot} (${det})${h === picoH ? ' — hora de pico' : ''}">
      <rect class="g-hit" x="${xL(h).toFixed(1)}" y="${padT - 8}" width="${band.toFixed(1)}" height="${ih + 8}"/>
      <g class="tl-stack">${bar}</g>
      ${tot ? `<text class="g-val tl-val" x="${cx.toFixed(1)}" y="${(tT - 6).toFixed(1)}" text-anchor="middle" style="animation-delay:${(+dl + .5).toFixed(3)}s">${tot}</text>` : ''}
    </g>`;
  });

  if (picoH >= 0 && picoH !== curH) {
    const px = Math.min(Math.max(xL(picoH) + band / 2, padL + 18), W - padR - 18);
    g += `<g class="tl-pico-tag" pointer-events="none"><rect x="${(px - 18).toFixed(1)}" y="${padT - 38}" width="36" height="16" rx="8"/><text x="${px.toFixed(1)}" y="${padT - 26.5}" text-anchor="middle">pico</text></g>`;
  }
  /* etiqueta "agora" sobre a coluna da hora atual */
  const hm = `${_tlHH(curH)}:${_tlHH(nd.getMinutes())}`;
  const lx = Math.min(Math.max(xL(curH) + band / 2, padL + 30), W - padR - 30);
  g += `<g class="tl-now-tag"><rect x="${(lx - 34).toFixed(1)}" y="${padT - 38}" width="68" height="18" rx="9"/>
    <text x="${lx.toFixed(1)}" y="${padT - 25}" text-anchor="middle">agora ${hm}</text></g>`;

  return `<svg class="v2-chart-svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Linha do tempo ${tk.toUpperCase()} por hora de abertura">${g}</svg>`;
}

function _tlShellHTML(rn) {
  const o = _tlOpts(rn);
  return `<section class="v2-timeline${o.closed ? ' tl-closed' : ''}" data-tl-reg="${escapeHtml(rn)}">
    <div class="tl-head">
      <div class="tl-title-wrap">
        <span class="tl-dot"></span>
        <div><div class="tl-title"></div><div class="tl-sub">Volume por hora de abertura (00h–23:59) · <i class="tl-key tl-key-le"></i>≤ 24h <i class="tl-key tl-key-gt"></i>&gt; 24h</div></div>
      </div>
      <div class="tl-ctrls">
        <div class="tl-seg" data-tl-set="tk"><button type="button" data-v="ral">RAL</button><button type="button" data-v="rec">REC</button></div>
        <div class="tl-seg" data-tl-set="win"><button type="button" data-v="all">Todas</button><button type="button" data-v="le">≤ 24h</button><button type="button" data-v="gt">&gt; 24h</button></div>
        <select class="tl-area" aria-label="Área"></select>
        <span class="tl-pill"></span>
      </div>
      <button type="button" class="v2-charts-toggle tl-toggle" aria-expanded="${!o.closed}" title="Recolher ou expandir a Linha do Tempo">${o.closed ? '▸ Expandir' : '▾ Recolher'}</button>
    </div>
    <div class="tl-body"${o.closed ? ' hidden' : ''}>
      <div class="tl-cards">
        <div class="tl-card tl-le"><div class="tl-card-top"><span>Dentro de 24h (≤ 24h)</span><b></b></div><div class="tl-track"><i></i></div></div>
        <div class="tl-card tl-gt"><div class="tl-card-top"><span>Mais de 24h (&gt; 24h)</span><b></b></div><div class="tl-track"><i></i></div></div>
        <div class="tl-card tl-peak"><div class="tl-card-top"><span>Hora de pico</span></div><b class="tl-peak-v"></b></div>
      </div>
      <div class="tl-chart"></div>
      <div class="tl-note"></div>
    </div>
  </section>`;
}

function renderTimeline() {
  document.querySelectorAll('.v2-timeline[data-tl-reg]').forEach(sec => _tlRenderOne(sec, sec.dataset.tlReg));
}
function _tlRenderOne(sec, uid) {
  if (!modalData || !modalData.ral) return;
  const rn = sec.dataset.tlReg, o = _tlOpts(rn), tk = o.tk, area = _tlArea(rn, o);
  const T = tk.toUpperCase();
  sec.querySelector('.tl-title').textContent = `Linha do Tempo · ${T}${area === 'ALL' ? '' : ' · ' + _tlAreaName(area)}`;
  sec.querySelectorAll('.tl-seg').forEach(s => s.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.v === o[s.dataset.tlSet])));

  /* áreas: todas, minhas, grupos e cada CF */
  const sel = sec.querySelector('.tl-area'), mine = getUserSavedAreas(), all = _tlAllCfs();
  const cfOpt = cf => `<option value="${escapeHtml(cf)}">${escapeHtml(cf)}${CF_NAMES[cf] ? ' — ' + escapeHtml(CF_NAMES[cf]) : ''}</option>`;
  const opts = `<option value="ALL">Todas as áreas (${all.length} CFs)</option>` +
    (mine.length ? `<option value="MINE">Minhas áreas (${mine.length} CF${mine.length > 1 ? 's' : ''})</option>` : '') +
    `<optgroup label="Grupos">${Object.entries(REGIONS).map(([g, c]) => `<option value="G:${escapeHtml(g)}">${escapeHtml(g)} (${Object.keys(c).length} CFs)</option>`).join('')}</optgroup>` +
    Object.entries(REGIONS).map(([g, c]) => `<optgroup label="${escapeHtml(g)}">${Object.keys(c).map(cfOpt).join('')}</optgroup>`).join('');
  /* v67: só refaz a lista se mudou (não fecha o menu aberto a cada atualização) */
  if (sel._opts !== opts) { sel.innerHTML = opts; sel._opts = opts; }
  if (sel.value !== area) sel.value = area;

  const d = _tlData(tk, rn, area);
  sec.querySelector('.tl-pill').innerHTML = `<b>${d.total}</b> ${tk === 'ral' ? 'RALs de falha' : 'RECs'}`;
  const pct = v => d.total ? Math.round(v / d.total * 100) : 0;
  const le = sec.querySelector('.tl-le'), gt = sec.querySelector('.tl-gt');
  const fresh = !o.closed && (_tlAnimNext || sec._tlAnim), anim = fresh && !_tlReduce();
  if (!o.closed) { _tlAnimNext = false; sec._tlAnim = false; }
  const tLe = le.querySelector('.tl-track i'), tGt = gt.querySelector('.tl-track i');
  if (anim) { tLe.style.width = tGt.style.width = '0%'; void tLe.offsetWidth; }
  tLe.style.width = pct(d.le) + '%';
  tGt.style.width = pct(d.gt) + '%';
  _tlCount(le.querySelector('b'), d.le, pct(d.le), anim);
  _tlCount(gt.querySelector('b'), d.gt, pct(d.gt), anim);
  le.classList.toggle('dim', o.win === 'gt'); gt.classList.toggle('dim', o.win === 'le');
  let ph = -1, pv = 0;
  TL_HOURS.forEach(h => { const n = _tlHourItems(d, h, o.win).length; if (n > pv) { pv = n; ph = h; } });
  sec.querySelector('.tl-peak-v').innerHTML = ph < 0 ? '—' : `${_tlHH(ph)}h <small>${pv} ${pv > 1 ? T + 's' : T}</small>`;

  if (o.closed) return;
  const holder = sec.querySelector('.tl-chart');
  /* v79: guarda a coluna com foco / mouse para devolver depois do redesenho automático */
  const ae = document.activeElement;
  const fH = ae && holder.contains(ae) && ae.dataset ? ae.dataset.tlBucket : null;
  const hv = holder.querySelector('[data-tl-bucket]:hover'), hH = hv ? hv.dataset.tlBucket : null;
  clearTimeout(sec._tlAt);
  sec.classList.remove('tl-anim');
  /* v80: no celular o gráfico fica mais largo que a tela e rola para o lado (colunas maiores para tocar) */
  const cw = holder.clientWidth || 600, scroll = cw < TL_MIN_W && _tlPhone(), sl = holder.scrollLeft;
  holder.classList.toggle('tl-scroll', scroll);
  const geo = {}, svg = _tlSVG(tk, d, o.win, scroll ? TL_MIN_W : cw, uid, geo);
  holder.innerHTML = (scroll ? _tlYAxis(geo) : '') + svg + '<div class="tl-tip" hidden></div>';
  if (scroll) {
    if (fresh || !holder._tlScrolled) {   /* 1ª vez: centraliza a hora atual */
      const band = (TL_MIN_W - TL_PAD_L - TL_PAD_R) / 24;
      holder.scrollLeft = Math.max(0, TL_PAD_L + band * (new Date().getHours() + .5) - cw / 2);
      holder._tlScrolled = true;
    } else holder.scrollLeft = sl;
  }
  if (anim) {
    sec.classList.add('tl-anim');
    sec._tlAt = setTimeout(() => sec.classList.remove('tl-anim'), 2200);
  }
  const back = fH ?? hH;
  const el = back != null && holder.querySelector(`[data-tl-bucket="${back}"]`);
  if (el) { if (fH != null) el.focus({ preventScroll: true }); else _tlShowTip(el); }
  const notas = [];
  if (scroll) notas.push('Deslize o gráfico para o lado para ver as outras horas.');
  if (d.semData) notas.push(`${d.semData} ${T} sem data de abertura não entra${d.semData > 1 ? 'm' : ''} no gráfico.`);
  sec.querySelector('.tl-note').textContent = notas.join(' ');
}

/* v78: animação só ao abrir o painel, trocar filtro/área ou expandir — não nas atualizações automáticas */
let _tlAnimNext = true;
const TL_MIN_W = 24 * 44 + TL_PAD_L + TL_PAD_R;   /* v81: largura mínima no celular — 44px por hora (alvo de toque) */
const _tlPhone = () => window.matchMedia && matchMedia('(max-width: 640px), (pointer: coarse)').matches;   /* rolagem só no celular/tablet de toque */
const _tlReduce = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
function _tlCount(el, val, p, anim) {
  const put = v => { el.innerHTML = `${v} <small>(${p}%)</small>`; };
  cancelAnimationFrame(el._tlRaf);
  if (!anim || !val) return put(val);
  const t0 = performance.now();
  const step = now => {
    const k = Math.min((now - t0) / 1100, 1);
    put(Math.round(val * (1 - Math.pow(1 - k, 3))));
    if (k < 1) el._tlRaf = requestAnimationFrame(step);
  };
  el._tlRaf = requestAnimationFrame(step);
}

/* v81: eixo dos números fixo à esquerda enquanto o gráfico rola (celular) */
function _tlYAxis(L) {
  if (!L || !L.max) return '';
  const y = v => L.padT + L.ih - (v / L.max) * L.ih;
  let t = '';
  for (let k = 0; k <= 4; k++) { const v = (L.max / 4) * k; t += `<text class="g-axis" x="${TL_PAD_L - 6}" y="${y(v) + 3.5}" text-anchor="end">${Math.round(v * 10) / 10}</text>`; }
  return `<div class="tl-yfix" aria-hidden="true"><svg class="v2-chart-svg" viewBox="0 0 ${TL_PAD_L} ${L.H}" width="${TL_PAD_L}" height="${L.H}">${t}</svg></div>`;
}

/* Balão ao passar o mouse / focar uma coluna */
function _tlShowTip(col) {
  const holder = col.closest('.tl-chart'), tip = holder && holder.querySelector('.tl-tip');
  if (!tip) return;
  const sec = col.closest('.v2-timeline'), T = _tlOpts(sec.dataset.tlReg).tk.toUpperCase();
  const h = +col.dataset.tlBucket, a = +col.dataset.le, b = +col.dataset.gt;
  const win = col.dataset.win;
  const pLe = `<i class="tl-key tl-key-le"></i>${a} até 24h`, pGt = `<i class="tl-key tl-key-gt"></i>${b} mais de 24h`;
  const det = win === 'le' ? pLe : win === 'gt' ? pGt : `${pLe} · ${pGt}`;
  tip.innerHTML = `<b>${_tlHH(h)}h · ${a + b} ${T}</b><span>${det}</span><em>Toque para ver a lista</em>`;
  tip.hidden = false;
  const hr = holder.getBoundingClientRect(), cr = col.getBoundingClientRect(), sx = holder.scrollLeft;
  const x = Math.min(Math.max(cr.left - hr.left + sx + cr.width / 2, sx + tip.offsetWidth / 2 + 4), sx + hr.width - tip.offsetWidth / 2 - 4);
  tip.style.left = x + 'px';
}
function _tlHideTip(holder) { const t = holder && holder.querySelector('.tl-tip'); if (t) t.hidden = true; }
document.addEventListener('mouseover', e => {
  const col = e.target.closest && e.target.closest('.v2-timeline [data-tl-bucket]');
  if (col) _tlShowTip(col);
});
document.addEventListener('mouseout', e => {
  const col = e.target.closest && e.target.closest('.v2-timeline [data-tl-bucket]');
  if (col && !col.contains(e.relatedTarget)) _tlHideTip(col.closest('.tl-chart'));
});
document.addEventListener('focusin', e => {
  const col = e.target.closest && e.target.closest('.v2-timeline [data-tl-bucket]');
  if (col) _tlShowTip(col);
});
document.addEventListener('focusout', e => {
  const col = e.target.closest && e.target.closest('.v2-timeline [data-tl-bucket]');
  if (col) _tlHideTip(col.closest('.tl-chart'));
});

/* Abre a lista de uma hora (as duas abas, RAL e REC, mostram a mesma hora) */
function _tlOpenBucket(rn, k) {
  const o = _tlOpts(rn), area = _tlArea(rn, o), h = parseInt(k, 10);
  if (!(h >= 0 && h < 24)) return;
  const key = `TL_${rn}_${h}`;
  for (const tk of ['ral', 'rec']) modalData[tk][key] = _tlHourItems(_tlData(tk, rn, area), h, o.win);
  const w = o.win === 'le' ? ' · ≤ 24h' : o.win === 'gt' ? ' · > 24h' : '';
  openModal(key, o.tk === 'ral', `${o.tk.toUpperCase()} :: aberto ${_tlHH(h)}:00–${_tlHH(h)}:59${w} · ${_tlAreaName(area)}`);
}

document.addEventListener('click', e => {
  const sec = e.target.closest && e.target.closest('.v2-timeline[data-tl-reg]');
  if (!sec) return;
  const rn = sec.dataset.tlReg;
  const segBtn = e.target.closest('.tl-seg button');
  if (segBtn) { _tlSave(rn, { [segBtn.parentElement.dataset.tlSet]: segBtn.dataset.v }); sec._tlAnim = true; _tlRenderOne(sec, rn); return; }
  if (e.target.closest('.tl-toggle')) {
    const o = _tlSave(rn, { closed: !_tlOpts(rn).closed });
    sec.classList.toggle('tl-closed', o.closed);
    sec.querySelector('.tl-body').hidden = o.closed;
    const b = sec.querySelector('.tl-toggle');
    b.textContent = o.closed ? '▸ Expandir' : '▾ Recolher';
    b.setAttribute('aria-expanded', String(!o.closed));
    sec._tlAnim = !o.closed;
    _tlRenderOne(sec, rn);
    return;
  }
  const col = e.target.closest('[data-tl-bucket]');
  if (col) _tlOpenBucket(rn, col.dataset.tlBucket);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { document.querySelectorAll('.v2-timeline .tl-chart').forEach(_tlHideTip); return; }
  if (e.key !== 'Enter') return;
  const col = e.target.closest && e.target.closest('[data-tl-bucket]');
  if (col) _tlOpenBucket(col.closest('.v2-timeline').dataset.tlReg, col.dataset.tlBucket);
});
document.addEventListener('change', e => {
  const sel = e.target.matches && e.target.matches('.v2-timeline .tl-area') ? e.target : null;
  if (!sel) return;
  const sec = sel.closest('.v2-timeline');
  _tlSave(sec.dataset.tlReg, { area: sel.value }); sec._tlAnim = true; _tlRenderOne(sec, sec.dataset.tlReg);
});

/* Entra no fim do painel, abaixo de todos os grupos, sempre que o painel é redesenhado */
if (typeof renderDashboardV2 === 'function') {
  const _rdTl = renderDashboardV2;
  renderDashboardV2 = function () {
    const r = _rdTl.apply(this, arguments);
    try {
      const regs = document.querySelector('#main-grid .v2-regions');
      /* v67: a seção fica na tela entre as atualizações; só é criada se ainda não existir */
      if (regs && !document.querySelector('#main-grid > .v2-timeline')) regs.insertAdjacentHTML('afterend', _tlShellHTML(TL_KEY));
      renderTimeline();
    } catch (e) { console.warn('linha do tempo', e); }
    return r;
  };
}

/* Redesenha ao mudar o tamanho da tela e a cada minuto (o tempo dos tickets anda) */
let _tlRz = 0;
window.addEventListener('resize', () => { clearTimeout(_tlRz); _tlRz = setTimeout(renderTimeline, 160); });
setInterval(() => { if (!document.hidden) renderTimeline(); }, 60000);
;/* ── js/odometro.js ── */
/* ══════════════════════════════════════════════════════════════
   v271 — Números que giram até o valor real (estilo roleta/odômetro)
   Usado na entrada do painel, logo depois da tela de carregamento.
   - Cada dígito vira uma fita 0–9 que dá uma volta e para no dígito certo.
   - Só transform (placa de vídeo) e por pouco tempo: depois volta a ser
     texto simples, então as atualizações normais (morph) não mudam nada.
   - Cada número começa junto com o card dele (mesmo atraso da entrada).
   - "Reduzir movimento": não gira.
   ══════════════════════════════════════════════════════════════ */
(function () {
  const ALVOS = '#main-grid .v2-cell-val, #main-grid .animate-num, #nf-hero-kpis .animate-num';
  const DUR = 900;            /* ms do giro de cada dígito */
  const reduz = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  const st = document.createElement('style');
  st.textContent = `
.sir-odo{display:inline-flex;vertical-align:top;line-height:1;height:1em;overflow:hidden}
.sir-odo-d{display:inline-block;height:1em;overflow:hidden;line-height:1}
.sir-odo-f{display:flex;flex-direction:column;transform:translate3d(0,0,0);will-change:transform;
  transition:transform ${DUR}ms cubic-bezier(.16,.9,.24,1.04)}
.sir-odo-f>span{display:block;height:1em;line-height:1;text-align:center}
.sir-odo-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}`;
  document.head.appendChild(st);

  const FITA = Array.from({ length: 20 }, (_, i) => `<span>${i % 10}</span>`).join('');

  function girarEl(el, atraso) {
    const txt = el.textContent;
    if (!/\d/.test(txt) || el.querySelector('.sir-odo')) return;
    const escapa = c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] || c);
    /* o leitor de tela lê o valor real num texto oculto enquanto a fita gira */
    el.innerHTML = `<span class="sir-odo-sr">${[...txt].map(escapa).join('')}</span><span class="sir-odo" aria-hidden="true">${[...txt].map(c =>
      /\d/.test(c) ? `<span class="sir-odo-d"><span class="sir-odo-f" data-d="${c}">${FITA}</span></span>` : `<span>${c === ' ' ? '&nbsp;' : escapa(c)}</span>`
    ).join('')}</span>`;
    const fitas = el.querySelectorAll('.sir-odo-f');
    setTimeout(() => {
      fitas.forEach((f, i) => {
        f.style.transitionDelay = `${i * 70}ms`;          /* dígitos param um depois do outro */
        f.style.transform = `translate3d(0,${-(10 + +f.dataset.d)}em,0)`;
      });
    }, atraso);
    setTimeout(() => {                                   /* volta a ser texto puro (se uma atualização já trocou o conteúdo, não mexe) */
      const sr = el.querySelector(':scope > .sir-odo-sr');
      if (el.querySelector(':scope > .sir-odo') && sr) el.textContent = sr.textContent;
    }, atraso + DUR + fitas.length * 70 + 120);
  }

  /* passo = ms entre um card e o próximo (o mesmo da entrada item por item) */
  function girar(passo) {
    if (reduz()) return;
    document.querySelectorAll(ALVOS).forEach(el => {
      if (el.closest('.v2-timeline, .v2-chart-body, svg')) return;
      const item = el.closest('[style*="--sir-i"]');
      const i = item ? parseInt(item.style.getPropertyValue('--sir-i'), 10) || 0 : 0;
      girarEl(el, 120 + i * (passo || 60));
    });
  }

  window.SirOdometro = { girar, girarEl };
})();
;/* ── js/animacoes.js ── */
/* ══════════════════════════════════════════════════════════════
   Animações sutis (v81)
   1. Entrada do painel: na primeira carga, totais, grupos e cards de
      área aparecem em sequência rápida (uma vez só por abertura).
   2. Número que mudou numa atualização: o valor "desliza" na direção
      da mudança e a célula ganha um brilho curto — laranja quando
      SOBE (mais tickets), verde quando DESCE. Some em ~1,2 s.
   3. Selo "atualizado" do rodapé dá um pulso leve a cada atualização.
   Tudo desliga com "reduzir movimento" do sistema.
   Não muda dados nem layout: só classes CSS temporárias (ajustes.css).
   ══════════════════════════════════════════════════════════════ */
(function () {
  const reduz = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const grid = document.getElementById('main-grid');
  if (!grid) return;

  /* ── 1. Entrada (uma vez) e troca manual de escopo/layout (v92) ── */
  const ehGrav = () => document.documentElement.classList.contains('rec-gravidade');
  let entrou = false, trocaManual = false;
  function marcarSeq(cls, dur) {
    if (reduz()) return;
    const itens = grid.querySelectorAll(':scope > .v2-kpis > *, .v2-regions .v2-region-head, .v2-regions [data-v2card]');
    if (!itens.length) return false;
    itens.forEach((el, i) => {
      el.style.setProperty('--sir-i', Math.min(i, document.documentElement.classList.contains('sir-entrada-lenta') ? 36 : 24));
      el.classList.add(cls);
    });
    setTimeout(() => itens.forEach(el => { el.classList.remove(cls); el.style.removeProperty('--sir-i'); }), dur);
    return true;
  }
  function entrada() {
    if (entrou || reduz()) return;
    /* v271: com a tela de carregamento, a entrada só começa quando ela some */
    if (window.SirCarregando && !window.SirCarregando.pronto) {
      entrou = true;
      document.addEventListener('sir-carregado', () => { entrou = false; entrada(); }, { once: true });
      return;
    }
    const lenta = !!window.SirCarregando;   /* v271: um item por vez, mais visível */
    if (lenta) document.documentElement.classList.add('sir-entrada-lenta');
    if (marcarSeq('sir-in', lenta ? 3400 : (ehGrav() ? 2100 : 1600))) {
      entrou = true;
      if (lenta && window.SirOdometro) window.SirOdometro.girar(60);
      if (lenta) setTimeout(() => document.documentElement.classList.remove('sir-entrada-lenta'), 3400);
    }
  }
  if (typeof SirStore !== 'undefined' && typeof SirStore.on === 'function') {
    ['scope', 'layout'].forEach(k => SirStore.on(k, () => { trocaManual = true; }));
  }

  /* Expansão das Novas Entradas: queda leve dos itens (só quando abre) */
  const inboxWrap = document.getElementById('inbox-body-wrap');
  if (inboxWrap) {
    let eraFechado = inboxWrap.classList.contains('collapsed');
    new MutationObserver(() => {
      const fechado = inboxWrap.classList.contains('collapsed');
      if (eraFechado && !fechado && ehGrav() && !reduz()) {
        const cards = inboxWrap.querySelectorAll('.inbox-card, .inbox-row');
        cards.forEach((el, i) => el.style.setProperty('--sir-i', Math.min(i, 12)));
        inboxWrap.classList.remove('sir-grav-inbox');
        void inboxWrap.offsetWidth;
        inboxWrap.classList.add('sir-grav-inbox');
        clearTimeout(inboxWrap._sirT);
        inboxWrap._sirT = setTimeout(() => {
          inboxWrap.classList.remove('sir-grav-inbox');
          cards.forEach(el => el.style.removeProperty('--sir-i'));
        }, 900);
      }
      eraFechado = fechado;
    }).observe(inboxWrap, { attributes: true, attributeFilter: ['class'] });
  }

  /* ── 2. Número que mudou ── */
  const NUM = '.animate-num, .v2-cell-val, .v2-region-count';
  const num = t => { const n = parseInt(String(t).replace(/\D+/g, ''), 10); return isNaN(n) ? null : n; };
  let _pendingMarks = [], _markRaf = 0;
  function flushMarks() {
    _markRaf = 0;
    const items = _pendingMarks;
    _pendingMarks = [];
    for (const { el, alvo, sobe } of items) {
      el.classList.remove('sir-tick-up', 'sir-tick-down');
      alvo.classList.remove('sir-glow-up', 'sir-glow-down');
    }
    if (items.length) void items[0].el.offsetWidth;
    for (const { el, alvo, sobe } of items) {
      el.classList.add(sobe ? 'sir-tick-up' : 'sir-tick-down');
      alvo.classList.add(sobe ? 'sir-glow-up' : 'sir-glow-down');
      clearTimeout(alvo._sirT);
      alvo._sirT = setTimeout(() => {
        el.classList.remove('sir-tick-up', 'sir-tick-down');
        alvo.classList.remove('sir-glow-up', 'sir-glow-down');
      }, 1300);
    }
  }
  function marca(el, sobe) {
    const alvo = el.closest('.v2-cell, .v2-kpi-btn, button') || el;
    _pendingMarks.push({ el, alvo, sobe });
    if (!_markRaf) _markRaf = requestAnimationFrame(flushMarks);
  }
  let pronto = false;   /* ignora a contagem inicial (0 → valor) da primeira carga */
  const obs = new MutationObserver(lista => {
    if (!pronto || reduz()) return;
    const vistos = new Set();
    for (const m of lista) {
      if (m.type !== 'characterData') continue;
      const el = m.target.parentElement;
      if (!el || vistos.has(el) || !el.matches(NUM)) continue;
      if (el.closest('.v2-timeline, .v2-chart-body, svg')) continue;   /* gráficos têm animação própria */
      const a = num(m.oldValue), b = num(m.target.nodeValue);
      if (a === null || b === null || a === b) continue;
      vistos.add(el);
      marca(el, b > a);
    }
  });
  obs.observe(grid, { subtree: true, characterData: true, characterDataOldValue: true });

  /* ── 3. Pulso do selo de atualização ── */
  function pulsoAtualizado() {
    if (reduz()) return;
    const dot = document.getElementById('status-dot');
    if (!dot) return;
    dot.classList.remove('sir-ping'); void dot.offsetWidth; dot.classList.add('sir-ping');
    clearTimeout(dot._sirT); dot._sirT = setTimeout(() => dot.classList.remove('sir-ping'), 1000);
  }

  /* Liga nos redesenhos do painel */
  if (typeof renderDashboardV2 === 'function') {
    const _orig = renderDashboardV2;
    renderDashboardV2 = function () {
      const r = _orig.apply(this, arguments);
      try {
        if (!entrou) entrada();
        else if (trocaManual) {
          trocaManual = false;
          if (ehGrav()) marcarSeq('sir-grav-swap', 1100);
        } else setTimeout(pulsoAtualizado, 400);   /* depois que o ponto volta a ficar verde */
        /* a contagem 0 → valor da 1ª carga dura ~700 ms; depois disso, mudança = atualização real */
        if (!pronto) setTimeout(() => { pronto = true; }, 1200);
      } catch (e) { console.warn('animações', e); }
      return r;
    };
  }
})();
;/* ── js/mini-grafico.js ── */
/* ══════════════════════════════════════════════════════════════
   Gráfico dentro dos cards de área (v85 — redesenhado)
   Chave: "Gráfico dentro dos cards" (Configurações → Novidades).
   Estilo "card de ações": curvas suaves com área em degradê.
   - Mostra as ABERTURAS das últimas 24 horas, hora a hora, somando
     as últimas 3 horas em cada ponto (curva mais legível).
   - RAL: vermelho, linha mais grossa · REC: azul, linha mais fina
     (mesmas cores do mapa de calor).
   - Acima da curva: total de aberturas de RAL e REC em 24h.
   - Mesma escala em todos os cards, para comparar áreas.
   ══════════════════════════════════════════════════════════════ */
(function () {
  if (typeof SirUI === 'undefined') return;
  const ligado = () => typeof SirRecursos === 'undefined' || SirRecursos.ativo('mini');
  const N = 24, HORA = 3600000, JAN = 3, W = 200, H = 46, TOPO = 4, BASE = H - 1;

  /* aberturas por hora (24 pontos + 2 de folga para a soma móvel; o último é a hora atual).
     Considera abertos + encerrados nas últimas 24h (Lixeira), sem duplicar por ticket e sem RAL associada. */
  /* v150: HFC fica em modalData.ral['H:'+cf]; só entra no gráfico quando há HFC contando SLA */
  function _hfcLista(cf) {
    const k = (typeof HKEY !== 'undefined' ? HKEY : 'H:') + cf;
    return (typeof modalData !== 'undefined' && modalData && modalData.ral && modalData.ral[k]) || [];
  }
  function porHora(tk, cf, fim) {
    const v = new Array(N + JAN - 1).fill(0);
    const abertos = tk === 'hfc' ? _hfcLista(cf) : ((typeof modalData !== 'undefined' && modalData && modalData[tk] && modalData[tk][cf]) || []);
    const fechados = (tk !== 'hfc' && typeof getTrashItemsFor === 'function') ? getTrashItemsFor(tk, cf) : [];
    const seen = new Set();
    const normTk = s => (typeof normTicket === 'function' ? normTicket(s) : String(s || '').replace(/\s+/g, '').toUpperCase());
    const processar = lista => {
      for (const it of lista) {
        if (!it) continue;
        if (tk === 'ral' && (it.assoc || it.ralMae)) continue;
        const kTk = normTk(it.ticket);
        if (kTk && kTk !== 'N/D' && kTk !== 'ND') {
          if (seen.has(kTk)) continue;
          seen.add(kTk);
        }
        const t = typeof parseAbertura === 'function' ? parseAbertura(it.abertura) : 0;
        if (!t) continue;
        if (t - fim > 15 * 60000) continue; /* tolerância de até 15 min de relógio adiantado */
        const k = Math.max(0, Math.floor((fim - t) / HORA));
        if (k < v.length) v[v.length - 1 - k]++;
      }
    };
    processar(abertos);
    processar(fechados);
    return v;
  }
  /* soma móvel de 3h → curva legível; e total real das 24h */
  function serie(tk, cf, fim) {
    const v = porHora(tk, cf, fim), s = [];
    for (let i = JAN - 1; i < v.length; i++) { let a = 0; for (let j = 0; j < JAN; j++) a += v[i - j]; s.push(a); }
    return { s, total: v.slice(JAN - 1).reduce((a, b) => a + b, 0) };
  }

  /* Escala comum (pico do painel), recalculada quando o minuto, os dados ou a lixeira mudam */
  let escala = { k: '', max: 3 };
  function maxPainel(fim) {
    const tLen = typeof getTrashItemsFor === 'function' ? (getTrashItemsFor('ral').length + getTrashItemsFor('rec').length) : 0;
    const hLen = ((typeof modalData !== 'undefined' && modalData && modalData.ral && modalData.ral[(typeof HKEY !== 'undefined' ? HKEY : 'H:') + 'ALL']) || []).length;   /* v150: HFC muda → recalcula escala */
    const k = Math.floor(Date.now() / 60000) + ':' + (((typeof modalData !== 'undefined' && modalData && modalData.ral && modalData.ral.ALL) || []).length) + ':' + (((typeof modalData !== 'undefined' && modalData && modalData.rec && modalData.rec.ALL) || []).length) + ':' + tLen + ':' + hLen;
    if (escala.k === k) return escala.max;
    let m = 3;
    const cfs = typeof REGIONS !== 'undefined' ? Object.values(REGIONS).flatMap(o => Object.keys(o)) : [];
    for (const cf of cfs) {
      m = Math.max(m, ...serie('ral', cf, fim).s, ...serie('rec', cf, fim).s);
      if (_hfcLista(cf).length) m = Math.max(m, ...serie('hfc', cf, fim).s);   /* v150 */
    }
    escala = { k, max: m };
    return m;
  }

  /* curva suave (Catmull-Rom → Bézier), sem passar abaixo da base nem acima do topo */
  function curva(s, max) {
    const p = s.map((n, i) => [i / (N - 1) * W, BASE - n / max * (BASE - TOPO)]);
    const c = y => Math.min(BASE, Math.max(TOPO, y));
    let d = `M${p[0][0].toFixed(1)} ${p[0][1].toFixed(1)}`;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[i - 1] || p[i], b = p[i], e = p[i + 1], f = p[i + 2] || e;
      const c1 = [b[0] + (e[0] - a[0]) / 6, c(b[1] + (e[1] - a[1]) / 6)];
      const c2 = [e[0] - (f[0] - b[0]) / 6, c(e[1] - (f[1] - b[1]) / 6)];
      d += ` C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${e[0].toFixed(1)} ${e[1].toFixed(1)}`;
    }
    return d;
  }

  SirUI.miniGrafico = function (cf) {
    const fim = (Math.floor(Date.now() / HORA) + 1) * HORA;   /* blocos alinhados à hora cheia */
    const r = serie('ral', cf, fim), c = serie('rec', cf, fim);
    const temHfc = _hfcLista(cf).length > 0;   /* v150: só desenha HFC quando está contando SLA */
    const hfc = temHfc ? serie('hfc', cf, fim) : null;
    const max = maxPainel(fim);
    const id = 'mg' + String(cf).replace(/[^A-Za-z0-9]/g, '');
    const dR = curva(r.s, max), dC = curva(c.s, max);
    const dH = hfc ? curva(hfc.s, max) : '';
    /* posição (em %) do último ponto de cada curva — a hora atual */
    const yp = n => ((BASE - n / max * (BASE - TOPO)) / H * 100).toFixed(1);
    const uR = r.s[r.s.length - 1], uC = c.s[c.s.length - 1], uH = hfc ? hfc.s[hfc.s.length - 1] : 0;
    return `<div class="mini-box${temHfc ? ' mini-tem-hfc' : ''}">
      <div class="mini-tot" aria-hidden="true"><span class="mt-ral">${r.total} RAL</span><span class="mt-rec">${c.total} REC</span>${hfc ? `<span class="mt-hfc">${hfc.total} HFC</span>` : ''}<span class="mt-lbl">novas em 24h</span></div>
      <div class="mini-plot">
      <svg class="mini-graf" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img"
          aria-label="Aberturas nas últimas 24 horas em ${escapeHtml(cf)}: ${r.total} RAL, ${c.total} REC${hfc ? ` e ${hfc.total} HFC` : ''}">
        <defs>
          <linearGradient id="${id}r" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="mg-ral-s1"/><stop offset="1" class="mg-ral-s2"/></linearGradient>
          <linearGradient id="${id}c" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="mg-rec-s1"/><stop offset="1" class="mg-rec-s2"/></linearGradient>
          ${hfc ? `<linearGradient id="${id}h" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="mg-hfc-s1"/><stop offset="1" class="mg-hfc-s2"/></linearGradient>` : ''}
        </defs>
        <line class="mini-base" x1="0" x2="${W}" y1="${BASE}" y2="${BASE}"/>
        ${hfc ? `<path class="mini-area-hfc" fill="url(#${id}h)" d="${dH} L${W} ${H} L0 ${H} Z"/>` : ''}
        <path class="mini-area-rec" fill="url(#${id}c)" d="${dC} L${W} ${H} L0 ${H} Z"/>
        <path class="mini-area-ral" fill="url(#${id}r)" d="${dR} L${W} ${H} L0 ${H} Z"/>
        ${hfc ? `<path class="mini-hfc" d="${dH}"/>` : ''}
        <path class="mini-rec" d="${dC}"/>
        <path class="mini-ral" d="${dR}"/>
      </svg>
      <span class="mini-agora" aria-hidden="true" title="Agora"></span>
      ${hfc ? `<i class="mini-pt mp-hfc" style="top:${yp(uH)}%" aria-hidden="true" title="Agora: ${uH} HFC nas últimas 3h"></i>` : ''}
      <i class="mini-pt mp-rec" style="top:${yp(uC)}%" aria-hidden="true" title="Agora: ${uC} REC nas últimas 3h"></i>
      <i class="mini-pt mp-ral" style="top:${yp(uR)}%" aria-hidden="true" title="Agora: ${uR} RAL nas últimas 3h"></i>
      </div>
    </div>`;
  };

  /* Desenho das curvas só no primeiro carregamento (não a cada atualização) */
  let intro = false;
  function marcaIntro() {
    if (intro) return; intro = true;
    document.documentElement.classList.add('mini-intro');
    setTimeout(() => document.documentElement.classList.remove('mini-intro'), 1600);
  }

  /* v281: o card de CF em React (BACKUP) pede o HTML do gráfico por aqui ('' quando a chave está desligada) */
  SirUI.miniTile = function (cf) {
    if (!ligado()) return '';
    marcaIntro();
    return SirUI.miniGrafico(cf);
  };

  /* Card de CF: o gráfico entra entre o título e as células */
  const _card = SirUI.cardCF;
  SirUI.cardCF = function (p) {
    const html = _card(p);
    if (!ligado()) return html;
    marcaIntro();
    const g = SirUI.miniGrafico(p.cf);
    return html.replace('<div class="v2-tile-cells">', () => g + '\n    <div class="v2-tile-cells">');
  };

  /* Legenda no cabeçalho do grupo */
  const _grupo = SirUI.grupo;
  SirUI.grupo = function (p) {
    const html = _grupo(p);
    if (!ligado()) return html;
    const temHfcPainel = (typeof REGIONS !== 'undefined' ? Object.values(REGIONS).flatMap(o => Object.keys(o)) : [])
      .some(cf => _hfcLista(cf).length);
    const leg = `<span class="mini-legenda" title="Aberturas nas últimas 24 horas (soma de 3 em 3 horas)">
        <i class="ml-ral" aria-hidden="true"></i>RAL <i class="ml-rec" aria-hidden="true"></i>REC ${temHfcPainel ? '<i class="ml-hfc" aria-hidden="true"></i>HFC ' : ''}<span>· aberturas 24h ·</span> <b class="ml-agora" aria-hidden="true"></b>agora</span>`;
    return html.replace(/(<span class="v2-region-count">[^<]*<\/span>)/, m => m + leg);
  };
  /* Quando a Lixeira termina de carregar do IndexedDB, atualiza os mini-gráficos já na tela */
  window.addEventListener('sir:trash-ready', () => {
    if (!ligado()) return;
    escala.k = '';
    if (typeof window._v2ReactDesenharTiles === 'function') window._v2ReactDesenharTiles();   /* v281: cards em React */
    document.querySelectorAll('#main-grid .v2-tile[data-cf]').forEach(tile => {
      if (tile.closest('[data-sir-react]')) return;   /* v281: esses o React redesenha (não trocar nós dele) */
      const cf = tile.dataset.cf;
      const box = tile.querySelector(':scope > .mini-box');
      if (!cf || !box) return;
      const tmp = document.createElement('div');
      tmp.innerHTML = SirUI.miniGrafico(cf);
      if (tmp.firstElementChild) box.replaceWith(tmp.firstElementChild);
    });
  });
})();
;/* ── js/hud.js ── */
/* ══════════════════════════════════════════════════════════════
   Visual HUD (v83) — linha de status e medidores de prazo.
   Só aparece com a chave "Visual HUD" ligada (css/rec-hud.css).
   - Linha de status no cabeçalho, "digitada" quando o texto muda:
     total em aberto, quantos vencem em menos de 30 min, quantos já
     passaram do prazo e entradas novas.
   - Medidores "no prazo agora": parte dos tickets abertos que ainda
     estão dentro do prazo (RAL 6h, REC 4h). Não é o Esert (que conta
     tickets encerrados) — é a situação dos abertos neste momento.
   ══════════════════════════════════════════════════════════════ */
(function () {
  const reduz = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ligado = () => typeof SirRecursos === 'undefined' || SirRecursos.ativo('hud');

  function contas() {
    const r = { ral: { tot: 0, ok: 0, vence: 0, fora: 0 }, rec: { tot: 0, ok: 0, vence: 0, fora: 0 } };
    if (typeof modalData === 'undefined' || !modalData) return r;
    for (const tk of ['ral', 'rec']) {
      for (const it of (modalData[tk] && modalData[tk].ALL) || []) {
        const s = typeof calcSla === 'function' ? calcSla(it.abertura, tk === 'ral') : null;
        if (!s) continue;
        const c = r[tk]; c.tot++;
        if (s.remaining > 0) { c.ok++; if (s.remaining <= 30 * 60000) c.vence++; } else c.fora++;
      }
    }
    return r;
  }

  /* ── Linha de status: o urgente primeiro e em cor; digitada só na 1ª vez ── */
  let ultimo = '', digitando = 0, jaDigitou = false;
  function partes(c) {
    const novas = parseInt((document.getElementById('inbox-count') || {}).textContent, 10) || 0;
    const p = [], v = c.ral.vence + c.rec.vence, f = c.ral.fora + c.rec.fora;
    p.push(v ? { t: `${v} ${v > 1 ? 'vencem' : 'vence'} em menos de 30 min`, c: 'hs-warn' } : { t: 'nenhum vence nos próximos 30 min', c: 'hs-base' });
    if (f) p.push({ t: `${f} fora do prazo`, c: 'hs-crit' });
    if (novas) p.push({ t: `${novas} ${novas > 1 ? 'entradas novas' : 'entrada nova'}`, c: '' });
    /* v132: o total em aberto já aparece logo abaixo (KPIs) — não repete aqui */
    return p;
  }
  const html = p => p.map(x => `<span class="${x.c}">${x.t}</span>`).join('<span class="hs-base"> · </span>');
  function escreve(el, p) {
    const txt = p.map(x => x.t).join(' · ');
    const sr = document.getElementById('hud-status-sr') || el.querySelector('.sr-only');
    if (sr) sr.textContent = txt;      /* o leitor de tela lê só o texto final */
    const vis = el.querySelector('.hs-vis');
    clearInterval(digitando);
    if (jaDigitou || reduz()) { vis.innerHTML = html(p); return; }
    jaDigitou = true;
    let i = 0;
    vis.innerHTML = '<span></span><i class="hud-caret"></i>';
    const alvo = vis.firstChild;
    digitando = setInterval(() => {
      i += 2; alvo.textContent = txt.slice(0, i);
      if (i >= txt.length) { clearInterval(digitando); vis.innerHTML = html(p); }
    }, 16);
  }
  function status(c) {
    let el = document.getElementById('hud-status');
    if (!el) {
      const bar = document.querySelector('header .app-bar');
      const ref = document.getElementById('hdr-scope');
      if (!bar) return;
      /* v132: a linha vira um botão — abre a lista dos casos críticos (vencidos ou vencendo em 30 min) */
      el = document.createElement('button');
      el.type = 'button'; el.id = 'hud-status'; el.className = 'hud-status';
      el.innerHTML = '<span class="hs-vis" aria-hidden="true"></span>';
      el.addEventListener('click', abrirCriticos);
      bar.insertBefore(el, ref ? ref.nextSibling : null);
      /* aviso para leitor de tela fica FORA do botão (dentro dele não é anunciado) */
      const sr = document.createElement('span');
      sr.id = 'hud-status-sr'; sr.className = 'sr-only'; sr.setAttribute('role', 'status');
      el.after(sr);
    }
    const crit = c.ral.vence + c.rec.vence + c.ral.fora + c.rec.fora;
    el.classList.toggle('hs-acionavel', crit > 0);
    el.title = crit ? 'Ver os casos críticos de SLA' : 'Nenhum caso crítico de SLA agora';
    el.setAttribute('aria-label', el.title);
    const p = partes(c), k = p.map(x => x.t).join('|');
    if (k !== ultimo) { ultimo = k; escreve(el, p); }
  }

  /* v132 — lista dos críticos: fora do prazo + vencendo em menos de 30 min (RAL e REC nas duas abas) */
  function abrirCriticos() {
    if (typeof modalData === 'undefined' || typeof openModal !== 'function') return;
    const n = { ral: 0, rec: 0 };
    for (const tk of ['ral', 'rec']) {
      const lst = ((modalData[tk] && modalData[tk].ALL) || []).filter(it => {
        const s = typeof calcSla === 'function' ? calcSla(it.abertura, tk === 'ral') : null;
        return s && s.remaining <= 30 * 60000;
      });
      modalData[tk] = modalData[tk] || {};
      modalData[tk].CRIT_SLA = lst; n[tk] = lst.length;
    }
    if (!n.ral && !n.rec) { if (typeof showActionToast === 'function') showActionToast('Nenhum caso crítico de SLA agora', 'info'); return; }
    const ral = n.ral >= n.rec;
    const outro = ral ? n.rec : n.ral, outroNome = ral ? 'REC' : 'RAL';
    openModal('CRIT_SLA', ral, `${ral ? 'RAL' : 'REC'} :: SLA crítico (vencido ou vence em até 30 min)${outro ? ` · +${outro} ${outroNome} na outra aba` : ''}`);
  }
  window.hudAbrirCriticos = abrirCriticos;

  /* ── Área que acabou de ficar crítica: pulsa 3 vezes (uma vez só) ── */
  let criticas = null;
  function pulsoCriticas() {
    const agora = new Set();
    document.querySelectorAll('#main-grid .v2-tile').forEach(t => { if (t.querySelector('.v2-cell.v2-crit')) agora.add(t.dataset.cf); });
    agora.forEach(cf => {
      if (criticas && criticas.has(cf)) return;
      const t = document.querySelector(`#main-grid .v2-tile[data-cf="${CSS.escape(cf)}"]`);
      if (!t) return;
      t.classList.add('hud-crit-novo');
      setTimeout(() => t.classList.remove('hud-crit-novo'), 4500);
    });
    criticas = agora;
  }

  /* ── Medidores ── */
  function medidor(nome, prazo, c) {
    const pct = c.tot ? Math.round(c.ok / c.tot * 100) : 0, L = 163.36;
    const cor = pct >= 90 ? 'var(--v2-ok)' : pct >= 60 ? 'var(--v2-warn)' : 'var(--v2-crit)';
    return `<div class="hud-gauge" role="img" aria-label="${nome} no prazo agora: ${pct}% (${c.ok} de ${c.tot})">
      <svg width="60" height="60" viewBox="0 0 64 64" aria-hidden="true">
        <circle cx="32" cy="32" r="26" fill="none" stroke="var(--hud-line)" stroke-width="6"/>
        <circle class="hg-arc" cx="32" cy="32" r="26" fill="none" stroke="${cor}" stroke-width="6" stroke-linecap="round"
          transform="rotate(-90 32 32)" stroke-dasharray="${L}" stroke-dashoffset="${L}" data-to="${(L * (1 - pct / 100)).toFixed(1)}"/>
        <text class="hg-v" x="32" y="38" text-anchor="middle">${pct}%</text>
      </svg>
      <span class="hg-t"><b>${nome} no prazo</b>${c.ok} de ${c.tot} · prazo ${prazo}</span>
    </div>`;
  }
  function prazo(c) {
    const inbox = document.getElementById('inbox-section');
    if (!inbox) return;
    let box = document.getElementById('hud-prazo');
    const novo = !box;
    if (novo) {
      box = document.createElement('div');
      box.id = 'hud-prazo'; box.className = 'hud-prazo';
      inbox.insertBefore(box, inbox.firstChild);
    }
    box.innerHTML = medidor('RAL', '6h', c.ral) + medidor('REC', '4h', c.rec);
    /* desenha o arco (anima só na 1ª vez; depois, ajusta em silêncio) */
    const arcs = box.querySelectorAll('.hg-arc');
    const fim = () => arcs.forEach(a => a.setAttribute('stroke-dashoffset', a.dataset.to));
    if (novo && !reduz()) requestAnimationFrame(() => requestAnimationFrame(fim));
    else { arcs.forEach(a => a.style.transition = 'none'); fim(); }
  }

  /* ── Animações da tela HUD 1 ── */
  /* arco girando ao lado do "SIR" (o "radar" do assistente) */
  function logo() {
    const t = document.querySelector('.app-bar-title');
    if (!t || document.getElementById('hud-logo')) return;
    const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    s.id = 'hud-logo'; s.setAttribute('class', 'hud-logo'); s.setAttribute('viewBox', '0 0 38 38'); s.setAttribute('aria-hidden', 'true');
    s.innerHTML = '<circle cx="19" cy="19" r="15" class="hl-ring"/><g class="hl-spin"><path d="M19 4 A15 15 0 0 1 34 19" class="hl-arc"/></g><g class="hl-spin2"><path d="M19 30 A11 11 0 0 1 8 19" class="hl-arc2"/></g><circle cx="19" cy="19" r="3.5" class="hl-dot"/>';
    t.parentNode.insertBefore(s, t);
  }
  /* logo gira 1 volta quando chegam dados */
  function giraLogo() {
    const l = document.getElementById('hud-logo'); if (!l || reduz()) return;
    l.classList.remove('ativo'); void l.getBoundingClientRect(); l.classList.add('ativo');
    clearTimeout(l._t); l._t = setTimeout(() => l.classList.remove('ativo'), 2000);
  }
  /* varredura de luz: ao abrir o painel e quando ENTRA ticket novo (total em aberto sobe ou chega
     entrada nova) — nunca em troca de filtro nem em atualização sem novidade */
  let ultimoTotal = null, ultimasNovas = 0;
  function talvezVarrer(c) {
    const tot = c.ral.tot + c.rec.tot;
    const novas = parseInt((document.getElementById('inbox-count') || {}).textContent, 10) || 0;
    const primeira = ultimoTotal === null, subiu = !primeira && (tot > ultimoTotal || novas > ultimasNovas);
    ultimoTotal = tot; ultimasNovas = novas;
    if (primeira || subiu) { varredura(); giraLogo(); }
  }
  function varredura() {
    if (reduz()) return;
    let v = document.getElementById('hud-scan');
    if (!v) { v = document.createElement('div'); v.id = 'hud-scan'; v.className = 'hud-scan'; v.setAttribute('aria-hidden', 'true'); document.body.appendChild(v); }
    v.classList.remove('on'); void v.offsetWidth; v.classList.add('on');
  }

  function atualiza() {
    if (!ligado()) return;
    try { logo(); } catch (e) { window._sirIgnora?.(e, 'hud:183'); }
    try { const c = contas(); status(c); prazo(c); talvezVarrer(c); } catch (e) { console.warn('hud', e); }
    try { pulsoCriticas(); } catch (e) { window._sirIgnora?.(e, 'hud:185'); }
  }

  if (typeof renderDashboardV2 === 'function') {
    const _orig = renderDashboardV2;
    renderDashboardV2 = function () { const r = _orig.apply(this, arguments); atualiza(); return r; };
  }
  /* prazos andam com o relógio: recalcula a cada minuto */
  setInterval(() => { if (!document.hidden) atualiza(); }, 60000);
  document.addEventListener('sir-recursos', e => { if (e.detail.id === 'hud') { ultimo = ''; jaDigitou = false; atualiza(); } });
})();
;/* ── js/clima.js ── */
/* ══════════════════════════════════════════════════════════════
   Indicador sutil de cidade e clima atual (v101)
   - Solicita autorização de localização ao navegador (Geolocation API).
   - Consulta Open-Meteo (sem chave de API) + BigDataCloud reverse geocode
     (cidade/UF em português) com cache local de 20 min.
   - Renderiza pílula discreta no topo do banner principal (#nf-hero).
   ══════════════════════════════════════════════════════════════ */
'use strict';

(function (root) {
  const LS_CACHE = 'sir_clima_cache_v1';
  const LS_ASKED = 'sir_clima_asked_v1';
  const CACHE_MS = 20 * 60000;   /* 20 minutos */

  const st = {
    status: 'idle',   /* 'idle' | 'loading' | 'ready' | 'denied' | 'error' | 'unsupported' */
    data: null,       /* { temp, code, isDay, desc, city, uf, at, lat, lon } */
    timer: null
  };

  function esc(s) {
    return typeof escapeHtml === 'function'
      ? escapeHtml(String(s ?? ''))
      : String(s ?? '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  }

  /* Códigos WMO (Open-Meteo) → descrição pt-BR + grupo visual */
  function classificarWMO(code, isDay) {
    const c = Number(code);
    if (c === 0) return { desc: isDay ? 'Céu limpo' : 'Noite limpa', kind: isDay ? 'sun' : 'moon' };
    if (c === 1 || c === 2) return { desc: isDay ? 'Parcialmente nublado' : 'Poucas nuvens', kind: isDay ? 'partly' : 'moon' };
    if (c === 3) return { desc: 'Nublado', kind: 'cloud' };
    if (c === 45 || c === 48) return { desc: 'Neblina', kind: 'fog' };
    if ((c >= 51 && c <= 67) || (c >= 80 && c <= 82)) return { desc: c >= 63 || c >= 81 ? 'Chuva forte' : 'Chuva', kind: 'rain' };
    if (c >= 71 && c <= 77) return { desc: 'Neve / granizo', kind: 'cloud' };
    if (c >= 95 && c <= 99) return { desc: 'Tempestade', kind: 'storm' };
    return { desc: 'Clima atual', kind: isDay ? 'sun' : 'moon' };
  }

  function svgIcon(kind) {
    const base = 'viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"';
    switch (kind) {
      case 'sun':
        return `<svg ${base}><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>`;
      case 'moon':
        return `<svg ${base}><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>`;
      case 'partly':
        return `<svg ${base}><path d="M12 2v2M4.93 4.93l1.41 1.41M20 12h2M19.07 4.93l-1.41 1.41M15.947 12.65a4 4 0 0 0-5.925-4.128"/><path d="M13 22H7a5 5 0 1 1 4.9-6H13a3 3 0 0 1 0 6Z"/></svg>`;
      case 'rain':
        return `<svg ${base}><path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242"/><path d="M8 19v2M12 17v4M16 19v2"/></svg>`;
      case 'storm':
        return `<svg ${base}><path d="M6 16.326A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 .5 8.973"/><path d="m13 12-3 5h4l-3 5"/></svg>`;
      case 'fog':
        return `<svg ${base}><path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242"/><path d="M16 17H7M17 21H9"/></svg>`;
      case 'pin':
        return `<svg ${base}><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>`;
      case 'cloud':
      default:
        return `<svg ${base}><path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/></svg>`;
    }
  }

  function loadCache() {
    try {
      const raw = localStorage.getItem(LS_CACHE);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed.temp === 'number' && parsed.at) return parsed;
    } catch (e) { window._sirIgnora?.(e, 'clima:69'); }
    return null;
  }

  function saveCache(data) {
    try { localStorage.setItem(LS_CACHE, JSON.stringify(data)); } catch (e) { window._sirIgnora?.(e, 'clima:74'); }
  }

  function notify() {
    document.dispatchEvent(new CustomEvent('sir:clima-updated', { detail: { status: st.status, data: st.data } }));
    const slot = document.getElementById('nf-clima-slot');
    if (slot) slot.innerHTML = renderPillHTML();
  }

  async function fetchJsonTimeout(url, ms) {
    const ac = new AbortController();
    const t = setTimeout(() => ac.abort(), ms || 10000);
    try {
      const r = await fetch(url, { signal: ac.signal, cache: 'no-store' });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return await r.json();
    } finally {
      clearTimeout(t);
    }
  }

  async function fetchWeatherForCoords(lat, lon) {
    const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${encodeURIComponent(lat.toFixed(4))}&longitude=${encodeURIComponent(lon.toFixed(4))}&current=temperature_2m,weather_code,is_day&timezone=auto`;
    const geoUrl = `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${encodeURIComponent(lat.toFixed(4))}&longitude=${encodeURIComponent(lon.toFixed(4))}&localityLanguage=pt`;

    const [wRes, gRes] = await Promise.allSettled([
      fetchJsonTimeout(weatherUrl, 10000),
      fetchJsonTimeout(geoUrl, 8000)
    ]);

    if (wRes.status !== 'fulfilled' || !wRes.value || !wRes.value.current) {
      throw new Error('clima_indisponivel');
    }

    const cur = wRes.value.current;
    const temp = Math.round(Number(cur.temperature_2m));
    const code = Number(cur.weather_code);
    const isDay = cur.is_day !== 0;
    const info = classificarWMO(code, isDay);

    let city = '';
    let uf = '';
    if (gRes.status === 'fulfilled' && gRes.value) {
      const g = gRes.value;
      city = String(g.city || g.locality || g.principalSubdivision || '').trim();
      const subCode = String(g.principalSubdivisionCode || '');
      const mUf = subCode.match(/^[A-Z]{2}-([A-Z]{2})$/);
      if (mUf) uf = mUf[1];
    }
    if (!city) city = 'Local atual';

    const data = { temp, code, isDay, desc: info.desc, kind: info.kind, city, uf, lat, lon, at: Date.now() };
    st.data = data;
    st.status = 'ready';
    saveCache(data);
    scheduleRefresh();
    notify();
  }

  function scheduleRefresh() {
    if (st.timer) clearTimeout(st.timer);
    st.timer = setTimeout(() => {
      if (st.data && typeof st.data.lat === 'number' && typeof st.data.lon === 'number') {
        fetchWeatherForCoords(st.data.lat, st.data.lon).catch(() => {});
      }
    }, CACHE_MS);
  }

  function solicitarLocalizacao(manual) {
    if (!('geolocation' in navigator)) {
      st.status = 'unsupported';
      notify();
      return;
    }
    if (st.status === 'loading') return;
    if (!manual) {
      try { sessionStorage.setItem(LS_ASKED, '1'); } catch (e) { window._sirIgnora?.(e, 'clima:150'); }
    }
    st.status = 'loading';
    notify();

    navigator.geolocation.getCurrentPosition(
      pos => {
        fetchWeatherForCoords(pos.coords.latitude, pos.coords.longitude).catch(() => {
          st.status = st.data ? 'ready' : 'error';
          notify();
        });
      },
      err => {
        if (err && err.code === 1) {
          st.status = 'denied';
          if (manual && typeof showActionToast === 'function') {
            showActionToast('Permita a localização nas configurações do navegador para exibir o clima local.');
          }
        } else {
          st.status = st.data ? 'ready' : 'error';
        }
        notify();
      },
      { enableHighAccuracy: false, timeout: 12000, maximumAge: 10 * 60000 }
    );
  }

  function renderPillHTML() {
    if (st.status === 'unsupported') return '';
    if (st.data && (st.status === 'ready' || st.status === 'loading')) {
      const d = st.data;
      const localTxt = d.uf ? `${d.city}, ${d.uf}` : d.city;
      const tip = `${localTxt} · ${d.desc} · ${d.temp}°C · clique para atualizar`;
      const cls = `nf-clima is-${esc(d.kind || 'cloud')}${st.status === 'loading' ? ' is-loading' : ''}`;
      return `<button type="button" class="${cls}" data-nf-act="clima" title="${esc(tip)}" aria-label="${esc(`Clima em ${localTxt}: ${d.temp} graus, ${d.desc}. Clique para atualizar`)}">`
        + `<span class="nf-clima-ico">${svgIcon(d.kind)}</span>`
        + `<span class="nf-clima-temp">${d.temp}°C</span>`
        + `<span class="nf-clima-sep" aria-hidden="true">·</span>`
        + `<span class="nf-clima-city">${esc(d.city)}</span>`
        + `</button>`;
    }
    if (st.status === 'loading') {
      return `<span class="nf-clima is-loading" aria-live="polite"><span class="nf-clima-ico">${svgIcon('pin')}</span><span>Localizando…</span></span>`;
    }
    const label = st.status === 'denied' ? 'Ativar localização' : 'Clima local';
    const tip = st.status === 'denied'
      ? 'Autorize o acesso à localização no navegador para mostrar sua cidade e o clima atual'
      : 'Autorizar localização para exibir cidade e clima atual';
    return `<button type="button" class="nf-clima is-prompt" data-nf-act="clima" title="${esc(tip)}" aria-label="${esc(tip)}">`
      + `<span class="nf-clima-ico">${svgIcon('pin')}</span>`
      + `<span>${esc(label)}</span>`
      + `</button>`;
  }

  function init() {
    if (!('geolocation' in navigator)) { st.status = 'unsupported'; return; }
    const cached = loadCache();
    if (cached) {
      st.data = cached;
      st.status = 'ready';
      notify();
      if (Date.now() - cached.at < CACHE_MS) {
        scheduleRefresh();
        return;
      }
      if (typeof cached.lat === 'number' && typeof cached.lon === 'number') {
        fetchWeatherForCoords(cached.lat, cached.lon).catch(() => {});
        return;
      }
    }

    const jaPediu = (() => { try { return sessionStorage.getItem(LS_ASKED) === '1'; } catch (e) { return false; } })();

    if (navigator.permissions && navigator.permissions.query) {
      navigator.permissions.query({ name: 'geolocation' }).then(p => {
        if (p.state === 'granted') {
          solicitarLocalizacao(false);
        } else if (p.state === 'denied') {
          st.status = 'denied';
          notify();
        } else if (!jaPediu) {
          /* Pede autorização sutilmente na 1ª entrada da sessão */
          setTimeout(() => solicitarLocalizacao(false), 900);
        }
        p.onchange = () => {
          if (p.state === 'granted') solicitarLocalizacao(false);
          else if (p.state === 'denied') { st.status = 'denied'; notify(); }
        };
      }).catch(() => {
        if (!jaPediu) setTimeout(() => solicitarLocalizacao(false), 900);
      });
    } else if (!jaPediu) {
      setTimeout(() => solicitarLocalizacao(false), 900);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  root.SirClima = {
    renderPillHTML,
    atualizar: () => solicitarLocalizacao(true),
    getState: () => ({ status: st.status, data: st.data })
  };
})(window);
;/* ── js/netflix.js ── */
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
        cf: it.cfOrigem || ''
      }));
    const emTela = [
      ...ralList.map(it => _tkMap(it, 'ral')),
      ...recList.map(it => _tkMap(it, 'rec'))
    ].sort((a, b) => a._rem - b._rem).slice(0, 24);

    return {
      scope, baseKey,
      ral: ralList.length, rec: recList.length, qual: qualList.length,
      totalSla, pct, vence30, fora, novas,
      slaRal, slaRec, entradas, emTela,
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
        else if (act === 'enderecos' && typeof openNodes === 'function') openNodes();
        else if (act === 'torpedos' && typeof openTorpedos === 'function') openTorpedos();
        else if (act === 'mascaras' && typeof openMascaras === 'function') openMascaras();
        else if (act === 'scripts' && typeof openScripts === 'function') openScripts();
        else if (act === 'siglas' && typeof openSiglas === 'function') openSiglas();
        else if (act === 'areas' && typeof openSettings === 'function') openSettings();
        else if (act === 'inbox') {
          abrirEntradas(btn);
        }
        else if (act === 'buscar') {
          const cmdBtn = document.getElementById('btn-cmd');
          if (cmdBtn) cmdBtn.click();
          else document.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true, bubbles: true }));
        }
        else if (act === 'clima' && typeof SirClima !== 'undefined') {
          SirClima.atualizar();
        }
      } catch (err) { console.warn('netflix act', err); }
    });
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
    const titulo = critico
      ? `Destaque crítico: ${d.top[0].cf} · ${d.top[0].ral} RAL e ${d.top[0].rec} REC`
      : (d.ral + d.rec > 0
          ? `${d.ral} RAL · ${d.rec} REC em tela`
          : 'Operação estável · nenhum chamado aberto');

    const sub = critico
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
          <span class="nf-live-pill">AO VIVO</span>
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
            <button type="button" class="nf-btn-info" data-nf-act="enderecos" title="Endereços de node (o mesmo do menu)">
              <span aria-hidden="true">📍</span> Endereços
            </button>
          </div>
          <div class="nf-hero-chips" aria-label="Atalhos rápidos">
            <button type="button" class="nf-chip" data-nf-act="areas">Minhas Áreas</button>
            <button type="button" class="nf-chip" data-nf-act="buscar">Buscar</button>
          </div>
        </div>
      </div>
      <div class="nf-hero-top" aria-label="Áreas com mais chamados agora">
        <div class="nf-top-hd"><span>Em alta agora</span><b>TOP ${Math.max(1, d.top.length)}</b></div>
        <div class="nf-top-list">${topHTML}</div>
      </div>`;

    renderTicker(d.entradas, { fallback: d.emTela, totalAbertos: d.ral + d.rec, playKey, playIsRal, playTitle });
    integrarKpis(el);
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
    const lista = novas.length ? novas : fallback;
    _tickLast = novas;

    const pref = tkPref();
    const vel = TK_VEL.find(v => v.k === pref.vel) || TK_VEL[2];
    const mode = novas.length ? 'n' : (fallback.length ? 'a' : 'v');
    const sig = mode + ':' + (pref.fixo ? 'f' : '') + (pref.on ? '1' : '0') + vel.k + '#' + lista.map(e => e.tk + e.ticket).join('|') + '#' + (_tickOpts.totalAbertos || 0);
    if (sig === _tickSig && !box.hidden) return;   /* nada mudou: deixa correndo */
    _tickSig = sig;
    box.hidden = false;

    if (!lista.length) {
      box.classList.remove('nf-tk-off');
      box.innerHTML = `
      <button type="button" class="nf-tk-label" data-nf-act="inbox" title="Abrir novas entradas" aria-label="Novas entradas: 0">
        <span class="nf-tk-live nf-tk-live-ok" aria-hidden="true"></span><span class="nf-tk-lbl-txt">Novas entradas</span>
        <span class="nf-tk-count">0</span>
      </button>
      <div class="nf-tk-viewport nf-tk-parado"><span class="nf-tk-msg">Operação estável · aguardando novas entradas</span></div>
      <button type="button" class="nf-tk-all" data-nf-act="inbox" title="Abrir a lista de novas entradas">Ver todas</button>`;
      return;
    }

    const item = e => `<li class="nf-tk-item">
        <span class="nf-tk-dot nf-tk-${e.tk}" aria-hidden="true"></span>
        <b class="nf-tk-tipo">${usandoAbertos ? e.tk.toUpperCase() : (e.tk === 'ral' ? 'RAL aberta' : 'REC nova')}</b>
        <span class="nf-tk-num">${esc(e.ticket)}</span>
        ${e.cf ? `<span class="nf-tk-cf">${esc(e.cf)}</span>` : ''}
        ${e.sub ? `<span class="nf-tk-sub">${esc(e.sub)}</span>` : ''}
      </li>`;
    const seq = lista.map(item).join('');
    /* a faixa é duplicada para o laço ficar contínuo; velocidade acompanha a quantidade */
    const dur = Math.min(vel.seg * 18, Math.max(Math.round(vel.seg * 3.4), lista.length * vel.seg));
    const n = usandoAbertos ? (_tickOpts.totalAbertos || lista.length) : lista.length;
    const lblTxt = usandoAbertos ? 'Em tela' : 'Novas entradas';
    const dotCls = usandoAbertos ? 'nf-tk-live nf-tk-live-ok' : 'nf-tk-live';
    const actAttrs = usandoAbertos
      ? `data-nf-act="open-modal" data-nf-key="${esc(_tickOpts.playKey || 'ALL')}" data-nf-ral="${_tickOpts.playIsRal === false ? '0' : '1'}" data-nf-title="${esc(_tickOpts.playTitle || 'Chamados em tela')}"`
      : `data-nf-act="inbox"`;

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
      <div class="nf-tk-viewport nf-tk-parado"><span class="nf-tk-msg">Letreiro desligado · ${n} ${usandoAbertos ? (n === 1 ? 'chamado aberto' : 'chamados abertos') : (n === 1 ? 'nova entrada' : 'novas entradas')}</span></div>
      ${ctrl}
      <button type="button" class="nf-tk-all" ${actAttrs} title="Abrir a lista completa">Ver todas</button>`;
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
          <ul class="nf-tk-run" role="list" aria-hidden="true">${seq}</ul>
        </div>
      </div>
      ${ctrl}
      <button type="button" class="nf-tk-all" ${actAttrs} title="Abrir a lista completa">Ver todas</button>`;
    const trk = box.querySelector('.nf-tk-track');
    if (trk && typeof SIR_IS_BACKUP !== 'undefined' && SIR_IS_BACKUP) tkAjustar(trk, vel);   /* v272: novo letreiro só na BACKUP */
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

  /* API pública mínima (usada pelos ganchos acima e por verificações) */
  window.SirNetflix = { renderHero, renderTicker, calcularResumo, abrirEntradas, fecharEntradas,
    inboxOculta: () => document.body.classList.contains('nf-hero-largo') && !document.body.classList.contains('nf-entradas-aberto') };
})();
;/* ── js/comando.js ── */
/* ══════════════════════════════════════════════════════════════
   Busca rápida — Ctrl K (v83)
   Chave: "Busca rápida (Ctrl K)" (Configurações → Novidades).
   - Abre com Ctrl+K (⌘K no Mac), com "/" fora de campos de texto,
     pelo botão de lupa no cabeçalho ou pela barra do celular.
   - Procura: áreas (sigla/nome), tickets (número/designação) e
     comandos (só minhas áreas, novo torpedo, atualizar…).
   - Escolher uma área mostra o detalhe dela: RAL/REC/QUAL e os
     tickets mais perto de vencer o prazo, com barra de prazo.
   - Teclado: ↑ ↓ escolhe, Enter abre, Esc volta/fecha.
   ══════════════════════════════════════════════════════════════ */
const SirComando = (function () {
  const ligado = () => typeof SirRecursos === 'undefined' || SirRecursos.ativo('comando');
  let ov = null, inp = null, lista = null, det = null, itens = [], sel = 0, voltaFoco = null;
  const esc = s => (typeof escapeHtml === 'function' ? escapeHtml(String(s)) : String(s));
  const norm = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const md = (tk, k) => (typeof modalData !== 'undefined' && modalData && modalData[tk] && modalData[tk][k]) || [];

  function monta() {
    if (ov) return;
    ov = document.createElement('div');
    ov.className = 'cmd-overlay'; ov.hidden = true;
    ov.innerHTML = `<div class="cmd-box" role="dialog" aria-modal="true" aria-labelledby="cmd-lbl">
      <label id="cmd-lbl" for="cmd-inp" class="cmd-lbl">Buscar área, ticket ou comando</label>
      <div class="cmd-field">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>
        <input id="cmd-inp" type="text" autocomplete="off" spellcheck="false" role="combobox" aria-expanded="true" aria-controls="cmd-lista" aria-autocomplete="list" placeholder="Ex.: OE1, RAL-746901">
        <button type="button" class="cmd-fechar" aria-label="Fechar busca (Esc)">Esc</button>
      </div>
      <div id="cmd-lista" class="cmd-lista" role="listbox" aria-label="Resultados"></div>
      <div class="cmd-det" hidden></div>
      <p class="cmd-dica">↑ ↓ para escolher · Enter para abrir · Esc para voltar</p>
    </div>`;
    document.body.appendChild(ov);
    inp = ov.querySelector('#cmd-inp'); lista = ov.querySelector('#cmd-lista'); det = ov.querySelector('.cmd-det');
    inp.addEventListener('input', () => { sel = 0; busca(); });
    inp.addEventListener('keydown', tecla);
    ov.addEventListener('mousedown', e => { if (e.target === ov) fecha(); });
    ov.querySelector('.cmd-fechar').addEventListener('click', fecha);
    lista.addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (b) escolhe(+b.dataset.i); });
    ov.addEventListener('keydown', e => {   /* Esc volta/fecha; foco preso dentro da janela */
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); if (!det.hidden) volta(); else fecha(); return; }
      if (e.key !== 'Tab') return;
      const f = [...ov.querySelectorAll('input, button:not([disabled])')].filter(x => x.offsetParent !== null);
      if (!f.length) return;
      const a = f[0], z = f[f.length - 1];
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
      else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
    });
  }

  function comandos() {
    const c = [];
    const mine = typeof getUserSavedAreas === 'function' && getUserSavedAreas().length;
    if (mine && typeof setV2Scope === 'function') {
      c.push({ t: 'Mostrar só minhas áreas', s: 'Filtra o painel', f: () => setV2Scope('mine') });
      c.push({ t: 'Mostrar todas as áreas', s: 'Volta ao painel completo', f: () => setV2Scope('all') });
    }
    /* v173: "Novo torpedo" saiu da busca rápida a pedido */
    if (typeof loadNow === 'function') c.push({ t: 'Atualizar dados agora', s: 'Busca RAL e REC de novo', f: () => loadNow() });
    if (typeof openSettings === 'function') c.push({ t: 'Escolher minhas áreas', s: 'Abre Minhas Áreas', f: () => openSettings() });
    if (typeof openPersonalizacao === 'function') c.push({ t: 'Abrir configurações', s: 'Tema, densidade, novidades', f: () => openPersonalizacao() });
    if (typeof cycleThemeMode === 'function') c.push({ t: 'Trocar tema', s: 'Escuro ou claro suave', f: () => cycleThemeMode() });
    if (typeof playReconnectVideo === 'function') c.push({ t: 'Vídeo de reconexão (mingau)', s: 'Atalho Alt + mingau', f: () => playReconnectVideo('shortcut'), secreto: true });
    return c.map(x => ({ tipo: 'Comando', ...x }));
  }

  function busca() {
    const q = norm(inp.value.trim()), r = [];
    const cfs = typeof REGIONS !== 'undefined' ? Object.entries(REGIONS).flatMap(([g, o]) => Object.keys(o).map(cf => ({ cf, g }))) : [];
    for (const { cf, g } of cfs) {
      const nome = (typeof CF_NAMES !== 'undefined' && CF_NAMES[cf]) || '';
      if (!q || norm(cf).includes(q) || norm(nome).includes(q) || norm(g).includes(q)) {
        const nr = md('ral', cf).length, nc = md('rec', cf).length;
        r.push({ tipo: 'Área', t: `${cf} · ${nome || g}`, s: `${g} · ${nr} RAL · ${nc} REC`, cf, peso: q && norm(cf) === q ? 0 : 1, n: nr + nc });
      }
    }
    if (!q) r.sort((a, b) => b.n - a.n);
    if (q.length >= 2) {
      for (const tk of ['ral', 'rec']) {
        for (const it of md(tk, 'ALL')) {
          if (norm(it.ticket).replace(/\s+/g, '').includes(q.replace(/\s+/g, '')) || norm(it.designacao).includes(q)) {
            r.push({ tipo: 'Ticket', t: it.ticket, s: `${it.cfOrigem || ''} · ${it.designacao || ''}`, it, isRal: tk === 'ral', peso: 2 });
            if (r.filter(x => x.tipo === 'Ticket').length >= 8) break;
          }
        }
      }
    }
    /* v266: também procura nos tickets da LIXEIRA (inteira, os mais recentes primeiro) — por enquanto só na backup */
    if (q.length >= 3 && naBackup()) {
      if (lixoQ === q) r.push(...lixoRes);
      else {                                   /* procura na lixeira com uma pausa curta: digitar não trava */
        clearTimeout(lixoT);
        lixoT = setTimeout(() => { lixoRes = buscaLixeira(q); lixoQ = q; if (inp && norm(inp.value.trim()) === q) busca(); }, 150);
      }
    }
    const cmds = comandos().filter(c => c.secreto
      ? (q.length >= 3 && (norm(c.t).includes(q) || norm(c.s).includes(q)))
      : (!q || norm(c.t).includes(q) || norm(c.s).includes(q)));
    itens = r.sort((a, b) => (a.peso || 1) - (b.peso || 1)).slice(0, q ? 12 : 8).concat(cmds.slice(0, q ? 6 : 4));
    if (sel >= itens.length) sel = 0;
    desenha();
  }

  const naBackup = () => typeof SIR_IS_BACKUP !== 'undefined' && SIR_IS_BACKUP;
  let lixoQ = '', lixoRes = [], lixoT = 0, lixoIdx = null, lixoIdxVer = -1;
  /* índice da lixeira com o texto já normalizado — refeito só quando a lixeira muda */
  function indiceLixeira() {
    const ver = typeof _trashVer !== 'undefined' ? _trashVer : _trash.length;
    if (lixoIdx && lixoIdxVer === ver && lixoIdx.length === _trash.length) return lixoIdx;
    lixoIdx = _trash.filter(e => e && e.item).map(e => ({ e, tk: norm(e.item.ticket).replace(/\s+/g, ''), tx: norm((e.item.designacao || '') + ' ' + (e.item.extra || '')) }));
    lixoIdx.sort((a, b) => (b.e.at || 0) - (a.e.at || 0));      /* mais recentes primeiro: dá para parar cedo */
    lixoIdxVer = ver; lixoQ = ''; return lixoIdx;
  }
  function buscaLixeira(q) {
    if (!naBackup() || typeof _trash === 'undefined' || !Array.isArray(_trash) || !_trash.length) return [];
    const qs = q.replace(/\s+/g, ''), achados = [];
    let emTela = null;
    for (const x of indiceLixeira()) {
      if (!x.tk.includes(qs) && !x.tx.includes(q)) continue;
      if (!emTela) emTela = new Set(['ral', 'rec'].flatMap(tk => md(tk, 'ALL').map(it => it.ticket)));
      if (emTela.has(x.e.item.ticket)) continue;
      achados.push(x.e);
      if (achados.length >= 6) break;
    }
    const quando = ts => { try { return new Date(ts).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: '2-digit', hour: '2-digit', minute: '2-digit' }).replace(',', ''); } catch (e) { return ''; } };
    const tipo = { ral: 'RAL', rec: 'REC', qual: 'RAL Qualidade' };
    return achados.map(e => ({
      tipo: 'Lixeira', t: e.item.ticket,
      s: `${tipo[e.tk] || 'RAL'} · ${e.item.cfOrigem || ''} · saiu em ${quando(e.at)}${e.item.designacao ? ' · ' + e.item.designacao : ''}`,
      lixo: e, peso: 3
    }));
  }
  /* abre a lixeira já filtrada no ticket escolhido (na aba certa e no escopo que mostra a área dele) */
  function abreNaLixeira(e) {
    if (typeof openTrash !== 'function') return;
    let escopoAntes = null;
    try {
      const areas = typeof getUserSavedAreas === 'function' ? getUserSavedAreas() : [];
      if (areas.length && !areas.includes(e.item.cfOrigem) && typeof LS_TRASH_SCOPE !== 'undefined') {
        escopoAntes = localStorage.getItem(LS_TRASH_SCOPE);
        localStorage.setItem(LS_TRASH_SCOPE, 'all');
      }
    } catch (err) { window._sirIgnora?.(err, 'comando:lixo-escopo'); }
    try { openTrash(e.tk === 'rec' ? 'rec' : e.tk === 'qual' ? 'qual' : 'ral'); }
    catch (err) { window._sirIgnora?.(err, 'comando:lixo-abrir'); return; }
    /* ao fechar a lixeira, o escopo volta a ser o que você usava */
    const ov = document.getElementById('modal-overlay');
    if (escopoAntes !== null && ov) {
      const mo = new MutationObserver(() => {
        if (ov.classList.contains('active')) return;
        mo.disconnect();
        try { localStorage.setItem(LS_TRASH_SCOPE, escopoAntes); } catch (err) { window._sirIgnora?.(err, 'comando:lixo-volta'); }
      });
      mo.observe(ov, { attributes: true, attributeFilter: ['class'] });
    }
    let tent = 0;
    const preenche = () => {
      const f = document.getElementById('modal-filter-input');
      if (!f) { if (++tent < 10) setTimeout(preenche, 60); return; }
      f.value = e.item.ticket;
      f.dispatchEvent(new Event('input', { bubbles: true }));
      if (typeof filterModalTable === 'function') filterModalTable();
    };
    setTimeout(preenche, 60);
  }

  function desenha() {
    lista.innerHTML = itens.length ? itens.map((x, i) =>
      `<button type="button" role="option" tabindex="-1" id="cmd-o${i}" data-i="${i}" class="cmd-item${i === sel ? ' on' : ''}" aria-selected="${i === sel}">
        <b class="cmd-tipo">${x.tipo}</b><span class="cmd-txt"><span>${esc(x.t)}</span><small>${esc(x.s)}</small></span>
      </button>`).join('') : '<p class="cmd-vazio">Nada encontrado. Tente a sigla da área (ex.: OE1) ou o número do ticket.</p>';
    if (itens.length) inp.setAttribute('aria-activedescendant', 'cmd-o' + sel); else inp.removeAttribute('aria-activedescendant');
    const on = lista.querySelector('.on'); if (on) on.scrollIntoView({ block: 'nearest' });
  }

  function tecla(e) {
    if (e.key === 'ArrowDown') { e.preventDefault(); sel = (sel + 1) % Math.max(1, itens.length); desenha(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); sel = (sel - 1 + itens.length) % Math.max(1, itens.length); desenha(); }
    else if (e.key === 'Enter') { e.preventDefault(); if (itens[sel]) escolhe(sel); }
  }

  function escolhe(i) {
    const x = itens[i];
    if (!x) return;
    if (x.tipo === 'Área') return detalhe(x.cf);
    if (x.tipo === 'Lixeira') { fecha(); abreNaLixeira(x.lixo); return; }
    if (x.tipo === 'Ticket') { fecha(); if (typeof openModal === 'function') openModal(x.it.cfOrigem, x.isRal, `${x.isRal ? 'RAL' : 'REC'} :: ${x.it.cfOrigem}`, x.it.ticket); return; }
    fecha(); x.f();
  }

  function detalhe(cf) {
    const nome = (typeof CF_NAMES !== 'undefined' && CF_NAMES[cf]) || '';
    const tks = [];
    for (const tk of ['ral', 'rec']) for (const it of md(tk, cf)) {
      const s = typeof calcSla === 'function' ? calcSla(it.abertura, tk === 'ral') : null;
      if (s) tks.push({ it, isRal: tk === 'ral', rest: s.remaining, lim: (tk === 'ral' ? 6 : 4) * 3600000 });
    }
    /* mais perto de vencer primeiro: os que ainda estão no prazo (menor tempo restante), depois os atrasados mais recentes */
    tks.sort((a, b) => (a.rest < 0) - (b.rest < 0) || (a.rest >= 0 ? a.rest - b.rest : b.rest - a.rest));
    const ordenados = normalizadosNoFim(tks, x => isNormalizado(x.isRal ? 'ral' : 'rec', x.it));
    const hm = ms => { const m = Math.round(Math.abs(ms) / 60000); return `${Math.floor(m / 60)}h${String(m % 60).padStart(2, '0')}`; };
    const linhas = ordenados.slice(0, 6).map(x => {
      const pct = Math.min(100, Math.max(4, (1 - x.rest / x.lim) * 100));
      const cor = x.rest < 3600000 ? 'var(--v2-crit)' : x.rest <= 2 * 3600000 ? 'var(--v2-warn)' : 'var(--text-muted)';   /* vencido ou < 1h · até 2h · resto */
      return `<button type="button" class="cmd-tk" data-cf="${esc(cf)}" data-tk="${esc(x.it.ticket)}" data-ral="${x.isRal}" style="--c:${cor}">
        <span><b>${esc(x.it.ticket)}</b><small>${x.isRal ? 'RAL · prazo 6h' : 'REC · prazo 4h'}</small></span>
        <span class="cmd-tk-mid"><span>${esc(x.it.designacao || '')}</span><i style="width:${pct.toFixed(0)}%"></i></span>
        <b class="cmd-tk-r">${x.rest < 0 ? '+' + hm(x.rest) + ' atrasado' : 'faltam ' + hm(x.rest)}</b>
      </button>`;
    }).join('') || '<p class="cmd-vazio">Nenhum ticket aberto nesta área.</p>';
    const q = typeof qualCount === 'function' ? qualCount(cf) : '—';
    det.innerHTML = `<div class="cmd-det-top">
        <button type="button" class="cmd-voltar" aria-label="Voltar aos resultados">‹ Voltar</button>
        <h2 class="cmd-det-tit">${esc(cf)} · ${esc(nome)}</h2>
        <span class="cmd-det-n"><span>RAL <b>${md('ral', cf).length}</b></span><span>REC <b>${md('rec', cf).length}</b></span><span>QUAL <b>${q}</b></span></span>
      </div>
      <h3 class="cmd-det-sub">Mais perto de vencer o prazo</h3>
      <div class="cmd-det-lista">${linhas}</div>
      <div class="cmd-det-acoes">
        <button type="button" class="cmd-btn" data-lista="ral">Abrir lista de RAL</button>
        <button type="button" class="cmd-btn" data-lista="rec">Abrir lista de REC</button>
      </div>`;
    det.hidden = false; lista.hidden = true;
    det.querySelector('.cmd-voltar').onclick = volta;
    det.querySelectorAll('[data-lista]').forEach(b => b.onclick = () => { const r = b.dataset.lista === 'ral'; fecha(); openModal(cf, r, `${r ? 'RAL' : 'REC'} :: ${cf}`); });
    det.querySelectorAll('.cmd-tk').forEach(b => b.onclick = () => { const r = b.dataset.ral === 'true'; fecha(); openModal(b.dataset.cf, r, `${r ? 'RAL' : 'REC'} :: ${b.dataset.cf}`, b.dataset.tk); });
    det.querySelector('.cmd-voltar').focus();
  }
  function volta() { det.hidden = true; lista.hidden = false; inp.focus(); }

  function abre() {
    if (!ligado()) return;
    monta();
    voltaFoco = document.activeElement;
    ov.hidden = false; det.hidden = true; lista.hidden = false;
    inp.value = ''; sel = 0; busca();
    requestAnimationFrame(() => { ov.classList.add('on'); inp.focus(); });
  }
  function fecha() {
    if (!ov || ov.hidden) return;
    ov.classList.remove('on'); ov.hidden = true;
    if (voltaFoco && voltaFoco.focus) try { voltaFoco.focus({ preventScroll: true }); } catch (e) { window._sirIgnora?.(e, 'comando:171'); }
  }

  document.addEventListener('keydown', e => {
    if (!ligado()) return;
    const k = (e.key || '').toLowerCase();
    if ((e.ctrlKey || e.metaKey) && k === 'k') { e.preventDefault(); ov && !ov.hidden ? fecha() : abre(); return; }
    if (k === '/' && !e.ctrlKey && !e.metaKey && !e.altKey) {
      const t = e.target, tag = (t.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || t.isContentEditable) return;
      if (document.querySelector('.modal-overlay.active')) return;
      e.preventDefault(); abre();
    }
  });

  /* Botão de lupa no cabeçalho */
  function botao() {
    const quick = document.getElementById('hdr-quick');
    let b = document.getElementById('btn-cmd');
    if (!quick) return;
    if (!b) {
      b = document.createElement('button');
      b.type = 'button'; b.id = 'btn-cmd'; b.className = 'btn-settings btn-icon btn-cmd';
      b.title = 'Buscar (Ctrl K)'; b.setAttribute('aria-label', 'Buscar área, ticket ou comando');
      b.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>';
      b.addEventListener('click', abre);
      quick.insertBefore(b, quick.firstChild);
    }
    b.hidden = !ligado();
  }
  document.addEventListener('DOMContentLoaded', botao);
  document.addEventListener('sir-recursos', e => { if (e.detail.id === 'comando') { botao(); if (!e.detail.ativo) fecha(); } });

  return { abre, fecha };
})();
;/* ── js/nav-celular.js ── */
/* ══════════════════════════════════════════════════════════════
   Barra inferior no celular (v83)
   Chave: "Barra inferior no celular" (Configurações → Novidades).
   Só aparece em telas de até 640px. Quatro atalhos ao alcance do
   polegar: Painel (volta ao topo), Entradas (abre as novas entradas),
   Buscar (busca rápida) e Torpedos.
   ══════════════════════════════════════════════════════════════ */
(function () {
  const ligado = () => typeof SirRecursos === 'undefined' || SirRecursos.ativo('navcel');
  const ico = {
    painel: '<path d="M3 3h7v9H3zM14 3h7v5h-7zM14 12h7v9h-7zM3 16h7v5H3z"/>',
    entradas: '<path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.5 5.1 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.5-6.9A2 2 0 0 0 16.8 4H7.2a2 2 0 0 0-1.7 1.1z"/>',
    buscar: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>',
    torpedos: '<path d="M22 2 11 13"/><path d="M22 2 15 22l-4-9-9-4z"/>'
  };
  const acoes = {
    painel: () => window.scrollTo({ top: 0, behavior: 'smooth' }),
    entradas: () => {
      if (typeof setInboxBodyVisible === 'function') setInboxBodyVisible(true);
      const s = document.getElementById('inbox-section'); if (s) s.scrollIntoView({ behavior: 'smooth', block: 'start' });
    },
    buscar: () => { if (typeof SirComando !== 'undefined') SirComando.abre(); },
    torpedos: () => { if (typeof openTorpedos === 'function') openTorpedos(); }
  };
  function monta() {
    let nav = document.getElementById('nav-celular');
    if (!nav) {
      nav = document.createElement('nav');
      nav.id = 'nav-celular'; nav.className = 'nav-celular'; nav.setAttribute('aria-label', 'Atalhos');
      nav.innerHTML = [['painel', 'Painel'], ['entradas', 'Entradas'], ['buscar', 'Buscar']]  /* v173: Torpedos saiu a pedido */.map(([k, t]) =>
        `<button type="button" data-nav="${k}"${k === 'painel' ? ' class="on"' : ''}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ico[k]}</svg>
          <span>${t}</span></button>`).join('');
      nav.addEventListener('click', e => {
        const b = e.target.closest('[data-nav]'); if (!b) return;
        if (b.dataset.nav === 'painel' || b.dataset.nav === 'entradas') nav.querySelectorAll('[data-nav]').forEach(x => x.classList.toggle('on', x === b));
        acoes[b.dataset.nav]();
      });
      document.body.appendChild(nav);
    }
    const busca = nav.querySelector('[data-nav="buscar"]');
    if (busca) busca.hidden = typeof SirRecursos !== 'undefined' && !SirRecursos.ativo('comando');
    nav.hidden = !ligado();
  }
  document.addEventListener('DOMContentLoaded', monta);
  document.addEventListener('sir-recursos', monta);
})();
;/* ── js/janelas.js ── */
/* ══════════════════════════════════════════════════════════════
   Acessibilidade das janelas e botões (v83) — correção, sem chave
   - Toda janela (.modal-overlay) vira um diálogo de verdade: ao abrir,
     o foco vai para dentro dela e o Tab fica preso nela; ao fechar,
     o foco volta para o botão que a abriu.
   - Botões só com símbolo (×, ▲, ▼, ⎘) ganham nome para o leitor de tela.
   - Buscas com só "placeholder" ganham nome.
   - Avisos que aparecem sozinhos (toasts) passam a ser lidos.
   ══════════════════════════════════════════════════════════════ */
(function () {
  const FOCAVEIS = 'button:not([disabled]), [href], input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
  const visiveis = box => [...box.querySelectorAll(FOCAVEIS)].filter(el => el.offsetParent !== null || el === document.activeElement);
  const origem = new WeakMap();
  let n = 0;

  function prepara(ov) {
    const box = ov.querySelector('.modal-content') || ov;
    if (box.getAttribute('role') !== 'dialog') {
      box.setAttribute('role', 'dialog');
      box.setAttribute('aria-modal', 'true');
      const t = box.querySelector('.modal-title');
      if (t) { if (!t.id) t.id = 'jan-tit-' + (++n); box.setAttribute('aria-labelledby', t.id); }
    }
    return box;
  }
  function abriu(ov) {
    const box = prepara(ov);
    const ae = document.activeElement;
    if (ae && !box.contains(ae)) origem.set(ov, ae);
    setTimeout(() => {   /* espera a janela aparecer */
      if (box.contains(document.activeElement)) return;
      const alvo = box.querySelector('[autofocus]') || box.querySelector('input:not([type="hidden"]), textarea') || box.querySelector('.modal-close-btn') || visiveis(box)[0];
      if (alvo) try { alvo.focus({ preventScroll: true }); } catch (e) { window._sirIgnora?.(e, 'janelas:33'); }
    }, 60);
  }
  function fechou(ov) {
    const o = origem.get(ov);
    origem.delete(ov);
    if (o && document.contains(o) && !document.querySelector('.modal-overlay.active')) try { o.focus({ preventScroll: true }); } catch (e) { window._sirIgnora?.(e, 'janelas:39'); }
  }

  const obs = new MutationObserver(lista => {
    for (const m of lista) {
      const ov = m.target;
      if (!ov.classList || !ov.classList.contains('modal-overlay')) continue;
      const ativo = ov.classList.contains('active'), era = (m.oldValue || '').split(/\s+/).includes('active');
      if (ativo && !era) abriu(ov);
      else if (!ativo && era) fechou(ov);
    }
  });

  /* Tab preso na janela aberta mais acima */
  document.addEventListener('keydown', e => {
    if (e.key !== 'Tab' || e.defaultPrevented) return;
    if (document.activeElement && document.activeElement.closest && document.activeElement.closest('.cmd-overlay')) return;   /* a busca rápida cuida do próprio foco */
    const abertas = [...document.querySelectorAll('.modal-overlay.active')];
    if (!abertas.length) return;
    const box = prepara(abertas[abertas.length - 1]);
    const f = visiveis(box);
    if (!f.length) return;
    const a = f[0], z = f[f.length - 1];
    if (!box.contains(document.activeElement)) { e.preventDefault(); a.focus(); }
    else if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
    else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
  });

  /* Nomes para botões só com símbolo e campos só com placeholder */
  const NOMES = { '×': 'Fechar', '✕': 'Fechar', '⎘': 'Copiar', '···': 'Mais opções', '+': 'Adicionar' };
  function nomeia(raiz) {
    raiz.querySelectorAll('button:not([aria-label])').forEach(b => {
      const t = b.textContent.trim();
      if (NOMES[t]) b.setAttribute('aria-label', NOMES[t]);
      else if (t === '▲' || t === '▼') {
        /* v176: a ação saiu do onclick para data-acao-click (js/acoes-index.js) */
        const idA = b.getAttribute('data-acao-click'), fnA = idA && typeof SIR_ACOES_INDEX === 'object' && SIR_ACOES_INDEX[idA];
        const a = (b.getAttribute('onclick') || (fnA ? String(fnA) : '')).match(/adjustCountdown\((-?\d+)\)/);
        if (a) { const v = +a[1]; b.setAttribute('aria-label', `${v > 0 ? 'Mais' : 'Menos'} ${Math.abs(v) >= 60 ? '1 minuto' : '1 segundo'}`); }
      } else if (!t && b.title) b.setAttribute('aria-label', b.title);
    });
    raiz.querySelectorAll('input[placeholder]:not([aria-label]):not([id]), input[placeholder][id]:not([aria-label])').forEach(i => {
      if (i.id && document.querySelector(`label[for="${i.id}"]`)) return;
      i.setAttribute('aria-label', i.placeholder.replace(/\.\.\.$/, '').replace(/\n.*/s, ''));
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('.modal-overlay').forEach(ov => { prepara(ov); obs.observe(ov, { attributes: true, attributeFilter: ['class'], attributeOldValue: true }); });
    nomeia(document);
    new MutationObserver(l => l.forEach(m => m.addedNodes.forEach(nd => { if (nd.nodeType === 1) nomeia(nd); })))
      .observe(document.body, { childList: true, subtree: true });
    const t = document.getElementById('action-toasts');
    if (t) { t.setAttribute('role', 'status'); t.setAttribute('aria-live', 'polite'); }
    const w = document.getElementById('warning-toast');
    if (w) w.setAttribute('role', 'status');
  });
})();
;/* ── js/backup.js ── */
/* ── Backup / Restore completo de dados do usuário ──
   v130: o arquivo sai cifrado com senha (AES-256-GCM, chave derivada por
   PBKDF2-SHA256 com 310 mil voltas e sal aleatório). A senha não é guardada
   em lugar nenhum. Arquivos antigos (sem senha) continuam sendo restaurados. */

const BACKUP_FORMATO = 'sir-backup-cifrado';
const BACKUP_ITER = 310000;
const _bkB64 = u8 => { let t = ''; for (let i = 0; i < u8.length; i += 0x8000) t += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(t); };
const _bkU8 = b64 => Uint8Array.from(atob(b64), c => c.charCodeAt(0));
async function _bkChave(senha, sal, iter) {
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(senha), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: sal, iterations: iter }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}
async function backupCifrar(obj, senha) {
  const sal = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
  const chave = await _bkChave(senha, sal, BACKUP_ITER);
  const dados = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, chave, new TextEncoder().encode(JSON.stringify(obj))));
  return { formato: BACKUP_FORMATO, v: 3, ts: Date.now(), cifra: 'AES-256-GCM', kdf: 'PBKDF2-SHA256', iter: BACKUP_ITER, sal: _bkB64(sal), iv: _bkB64(iv), dados: _bkB64(dados) };
}
async function backupDecifrar(pac, senha) {
  const iter = Math.min(2000000, Math.max(100000, Number(pac.iter) || BACKUP_ITER));
  const chave = await _bkChave(senha, _bkU8(pac.sal), iter);
  try {
    const txt = new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: _bkU8(pac.iv) }, chave, _bkU8(pac.dados)));
    return JSON.parse(txt);
  } catch (e) { throw new Error('Senha incorreta ou arquivo alterado'); }
}

const BACKUP_LS_KEYS = [
  'sir_minhas_areas',
  'sir_presets',
  'minha_central_scripts',
  'minhas_variacoes_bw',
  'usuario_nome_bw',
  'cop_rede_premium_data',
  'sir_sound_enabled',
  'sir_high_contrast',
  'sir_compact',
  'cop_checklist_templates',
  'cop_checklist_active',
  'sir_table_state_v5',
  'sir_inbox_state_v5',
  'sir_ticket_state_v5',
];

function openBackupModal() {
  document.getElementById('backup-modal').classList.add('active');
  renderBackupInfo();
  /* Reset file input */
  const inp = document.getElementById('backup-file-input');
  const lbl = document.getElementById('backup-file-label');
  const btn = document.getElementById('btn-import-backup');
  if (inp) inp.value = '';
  if (lbl) lbl.textContent = 'Nenhum arquivo selecionado';
  if (btn) btn.disabled = true;
}

function closeBackupModal() {
  document.getElementById('backup-modal').classList.remove('active');
}

async function exportBackup() {
  const modal = document.getElementById('backup-modal');
  const s1 = document.getElementById('backup-senha'), s2 = document.getElementById('backup-senha2');
  /* Chamado de fora da janela (Configurações, Minha conta): abre a janela para criar a senha */
  if (!modal || !modal.classList.contains('active') || !s1) {
    if (modal) { openBackupModal(); setTimeout(() => document.getElementById('backup-senha')?.focus(), 60); }
    showActionToast('Crie uma senha para proteger o arquivo de backup', 'info');
    return;
  }
  const senha = s1.value;
  if (senha.length < 8) { showActionToast('A senha do backup precisa ter pelo menos 8 caracteres', 'error'); s1.focus(); return; }
  if (senha !== (s2 ? s2.value : '')) { showActionToast('As senhas não são iguais', 'error'); s2 && s2.focus(); return; }

  const btn = document.getElementById('btn-export-backup');
  const origText = btn ? btn.textContent : '';
  if (btn) { btn.disabled = true; btn.textContent = 'Cifrando...'; }

  try {
    const backup = { version: 2, ts: Date.now(), localStorage: {}, historico: [] };
    BACKUP_LS_KEYS.forEach(k => {
      const v = localStorage.getItem(k);
      if (v !== null) backup.localStorage[k] = v;
    });
    backup.historico = await dbGetAllHistorico();

    const pacote = await backupCifrar(backup, senha);
    const blob = new Blob([JSON.stringify(pacote)], { type: 'application/json' });
    const a    = document.createElement('a');
    a.href     = URL.createObjectURL(blob);
    a.download = `sir-backup-${new Date().toLocaleDateString('pt-BR').replace(/\//g,'-')}.sirbak`;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { document.body.removeChild(a); URL.revokeObjectURL(a.href); }, 400);

    s1.value = ''; if (s2) s2.value = '';
    showActionToast('Backup protegido por senha exportado', 'success');
    renderBackupInfo();
  } catch(e) {
    showActionToast('Erro ao exportar backup', 'error');
    console.error(e);
  } finally {
    if (btn) { btn.disabled = false; btn.textContent = origText; }
  }
}

/* v171 — Conferência do arquivo antes de restaurar:
   1º clique lê e confere o arquivo e mostra o que vai ser trocado; 2º clique (Confirmar) grava. */
const BK_MAX_BYTES = 20 * 1024 * 1024;
const BK_ROTULO = {
  sir_minhas_areas: 'Minhas áreas', sir_presets: 'Seleções rápidas', minha_central_scripts: 'Textos prontos',
  minhas_variacoes_bw: 'Máscaras', usuario_nome_bw: 'Nome nas máscaras', cop_rede_premium_data: 'Torpedos',
  sir_sound_enabled: 'Alerta sonoro', sir_high_contrast: 'Alto contraste', sir_compact: 'Densidade',
  cop_checklist_templates: 'Checklists (modelos)', cop_checklist_active: 'Checklists (em uso)',
  sir_table_state_v5: 'Estado das tabelas', sir_inbox_state_v5: 'Novas entradas', sir_ticket_state_v5: 'Classificação e notas dos tickets',
};
let _bkPendente = null;

function _bkConferir(backup) {
  const erros = [], ok = {};
  if (!backup || typeof backup !== 'object' || Array.isArray(backup)) throw new Error('Arquivo inválido');
  if (!backup.version || !Number.isFinite(+backup.ts) || +backup.ts < Date.parse('2024-01-01') || +backup.ts > Date.now() + 86400000)
    throw new Error('Arquivo inválido (sem versão ou data)');
  const ls = backup.localStorage;
  if (ls != null && (typeof ls !== 'object' || Array.isArray(ls))) throw new Error('Arquivo inválido (dados)');
  for (const [k, v] of Object.entries(ls || {})) {
    if (!BACKUP_LS_KEYS.includes(k)) { erros.push(`ignorado: ${k}`); continue; }
    if (typeof v !== 'string' || v.length > 5 * 1024 * 1024) { erros.push(`ignorado: ${BK_ROTULO[k] || k} (formato)`); continue; }
    /* valores que o painel guarda como JSON precisam continuar sendo JSON válido */
    if (/^[\[{]/.test(v.trim())) { try { JSON.parse(v); } catch (e) { erros.push(`ignorado: ${BK_ROTULO[k] || k} (corrompido)`); continue; } }
    ok[k] = v;
  }
  let hist = [];
  if (backup.historico != null) {
    if (!Array.isArray(backup.historico)) throw new Error('Arquivo inválido (históricos)');
    hist = backup.historico.filter(h => h && typeof h === 'object' && !Array.isArray(h))
      .map(h => ({ designacao: String(h.designacao ?? '').slice(0, 300), observacao: String(h.observacao ?? '').slice(0, 1000),
                   texto: String(h.texto ?? '').slice(0, 50000), ts: Number.isFinite(+h.ts) ? +h.ts : Date.now() }))
      .slice(0, 5000);
    if (hist.length < backup.historico.length) erros.push(`${backup.historico.length - hist.length} histórico(s) ignorado(s)`);
  }
  if (!Object.keys(ok).length && !hist.length) throw new Error('O arquivo não tem nada para restaurar');
  return { ts: +backup.ts, ok, hist, erros };
}

function _bkResumoHTML(c) {
  const e = typeof escapeHtml === 'function' ? escapeHtml : String;
  const itens = Object.keys(c.ok).map(k => `<li>${e(BK_ROTULO[k] || k)}${localStorage.getItem(k) !== null ? ' <small>(substitui o atual)</small>' : ''}</li>`);
  if (c.hist.length) itens.push(`<li>Históricos: ${c.hist.length} <small>(substitui os ${'atuais'})</small></li>`);
  return `<div class="bk-resumo" role="status"><b>Backup de ${e(new Date(c.ts).toLocaleString('pt-BR'))} — vai trocar:</b><ul>${itens.join('')}</ul>${
    c.erros.length ? `<p class="backup-warn">${c.erros.slice(0, 6).map(e).join('<br>')}${c.erros.length > 6 ? '<br>…' : ''}</p>` : ''}</div>`;
}

async function importBackup() {
  const fileInput = document.getElementById('backup-file-input');
  const file = fileInput.files[0];
  if (!file) return;

  const btn = document.getElementById('btn-import-backup');
  btn.disabled = true;

  try {
    /* 2º clique: grava o que já foi conferido */
    if (_bkPendente && _bkPendente.file === file) {
      const c = _bkPendente.c; _bkPendente = null;
      btn.textContent = 'Restaurando...';
      for (const [k, v] of Object.entries(c.ok)) localStorage.setItem(k, v);
      if (c.hist.length) {
        await dbClearHistorico();
        for (const h of c.hist) await dbSaveHistorico(h);
      }
      showActionToast(`Backup de ${new Date(c.ts).toLocaleString('pt-BR')} restaurado! Recarregando...`, 'success');
      setTimeout(() => location.reload(), 1800);
      return;
    }

    /* 1º clique: confere o arquivo */
    if (file.size > BK_MAX_BYTES) throw new Error('Arquivo grande demais (máx. 20 MB)');
    btn.textContent = 'Conferindo...';
    let backup;
    try { backup = JSON.parse(await file.text()); } catch (e) { throw new Error('O arquivo não é um backup do SIR'); }

    if (backup && backup.formato === BACKUP_FORMATO) {
      const inp = document.getElementById('backup-senha-imp');
      const senha = inp ? inp.value : '';
      if (!senha) { inp && inp.focus(); throw new Error('Digite a senha do backup'); }
      backup = await backupDecifrar(backup, senha);
      if (inp) inp.value = '';
    }

    const c = _bkConferir(backup);
    _bkPendente = { file, c };
    let box = document.getElementById('bk-resumo');
    if (!box) { box = document.createElement('div'); box.id = 'bk-resumo'; btn.insertAdjacentElement('beforebegin', box); }
    box.innerHTML = _bkResumoHTML(c);
    btn.textContent = '✓ Confirmar restauração';
    btn.disabled = false;
  } catch(e) {
    _bkPendente = null;
    showActionToast('Erro ao restaurar: ' + e.message, 'error');
    btn.disabled = false; btn.textContent = '↺ Restaurar Backup';
  }
}

function handleBackupFileSelect() {
  const fileInput = document.getElementById('backup-file-input');
  const btn       = document.getElementById('btn-import-backup');
  const label     = document.getElementById('backup-file-label');
  const file      = fileInput.files[0];
  if (!file) return;
  label.textContent = file.name;
  _bkPendente = null;
  const box = document.getElementById('bk-resumo'); if (box) box.remove();
  btn.textContent = '↺ Restaurar Backup';
  btn.disabled = false;
}

function renderBackupInfo() {
  const el = document.getElementById('backup-info');
  if (!el) return;

  const totalLS = BACKUP_LS_KEYS.filter(k => localStorage.getItem(k) !== null).length;
  const scripts = JSON.parse(localStorage.getItem('minha_central_scripts') || '[]').length;
  const areas   = JSON.parse(localStorage.getItem('sir_minhas_areas') || '[]').length;
  const presets = JSON.parse(localStorage.getItem('sir_presets') || '[]').length;

  dbGetAllHistorico().then(hist => {
    el.innerHTML = `
      <div class="backup-stat"><span>Áreas salvas</span><strong>${areas}</strong></div>
      <div class="backup-stat"><span>Predefinições</span><strong>${presets}</strong></div>
      <div class="backup-stat"><span>Textos prontos</span><strong>${scripts}</strong></div>
      <div class="backup-stat"><span>Históricos</span><strong>${hist.length}</strong></div>
      <div class="backup-stat"><span>Chaves de dados</span><strong>${totalLS} / ${BACKUP_LS_KEYS.length}</strong></div>
    `;
  });
}
;/* ── js/siglas.js ── */
let siglasLoaded = false;

function openSiglas() {
  const overlay = document.getElementById('siglas-modal');
  const iframe  = document.getElementById('siglas-iframe');

  /* Carrega o arquivo só na primeira abertura (evita recarregar 21 MB toda vez) */
  if (!siglasLoaded) {
    iframe.src = 'tools/buscador_siglas.html';
    siglasLoaded = true;
  }

  overlay.classList.add('active');
}

function closeSiglas() {
  document.getElementById('siglas-modal').classList.remove('active');
}
;/* ── js/siglas-busca.js ── */
/* ══════════════════════════════════════════════════════════════
   v69 — Busca de siglas (lógica pura, sem tela)
   Usada pelo trabalhador em segundo plano (js/siglas-worker.js) e,
   se o aparelho não tiver esse recurso, pela própria página.
   Mesmas regras de antes: "ARS RP", "ARSRP" e "ars-rp" acham a
   mesma sigla; com 3+ letras também procura no endereço, prédio e
   empresa.
   data/siglas.json: { cols:[sigla, endereco, uf, tipo, nomeFantasia, razaoSocial, predio], dic:{uf,tipo,ng,rs,pr}, rows }
   ══════════════════════════════════════════════════════════════ */
var SiglasBusca = (function () {
  const norm = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase().replace(/\s+/g, ' ').trim();
  const compact = s => String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  let rows = null, dic = null, idx = null;

  function carregar(json) { rows = json.rows; dic = json.dic; idx = null; }
  function pronto() { return !!rows; }
  function total() { return rows ? rows.length : 0; }
  function item(i) {
    const r = rows[i];
    return { sigla: r[0], end: r[1], uf: dic.uf[r[2]], tipo: dic.tipo[r[3]], fantasia: dic.ng[r[4]], razao: dic.rs[r[5]], predio: dic.pr[r[6]] };
  }
  function indice() {
    if (!idx) idx = rows.map(r => ({ c: compact(r[0]), n: norm(r[0]),
      a: norm([r[0], r[1], dic.ng[r[4]], dic.rs[r[5]], dic.pr[r[6]]].join(' ')) }));
    return idx;
  }
  /* → { exact, starts, has, text }: listas de posições, da mais parecida para a menos */
  function buscar(q) {
    const out = { exact: [], starts: [], has: [], text: [] };
    if (!rows) return out;
    const qn = norm(q), qc = compact(q);
    if (!qn) return out;
    indice().forEach((x, i) => {
      if (qc && x.c === qc) out.exact.push(i);
      else if (qc && x.c && x.c.startsWith(qc)) out.starts.push(i);
      else if (qc && x.c && x.c.includes(qc)) out.has.push(i);
      else if (qn.length >= 3 && x.a.includes(qn)) out.text.push(i);
    });
    const by = (a, b) => idx[a].n.localeCompare(idx[b].n);
    out.starts.sort(by); out.has.sort(by); out.text.sort(by);
    return out;
  }
  return { carregar, pronto, total, item, indice, buscar };
})();
;/* ── js/nodes.js ── */
/* ══════════════════════════════════════════════════════════════
   Endereços de Node
   - Busca por node → título + HEADEND/HUB, ROTA, SEGMENTAÇÃO,
     FABRICANTE, MODELO, ENDEREÇO, NÚMERO/REFERÊNCIA
   - Botão de balão (pino) abre o endereço no Google Maps
   - A base fica no servidor, protegida pela chave do SIR
     (não vai para o GitHub público). Fica guardada no aparelho
     para abrir rápido e funcionar sem internet.
   - "Atualizar base": escolha a planilha .xlsx; ela é lida aqui
     mesmo no aparelho e enviada ao servidor para todos.
   Linha: [node, headend, rota, segmentação, fabricante, modelo, endereço, número/ref, região]
   - v59: a mesma busca também procura nas SIGLAS (base do antigo
     "Buscador de Siglas", em data/siglas.json — carregada só quando
     a janela abre). Resultados de siglas usam o mesmo cartão.
   ══════════════════════════════════════════════════════════════ */

const LS_NODES = 'sir_nodes_cache';
const NODES_MAX_RESULTS = 60;
/* v168: leitor de planilhas 0.20.3 (corrige falhas da 0.18.5 com arquivos adulterados) — mesmo endereço oficial usado no alimentar offline */
const XLSX_CDN = 'https://cdn.sheetjs.com/xlsx-0.20.3/package/dist/xlsx.full.min.js';

let _nodes = { at: 0, rows: [], idx: null };
try { const c = JSON.parse(localStorage.getItem(LS_NODES) || 'null'); if (c && Array.isArray(c.rows)) _nodes = { at: c.at || 0, rows: c.rows, idx: null }; } catch (e) { window._sirIgnora?.(e, 'nodes:23'); }

const _ndNorm = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase().replace(/\s+/g, ' ').trim();
function _ndUrl() { return typeof _pushUrl === 'function' ? _pushUrl() : ''; }
function _ndKey() { return typeof _pushKey === 'function' ? _pushKey() : ''; }
function _ndReady() { return !!(_ndUrl() && location.protocol === 'https:'); }

/* ── Google Maps: monta "endereço, número, rota, cidade - UF" ── */
const _ND_RIO = new Set(['CENTRO-SUL', 'NORTE', 'OESTE']);
const _ND_ES  = new Set(['SERRA', 'VILA VELHA', 'VITORIA', 'CARIACICA', 'CACHOEIRA DE ITAPEMIRIM']);
function nodeMapQuery(r) {
  const [, headend, rota, , , , end, num, regiao] = r;
  const reg = _ndNorm(regiao), he = _ndNorm(headend).replace(/\s*-\s*BLUE TV$/, '');
  const es = _ND_ES.has(reg) || _ND_ES.has(he);
  let cidade = '';
  if (_ND_RIO.has(reg)) cidade = 'Rio de Janeiro';
  else if (es) cidade = _ND_ES.has(reg) ? regiao : headend;
  else if (reg !== 'BAIXADA FLUMINENSE') cidade = he ? headend.replace(/\s*-\s*BLUE TV$/i, '') : '';
  const partes = [end, num && num !== '-' ? num : '', rota, cidade].map(x => String(x || '').trim()).filter(Boolean);
  return partes.join(', ') + ` - ${es ? 'ES' : 'RJ'}, Brasil`;
}
function nodeMapUrl(r) { return 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(nodeMapQuery(r)); }
function openNodeMap(i) {
  const r = _nodes.rows[i];
  if (!r) return;
  window.open(nodeMapUrl(r), '_blank', 'noopener,noreferrer');
}

/* ── Siglas (v58; v69: em segundo plano) ──
   O arquivo (data/siglas.json, ~11 MB), o índice e a busca ficam num
   trabalhador em segundo plano (js/siglas-worker.js), para a janela não
   travar. A tela guarda só os itens que está mostrando (para Copiar e Mapa).
   Sem esse recurso no aparelho, faz tudo aqui mesmo (js/siglas-busca.js). */
const SIGLAS_URL = 'data/siglas.json';
let _sg = { pronto: false, total: 0, loading: null, err: false, itens: new Map(), worker: null, seq: 0, pend: new Map(), local: false };
function _sgWorker() {
  if (_sg.worker || _sg.local) return _sg.worker;
  try {
    const w = new Worker('js/siglas-worker.js');
    w.onmessage = e => {
      const m = e.data || {};
      if (m.tipo === 'resultado') { const f = _sg.pend.get(m.id); if (f) { _sg.pend.delete(m.id); f(m); } }
      else if (m.tipo === 'pronto' || m.tipo === 'erro') { const f = _sg.pend.get('load'); if (f) { _sg.pend.delete('load'); f(m); } }
    };
    w.onerror = () => { _sgUsarLocal(); };
    _sg.worker = w;
  } catch (e) { _sg.local = true; }
  return _sg.worker;
}
/* Sem trabalhador (ou ele falhou): usa a página mesmo */
function _sgUsarLocal() {
  if (_sg.worker) { try { _sg.worker.terminate(); } catch (e) { window._sirIgnora?.(e, 'nodes:74'); } }
  _sg.worker = null; _sg.local = true;
  const f = _sg.pend.get('load'); if (f) { _sg.pend.delete('load'); f({ tipo: 'local' }); }
  _sg.pend.forEach((fn, id) => fn({ tipo: 'resultado', id, res: { exact: [], starts: [], has: [], text: [] }, itens: {} }));
  _sg.pend.clear();
}
function _sgLoad() {
  if (_sg.pronto) return Promise.resolve();
  if (_sg.loading) return _sg.loading;
  _sg.err = false;
  const url = new URL(SIGLAS_URL, location.href).href;
  const local = () => fetch(url).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(j => { SiglasBusca.carregar(j); _sg.total = SiglasBusca.total(); _sg.pronto = true; });
  const w = _sgWorker();
  _sg.loading = (w
    ? new Promise(res => { _sg.pend.set('load', res); w.postMessage({ tipo: 'carregar', url }); })
        .then(m => {
          if (m.tipo === 'pronto') { _sg.total = m.total; _sg.pronto = true; return; }
          if (m.tipo === 'local') return local();
          throw new Error(m.msg || 'erro');
        })
    : local())
    .catch(() => { _sg.err = true; })
    .finally(() => { _sg.loading = null; });
  return _sg.loading;
}
/* Busca as siglas → Promise de { exact, starts, has, text } (e guarda os itens a mostrar) */
function _sgBuscar(q, limite) {
  const vazio = { exact: [], starts: [], has: [], text: [] };
  if (!_sg.pronto || !String(q).trim()) return Promise.resolve(vazio);
  const guardar = (res, itens) => { _sg.itens = new Map(Object.entries(itens).map(([k, v]) => [+k, v])); return res; };
  if (_sg.local || !_sg.worker) {
    const res = SiglasBusca.buscar(q), itens = {};
    for (const t of Object.keys(res)) res[t].slice(0, limite).forEach(i => { itens[i] = SiglasBusca.item(i); });
    return Promise.resolve(guardar(res, itens));
  }
  const id = ++_sg.seq;
  return new Promise(res => { _sg.pend.set(id, res); _sg.worker.postMessage({ tipo: 'buscar', id, q, limite }); })
    .then(m => guardar(m.res, m.itens));
}
function sgItem(i) { return _sg.itens.get(i) || null; }
const _sgIsMovel = it => /SITE DA M[OÓ]VEL/i.test(it.tipo || '');
function sgMapUrl(it) {
  return 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(`${it.end}${it.uf ? ' - ' + it.uf : ''}, Brasil`);
}
function openSiglaMap(i) {
  const it = sgItem(i);
  if (!it || !it.end) { if (typeof showActionToast === 'function') showActionToast('Sem endereço para abrir no mapa', 'error'); return; }
  window.open(sgMapUrl(it), '_blank', 'noopener,noreferrer');
}
function formatSiglaMsg(it) {
  const v = x => { x = String(x || '').trim(); return x && x !== '-' ? x : ''; };
  const L = [`🏷️ *SIGLA ${v(it.sigla) || '—'}*`, ''];
  if (v(it.tipo)) L.push(`🏗️ *Tipo de site:* ${v(it.tipo)}`);
  if (!_sgIsMovel(it)) {
    if (v(it.predio))   L.push(`🏢 *Prédio:* ${v(it.predio)}`);
    if (v(it.razao))    L.push(`🏛️ *Razão social:* ${v(it.razao)}`);
    if (v(it.fantasia)) L.push(`✨ *Nome fantasia:* ${v(it.fantasia)}`);
  }
  L.push('');
  L.push(`📍 *Endereço:* ${v(it.end) || '—'}`);
  if (v(it.end)) L.push(`🗺️ ${sgMapUrl(it)}`);
  return L.join('\n');
}
async function _ndCopyText(text, btn, okMsg) {
  const ok = typeof _waWrite === 'function' ? await _waWrite(text)
    : await navigator.clipboard.writeText(text).then(() => true, () => false);
  if (btn) {
    const lbl = btn.querySelector('span');
    btn.classList.toggle('done', ok);
    if (lbl) lbl.textContent = ok ? 'Copiado' : 'Erro';
    setTimeout(() => { btn.classList.remove('done'); if (lbl) lbl.textContent = 'Copiar'; }, 1600);
  }
  if (typeof showActionToast === 'function')
    showActionToast(ok ? okMsg : 'Não foi possível copiar', ok ? 'success' : 'error');
}
function copySiglaInfo(i, btn) {
  const it = sgItem(i);
  if (!it) return;
  _ndCopyText(formatSiglaMsg(it), btn, `Sigla ${it.sigla || ''} copiada — cole na conversa`);
}

/* ── Copiar as informações do node para enviar por mensagem (WhatsApp etc.) ── */
function formatNodeMsg(r) {
  const v = x => { x = String(x || '').trim(); return x && x !== '-' ? x : ''; };
  const L = [];
  L.push(`📡 *NODE ${v(r[0])}*`);
  L.push('');
  if (v(r[1])) L.push(`🏢 *Headend/Hub:* ${v(r[1])}`);
  if (v(r[2])) L.push(`🛣️ *Rota:* ${v(r[2])}`);
  if (v(r[3])) L.push(`🔀 *Segmentação:* ${v(r[3])}`);
  if (v(r[4])) L.push(`🏭 *Fabricante:* ${v(r[4])}`);
  if (v(r[5])) L.push(`⚙️ *Modelo:* ${v(r[5])}`);
  L.push('');
  L.push(`📍 *Endereço:* ${v(r[6]) || '—'}`);
  if (v(r[7])) L.push(`🔢 *Número/Ref.:* ${v(r[7])}`);
  L.push(`🗺️ ${nodeMapUrl(r)}`);
  return L.join('\n');
}
async function copyNodeInfo(i, btn) {
  const r = _nodes.rows[i];
  if (!r) return;
  return _ndCopyText(formatNodeMsg(r), btn, `Node ${r[0]} copiado — cole na conversa`);
}

/* ── Janela ── */
function _ndModal() {
  let ov = document.getElementById('nodes-modal');
  if (ov) return ov;
  ov = document.createElement('div');
  ov.className = 'modal-overlay';
  ov.id = 'nodes-modal';
  ov.addEventListener('click', closeNodes);
  ov.innerHTML = `
    <div class="modal-content nodes-modal-content" onclick="event.stopPropagation()">
      <div class="modal-header">
        <div class="modal-title">ENDEREÇOS</div>
        <div class="modal-tools">
          <button type="button" class="modal-csv-btn" id="nodes-update-btn" title="Enviar uma planilha .xlsx nova para todos">Atualizar base</button>
          <button class="modal-close-btn" onclick="closeNodes()">&times;</button>
        </div>
      </div>
      <div class="nodes-search">
        <input type="search" id="nodes-q" placeholder="Buscar node ou sigla (ex.: IPNG, ARS RP)" autocomplete="off" autocapitalize="characters" spellcheck="false">
        <div class="nodes-status" id="nodes-status"></div>
      </div>
      <div class="nodes-results" id="nodes-results"></div>
      <input type="file" id="nodes-file" accept=".xlsx,.xls" hidden>
    </div>`;
  document.body.appendChild(ov);
  const q = ov.querySelector('#nodes-q');
  let t; q.addEventListener('input', () => { clearTimeout(t); t = setTimeout(renderNodeResults, 120); });
  q.addEventListener('keydown', e => { if (e.key === 'Escape') closeNodes(); });
  ov.querySelector('#nodes-update-btn').addEventListener('click', () => ov.querySelector('#nodes-file').click());
  ov.querySelector('#nodes-file').addEventListener('change', e => { const f = e.target.files[0]; e.target.value = ''; if (f && window.sirArquivoOk(f, 40, ['.xlsx', '.xls'])) uploadNodesXlsx(f); });
  ov.querySelector('#nodes-results').addEventListener('click', e => {
    const b = e.target.closest('[data-map]');
    if (b) { openNodeMap(Number(b.dataset.map)); return; }
    const c = e.target.closest('[data-ndcopy]');
    if (c) { copyNodeInfo(Number(c.dataset.ndcopy), c); return; }
    const sm = e.target.closest('[data-sgmap]');
    if (sm) { openSiglaMap(Number(sm.dataset.sgmap)); return; }
    const sc = e.target.closest('[data-sgcopy]');
    if (sc) copySiglaInfo(Number(sc.dataset.sgcopy), sc);
  });
  return ov;
}

function openNodes() {
  const ov = _ndModal();
  ov.classList.add('active');
  renderNodeResults();
  setTimeout(() => ov.querySelector('#nodes-q').focus(), 60);
  syncNodes();
  if (!_sg.pronto) _sgLoad().then(renderNodeResults);
}
function closeNodes() { document.getElementById('nodes-modal')?.classList.remove('active'); }

function _ndStatus(html) { const s = document.getElementById('nodes-status'); if (s) s.innerHTML = html; }
function _ndInfo() {
  const p = [];
  if (_nodes.rows.length) {
    const d = _nodes.at ? new Date(_nodes.at).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: '2-digit', hour: '2-digit', minute: '2-digit' }).replace(',', '') : '';
    p.push(`${_nodes.rows.length.toLocaleString('pt-BR')} nodes na base${d ? ' (atualizada em ' + d + ')' : ''}`);
  }
  if (_sg.pronto) p.push(`${_sg.total.toLocaleString('pt-BR')} siglas`);
  else if (_sg.loading) p.push('carregando siglas…');
  else if (_sg.err) p.push('siglas indisponíveis');
  return p.join(' · ');
}

/* ── Busca ── */
function _ndIndex() {
  if (_nodes.idx) return _nodes.idx;
  _nodes.idx = _nodes.rows.map(r => ({ n: _ndNorm(r[0]), a: _ndNorm([r[6], r[7], r[2], r[1]].join(' ')) }));
  return _nodes.idx;
}
function searchNodes(q) {
  q = _ndNorm(q);
  if (!q) return [];
  const idx = _ndIndex(), exact = [], starts = [], has = [], addr = [];
  idx.forEach((x, i) => {
    if (x.n === q) exact.push(i);
    else if (x.n.startsWith(q)) starts.push(i);
    else if (x.n.includes(q)) has.push(i);
    else if (q.length >= 4 && x.a.includes(q)) addr.push(i);
  });
  const byName = (a, b) => idx[a].n.localeCompare(idx[b].n);
  return [...exact, ...starts.sort(byName), ...has.sort(byName), ...addr.sort(byName)];
}
/* Junta nodes e siglas na mesma lista, do mais parecido para o menos */
function searchAll(q, sg) {   /* sg: resultado de _sgBuscar */
  const qn = _ndNorm(q);
  const tiers = { exact: [], starts: [], has: [], text: [] };
  if (_nodes.rows.length) {
    const idx = _ndIndex();
    searchNodes(q).forEach(i => {
      const n = idx[i].n;
      tiers[n === qn ? 'exact' : n.startsWith(qn) ? 'starts' : n.includes(qn) ? 'has' : 'text'].push({ k: 'n', i });
    });
  }
  sg = sg || { exact: [], starts: [], has: [], text: [] };
  for (const t of Object.keys(tiers)) sg[t].forEach(i => tiers[t].push({ k: 's', i }));
  return [...tiers.exact, ...tiers.starts, ...tiers.has, ...tiers.text];
}

let _ndRenderSeq = 0;
function renderNodeResults() {
  const box = document.getElementById('nodes-results');
  if (!box) return;
  const q = document.getElementById('nodes-q').value;
  const seq = ++_ndRenderSeq;
  if (q.trim()) {
    /* v69: siglas buscadas em segundo plano; só desenha a resposta da última busca digitada */
    _sgBuscar(q, NODES_MAX_RESULTS).then(sg => { if (seq === _ndRenderSeq) _ndDrawResults(box, q, sg); });
    return;
  }
  _ndDrawResults(box, q, null);
}
function _ndDrawResults(box, q, sg) {
  const nodesMsg = _nodes.rows.length ? '' : (_ndReady()
      ? 'Base de nodes ainda não carregada. Toque em <b>Atualizar base</b> e escolha a planilha <b>.xlsx</b> de endereços.'
      : 'Nodes: disponível no SIR publicado (site), com a chave de acesso.');
  if (!q.trim()) {
    box.innerHTML = `<div class="nodes-empty">Digite o nome do node ou a sigla para buscar.<br><small>Também acha por endereço, prédio ou empresa.</small>${nodesMsg ? `<br><small>${nodesMsg}</small>` : ''}</div>`;
    _ndStatus(_ndInfo());
    return;
  }
  const res = searchAll(q, sg);
  const extra = _sg.loading ? ' · carregando siglas…' : (_sg.err ? ' · siglas indisponíveis' : '');
  _ndStatus((res.length ? `${res.length} resultado${res.length > 1 ? 's' : ''}${res.length > NODES_MAX_RESULTS ? ` · mostrando ${NODES_MAX_RESULTS}` : ''}` : 'Nada encontrado') + extra);
  if (!res.length) {
    box.innerHTML = `<div class="nodes-empty">Nenhum node ou sigla encontrado${_sg.loading ? '<br><small>As siglas ainda estão carregando…</small>' : ''}${nodesMsg ? `<br><small>${nodesMsg}</small>` : ''}</div>`;
    return;
  }
  const F = (lbl, v, wide) => `<div class="nd-f${wide ? ' nd-wide' : ''}"><span class="nd-l">${lbl}</span><span class="nd-v">${escapeHtml(v || '—')}</span></div>`;
  const BTNS = (attrCopy, attrMap, name) => `
        <button type="button" class="nd-copy" ${attrCopy} title="Copiar informações para enviar por mensagem" aria-label="Copiar informações de ${escapeHtml(name)}">
          <i data-lucide="copy"></i><span>Copiar</span>
        </button>
        <button type="button" class="nd-map" ${attrMap} title="Abrir no Google Maps" aria-label="Abrir ${escapeHtml(name)} no Google Maps">
          <i data-lucide="map-pin"></i><span>Mapa</span>
        </button>`;
  box.innerHTML = res.slice(0, NODES_MAX_RESULTS).map(({ k, i }) => {
    if (k === 'n') {
      const r = _nodes.rows[i];
      return `<div class="nd-card">
      <div class="nd-head">
        <div class="nd-title">${escapeHtml(r[0])}</div>
        <span class="nd-kind">Node</span>
        ${BTNS(`data-ndcopy="${i}"`, `data-map="${i}"`, 'node ' + r[0])}
      </div>
      <div class="nd-grid">
        ${F('HEADEND/HUB', r[1])}${F('ROTA', r[2])}${F('SEGMENTAÇÃO', r[3])}
        ${F('FABRICANTE', r[4])}${F('MODELO', r[5])}
        ${F('ENDEREÇO', r[6], true)}${F('NÚMERO/REFERÊNCIA', r[7], true)}
      </div>
    </div>`;
    }
    const it = sgItem(i), movel = _sgIsMovel(it);
    return `<div class="nd-card nd-sigla">
      <div class="nd-head">
        <div class="nd-title">${escapeHtml(it.sigla || '(sem sigla)')}</div>
        <span class="nd-kind">${movel ? 'Site da Móvel' : 'Sigla'}</span>
        ${BTNS(`data-sgcopy="${i}"`, `data-sgmap="${i}"`, 'sigla ' + (it.sigla || ''))}
      </div>
      <div class="nd-grid">
        ${F('TIPO DE SITE', it.tipo)}${movel ? '' : F('NOME DO PRÉDIO', it.predio) + F('NOME FANTASIA', it.fantasia)}
        ${movel ? '' : F('RAZÃO SOCIAL', it.razao, true)}
        ${F('ENDEREÇO COMPLETO', it.end, true)}
      </div>
    </div>`;
  }).join('');
  if (typeof lucide !== 'undefined') lucide.createIcons({ nodes: Array.from(box.querySelectorAll('[data-lucide]')) });
}

/* ── Servidor ── */
async function _ndPost(path, payload) {
  const r = await fetch(_ndUrl() + path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
  let j = {}; try { j = await r.json(); } catch (e) { window._sirIgnora?.(e, 'nodes:353'); }
  return { status: r.status, body: j };
}
async function syncNodes() {
  if (!_ndReady()) return;
  const key = _ndKey();
  if (!key) { if (typeof _ntAskKeyCard === 'function') _ntAskKeyCard(); return; }
  try {
    if (!_nodes.rows.length) _ndStatus('Carregando base…');
    const r = await _ndPost('/nodes', { key, since: _nodes.at || 0 });
    if (r.status === 403) { if (typeof _ntAskKeyCard === 'function') _ntAskKeyCard('Chave incorreta. Digite novamente.'); return; }
    if (r.status === 200 && !r.body.same && Array.isArray(r.body.rows)) {
      _nodes = { at: r.body.at || 0, rows: r.body.rows, idx: null };
      try { localStorage.setItem(LS_NODES, JSON.stringify({ at: _nodes.at, rows: _nodes.rows })); } catch (e) { window._sirIgnora?.(e, 'nodes:366'); }
      renderNodeResults();
    } else if (!document.getElementById('nodes-q')?.value.trim()) _ndStatus(_ndInfo());
  } catch (e) {
    _ndStatus(_nodes.rows.length ? _ndInfo() + ' · sem conexão' : 'Sem conexão com o servidor');
  }
}

/* ── Atualizar base a partir da planilha .xlsx ── */
function _ndLoadXlsx() {
  if (window.XLSX) return Promise.resolve(window.XLSX);
  return new Promise((ok, fail) => {
    const s = document.createElement('script');
    s.src = XLSX_CDN; s.onload = () => ok(window.XLSX); s.onerror = () => fail(new Error('não foi possível carregar o leitor de planilhas'));
    document.head.appendChild(s);
  });
}
function parseNodesSheet(XLSX, wb) {
  const want = { node: ['NODES', 'NODE'], headend: ['HEADEND/HUB', 'HEADEND', 'HUB'], rota: ['ROTA'], seg: ['SEGMENTACAO'],
                 fab: ['FABRICANTE'], modelo: ['MODELO'], end: ['ENDERECO'], num: ['NUMERO / REFERENCIA', 'NUMERO/REFERENCIA', 'NUMERO', 'REFERENCIA'], reg: ['REGIAO'] };
  for (const name of wb.SheetNames) {
    const grid = XLSX.utils.sheet_to_json(wb.Sheets[name], { header: 1, defval: '', raw: false });
    for (let h = 0; h < Math.min(grid.length, 15); h++) {
      const head = grid[h].map(c => _ndNorm(c).replace(/\s*\/\s*/g, ' / ').replace(/\n/g, ' '));
      const col = {};
      for (const [k, alts] of Object.entries(want)) {
        const norm = alts.map(a => a.replace(/\s*\/\s*/g, ' / '));
        let i = head.findIndex(x => norm.includes(x));
        if (i < 0 && k !== 'rota') i = head.findIndex(x => norm.some(a => x.startsWith(a)));
        col[k] = i;
      }
      if (col.node < 0 || col.end < 0) continue;
      const rows = [];
      for (let i = h + 1; i < grid.length; i++) {
        const g = grid[i], v = k => (col[k] >= 0 ? String(g[col[k]] ?? '').trim() : '');
        if (!v('node')) continue;
        rows.push([v('node').toUpperCase(), v('headend'), v('rota'), v('seg'), v('fab'), v('modelo'), v('end'), v('num'), v('reg')]);
      }
      if (rows.length) return { sheet: name, rows };
    }
  }
  return null;
}
async function uploadNodesXlsx(file) {
  if (!_ndReady()) { if (typeof showActionToast === 'function') showActionToast('Use o SIR publicado (site) para atualizar a base', 'error'); return; }
  const key = _ndKey();
  if (!key) { if (typeof _ntAskKeyCard === 'function') _ntAskKeyCard(); return; }
  const btn = document.getElementById('nodes-update-btn');
  try {
    if (btn) { btn.disabled = true; btn.textContent = 'Lendo planilha…'; }
    const XLSX = await _ndLoadXlsx();
    const wb = XLSX.read(await file.arrayBuffer(), { type: 'array' });
    const parsed = parseNodesSheet(XLSX, wb);
    if (!parsed) throw new Error('não achei as colunas NODES e ENDEREÇO na planilha');
    if (btn) btn.textContent = `Enviando ${parsed.rows.length}…`;
    const by = (() => { try { return localStorage.getItem('sir_user_name') || ''; } catch (e) { return ''; } })();
    const r = await _ndPost('/nodes/set', { key, rows: parsed.rows, by });
    if (r.status !== 200) throw new Error(r.status === 403 ? 'chave incorreta' : 'o servidor recusou (' + r.status + ')');
    _nodes = { at: r.body.at, rows: parsed.rows, idx: null };
    try { localStorage.setItem(LS_NODES, JSON.stringify({ at: _nodes.at, rows: _nodes.rows })); } catch (e) { window._sirIgnora?.(e, 'nodes:425'); }
    renderNodeResults(); _ndStatus(_ndInfo());
    if (typeof showActionToast === 'function') showActionToast(`Base atualizada: ${parsed.rows.length.toLocaleString('pt-BR')} nodes (aba ${parsed.sheet})`, 'success');
  } catch (e) {
    if (typeof showActionToast === 'function') showActionToast('Não foi possível atualizar: ' + (e && e.message), 'error');
  } finally {
    if (btn) { btn.disabled = false; btn.textContent = 'Atualizar base'; }
  }
}
;/* ── js/coletor-ui.js ── */
/* ══════════════════════════════════════════════════════════════
   Meu coletor — de onde vêm os dados do painel
   - Abre pelo aviso de "dados parados", por Configurações → Dados
     ou tocando em "Fonte: …" no rodapé.
   - No topo, em uma frase: o painel está recebendo dados ou não.
   - Em um computador Windows: 3 passos para ligar o coletor
     (baixar → abrir → digitar o login do SIR). A própria janela
     avisa quando o primeiro envio chega.
   - No celular: só mostra a situação (o coletor roda no computador).
   ══════════════════════════════════════════════════════════════ */

function _colUrl() { return typeof _pushUrl === 'function' ? _pushUrl() : ''; }
function _colKey() { return typeof _pushKey === 'function' ? _pushKey() : ''; }
const _colIsWindows = /Windows/i.test(navigator.userAgent || '');
const _colIsMobile = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || '');
let _colWaiting = 0, _colTimer = null, _colWasActive = false, _colPrevFocus = null;
let _colDevStatus = null, _colDevPoll = null, _colDevLastFetch = 0, _colDevPopPrevFocus = null;

function _colEsc(s) { return String(s || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]); }

function _colClassifySource(coletor) {
  if (!coletor || !coletor.ativo) {
    return {
      kind: 'off',
      code: 'OFF',
      title: 'Coletor parado',
      desc: 'Nenhum coletor está enviando dados agora.',
      who: coletor && coletor.por ? String(coletor.por) : '',
      isOther: false
    };
  }
  const por = String(coletor.por || '').trim();
  if (/^extens[aã]o\s+sir/i.test(por)) {
    const m = por.match(/\(([^)]+)\)/);
    const nome = m && m[1] ? m[1].trim() : '';
    return {
      kind: 'other',
      code: 'EXT',
      title: 'Outra pessoa alimentando a base',
      desc: nome ? `Alimentado por ${nome} via Extensão SIR.` : 'Outra pessoa está alimentando via Extensão SIR.',
      who: por,
      isOther: true
    };
  }
  return {
    kind: 'own',
    code: 'COL',
    title: 'Seu coletor alimentando a base',
    desc: 'Alimentado pelo seu coletor local.',
    who: por || 'Coletor Windows',
    isOther: false
  };
}

function _colModal() {
  let ov = document.getElementById('coletor-modal');
  if (ov) return ov;
  ov = document.createElement('div');
  ov.className = 'modal-overlay';
  ov.id = 'coletor-modal';
  ov.addEventListener('click', closeColetor);
  const extensaoBox = `
        <div class="col-ext-box" id="col-ext-box">
          <div class="col-ext-head">
            <div>
              <div class="col-step-t">Extensão do Navegador (Chrome / Edge)</div>
              <div class="col-step-d">Quer que outra pessoa atualize o painel no seu lugar? Envie esta extensão: ela entra apenas com o <b>próprio login e senha do SIR</b> (sem digitar chave de acesso).</div>
            </div>
            <span class="col-ext-badge">Só login do SIR</span>
          </div>
          <div class="col-actions">
            <button type="button" class="col-btn col-btn-ext" id="col-ext-zip">Baixar Extensão (.zip)</button>
          </div>
          <ol class="col-ext-steps">
            <li>Envie o <b>.zip</b> baixado para a pessoa extrair em uma pasta fixa.</li>
            <li>No Chrome (<code>chrome://extensions</code>) ou Edge (<code>edge://extensions</code>), ative <b>Modo do desenvolvedor</b> e clique em <b>Carregar sem compactação</b>.</li>
            <li>Ela abre a extensão, digita apenas o próprio login do SIR (ou usa sessão já aberta) e clica em <b>Ligar Coletor</b>.</li>
          </ol>
          <div class="col-note" id="col-ext-note" aria-live="polite"></div>
        </div>`;
  const passos = `
        <div class="col-intro">Para o painel receber dados, um <b>computador com Windows na rede da Claro (cabo da intranet ou VPN)</b> precisa ficar com o coletor aberto. Ele lê as RAL e REC do SIR com o seu login e envia para o painel a cada 2 minutos. Com ele ligado, o painel funciona no computador e no celular, em qualquer rede.</div>
        <div class="col-step" id="col-step-1">
          <div class="col-num">1</div>
          <div class="col-step-bd">
            <div class="col-step-t">Baixe o coletor</div>
            <div class="col-actions">
              <button type="button" class="col-btn col-btn-primary" id="col-win">Baixar coletor</button>
            </div>
            <div class="col-step-d">Se o navegador avisar que o arquivo pode ser perigoso, escolha <b>Manter</b>. <a href="#" class="col-alt" id="col-win-zip">Não deixou baixar? Tente em .zip</a></div>
            <div class="col-note" id="col-note" aria-live="polite"></div>
          </div>
        </div>
        <div class="col-step" id="col-step-2">
          <div class="col-num">2</div>
          <div class="col-step-bd">
            <div class="col-step-t">Abra o arquivo baixado</div>
            <div class="col-step-d">Na pasta <b>Downloads</b>, dê <b>dois cliques</b> em <b>Coletor SIR</b>. Se aparecer a tela azul “O Windows protegeu o computador”, clique em <b>Mais informações</b> e depois em <b>Executar assim mesmo</b>.</div>
          </div>
        </div>
        <div class="col-step" id="col-step-3">
          <div class="col-num">3</div>
          <div class="col-step-bd">
            <div class="col-step-t">Digite o seu login do SIR</div>
            <div class="col-step-d">Na janela preta que abriu, digite o <b>usuário</b>, aperte Enter, digite a <b>senha</b> (ela não aparece na tela) e aperte Enter. <b>Deixe a janela aberta</b> — pode minimizar.</div>
          </div>
        </div>
        <div class="col-wait" id="col-wait" aria-live="polite" hidden></div>
        <div class="col-after"><b>Nos próximos dias:</b> com o computador na rede da Claro (cabo ou VPN), dê dois cliques no ícone <b>Coletor SIR</b> que foi criado na Área de Trabalho. Não precisa baixar nem digitar o login de novo. Com a janela fechada ou o computador desligado, o painel para de atualizar.</div>`;
  const desktopOutro = `
        <div class="col-intro">Você pode ligar o coletor pelo computador Windows da rede da Claro ou usar a extensão do navegador abaixo (Chrome / Edge).</div>
        <div class="col-wait" id="col-wait" aria-live="polite" hidden></div>`;
  const celular = `
        <div class="col-intro">O coletor é ligado em um <b>computador na rede da Claro (cabo da intranet ou VPN)</b> — pelo coletor Windows ou pela extensão do Chrome/Edge. Abra este painel no computador em <b>Configurações → Dados → Meu coletor</b>. Depois disso, o celular recebe os dados sozinho, em qualquer rede.</div>`;
  const corpoDesk = _colIsWindows ? (passos + extensaoBox) : (desktopOutro + extensaoBox);
  ov.innerHTML = `
    <div class="modal-content coletor-modal-content" role="dialog" aria-modal="true" aria-labelledby="col-modal-title">
      <div class="modal-header">
        <div class="modal-title" id="col-modal-title">Meu coletor</div>
        <div class="modal-tools"><button type="button" class="modal-close-btn" id="col-close-btn" aria-label="Fechar">&times;</button></div>
      </div>
      <div class="coletor-body">
        <div class="col-status" id="col-status">Consultando…</div>
        ${_colIsMobile ? celular : corpoDesk}
      </div>
    </div>`;
  document.body.appendChild(ov);
  ov.querySelector('.coletor-modal-content')?.addEventListener('click', e => e.stopPropagation());
  ov.querySelector('#col-close-btn')?.addEventListener('click', closeColetor);
  ov.querySelector('#col-ext-zip')?.addEventListener('click', _colExtensaoZip);
  ov.querySelector('#col-win')?.addEventListener('click', () => _colWindows(false));
  ov.querySelector('#col-win-zip')?.addEventListener('click', e => { e.preventDefault(); _colWindows(true); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && ov.classList.contains('active')) closeColetor(); });
  return ov;
}
function _colNote(t, err, id = 'col-note') { const n = document.getElementById(id); if (n) { n.textContent = t || ''; n.classList.toggle('err', !!err); } }
function _colStepDone(n) { document.getElementById('col-step-' + n)?.classList.add('done'); }
function _colFmt(ms) { return new Date(ms).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }).replace(',', ' às'); }

/* Situação em uma frase + espera pelo primeiro envio depois de baixar */
async function _colRefreshStatus() {
  const el = document.getElementById('col-status');
  let s = null;
  try { s = await fetch(_colUrl() + '/', { method: 'POST', cache: 'no-store', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ key: _colKey() }) }).then(r => r.json()); } catch (e) { window._sirIgnora?.(e, 'coletor-ui:81'); }
  if (s) _colUpdateDevPill(s);
  if (!el) return;
  const wait = document.getElementById('col-wait');
  if (!s) {
    el.className = 'col-status bad';
    el.innerHTML = '<b>Sem resposta do servidor do painel.</b><span>Confira a internet deste aparelho e tente de novo.</span>';
    return;
  }
  const cls = _colClassifySource(s.coletor);
  const ativo = cls.kind !== 'off';
  const porTxt = cls.who ? ` · por ${_colEsc(cls.who)}` : '';
  if (ativo) {
    el.className = 'col-status ok';
    const titulo = cls.isOther
      ? '✅ Outra pessoa está alimentando o painel.'
      : '✅ Coletor ligado — o painel está recebendo dados.';
    el.innerHTML = `<b>${titulo}</b><span>Último envio: ${_colFmt(Date.parse(s.coletor.ultimoEnvio))}${porTxt}.</span>`;
    [1, 2, 3].forEach(_colStepDone);
    if (wait) { wait.hidden = !_colWaiting; wait.className = 'col-wait ok'; wait.textContent = '✅ Pronto! O primeiro envio chegou. Pode fechar esta janela do painel — mantenha apenas o coletor ou o navegador com a extensão ligado.'; }
    if (!_colWasActive && typeof loadNow === 'function') loadNow();   /* acabou de ligar: atualiza o painel na hora */
    _colWaiting = 0;
  } else {
    const ult = s.ultimaMudanca ? Date.parse(s.ultimaMudanca) : 0;
    el.className = 'col-status bad';
    el.innerHTML = `<b>⛔ Coletor desligado — o painel não está sendo atualizado.</b><span>${ult ? 'Os dados na tela são de ' + _colFmt(ult) + '.' : ''}${s.coletor ? ' Último envio do coletor: ' + _colFmt(Date.parse(s.coletor.ultimoEnvio)) + '.' : ''}</span>`;
    if (wait) {
      const esperando = _colWaiting && Date.now() - _colWaiting < 20 * 60000;
      wait.hidden = !esperando; wait.className = 'col-wait';
      wait.textContent = '⏳ Aguardando o primeiro envio do coletor… Esta mensagem muda sozinha quando ele chegar (leva até 1 minuto depois do login).';
    }
  }
  _colWasActive = ativo;
}

/* ── Coletor para Windows: arquivo .cmd pronto (o código do coletor já vai dentro) ── */
async function _colToken() {
  const r = await fetch(_colUrl() + '/collector/token', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ key: _colKey() }) });
  if (r.status === 403) throw new Error('chave');
  const j = await r.json();
  if (!j.token) throw new Error('resposta');
  return j.token;
}
async function _colWindows(zip) {
  const btn = document.getElementById('col-win');
  if (!_colUrl() || !_colKey()) { _colNote('Este aparelho ainda não tem a chave de acesso salva. Entre de novo pela tela de bloqueio e tente outra vez.', true); return; }
  btn.disabled = true; _colNote('Preparando o coletor…');
  try {
    const tpl = await fetch('coletor/coletor-windows.ps1?v=' + Date.now(), { cache: 'no-store' }).then(r => { if (!r.ok) throw new Error('modelo'); return r.text(); });
    const token = await _colToken();
    const ps = tpl.replace("'__SIR_URL__'", "'" + _colUrl() + "'").replace("'__SIR_TOKEN__'", "'" + token + "'");
    /* Arquivo "duplo": as primeiras linhas são para o Windows (cmd) e chamam o PowerShell,
       que lê o resto deste mesmo arquivo. Nada para instalar. */
    const head = [
      '<# :',
      '@echo off',
      'title Coletor SIR',
      'set "SIR_SELF=%~f0"',
      'powershell -NoProfile -ExecutionPolicy Bypass -Command "iex ([IO.File]::ReadAllText($env:SIR_SELF, [Text.Encoding]::UTF8))"',
      'echo.',
      'echo O coletor parou. Feche esta janela ou aperte uma tecla.',
      'pause >nul',
      'exit /b',
      '#>',
      ''
    ].join('\r\n');
    const body = head + ps.replace(/\r?\n/g, '\r\n');
    const bytes = new TextEncoder().encode(body);
    let blob, name;
    if (zip) {
      if (typeof JSZip === 'undefined' && window.SirLazy) await window.SirLazy.loadJs('assets/vendor/jszip-3.10.1.min.js');
      if (typeof JSZip !== 'undefined') {
        const z = new JSZip(); z.file('Coletor SIR.cmd', bytes);
        blob = await z.generateAsync({ type: 'blob' }); name = 'Coletor SIR.zip';
      } else {
        blob = new Blob([bytes], { type: 'application/octet-stream' }); name = 'Coletor SIR.cmd';
      }
    } else { blob = new Blob([bytes], { type: 'application/octet-stream' }); name = 'Coletor SIR.cmd'; }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    _colNote(zip ? 'Baixado. Abra o .zip, arraste o "Coletor SIR.cmd" para a Área de Trabalho e siga para o passo 2.' : 'Baixado (pasta Downloads). Agora siga para o passo 2.');
    _colWaiting = Date.now(); _colStepDone(1);
    _colRefreshStatus();
  } catch (e) {
    _colNote(e.message === 'chave' ? 'A chave de acesso deste aparelho não foi aceita.' : 'Não consegui preparar o coletor. Tente de novo em instantes.', true);
  }
  btn.disabled = false;
}

const _COL_EXT_TEXT_FILES = [
  'manifest.json', 'config.json', 'parser.js', 'background.js',
  'popup.html', 'popup.css', 'popup.js', 'LEIA-ME.txt'
];
const _COL_EXT_BIN_FILES = ['icons/icon16.png', 'icons/icon48.png', 'icons/icon128.png'];

async function _colExtensaoZip() {
  const btn = document.getElementById('col-ext-zip');
  if (!_colUrl() || !_colKey()) {
    _colNote('Este aparelho não tem sessão ativa. Entre novamente no painel e tente de novo.', true, 'col-ext-note');
    return;
  }
  btn.disabled = true;
  _colNote('Gerando extensão personalizada…', false, 'col-ext-note');
  try {
    if (typeof JSZip === 'undefined' && window.SirLazy) {
      await window.SirLazy.loadJs('assets/vendor/jszip-3.10.1.min.js');
    }
    if (typeof JSZip === 'undefined') {
      _colNote('Não foi possível carregar o compactador ZIP. Tente novamente.', true, 'col-ext-note');
      btn.disabled = false;
      return;
    }
    const token = await _colToken();
    const v = '?v=' + Date.now();
    const textEntries = await Promise.all(_COL_EXT_TEXT_FILES.map(async rel => {
      const r = await fetch('coletor/extensao/' + rel + v, { cache: 'no-store' });
      if (!r.ok) throw new Error('arquivo:' + rel);
      let txt = await r.text();
      if (rel === 'config.json') {
        txt = txt.replace('"__SIR_URL__"', JSON.stringify(_colUrl())).replace('"__SIR_TOKEN__"', JSON.stringify(token));
      }
      return [rel, txt];
    }));
    const binEntries = await Promise.all(_COL_EXT_BIN_FILES.map(async rel => {
      const r = await fetch('coletor/extensao/' + rel + v, { cache: 'no-store' });
      if (!r.ok) throw new Error('arquivo:' + rel);
      return [rel, await r.arrayBuffer()];
    }));

    const z = new JSZip();
    const root = z.folder('Coletor-SIR-Extensao');
    for (const [rel, txt] of textEntries) root.file(rel, txt);
    for (const [rel, buf] of binEntries) root.file(rel, buf);

    const blob = await z.generateAsync({ type: 'blob' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'Extensao-Coletor-SIR.zip';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);

    _colNote('Extensão baixada (Extensao-Coletor-SIR.zip). Extraia a pasta e carregue em chrome://extensions ou edge://extensions.', false, 'col-ext-note');
    _colWaiting = Date.now();
    _colRefreshStatus();
  } catch (e) {
    _colNote(e.message === 'chave' ? 'Sua sessão não foi aceita pelo servidor.' : 'Não consegui montar o pacote da extensão. Tente novamente.', true, 'col-ext-note');
  }
  btn.disabled = false;
}

function openColetor() {
  _colPrevFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  const ov = _colModal(); ov.classList.add('active');
  if (typeof dismissToast === 'function') { try { dismissToast(); } catch (e) { window._sirIgnora?.(e, 'coletor-ui:162'); } }
  _colRefreshStatus();
  clearInterval(_colTimer);
  _colTimer = setInterval(_colRefreshStatus, 10000);
  (ov.querySelector('#col-win') || ov.querySelector('#col-ext-zip') || ov.querySelector('#col-close-btn'))?.focus();
}
function closeColetor() {
  document.getElementById('coletor-modal')?.classList.remove('active');
  clearInterval(_colTimer); _colTimer = null;
  if (_colPrevFocus && document.contains(_colPrevFocus)) _colPrevFocus.focus();
  _colPrevFocus = null;
}

/* O texto "Fonte: …" do rodapé abre esta janela */
document.addEventListener('click', e => { if (e.target.closest && e.target.closest('#data-source')) openColetor(); });
/* v68: também abre pelo teclado (Enter ou Espaço), como um botão */
document.addEventListener('keydown', e => {
  if ((e.key === 'Enter' || e.key === ' ') && e.target.closest && e.target.closest('#data-source')) { e.preventDefault(); openColetor(); }
});

/* ── Botão discreto no rodapé (exclusivo do Desenvolvedor) ── */
function _colDevCanSee() {
  return typeof sirPode === 'function' && sirPode('tecnico');
}
function _colAgeFmt(iso) {
  const ms = iso ? Date.parse(iso) : 0;
  if (!ms) return '';
  const mins = Math.max(0, Math.round((Date.now() - ms) / 60000));
  const rel = mins < 1 ? 'agora' : mins === 1 ? 'há 1 min' : `há ${mins} min`;
  return `${rel} (${_colFmt(ms)})`;
}
function _colEnsureDevPill() {
  if (!_colDevCanSee()) return null;
  let btn = document.getElementById('dev-feed-pill');
  if (btn) return btn;
  const footer = document.querySelector('.page-footer');
  if (!footer) return null;
  btn = document.createElement('button');
  btn.type = 'button';
  btn.id = 'dev-feed-pill';
  btn.className = 'dev-feed-pill is-idle';
  btn.setAttribute('aria-haspopup', 'dialog');
  btn.setAttribute('aria-expanded', 'false');
  btn.setAttribute('aria-label', 'Sinal de alimentação da base (Desenvolvedor)');
  btn.title = 'Consultando sinal da extensão / coletor…';
  btn.innerHTML = '<span class="dfp-dot" aria-hidden="true"></span><span class="dfp-code">···</span>';
  const brand = footer.querySelector('.footer-brand');
  if (brand && brand.nextSibling) footer.insertBefore(btn, brand.nextSibling);
  else if (brand) footer.appendChild(btn);
  else footer.insertBefore(btn, footer.firstChild);
  btn.addEventListener('click', e => { e.stopPropagation(); _colToggleDevPop(); });
  return btn;
}
function _colEnsureDevPop() {
  let pop = document.getElementById('dev-feed-pop');
  if (pop) return pop;
  pop = document.createElement('div');
  pop.id = 'dev-feed-pop';
  pop.className = 'dev-feed-pop';
  pop.setAttribute('role', 'dialog');
  pop.setAttribute('aria-label', 'Sinal de alimentação da base');
  pop.hidden = true;
  pop.innerHTML = `
    <div class="dfp-pop-head">
      <span class="dfp-pop-tag" id="dfp-pop-tag">Consultando</span>
      <button type="button" class="dfp-pop-x" id="dfp-pop-close" aria-label="Fechar">&times;</button>
    </div>
    <div class="dfp-pop-title" id="dfp-pop-title">Verificando envio de dados…</div>
    <div class="dfp-pop-desc" id="dfp-pop-desc"></div>
    <div class="dfp-pop-meta" id="dfp-pop-meta"></div>
    <div class="dfp-pop-acts">
      <button type="button" class="dfp-pop-btn" id="dfp-refresh">Atualizar</button>
      <button type="button" class="dfp-pop-btn dfp-pop-main" id="dfp-open-col">Meu coletor</button>
    </div>`;
  document.body.appendChild(pop);
  pop.addEventListener('click', e => e.stopPropagation());
  pop.querySelector('#dfp-pop-close')?.addEventListener('click', _colCloseDevPop);
  pop.querySelector('#dfp-refresh')?.addEventListener('click', () => _colPollDevFeed(true));
  pop.querySelector('#dfp-open-col')?.addEventListener('click', () => { _colCloseDevPop(); openColetor(); });
  return pop;
}
function _colRenderDevPop(pop, s) {
  if (!pop) return;
  const col = s && s.coletor;
  const cls = _colClassifySource(col);
  const tag = pop.querySelector('#dfp-pop-tag');
  const title = pop.querySelector('#dfp-pop-title');
  const desc = pop.querySelector('#dfp-pop-desc');
  const meta = pop.querySelector('#dfp-pop-meta');
  if (tag) {
    tag.className = 'dfp-pop-tag is-' + cls.kind;
    tag.textContent = cls.kind === 'other' ? 'Alimentação externa' : cls.kind === 'own' ? 'Coletor próprio' : 'Sem envio';
  }
  if (title) title.textContent = cls.title;
  if (desc) desc.textContent = cls.desc;
  if (meta) {
    if (!s) meta.textContent = 'Sem resposta do servidor agora.';
    else if (col && col.ultimoEnvio) {
      meta.textContent = `Último envio: ${_colAgeFmt(col.ultimoEnvio)}${cls.who ? ' · ' + cls.who : ''}`;
    } else {
      meta.textContent = 'Nenhum envio registrado recentemente.';
    }
  }
}
function _colUpdateDevPill(s) {
  _colDevStatus = s || null;
  const btn = _colEnsureDevPill();
  if (!btn) return;
  const col = s && s.coletor;
  const cls = _colClassifySource(col);
  btn.className = 'dev-feed-pill is-' + cls.kind;
  const code = btn.querySelector('.dfp-code');
  if (code) code.textContent = cls.code;
  const age = col && col.ultimoEnvio ? _colAgeFmt(col.ultimoEnvio) : '';
  const tip = cls.title + (cls.who ? ' · ' + cls.who : '') + (age ? ' · ' + age : '');
  btn.title = tip;
  btn.setAttribute('aria-label', tip);
  const pop = document.getElementById('dev-feed-pop');
  if (pop && !pop.hidden) _colRenderDevPop(pop, s);
}
function _colCloseDevPop() {
  const pop = document.getElementById('dev-feed-pop');
  const btn = document.getElementById('dev-feed-pill');
  if (pop) pop.hidden = true;
  if (btn) btn.setAttribute('aria-expanded', 'false');
  if (_colDevPopPrevFocus && document.contains(_colDevPopPrevFocus)) _colDevPopPrevFocus.focus();
  _colDevPopPrevFocus = null;
}
function _colToggleDevPop() {
  const pop = _colEnsureDevPop();
  const btn = document.getElementById('dev-feed-pill');
  if (!pop.hidden) { _colCloseDevPop(); return; }
  _colDevPopPrevFocus = document.activeElement instanceof HTMLElement ? document.activeElement : btn;
  _colRenderDevPop(pop, _colDevStatus);
  pop.hidden = false;
  if (btn) btn.setAttribute('aria-expanded', 'true');
  _colPollDevFeed(true);
  pop.querySelector('#dfp-pop-close')?.focus();
}
async function _colPollDevFeed(force = false) {
  if (!_colDevCanSee() || !_colUrl() || !_colKey()) return;
  if (!force && document.hidden) return;
  if (!force && Date.now() - _colDevLastFetch < 50000) return;
  _colDevLastFetch = Date.now();
  const refBtn = document.getElementById('dfp-refresh');
  if (refBtn) refBtn.disabled = true;
  try {
    const s = await fetch(_colUrl() + '/', {
      method: 'POST',
      cache: 'no-store',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ key: _colKey() })
    }).then(r => (r.ok ? r.json() : null));
    if (s) _colUpdateDevPill(s);
  } catch (e) {
    window._sirIgnora?.(e, 'coletor-ui:dev-poll');
  } finally {
    if (refBtn) refBtn.disabled = false;
  }
}
document.addEventListener('click', e => {
  const pop = document.getElementById('dev-feed-pop');
  if (pop && !pop.hidden && !e.target.closest('#dev-feed-pop') && !e.target.closest('#dev-feed-pill')) _colCloseDevPop();
});
document.addEventListener('keydown', e => {
  const pop = document.getElementById('dev-feed-pop');
  if (e.key === 'Escape' && pop && !pop.hidden) _colCloseDevPop();
});
function _colEnsureDevExportBtn() {
  if (!_colDevCanSee() || document.getElementById('btn-dev-export-tk')) return;
  const menuBody = document.querySelector('#app-menu .app-menu-body');
  if (!menuBody) return;
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.id = 'btn-dev-export-tk';
  btn.className = 'cpr-sub-btn';
  btn.style.cssText = 'width:100%;margin:6px 0;text-align:left;display:flex;align-items:center;justify-content:space-between;';
  btn.innerHTML = '<span>Base CSV / Planilha</span><span style="font-size:10.5px;opacity:.85;">Imp / Exp</span>';
  btn.addEventListener('click', () => {
    if (typeof closeAppMenu === 'function') closeAppMenu();
    if (typeof openExportDev === 'function') openExportDev();
  });
  const ref = menuBody.querySelector('#coprede-submenu-wrap') || menuBody.querySelector('.header-left');
  if (ref && ref.nextSibling) menuBody.insertBefore(btn, ref.nextSibling);
  else menuBody.appendChild(btn);
}

document.addEventListener('DOMContentLoaded', () => {
  if (!_colDevCanSee()) return;
  _colEnsureDevPill();
  _colEnsureDevExportBtn();
  setTimeout(() => _colPollDevFeed(true), 1200);
  clearInterval(_colDevPoll);
  _colDevPoll = setInterval(() => _colPollDevFeed(false), 60000);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && Date.now() - _colDevLastFetch > 60000) _colPollDevFeed(true);
  });
});
;/* ── js/personalizacao.js ── */
/* ── Personalização: tema, densidade, toolbar, modos de exibição ── */

const LS_THEME      = 'sir_theme';
const LS_TOOLBAR    = 'sir_toolbar_config';
const LS_DENSITY    = 'sir_compact';
const LS_VIEW_MODE  = 'sir_view_mode';

/* ── Botões configuráveis ──
   oculto: true → o botão sai do menu, mas tudo continua no código.
   Para trazer de volta, basta apagar o "oculto: true" da linha. */
const TOOLBAR_DEFS_TODOS = [
  { id: 'cfg-torpedos',   label: 'Torpedos',   icon: 'megaphone',    onclick: 'openTorpedos()',     visible: true, group: 'incidente', oculto: true }  /* v172: fora do menu a pedido */,
  { id: 'cfg-mascaras',   label: 'Máscaras',   icon: 'bot',          onclick: 'openMascaras()',     visible: true, group: 'incidente', oculto: true }  /* v172: fora do menu a pedido */,
  { id: 'cfg-qualidade',  label: 'Qualidade',  icon: 'shield-alert', onclick: 'openQualidade()',    visible: true, group: 'incidente' },
  { id: 'cfg-scripts',    label: 'Textos',     icon: 'pen-line',     onclick: 'openScripts()',      visible: true, group: 'consulta', oculto: true }  /* v172: fora do menu a pedido */,
  { id: 'cfg-historico',  label: 'Histórico',  icon: 'archive',      onclick: 'openHistorico()',    visible: true, group: 'consulta'  },
  { id: 'cfg-siglas',     label: 'Siglas',     icon: 'book-open',    onclick: 'openSiglas()',       visible: true, group: 'consulta', oculto: true },  /* v65: fora do menu — as siglas seguem na busca de ENDEREÇOS */
  { id: 'cfg-nodes',      label: 'Endereços', icon: 'map-pinned', onclick: 'openNodes()',   visible: true, group: 'consulta'  },
  { id: 'cfg-buscador-dev', label: 'Buscador dev', icon: 'search', onclick: 'openBuscadorDev()', visible: true, group: 'consulta', minNivel: 'dev' },  /* v209: réplica do Buscador da Gestão Rede Externa (base importada) — só Desenvolvedor por enquanto */
  { id: 'cfg-ots',        label: 'Projeto OTS - FIDERE', icon: 'external-link', onclick: 'openOtsFidere()', visible: true, group: 'consulta', minNivel: 'gestor', parent: 'gestao' },
  { id: 'cfg-escala',     label: 'Escala',     icon: 'calendar-clock', onclick: 'openEscala()', visible: true, group: 'consulta', minNivel: 'gestor', parent: 'gestao' },  /* v157: escala dos técnicos (Gestor para cima) */
  { id: 'cfg-ops',        label: 'Tratamento OPS', icon: 'activity',   onclick: 'openTratamentoOps()', visible: true, group: 'consulta', minNivel: 'gestor', parent: 'gestao' },  /* v203: dashboard OPS (Gestor para cima) */
  { id: 'cfg-bfm',        label: 'BFM · Fechamentos', icon: 'bar-chart-3', onclick: 'openBfmDash()', visible: true, group: 'consulta', minNivel: 'gestor', parent: 'gestao' },  /* v203: dashboard BFM (Gestor para cima) */
  { id: 'cfg-mapa-calor', label: 'Mapa de Calor', icon: 'flame',       onclick: 'openMapaCalorDash()', visible: true, group: 'consulta', minNivel: 'gestor', parent: 'gestao' },  /* v205: dashboard interativo Mapa de Calor (Gestor para cima) */
  { id: 'cfg-rede-externa', label: 'Gestão Rede Externa', icon: 'external-link', onclick: 'openGestaoRedeExterna()', visible: true, group: 'consulta', minNivel: 'gestor', parent: 'gestao' },  /* v208: link externo Gestão Rede Externa (Gestor para cima) */
  { id: 'cfg-relatorios', label: 'Relatórios', icon: 'file-chart-column', onclick: 'openRelatorios()', visible: true, group: 'consulta', minNivel: 'gmaster', parent: 'gestao' },  /* v152: só Gestor Master para cima */
  { id: 'cfg-apoio-tecnico', label: 'Apoio Técnico', icon: 'headset', onclick: 'openApoioTecnico()', visible: true, group: 'consulta', minNivel: 'apoio' },  /* v202: Apoio Técnico para cima */
  { id: 'cfg-timer',      label: 'Timer',      icon: 'timer',        onclick: 'toggleTimerFloat()', visible: true, group: 'util', oculto: true }  /* v172: fora do menu a pedido */,
];
const TOOLBAR_DEFS = TOOLBAR_DEFS_TODOS.filter(d => !d.oculto);
/* v152: botões com nível mínimo (Relatórios) — some para quem está abaixo */
const _NIVEL_ORD = ['apoio', 'coprede', 'gestor', 'gmaster', 'gerencia', 'dev'];
function _btnPermitido(d) {
  if (d && d.previa && !(typeof sirPrevia === 'function' && sirPrevia())) return false;   /* v158: novidade em teste */
  if (!d || !d.minNivel) return true;
  const n = typeof sirNivel === 'function' ? sirNivel() : '';
  return _NIVEL_ORD.indexOf(n) >= _NIVEL_ORD.indexOf(d.minNivel);
}

const TOOL_GROUPS = {
  incidente: 'Incidente',
  consulta:  'Consulta',
  util:      'Utilitários',
};

const THEMES = [
  { id: 'natal',     label: 'Natal',            color: '#D7263D', bg: '#0F211A', dark: true  },
  { id: 'reveillon', label: 'Virada 2026→2027', color: '#D4AF37', bg: '#0E0E12', dark: true  },
  { id: 'dark',      label: 'Escuro',           color: '#E50914', bg: '#141414', dark: true  },
  { id: 'light',     label: 'Claro suave',      color: '#B8252E', bg: '#ECE8E1', dark: false },
  { id: 'claro',     label: 'Claro Telecom',    color: '#D52B1E', bg: '#0A0A0A', dark: true  },   /* v265: só na backup */
];

const VIEW_MODES = [
  { id: 'cards',   label: 'Cards',      icon: '▦', desc: 'Padrão' },
  { id: 'bars',    label: 'Barras',     icon: '▮', desc: 'Gráfico' },
  { id: 'bubbles', label: 'Bolhas',     icon: '◎', desc: 'Orbital' },
  { id: 'heatmap', label: 'Mapa Calor', icon: '▣', desc: 'Intensidade' },
];

/* ── Estado restaurável ── */
let _originalState = null;

function _captureState() {
  return {
    theme:   typeof window.getThemeModePref === 'function' ? window.getThemeModePref() : 'dark',
    compact: localStorage.getItem(LS_DENSITY) === 'true',
    view:    localStorage.getItem(LS_VIEW_MODE) || 'cards',
    toolbar: localStorage.getItem(LS_TOOLBAR) || null,
  };
}

function _restoreState(s) {
  applyTheme(s.theme);
  setDensity(s.compact ? 'compact' : 'normal', true);
  setViewMode(s.view, true);
  if (s.toolbar) localStorage.setItem(LS_TOOLBAR, s.toolbar);
  else localStorage.removeItem(LS_TOOLBAR);
  renderToolbarButtons();
}

/* ── Toolbar ── */
function loadToolbarConfig() {
  try {
    const saved = JSON.parse(localStorage.getItem(LS_TOOLBAR) || 'null');
    if (!saved) return TOOLBAR_DEFS.map((d, i) => ({ ...d, order: i }));
    const list = saved.map(s => {
      const def = TOOLBAR_DEFS.find(d => d.id === s.id);
      return def ? { ...def, visible: s.visible, order: s.order } : null;
    }).filter(Boolean);
    /* Botões novos (de versões mais recentes) entram visíveis, logo após o seu grupo */
    TOOLBAR_DEFS.forEach(def => {
      if (list.some(x => x.id === def.id)) return;
      const sameGroup = list.filter(x => x.group === def.group);
      const after = sameGroup.length ? Math.max(...sameGroup.map(x => x.order)) + 0.5 : list.length;
      list.push({ ...def, order: after });
    });
    return list.sort((a, b) => a.order - b.order).map((x, i) => ({ ...x, order: i }));
  } catch { return TOOLBAR_DEFS.map((d, i) => ({ ...d, order: i })); }
}

function saveToolbarConfig(config) {
  localStorage.setItem(LS_TOOLBAR, JSON.stringify(
    config.map(({ id, visible, order }) => ({ id, visible, order }))
  ));
}

function renderToolbarButtons() {
  const container = document.getElementById('header-action-btns');
  if (!container) return;
  const config = loadToolbarConfig().sort((a, b) => a.order - b.order).filter(b => b.visible && _btnPermitido(b));

  if (!config.length) { container.innerHTML = ''; return; }

  /* Constrói a barra segmentada agrupada (Minhas Áreas ocupa o lugar de Qualidade em Operação; Qualidade vai para Painel) */
  const gestaoOrdem = ['cfg-relatorios', 'cfg-ots', 'cfg-escala', 'cfg-ops', 'cfg-bfm', 'cfg-mapa-calor', 'cfg-rede-externa'];
  const gestaoBtns = config
    .filter(b => b.parent === 'gestao')
    .sort((a, b) => gestaoOrdem.indexOf(a.id) - gestaoOrdem.indexOf(b.id));
  const qualBtn = config.find(b => b.id === 'cfg-qualidade');
  const opOrdem = ['cfg-apoio-tecnico', 'cfg-areas', 'cfg-nodes', 'cfg-buscador-dev', 'cfg-historico'];
  const mainBtns = [
    ...config.filter(b => b.parent !== 'gestao' && b.id !== 'cfg-qualidade'),
    { id: 'cfg-areas', label: 'Minhas Áreas', icon: 'layers', onclick: 'openSettings()' }
  ].sort((a, b) => {
    const ia = opOrdem.indexOf(a.id), ib = opOrdem.indexOf(b.id);
    return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
  });

  const btnHtml = (btn, extraCls) => `<button class="tool-group-btn${extraCls || ''}" onclick="${btn.onclick}"
               title="${btn.label}" aria-label="${btn.label}">
               <i data-lucide="${btn.icon}"></i>
               <span>${btn.label}</span>
             </button>`;

  let html = '<div class="tool-bar-grouped" role="toolbar" aria-label="Ferramentas">';
  if (mainBtns.length) html += '<div class="menu-sec-lbl">Operação</div>';
  mainBtns.forEach(btn => {
    const dest = btn.id === 'cfg-apoio-tecnico' ? ' menu-item-destaque' : '';
    html += btnHtml(btn, dest);
  });
  if (gestaoBtns.length) {
    const subItems = gestaoBtns.map(btn => btnHtml(btn, ' menu-gestao-item')).join('');
    html += `
      <div class="menu-sec-lbl">Gestão</div>
      <div class="menu-gestao-wrap">
        <button type="button" class="tool-group-btn menu-gestao-toggle" id="btn-menu-gestao"
                data-menu-keep-open="true" aria-expanded="false" aria-controls="menu-gestao-sub"
                title="Gestão" aria-label="Gestão">
          <i data-lucide="briefcase"></i>
          <span>Gestão</span>
          <b class="menu-sub-cnt">${gestaoBtns.length}</b>
          <i data-lucide="chevron-down" class="menu-gestao-chev"></i>
        </button>
        <div class="menu-gestao-sub" id="menu-gestao-sub" hidden>${subItems}</div>
      </div>`;
  }
  if (qualBtn) {
    html += '<div class="menu-sec-lbl">Painel</div>' + btnHtml(qualBtn, '');
  }
  html += '</div>';

  container.innerHTML = html;
  container.querySelector('#btn-menu-gestao')?.addEventListener('click', function () { toggleGestaoSubmenu(this); });
  container.closest('.header-actions')?.classList.add('has-tool-areas');
  if (typeof _updateQlIndicators === 'function') _updateQlIndicators();
  if (typeof lucide !== 'undefined')
    lucide.createIcons({ nodes: Array.from(container.querySelectorAll('[data-lucide]')) });
}

/* ── Link externo: Projeto OTS - FIDERE ── */
const OTS_FIDERE_URL = 'https://ots-fidere.pages.dev';
function openOtsFidere() {
  const w = window.open(OTS_FIDERE_URL, '_blank');
  if (w) w.opener = null;
  else location.href = OTS_FIDERE_URL; /* bloqueador de pop-up: abre na mesma aba */
}

/* ── Link externo: Gestão Rede Externa ── */
const GESTAO_REDE_EXTERNA_URL = 'https://gestaoredeexterna.shardweb.app/grafana';
function openGestaoRedeExterna() {
  const w = window.open(GESTAO_REDE_EXTERNA_URL, '_blank', 'noopener,noreferrer');
  if (w) w.opener = null;
  else location.href = GESTAO_REDE_EXTERNA_URL; /* bloqueador de pop-up: abre na mesma aba */
}

/* ── Tema (v94: apenas Escuro com vermelho principal e Claro suave) ── */
function applyTheme(themeId) {
  const mode = (themeId === 'light' || themeId === 'natal' || themeId === 'reveillon' || themeId === 'claro') ? themeId : 'dark';
  if (typeof window.setThemeMode === 'function') window.setThemeMode(mode, true);
  else {
    try { localStorage.setItem('sir_mode', mode); } catch (e) { window._sirIgnora?.(e, 'personalizacao:141'); }
    document.documentElement.setAttribute('data-mode', mode);
  }
  document.documentElement.setAttribute('data-theme', 'red');
  updatePreview();
}

function initTheme() {
  document.documentElement.setAttribute('data-theme', 'red');
}

/* ── Densidade ── */
function setDensity(mode, silent) {
  const compact = mode === 'compact';
  document.body.classList.toggle('compact', compact);
  localStorage.setItem(LS_DENSITY, compact);
  if (!silent) updatePreview();
  syncDensityBtns();
}

function syncDensityBtns() {
  const compact = localStorage.getItem(LS_DENSITY) === 'true';
  document.getElementById('density-normal')?.classList.toggle('density-active', !compact);
  document.getElementById('density-compact')?.classList.toggle('density-active', compact);
}

/* ── Modos de exibição ── */
function getViewMode() { return localStorage.getItem(LS_VIEW_MODE) || 'cards'; }

function setViewMode(mode, silent) {
  localStorage.setItem(LS_VIEW_MODE, mode);
  if (!silent) {
    updatePreview();
    /* Re-renderiza o dashboard se já carregado */
    if (typeof loadAll === 'function' && typeof getUserSavedAreas === 'function') {
      resetForReload();
      loadAll(getUserSavedAreas());
    }
  }
  syncViewModeBtns();
}

function syncViewModeBtns() {
  const cur = getViewMode();
  document.querySelectorAll('[data-view-mode]').forEach(btn => {
    btn.classList.toggle('vmode-active', btn.dataset.viewMode === cur);
  });
}

/* ── Modal ── */
function openPersonalizacao() {
  _originalState = _captureState();

  /* Fecha todas as seções ao abrir (cada abertura começa limpa) */
  document.querySelectorAll('#personalizacao-modal .cfg-section').forEach(s => s.classList.remove('cfg-open'));

  renderThemePicker();
  renderToolbarEditor();
  syncDensityBtns();
  syncViewModeBtns();
  syncCfgToggles();

  /* Mostra botão de install PWA somente quando disponível */
  const pwaCfgBtn = document.getElementById('cfg-pwa-btn');
  if (pwaCfgBtn) pwaCfgBtn.style.display = window._pwaInstallPrompt ? '' : 'none';

  document.getElementById('personalizacao-modal').classList.add('active');
}

function syncCfgToggles() {
  const soundTrack    = document.getElementById('cfg-sound-track');
  const contrastTrack = document.getElementById('cfg-contrast-track');
  if (soundTrack)    soundTrack.classList.toggle('on', !!soundEnabled);
  if (contrastTrack) contrastTrack.classList.toggle('on', document.body.classList.contains('high-contrast'));
  const sb = document.getElementById('cfg-sound-btn'), cb = document.getElementById('cfg-contrast-btn');
  if (sb) sb.setAttribute('aria-checked', String(!!soundEnabled));
  if (cb) cb.setAttribute('aria-checked', String(document.body.classList.contains('high-contrast')));
}

function toggleCfgSection(hd) {
  const section = hd.closest('.cfg-section');
  if (!section) return;
  section.classList.toggle('cfg-open');
  hd.setAttribute('aria-expanded', String(section.classList.contains('cfg-open')));
  /* Re-renderiza ícones Lucide dentro do body expandido na primeira abertura */
  if (section.classList.contains('cfg-open') && typeof lucide !== 'undefined') {
    lucide.createIcons({ nodes: Array.from(section.querySelectorAll('[data-lucide]')) });
  }
}

function closePersonalizacao() {
  document.getElementById('personalizacao-modal').classList.remove('active');
}

function savePersonalizacao() {
  /* Estado já está salvo no localStorage via applyTheme/setDensity/etc. */
  closePersonalizacao();
  showActionToast('Preferências salvas!', 'success');
}

function cancelPersonalizacao() {
  if (_originalState) _restoreState(_originalState);
  closePersonalizacao();
}

/* ── Theme picker (v94: Escuro e Claro suave) ── */
function renderThemePicker() {
  const container = document.getElementById('theme-swatches');
  if (!container) return;
  const current = typeof window.getThemeModePref === 'function' ? window.getThemeModePref() : 'dark';
  container.innerHTML = THEMES.filter(t => {
    if (t.id === 'natal') return typeof window.sirNatalLiberado === 'function' && window.sirNatalLiberado();
    if (t.id === 'reveillon') return typeof window.sirReveillonLiberado === 'function' && window.sirReveillonLiberado();
    if (t.id === 'claro') return typeof window.sirClaroLiberado === 'function' && window.sirClaroLiberado();
    return true;
  }).map(t => `
    <button type="button" class="theme-swatch${t.id === current ? ' theme-active' : ''}"
            onclick="_selectTheme(this,'${t.id}')" title="${t.label}" data-theme-btn="${t.id}" aria-pressed="${t.id === current}">
      <span class="theme-swatch-dot" style="background:${t.bg};box-shadow:0 0 0 4px ${t.color} inset"></span>
      <span class="theme-swatch-label">${t.label}</span>
    </button>`
  ).join('');
}

function _selectTheme(btn, themeId) {
  document.querySelectorAll('.theme-swatch').forEach(el => {
    el.classList.remove('theme-active');
    el.setAttribute('aria-pressed', 'false');
  });
  btn.classList.add('theme-active');
  btn.setAttribute('aria-pressed', 'true');
  applyTheme(themeId);
}

/* ── Toolbar editor ── */
function renderToolbarEditor() {
  const list = document.getElementById('toolbar-editor-list');
  if (!list) return;
  const config = loadToolbarConfig().sort((a, b) => a.order - b.order).filter(_btnPermitido);

  const parts = [];
  let lastGroup = null;
  config.forEach(btn => {
    const g = btn.group || 'util';
    if (g !== lastGroup) {
      parts.push(`<div class="tbar-group-label">${TOOL_GROUPS[g] || g}</div>`);
      lastGroup = g;
    }
    parts.push(`
      <div class="tbar-item${btn.visible ? '' : ' tbar-hidden'}" data-id="${btn.id}">
        <span class="tbar-icon"><i data-lucide="${btn.icon}"></i></span>
        <span class="tbar-label">${btn.label}</span>
        <div class="tbar-actions">
          <button class="tbar-toggle${btn.visible ? ' tbar-on' : ''}"
                  onclick="toggleToolbarBtn('${btn.id}')"
                  title="${btn.visible ? 'Ocultar' : 'Exibir'}">
            ${btn.visible ? '✓' : '○'}
          </button>
        </div>
      </div>`);
  });

  list.innerHTML = parts.join('');
  if (typeof lucide !== 'undefined')
    lucide.createIcons({ nodes: Array.from(list.querySelectorAll('[data-lucide]')) });
}

function toggleToolbarBtn(id) {
  const config = loadToolbarConfig();
  const btn = config.find(b => b.id === id);
  if (btn) btn.visible = !btn.visible;
  saveToolbarConfig(config);
  renderToolbarButtons();
  renderToolbarEditor();
  updatePreview();
}

function moveToolbarBtn(id, dir) {
  const config = loadToolbarConfig().sort((a, b) => a.order - b.order);
  const idx = config.findIndex(b => b.id === id);
  const target = idx + dir;
  if (target < 0 || target >= config.length) return;
  [config[idx].order, config[target].order] = [config[target].order, config[idx].order];
  saveToolbarConfig(config);
  renderToolbarButtons();
  renderToolbarEditor();
  updatePreview();
}

/* ── Preview ao vivo ── */
function updatePreview() {
  const preview = document.getElementById('pers-preview-box');
  if (!preview) return;

  const theme   = typeof window.getThemeModePref === 'function' ? window.getThemeModePref() : 'dark';
  const t       = THEMES.find(x => x.id === theme) || THEMES[0];
  const compact = localStorage.getItem(LS_DENSITY) === 'true';
  const view    = getViewMode();
  const bg      = t.dark ? '#141414' : '#ECE8E1';
  const panel   = t.dark ? '#181818' : '#F6F3EE';
  const elevated= t.dark ? '#242424' : '#E9E4DC';

  const toolbarBtns = loadToolbarConfig().sort((a,b)=>a.order-b.order).filter(b=>b.visible);
  const cardH = compact ? '32px' : '42px';
  const cardFs= compact ? '16px' : '20px';

  const sampleCFs = [[7,'#2e7d32'],[0,'#2e7d32'],[2,'#d49800'],[5,'#2e7d32']];

  const viewHTML = {
    cards: sampleCFs.map(([v,c]) =>
      `<div style="width:36px;height:${cardH};border-radius:5px;background:linear-gradient(135deg,${c},${c}bb);display:flex;align-items:center;justify-content:center;font-size:${cardFs};font-weight:800;color:#fff;flex-shrink:0;">${v}</div>`
    ).join(''),

    bars: `<div style="display:flex;flex-direction:column;gap:3px;width:100%;">
      ${sampleCFs.map(([v,c],i) => `
        <div style="display:flex;align-items:center;gap:4px;">
          <span style="font-size:8px;color:#888;width:14px;text-align:right;flex-shrink:0;">CF${i+1}</span>
          <div style="flex:1;height:10px;background:${elevated};border-radius:2px;overflow:hidden;">
            <div style="height:100%;width:${v===0?4:Math.min(100,v*12+8)}%;background:${c};border-radius:2px;transition:width 0.4s;"></div>
          </div>
          <span style="font-size:8px;font-weight:700;color:#eee;width:10px;">${v}</span>
        </div>`
      ).join('')}
    </div>`,

    bubbles: `<div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;">
      ${sampleCFs.map(([v,c]) => {
        const s = 28 + v * 3;
        return `<div style="width:${s}px;height:${s}px;border-radius:50%;background:linear-gradient(135deg,${c},${c}99);display:flex;align-items:center;justify-content:center;font-size:${Math.max(9,s*0.32)}px;font-weight:800;color:#fff;box-shadow:0 0 10px ${c}55;flex-shrink:0;">${v}</div>`;
      }).join('')}
    </div>`,

    heatmap: `<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:3px;width:100%;">
      ${sampleCFs.map(([v,c]) => {
        const op = Math.max(0.12, Math.min(1, v/8*0.9+0.1));
        return `<div style="height:32px;border-radius:4px;background:${c};opacity:${op};display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:800;color:#fff;">${v}</div>`;
      }).join('')}
    </div>`,
  };

  preview.innerHTML = `
    <div style="background:${bg};border-radius:8px;overflow:hidden;border:1px solid rgba(255,255,255,0.08);font-family:system-ui,sans-serif;">

      <!-- Header -->
      <div style="background:rgba(20,20,22,0.95);border-bottom:1px solid rgba(255,255,255,0.08);padding:7px 10px;display:flex;align-items:center;justify-content:space-between;gap:8px;">
        <div style="display:flex;align-items:center;height:18px;background:${elevated};border:1px solid rgba(255,255,255,0.1);border-radius:4px;overflow:hidden;flex-shrink:0;">
          ${(() => {
            let lastG = null;
            return toolbarBtns.map(btn => {
              const g = btn.group || 'util';
              const sep = (lastG !== null && g !== lastG)
                ? `<span style="width:2px;background:rgba(255,255,255,0.12);align-self:stretch;flex-shrink:0;"></span>`
                : '';
              lastG = g;
              const isIncident = g === 'incidente';
              return `${sep}<span style="padding:0 6px;font-size:7px;font-weight:700;color:${isIncident ? t.color : 'rgba(255,255,255,0.45)'};display:flex;align-items:center;height:100%;border-right:1px solid rgba(255,255,255,0.06);letter-spacing:0.3px;white-space:nowrap;">${btn.label.slice(0,7)}</span>`;
            }).join('');
          })()}
        </div>
        <div style="display:flex;gap:4px;align-items:center;">
          <span style="font-size:8px;color:#888;font-family:monospace;">4:59</span>
          <span style="width:7px;height:7px;border-radius:50%;background:#22c55e;box-shadow:0 0 5px #22c55e88;display:block;"></span>
        </div>
      </div>

      <!-- Inbox bar -->
      <div style="background:${panel};border-bottom:1px solid rgba(255,255,255,0.06);padding:6px 10px;display:flex;align-items:center;gap:8px;">
        <span style="font-size:8px;font-weight:700;letter-spacing:1px;color:#aaa;">NOVAS ENTRADAS</span>
        <span style="background:${t.color};color:#fff;font-size:8px;font-weight:800;padding:1px 6px;border-radius:10px;">3</span>
      </div>

      <!-- Dashboard grid -->
      <div style="padding:10px;display:grid;grid-template-columns:1fr 1fr;gap:10px;">
        ${['RAL','REC'].map((lbl,ri) => {
          const total = ri===0 ? 29 : 2;
          const gcol  = ri===0 && total>9 ? '#d49800' : '#2e7d32';
          return `
            <div>
              <div style="font-size:8px;font-weight:700;letter-spacing:2px;color:#888;text-align:center;margin-bottom:6px;">${lbl}</div>
              <div style="background:linear-gradient(135deg,${gcol},${gcol}bb);border-radius:5px;height:${cardH};display:flex;align-items:center;justify-content:center;font-size:${cardFs};font-weight:800;color:#fff;margin-bottom:7px;">${total}</div>
              <div style="display:flex;align-items:${view==='bars'?'stretch':'center'};gap:4px;flex-wrap:wrap;min-height:${view==='bars'?'60px':'auto'};">
                ${viewHTML[view] || viewHTML.cards}
              </div>
            </div>`;
        }).join('')}
      </div>

    </div>`;
}
;/* ── js/lazy-modulos.js ── */
/* ══════════════════════════════════════════════════════════════
   Carregamento sob demanda (Lazy-Load) de módulos pesados (v207)
   Evita baixar/parsear CSS e JS de dashboards auxiliares no boot
   inicial do painel. Cada módulo é carregado 1 única vez no 1º clique.
   ══════════════════════════════════════════════════════════════ */
(function (global) {
  'use strict';

  const cssPromises = new Map();
  const jsPromises = new Map();

  function loadCss(href) {
    if (cssPromises.has(href)) return cssPromises.get(href);
    const p = new Promise((resolve, reject) => {
      if (document.querySelector(`link[rel="stylesheet"][href="${href}"]`)) {
        resolve();
        return;
      }
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = href;
      link.onload = () => resolve();
      link.onerror = () => {
        cssPromises.delete(href);
        link.remove();
        reject(new Error('css:' + href));
      };
      document.head.appendChild(link);
    });
    cssPromises.set(href, p);
    return p;
  }

  function loadJs(src) {
    if (jsPromises.has(src)) return jsPromises.get(src);
    const p = new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = src;
      s.async = false;
      s.onload = () => resolve();
      s.onerror = () => {
        jsPromises.delete(src);
        s.remove();
        reject(new Error('js:' + src));
      };
      document.head.appendChild(s);
    });
    jsPromises.set(src, p);
    return p;
  }

  /* v279: "opcionais" baixam junto, em paralelo, mas uma falha neles não impede o módulo de abrir */
  async function loadBundle(cssList, jsList, opcionais) {
    (opcionais || []).forEach(src => loadJs(src).catch(() => {}));
    const cssTask = Promise.all((cssList || []).map(loadCss));
    for (const src of (jsList || [])) {
      await loadJs(src);
    }
    await cssTask;
  }

  /* v273: esqueleto de janela (cabeçalho + linhas cinza pulsando) enquanto o módulo baixa */
  function esqueletoModulo() {
    if (document.getElementById('sk-modulo')) return;
    const d = document.createElement('div');
    d.id = 'sk-modulo'; d.className = 'sk-modulo'; d.setAttribute('role', 'status'); d.setAttribute('aria-label', 'Carregando…');
    d.innerHTML = '<div class="sk-janela"><div class="sk sk-titulo"></div><div class="sk-linha-btns"><i class="sk"></i><i class="sk"></i><i class="sk"></i></div>'
      + Array.from({ length: 6 }, () => '<div class="sk sk-linha"></div>').join('') + '</div>';
    document.body.appendChild(d);
  }
  function tirarEsqueleto() { document.getElementById('sk-modulo')?.remove(); }

  /* v269: mapa função → arquivos, usado pelo aquecimento por intenção (abaixo) */
  const registro = new Map();

  function registerLazy(fnName, cssList, jsList, opcionais) {
    if (typeof global[fnName] === 'function') return;
    registro.set(fnName, [cssList, jsList, opcionais]);
    const stub = async function () {
      const args = arguments;
      /* v273 (BACKUP): se o módulo demorar mais de 150 ms para chegar, mostra um esqueleto da janela */
      const skT = /\/backup\//.test(location.pathname) ? setTimeout(esqueletoModulo, 150) : 0;
      try {
        await loadBundle(cssList, jsList, opcionais);
        clearTimeout(skT); tirarEsqueleto();
        if (typeof global[fnName] === 'function' && global[fnName] !== stub) {
          return global[fnName].apply(this, args);
        }
        throw new Error('fn-missing:' + fnName);
      } catch (e) {
        clearTimeout(skT); tirarEsqueleto();
        if (typeof global.showActionToast === 'function') {
          global.showActionToast('Não foi possível abrir o módulo agora (verifique sua conexão)', 'error');
        }
      }
    };
    global[fnName] = stub;
  }

  registerLazy('openEscala', ['css/escala.css'], ['js/escala.js']);
  registerLazy('openApoioTecnico', ['css/apoio-tecnico.css'], ['js/apoio-tecnico.js']);
  registerLazy('openRelatorios', ['css/relatorios.css'], ['js/relatorios.js']);
  registerLazy('openTratamentoOps', ['css/gestao-dash.css'], ['js/gestao-shared.js', 'js/tratamento-ops.js']);
  registerLazy('openBfmDash', ['css/gestao-dash.css'], ['js/gestao-shared.js', 'js/bfm-dash.js']);
  registerLazy('openBuscadorDev', ['css/buscador-dev.css'], ['js/buscador-dev.js']);
  registerLazy('openMapaCalorDash', ['css/gestao-dash.css'], ['js/gestao-shared.js', 'js/mapa-calor-dash.js']);
  registerLazy('openCfHub', ['css/escala.css', 'css/gestao-dash.css', 'css/cf-hub.css'], ['js/gestao-shared.js', 'js/cf-hub.js']);
  registerLazy('openSirVisao', ['css/sir-visao.css'], ['js/sir-regras.js', 'js/sir-visao.js']);
  /* v279: na BACKUP o Painel Geral usa os cartões React — baixa o react-ilhas.js junto (e no aquecimento),
     para os cartões novos já aparecerem na primeira abertura, sem trocar os antigos na frente do usuário */
  registerLazy('openPainelGeral', ['css/painel-geral.css'], ['js/sir-regras.js', 'js/painel-geral.js'],
    /\/backup\//.test(location.pathname) ? ['js/react-ilhas.js'] : []);
  registerLazy('openExportDev', [], ['js/export-dev.js']);

  /* v269 — Aquecimento por intenção: ao passar o mouse, focar com o teclado ou encostar o dedo
     num botão de módulo sob demanda, os arquivos começam a baixar. Até o clique (~150–300 ms)
     eles já chegaram, então a tela abre na hora — e quem nunca chega perto do botão não baixa nada. */
  const aquecidos = new Set();
  function aquecer(e) {
    const el = e.target && e.target.closest ? e.target.closest('[onclick]') : null;
    if (!el) return;
    const m = /^\s*(?:window\.)?([A-Za-z_$][\w$]*)\s*\(/.exec(el.getAttribute('onclick') || '');
    if (!m || aquecidos.has(m[1]) || !registro.has(m[1])) return;
    aquecidos.add(m[1]);
    const [css, js, opc] = registro.get(m[1]);
    loadBundle(css, js, opc).catch(() => aquecidos.delete(m[1]));   /* falhou: tenta de novo no próximo gesto */
  }
  document.addEventListener('pointerover', aquecer, { passive: true });
  document.addEventListener('focusin', aquecer, { passive: true });
  document.addEventListener('touchstart', aquecer, { passive: true });

  global.SirLazy = { loadCss, loadJs, loadBundle };
})(window);
;/* ── js/pinned.js ── */
/* ── Módulos Fixados ── permite fixar ferramentas como módulos na tela principal ── */

const LS_PINNED     = 'sir_pinned_modules';
const LS_COLLAPSED  = 'sir_pinned_collapsed';

/* Ferramentas que podem ser fixadas (modalId → metadados) */
const PINNABLE = {
  'torpedo-modal': {
    label: 'Torpedos', icon: 'megaphone',
    openFn: 'openTorpedos', closeFn: 'closeTorpedos',
    onPin() {
      if (typeof renderizarListaTorpedos === 'function') renderizarListaTorpedos();
      if (typeof idTorpedoAtivo !== 'undefined' && idTorpedoAtivo)
        if (typeof carregarDadosTorpedo === 'function') carregarDadosTorpedo();
    }
  },
  'mascaras-modal': {
    label: 'Máscaras', icon: 'bot',
    openFn: 'openMascaras', closeFn: 'closeMascaras',
    onPin() {
      const nome = localStorage.getItem('usuario_nome_bw') || '';
      const el = document.getElementById('m_userName');
      if (el) el.value = nome;
      if (typeof atualizarPreviewMascara === 'function') atualizarPreviewMascara();
      if (typeof atualizarChipsMascara === 'function') atualizarChipsMascara();
      /* Inicia o timer de preview se não estiver rodando */
      if (!mascaraPreviewTimer)
        mascaraPreviewTimer = setInterval(atualizarPreviewMascara, 1000);
    },
    onUnpin() {
      /* Para o timer ao desafixar para que openMascaras possa reiniciá-lo limpo */
      if (typeof mascaraPreviewTimer !== 'undefined' && mascaraPreviewTimer) {
        clearInterval(mascaraPreviewTimer);
        mascaraPreviewTimer = null;
      }
    }
  },
  'scripts-modal': {
    label: 'Textos Prontos', icon: 'pen-line',
    openFn: 'openScripts', closeFn: 'closeScripts',
    onPin() { if (typeof renderScriptsGrid === 'function') renderScriptsGrid(); }
  },
  'historico-modal': {
    label: 'Histórico', icon: 'archive',
    openFn: 'openHistorico', closeFn: 'closeHistorico',
    onPin() { if (typeof renderHistoricoList === 'function') renderHistoricoList(); }
  },
  'siglas-modal': {
    label: 'Siglas', icon: 'book-open',
    openFn: 'openSiglas', closeFn: 'closeSiglas',
    onPin() {
      /* Carrega o iframe se ainda não foi carregado */
      if (typeof siglasLoaded !== 'undefined' && !siglasLoaded) {
        const iframe = document.getElementById('siglas-iframe');
        if (iframe) iframe.src = 'tools/buscador_siglas.html';
        siglasLoaded = true;
      }
    }
  },
};

/* Referências às funções de fechar originais (antes do wrap) */
const _origClose = {};

/* ── Storage ── */
function getPinnedList() {
  try { return JSON.parse(localStorage.getItem(LS_PINNED) || '[]'); }
  catch { return []; }
}
function savePinnedList(list) { localStorage.setItem(LS_PINNED, JSON.stringify(list)); }
function isPinned(modalId)    { return getPinnedList().includes(modalId); }

function getCollapsedList() {
  try { return JSON.parse(localStorage.getItem(LS_COLLAPSED) || '[]'); }
  catch { return []; }
}
function saveCollapsedList(list) { localStorage.setItem(LS_COLLAPSED, JSON.stringify(list)); }

/* ── Fixar ── */
function pinModule(modalId) {
  if (isPinned(modalId)) { scrollToPinned(modalId); return; }

  /* Fecha o popup usando a função original (salva estado, remove active) */
  if (typeof _origClose[modalId] === 'function') _origClose[modalId]();
  else document.getElementById(modalId)?.classList.remove('active');

  const list = getPinnedList();
  list.push(modalId);
  savePinnedList(list);

  _mountModule(modalId);
  _updateAllPinBtns();
}

/* ── Desafixar ── */
function unpinModule(modalId) {
  /* Callback específico antes de desafixar (ex: para o timer de máscaras) */
  PINNABLE[modalId]?.onUnpin?.();

  savePinnedList(getPinnedList().filter(id => id !== modalId));
  _unmountModule(modalId);
  _updateAllPinBtns();

  if (typeof showActionToast === 'function')
    showActionToast(`${PINNABLE[modalId]?.label || 'Módulo'} voltou para popup`, 'info');
}

/* ── Montar módulo na tela ── */
function _mountModule(modalId, isRestore = false) {
  const tool = PINNABLE[modalId];
  if (!tool) return;

  const overlay = document.getElementById(modalId);
  if (!overlay) return;
  const content = overlay.querySelector('.modal-content');
  if (!content) return;

  const area = document.getElementById('pinned-modules-area');
  if (!area) return;

  /* Wrapper do módulo fixado */
  const wrapper = document.createElement('section');
  wrapper.className = 'pinned-module';
  wrapper.id = `pinned-${modalId}`;
  wrapper.innerHTML = `
    <div class="pinned-mod-hd" onclick="togglePinnedCollapse('${modalId}')" title="Clique para minimizar / expandir">
      <div class="pinned-mod-title">
        <i data-lucide="${tool.icon}" class="pinned-mod-icon"></i>
        <span>${tool.label}</span>
        <span class="pinned-mod-badge">Fixado</span>
      </div>
      <div class="pinned-mod-acts">
        <i data-lucide="chevron-up" class="pinned-chevron"></i>
        <button class="pinned-btn pinned-btn-unpin"
                onclick="unpinModule('${modalId}'); event.stopPropagation();"
                title="Desafixar — retorna para popup">
          <i data-lucide="pin-off"></i>
          Desafixar
        </button>
      </div>
    </div>
    <div class="pinned-mod-body" id="pinned-body-${modalId}"></div>
  `;
  area.appendChild(wrapper);

  /* Restaura estado colapsado da sessão anterior */
  if (getCollapsedList().includes(modalId)) {
    wrapper.classList.add('pinned-collapsed');
  }

  /* Move o conteúdo do modal para dentro do wrapper */
  content.classList.add('pinned-content');
  document.getElementById(`pinned-body-${modalId}`).appendChild(content);

  if (typeof lucide !== 'undefined')
    lucide.createIcons({ nodes: Array.from(wrapper.querySelectorAll('[data-lucide]')) });

  /* Inicializa o conteúdo da ferramenta */
  tool.onPin?.();

  /* Ao abrir o app (restauração), não rola a página nem mostra aviso:
     só quando você fixa um módulo agora */
  if (isRestore) return;

  /* Scrolla até o novo módulo */
  setTimeout(() => wrapper.scrollIntoView({ behavior: 'smooth', block: 'start' }), 80);

  if (typeof showActionToast === 'function')
    showActionToast(`${tool.label} fixado na tela`, 'success');
}

/* ── Desmontar módulo ── */
function _unmountModule(modalId) {
  const wrapper = document.getElementById(`pinned-${modalId}`);
  const overlay = document.getElementById(modalId);
  if (!wrapper || !overlay) return;

  /* Devolve o conteúdo para o modal overlay */
  const content = wrapper.querySelector('.modal-content');
  if (content) {
    content.classList.remove('pinned-content');
    overlay.appendChild(content);
  }

  /* Limpa o estado colapsado salvo */
  saveCollapsedList(getCollapsedList().filter(id => id !== modalId));

  wrapper.remove();
}

/* ── Colapsar / Expandir ── */
function togglePinnedCollapse(modalId) {
  const wrapper = document.getElementById(`pinned-${modalId}`);
  if (!wrapper) return;
  const collapsed = wrapper.classList.toggle('pinned-collapsed');

  /* Persiste o estado colapsado */
  const list = getCollapsedList();
  if (collapsed) {
    if (!list.includes(modalId)) list.push(modalId);
  } else {
    const idx = list.indexOf(modalId);
    if (idx > -1) list.splice(idx, 1);
  }
  saveCollapsedList(list);
}

/* ── Scroll + Highlight ── */
function scrollToPinned(modalId) {
  const wrapper = document.getElementById(`pinned-${modalId}`);
  if (!wrapper) return;
  if (wrapper.classList.contains('pinned-collapsed')) togglePinnedCollapse(modalId);
  wrapper.scrollIntoView({ behavior: 'smooth', block: 'start' });
  wrapper.classList.add('pinned-highlight');
  setTimeout(() => wrapper.classList.remove('pinned-highlight'), 900);
}

/* ── Atualiza botões de pin nos modais ── */
function _updateAllPinBtns() {
  document.querySelectorAll('[data-pin-modal]').forEach(btn => {
    const modalId = btn.dataset.pinModal;
    const pinned  = isPinned(modalId);
    btn.classList.toggle('btn-pin-active', pinned);
    btn.title = pinned ? 'Já fixado — clique para ir até o módulo' : 'Fixar na tela principal';
    const icon = btn.querySelector('i');
    if (icon) {
      icon.setAttribute('data-lucide', pinned ? 'check-circle' : 'pin');
      if (typeof lucide !== 'undefined') lucide.createIcons({ nodes: [icon] });
    }
  });
}

/* ── Intercepta as funções open/close para redirecionar quando fixado ── */
function _wrapFns() {
  Object.entries(PINNABLE).forEach(([modalId, tool]) => {
    /* open → scrolla para o módulo se fixado */
    const origOpen = window[tool.openFn];
    if (typeof origOpen === 'function') {
      window[tool.openFn] = function(...args) {
        if (isPinned(modalId)) { scrollToPinned(modalId); return; }
        origOpen.apply(this, args);
      };
    }

    /* close → no-op se o módulo estiver fixado (evita fechar o conteúdo que está na tela) */
    const origClose = window[tool.closeFn];
    if (typeof origClose === 'function') {
      _origClose[modalId] = origClose;
      window[tool.closeFn] = function(...args) {
        if (isPinned(modalId)) return;
        origClose.apply(this, args);
      };
    }
  });
}

/* ── API pública — chamada por app.js ── */

/* Inicializa wraps e estado visual dos botões (deve rodar antes do usuário interagir) */
function initPinnedSystem() {
  _wrapFns();
  _updateAllPinBtns();
}

/* Restaura módulos fixados na sessão anterior (deve rodar após initHistorico resolver) */
function restorePinnedModules() {
  getPinnedList().forEach(id => _mountModule(id, true));
}
;/* ── js/qualidade.js ── */
/* ── RALs de Qualidade ── Módulo de acompanhamento e análise ── */

const LS_QUALIDADE = 'sir_qualidade_v1';

let qualidadeItems = [];   /* [{ticket, designacao, cfOrigem, abertura}] */
let qlSelectedCf   = 'ALL';

/* ── Dados vindos do parser ── */
function buildQualidadeData(qualidadeDetails) {
  const seen = new Set();
  qualidadeItems = [];

  for (const pattern in qualidadeDetails) {
    for (const item of (qualidadeDetails[pattern] || [])) {
      const uid = `${item.cfOrigem}::${item.ticket}`;
      if (!seen.has(uid)) {
        seen.add(uid);
        qualidadeItems.push(item);
      }
    }
  }

  /* Mais antigos primeiro (mais dias em tela = mais urgente) */
  qualidadeItems.sort((a, b) => calcDiasEmTela(b.abertura) - calcDiasEmTela(a.abertura));

  _updateQlIndicators();
}

function _updateQlIndicators() {
  const n        = qualidadeItems.length;
  const critical = qualidadeItems.filter(i => calcDiasEmTela(i.abertura) >= 7).length;

  /* Badge no botão do toolbar */
  document.querySelectorAll('.tool-group-btn').forEach(btn => {
    if ((btn.getAttribute('onclick') || '').includes('openQualidade')) {
      let badge = btn.querySelector('.ql-tb-badge');
      if (!badge) {
        badge = document.createElement('span');
        badge.className = 'ql-tb-badge';
        btn.appendChild(badge);
      }
      badge.textContent = n;
      badge.style.display = n ? '' : 'none';
    }
  });

  /* Easter egg no rodapé */
  const trigger  = document.getElementById('footer-ql-trigger');
  const countEl  = document.getElementById('footer-ql-count');
  if (!trigger) return;

  trigger.classList.toggle('ql-has-rals',     n > 0);
  trigger.classList.toggle('ql-has-critical', critical > 0);

  if (countEl) {
    countEl.textContent     = n;
    countEl.style.display   = n ? '' : 'none';
  }
}

/* ── Persistência ── */
function _qlKey(item) {
  return `${item.cfOrigem}::${item.ticket}`.replace(/[^A-Za-z0-9:./-]/g, '_');
}

function _loadQlData() {
  try { return JSON.parse(localStorage.getItem(LS_QUALIDADE) || '{}'); }
  catch { return {}; }
}

function saveQlField(key, field, value) {
  const data = _loadQlData();
  if (!data[key]) data[key] = {};
  data[key][field] = value;
  data[key]._updatedAt = Date.now();
  localStorage.setItem(LS_QUALIDADE, JSON.stringify(data));
}

/* ── Data util ── */
function calcDiasEmTela(abertura) {
  if (!abertura) return 0;
  /* Tenta extrair "dd/mm/yyyy" do início da string */
  const m = String(abertura).match(/(\d{2})\/(\d{2})\/(\d{4})/);
  if (!m) return 0;
  const abDate = new Date(+m[3], +m[2] - 1, +m[1]);
  if (isNaN(abDate.getTime())) return 0;
  return Math.max(0, Math.floor((Date.now() - abDate) / 86400000));
}

/* ── Modal: abrir / fechar ── */
let _qlClickBound = false;
function openQualidade() {
  qlSelectedCf = 'ALL';
  renderQlSidebar();
  renderQlCards();
  document.getElementById('qualidade-modal').classList.add('active');
  if (!_qlClickBound) {
    const area = document.getElementById('ql-cards-area');
    if (area) {
      area.addEventListener('click', e => {
        const tl = e.target.closest('.ticket-link');
        if (tl && tl.dataset.url) { e.stopPropagation(); openTicketWindow(tl.dataset.url); }
      });
      _qlClickBound = true;
    }
  }
}

function closeQualidade() {
  document.getElementById('qualidade-modal').classList.remove('active');
  const sumOv = document.getElementById('ql-summary-overlay');
  if (sumOv) sumOv.remove();
}

function selectQlCf(cf) {
  qlSelectedCf = cf;
  renderQlSidebar();
  renderQlCards();
}

/* ── Sidebar ── */
function renderQlSidebar() {
  const sidebar = document.getElementById('ql-sidebar');
  if (!sidebar) return;

  const total = qualidadeItems.length;
  let html = `
    <button class="ql-cf-btn${qlSelectedCf === 'ALL' ? ' ql-cf-active' : ''}"
            onclick="selectQlCf('ALL')">
      <span class="ql-cf-btn-name" style="font-weight:600;">Todos os CFs</span>
      <span class="ql-cf-btn-count">${total}</span>
    </button>`;

  for (const reg in REGIONS) {
    const cfKeys = Object.keys(REGIONS[reg]);
    const regHasItems = cfKeys.some(cf => qualidadeItems.some(i => i.cfOrigem === cf));
    if (!regHasItems) continue;

    html += `<div class="ql-region-sep">${escapeHtml(reg)}</div>`;

    for (const cf of cfKeys) {
      const count = qualidadeItems.filter(i => i.cfOrigem === cf).length;
      if (!count) continue;
      const critCount = qualidadeItems.filter(i => i.cfOrigem === cf && calcDiasEmTela(i.abertura) >= 7).length;

      html += `
        <button class="ql-cf-btn${qlSelectedCf === cf ? ' ql-cf-active' : ''}"
                onclick="selectQlCf('${cf}')">
          <div class="ql-cf-btn-info">
            <span class="ql-cf-btn-code">${cf}</span>
            <span class="ql-cf-btn-fname">${escapeHtml(CF_NAMES[cf] || '')}</span>
          </div>
          <div class="ql-cf-btn-meta">
            ${critCount ? `<span class="ql-urgency-dot" title="${critCount} crítica(s)"></span>` : ''}
            <span class="ql-cf-btn-count">${count}</span>
          </div>
        </button>`;
    }
  }

  sidebar.innerHTML = html;
}

/* ── Cards ── */
function renderQlCards() {
  const area = document.getElementById('ql-cards-area');
  if (!area) return;

  const items = qlSelectedCf === 'ALL'
    ? qualidadeItems
    : qualidadeItems.filter(i => i.cfOrigem === qlSelectedCf);

  if (!items.length) {
    area.innerHTML = `
      <div class="ql-empty">
        <i data-lucide="check-circle-2"></i>
        <p>Nenhuma RAL de Qualidade em tela${qlSelectedCf !== 'ALL' ? ' para esta CF' : ''}.</p>
      </div>`;
    if (typeof lucide !== 'undefined')
      lucide.createIcons({ nodes: Array.from(area.querySelectorAll('[data-lucide]')) });
    return;
  }

  const saved = _loadQlData();
  let html = '';

  if (qlSelectedCf === 'ALL') {
    /* Visão resumida — só lista de CFs com count + botão resumo */
    const byCf = {};
    items.forEach(i => { (byCf[i.cfOrigem] = byCf[i.cfOrigem] || []).push(i); });
    html += '<div class="ql-all-list">';
    for (const reg in REGIONS) {
      const cfKeys = Object.keys(REGIONS[reg]).filter(cf => byCf[cf]);
      if (!cfKeys.length) continue;
      html += `<div class="ql-all-region">${escapeHtml(reg)}</div>`;
      for (const cf of cfKeys) {
        const cnt = byCf[cf].length;
        const crit = byCf[cf].filter(i => calcDiasEmTela(i.abertura) >= 7).length;
        html += `
          <div class="ql-all-row">
            <div class="ql-all-row-info">
              <span class="ql-all-cf-code">${cf}</span>
              <span class="ql-all-cf-name">${escapeHtml(CF_NAMES[cf] || '')}</span>
              ${crit ? `<span class="ql-all-crit" title="${crit} crítica(s) ≥7d">●</span>` : ''}
            </div>
            <div class="ql-all-row-right">
              <span class="ql-all-count">${cnt} RAL${cnt !== 1 ? 's' : ''}</span>
              <button class="ql-gen-btn" onclick="openQlSummary('${cf}')">
                <i data-lucide="clipboard-list"></i> Gerar resumo
              </button>
              <button class="ql-view-btn" onclick="selectQlCf('${cf}')">
                <i data-lucide="eye"></i> Ver RALs
              </button>
            </div>
          </div>`;
      }
    }
    html += '</div>';
  } else {
    html += _qlGroupHeader(qlSelectedCf, items.length);
    items.forEach(item => { html += _renderQlCard(item, saved); });
  }

  area.innerHTML = html;
  if (typeof lucide !== 'undefined')
    lucide.createIcons({ nodes: Array.from(area.querySelectorAll('[data-lucide]')) });
}

function _qlGroupHeader(cf, count) {
  return `
    <div class="ql-group-hd">
      <div class="ql-group-hd-left">
        <span class="ql-group-cf-code">${cf}</span>
        <span class="ql-group-cf-name">${escapeHtml(CF_NAMES[cf] || '')}</span>
        <span class="ql-group-count">${count} RAL${count !== 1 ? 's' : ''}</span>
      </div>
      <button class="ql-gen-btn" onclick="openQlSummary('${cf}')">
        <i data-lucide="clipboard-list"></i>
        Gerar resumo
      </button>
    </div>`;
}

function toggleQlCard(hd, ev) {
  if (ev && ev.target.closest('.ticket-link')) return;
  hd.closest('.ql-card').classList.toggle('ql-open');
}

function _renderQlCard(item, saved) {
  const key      = _qlKey(item);
  const s        = saved[key] || {};
  const dias     = calcDiasEmTela(item.abertura);
  const urgClass = dias >= 7 ? 'ql-urg-high' : dias >= 3 ? 'ql-urg-mid' : 'ql-urg-low';
  const diasTxt  = dias === 0 ? 'hoje' : `${dias}d`;

  const tecOpts = [
    '', 'TELLABS', 'CISCO', 'PADTEC', 'NOKIA', 'HUAWEI', 'ZTE', 'LUCENT', 'OLT', 'NODEB', 'IPRAN', 'DATACOM', 'OUTROS',
  ];
  const stOpts = [
    ['', '— Selecionar —'],
    ['EM ANÁLISE',          'EM ANÁLISE'],
    ['AGUARDANDO RETORNO',  'AGUARDANDO RETORNO'],
    ['PLANO EM EXECUÇÃO',   'PLANO EM EXECUÇÃO'],
    ['INDEFINIDO',          'INDEFINIDO'],
  ];
  const motivoOpts = [
    '', 'ALTA REINCIÊNCIA', 'DEGRADAÇÃO', 'SPANLOSS',
    'FORA DO LIMIAR', 'LOSS', 'TAXANDO ERROS',
  ];

  return `
    <div class="ql-card ${urgClass}">

      <!-- Cabeçalho clicável — sempre visível -->
      <div class="ql-card-hd" onclick="toggleQlCard(this,event)" title="Clique para expandir / minimizar">
        <div class="ql-card-auto">
          <span class="ql-h-ticket">${makeTicketHTML(item.ticket, true, item.designacao)}</span>
          <span class="ql-h-desig">${escapeHtml(item.designacao)}</span>
          <span class="ql-h-abertura">${escapeHtml(item.abertura || '—')}</span>
          <span class="ql-h-dias ${urgClass}">${diasTxt}</span>
        </div>
        <i data-lucide="chevron-down" class="ql-card-chevron"></i>
      </div>

      <!-- Formulário de análise — oculto até expandir -->
      <div class="ql-card-form">
        <div class="ql-form-inner">

          <div class="ql-field-row ql-row-2">
            <div>
              <label class="ql-label">Motivo de Abertura</label>
              <select class="ql-select" onchange="saveQlField('${key}','motivo',this.value)">
                ${motivoOpts.map(o =>
                  `<option value="${o}" ${s.motivo === o ? 'selected' : ''}>${o || '— Selecionar —'}</option>`
                ).join('')}
              </select>
            </div>
            <div>
              <label class="ql-label">Tecnologia</label>
              <select class="ql-select" onchange="saveQlField('${key}','tecnologia',this.value)">
                ${tecOpts.map(o =>
                  `<option value="${o}" ${s.tecnologia === o ? 'selected' : ''}>${o || '— Selecionar —'}</option>`
                ).join('')}
              </select>
            </div>
          </div>

          <div class="ql-field-row">
            <label class="ql-label">Status</label>
            <select class="ql-select ql-status-sel"
                    data-status="${escapeHtml(s.status || '')}"
                    onchange="saveQlField('${key}','status',this.value);this.dataset.status=this.value;">
              ${stOpts.map(([v, l]) =>
                `<option value="${v}" ${s.status === v ? 'selected' : ''}>${l}</option>`
              ).join('')}
            </select>
          </div>

          <div class="ql-field-row">
            <label class="ql-label">Observação</label>
            <input class="ql-input" type="text"
                   value="${escapeHtml(s.observacao || '')}"
                   placeholder="Situação atual, impacto, informações relevantes..."
                   onchange="saveQlField('${key}','observacao',this.value)">
          </div>

          <div class="ql-field-row">
            <label class="ql-label">Plano de Ação</label>
            <textarea class="ql-textarea" rows="2"
                      placeholder="Próximos passos, responsável, previsão de resolução..."
                      onchange="saveQlField('${key}','planoAcao',this.value)">${escapeHtml(s.planoAcao || '')}</textarea>
          </div>

        </div>
      </div>

    </div>`;
}

/* ── Resumo para coordenador ── */
function openQlSummary(cf) {
  const items = qualidadeItems.filter(i => i.cfOrigem === cf);
  if (!items.length) return;

  const saved   = _loadQlData();
  const cfName  = CF_NAMES[cf] || cf;
  const date    = new Date().toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });
  const time    = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

  const stLabel = {
    'sem-plano':   'Sem plano de ação',
    'aguardando':  'Aguardando responsável',
    'em-execucao': 'Plano em execução',
    'concluida':   'Concluída / aguardando fechamento',
  };

  let text = `RELATÓRIO DE QUALIDADE — ${cf} | ${cfName}\n`;
  text += `Data: ${date} às ${time}  |  ${items.length} RAL${items.length !== 1 ? 's' : ''} em tela\n`;
  text += `${'─'.repeat(52)}\n\n`;

  items.forEach((item, idx) => {
    const key  = _qlKey(item);
    const s    = saved[key] || {};
    const dias = calcDiasEmTela(item.abertura);
    const st   = stLabel[s.status] || 'Não classificada';

    text += `${idx + 1}. ${item.ticket}\n`;
    text += `   Designação : ${item.designacao}\n`;
    text += `   Dias em tela: ${dias} dia${dias !== 1 ? 's' : ''} (abertura: ${item.abertura || '—'})\n`;
    if (s.tecnologia) text += `   Tecnologia : ${s.tecnologia}\n`;
    if (s.motivo)     text += `   Motivo      : ${s.motivo}\n`;
    text += `   Status      : ${st}\n`;
    if (s.observacao) text += `   Observação  : ${s.observacao}\n`;
    if (s.planoAcao)  text += `   Plano       : ${s.planoAcao}\n`;
    text += '\n';
  });

  text += `${'─'.repeat(52)}\n`;
  text += `Gerado por SIR Dashboard — COP REDE FIBRA RJ/ES`;

  /* Overlay de cópia */
  let overlay = document.getElementById('ql-summary-overlay');
  if (overlay) overlay.remove();

  overlay = document.createElement('div');
  overlay.id = 'ql-summary-overlay';
  overlay.className = 'ql-summary-overlay';
  overlay.addEventListener('click', () => overlay.remove());

  overlay.innerHTML = `
    <div class="ql-summary-box" onclick="event.stopPropagation()">
      <div class="ql-summary-hd">
        <div>
          <div class="ql-summary-title">Resumo — ${cf} | ${escapeHtml(cfName)}</div>
          <div class="ql-summary-sub">Texto pronto para envio ao coordenador da CF</div>
        </div>
        <button class="ql-summary-close" onclick="document.getElementById('ql-summary-overlay').remove()">&times;</button>
      </div>
      <textarea class="ql-summary-ta" id="ql-summary-text" readonly spellcheck="false">${escapeHtml(text)}</textarea>
      <div class="ql-summary-ft">
        <span class="ql-summary-hint">Copie e cole no canal do coordenador de ${cf}.</span>
        <button class="ql-copy-btn" onclick="copyQlSummary()">
          <i data-lucide="copy"></i>
          Copiar texto
        </button>
      </div>
    </div>`;

  document.body.appendChild(overlay);
  if (typeof lucide !== 'undefined')
    lucide.createIcons({ nodes: Array.from(overlay.querySelectorAll('[data-lucide]')) });
}

function copyQlSummary() {
  const ta = document.getElementById('ql-summary-text');
  if (!ta) return;
  navigator.clipboard.writeText(ta.value)
    .then(() => {
      if (typeof showActionToast === 'function')
        showActionToast('Resumo copiado para a área de transferência!', 'success');
    })
    .catch(() => {
      ta.select();
      document.execCommand('copy');
      if (typeof showActionToast === 'function')
        showActionToast('Resumo copiado!', 'success');
    });
}
;/* ── js/events.js ── */
/* ══════════════════════════════════════════════════════════════
   ASSOCIAR tickets (tela de CF)
   - CRIAR EVENTO: dá um nome e escolhe as RAL/REC envolvidas
   - VIDE RAL/REC: escolhe 1 ticket principal e os demais vinculados
   Os tickets associados ficam juntos num subgrupo no topo da lista;
   os outros continuam fora dele. O evento aparece em "Filtrar status"
   e, filtrado, "Copiar selecionados" copia só os tickets dele.
   O vínculo é compartilhado com a equipe (mesmo servidor das notas).
   ══════════════════════════════════════════════════════════════ */

const EV_COLORS = ['#38bdf8', '#a78bfa', '#f472b6', '#34d399', '#fb923c', '#facc15', '#60a5fa', '#f87171'];
function evColor(id) { let h = 0; for (const c of String(id)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return EV_COLORS[h % EV_COLORS.length]; }
function evOf(identity) { const e = (appState.ticketStates[identity] || {}).ev; return e && e.id ? e : null; }
function _evTk() { return appState.currentModalType || 'ral'; }
function _evTkLabel() { return _evTk().toUpperCase(); }
function _evNewId() { return 'e' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
function _evRows() { return [...document.querySelectorAll('#modal-tbody tr.ticket-row')]; }
function _evToast(t, ok = true) { if (typeof showActionToast === 'function') showActionToast(t, ok ? 'success' : 'error'); }

/* Eventos presentes na lista aberta (na ordem em que aparecem) */
function evInList() {
  const map = new Map();
  for (const r of _evRows()) {
    const e = evOf(r.dataset.identity); if (!e) continue;
    if (!map.has(e.id)) map.set(e.id, { ev: e, ids: [] });
    map.get(e.id).ids.push(r.dataset.identity);
  }
  return map;
}

/* ── Gravar (servidor da equipe; sem servidor, só neste aparelho) ── */
function _evSetLocal(ids, clear, ev) {
  for (const id of clear) { const st = appState.ticketStates[id]; if (st) { delete st.ev; if (typeof _snSetLocal === 'function') _snSetLocal(id, {}); } }
  for (const id of ids) {
    const cur = appState.ticketStates[id] || {};
    appState.ticketStates[id] = { ...cur, ev: { ...ev }, ts: Date.now() };
  }
  if (typeof _snSaveLocal === 'function') _snSaveLocal();
  else try { localStorage.setItem(STORAGE_TICKET, JSON.stringify(appState.ticketStates)); } catch (e) { window._sirIgnora?.(e, 'events:39'); }
}
async function evSave(ids, clear, ev) {
  _evSetLocal(ids, clear, ev);        /* mostra na hora */
  layoutEventGroups(); if (typeof applyTagFilter === 'function') applyTagFilter();
  const key = typeof _snKey === 'function' ? _snKey() : '';
  if (!(typeof sharedNotesReady === 'function' && sharedNotesReady()) || !key) return true;
  try {
    const r = await _snPost('/note', { key, op: 'evset', ev, ids, clear, by: typeof _snUser === 'function' ? _snUser() : '' });
    if (r.status !== 200 || !r.body.ok) throw new Error(r.status);
    for (const [id, n] of Object.entries(r.body.notes || {})) {
      if (n) _snApplyServer(id, n);
      else { const st = appState.ticketStates[id]; if (st) delete st.ev; _snServerIds.delete(id); }
    }
    _snSaveLocal();
    layoutEventGroups(); if (typeof applyTagFilter === 'function') applyTagFilter();
    return true;
  } catch (e) {
    _evToast('Não consegui salvar no servidor — ficou só neste aparelho', false);
    return false;
  }
}

/* ══════════ Subgrupos na lista ══════════ */
let _evLayoutBusy = false;
function layoutEventGroups() {
  const tb = document.getElementById('modal-tbody');
  if (!tb || _evLayoutBusy) return;
  _evLayoutBusy = true;
  try {
    const doReact = typeof _tbDoReact === 'function' && _tbDoReact(tb);   /* v286 (7c): linhas do React */
    if (!doReact) tb.querySelectorAll('tr.ev-row').forEach(r => r.remove());
    const rows = _evRows();
    rows.forEach(r => {
      r.classList.remove('ev-member', 'ev-principal', 'ev-last');
      r.style.removeProperty('--evc');
      r.querySelector('.ev-badge')?.remove();
      delete r.dataset.ev;
    });
    /* v285 (parte 7b-3): na BACKUP a divisão em grupos vem do modelo (js/lista-modelo.js) */
    if (doReact) { _evLayoutReact(tb, rows); return; }
    if (typeof SIR_IS_BACKUP !== 'undefined' && SIR_IS_BACKUP && typeof SirLista !== 'undefined' && SirLista.agrupar) {
      _evLayoutModelo(tb, rows);
      return;
    }
    const groups = evInList();
    if (!groups.size) return;
    const frag = document.createDocumentFragment();
    const fim = document.createDocumentFragment();   /* v161: grupo todo normalizado vai para o fim */
    for (const [id, g] of groups) {
      const e = g.ev, col = evColor(id);
      const members = rows.filter(r => g.ids.includes(r.dataset.identity));
      const eN = r => r.dataset.eventColor === 'pend-encerramento' ? 1 : 0;
      members.sort((a, b) => eN(a) - eN(b) || (b.dataset.identity === e.pi) - (a.dataset.identity === e.pi));   /* normalizados por último; principal primeiro */
      const head = document.createElement('tr');
      head.className = 'ev-row ev-head'; head.dataset.ev = id; head.style.setProperty('--evc', col);
      head.innerHTML = `<td colspan="10"><div class="ev-head-in">
          <span class="ev-kind">${e.k === 'vide' ? 'VIDE' : 'EVENTO'}</span>
          <b class="ev-name" title="${escapeHtml(e.n)}">${escapeHtml(e.n)}</b>
          <span class="ev-count">${members.length} ticket${members.length === 1 ? '' : 's'}</span>
          <span class="ev-sp"></span>
          <button type="button" class="ev-btn" data-evact="copy" title="Copiar só os tickets deste ${e.k === 'vide' ? 'vínculo' : 'evento'}">Copiar</button>
          ${evLoteBotoesHTML(members.length)}
          ${e.auto ? `<span class="ev-auto" title="Vínculo automático: RECs associadas a esta RAL no SIR">automático</span>` : `<button type="button" class="ev-btn" data-evact="edit" title="Incluir ou tirar tickets">Editar</button>
          <button type="button" class="ev-btn ev-btn-del" data-evact="del" title="Desfazer a associação (os tickets voltam para a lista)">Desfazer</button>`}
        </div></td>`;
      const dest = members.length && members.every(eN) ? fim : frag;
      dest.appendChild(head);
      members.forEach((r, i) => {
        r.classList.add('ev-member'); r.dataset.ev = id; r.style.setProperty('--evc', col);
        if (i === members.length - 1) r.classList.add('ev-last');
        const isP = e.k === 'vide' && r.dataset.identity === e.pi;
        if (isP) r.classList.add('ev-principal');
        /* Selo só no principal (o cabeçalho do subgrupo já diz o evento) — fora da célula do número para não cortá-lo */
        const host = r.querySelector('td:nth-child(4)');
        if (isP && host) host.insertAdjacentHTML('afterbegin', `<span class="ev-badge p">★ PRINCIPAL</span>`);
        dest.appendChild(r);
      });
      const foot = document.createElement('tr');
      foot.className = 'ev-row ev-foot'; foot.dataset.ev = id; foot.style.setProperty('--evc', col);
      foot.innerHTML = '<td colspan="10"></td>';
      dest.appendChild(foot);
    }
    const rest = rows.filter(r => !r.classList.contains('ev-member'));
    if (rest.length) {
      const div = document.createElement('tr');
      div.className = 'ev-row ev-rest';
      div.innerHTML = `<td colspan="10">Demais tickets — fora dos eventos</td>`;
      frag.appendChild(div);
    }
    tb.insertBefore(frag, tb.firstChild);
    tb.appendChild(fim);
    /* separador "Normalizados" sem ticket solto abaixo dele não aparece */
    const sn = tb.querySelector('tr.norm-separator-row');
    if (sn && !(sn.nextElementSibling && sn.nextElementSibling.matches('tr.ticket-row'))) sn.remove();
    _evSyncVisibility();
  } finally { _evLayoutBusy = false; }
}
/* v285: mesma montagem de cima, mas a partir do plano do modelo (SirLista.agrupar) */
function _evHeadHTML(e, n) {
  return `<td colspan="10"><div class="ev-head-in">
          <span class="ev-kind">${e.k === 'vide' ? 'VIDE' : 'EVENTO'}</span>
          <b class="ev-name" title="${escapeHtml(e.n)}">${escapeHtml(e.n)}</b>
          <span class="ev-count">${n} ticket${n === 1 ? '' : 's'}</span>
          <span class="ev-sp"></span>
          <button type="button" class="ev-btn" data-evact="copy" title="Copiar só os tickets deste ${e.k === 'vide' ? 'vínculo' : 'evento'}">Copiar</button>
          ${evLoteBotoesHTML(n)}
          ${e.auto ? `<span class="ev-auto" title="Vínculo automático: RECs associadas a esta RAL no SIR">automático</span>` : `<button type="button" class="ev-btn" data-evact="edit" title="Incluir ou tirar tickets">Editar</button>
          <button type="button" class="ev-btn ev-btn-del" data-evact="del" title="Desfazer a associação (os tickets voltam para a lista)">Desfazer</button>`}
        </div></td>`;
}
function _evLayoutModelo(tb, rows) {
  const plano = SirLista.agrupar(rows.map(r => ({ id: r.dataset.identity, cor: r.dataset.eventColor })), evOf);
  if (!plano.grupos.length) return;
  const porId = new Map(rows.map(r => [r.dataset.identity, r]));
  const frag = document.createDocumentFragment();
  const fim = document.createDocumentFragment();
  for (const g of plano.grupos) {
    const col = evColor(g.evId);
    const dest = g.noFim ? fim : frag;
    const head = document.createElement('tr');
    head.className = 'ev-row ev-head'; head.dataset.ev = g.evId; head.style.setProperty('--evc', col);
    head.innerHTML = _evHeadHTML(g.ev, g.membros.length);
    dest.appendChild(head);
    g.membros.forEach((id, i) => {
      const r = porId.get(id); if (!r) return;
      r.classList.add('ev-member'); r.dataset.ev = g.evId; r.style.setProperty('--evc', col);
      if (i === g.membros.length - 1) r.classList.add('ev-last');
      if (g.principal === id) {
        r.classList.add('ev-principal');
        const host = r.querySelector('td:nth-child(4)');
        if (host) host.insertAdjacentHTML('afterbegin', `<span class="ev-badge p">★ PRINCIPAL</span>`);
      }
      dest.appendChild(r);
    });
    const foot = document.createElement('tr');
    foot.className = 'ev-row ev-foot'; foot.dataset.ev = g.evId; foot.style.setProperty('--evc', col);
    foot.innerHTML = '<td colspan="10"></td>';
    dest.appendChild(foot);
  }
  if (plano.resto.length) {
    const div = document.createElement('tr');
    div.className = 'ev-row ev-rest';
    div.innerHTML = `<td colspan="10">Demais tickets — fora dos eventos</td>`;
    frag.appendChild(div);
  }
  tb.insertBefore(frag, tb.firstChild);
  tb.appendChild(fim);
  const sn = tb.querySelector('tr.norm-separator-row');
  if (sn && !(sn.nextElementSibling && sn.nextElementSibling.matches('tr.ticket-row'))) sn.remove();
  _evSyncVisibility();
}

/* v286 (parte 7c): grupos de evento com as linhas do React — o plano vem do modelo, o React desenha
   cabeçalhos/rodapés e a nova ordem; aqui só se decoram as linhas dos membros (como antes) */
function _evLayoutReact(tb, rows) {
  const idDe = new Map(rows.map(r => [r.dataset.uid, r.dataset.identity]));
  const porUid = new Map(rows.map(r => [r.dataset.uid, r]));
  const base = _tbR.entradas.filter(e => e.tipo !== 'evHead' && e.tipo !== 'evFoot' && e.tipo !== 'evRest');
  const plano = SirLista.agrupar(rows.map(r => ({ id: r.dataset.uid, cor: r.dataset.eventColor })), uid => evOf(idDe.get(uid)));
  if (!plano.grupos.length) {
    if (base.length !== _tbR.entradas.length) _tbDesenhar(base);
    return;
  }
  const frag = [], fim = [], membros = new Set();
  for (const g of plano.grupos) {
    const cor = evColor(g.evId), dest = g.noFim ? fim : frag;
    dest.push({ tipo: 'evHead', evId: g.evId, n: g.membros.length, cor, html: _evHeadHTML(g.ev, g.membros.length) });
    g.membros.forEach(uid => { membros.add(uid); dest.push({ tipo: 'linha', id: uid }); });
    dest.push({ tipo: 'evFoot', evId: g.evId, cor });
  }
  if (plano.resto.length) frag.push({ tipo: 'evRest' });
  const entradas = frag.concat(base.filter(e => !(e.tipo === 'linha' && membros.has(e.id))), fim);
  /* separador "Normalizados" sem ticket solto logo abaixo dele não aparece */
  const iN = entradas.findIndex(e => e.tipo === 'sep' && e.classe === 'norm-separator-row');
  if (iN >= 0 && !(entradas[iN + 1] && entradas[iN + 1].tipo === 'linha')) entradas.splice(iN, 1);
  _tbDesenhar(entradas);
  for (const g of plano.grupos) {
    const col = evColor(g.evId);
    g.membros.forEach((uid, i) => {
      const r = porUid.get(uid); if (!r) return;
      r.classList.add('ev-member'); r.dataset.ev = g.evId; r.style.setProperty('--evc', col);
      if (i === g.membros.length - 1) r.classList.add('ev-last');
      if (g.principal && idDe.get(uid) === g.principal) {
        r.classList.add('ev-principal');
        const host = r.querySelector('td:nth-child(4)');
        if (host) host.insertAdjacentHTML('afterbegin', `<span class="ev-badge p">★ PRINCIPAL</span>`);
      }
    });
  }
  _evSyncVisibility();
}

/* Esconde o cabeçalho do subgrupo quando o filtro esconde todos os tickets dele */
function _evSyncVisibility() {
  const hidden = r => r.classList.contains('tag-hidden') || r.style.display === 'none';
  document.querySelectorAll('#modal-tbody tr.ev-head, #modal-tbody tr.ev-foot').forEach(h => {
    const vis = _evRows().filter(r => r.dataset.ev === h.dataset.ev && !hidden(r));
    h.hidden = !vis.length;
    if (h.classList.contains('ev-head')) { const c = h.querySelector('.ev-count'); if (c) c.textContent = `${vis.length} ticket${vis.length === 1 ? '' : 's'}`; }
  });
  const rest = document.querySelector('#modal-tbody tr.ev-rest');
  if (rest) rest.hidden = !_evRows().some(r => !r.dataset.ev && !hidden(r));
}

/* ══════════ Copiar ══════════ */
function _evItemsOf(evId) {
  const tk = _evTk(), list = (modalData[tk] && modalData[tk][appState.currentModalKey]) || [];
  const items = list.filter(i => { const e = evOf(makeIdentity(tk, i)); return e && e.id === evId; });
  const e = items.length ? evOf(makeIdentity(tk, items[0])) : null;
  items.sort((a, b) => ((makeIdentity(tk, b) === e?.pi) - (makeIdentity(tk, a) === e?.pi)) || (parseAbertura(b.abertura) - parseAbertura(a.abertura)));
  return { items, ev: e };
}
function evHeadText(e, n) {
  const now = new Date().toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }).replace(',', '');
  return e.k === 'vide'
    ? `🔗 *VIDE ${e.pt}*\n📊 ${n} ticket${n === 1 ? '' : 's'} vinculado${n === 1 ? '' : 's'} · 📅 ${now}`
    : `🚨 *EVENTO: ${e.n}*\n📊 ${n} ticket${n === 1 ? '' : 's'} · 📅 ${now}`;
}
async function copyEvent(evId, btn) {
  const { items, ev } = _evItemsOf(evId);
  if (!items.length) return _evToast('Nenhum ticket neste evento', false);
  const isRal = _evTk() === 'ral';
  const text = evHeadText(ev, items.length) + '\n\n' + items.map(i => formatTicketWA(i, isRal)).join('\n\n');
  const ok = await _waWrite(text);
  if (btn && typeof _waFlash === 'function') _waFlash(btn, ok);
  _evToast(ok ? `${items.length} copiado${items.length > 1 ? 's' : ''} — cole no WhatsApp` : 'Não foi possível copiar', ok);
}

/* ══════════ Botão ASSOCIAR + menu ══════════ */
function _evButton() {
  if (document.getElementById('btn-modal-assoc')) return;
  const ref = document.getElementById('btn-modal-copy-sel');
  if (!ref) return;
  const b = document.createElement('button');
  b.type = 'button'; b.id = 'btn-modal-assoc'; b.className = 'modal-csv-btn btn-assoc';
  b.textContent = 'Associar'; b.title = 'Agrupar tickets: criar evento ou VIDE';
  b.addEventListener('click', e => { e.stopPropagation(); toggleAssocMenu(b); });
  ref.insertAdjacentElement('afterend', b);
}
function removeAssocMenu() { const m = document.getElementById('assoc-menu'); if (m) { m._cleanup?.(); m.remove(); } }
function toggleAssocMenu(btn) {
  if (document.getElementById('assoc-menu')) return removeAssocMenu();
  if (typeof removeTagFilterMenu === 'function') removeTagFilterMenu();
  const m = document.createElement('div');
  m.id = 'assoc-menu'; m.className = 'tag-picker assoc-menu';
  m.innerHTML = `<div class="tag-picker-head">Associar tickets</div>
    <button type="button" class="assoc-opt" data-k="evento"><b>Criar evento</b><span>Dar um nome e escolher os tickets envolvidos</span></button>
    <button type="button" class="assoc-opt" data-k="vide"><b>VIDE ${_evTkLabel()}</b><span>Escolher 1 ticket principal e vincular os demais</span></button>`;
  document.body.appendChild(m);
  if (window.matchMedia && matchMedia('(max-width: 640px)').matches) m.classList.add('tag-sheet');
  else {
    const r = btn.getBoundingClientRect(), mw = 270;
    m.style.left = Math.max(8, Math.min(r.right - mw, innerWidth - mw - 8)) + 'px';
    m.style.top = (r.bottom + 6) + 'px';
  }
  m.addEventListener('click', e => {
    e.stopPropagation();
    const o = e.target.closest('.assoc-opt'); if (!o) return;
    removeAssocMenu();
    o.dataset.k === 'evento' ? startEventFlow() : startVideFlow();
  });
  const onClose = ev => { if (!m.contains(ev.target) && ev.target !== btn) removeAssocMenu(); };
  const onKey = ev => { if (ev.key === 'Escape') { ev.stopImmediatePropagation(); ev.preventDefault(); removeAssocMenu(); } };
  setTimeout(() => document.addEventListener('click', onClose, true), 0);
  window.addEventListener('keydown', onKey, true);
  m._cleanup = () => { document.removeEventListener('click', onClose, true); window.removeEventListener('keydown', onKey, true); };
}

/* ══════════ Modo de seleção ══════════ */
let evSel = null;   /* { k, step:'name'|'principal'|'pick', id, n, pi, pt, chosen:Set, before:Set } */

function _evBar() {
  let bar = document.getElementById('ev-bar');
  if (!bar) {
    bar = document.createElement('div');
    bar.id = 'ev-bar'; bar.className = 'ev-bar';
    document.getElementById('modal-filter-bar')?.insertAdjacentElement('afterend', bar);
    bar.addEventListener('click', e => e.stopPropagation());
  }
  return bar;
}
function _evRenderBar() {
  const bar = _evBar();
  if (!evSel) { bar.remove(); return; }
  const n = evSel.chosen.size, L = _evTkLabel();
  if (evSel.step === 'name') {
    bar.innerHTML = `<div class="ev-bar-t"><b>Criar evento</b> · passo 1 de 2: nome do evento</div>
      <div class="ev-bar-row"><input type="text" id="ev-name-in" class="ev-name-in" maxlength="60" placeholder="Ex.: Rompimento BR-101 km 23" autocomplete="off" value="${escapeHtml(evSel.n || '')}">
      <button type="button" class="ev-bar-btn pri" data-b="next">Avançar</button><button type="button" class="ev-bar-btn" data-b="cancel">Cancelar</button></div>`;
    const inp = bar.querySelector('#ev-name-in');
    setTimeout(() => inp.focus(), 30);
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); _evNext(); } if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); cancelEvSel(); } });
  } else if (evSel.step === 'principal') {
    bar.innerHTML = `<div class="ev-bar-t"><b>VIDE ${L}</b> · passo 1 de 2: toque no ticket <b>principal</b></div>
      <div class="ev-bar-row"><span class="ev-bar-hint">O principal fica destacado; os outros serão vinculados a ele.</span><button type="button" class="ev-bar-btn" data-b="cancel">Cancelar</button></div>`;
  } else {
    const title = evSel.k === 'vide' ? `<b>VIDE ${escapeHtml(evSel.pt)}</b> · passo 2 de 2: selecione os ${L}s vinculados` : `<b>${escapeHtml(evSel.n)}</b> · ${evSel.edit ? 'toque para incluir ou tirar tickets' : 'passo 2 de 2: selecione os tickets envolvidos'}`;
    bar.innerHTML = `<div class="ev-bar-t">${title}</div>
      <div class="ev-bar-row"><span class="ev-bar-hint"><b>${n}</b> selecionado${n === 1 ? '' : 's'}${evSel.k === 'vide' ? ' + principal' : ''}</span>
      <button type="button" class="ev-bar-btn pri" data-b="done" ${evSel.k === 'evento' && !n ? 'disabled' : ''}>Concluir</button><button type="button" class="ev-bar-btn" data-b="cancel">Cancelar</button></div>`;
  }
  bar.querySelectorAll('[data-b]').forEach(x => x.onclick = () => ({ next: _evNext, cancel: cancelEvSel, done: finishEvSel })[x.dataset.b]());
}
function _evPaintSel() {
  const ov = document.getElementById('modal-overlay');
  ov?.classList.toggle('ev-selecting', !!evSel && evSel.step !== 'name');
  ov?.classList.toggle('ev-picking-principal', !!evSel && evSel.step === 'principal');
  _evRows().forEach(r => {
    const id = r.dataset.identity;
    r.classList.toggle('ev-chosen', !!evSel && evSel.chosen.has(id));
    r.classList.toggle('ev-sel-principal', !!evSel && evSel.pi === id);
    const other = evOf(id);
    r.classList.toggle('ev-in-other', !!evSel && evSel.step === 'pick' && !!other && other.id !== evSel.id);
  });
}
function startEventFlow() { evSel = { k: 'evento', step: 'name', id: _evNewId(), n: '', chosen: new Set(), before: new Set() }; _evRenderBar(); _evPaintSel(); }
function startVideFlow()  { evSel = { k: 'vide', step: 'principal', id: _evNewId(), n: '', chosen: new Set(), before: new Set() }; _evRenderBar(); _evPaintSel(); }
function _evNext() {
  const v = (document.getElementById('ev-name-in')?.value || '').trim();
  if (!v) { document.getElementById('ev-name-in')?.focus(); return _evToast('Digite o nome do evento', false); }
  evSel.n = v; evSel.step = 'pick'; _evRenderBar(); _evPaintSel();
}
function cancelEvSel() { evSel = null; _evRenderBar(); _evPaintSel(); }
async function finishEvSel() {
  const s = evSel; if (!s) return;
  const ids = [...s.chosen];
  if (s.k === 'vide' && s.pi) ids.unshift(s.pi);
  if (!ids.length || (s.k === 'vide' && ids.length < 2)) return _evToast(s.k === 'vide' ? 'Selecione pelo menos 1 ticket para vincular ao principal' : 'Selecione pelo menos 1 ticket', false);
  const clear = [...s.before].filter(id => !ids.includes(id));
  const ev = { id: s.id, n: s.k === 'vide' ? `VIDE ${s.pt}` : s.n, k: s.k, pt: s.pt || '', pi: s.pi || '' };
  evSel = null; _evRenderBar(); _evPaintSel();
  await evSave(ids, clear, ev);
  _evToast(`${s.k === 'vide' ? 'VIDE' : 'Evento'} "${ev.n}" com ${ids.length} ticket${ids.length > 1 ? 's' : ''}`);
}
function editEvent(evId) {
  const g = evInList().get(evId); if (!g) return;
  const e = g.ev, ids = g.ids.filter(id => id !== e.pi);
  evSel = { k: e.k, step: 'pick', edit: true, id: e.id, n: e.n, pi: e.pi, pt: e.pt, chosen: new Set(e.k === 'vide' ? ids : g.ids), before: new Set(g.ids) };
  _evRenderBar(); _evPaintSel();
  document.getElementById('modal-body-scroll')?.scrollTo({ top: 0, behavior: 'smooth' });
}
async function dissolveEvent(evId) {
  const g = evInList().get(evId); if (!g) return;
  if (!confirm(`Desfazer "${g.ev.n}"? Os ${g.ids.length} tickets voltam para a lista normal (notas e classificações não mudam).`)) return;
  [...tagFilter].forEach(k => { if (k === 'ev:' + evId) tagFilter.delete(k); });
  await evSave([], g.ids, {});
  _evToast(`"${g.ev.n}" desfeito`);
}

/* Toques nos cartões durante a seleção (não abre links nem botões do cartão).
   Fica na janela (window) para rodar antes dos outros cliques do cartão. */
window.addEventListener('click', e => {
  if (!evSel || evSel.step === 'name') return;
  const row = e.target.closest && e.target.closest('#modal-tbody tr.ticket-row');
  if (!row) return;
  e.preventDefault(); e.stopPropagation();
  const id = row.dataset.identity;
  if (evSel.step === 'principal') {
    evSel.pi = id; evSel.pt = row.dataset.ticket || '';
    evSel.chosen.delete(id); evSel.step = 'pick';
    const cur = evOf(id);   /* o principal já era de um VIDE: continua o mesmo grupo */
    if (cur && cur.k === 'vide' && cur.pi === id) { const g = evInList().get(cur.id); evSel.id = cur.id; evSel.before = new Set(g ? g.ids : []); g?.ids.forEach(x => x !== id && evSel.chosen.add(x)); evSel.edit = true; }
  } else {
    if (id === evSel.pi) return;
    evSel.chosen.has(id) ? evSel.chosen.delete(id) : evSel.chosen.add(id);
  }
  _evRenderBar(); _evPaintSel();
}, true);

/* Botões do cabeçalho do subgrupo (captura: a janela da lista bloqueia cliques que "sobem") */
window.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('#modal-tbody [data-evact]');
  if (!b || evSel) return;
  e.stopPropagation();
  const id = b.closest('tr').dataset.ev;
  ({ copy: () => copyEvent(id, b), edit: () => editEvent(id), del: () => dissolveEvent(id), nota: () => evNotaLote(id), local: () => evLocalLote(id) })[b.dataset.evact]();
}, true);

/* ══════════ v253 — Nota e localização únicas para todos os tickets do evento ══════════
   Vale para evento criado à mão, VIDE e vínculo automático. A nota entra em cada ticket
   (mesmo autor e texto); o endereço vai para o mapa de calor em todos de uma vez. */
function evLoteBotoesHTML(n) {
  const q = n > 1 ? `os ${n} tickets` : 'o ticket';
  return `<button type="button" class="ev-btn ev-btn-lote" data-evact="nota" title="Inserir a mesma nota em ${q} deste evento"><span aria-hidden="true">📝</span> Nota p/ todos</button>
          <button type="button" class="ev-btn ev-btn-lote" data-evact="local" title="Inserir a mesma localização (mapa de calor) em ${q} deste evento"><span aria-hidden="true">📍</span> Local p/ todos</button>`;
}
function _evMembros(evId) {
  const g = evInList().get(evId);
  const ids = g ? g.ids : _evRows().filter(r => r.dataset.ev === evId).map(r => r.dataset.identity);
  return { ev: g ? g.ev : null, ids };
}
function _evFecharLote() { document.getElementById('ev-nota-lote')?.remove(); }
function evNotaLote(evId) {
  const { ev, ids } = _evMembros(evId);
  if (!ids.length) return _evToast('Nenhum ticket neste evento', false);
  _evFecharLote();
  const ov = document.createElement('div');
  ov.className = 'modal-overlay mpe-overlay active'; ov.id = 'ev-nota-lote';
  ov.innerHTML = `<div class="modal-content mpe-box evl-box" role="dialog" aria-modal="true" aria-labelledby="evl-tit" onclick="event.stopPropagation()">
    <div class="modal-header">
      <div><div class="modal-title" id="evl-tit"><span aria-hidden="true">📝</span> Nota para todos · ${escapeHtml(ev ? ev.n : 'Evento')}</div>
      <div class="mpe-sub">A mesma nota entra nos ${ids.length} ticket${ids.length === 1 ? '' : 's'} do evento</div></div>
      <button type="button" class="modal-close-btn" aria-label="Fechar">&times;</button>
    </div>
    <div class="mpe-body evl-corpo"></div>
  </div>`;
  const fechar = () => ov.remove();
  ov.addEventListener('click', fechar);
  ov.querySelector('.modal-close-btn').addEventListener('click', fechar);
  document.body.appendChild(ov);
  _snOpenInput(ov.querySelector('.evl-corpo'), '', async (text, by) => {
    const btn = ov.querySelector('.btn-obs-confirm'); if (btn) { btn.disabled = true; btn.textContent = 'Salvando…'; }
    for (const [i, id] of ids.entries())   /* um por vez: não sobrecarrega o servidor; o gestor recebe 1 aviso só */
      await notesOp(id, 'add', { text, by, ...(i === 0 ? { lote: ids.length } : { semAviso: true }) });
    fechar();
    _evToast(`Nota inserida em ${ids.length} ticket${ids.length === 1 ? '' : 's'}`);
  }, fechar, true);
}
function evLocalLote(evId) {
  const { ev, ids } = _evMembros(evId);
  if (typeof mapaEventoLote !== 'function') return _evToast('Mapa de calor indisponível', false);
  const lista = (typeof _waCurrentList === 'function' ? _waCurrentList().list : []) || [];
  const alvos = [];
  for (const identity of ids) {
    const row = document.querySelector(`#modal-tbody tr.ticket-row[data-identity="${CSS.escape(identity)}"]`);
    const b = row && row.querySelector('[data-mapa-id]');
    if (!b) continue;
    const mid = b.dataset.mapaId, tk = mid.split(':')[0];
    const item = lista.find(i => makeIdentity(_evTk(), i) === identity) || { ticket: row.dataset.ticket || mid.slice(mid.indexOf(':') + 1), designacao: '', cfOrigem: '', abertura: '' };
    alvos.push({ id: mid, tk, item });
  }
  if (!alvos.length) return _evToast('Nenhum ticket deste evento aceita localização', false);
  mapaEventoLote(alvos, ev ? ev.n : 'Evento');
}

/* ══════════ Integração com "Filtrar status" e cópias ══════════ */
document.addEventListener('DOMContentLoaded', () => {
  _evButton();

  /* Linha de vínculo no texto copiado de cada ticket */
  if (typeof formatTicketWA === 'function') {
    const _f = formatTicketWA;
    formatTicketWA = function (item, isRal) {
      const t = _f.apply(this, arguments);
      const id = makeIdentity(isRal ? 'ral' : 'rec', item), e = evOf(id);
      if (!e) return t;
      const line = e.k === 'vide' ? (e.pi === id ? `⭐ *PRINCIPAL* (VIDE)` : `🔗 VIDE ${e.pt}`) : `🧩 Evento: ${e.n}`;
      const L = t.split('\n'); L.splice(1, 0, line); return L.join('\n');
    };
  }

  /* Reorganiza os subgrupos sempre que a lista é redesenhada/reordenada */
  for (const name of ['applyTicketStatesToTbody', 'applyPinnedSort', 'sortModalTable']) {
    if (typeof window[name] !== 'function') continue;
    const orig = window[name];
    window[name] = function () { const r = orig.apply(this, arguments); layoutEventGroups(); if (evSel) _evPaintSel(); return r; };
  }
  const _open = openModal;
  openModal = function () { cancelEvSel(); removeAssocMenu(); [...tagFilter].forEach(k => k.startsWith('ev:') && tagFilter.delete(k)); const r = _open.apply(this, arguments); setTimeout(() => { layoutEventGroups(); if (typeof applyTagFilter === 'function') applyTagFilter(); }, 0); return r; };
  const _close = closeModal;
  closeModal = function () { if (evSel) { cancelEvSel(); return; } removeAssocMenu(); return _close.apply(this, arguments); };   /* 1º fecha a seleção */
  const _flt = typeof filterModalTable === 'function' ? filterModalTable : null;
  if (_flt) filterModalTable = function () { const r = _flt.apply(this, arguments); _evSyncVisibility(); return r; };

  /* Filtro: eventos entram como 'ev:<id>' no mesmo conjunto das classificações */
  const _apply = applyTagFilter;
  applyTagFilter = function () {
    const evKeys = [...tagFilter].filter(k => k.startsWith('ev:'));
    if (!evKeys.length) { const r = _apply.apply(this, arguments); _evSyncVisibility(); _evRelabel(); return r; }
    _apply.apply(this, arguments);
    const modelo = typeof SIR_IS_BACKUP !== 'undefined' && SIR_IS_BACKUP && typeof SirLista !== 'undefined' && SirLista.passaEtiqueta;   /* v284 */
    document.querySelectorAll('#modal-tbody tr.ticket-row').forEach(r => {
      const e = evOf(r.dataset.identity);
      if (modelo) { r.classList.toggle('tag-hidden', !SirLista.passaEtiqueta(r.dataset.eventColor, tagFilter, e && e.id)); return; }
      const k = getTicketTag(r.dataset.eventColor) ? r.dataset.eventColor : 'none';
      r.classList.toggle('tag-hidden', !(tagFilter.has(k) || (e && tagFilter.has('ev:' + e.id))));
    });
    document.querySelector('#modal-tbody .tf-empty-row')?.remove();
    _evSyncVisibility(); _evRelabel();
  };

  /* Menu do filtro: acrescenta a seção "Eventos" */
  const _menu = toggleTagFilterMenu;
  toggleTagFilterMenu = function (btn) {
    const r = _menu.apply(this, arguments);
    const m = document.getElementById('tag-filter-menu');
    const groups = evInList();
    const stale = [...tagFilter].filter(k => k.startsWith('ev:') && !groups.has(k.slice(3)));
    stale.forEach(k => tagFilter.delete(k));
    if (!m || !groups.size) return r;
    const html = `<div class="tf-sec">Eventos</div>` + [...groups.values()].map(({ ev, ids }) =>
      `<label class="tf-opt tf-ev" style="--c:${evColor(ev.id)};--fg:#06101d">
        <input type="checkbox" value="ev:${ev.id}" ${tagFilter.has('ev:' + ev.id) ? 'checked' : ''}>
        <span class="tf-name">${ev.k === 'vide' ? '🔗 ' : '🧩 '}${escapeHtml(ev.n)}</span><span class="tf-count">${ids.length}</span>
      </label>`).join('');
    const head = m.querySelector('.tag-picker-head');
    head.insertAdjacentHTML('afterend', html + '<div class="tf-sec">Classificação</div>');
    m.querySelector('.tf-hint')?.remove();
    return r;
  };

  /* Copiar selecionados: inclui os tickets dos eventos marcados */
  const _copySel = copySelectedWA;
  copySelectedWA = async function (btn) {
    const evKeys = [...tagFilter].filter(k => k.startsWith('ev:'));
    if (!evKeys.length) return _copySel.apply(this, arguments);
    const tagKeys = [...tagFilter].filter(k => !k.startsWith('ev:'));
    const tk = _evTk(), isRal = tk === 'ral';
    const list = (modalData[tk] && modalData[tk][appState.currentModalKey]) || [];
    const parts = [], used = new Set();
    for (const k of evKeys) {
      const { items, ev } = _evItemsOf(k.slice(3));
      if (!items.length) continue;
      items.forEach(i => used.add(makeIdentity(tk, i)));
      parts.push(evHeadText(ev, items.length) + '\n\n' + items.map(i => formatTicketWA(i, isRal)).join('\n\n'));
    }
    if (tagKeys.length) {
      const keyOf = i => { const kk = (appState.ticketStates[makeIdentity(tk, i)] || {}).eventColor; return getTicketTag(kk) ? kk : 'none'; };
      const more = list.filter(i => !used.has(makeIdentity(tk, i)) && tagKeys.includes(keyOf(i)));
      if (more.length) parts.push(`🏷️ *${tagKeys.map(k => k === 'none' ? 'Sem classificação' : getTicketTag(k).label).join(' · ')}*\n\n` + more.map(i => formatTicketWA(i, isRal)).join('\n\n'));
      more.forEach(i => used.add(makeIdentity(tk, i)));
    }
    if (!parts.length) return _evToast('Nenhum ticket nos itens selecionados', false);
    const title = (document.getElementById('modal-title')?.textContent || '').trim();
    const text = `🚨 *COP REDE — ${title}*\n\n` + parts.join('\n\n━━━━━━━━━━\n\n');
    const ok = await _waWrite(text);
    if (typeof _waFlash === 'function') _waFlash(btn, ok);
    _evToast(ok ? `${used.size} copiado${used.size > 1 ? 's' : ''} — cole no WhatsApp` : 'Não foi possível copiar', ok);
  };
});

/* Nome do evento no botão "Filtrar status" quando só ele está marcado */
function _evRelabel() {
  const b = document.getElementById('tag-filter-btn'); if (!b) return;
  if (tagFilter.size === 1) {
    const k = [...tagFilter][0];
    if (k.startsWith('ev:')) { const g = evInList().get(k.slice(3)); const t = b.querySelector('.tf-text'); if (t) t.textContent = g ? g.ev.n : 'Evento'; }
  }
}
;/* ── js/vide-stack.js ── */
/* ══════════════════════════════════════════════════════════════
   Pilha VIDE (v151) — empilha as associadas DENTRO do card do principal.
   - Vale para VIDE automático (RECs ligadas à RAL no SIR) e manual.
   - As associadas somem como card próprio e viram uma lista compacta no
     principal: número + designação + SLA pequeno (verde dentro / laranja
     perto / vermelho fora), mantendo o PRAZO ORIGINAL de cada uma (RAL 6h
     ou REC 4h — o mesmo cálculo do sistema).
   - A nota, o evento e a classificação ficam uma única vez, no principal,
     valendo para todas (o card é um só). O mapa de calor recebe um pino/
     símbolo único, porque só o "Inserir evento" do principal aparece.
   - Ao desfazer o VIDE ou tirar uma associada (manual), ela volta a ser um
     card normal, com nota/evento/classificação próprios (nada foi mexido
     nela enquanto esteve empilhada).
   - Brilho: a linha do número + designação brilha na cor do SLA
     (mesmas cores da regra que já existe), de forma discreta.
   ══════════════════════════════════════════════════════════════ */
(function () {
  const esc = s => (typeof escapeHtml === 'function' ? escapeHtml(s) : String(s == null ? '' : s));
  const _isRal = () => (typeof appState !== 'undefined' && appState.currentModalType === 'ral');

  /* Situação do SLA de um ticket, pelo prazo original (RAL 6h / REC 4h ou slaH do item) */
  function _sla(abertura, isRal, slaH) {
    if (typeof calcSla !== 'function') return null;
    const r = calcSla(abertura, isRal, +slaH || 0);
    if (!r) return null;
    const rem = r.remaining;
    if (rem <= 0) {
      const o = Math.abs(rem), h = Math.floor(o / 3600000), m = Math.floor((o % 3600000) / 60000);
      return { cls: 'lost', txt: h > 0 ? `+${h}h${String(m).padStart(2, '0')}m` : `+${m}m` };
    }
    const h = Math.floor(rem / 3600000), m = Math.floor((rem % 3600000) / 60000);
    const cls = rem < 3600000 ? 'urgent' : rem < 7200000 ? 'warn' : 'ok';   /* perto de estourar = urgent/warn */
    return { cls, txt: h > 0 ? `${h}h${String(m).padStart(2, '0')}m` : `${m}m` };
  }
  /* 3 cores da regra: dentro = verde · perto = laranja · fora = vermelho */
  const _glow = cls => cls === 'lost' ? 'sla-glow-lost' : cls === 'ok' ? 'sla-glow-ok' : 'sla-glow-warn';

  /* Brilho da linha (número + designação) conforme o SLA — em todas as linhas de ticket */
  function brilhoLinhas() {
    const isRal = _isRal();
    document.querySelectorAll('#modal-tbody tr.ticket-row').forEach(row => {
      row.classList.remove('sla-glow-ok', 'sla-glow-warn', 'sla-glow-lost');
      const info = _sla(row.dataset.abertura || '', isRal, row.dataset.slaH);
      if (info) row.classList.add(_glow(info.cls));
    });
  }

  function _linhaHTML(r, isRal) {
    const info = _sla(r.dataset.abertura || '', isRal, r.dataset.slaH);
    const desigEl = r.querySelector('td:nth-child(4)');
    const desig = desigEl ? desigEl.textContent.trim() : '';
    return `<div class="vide-linha ${info ? _glow(info.cls) : ''}" data-ab="${esc(r.dataset.abertura || '')}" data-slah="${esc(r.dataset.slaH || '')}">
        <span class="vide-num">${esc(r.dataset.ticket || '')}</span>
        <span class="vide-desig">${esc(desig) || '—'}</span>
        ${info ? `<span class="sla-badge vide-sla sla-${info.cls}">${esc(info.txt)}</span>` : ''}
      </div>`;
  }

  /* linha escondida pelo filtro de status/tags (mesma regra do events.js) */
  const _filtrada = r => r.classList.contains('tag-hidden') || r.style.display === 'none';

  /* Monta a pilha dentro do principal e esconde as associadas (e o cabeçalho do grupo) */
  function montarPilhas() {
    const tb = document.getElementById('modal-tbody');
    if (!tb) return;
    tb.querySelectorAll('.vide-pilha').forEach(el => el.remove());
    tb.querySelectorAll('tr.ticket-row.vide-oculto').forEach(r => r.classList.remove('vide-oculto'));
    tb.querySelectorAll('tr.vide-head-oculto').forEach(r => r.classList.remove('vide-head-oculto'));
    if (typeof evInList !== 'function') return;
    const isRal = _isRal();
    /* v285 (parte 7b-3): na BACKUP quem empilha onde vem do modelo (SirLista.pilhasVide) */
    const todas = [...tb.querySelectorAll('tr.ticket-row')];
    const porId = new Map(todas.map(r => [r.dataset.identity, r]));
    let pilhas;
    if (typeof SIR_IS_BACKUP !== 'undefined' && SIR_IS_BACKUP && typeof SirLista !== 'undefined' && SirLista.pilhasVide) {
      const grupos = [...evInList()].map(([evId, g]) => ({ evId, ev: g.ev, membros: todas.filter(r => g.ids.includes(r.dataset.identity)).map(r => r.dataset.identity) }));
      pilhas = SirLista.pilhasVide(grupos, id => { const r = porId.get(id); return !!r && !_filtrada(r); })
        .map(p => ({ id: p.evId, ev: p.ev, principal: porId.get(p.principal), assoc: p.associadas.map(i => porId.get(i)) }));
    } else {
      pilhas = [];
      for (const [id, g] of evInList()) {
        if (!g.ev || g.ev.k !== 'vide' || !g.ev.pi) continue;   /* só VIDE com principal presente */
        const rows = todas.filter(r => g.ids.includes(r.dataset.identity));
        const principal = rows.find(r => r.dataset.identity === g.ev.pi);
        if (!principal || _filtrada(principal)) continue;   /* principal fora do filtro: não empilha */
        const assoc = rows.filter(r => r !== principal && !_filtrada(r));   /* só associadas visíveis no filtro */
        if (!assoc.length) continue;
        pilhas.push({ id, ev: g.ev, principal, assoc });
      }
    }
    for (const { id, ev: e, principal, assoc } of pilhas) {
      const toolbar = `<button type="button" class="ev-btn" data-evact="copy" title="Copiar os tickets deste VIDE">Copiar</button>` +
        (typeof evLoteBotoesHTML === 'function' ? evLoteBotoesHTML(assoc.length + 1) : '') +
        (e.auto
          ? `<span class="ev-auto" title="Vínculo automático: RECs associadas a esta RAL no SIR">automático</span>`
          : `<button type="button" class="ev-btn" data-evact="edit" title="Incluir ou tirar tickets">Editar</button>
             <button type="button" class="ev-btn ev-btn-del" data-evact="del" title="Desfazer a associação (os tickets voltam para a lista)">Desfazer</button>`);
      const bloco = document.createElement('div');
      bloco.className = 'vide-pilha';
      bloco.innerHTML =
        `<div class="vide-pilha-hd">
           <span class="vide-pilha-kind">VIDE</span>
           <b class="vide-pilha-tt" title="${esc(e.n)}">${esc(e.n)}</b>
           <span class="vide-pilha-ct">${assoc.length + 1} tickets</span>
           <span class="vide-pilha-sp"></span>${toolbar}
         </div>
         <div class="vide-pilha-lista">${assoc.map(r => _linhaHTML(r, isRal)).join('')}</div>
         <div class="vide-pilha-pe">Use “Nota p/ todos” e “Local p/ todos” para inserir nos ${assoc.length + 1} tickets de uma vez.</div>`;
      const host = principal.querySelector('td:nth-child(4)') || principal.querySelector('td.obs-cell');
      if (host) host.appendChild(bloco);

      assoc.forEach(r => r.classList.add('vide-oculto'));
      /* some com o cabeçalho/rodapé do subgrupo: agora é um card só */
      tb.querySelectorAll('tr.ev-head, tr.ev-foot').forEach(h => { if (h.dataset.ev === id) h.classList.add('vide-head-oculto'); });
    }
  }

  /* Atualização leve do SLA (a cada 30 s): só recalcula badges e brilho, sem remontar */
  function refreshSla() {
    const isRal = _isRal();
    document.querySelectorAll('#modal-tbody .vide-linha').forEach(l => {
      const info = _sla(l.dataset.ab || '', isRal, l.dataset.slah);
      l.classList.remove('sla-glow-ok', 'sla-glow-warn', 'sla-glow-lost');
      const b = l.querySelector('.vide-sla');
      if (info) {
        l.classList.add(_glow(info.cls));
        if (b) { b.className = `sla-badge vide-sla sla-${info.cls}`; b.textContent = info.txt; }
      }
    });
    brilhoLinhas();
  }

  function atualizar() { try { montarPilhas(); } catch (e) { window._sirIgnora?.(e, 'vide-stack:120'); } try { brilhoLinhas(); } catch (e) { window._sirIgnora?.(e, 'vide-stack:120'); } }

  /* Ganchos — sem substituir o que já existe */
  if (typeof layoutEventGroups === 'function') {
    const _orig = layoutEventGroups;
    layoutEventGroups = function () { const r = _orig.apply(this, arguments); atualizar(); return r; };
  }
  if (typeof updateSlaCells === 'function') {
    const _u = updateSlaCells;
    updateSlaCells = function () { const r = _u.apply(this, arguments); try { refreshSla(); } catch (e) { window._sirIgnora?.(e, 'vide-stack:129'); } return r; };
  }
  /* mudar o filtro de status remonta a pilha (o filtro sozinho não passa por layoutEventGroups) */
  if (typeof applyTagFilter === 'function') {
    const _f = applyTagFilter;
    applyTagFilter = function () { const r = _f.apply(this, arguments); try { atualizar(); } catch (e) { window._sirIgnora?.(e, 'vide-stack:134'); } return r; };
  }
  /* 1ª montagem depois que a lista abre */
  document.addEventListener('DOMContentLoaded', () => setTimeout(atualizar, 300));
  window.SirVide = { atualizar, montarPilhas, brilhoLinhas, refreshSla };
})();
;/* ── js/rec-assoc.js ── */
/* ══════════════════════════════════════════════════════════════
   RECs E RALs ASSOCIADAS ÀS RAL (link da coluna Ass.)
   - v100: unifica associadas vindas tanto de RALs dos CFs quanto de
     RALs em DP; cria cards reais com todas as informações e grava
     sempre o ticket mãe (`ralMae` e `vide`) em ambos os dashboards.
   - Sem duplicidade: ticket que já está na tela não é contado 2x
     (apenas recebe o selo do ticket mãe e o VIDE).
   - Se sair da tela/associação no 2º dashboard, sai imediatamente do
     1º dashboard na próxima atualização.
   ══════════════════════════════════════════════════════════════ */

appState.recVide       = new Map();   /* identidade → ticket mãe */
appState.assocInfo     = null;
appState.assocByParent = new Map();   /* normTicket(ralMae) → lista de associadas */
let _assocPrev = null;

function _normCFPattern(s) {
  return String(s || '').toUpperCase().replace(/\s*\/\s*/g, '/').replace(/\s+/g, ' ').trim();
}

function mergeAssociatedRecs(ralRes, recRes) {
  const info = { rals: 0, esperado: 0, lidas: 0, adicionadas: 0, jaNaLista: 0, ralAdicionadas: 0, ralJaNaLista: 0, placeholders: 0, temLista: false, divergentes: [] };
  const normToPattern = {};
  for (const p of Object.keys(patternToCF)) normToPattern[_normCFPattern(p)] = p;

  const existingRec = new Map();
  for (const p in (recRes.details || {}))
    for (const it of recRes.details[p]) {
      delete it.vide; delete it.ralMae;
      existingRec.set(normTicket(it.ticket), it);
    }

  /* RALs que já estão na tela (inclusive Qualidade): não entram repetidas, mas ganham ticket mãe */
  const existingRal = new Map();
  for (const p in (ralRes.details || {}))
    for (const it of ralRes.details[p]) {
      delete it.vide; delete it.ralMae;
      existingRal.set(normTicket(it.ticket), it);
    }
  const qualExist = new Set();
  for (const p in (ralRes.qualidadeDetails || {}))
    for (const it of ralRes.qualidadeDetails[p]) qualExist.add(normTicket(it.ticket));

  const dpRecExist = new Map();
  for (const it of (recRes.dpDetails || [])) { delete it.vide; delete it.ralMae; dpRecExist.set(normTicket(it.ticket), it); }
  const dpRalExist = new Map();
  for (const it of (ralRes.dpDetails || [])) { delete it.vide; delete it.ralMae; dpRalExist.set(normTicket(it.ticket), it); }

  /* Resolve CF de destino de uma associada (DP fica em DP; CF da própria linha → CF do pai se for do painel) */
  const alvoPattern = (r, parentPattern) => {
    if (r.cf) {
      const norm = _normCFPattern(r.cf);
      if (norm.startsWith('DP/')) return null;
      if (patternToCF[r.cf]) return r.cf;
      const byNorm = normToPattern[norm];
      if (byNorm) return byNorm;
    }
    return (parentPattern && patternToCF[parentPattern]) ? parentPattern : null;
  };

  /* Lista fixa de RALs-mãe (CFs do painel + RALs em DP) antes de inserir as associadas */
  const pais = [];
  for (const p in (ralRes.details || {}))
    for (const ral of ralRes.details[p])
      if (ral.ass || (ral.recs && ral.recs.length)) pais.push([p, ral]);
  for (const ral of (ralRes.dpDetails || []))
    if (ral.ass || (ral.recs && ral.recs.length)) pais.push([null, ral]);

  const via = new Map();            /* ticket associado → ticket mãe */
  const byParent = new Map();       /* normTicket(ralMae) → lista limpa de associadas */

  for (const [p, ral] of pais) {
    const ralKey = normTicket(ral.ticket);
    info.rals++; info.esperado += ral.ass || 0;
    const temListaNesta = Array.isArray(ral.recs) && ral.recs.length > 0;
    if (Array.isArray(ral.recs)) info.temLista = true;
    const validas = temListaNesta ? ral.recs.filter(r => normTicket(r.ticket) !== ralKey) : [];
    const listaPai = [...validas];
    const nLidas = validas.length;
    info.lidas += nLidas;
    if (temListaNesta && nLidas !== (ral.ass || 0))
      info.divergentes.push({ ral: ral.ticket, cf: ral.cfOrigem, ass: ral.ass || 0, lidas: nLidas });

    for (const r of validas) {
      const key = normTicket(r.ticket);
      if (via.has(key)) continue;   /* já vinculada a outra RAL-mãe */
      via.set(key, ral.ticket);
      const tp = alvoPattern(r, p);

      if (r.kind === 'ral') {
        if (qualExist.has(key) || /QUALIDADE/i.test(r.tipo || '')) continue;
        const curRal = existingRal.get(key);
        if (curRal) {
          curRal.vide = ral.ticket; curRal.ralMae = ral.ticket; curRal.assoc = true;
          info.ralJaNaLista++;
          continue;
        }
        const curDpRal = dpRalExist.get(key);
        if (curDpRal) {
          curDpRal.vide = ral.ticket; curDpRal.ralMae = ral.ticket; curDpRal.assoc = true;
          continue;
        }
        if (tp) {
          if (!ralRes.details[tp]) ralRes.details[tp] = [];
          const item = {
            ticket: r.ticket,
            designacao: r.designacao || 'N/D',
            extra: r.tipo || 'N/D',
            cfOrigem: patternToCF[tp],
            cfRaw: r.cf || tp,
            abertura: r.abertura || '',
            vide: ral.ticket,
            ralMae: ral.ticket,
            assoc: true,
          };
          ralRes.details[tp].push(item);
          /* RAL associada a RAL fica na tabela de RAL, sinalizada, mas NÃO contabiliza na contagem de RAL */
          existingRal.set(key, item);
          info.ralAdicionadas++;
        } else if (_normCFPattern(r.cf || ral.cfRaw).startsWith('DP/')) {
          const item = {
            ticket: r.ticket, designacao: r.designacao || 'N/D', extra: r.tipo || 'N/D',
            cfOrigem: 'DP', cfRaw: r.cf || ral.cfRaw || 'DP/RJO', abertura: r.abertura || '',
            vide: ral.ticket, ralMae: ral.ticket, assoc: true,
          };
          ralRes.dpDetails = ralRes.dpDetails || [];
          ralRes.dpDetails.push(item);
          dpRalExist.set(key, item);
        }
        continue;
      }

      /* REC associada (nunca cria card de RAL dentro da tabela de REC) */
      if (/^RAL\b/i.test(String(r.ticket || '').trim())) continue;
      const curRec = existingRec.get(key);
      if (curRec) {
        curRec.vide = ral.ticket; curRec.ralMae = ral.ticket; curRec.assoc = true;
        if (r.tipo && !curRec.tipoRec) curRec.tipoRec = r.tipo;
        info.jaNaLista++;
        continue;
      }
      const curDpRec = dpRecExist.get(key);
      if (curDpRec) {
        curDpRec.vide = ral.ticket; curDpRec.ralMae = ral.ticket; curDpRec.assoc = true;
        if (r.tipo && !curDpRec.tipoRec) curDpRec.tipoRec = r.tipo;
        continue;
      }
      if (tp) {
        if (!recRes.details[tp]) recRes.details[tp] = [];
        const item = {
          ticket: r.ticket,
          designacao: r.designacao || 'N/D',
          extra: r.cliente || 'N/D',
          cfOrigem: patternToCF[tp],
          cfRaw: r.cf || tp,
          abertura: r.abertura || '',
          vide: ral.ticket,
          ralMae: ral.ticket,
          tipoRec: r.tipo || '',
          assoc: true,
        };
        recRes.details[tp].push(item);
        recRes.counts[tp] = (recRes.counts[tp] || 0) + 1;
        recRes.total = (recRes.total || 0) + 1;
        existingRec.set(key, item);
        info.adicionadas++;
      } else if (_normCFPattern(r.cf || ral.cfRaw).startsWith('DP/')) {
        const item = {
          ticket: r.ticket, designacao: r.designacao || 'N/D', extra: r.cliente || 'N/D',
          cfOrigem: 'DP', cfRaw: r.cf || ral.cfRaw || 'DP/RJO', abertura: r.abertura || '',
          vide: ral.ticket, ralMae: ral.ticket, tipoRec: r.tipo || '', assoc: true,
        };
        recRes.dpDetails = recRes.dpDetails || [];
        recRes.dpDetails.push(item);
        dpRecExist.set(key, item);
      }
    }

    byParent.set(ralKey, listaPai);
  }

  /* Mudanças desde a última atualização (entradas, saídas e trocas de RAL mãe) */
  if (_assocPrev && info.temLista) {
    let mais = 0, menos = 0, mudou = 0;
    via.forEach((ral, rec) => { if (!_assocPrev.has(rec)) mais++; else if (_assocPrev.get(rec) !== ral) mudou++; });
    _assocPrev.forEach((ral, rec) => { if (!via.has(rec)) menos++; });
    info.mudancas = { mais, menos, mudou };
    if ((mais || menos || mudou) && typeof showActionToast === 'function') {
      const t = [mais ? `+${mais}` : '', menos ? `−${menos}` : '', mudou ? `${mudou} trocada${mudou > 1 ? 's' : ''} de RAL` : ''].filter(Boolean).join(' · ');
      showActionToast(`Associadas atualizadas nos 2 painéis: ${t}`, 'success');
    }
  }
  if (info.temLista) _assocPrev = via;
  appState.assocByParent = byParent;
  appState.assocInfo = info;
  return info;
}

/* Depois de montar as listas: marca o VIDE / ticket mãe pela identidade da linha.
   Em RAL:RAL, inclui também a RAL principal no mesmo grupo VIDE automático (como ★ PRINCIPAL). */
function buildRecVideMap() {
  const m = new Map();
  const paisComRalAssoc = new Set();
  const paisId = new Map();
  for (const tk of ['rec', 'ral'])
    for (const it of ((modalData[tk] && modalData[tk]['ALL']) || [])) {
      const mae = it.ralMae || it.vide;
      if (mae) {
        m.set(makeIdentity(tk, it), mae);
        if (tk === 'ral') paisComRalAssoc.add(normTicket(mae));
      }
    }
  for (const it of ((modalData.ral && modalData.ral['ALL']) || [])) {
    const k = normTicket(it.ticket);
    if (paisComRalAssoc.has(k) && !(it.ralMae || it.vide)) {
      const id = makeIdentity('ral', it);
      m.set(id, it.ticket);
      paisId.set(k, id);
    }
  }
  appState.recVide = m;
  appState.recVideParentId = paisId;
  renderAssocStatus();
}

/* Rodapé: conferência da quantidade (coluna Ass.) com as associadas lidas */
function renderAssocStatus() {
  const info = appState.assocInfo;
  let el = document.getElementById('assoc-status');
  if (!info || !info.rals) { if (el) el.remove(); return; }
  if (!el) {
    const footer = document.querySelector('.page-footer');
    if (!footer) return;
    el = document.createElement('span');
    el.id = 'assoc-status';
    footer.insertBefore(el, footer.lastElementChild);
  }
  let txt, cls, tip;
  if (!info.temLista) {
    txt = `Associadas em RAL: ${info.esperado} (sem lista)`;
    cls = 'warn';
    tip = 'A fonte em uso só informa a quantidade (coluna Ass.), sem listar os números reais.';
  } else {
    const ok = !info.divergentes.length;
    txt = `Associadas em RAL: ${info.lidas}/${info.esperado}${ok ? ' ✓' : ' ⚠'}`;
    cls = ok ? 'ok' : 'warn';
    tip = `${info.rals} RAL com associadas · ${info.lidas} lidas de ${info.esperado} informadas na coluna Ass.\n` +
      `REC associadas: ${info.adicionadas} somadas · ${info.jaNaLista} já na lista (sinalizadas)\n` +
      `RAL associadas: ${info.ralAdicionadas + info.ralJaNaLista} na tabela RAL (sinalizadas, sem somar na contagem)` +
      (info.divergentes.length ? '\nQuantidade diferente em: ' + info.divergentes.slice(0, 8).map(d => `${d.ral} (${d.cf}) Ass. ${d.ass}, lidas ${d.lidas}`).join('; ') + (info.divergentes.length > 8 ? '…' : '') : '');
  }
  el.textContent = txt;
  el.className = 'assoc-status as-' + cls;
  el.title = tip;
}

function _assocToast() {
  if (appState.assocInfo && appState.assocInfo.temLista && typeof dismissToast === 'function') { try { dismissToast(); } catch (e) { window._sirIgnora?.(e, 'rec-assoc:258'); } }
}

/* VIDE automático: vale quando o ticket não tem um vínculo/evento feito à mão */
(function () {
  if (typeof evOf !== 'function') return;
  const manual = evOf;
  evOf = function (identity) {
    const e = manual(identity);
    if (e) return e;
    const ral = appState.recVide && appState.recVide.get(identity);
    if (!ral) return null;
    const rk = normTicket(ral);
    const pi = (appState.recVideParentId && appState.recVideParentId.get(rk)) || '';
    return { id: 'auto-' + rk, n: `VIDE ${ral}`, k: 'vide', pt: ral, pi, auto: true };
  };
})();
;/* ── js/offline-feed.js ── */
/* ══════════════════════════════════════════════════════════════
   ALIMENTAR OFF-LINE — atualização manual pelo topo do painel
   - Aceita a base de RAL (separa RAL e RAL de Qualidade) e/ou a de REC:
     planilha (.csv, .xlsx, .xlsm, .xls) ou imagem (print/foto da tela).
   - Imagem: o texto é lido no próprio navegador (OCR, sem enviar a lugar
     nenhum); planilha: lê as colunas pelo cabeçalho (Num.Recup., CF Exec.,
     Designação, Tipo Ral, Cliente, Abertura) ou procura os números
     RAL-/REC- em cada linha.
   - Antes de aplicar mostra o que foi encontrado. Entram SÓ os tickets que
     ainda não estão no painel: nada é repetido e nada que já está em tela
     é trocado.
   - Os tickets alimentados ficam guardados neste aparelho enquanto a fonte
     de dados (coletor / servidor / pública) não mudar. Quando ela receber
     uma atualização nova, a sincronização automática volta sozinha e os
     tickets manuais saem.
   ══════════════════════════════════════════════════════════════ */

const LS_OFFLINE = 'sir_offline_feed_v1';   /* { fp, at, items: [{ tk: 'ral'|'rec'|'qual', item }] } */
const OFF_XLSX_URL = 'https://cdn.sheetjs.com/xlsx-0.20.3/package/dist/xlsx.full.min.js';
const OFF_OCR_URL  = 'https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js';
/* v167: versão exata + verificação de integridade (o navegador recusa o arquivo se ele for alterado no CDN) */
const OFF_SRI = { [OFF_OCR_URL]: 'sha384-GJqSu7vueQ9qN0E9yLPb3Wtpd7OrgK8KmYzC8T1IysG1bcvxvIO4qtYR/D3A991F' };
const OFF_RX_TICKET = /\b(RAL|REC|QUA)?\s*[-–]?\s*(\d{5,8})\s*\/\s*(20\d\d)\b/i;
const OFF_RAL_TIPOS = ['FOTONICA', 'FOTÔNICA', 'BACKBONE', 'COLETOR', 'PPC', 'ACESSO CLIENTE', 'QUALIDADE'];

/* ───────── Guardado no aparelho ───────── */
function _offRead() {
  try { const v = JSON.parse(localStorage.getItem(LS_OFFLINE) || 'null'); if (v && Array.isArray(v.items)) return v; } catch (e) { window._sirIgnora?.(e, 'offline-feed:28'); }
  return { fp: '', at: 0, items: [] };
}
function _offWrite(v) { try { localStorage.setItem(LS_OFFLINE, JSON.stringify(v)); } catch (e) { window._sirIgnora?.(e, 'offline-feed:31'); } }
function offlineFeedCount() { return _offRead().items.length; }

/* Impressão digital simples do conteúdo da fonte (para saber quando ela mudou) */
function _offHash(a, b) {
  let h1 = 0x811c9dc5, h2 = 0x01000193;
  const s = String(a || '') + '\u0001' + String(b || '');
  for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); h1 = Math.imul(h1 ^ c, 16777619) >>> 0; h2 = Math.imul(h2 + c, 2246822519) >>> 0; }
  return h1.toString(36) + h2.toString(36) + s.length.toString(36);
}

function _offFirstPattern(cf) {
  for (const cfs of Object.values(REGIONS)) if (cfs[cf]) return cfs[cf][0];
  return null;
}

/* Chamada no começo de onDataReady: junta os tickets manuais que faltam */
function mergeOfflineFeed(ralRes, recRes, ralText, recText) {
  const texts = ralText && recText ? [ralText, recText] : (appState._snapTexts || null);
  const fp = texts ? _offHash(texts[0], texts[1]) : '';
  if (fp) appState.sourceFp = fp;
  const st = _offRead();
  appState.offlineInfo = { n: 0, at: st.at };
  if (!st.items.length) { renderOfflineStatus(); return; }

  if (!st.fp && fp) { st.fp = fp; _offWrite(st); }   /* enviado sem fonte conhecida: adota a atual */
  /* A fonte recebeu dados novos desde o envio manual → volta a sincronização automática */
  if (st.fp && fp && st.fp !== fp) {
    _offWrite({ fp: '', at: 0, items: [] });
    if (typeof showActionToast === 'function')
      showActionToast(`Dados do servidor atualizados: os ${st.items.length} ticket(s) alimentados off-line saíram e a sincronização automática voltou.`, 'success');
    renderOfflineStatus();
    return;
  }

  ralRes.details = ralRes.details || {}; ralRes.counts = ralRes.counts || {}; ralRes.qualidadeDetails = ralRes.qualidadeDetails || {};
  recRes.details = recRes.details || {}; recRes.counts = recRes.counts || {};
  const have = { ral: new Set(), rec: new Set() };
  for (const p in ralRes.details) for (const i of ralRes.details[p]) have.ral.add(normTicket(i.ticket));
  for (const p in ralRes.qualidadeDetails) for (const i of ralRes.qualidadeDetails[p]) have.ral.add(normTicket(i.ticket));
  for (const p in recRes.details) for (const i of recRes.details[p]) have.rec.add(normTicket(i.ticket));

  let n = 0;
  for (const { tk, item } of st.items) {
    const set = tk === 'rec' ? have.rec : have.ral, key = normTicket(item.ticket);
    if (set.has(key)) continue;                         /* já está na fonte: não repete */
    const p = _offFirstPattern(item.cfOrigem);
    if (!p) continue;
    set.add(key);
    const it = { ...item, cfOrigem: item.cfOrigem, manual: true };
    if (tk === 'qual') {
      (ralRes.qualidadeDetails[p] = ralRes.qualidadeDetails[p] || []).push(it);
    } else {
      const res = tk === 'rec' ? recRes : ralRes;
      (res.details[p] = res.details[p] || []).push(it);
      res.counts[p] = (res.counts[p] || 0) + 1;
      res.total = (res.total || 0) + 1;
    }
    n++;
  }
  appState.offlineInfo = { n, at: st.at };
  renderOfflineStatus();
}

/* Rodapé: quantos tickets manuais estão em uso */
function renderOfflineStatus() {
  const info = appState.offlineInfo;
  let el = document.getElementById('offline-feed-status');
  if (!info || !info.n) { if (el) el.remove(); return; }
  if (!el) {
    const footer = document.querySelector('.page-footer');
    if (!footer) return;
    el = document.createElement('span');
    el.id = 'offline-feed-status';
    el.setAttribute('role', 'button'); el.tabIndex = 0;
    el.addEventListener('click', openOfflineFeed);
    footer.insertBefore(el, footer.lastElementChild);
  }
  el.textContent = `Off-line: ${info.n} ticket${info.n > 1 ? 's' : ''}`;
  el.title = `Tickets alimentados manualmente em ${new Date(info.at).toLocaleString('pt-BR')}. Saem sozinhos quando a fonte de dados for atualizada.`;
}

/* ───────── Leitura dos arquivos ───────── */
function _offLoadScript(url, globalName) {
  if (window[globalName]) return Promise.resolve(window[globalName]);
  return new Promise((ok, fail) => {
    const s = document.createElement('script');
    s.src = url; s.async = true;
    if (OFF_SRI[url]) { s.integrity = OFF_SRI[url]; s.crossOrigin = 'anonymous'; }
    s.onload = () => window[globalName] ? ok(window[globalName]) : fail(new Error('biblioteca'));
    s.onerror = () => fail(new Error('Sem internet para carregar o leitor (' + globalName + ')'));
    document.head.appendChild(s);
  });
}
async function _offText(file) {
  const buf = await file.arrayBuffer();
  try { return new TextDecoder('utf-8', { fatal: true }).decode(buf); }
  catch (e) { return new TextDecoder('windows-1252').decode(buf); }
}
function _offCsvRows(text) {
  text = text.replace(/^﻿/, '');
  const first = (text.split(/\r?\n/).find(l => l.trim()) || '');
  const sep = [';', '\t', ','].map(s => [s, first.split(s).length]).sort((a, b) => b[1] - a[1])[0][0];
  const rows = [];
  let row = [], cell = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += c; continue; }
    if (c === '"') q = true;
    else if (c === sep) { row.push(cell); cell = ''; }
    else if (c === '\n') { row.push(cell); rows.push(row); row = []; cell = ''; }
    else if (c !== '\r') cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows.map(r => r.map(x => String(x).trim()));
}
async function _offSheetRows(file) {
  const XLSX = await _offLoadScript(OFF_XLSX_URL, 'XLSX');
  const wb = XLSX.read(await file.arrayBuffer(), { type: 'array', cellDates: false });
  const rows = [];
  for (const name of wb.SheetNames) {
    const r = XLSX.utils.sheet_to_json(wb.Sheets[name], { header: 1, raw: false, defval: '' });
    rows.push(...r.map(x => x.map(c => String(c ?? '').trim())), []);
  }
  return rows;
}
async function _offImageLines(file, onProgress) {
  const T = await _offLoadScript(OFF_OCR_URL, 'Tesseract');
  const r = await T.recognize(file, 'por', { logger: m => { if (m.status === 'recognizing text' && onProgress) onProgress(m.progress); } });
  return String(r.data.text || '').split(/\r?\n/).map(l => l.replace(/\s+/g, ' ').trim()).filter(Boolean);
}

/* CF a partir do texto da célula ou da linha (padrão "RT/RJO /SEF/NET/FO" ou a sigla) */
const _offCfKeys = () => Object.values(REGIONS).flatMap(c => Object.keys(c));
function _offResolveCf(txt) {
  const raw = String(txt || '').toUpperCase();
  if (!raw.trim()) return '';
  const compact = raw.replace(/\s+/g, '');
  for (const [pat, cf] of Object.entries(patternToCF)) if (compact.includes(pat.replace(/\s+/g, ''))) return cf;
  const m = compact.match(/R[TC]\/[A-Z]{3}\/([A-Z0-9]{3})\//);
  if (m && _offCfKeys().includes(m[1])) return m[1];
  for (const cf of _offCfKeys()) if (new RegExp(`(^|[^A-Z0-9])${cf}([^A-Z0-9]|$)`).test(raw)) return cf;
  return '';
}
function _offTicket(txt, defTk) {
  const m = String(txt || '').match(OFF_RX_TICKET);
  if (!m) return null;
  let tk = (m[1] || '').toUpperCase();
  if (tk === 'QUA') tk = 'RAL';
  if (!tk) tk = defTk === 'rec' ? 'REC' : 'RAL';
  return { ticket: `${tk}-${m[2]}/${m[3]}`, tk: tk.toLowerCase(), at: m.index, len: m[0].length };
}
function _offDate(txt) {
  const m = String(txt || '').match(/(\d{2}\/\d{2}\/\d{4})\s*[-–]?\s*(\d{2}:\d{2})/);
  return m ? `${m[1]} ${m[2]}` : '';
}
function _offIsQual(txt) { return /QUALIDADE/i.test(normalizeStr(txt)); }

/* Linhas de planilha → tickets */
function _offFromRows(rows, zone) {
  const out = [];
  const norm = s => normalizeStr(String(s || '')).trim();
  let H = null;
  for (const r of rows) {
    if (!r || !r.some(c => c)) continue;
    const n = r.map(norm);
    const looksHeader = n.some(c => c === 'CF EXEC.' || c === 'CF EXEC' || c.startsWith('NUM.RECUP') || c === 'DESIGNACAO') && !r.some(c => OFF_RX_TICKET.test(c));
    if (looksHeader) {
      const f = test => n.findIndex(test);
      H = {
        num: f(c => c.startsWith('NUM.RECUP') || c.startsWith('NUM.RAL') || c === 'TICKET' || c === 'NUMERO'),
        cf: f(c => c.startsWith('CF')),
        desig: f(c => c.startsWith('DESIGNA')),
        tipo: f(c => c.includes('TIPO')),
        cli: f(c => c.includes('CLIENTE')),
        ab: f(c => c.includes('ABERTURA')),
      };
      continue;
    }
    const line = r.join(' ');
    const t = _offTicket(H && H.num > -1 ? r[H.num] : line, zone) || _offTicket(line, zone);
    if (!t) continue;
    const get = k => (H && H[k] > -1 ? r[H[k]] || '' : '');
    const cf = _offResolveCf(get('cf')) || _offResolveCf(line);
    const isRal = t.tk === 'ral';
    const qual = isRal && _offIsQual(line);
    out.push({
      tk: qual ? 'qual' : t.tk,
      ticket: t.ticket,
      cfOrigem: cf,
      designacao: get('desig') || (isRal ? '' : ''),
      extra: isRal ? (get('tipo') || (qual ? 'QUALIDADE' : '')) : get('cli'),
      abertura: get('ab') || _offDate(line),
    });
  }
  return out;
}

/* Texto lido da imagem → tickets (uma linha por ticket; a de baixo pode ser a designação/cliente) */
function _offFromLines(lines, zone) {
  const out = [];
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const t = _offTicket(line, zone);
    if (!t) continue;
    const isRal = t.tk === 'ral';
    let before = line.slice(0, t.at).trim(), after = line.slice(t.at + t.len).trim();
    const next = lines[i + 1] && !_offTicket(lines[i + 1], zone) ? lines[i + 1] : '';
    const cf = _offResolveCf(line) || _offResolveCf(next);
    const qual = isRal && (_offIsQual(line) || _offIsQual(next));
    let tipo = '';
    if (isRal) for (const tp of OFF_RAL_TIPOS) if (normalizeStr(line).includes(normalizeStr(tp))) { tipo = normalizeStr(tp) === 'FOTONICA' ? 'FOTÔNICA' : tp; break; }
    const clean = s => s.replace(/\b\d{2}\/\d{2}\/\d{4}.*$/, '').replace(new RegExp(`\\b(${_offCfKeys().join('|')})\\b\\s*$`), '').replace(/R[TC]\s*\/.*$/, '').trim();
    let desig = isRal ? clean(before.replace(new RegExp(OFF_RAL_TIPOS.join('|'), 'i'), '')) : '';
    let extra = isRal ? tipo : clean(after.replace(/^\d+\s*/, ''));
    if (!desig && !extra && next) { if (isRal) desig = clean(next); else extra = clean(next); }
    else if (isRal && !desig && next) desig = clean(next);
    out.push({ tk: qual ? 'qual' : t.tk, ticket: t.ticket, cfOrigem: cf, designacao: desig, extra: extra || (qual ? 'QUALIDADE' : ''), abertura: _offDate(line) || _offDate(next) });
  }
  return out;
}

/* ───────── Janela ───────── */
let _offFound = [];   /* tickets encontrados na última leitura */
let _offBusy = 0;     /* arquivos sendo lidos (o botão Aplicar espera) */

function _offModal() {
  let ov = document.getElementById('offline-modal');
  if (ov) return ov;
  ov = document.createElement('div');
  ov.className = 'modal-overlay';
  ov.id = 'offline-modal';
  ov.addEventListener('click', closeOfflineFeed);
  const accept = '.csv,.txt,.xlsx,.xlsm,.xls,image/*';
  const zone = (k, icon, title, desc) => `
    <label class="off-zone" data-zone="${k}">
      <div class="off-zone-t"><span class="off-zone-ico">${icon}</span>${title}</div>
      <div class="off-zone-d">${desc}</div>
      <span class="off-pick">Selecionar arquivo ${k.toUpperCase()}…</span>
      <span class="off-files" data-files="${k}"></span>
      <input type="file" accept="${accept}" multiple hidden data-input="${k}">
    </label>`;
  ov.innerHTML = `
    <div class="modal-content off-modal-content" onclick="event.stopPropagation()">
      <div class="off-head">
        <div class="off-head-ico" aria-hidden="true">⤒</div>
        <div class="off-head-tx">
          <div class="off-title">Alimentar off-line</div>
          <div class="off-sub">Envie RAL (separa automaticamente RAL + Qualidade) e/ou REC — planilha (.csv, .xlsx, .xlsm, .xls) ou imagem (print ou foto da tela)</div>
        </div>
        <button class="modal-close-btn" onclick="closeOfflineFeed()" aria-label="Fechar">&times;</button>
      </div>
      <div class="off-body">
        <div class="off-warn">Entram só os tickets que <b>ainda não estão no painel</b> — nada é repetido e nada que já está em tela é trocado. Enquanto a fonte de dados não receber uma nova atualização, os tickets alimentados aqui ficam guardados neste aparelho. Assim que ela atualizar, a sincronização automática volta sozinha.</div>
        <div class="off-zones">
          ${zone('ral', '▦', 'Base RAL (RAL + QUA)', 'Separa automaticamente filas RAL e QUALIDADE.')}
          ${zone('rec', '▤', 'Base REC', 'Atualiza exclusivamente a fila de Reclamações (REC).')}
        </div>
        <div class="off-progress" id="off-progress" hidden></div>
        <div class="off-preview" id="off-preview"></div>
        <div class="off-current" id="off-current"></div>
      </div>
      <div class="off-foot">
        <button type="button" class="off-btn off-btn-ghost" onclick="closeOfflineFeed()">Fechar</button>
        <button type="button" class="off-btn off-btn-main" id="off-apply" disabled onclick="applyOfflineFeed()">⤒ Aplicar no painel</button>
      </div>
    </div>`;
  document.body.appendChild(ov);
  ov.querySelectorAll('[data-input]').forEach(inp => inp.addEventListener('change', () => _offReadFiles(inp.dataset.input, [...inp.files].filter(f => window.sirArquivoOk(f, 40)))));
  ov.querySelectorAll('.off-zone').forEach(z => {
    z.addEventListener('dragover', e => { e.preventDefault(); z.classList.add('drag'); });
    z.addEventListener('dragleave', () => z.classList.remove('drag'));
    z.addEventListener('drop', e => { e.preventDefault(); z.classList.remove('drag'); _offReadFiles(z.dataset.zone, [...e.dataTransfer.files].filter(f => window.sirArquivoOk(f, 40))); });
  });
  ov.addEventListener('change', e => {
    const cb = e.target.closest('[data-off-pick]'); if (cb) { const it = _offFound[+cb.dataset.offPick]; if (it) it.on = cb.checked; _offPaintApply(); }
    const sel = e.target.closest('[data-off-cf]'); if (sel) { const it = _offFound[+sel.dataset.offCf]; if (it) { it.cfOrigem = sel.value; it.on = !!sel.value; } _offPreview(); }
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && ov.classList.contains('active')) closeOfflineFeed(); });
  return ov;
}

function openOfflineFeed() {
  const ov = _offModal();
  _offFound = [];
  ov.querySelectorAll('[data-files]').forEach(x => x.textContent = '');
  ov.querySelectorAll('[data-input]').forEach(x => x.value = '');
  _offPreview(); _offPaintCurrent();
  ov.classList.add('active');
}
function closeOfflineFeed() { document.getElementById('offline-modal')?.classList.remove('active'); }

function _offProgress(t) { const el = document.getElementById('off-progress'); if (!el) return; el.hidden = !t; el.textContent = t || ''; }

async function _offReadFiles(zone, files) {
  if (!files.length) return;
  const label = document.querySelector(`#offline-modal [data-files="${zone}"]`);
  if (label) label.textContent = files.map(f => f.name).join(', ');
  const found = [], erros = [];
  _offBusy++; _offPaintApply();
  for (const f of files) {
    const name = f.name.toLowerCase();
    try {
      if (f.type.startsWith('image/') || /\.(png|jpe?g|webp|bmp|gif|heic)$/.test(name)) {
        _offProgress(`Lendo a imagem ${f.name}… (pode levar alguns segundos)`);
        const lines = await _offImageLines(f, p => _offProgress(`Lendo a imagem ${f.name}… ${Math.round(p * 100)}%`));
        found.push(..._offFromLines(lines, zone).map(x => ({ ...x, src: 'imagem' })));
      } else if (/\.(xlsx|xlsm|xls)$/.test(name)) {
        _offProgress(`Lendo a planilha ${f.name}…`);
        found.push(..._offFromRows(await _offSheetRows(f), zone).map(x => ({ ...x, src: 'planilha' })));
      } else {
        _offProgress(`Lendo ${f.name}…`);
        found.push(..._offFromRows(_offCsvRows(await _offText(f)), zone).map(x => ({ ...x, src: 'csv' })));
      }
    } catch (e) { erros.push(`${f.name}: ${e.message || e}`); }
  }
  _offBusy--;
  _offProgress(erros.length ? 'Não consegui ler: ' + erros.join(' · ') : '');
  /* junta com o que já foi lido nesta janela (sem repetir) */
  const seen = new Set(_offFound.map(x => x.tk + normTicket(x.ticket)));
  for (const x of found) { const k = x.tk + normTicket(x.ticket); if (seen.has(k)) { x.dupFile = true; } seen.add(k); _offFound.push(x); }
  _offClassify();
  _offPreview();
}

/* Situação de cada ticket encontrado */
function _offClassify() {
  const inPanel = { ral: new Set(), rec: new Set() };
  ((modalData.ral && modalData.ral['ALL']) || []).forEach(i => inPanel.ral.add(normTicket(i.ticket)));
  (typeof _qualAll === 'function' ? _qualAll() : []).forEach(i => inPanel.ral.add(normTicket(i.ticket)));
  ((modalData.rec && modalData.rec['ALL']) || []).forEach(i => inPanel.rec.add(normTicket(i.ticket)));
  const stored = new Set(_offRead().items.map(x => (x.tk === 'rec' ? 'rec' : 'ral') + normTicket(x.item.ticket)));
  for (const x of _offFound) {
    const base = x.tk === 'rec' ? 'rec' : 'ral', key = normTicket(x.ticket);
    x.st = x.dupFile ? 'dup' : (inPanel[base].has(key) || stored.has(base + key)) ? 'painel' : !x.cfOrigem ? 'semcf' : 'novo';
    x.on = x.st === 'novo';
  }
}

function _offPreview() {
  const box = document.getElementById('off-preview');
  if (!box) return;
  if (!_offFound.length) { box.innerHTML = ''; _offPaintApply(); return; }
  const c = { novo: 0, painel: 0, semcf: 0, dup: 0 };
  _offFound.forEach(x => { if (x.st === 'semcf' && x.cfOrigem) x.st = 'novo'; c[x.st]++; });
  const stLbl = { novo: 'Novo', painel: 'Já no painel', semcf: 'Escolha o CF', dup: 'Repetido no arquivo' };
  const tkLbl = { ral: 'RAL', rec: 'REC', qual: 'QUAL' };
  const cfOpts = sel => `<option value="">CF?</option>` + _offCfKeys().map(cf => `<option value="${cf}"${cf === sel ? ' selected' : ''}>${cf}</option>`).join('');
  box.innerHTML = `
    <div class="off-sum"><b>${_offFound.length}</b> encontrado${_offFound.length > 1 ? 's' : ''} · <span class="s-novo">${c.novo} novo${c.novo === 1 ? '' : 's'}</span> · ${c.painel} já no painel${c.semcf ? ` · <span class="s-semcf">${c.semcf} sem CF</span>` : ''}${c.dup ? ` · ${c.dup} repetido${c.dup > 1 ? 's' : ''}` : ''}</div>
    <div class="off-table-wrap"><table class="off-table">
      <thead><tr><th></th><th>Tipo</th><th>Ticket</th><th>CF</th><th>Designação / Cliente</th><th>Abertura</th><th>Situação</th></tr></thead>
      <tbody>${_offFound.map((x, i) => {
        const can = x.st === 'novo' || x.st === 'semcf';
        return `<tr class="off-st-${x.st}">
          <td>${can ? `<input type="checkbox" data-off-pick="${i}" ${x.on ? 'checked' : ''} ${x.cfOrigem ? '' : 'disabled'} aria-label="Incluir ${escapeHtml(x.ticket)}">` : ''}</td>
          <td><span class="off-tk off-tk-${x.tk}">${tkLbl[x.tk]}</span></td>
          <td class="off-mono">${escapeHtml(x.ticket)}</td>
          <td>${can ? `<select data-off-cf="${i}">${cfOpts(x.cfOrigem)}</select>` : escapeHtml(x.cfOrigem || '—')}</td>
          <td class="off-desc">${escapeHtml([x.designacao, x.extra].filter(Boolean).join(' · ') || '—')}</td>
          <td class="off-mono">${escapeHtml(x.abertura || '—')}</td>
          <td><span class="off-st">${stLbl[x.st]}</span></td>
        </tr>`; }).join('')}</tbody>
    </table></div>`;
  _offPaintApply();
}
function _offPaintApply() {
  const btn = document.getElementById('off-apply');
  if (!btn) return;
  const n = _offFound.filter(x => x.on && x.cfOrigem && (x.st === 'novo' || x.st === 'semcf')).length;
  btn.disabled = !n || _offBusy > 0;
  if (_offBusy > 0) { btn.textContent = 'Lendo arquivos…'; return; }
  btn.textContent = n ? `⤒ Aplicar ${n} novo${n > 1 ? 's' : ''} no painel` : '⤒ Aplicar no painel';
}
function _offPaintCurrent() {
  const el = document.getElementById('off-current');
  if (!el) return;
  const st = _offRead();
  el.innerHTML = st.items.length
    ? `Em uso agora: <b>${st.items.length}</b> ticket${st.items.length > 1 ? 's' : ''} alimentado${st.items.length > 1 ? 's' : ''} em ${new Date(st.at).toLocaleString('pt-BR')}. <button type="button" class="off-link" onclick="clearOfflineFeed()">Tirar todos</button>`
    : '';
}

function applyOfflineFeed() {
  const pick = _offFound.filter(x => x.on && x.cfOrigem && (x.st === 'novo' || x.st === 'semcf'));
  if (!pick.length) return;
  const st = _offRead();
  const seen = new Set(st.items.map(x => (x.tk === 'rec' ? 'rec' : 'ral') + normTicket(x.item.ticket)));
  let n = 0;
  for (const x of pick) {
    const k = (x.tk === 'rec' ? 'rec' : 'ral') + normTicket(x.ticket);
    if (seen.has(k)) continue;
    seen.add(k);
    st.items.push({ tk: x.tk, item: { ticket: x.ticket, designacao: x.designacao || 'N/D', extra: x.extra || 'N/D', cfOrigem: x.cfOrigem, abertura: x.abertura || '' } });
    n++;
  }
  st.fp = st.fp || appState.sourceFp || '';
  st.at = Date.now();
  _offWrite(st);
  closeOfflineFeed();
  if (typeof showActionToast === 'function') showActionToast(`${n} ticket${n > 1 ? 's' : ''} incluído${n > 1 ? 's' : ''} no painel (off-line)`, 'success');
  if (typeof loadNow === 'function') loadNow();
}
function clearOfflineFeed() {
  if (!confirm('Tirar do painel todos os tickets alimentados off-line?')) return;
  _offWrite({ fp: '', at: 0, items: [] });
  _offPaintCurrent();
  if (typeof loadNow === 'function') loadNow();
}

/* Botão no menu, antes de "Minhas Áreas" */
document.addEventListener('DOMContentLoaded', () => {
  const ref = document.querySelector('.header-actions .btn-settings-areas');
  if (!ref || document.getElementById('btn-offline-feed')) return;
  const b = document.createElement('button');
  b.type = 'button';
  b.id = 'btn-offline-feed';
  b.className = 'btn-settings btn-offline-feed';
  b.title = 'Alimentar off-line: incluir RAL/REC a partir de planilha, CSV ou imagem';
  b.innerHTML = '<span aria-hidden="true">⤒</span> Alimentar off-line';
  b.addEventListener('click', openOfflineFeed);
  ref.parentNode.insertBefore(b, ref);
});
;/* ── js/manual-tickets.js ── */
/* ══════════════════════════════════════════════════════════════
   v101 — INSERIR RAL / REC MANUALMENTE (tela do CF)
   - Botão "+ Inserir" no topo da tela do CF: tipo (RAL/REC), número, CF,
     designação, abertura e Tipo RAL / Cliente.
   - Ao salvar, confere se o ticket já existe no painel:
       · já existe → atualiza as informações do ticket (CF, designação,
         abertura, tipo/cliente) e mantém notas, classificação e registros;
       · não existe → entra no CF escolhido, marcado como MANUAL.
   - Quando o SIR passar a trazer o ticket (ou trouxer dados novos dele),
     valem os dados do SIR; o registro manual sai e as notas, a classificação
     e os registros continuam (apelido de identidade, utils.js).
   - Diferença sutil na tela: selo "MANUAL" e borda tracejada à esquerda.
   - Guardado neste aparelho (sir_manual_tickets_v1), por até 7 dias.
   ══════════════════════════════════════════════════════════════ */

const LS_MANUAL = 'sir_manual_tickets_v1';   /* { items: [{ tk, item, at, by, fp, existia }] } */
const MANUAL_DIAS = 7;
const MANUAL_TIPOS_RAL = ['ACESSO CLIENTE', 'BACKBONE', 'COLETOR', 'FOTÔNICA', 'PPC'];

function _mtRead() {
  try {
    const v = JSON.parse(localStorage.getItem(LS_MANUAL) || 'null');
    if (v && Array.isArray(v.items)) {
      const lim = Date.now() - MANUAL_DIAS * 86400000;
      v.items = v.items.filter(r => r && r.item && r.item.ticket && (r.at || 0) >= lim);
      return v;
    }
  } catch (e) { window._sirIgnora?.(e, 'manual-tickets:28'); }
  return { items: [] };
}
function _mtWrite(v) { try { localStorage.setItem(LS_MANUAL, JSON.stringify(v)); } catch (e) { window._sirIgnora?.(e, 'manual-tickets:31'); } }
function _mtUser() { try { return localStorage.getItem('sir_user_name') || ''; } catch (e) { return ''; } }

function _mtPattern(cf) {
  for (const cfs of Object.values(REGIONS)) if (cfs[cf]) return cfs[cf][0];
  return null;
}
function _mtCfDoPadrao(p) {
  for (const cfs of Object.values(REGIONS)) for (const [cf, ps] of Object.entries(cfs)) if (ps.includes(p)) return cf;
  return null;
}
function _mtCampos(item) {
  return { ticket: item.ticket, cfOrigem: item.cfOrigem, designacao: item.designacao || '', abertura: item.abertura || '', extra: item.extra || '' };
}

/* "757238/2026", "REC 757238/2026", "rec-757238/2026" → "REC-757238/2026" */
function _mtNormNumero(tk, txt) {
  const m = String(txt || '').match(/(?:\b(RAL|REC)\s*[-–]?\s*)?(\d{4,8})\s*\/\s*(20\d\d)/i);
  if (!m) return null;
  return `${tk.toUpperCase()}-${m[2]}/${m[3]}`;
}

/* ───────── Junta os manuais aos dados (chamada em onDataReady) ───────── */
function mergeManualTickets(ralRes, recRes) {
  const st = _mtRead();
  if (!st.items.length) { _mtWrite(st); return; }
  const fp = appState.sourceFp || '';
  const agora = Date.now();
  ralRes.details = ralRes.details || {}; ralRes.counts = ralRes.counts || {};
  recRes.details = recRes.details || {}; recRes.counts = recRes.counts || {};

  /* Onde cada ticket está nos dados do SIR */
  const onde = { ral: new Map(), rec: new Map() };
  for (const [tk, res] of [['ral', ralRes], ['rec', recRes]])
    for (const p in res.details) (res.details[p] || []).forEach((it, idx) => onde[tk].set(normTicket(it.ticket), { p, idx, it }));
  const qual = new Set();
  for (const p in (ralRes.qualidadeDetails || {})) for (const it of ralRes.qualidadeDetails[p] || []) qual.add(normTicket(it.ticket));

  const manter = [];
  let mudou = false;
  for (const r of st.items) {
    const tk = r.tk === 'rec' ? 'rec' : 'ral', res = tk === 'rec' ? recRes : ralRes;
    const key = normTicket(r.item.ticket);
    const canonica = makeIdentity(tk, r.item);
    const achou = onde[tk].get(key);

    if (achou) {
      /* O SIR tem o ticket: as notas/classificação seguem para a identidade do SIR */
      setIdentityAlias(makeIdentityRaw(tk, achou.it), canonica);
      const siratualizou = (fp && r.fp) ? fp !== r.fp : (agora - (r.at || 0) > 30 * 60000);
      if (siratualizou) { mudou = true; continue; }        /* dados novos do SIR: valem os do SIR */
      /* Ainda é a mesma leitura do SIR: mostra o que foi digitado */
      const novo = { ...achou.it, ..._mtCampos(r.item), manual: 'edit', manualBy: r.by || '', manualAt: r.at };
      const pNovo = _mtPattern(novo.cfOrigem) || achou.p;
      if (pNovo !== achou.p) {
        res.details[achou.p].splice(res.details[achou.p].indexOf(achou.it), 1);
        res.counts[achou.p] = Math.max(0, (res.counts[achou.p] || 1) - 1);
        (res.details[pNovo] = res.details[pNovo] || []).push(novo);
        res.counts[pNovo] = (res.counts[pNovo] || 0) + 1;
      } else {
        res.details[achou.p][res.details[achou.p].indexOf(achou.it)] = novo;
      }
      setIdentityAlias(makeIdentityRaw(tk, novo), canonica);
      manter.push(r);
      continue;
    }
    if (tk === 'ral' && qual.has(key)) { manter.push(r); continue; }   /* está em RAL Qualidade: não duplica */

    const p = _mtPattern(r.item.cfOrigem);
    if (!p) { manter.push(r); continue; }
    const it = { ..._mtCampos(r.item), manual: true, manualBy: r.by || '', manualAt: r.at };
    (res.details[p] = res.details[p] || []).push(it);
    res.counts[p] = (res.counts[p] || 0) + 1;
    res.total = (res.total || 0) + 1;
    onde[tk].set(key, { p, idx: res.details[p].length - 1, it });
    manter.push(r);
  }
  if (mudou || manter.length !== st.items.length) {
    const sairam = st.items.length - manter.length;
    if (sairam > 0 && typeof showActionToast === 'function')
      showActionToast(`${sairam} ticket(s) inserido(s) à mão agora vêm do SIR — notas e classificação mantidas.`, 'success');
  }
  _mtWrite({ items: manter });
}

/* ───────── Salvar (formulário) ───────── */
function _mtAcharNoPainel(tk, ticket) {
  const key = normTicket(ticket);
  const listas = [modalData[tk] && modalData[tk].ALL || []];
  if (tk === 'ral' && typeof QKEY !== 'undefined') listas.push(modalData.ral[QKEY + 'ALL'] || []);
  for (const l of listas) { const it = l.find(i => normTicket(i.ticket) === key); if (it) return it; }
  return null;
}

function salvarTicketManual(dados) {
  const tk = dados.tk === 'rec' ? 'rec' : 'ral';
  const ticket = _mtNormNumero(tk, dados.numero);
  if (!ticket) return { erro: 'Número inválido. Use o formato 757238/2026.' };
  if (!_mtPattern(dados.cf)) return { erro: 'Escolha o CF.' };

  const st = _mtRead();
  const anterior = st.items.find(r => r.tk === tk && normTicket(r.item.ticket) === normTicket(ticket));
  const existente = _mtAcharNoPainel(tk, ticket);
  const base = existente ? _mtCampos(existente) : (anterior ? _mtCampos(anterior.item) : { ticket, cfOrigem: dados.cf, designacao: '', abertura: '', extra: '' });
  /* Campo em branco = mantém o que o ticket já tinha */
  const item = {
    ticket,
    cfOrigem: dados.cf || base.cfOrigem,
    designacao: dados.designacao.trim() || base.designacao,
    abertura: dados.abertura.trim() || base.abertura,
    extra: dados.extra.trim() || base.extra
  };
  /* Notas, classificação e registros ficam na identidade que o ticket já tinha */
  const canonica = existente ? makeIdentity(tk, existente) : (anterior ? makeIdentity(tk, anterior.item) : null);
  if (canonica) setIdentityAlias(makeIdentityRaw(tk, item), canonica);

  const reg = { tk, item, at: Date.now(), by: _mtUser(), fp: appState.sourceFp || '', existia: !!existente };
  st.items = st.items.filter(r => r !== anterior);
  st.items.push(reg);
  _mtWrite(st);
  return { ok: true, existia: !!existente, ticket };
}

function removerTicketManual(tk, ticket) {
  const st = _mtRead();
  const antes = st.items.length;
  st.items = st.items.filter(r => !(r.tk === tk && normTicket(r.item.ticket) === normTicket(ticket)));
  if (st.items.length === antes) return;
  _mtWrite(st);
  if (typeof showActionToast === 'function') showActionToast(`${ticket} removido da inserção manual`, 'success');
  if (typeof loadNow === 'function') loadNow();
}

/* ───────── Janela ───────── */
function _mtCfAtual() {
  let k = String(appState.currentModalKey || '');
  if (typeof QKEY !== 'undefined' && k.startsWith(QKEY)) k = k.slice(QKEY.length);
  return _mtPattern(k) ? k : '';
}
function _mtAgoraTxt() {
  const d = new Date(), p = n => String(n).padStart(2, '0');
  return `${p(d.getDate())}/${p(d.getMonth() + 1)}/${d.getFullYear()} ${p(d.getHours())}:${p(d.getMinutes())}`;
}

function abrirInserirManual() {
  const ov = _mtJanela();
  const tk = appState.currentModalType === 'rec' ? 'rec' : 'ral';
  ov.querySelector(`input[name="mt-tk"][value="${tk}"]`).checked = true;
  ov.querySelector('#mt-num').value = '';
  ov.querySelector('#mt-cf').value = _mtCfAtual() || ov.querySelector('#mt-cf').value;
  ov.querySelector('#mt-desig').value = '';
  ov.querySelector('#mt-ab').value = '';
  ov.querySelector('#mt-ab').placeholder = _mtAgoraTxt();
  ov.querySelector('#mt-extra').value = '';
  ov.querySelector('.mt-aviso').textContent = '';
  _mtTipoMudou();
  ov.classList.add('active');
  setTimeout(() => ov.querySelector('#mt-num').focus(), 60);
}
function fecharInserirManual() { document.getElementById('manual-ticket-modal')?.classList.remove('active'); }

function _mtTipoMudou() {
  const ov = document.getElementById('manual-ticket-modal');
  if (!ov) return;
  const ral = ov.querySelector('input[name="mt-tk"]:checked').value === 'ral';
  ov.querySelector('.mt-extra-lbl').textContent = ral ? 'Tipo RAL' : 'Cliente';
  ov.querySelector('#mt-extra').setAttribute('list', ral ? 'mt-tipos-ral' : '');
  ov.querySelector('#mt-extra').placeholder = ral ? 'Ex.: BACKBONE' : 'Ex.: DROGASIL';
  _mtConferir();
}
/* Avisa, enquanto digita, se o ticket já está no painel */
function _mtConferir() {
  const ov = document.getElementById('manual-ticket-modal');
  if (!ov) return;
  const tk = ov.querySelector('input[name="mt-tk"]:checked').value;
  const t = _mtNormNumero(tk, ov.querySelector('#mt-num').value);
  const av = ov.querySelector('.mt-aviso');
  const ex = t && _mtAcharNoPainel(tk, t);
  av.textContent = ex ? `${t} já está no painel (CF ${ex.cfOrigem}). Ao salvar, as informações são atualizadas; notas, classificação e registros ficam como estão. Campo em branco mantém o valor atual.` : '';
  ov.querySelector('.mt-salvar').textContent = ex ? 'Atualizar ticket' : 'Inserir ticket';
}

function _mtSalvarForm() {
  const ov = document.getElementById('manual-ticket-modal');
  const r = salvarTicketManual({
    tk: ov.querySelector('input[name="mt-tk"]:checked').value,
    numero: ov.querySelector('#mt-num').value,
    cf: ov.querySelector('#mt-cf').value,
    designacao: ov.querySelector('#mt-desig').value,
    abertura: ov.querySelector('#mt-ab').value || (ov.querySelector('#mt-num').value ? _mtAgoraTxt() : ''),
    extra: ov.querySelector('#mt-extra').value.toUpperCase()
  });
  if (r.erro) { ov.querySelector('.mt-aviso').textContent = r.erro; ov.querySelector('#mt-num').focus(); return; }
  fecharInserirManual();
  if (typeof showActionToast === 'function')
    showActionToast(r.existia ? `${r.ticket} atualizado — notas, classificação e registros mantidos` : `${r.ticket} inserido manualmente`, 'success');
  if (typeof loadNow === 'function') loadNow();
}

function _mtJanela() {
  let ov = document.getElementById('manual-ticket-modal');
  if (ov) return ov;
  const cfs = [];
  for (const [rn, grupo] of Object.entries(REGIONS)) for (const cf of Object.keys(grupo)) cfs.push(`<option value="${escapeHtml(cf)}">${escapeHtml(cf)} · ${escapeHtml(rn)}</option>`);
  ov = document.createElement('div');
  ov.className = 'modal-overlay mpe-overlay'; ov.id = 'manual-ticket-modal';
  ov.innerHTML = `<div class="modal-content mpe-box mt-box" role="dialog" aria-modal="true" aria-labelledby="mt-tit" onclick="event.stopPropagation()">
    <div class="modal-header">
      <div><div class="modal-title" id="mt-tit">Inserir RAL / REC manualmente</div>
      <div class="mpe-sub">Se o ticket já existir, só as informações dele são atualizadas.</div></div>
      <button class="modal-close-btn" onclick="fecharInserirManual()" aria-label="Fechar">&times;</button>
    </div>
    <form class="mpe-body mt-form" onsubmit="event.preventDefault(); _mtSalvarForm();">
      <div class="mt-seg" role="radiogroup" aria-label="Tipo de ticket">
        <label><input type="radio" name="mt-tk" value="ral" onchange="_mtTipoMudou()"> RAL</label>
        <label><input type="radio" name="mt-tk" value="rec" onchange="_mtTipoMudou()"> REC</label>
      </div>
      <div class="mt-grid">
        <label class="mt-campo"><span>Número *</span><input id="mt-num" class="mpe-input" required placeholder="757238/2026" autocomplete="off" oninput="_mtConferir()"></label>
        <label class="mt-campo"><span>CF *</span><select id="mt-cf" class="mpe-input">${cfs.join('')}</select></label>
        <label class="mt-campo"><span>Designação</span><input id="mt-desig" class="mpe-input" placeholder="RJO/IP/34758" autocomplete="off"></label>
        <label class="mt-campo"><span>Abertura</span><input id="mt-ab" class="mpe-input" autocomplete="off"></label>
        <label class="mt-campo mt-largo"><span class="mt-extra-lbl">Tipo RAL</span><input id="mt-extra" class="mpe-input" autocomplete="off"></label>
      </div>
      <datalist id="mt-tipos-ral">${MANUAL_TIPOS_RAL.map(t => `<option value="${t}">`).join('')}</datalist>
      <div class="mt-aviso" aria-live="polite"></div>
      <div class="mpe-acoes">
        <span class="mpe-esp"></span>
        <button type="button" class="mpe-btn" onclick="fecharInserirManual()">Cancelar</button>
        <button type="submit" class="mpe-btn mpe-btn-pri mt-salvar">Inserir ticket</button>
      </div>
    </form>
  </div>`;
  ov.addEventListener('click', fecharInserirManual);
  ov.addEventListener('keydown', e => { if (e.key === 'Escape') fecharInserirManual(); });
  document.body.appendChild(ov);
  return ov;
}

/* Selo MANUAL na linha/cartão (chamado por modal.js) */
function manualSeloHTML(tk, item) {
  if (!item || !item.manual) return '';
  const quando = item.manualAt ? new Date(item.manualAt).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }).replace(',', '') : '';
  const quem = [item.manualBy, quando].filter(Boolean).join(' · ');
  const txt = item.manual === 'edit' ? 'Informações atualizadas à mão' : 'Inserido à mão (não veio do SIR)';
  return `<button type="button" class="manual-badge" data-mt-tk="${tk}" data-mt-ticket="${escapeHtml(item.ticket)}"
    title="${escapeHtml(txt + (quem ? ' — ' + quem : ''))}. Clique para desfazer.">MANUAL</button>`;
}

/* Botão no topo da tela do CF (ao lado de Associar) */
function _mtBotao() {
  if (document.getElementById('btn-modal-manual')) return;
  const ref = document.getElementById('btn-modal-assoc') || document.getElementById('btn-modal-copy-sel');
  if (!ref) return;
  const b = document.createElement('button');
  b.type = 'button'; b.id = 'btn-modal-manual'; b.className = 'modal-csv-btn btn-manual';
  b.textContent = 'Inserir'; b.setAttribute('aria-label', 'Inserir ticket manualmente'); b.title = 'Inserir RAL ou REC manualmente (se já existir, atualiza as informações)';
  b.addEventListener('click', e => {
    e.stopPropagation();
    if (typeof isHfcKey === 'function' && isHfcKey(appState.currentModalKey)) abrirInserirHfc();   /* v102 */
    else abrirInserirManual();
  });
  ref.insertAdjacentElement('afterend', b);
}
document.addEventListener('DOMContentLoaded', () => setTimeout(_mtBotao, 0));
document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('.manual-badge[data-mt-ticket]');
  if (!b) return;
  e.stopPropagation();
  if (confirm(`Desfazer a inserção manual de ${b.dataset.mtTicket}? As notas continuam.`)) removerTicketManual(b.dataset.mtTk, b.dataset.mtTicket);
}, true);
;/* ── js/hfc.js ── */
/* ══════════════════════════════════════════════════════════════
   v102 — HFC: acompanhamento por CF (sem base de dados)
   - Botão "HFC" em cada card de CF, ao lado de RAL / REC / QUAL.
   - Tudo é inserido à mão (botão "Inserir" na aba HFC da tela do CF).
     O número do ticket é o OUTAGE.
   - SLA por tipo: PERFORMANCE = 6h · INTERRUPÇÃO = 4h.
   - Mesma tela de RAL/REC: notas, classificação, status, inserir evento,
     copiar, associar, filtro e CSV. Lista em modalData.ral['H:<área>'].
   - Se o OUTAGE já existe, só as informações são atualizadas (notas,
     classificação e registros ficam). "Encerrar" tira o OUTAGE da tela.
   - Guardado neste aparelho (sir_hfc_v1) e, desde a v178, no servidor:
     todos veem os OUTAGEs inseridos por qualquer pessoa (hfcSincronizar).
   ══════════════════════════════════════════════════════════════ */

const HKEY = 'H:';
const LS_HFC = 'sir_hfc_v1';   /* { items: [{ ticket, cfOrigem, designacao, abertura, extra, by, at }] } */
const HFC_TIPOS = { 'PERFORMANCE': 6, 'INTERRUPÇÃO': 4 };

function isHfcKey(k) { return typeof k === 'string' && k.startsWith(HKEY); }
function hfcSlaHoras(tipo) { return String(tipo || '').toUpperCase().startsWith('INTERRUP') ? 4 : 6; }

function _hfcRead() {
  try { const v = JSON.parse(localStorage.getItem(LS_HFC) || 'null'); if (v && Array.isArray(v.items)) return v; } catch (e) { window._sirIgnora?.(e, 'hfc:22'); }
  return { items: [] };
}
function _hfcWrite(v) { try { localStorage.setItem(LS_HFC, JSON.stringify(v)); } catch (e) { window._sirIgnora?.(e, 'hfc:25'); } }
function _hfcNorm(t) { return String(t || '').trim().toUpperCase().replace(/\s+/g, ''); }
function _hfcItem(r) {
  return { ticket: r.ticket, cfOrigem: r.cfOrigem, designacao: r.designacao || '', abertura: r.abertura || '',
    extra: r.extra || 'PERFORMANCE', slaH: hfcSlaHoras(r.extra), hfc: true, manualBy: r.by || '', manualAt: r.at, hfcSrv: r.srv };
}

/* ── Listas para a tela de tickets (chamada a cada atualização do painel) ── */
function buildHfcModalData(areas) {
  const all = _hfcRead().items.map(_hfcItem);
  const by = cfs => all.filter(i => cfs.includes(i.cfOrigem));
  for (const [rn, cfs] of Object.entries(REGIONS)) {
    const keys = Object.keys(cfs);
    keys.forEach(cf => { modalData.ral[HKEY + cf] = by([cf]); });
    modalData.ral[HKEY + rn] = by(keys);
  }
  modalData.ral[HKEY + 'ALL'] = all;
  modalData.ral[HKEY + 'MY_AREAS_V2'] = by(Array.isArray(areas) ? areas : []);
}
function hfcCount(key) { return ((modalData.ral && modalData.ral[HKEY + key]) || []).length; }

/* Redesenha painel e lista aberta depois de inserir/encerrar */
function _hfcAtualizarTela() {
  const areas = typeof getUserSavedAreas === 'function' ? getUserSavedAreas() : [];
  buildHfcModalData(areas);
  document.querySelectorAll('[data-hfc-cf]').forEach(b => {
    const n = hfcCount(b.dataset.hfcCf), v = b.querySelector(".animate-num");
    if (v) { v.textContent = n; v.dataset.val = n; }
    b.classList.toggle('v2-zero', !n);
  });
  const ov = document.getElementById('modal-overlay');
  if (ov && ov.classList.contains('active') && isHfcKey(appState.currentModalKey))
    openModal(appState.currentModalKey, true, document.getElementById('modal-title')?.textContent || 'HFC');
}

/* ── Inserir / atualizar ── */
function salvarHfc(d) {
  const ticket = _hfcNorm(d.outage);
  if (!ticket) return { erro: 'Informe o número do OUTAGE.' };
  if (typeof REGIONS === 'undefined' || !Object.values(REGIONS).some(c => c[d.cf])) return { erro: 'Escolha o CF.' };
  const st = _hfcRead();
  const ant = st.items.find(r => _hfcNorm(r.ticket) === ticket);
  const novo = {
    ticket, cfOrigem: d.cf,
    designacao: d.designacao.trim() || (ant ? ant.designacao : ''),
    abertura: d.abertura.trim() || (ant ? ant.abertura : ''),
    extra: HFC_TIPOS[d.tipo] ? d.tipo : (ant ? ant.extra : 'PERFORMANCE'),
    by: ant ? ant.by : (localStorage.getItem('sir_user_name') || ''), at: ant ? ant.at : Date.now(), et: ant ? Date.now() : undefined,
    srv: false   /* v178: ainda não enviado ao servidor */
  };
  /* Notas, classificação e registros continuam no OUTAGE */
  if (ant && typeof setIdentityAlias === 'function')
    setIdentityAlias(makeIdentityRaw('ral', _hfcItem(novo)), makeIdentity('ral', _hfcItem(ant)));
  st.items = st.items.filter(r => r !== ant);
  st.items.push(novo);
  if (st.del) st.del = st.del.filter(x => x !== ticket);   /* v178: reinserido depois de encerrar */
  _hfcWrite(st);
  hfcSincronizar();   /* v178: envia para a equipe */
  return { ok: true, existia: !!ant, ticket };
}
/* v152 — histórico de HFC encerrados (para o relatório gerencial): guarda hora do
   fechamento e se foi dentro do prazo. Guardado 2 anos neste aparelho. */
const LS_HFC_FECHADOS = 'sir_hfc_fechados_v1';
function hfcFechados() { try { return JSON.parse(localStorage.getItem(LS_HFC_FECHADOS) || '[]'); } catch (e) { return []; } }
function _hfcRegistrarFechado(r) {
  try {
    const ab = typeof parseAbertura === 'function' ? parseAbertura(r.abertura) : 0;
    const fim = Date.now();
    const slaH = hfcSlaHoras(r.extra);
    const noPrazo = ab ? (fim - ab) <= slaH * 3600000 : null;
    const lista = hfcFechados();
    lista.push({ ticket: r.ticket, cf: r.cfOrigem || r.cf || '', extra: r.extra || 'PERFORMANCE', ab, fim, slaH, noPrazo });
    const corte = Date.now() - 730 * 86400000;   /* 2 anos */
    localStorage.setItem(LS_HFC_FECHADOS, JSON.stringify(lista.filter(x => (x.fim || 0) > corte).slice(-5000)));
  } catch (e) { window._sirIgnora?.(e, 'hfc:96'); }
}
function encerrarHfc(ticket) {
  const st = _hfcRead(), k = _hfcNorm(ticket);
  const n = st.items.length;
  const alvo = st.items.find(r => _hfcNorm(r.ticket) === k);   /* v152: registra antes de remover */
  st.items = st.items.filter(r => _hfcNorm(r.ticket) !== k);
  if (st.items.length === n) return;
  if (alvo) _hfcRegistrarFechado(alvo);
  st.del = Array.from(new Set([...(st.del || []), k]));   /* v178: encerra para todos */
  _hfcWrite(st);
  hfcSincronizar();
  if (typeof showActionToast === 'function') showActionToast(`OUTAGE ${ticket} encerrado e retirado da tela`, 'success');
  _hfcAtualizarTela();
}

/* ── Janela ── */
function abrirInserirHfc() {
  const ov = _hfcJanela();
  let base = String(appState.currentModalKey || '');
  if (isHfcKey(base)) base = base.slice(HKEY.length);
  const cfSel = ov.querySelector('#hfc-cf');
  if ([...cfSel.options].some(o => o.value === base)) cfSel.value = base;
  ov.querySelector('#hfc-out').value = '';
  ov.querySelector('#hfc-desig').value = '';
  ov.querySelector('#hfc-ab').value = '';
  ov.querySelector('#hfc-ab').placeholder = typeof _mtAgoraTxt === 'function' ? _mtAgoraTxt() : '';
  ov.querySelector('input[name="hfc-tipo"][value="PERFORMANCE"]').checked = true;
  _hfcConferir();
  ov.classList.add('active');
  setTimeout(() => ov.querySelector('#hfc-out').focus(), 60);
}
function fecharInserirHfc() { document.getElementById('hfc-modal')?.classList.remove('active'); }

function _hfcConferir() {
  const ov = document.getElementById('hfc-modal');
  if (!ov) return;
  const t = _hfcNorm(ov.querySelector('#hfc-out').value);
  const ex = t && _hfcRead().items.find(r => _hfcNorm(r.ticket) === t);
  ov.querySelector('.mt-aviso').textContent = ex
    ? `OUTAGE ${t} já está na tela (CF ${ex.cfOrigem}, ${ex.extra}). Ao salvar, as informações são atualizadas; notas, classificação e registros ficam. Campo em branco mantém o valor atual.` : '';
  ov.querySelector('.mt-salvar').textContent = ex ? 'Atualizar OUTAGE' : 'Inserir OUTAGE';
  const tipo = ov.querySelector('input[name="hfc-tipo"]:checked');
  ov.querySelector('.hfc-sla').textContent = `SLA: ${tipo ? HFC_TIPOS[tipo.value] : 6}h`;
}

function _hfcSalvarForm() {
  const ov = document.getElementById('hfc-modal');
  const outage = ov.querySelector('#hfc-out').value;
  const r = salvarHfc({
    outage, cf: ov.querySelector('#hfc-cf').value,
    designacao: ov.querySelector('#hfc-desig').value,
    abertura: ov.querySelector('#hfc-ab').value || (_hfcRead().items.some(x => _hfcNorm(x.ticket) === _hfcNorm(outage)) ? '' : (typeof _mtAgoraTxt === 'function' ? _mtAgoraTxt() : '')),
    tipo: (ov.querySelector('input[name="hfc-tipo"]:checked') || {}).value
  });
  if (r.erro) { ov.querySelector('.mt-aviso').textContent = r.erro; ov.querySelector('#hfc-out').focus(); return; }
  fecharInserirHfc();
  if (typeof showActionToast === 'function')
    showActionToast(r.existia ? `OUTAGE ${r.ticket} atualizado — notas, classificação e registros mantidos` : `OUTAGE ${r.ticket} inserido`, 'success');
  _hfcAtualizarTela();
}

function _hfcJanela() {
  let ov = document.getElementById('hfc-modal');
  if (ov) return ov;
  const cfs = [];
  for (const [rn, grupo] of Object.entries(REGIONS)) for (const cf of Object.keys(grupo)) cfs.push(`<option value="${escapeHtml(cf)}">${escapeHtml(cf)} · ${escapeHtml(rn)}</option>`);
  ov = document.createElement('div');
  ov.className = 'modal-overlay mpe-overlay'; ov.id = 'hfc-modal';
  ov.innerHTML = `<div class="modal-content mpe-box mt-box" role="dialog" aria-modal="true" aria-labelledby="hfc-tit" onclick="event.stopPropagation()">
    <div class="modal-header">
      <div><div class="modal-title" id="hfc-tit">Inserir HFC</div>
      <div class="mpe-sub">Se o OUTAGE já existir, só as informações dele são atualizadas.</div></div>
      <button class="modal-close-btn" onclick="fecharInserirHfc()" aria-label="Fechar">&times;</button>
    </div>
    <form class="mpe-body mt-form" onsubmit="event.preventDefault(); _hfcSalvarForm();">
      <div class="mt-seg" role="radiogroup" aria-label="Tipo de HFC">
        <label><input type="radio" name="hfc-tipo" value="PERFORMANCE" onchange="_hfcConferir()"> Performance · 6h</label>
        <label><input type="radio" name="hfc-tipo" value="INTERRUPÇÃO" onchange="_hfcConferir()"> Interrupção · 4h</label>
      </div>
      <div class="mt-grid">
        <label class="mt-campo"><span>OUTAGE *</span><input id="hfc-out" class="mpe-input" required placeholder="Número do OUTAGE" autocomplete="off" oninput="_hfcConferir()"></label>
        <label class="mt-campo"><span>CF *</span><select id="hfc-cf" class="mpe-input">${cfs.join('')}</select></label>
        <label class="mt-campo"><span>Designação / local</span><input id="hfc-desig" class="mpe-input" autocomplete="off"></label>
        <label class="mt-campo"><span>Abertura</span><input id="hfc-ab" class="mpe-input" autocomplete="off"></label>
      </div>
      <div class="hfc-sla mpe-sub"></div>
      <div class="mt-aviso" aria-live="polite"></div>
      <div class="mpe-acoes">
        <span class="mpe-esp"></span>
        <button type="button" class="mpe-btn" onclick="fecharInserirHfc()">Cancelar</button>
        <button type="submit" class="mpe-btn mpe-btn-pri mt-salvar">Inserir OUTAGE</button>
      </div>
    </form>
  </div>`;
  ov.addEventListener('click', fecharInserirHfc);
  ov.addEventListener('keydown', e => { if (e.key === 'Escape') fecharInserirHfc(); });
  document.body.appendChild(ov);
  return ov;
}

/* Número do OUTAGE na linha/cartão (sem link para o SIR) + botão Encerrar */
/* v180: selo de compartilhamento — ☁ todos veem · ⏳ ainda só neste aparelho · ⚠ o servidor recusou */
function _hfcSeloSrv(item) {
  if (!_hfcSrv()) return '';
  const s = item.hfcSrv;
  if (s === true) return `<span class="hfc-srv hfc-srv-ok" title="Compartilhado: toda a equipe vê este OUTAGE${hfcSincronizar._ok ? ' · conferido às ' + new Date(hfcSincronizar._ok).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) : ''}">☁ equipe</span>`;
  if (s === 'erro') return `<span class="hfc-srv hfc-srv-erro" title="O servidor recusou este OUTAGE (CF ou número inválido). Corrija em Inserir.">⚠ não compartilhado</span>`;
  return `<span class="hfc-srv hfc-srv-pend" title="Ainda só neste aparelho — será enviado à equipe assim que houver conexão">⏳ enviando</span>`;
}
function hfcTicketHTML(item) {
  return `<span class="hfc-out" title="OUTAGE">${escapeHtml(item.ticket)}</span>${_hfcSeloSrv(item)}`
    + `<button type="button" class="manual-badge hfc-encerrar" data-hfc-fim="${escapeHtml(item.ticket)}" title="Encerrar este OUTAGE (sai da tela; as notas ficam guardadas)">Encerrar</button>`;
}

/* ── Célula HFC no card do CF ── */
if (window.SirUI) {
  SirUI.celulaHfc = function ({ cf, valor, chave, titulo }) {
    const c = escapeHtml(cf);
    return `<button class="v2-cell v2-hfc${valor ? '' : ' v2-zero'}" data-hfc-cf="${c}" onclick="${SirUI.abrirLista(chave, true, titulo)}"
              title="HFC ${c}" aria-label="HFC ${c}: ${SirUI.plural(valor, 'OUTAGE', 'OUTAGEs')}">
      <span class="v2-cell-lbl">HFC</span>
      <span class="v2-cell-val animate-num" data-val="${valor}">${valor}</span>
    </button>`;
  };
  const _card = SirUI.cardCF;
  SirUI.cardCF = function (p) {
    const html = _card.apply(this, arguments);
    const cel = SirUI.celulaHfc({ cf: p.cf, valor: hfcCount(p.cf), chave: HKEY + p.cf, titulo: listTitle('hfc', p.cf) });
    /* entra logo depois da célula QUAL */
    return html.replace(/(<button class="v2-cell v2-qual[\s\S]*?<\/button>)/, `$1\n      ${cel}`);
  };
}

/* ── v103: HFC também nos cards de total (Minhas áreas, Total RRE, regiões) ── */
if (window.SirUI && SirUI.cardTotal) {
  const _tot = SirUI.cardTotal;
  SirUI.cardTotal = function (p) {
    const html = _tot.apply(this, arguments);
    const chave = p.chave || '', n = hfcCount(chave), r = escapeHtml(p.rotulo || '');
    const btn = `<button class="v2-kpi-btn v2-kpi-hfc${n ? '' : ' v2-zero'}" data-hfc-cf="${escapeHtml(chave)}" onclick="${SirUI.abrirLista(HKEY + chave, true, listTitle('hfc', chave))}" title="HFC" aria-label="HFC ${r}: ${n}">
        <span class="v2-kpi-type">HFC</span><span class="animate-num" data-val="${n}">${n}</span>
      </button>`;
    return html.replace(/(<button class="v2-kpi-btn v2-kpi-qual"[\s\S]*?<\/button>)/, `$1
      ${btn}`);
  };
}

document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('[data-hfc-fim]');
  if (!b) return;
  e.stopPropagation();
  if (confirm(`Encerrar o OUTAGE ${b.dataset.hfcFim}? Ele sai da tela; as notas ficam guardadas.`)) encerrarHfc(b.dataset.hfcFim);
}, true);

/* ══ v178 — HFC compartilhado com a equipe ═══════════════════════
   O servidor (rota /hfc) guarda os OUTAGEs inseridos por qualquer pessoa.
   - Ao inserir/atualizar/encerrar: grava aqui e envia ao servidor.
   - Sem internet: fica pendente (srv:false / st.del) e é enviado depois.
   - A cada minuto (aba visível) baixa a lista do servidor, que manda.
   - Mudança feita por outra pessoa mantém notas e classificação (apelido de identidade).
   - OUTAGEs já existentes neste aparelho sobem sozinhos na 1ª sincronização. */
const HFC_SYNC_MS = 60000;
function _hfcSrv() {
  return typeof _pushUrl === 'function' && _pushUrl() && typeof _pushKey === 'function' && _pushKey() && location.protocol === 'https:';
}
async function _hfcPost(payload) {
  const r = await fetch(_pushUrl() + '/hfc', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ key: _pushKey(), by: localStorage.getItem('sir_user_name') || '', ...payload })
  });
  let j = {}; try { j = await r.json(); } catch (e) { window._sirIgnora?.(e, 'hfc:post'); }
  if (!r.ok) throw new Error(j.error || ('HTTP ' + r.status));
  return j;
}
const _hfcAssinatura = it => [it.ticket, it.cfOrigem, it.designacao, it.abertura, it.extra].join('|');
let _hfcSyncP = null;
function hfcSincronizar() {
  if (!_hfcSrv()) return Promise.resolve();
  if (_hfcSyncP) { _hfcSyncP.denovo = true; return _hfcSyncP; }
  const p = (async () => {
    /* 1) encerramentos pendentes primeiro, depois inserções/alterações pendentes.
          Cada resultado é aplicado relendo o armazenamento (nada inserido no meio se perde). */
    const ini = _hfcRead();
    for (const t of (ini.del || [])) {
      try {
        await _hfcPost({ op: 'del', ticket: t });
        const cur = _hfcRead(); cur.del = (cur.del || []).filter(x => x !== t); _hfcWrite(cur);
      } catch (e) { if (e.message === 'chave') throw e; window._sirIgnora?.(e, 'hfc:encerrar'); }
    }
    /* v179: todo OUTAGE aberto neste aparelho sobe, qualquer que seja a idade (antes: só 7 dias) */
    for (const r of ini.items.filter(x => x.srv !== true && x.srv !== 'erro')) {
      const assin = _hfcAssinatura(r);
      let marca = true;
      try { await _hfcPost({ op: 'set', item: r }); }
      catch (e) {
        if (e.message === 'chave') throw e;
        if (/^(outage|cf)$/.test(e.message)) {   /* o servidor recusou: não insiste a cada minuto */
          marca = 'erro';
          if (typeof showActionToast === 'function') showActionToast(`OUTAGE ${r.ticket} não foi compartilhado (${e.message === 'cf' ? 'CF inválido' : 'número inválido'})`, 'error');
        } else { window._sirIgnora?.(e, 'hfc:enviar'); continue; }
      }
      const cur = _hfcRead(), it = cur.items.find(x => _hfcNorm(x.ticket) === _hfcNorm(r.ticket));
      if (it && _hfcAssinatura(it) === assin) { it.srv = marca; _hfcWrite(cur); }   /* editado no meio: fica pendente */
    }
    /* 2) a lista do servidor passa a valer */
    const j = await _hfcPost({ op: 'list' });
    const atual = _hfcRead(), del = new Set(atual.del || []);
    const doSrv = (j.itens || []).filter(x => x && x.ticket && !del.has(_hfcNorm(x.ticket))).map(x => ({ ...x, srv: true }));
    /* v182: um OUTAGE só sai deste aparelho se o servidor disser que foi ENCERRADO (e por quem).
       Se ele simplesmente não estiver no servidor, volta a ser enviado — nada some sem motivo. */
    const fimPor = new Map((j.encerrados || []).map(x => [_hfcNorm(x.ticket), x]));
    const pend = [];
    let sumiram = 0;
    for (const r of atual.items) {
      const k = _hfcNorm(r.ticket);
      if (doSrv.some(x => _hfcNorm(x.ticket) === k)) continue;
      const fim = fimPor.get(k);
      if (fim && (fim.fim || 0) >= Math.max(r.et || 0, r.at || 0)) {
        if (r.srv === true && typeof showActionToast === 'function')
          showActionToast(`OUTAGE ${r.ticket} foi encerrado${fim.by ? ' por ' + fim.by : ''}`, 'success');
        continue;
      }
      if (r.srv === true) sumiram++;
      pend.push(r.srv === true ? { ...r, srv: false } : r);
    }
    if (sumiram) setTimeout(hfcSincronizar, 2000);   /* reenvia já o que faltava no servidor */
    /* mantém notas/classificação quando outra pessoa muda CF, designação ou tipo */
    for (const n of doSrv) {
      const ant = atual.items.find(r => _hfcNorm(r.ticket) === _hfcNorm(n.ticket));
      if (ant && _hfcAssinatura(ant) !== _hfcAssinatura(n) && typeof setIdentityAlias === 'function')
        setIdentityAlias(makeIdentityRaw('ral', _hfcItem(n)), makeIdentity('ral', _hfcItem(ant)));
    }
    const assinSrv = it => _hfcAssinatura(it) + '|' + String(it.srv);
    const antes = atual.items.map(assinSrv).sort().join('\n');
    atual.items = doSrv.concat(pend);
    _hfcWrite(atual);
    hfcSincronizar._ok = Date.now(); hfcSincronizar._avisou = false;
    if (atual.items.map(assinSrv).sort().join('\n') !== antes) _hfcAtualizarTela();
  })().catch(e => {
    console.warn('hfc', e);
    if (typeof sirErro === 'function') sirErro(e, 'hfc: compartilhar com a equipe');
    if (!hfcSincronizar._avisou && typeof showActionToast === 'function') {
      hfcSincronizar._avisou = true;
      showActionToast('HFC: não foi possível compartilhar com a equipe agora (' + (e.message === 'chave' ? 'sessão expirada — entre de novo' : e.message) + ')', 'error');
    }
  }).finally(() => {
    const again = p.denovo; _hfcSyncP = null;
    if (again) hfcSincronizar();
  });
  _hfcSyncP = p;
  return p;
}
setTimeout(hfcSincronizar, 1500);
setInterval(() => { if (!document.hidden) hfcSincronizar(); }, HFC_SYNC_MS);
document.addEventListener('visibilitychange', () => { if (!document.hidden) hfcSincronizar(); });

/* v180: ao abrir uma lista HFC, confere na hora com o servidor */
document.addEventListener('click', e => {
  if (e.target.closest && e.target.closest('[data-hfc-cf], .v2-hfc, .v2-kpi-hfc')) setTimeout(hfcSincronizar, 50);
}, true);
;/* ── js/sessao.js ── */
/* ══════════════════════════════════════════════════════════════
   v104 — Sessão e níveis de acesso no painel
   - A porta de entrada (index.html) manda para pages/login.html quem não
     tem sessão válida. Aqui: confere a sessão no servidor a cada 10 min,
     marca o nível na página (html[data-papel]) e esconde o que o nível
     não pode usar. Quem decide de verdade é o servidor.
   - O token da sessão passa a ser a "chave" das rotas do servidor
     (dados, notas, endereços…), com o nível de quem entrou.
   - Menu: nome e nível de quem entrou, "Usuários" (Gestor para cima) e "Sair".
   ══════════════════════════════════════════════════════════════ */

const LS_SESS = 'sir_sess_v1';
const SIR_NIVEIS = { dev: 'Desenvolvedor', gerencia: 'Gerência', gmaster: 'Gestor Master', gestor: 'Gestor', coprede: 'Cop Rede', apoio: 'Apoio técnico' };

function sirSessao() {
  try { const s = JSON.parse(localStorage.getItem(LS_SESS) || 'null'); return s && s.token && s.expira > Date.now() ? s : null; } catch (e) { return null; }
}
function sirUsuario() { const s = sirSessao(); return s ? s.usuario : null; }
/* v146 — "Como quer ser chamado". Fica na conta, no servidor (usuario.chamado; vazio =
   nome completo), e vale em todos os aparelhos. No aparelho fica só qual opção foi
   marcada (sir_chamado_v1) e os nomes já usados, para a pessoa continuar dona das notas antigas. */
const LS_CHAMADO = 'sir_chamado_v1';
function sirChamadoPref() {
  const u = sirUsuario();
  try { const p = JSON.parse(localStorage.getItem(LS_CHAMADO) || 'null'); return p && u && p.email === u.email ? p : null; } catch (e) { return null; }
}
function sirNomeOpcoes(nomeCompleto) {
  const partes = String(nomeCompleto || '').trim().split(/\s+/).filter(Boolean);
  const op = { completo: partes.join(' ') };
  op.primeiro = partes[0] || '';
  op['primeiro-ultimo'] = partes.length > 1 ? partes[0] + ' ' + partes[partes.length - 1] : op.primeiro;
  return op;
}
function _sirChamadoPendente() {
  try { const u = sirUsuario(); const f = JSON.parse(localStorage.getItem('sir_conta_fila_v1') || '[]') || []; const p = u && [...f].reverse().find(x => x.rota === 'eu-alterar' && x.email === u.email && x.corpo && 'chamado' in x.corpo); return p ? p.corpo.chamado : null; } catch (e) { return null; }
}
function sirNomeExibicao() {
  const u = sirUsuario(); if (!u) return '';
  return u.chamado || u.nome || '';
}
function sirMeusNomes() {
  const u = sirUsuario(), p = sirChamadoPref();
  return [...new Set([sirNomeExibicao(), u && u.nome, u && u.chamado, ...(u && Array.isArray(u.nomesAnt) ? u.nomesAnt : []), ...(p && Array.isArray(p.hist) ? p.hist : [])])].filter(Boolean);
}
/* Grava a escolha: devolve o nome que vai aparecer */
function sirSalvarChamado(modo, apelido) {
  const s = sirSessao(); if (!s || !s.usuario) return '';
  const u = s.usuario, ant = sirChamadoPref() || {};
  apelido = String(apelido || '').trim().replace(/\s+/g, ' ').slice(0, 30);
  const nome = modo === 'apelido' ? apelido : (sirNomeOpcoes(u.nome)[modo] || u.nome);
  const chamado = nome === u.nome ? '' : nome;
  const hist = [...new Set([...(ant.hist || []), sirNomeExibicao()].filter(Boolean))].slice(-10);
  try { localStorage.setItem(LS_CHAMADO, JSON.stringify({ email: u.email, modo, apelido: modo === 'apelido' ? apelido : (ant.apelido || ''), hist })); } catch (e) { window._sirIgnora?.(e, 'sessao:53'); }
  u.chamado = chamado;
  try { localStorage.setItem(LS_SESS, JSON.stringify(s)); localStorage.setItem('sir_user_name', sirNomeExibicao()); } catch (e) { window._sirIgnora?.(e, 'sessao:55'); }
  return sirNomeExibicao();
}

function sirNivel() { const u = sirUsuario(); return u ? u.nivel : ''; }
/* v158 — Prévia do desenvolvedor: novidades em teste aparecem só para o nível Desenvolvedor.
   Para liberar a todos, troque SIR_PREVIA_DEV para false. A classe body.sir-previa liga o CSS das novidades. */
const SIR_PREVIA_DEV = true;
function sirPrevia() { return !SIR_PREVIA_DEV || sirNivel() === 'dev'; }
function sirPreviaAplicar() { if (document.body) document.body.classList.toggle('sir-previa', sirPrevia()); }
document.addEventListener('DOMContentLoaded', sirPreviaAplicar);
window.addEventListener('storage', e => { if (!e.key || e.key === LS_SESS) sirPreviaAplicar(); });
/* v165 — A versão backup (endereço …/backup/) abre só para o nível Desenvolvedor.
   Os demais voltam para a versão principal, com a mesma sessão (mesmo site). */
function sirGuardaBackup() {
  if (!/\/backup(\/|$)/.test(location.pathname)) return;
  if (!sirSessao() || sirNivel() === 'dev') return;   /* sem sessão: o fluxo normal manda para o login */
  location.replace(location.pathname.replace(/\/backup(\/.*)?$/, '/'));
}
sirGuardaBackup();
function sirPode(acao) {
  const n = sirNivel();
  const regras = {
    inserirManual: ['dev', 'gerencia', 'gmaster', 'gestor'],
    usuarios:      ['dev', 'gerencia', 'gmaster', 'gestor'],
    tecnico:       ['dev'],                 /* coletor, servidor, chaves, versões */
    editarNotaOutro: ['dev', 'gerencia'],
    telefones:     ['dev', 'gerencia', 'gmaster', 'gestor'],
    relatorioPdf:  ['dev', 'gerencia', 'gmaster', 'gestor'],
  };
  return !!(regras[acao] && regras[acao].includes(n));
}

/* v171: computador compartilhado — sai e apaga tudo o que o SIR guardou neste navegador
   (preferências, notas locais, scripts, históricos, torpedos, cópia dos tickets e cache offline).
   Vale para a principal e a backup, que dividem o mesmo armazenamento. */
/* Avisa o servidor que a sessão acabou (usado por sair e sair-limpar) */
function sirAvisarSaidaServidor(s) {
  if (!s || typeof SIR_PUSH_URL !== 'string') return Promise.resolve();
  return fetch(SIR_PUSH_URL.replace(/\/+$/, '') + '/auth/sair', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token: s.token }), keepalive: true });
}

async function sirSairLimpar() {
  if (!confirm('Sair e apagar TODOS os dados do SIR guardados neste aparelho?\n\nScripts, históricos, torpedos, máscaras, preferências e a cópia dos tickets serão apagados daqui (vale também para a versão principal). O que fica no servidor (conta, notas compartilhadas, lixeira) não muda.\n\nSe quiser guardar algo, exporte o backup antes.')) return;
  const s = sirSessao();
  try { await sirAvisarSaidaServidor(s); } catch (e) { window._sirIgnora?.(e, 'sessao:94'); }
  try { const reg = await navigator.serviceWorker?.getRegistration(); const sub = reg && await reg.pushManager.getSubscription(); if (sub) await sub.unsubscribe(); } catch (e) { window._sirIgnora?.(e, 'sessao:96'); }
  try { localStorage.clear(); } catch (e) { window._sirIgnora?.(e, 'sessao:97'); }
  try { sessionStorage.clear(); } catch (e) { window._sirIgnora?.(e, 'sessao:98'); }
  try { if (typeof DB_NAME === 'string') indexedDB.deleteDatabase(DB_NAME); } catch (e) { window._sirIgnora?.(e, 'sessao:99'); }
  try { if (window.caches) for (const k of await caches.keys()) if (/^sir-/.test(k)) await caches.delete(k); } catch (e) { window._sirIgnora?.(e, 'sessao:100'); }
  location.replace('pages/login.html?sair=1&motivo=limpo');
}

function sirSair(motivo) {
  const s = sirSessao();
  sirAvisarSaidaServidor(s).catch(e => window._sirIgnora?.(e, 'sessao:107'));
  try { localStorage.removeItem(LS_SESS); localStorage.removeItem('sir_auth_v1'); localStorage.removeItem('sir_conta_fila_v1'); localStorage.removeItem('sir_tela_v1'); localStorage.removeItem('sir_tela_v1_bk'); } catch (e) { window._sirIgnora?.(e, 'sessao:109'); }   /* Sair também tira o acesso pela chave */
  location.replace('pages/login.html?sair=1' + (motivo ? '&motivo=' + encodeURIComponent(motivo) : ''));
}

/* Confere no servidor se a sessão continua valendo (bloqueio, troca de nível, saída) */
async function sirConferirSessao() {
  const s = sirSessao();
  if (!s) return sirSair('expirou');   /* v130: entrada só com conta */
  if (!navigator.onLine || typeof SIR_PUSH_URL !== 'string') return;
  try {
    const r = await fetch(SIR_PUSH_URL.replace(/\/+$/, '') + '/auth/eu', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token: s.token }) });
    if (r.status === 401) return sirSair('expirou');
    if (r.ok) {
      const j = await r.json();
      if (typeof j.pendentes === 'number') sirAvisoPendentes(j.pendentes);   /* v132 */
      if (j.usuario) {
        const mudou = j.usuario.nivel !== s.usuario.nivel;
        s.usuario = j.usuario;
        const nPend = _sirNomePendente(); if (nPend) s.usuario.nome = nPend;   /* v123: nome alterado ainda não chegou ao servidor */
        const cPend = _sirChamadoPendente(); if (cPend !== null) s.usuario.chamado = cPend;   /* v146 */
        try { localStorage.setItem(LS_SESS, JSON.stringify(s)); localStorage.setItem('sir_user_name', sirNomeExibicao()); } catch (e) { window._sirIgnora?.(e, 'sessao:129'); }
        sirAplicarNivel();
        sirGuardaBackup();
        if (typeof _mcConferirTermos === 'function') _mcConferirTermos();   /* v130 */
        if (mudou && typeof showActionToast === 'function') showActionToast(`Seu nível de acesso agora é ${SIR_NIVEIS[j.usuario.nivel]}`, 'info');
      }
    }
  } catch (e) { window._sirIgnora?.(e, 'sessao:136'); }
}

/* v123: nome alterado em "Meus dados" que ainda está na fila para o servidor */
function _sirNomePendente() {
  try { const u = sirUsuario(); const f = JSON.parse(localStorage.getItem('sir_conta_fila_v1') || '[]') || []; const p = u && f.find(x => x.rota === 'eu-alterar' && x.email === u.email); return p && p.corpo ? p.corpo.nome : ''; } catch (e) { return ''; }
}

/* ── v132: aviso de cadastros aguardando aprovação (Gestor para cima) ──
   O servidor conta só os cadastros que ESTA pessoa pode aprovar. Aparece uma
   faixa fixa até a pessoa abrir os Pendentes ou fechar; volta se chegar um novo. */
let _sirPend = 0;
function sirAvisoPendentes(n) {
  const antes = _sirPend;
  _sirPend = Math.max(0, n | 0);
  if (antes !== _sirPend) _sirMenuConta();
  let visto = 0; try { visto = +(sessionStorage.getItem('sir_pend_visto') || 0); } catch (e) { window._sirIgnora?.(e, 'sessao:152'); }
  if (_sirPend <= visto) { if (!_sirPend) try { sessionStorage.removeItem('sir_pend_visto'); } catch (e) { window._sirIgnora?.(e, 'sessao:153'); } document.getElementById('pend-aviso')?.remove(); return; }
  let el = document.getElementById('pend-aviso');
  if (!el) {
    el = document.createElement('div');
    el.id = 'pend-aviso'; el.className = 'pend-aviso'; el.setAttribute('role', 'status');
    document.body.appendChild(el);
    el.addEventListener('click', e => {
      const a = e.target.closest('[data-pend]'); if (!a) return;
      try { sessionStorage.setItem('sir_pend_visto', String(_sirPend)); } catch (err) { window._sirIgnora?.(err, 'sessao:161'); }
      el.remove();
      if (a.dataset.pend === 'ver' && typeof abrirUsuarios === 'function') abrirUsuarios('pend');
    });
  }
  el.innerHTML = `<i data-lucide="user-plus" aria-hidden="true"></i>
    <span><b>${_sirPend}</b> ${_sirPend === 1 ? 'cadastro aguardando' : 'cadastros aguardando'} sua aprovação</span>
    <button type="button" class="pend-ver" data-pend="ver">Ver</button>
    <button type="button" class="pend-x" data-pend="x" aria-label="Fechar aviso">&times;</button>`;
  if (typeof lucide !== 'undefined') lucide.createIcons({ nodes: Array.from(el.querySelectorAll('[data-lucide]')) });
}

function sirAplicarNivel() {
  const u = sirUsuario();
  document.documentElement.dataset.papel = u ? u.nivel : '';
  _sirMenuConta();
  if (typeof renderHdrUser === 'function') renderHdrUser();
  document.dispatchEvent(new CustomEvent('sir-nivel-aplicado', { detail: { nivel: u ? u.nivel : '' } }));
}

function _sirIniciais(nome) {
  const p = String(nome || '').trim().split(/\s+/).filter(Boolean);
  return ((p[0]?.[0] || '') + (p.length > 1 ? p[p.length - 1][0] || '' : '')).toUpperCase() || '?';
}

function _sirMenuConta() {
  const body = document.querySelector('#app-menu .app-menu-body');
  if (!body) return;
  let box = document.getElementById('menu-conta');
  if (!box) {
    box = document.createElement('div');
    box.id = 'menu-conta'; box.className = 'menu-conta';
    body.appendChild(box);
  }
  const perfil = document.getElementById('menu-perfil');
  const rodape = document.getElementById('menu-rodape');
  const u = sirUsuario();
  if (!u) {
    if (perfil) { perfil.hidden = true; perfil.innerHTML = ''; }
    box.innerHTML = `<div class="menu-conta-id"><span class="menu-conta-nome">Acesso pela chave antiga</span>
      <span class="menu-conta-ips">Por um tempo. Crie sua conta (convite ou cadastro) para entrar com e-mail, senha e autenticador.</span></div>`;
    if (rodape) {
      rodape.innerHTML = `<button type="button" class="menu-foot-btn menu-foot-login" onclick="location.href='pages/login.html'"><i data-lucide="log-in"></i><span>Entrar com conta</span></button>`;
      if (typeof lucide !== 'undefined') lucide.createIcons({ nodes: Array.from(rodape.querySelectorAll('[data-lucide]')) });
    }
    return;
  }
  const nomeExib = sirNomeExibicao() || u.nome || '';
  const maxR = (u && u.maxRedes) || (sirPode('relatorioPdf') ? 4 : 2);
  if (perfil) {
    perfil.hidden = false;
    perfil.innerHTML = `
      <span class="menu-perfil-av" aria-hidden="true">${escapeHtml(_sirIniciais(nomeExib))}</span>
      <div class="menu-perfil-info" title="${escapeHtml(u.email)}">
        <span class="menu-perfil-nome">${escapeHtml(nomeExib)}</span>
        <div class="menu-perfil-meta">
          <span class="menu-conta-nivel nivel-${escapeHtml(u.nivel)}">${escapeHtml(SIR_NIVEIS[u.nivel] || u.nivel)}</span>
          ${Array.isArray(u.ipsAtivos) ? `<span class="menu-conta-ips" title="Você pode ficar conectado em até ${maxR} aparelhos/redes ao mesmo tempo">${u.ipsAtivos.length || 1}/${maxR} redes</span>` : ''}
        </div>
      </div>`;
  }
  const ehDev = typeof sirNivel === 'function' && sirNivel() === 'dev' && typeof abrirErros === 'function';
  /* Preserva #btn-offline-feed caso já tenha sido movido para dentro do Avançado */
  const offBtn = document.getElementById('btn-offline-feed');
  if (offBtn && box.contains(offBtn)) body.appendChild(offBtn);
  box.innerHTML = `
    ${sirPode('usuarios') ? `<button type="button" class="menu-layout-opt" onclick="closeAppMenu(); abrirUsuarios(_sirPend ? 'pend' : '');"><i data-lucide="users"></i><span>Usuários e acessos</span>${_sirPend ? `<b class="menu-pend" aria-label="${_sirPend} cadastro(s) aguardando aprovação">${_sirPend}</b>` : ''}</button>` : ''}
    <button type="button" class="menu-layout-opt" onclick="closeAppMenu(); abrirMeusDados();"><i data-lucide="user-cog"></i><span>Minha conta</span></button>
    <div class="menu-avancado-wrap">
      <button type="button" class="menu-layout-opt menu-avancado-toggle" id="btn-menu-avancado"
              data-menu-keep-open="true" aria-expanded="false" aria-controls="menu-avancado-sub"
              onclick="typeof toggleAvancadoSubmenu === 'function' && toggleAvancadoSubmenu(this)">
        <i data-lucide="sliders-horizontal"></i><span>Avançado</span><i data-lucide="chevron-down" class="menu-avancado-chev"></i>
      </button>
      <div class="menu-avancado-sub" id="menu-avancado-sub" hidden>
        ${ehDev ? `<button type="button" class="menu-layout-opt menu-avancado-item" onclick="closeAppMenu(); abrirErros();"><i data-lucide="bug"></i><span>Erros deste aparelho</span></button>` : ''}
        <button type="button" class="menu-layout-opt menu-avancado-item menu-item-perigo" onclick="sirSairLimpar()" title="Para computador compartilhado: sai e apaga tudo o que o SIR guardou neste aparelho"><i data-lucide="eraser"></i><span>Sair e apagar dados deste aparelho</span></button>
      </div>
    </div>`;
  if (typeof _moverOfflineParaAvancado === 'function') _moverOfflineParaAvancado();
  if (rodape) {
    rodape.innerHTML = `<button type="button" class="menu-foot-btn" onclick="sirSair()"><i data-lucide="log-out"></i><span>Sair</span></button>`;
    if (typeof lucide !== 'undefined') lucide.createIcons({ nodes: Array.from(rodape.querySelectorAll('[data-lucide]')) });
  }
  if (typeof lucide !== 'undefined') lucide.createIcons({ nodes: Array.from(box.querySelectorAll('[data-lucide]')) });
}

/* O token da sessão vale como chave nas rotas do servidor */
if (typeof _pushKey === 'function') {
  const _chaveAntiga = _pushKey;
  _pushKey = function () { const s = sirSessao(); return s ? s.token : _chaveAntiga(); };   /* eslint-disable-line no-global-assign */
}
/* Desenvolvedor e Gerência podem editar/excluir nota de outra pessoa (o servidor confere) */
if (typeof canManageNote === 'function') {
  const _cmn = canManageNote;
  canManageNote = function (n) { return sirPode('editarNotaOutro') || _cmn(n); };   /* eslint-disable-line no-global-assign */
}

document.addEventListener('DOMContentLoaded', () => {
  const u = sirUsuario();
  if (u && !_sirNomePendente()) { try { localStorage.setItem('sir_user_name', sirNomeExibicao()); } catch (e) { window._sirIgnora?.(e, 'sessao:224'); } }
  sirAplicarNivel();
  /* v105: entrou de um 3º IP e a sessão mais antiga foi encerrada */
  try {
    if (sessionStorage.getItem('sir_aviso_ip')) {
      sessionStorage.removeItem('sir_aviso_ip');
      const maxR = (u && u.maxRedes) || (sirPode('relatorioPdf') ? 4 : 2);
      setTimeout(() => typeof showActionToast === 'function' && showActionToast(`Você pode ficar conectado em até ${maxR} aparelhos/redes ao mesmo tempo: a sessão mais antiga foi encerrada.`, 'info'), 1500);
    }
    /* v214: autenticador trocado pelo gestor → códigos de recuperação antigos sem valor */
    if (sessionStorage.getItem('sir_aviso_recup')) {
      sessionStorage.removeItem('sir_aviso_recup');
      setTimeout(() => typeof showActionToast === 'function' && showActionToast('Autenticador trocado. Gere novos códigos de recuperação em Minha conta → Autenticador.', 'info'), 2500);
    }
  } catch (e) { window._sirIgnora?.(e, 'sessao:232'); }
  /* Coletor, servidor e chaves: só o Desenvolvedor */
  if (typeof openColetor === 'function') {
    const _oc = openColetor;
    openColetor = function () { if (!sirPode('tecnico')) { if (typeof showActionToast === 'function') showActionToast('Só o Desenvolvedor configura o coletor', 'error'); return; } return _oc.apply(this, arguments); };   /* eslint-disable-line no-global-assign */
  }
  sirConferirSessao();
  /* v132: quem aprova cadastros confere a cada 5 min (os demais, a cada 10) */
  setInterval(() => { if (!document.hidden) sirConferirSessao(); }, (sirPode('usuarios') ? 5 : 10) * 60000);   /* v176: pausa com a aba oculta */
  let _sirUltConf = Date.now();
  document.addEventListener('visibilitychange', () => { if (!document.hidden && Date.now() - _sirUltConf > 60000) { _sirUltConf = Date.now(); sirConferirSessao(); } });
  /* Sessão vence (12 h para Apoio/Cop Rede, 96 h de Gestor para cima): volta para o login */
  const s = sirSessao();
  if (s) setTimeout(() => sirSair('expirou'), Math.max(0, s.expira - Date.now()) + 1000);
});
;/* ── js/coprede-areas.js ── */
/* ══════════════════════════════════════════════════════════════
   Monitoramento do Dia — COP REDE (v243)
   - Submenu no menu lateral ("Áreas do Dia") para o perfil COP REDE
     (também visível ao Desenvolvedor para conferência).
   - A cada novo login (ou novo dia) do perfil COP REDE, abre
     automaticamente o seletor para escolher quantas áreas quiser
     monitorar no dia e sincroniza as notificações (app + Web Push).
   ══════════════════════════════════════════════════════════════ */
(function (global) {
  'use strict';

  const LS_CONFIRMED = 'sir_coprede_dia_conf_v1';
  let _prevFocus = null;

  function _nivel() {
    return typeof sirNivel === 'function' ? sirNivel() : '';
  }
  function _ehCopRede() {
    return _nivel() === 'coprede';
  }
  function _podeVerSubmenu() {
    const n = _nivel();
    return n === 'coprede' || n === 'dev';
  }
  function _hojeIso() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }
  function _sessToken() {
    try {
      const s = typeof sirSessao === 'function' ? sirSessao() : null;
      return (s && s.token) ? String(s.token) : '';
    } catch (e) {
      window._sirIgnora?.(e, 'coprede:tok');
      return '';
    }
  }
  function _jaConfirmouHoje() {
    try {
      const raw = JSON.parse(localStorage.getItem(LS_CONFIRMED) || 'null');
      const tok = _sessToken();
      if (!raw || raw.dia !== _hojeIso()) return false;
      if (tok && raw.tok !== tok) return false;
      return true;
    } catch (e) {
      return false;
    }
  }
  function _marcarConfirmado() {
    try {
      localStorage.setItem(LS_CONFIRMED, JSON.stringify({ dia: _hojeIso(), tok: _sessToken(), at: Date.now() }));
    } catch (e) {
      window._sirIgnora?.(e, 'coprede:save');
    }
  }
  function _esc(s) {
    return String(s || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  }
  function _areasAtuais() {
    return typeof getUserSavedAreas === 'function' ? getUserSavedAreas().slice() : [];
  }

  /* ── Submenu no menu lateral ── */
  function _atualizarSubmenu() {
    const wrap = document.getElementById('coprede-submenu-wrap');
    if (!wrap) return;
    const areas = _areasAtuais();
    const badge = wrap.querySelector('#coprede-sub-count');
    if (badge) badge.textContent = areas.length ? `${areas.length} ${areas.length === 1 ? 'área' : 'áreas'}` : 'Escolher';
    const chips = wrap.querySelector('#coprede-sub-chips');
    if (chips) {
      chips.innerHTML = areas.length
        ? areas.map(cf => `<span class="cpr-chip">${_esc(cf)}</span>`).join('')
        : '<span class="cpr-chip-empty">Nenhuma área escolhida hoje.</span>';
    }
    const ntEl = wrap.querySelector('#coprede-sub-nt');
    if (ntEl) {
      const ok = typeof Notification !== 'undefined' && Notification.permission === 'granted';
      ntEl.textContent = ok ? 'Notificações ativas para estas áreas' : 'Ative as notificações ao escolher as áreas';
      ntEl.classList.toggle('is-on', ok);
    }
  }

  function _injetarSubmenu() {
    if (!_podeVerSubmenu()) return;
    if (document.getElementById('coprede-submenu-wrap')) { _atualizarSubmenu(); return; }
    const menuBody = document.querySelector('#app-menu .app-menu-body');
    if (!menuBody) return;

    const wrap = document.createElement('div');
    wrap.id = 'coprede-submenu-wrap';
    wrap.className = 'cpr-submenu-wrap';
    wrap.innerHTML = `
      <button type="button" class="cpr-submenu-toggle" id="btn-coprede-submenu" data-menu-keep-open="true" aria-expanded="false" aria-controls="coprede-submenu-body">
        <span class="cpr-sub-left">
          <span class="cpr-sub-dot" aria-hidden="true"></span>
          <span>Monitoramento do Dia</span>
        </span>
        <span class="cpr-sub-badge" id="coprede-sub-count">Escolher</span>
      </button>
      <div class="cpr-submenu-body" id="coprede-submenu-body" hidden>
        <div class="cpr-sub-chips" id="coprede-sub-chips"></div>
        <div class="cpr-sub-nt" id="coprede-sub-nt"></div>
        <button type="button" class="cpr-sub-btn" id="btn-coprede-open">Escolher áreas de hoje</button>
      </div>`;

    const firstGroup = menuBody.querySelector('.header-left');
    if (firstGroup && firstGroup.nextSibling) menuBody.insertBefore(wrap, firstGroup.nextSibling);
    else menuBody.appendChild(wrap);

    const toggle = wrap.querySelector('#btn-coprede-submenu');
    const body = wrap.querySelector('#coprede-submenu-body');
    toggle.addEventListener('click', () => {
      const open = body.hidden;
      body.hidden = !open;
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (open) _atualizarSubmenu();
    });
    wrap.querySelector('#btn-coprede-open').addEventListener('click', () => {
      if (typeof closeAppMenu === 'function') closeAppMenu();
      openCopRedeAreas(false);
    });
    _atualizarSubmenu();
  }

  /* ── Modal de seleção de áreas do dia ── */
  function _buildModal() {
    let ov = document.getElementById('coprede-areas-modal');
    if (ov) return ov;
    ov = document.createElement('div');
    ov.id = 'coprede-areas-modal';
    ov.className = 'modal-overlay';
    ov.innerHTML = `
      <div class="modal-content cpr-modal-content" role="dialog" aria-modal="true" aria-labelledby="cpr-modal-title">
        <div class="modal-header">
          <div>
            <div class="modal-title" id="cpr-modal-title">Monitoramento do Dia — COP REDE</div>
            <div class="cpr-modal-sub">Escolha quantas áreas vai monitorar hoje. As notificações de novas RAL e REC irão para essas áreas.</div>
          </div>
          <div class="modal-tools">
            <button type="button" class="modal-close-btn" id="cpr-close-btn" aria-label="Fechar">&times;</button>
          </div>
        </div>
        <div class="cpr-modal-body">
          <div class="cpr-toolbar">
            <span class="cpr-sel-count" id="cpr-sel-count" aria-live="polite">0 áreas selecionadas</span>
            <div class="cpr-toolbar-acts">
              <button type="button" class="cpr-act-btn" id="cpr-all-btn">Selecionar todas</button>
              <button type="button" class="cpr-act-btn" id="cpr-clear-btn">Limpar</button>
            </div>
          </div>
          <div class="cpr-regions" id="cpr-regions"></div>
          <div class="cpr-notify-box" id="cpr-notify-box"></div>
        </div>
        <div class="cpr-modal-foot">
          <button type="button" class="cpr-btn-sec" id="cpr-cancel-btn">Depois</button>
          <button type="button" class="cpr-btn-prim" id="cpr-confirm-btn">Confirmar áreas do dia</button>
        </div>
      </div>`;
    document.body.appendChild(ov);

    ov.addEventListener('click', e => { if (e.target === ov) closeCopRedeAreas(); });
    ov.querySelector('#cpr-close-btn').addEventListener('click', closeCopRedeAreas);
    ov.querySelector('#cpr-cancel-btn').addEventListener('click', closeCopRedeAreas);
    ov.querySelector('#cpr-all-btn').addEventListener('click', () => {
      ov.querySelectorAll('.cpr-cf-cb').forEach(cb => { cb.checked = true; });
      _syncCounter();
    });
    ov.querySelector('#cpr-clear-btn').addEventListener('click', () => {
      ov.querySelectorAll('.cpr-cf-cb').forEach(cb => { cb.checked = false; });
      _syncCounter();
    });
    ov.querySelector('#cpr-confirm-btn').addEventListener('click', _confirmarAreas);
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && ov.classList.contains('active')) closeCopRedeAreas();
    });
    return ov;
  }

  function _syncCounter() {
    const ov = document.getElementById('coprede-areas-modal');
    if (!ov) return;
    const n = ov.querySelectorAll('.cpr-cf-cb:checked').length;
    const el = ov.querySelector('#cpr-sel-count');
    if (el) el.textContent = n === 1 ? '1 área selecionada' : `${n} áreas selecionadas`;
    ov.querySelectorAll('.cpr-reg-block').forEach(blk => {
      const cbs = Array.from(blk.querySelectorAll('.cpr-cf-cb'));
      const btn = blk.querySelector('.cpr-reg-toggle');
      if (btn && cbs.length) btn.textContent = cbs.every(c => c.checked) ? 'Desmarcar' : 'Todas';
    });
  }

  function _renderModalContent(ov) {
    const atuais = new Set(_areasAtuais());
    const regWrap = ov.querySelector('#cpr-regions');
    let html = '';
    for (const reg of Object.keys(REGIONS || {})) {
      const cfs = Object.keys(REGIONS[reg] || {});
      const allSel = cfs.length > 0 && cfs.every(cf => atuais.has(cf));
      html += `
        <div class="cpr-reg-block" data-reg="${_esc(reg)}">
          <div class="cpr-reg-hd">
            <span class="cpr-reg-name">${_esc(reg)}</span>
            <button type="button" class="cpr-reg-toggle" data-reg="${_esc(reg)}">${allSel ? 'Desmarcar' : 'Todas'}</button>
          </div>
          <div class="cpr-reg-grid">`;
      for (const cf of cfs) {
        const nome = (typeof CF_NAMES !== 'undefined' && CF_NAMES[cf]) ? CF_NAMES[cf] : '';
        html += `
            <label class="cpr-cf-item">
              <input type="checkbox" class="cpr-cf-cb" value="${_esc(cf)}" ${atuais.has(cf) ? 'checked' : ''}>
              <span class="cpr-cf-code">${_esc(cf)}</span>
              ${nome ? `<span class="cpr-cf-name">${_esc(nome)}</span>` : ''}
            </label>`;
      }
      html += '</div></div>';
    }
    regWrap.innerHTML = html;

    regWrap.querySelectorAll('.cpr-cf-cb').forEach(cb => cb.addEventListener('change', _syncCounter));
    regWrap.querySelectorAll('.cpr-reg-toggle').forEach(btn => {
      btn.addEventListener('click', () => {
        const blk = btn.closest('.cpr-reg-block');
        if (!blk) return;
        const cbs = Array.from(blk.querySelectorAll('.cpr-cf-cb'));
        const all = cbs.every(c => c.checked);
        cbs.forEach(c => { c.checked = !all; });
        _syncCounter();
      });
    });

    const ntBox = ov.querySelector('#cpr-notify-box');
    const perm = typeof Notification !== 'undefined' ? Notification.permission : 'denied';
    if (perm === 'granted') {
      ntBox.innerHTML = '<span class="cpr-nt-ok">🔔 Notificações ativas — você receberá alertas automáticos para todas as áreas marcadas.</span>';
    } else if (perm === 'default') {
      ntBox.innerHTML = '<label class="cpr-nt-chk"><input type="checkbox" id="cpr-chk-notify" checked><span>🔔 Ativar notificações automáticas para as áreas selecionadas</span></label>';
    } else {
      ntBox.innerHTML = '<span class="cpr-nt-warn">⚠️ Notificações bloqueadas no navegador. Libere nas permissões do site para receber alertas das suas áreas.</span>';
    }
    _syncCounter();
  }

  async function _confirmarAreas() {
    const ov = document.getElementById('coprede-areas-modal');
    if (!ov) return;
    const selecionadas = Array.from(ov.querySelectorAll('.cpr-cf-cb:checked')).map(cb => cb.value);
    if (!selecionadas.length) {
      if (typeof showActionToast === 'function') showActionToast('Selecione pelo menos 1 área para monitorar hoje.', 'error');
      return;
    }

    const querNotif = !!ov.querySelector('#cpr-chk-notify')?.checked;

    /* Atualiza estado global de Minhas Áreas (mesma base usada pelo painel e notificações) */
    if (typeof userSavedAreas !== 'undefined') userSavedAreas = selecionadas;
    try { localStorage.setItem('sir_minhas_areas', JSON.stringify(selecionadas)); } catch (e) { window._sirIgnora?.(e, 'coprede:ls'); }
    if (typeof SirStore !== 'undefined' && typeof SirStore.set === 'function') SirStore.set('scope', 'mine');
    if (typeof renderSelectedCfTags === 'function') renderSelectedCfTags();

    _marcarConfirmado();
    closeCopRedeAreas();
    _atualizarSubmenu();

    /* Sincroniza notificações (Web Push + permissão) com as áreas escolhidas */
    try {
      if (querNotif && typeof Notification !== 'undefined' && Notification.permission === 'default') {
        const perm = await Notification.requestPermission();
        if (perm === 'granted' && typeof syncPushSubscription === 'function') {
          await syncPushSubscription({ interactive: true, test: true });
        }
      } else if (typeof syncPushSubscription === 'function') {
        await syncPushSubscription();
      }
    } catch (e) {
      window._sirIgnora?.(e, 'coprede:push');
    }

    if (typeof resetForReload === 'function') resetForReload();
    if (typeof loadAll === 'function') loadAll(selecionadas);
    if (typeof showActionToast === 'function') {
      showActionToast(`Monitorando ${selecionadas.length} ${selecionadas.length === 1 ? 'área' : 'áreas'} hoje com notificações ativas.`, 'success');
    }
  }

  function openCopRedeAreas(autoOpen) {
    const ov = _buildModal();
    _prevFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    _renderModalContent(ov);
    const cancelBtn = ov.querySelector('#cpr-cancel-btn');
    if (cancelBtn) cancelBtn.textContent = autoOpen ? 'Manter atuais' : 'Fechar';
    ov.classList.add('active');
    ov.querySelector('#cpr-confirm-btn')?.focus();
  }

  function closeCopRedeAreas() {
    const ov = document.getElementById('coprede-areas-modal');
    if (ov) ov.classList.remove('active');
    if (_prevFocus && document.contains(_prevFocus)) _prevFocus.focus();
    _prevFocus = null;
  }

  global.openCopRedeAreas = openCopRedeAreas;
  global.closeCopRedeAreas = closeCopRedeAreas;

  document.addEventListener('DOMContentLoaded', () => {
    _injetarSubmenu();
    /* Toda vez que o COP REDE logar no painel (nova sessão ou novo dia), abre o seletor */
    if (_ehCopRede() && !_jaConfirmouHoje()) {
      setTimeout(() => openCopRedeAreas(true), 900);
    }
  });
})(window);
;/* ── js/minha-conta.js ── */
/* ══════════════════════════════════════════════════════════════
   v123 — Nome do usuário no cabeçalho + "Meus dados" (LGPD)
   - Visualizar: nome, e-mail, nível, áreas, redes e o que está guardado
     neste aparelho.
   - Alterar: nome exibido (vale na hora, sem internet; o servidor é
     avisado quando houver conexão).
   - Excluir: apagar os dados deste aparelho e/ou pedir a exclusão da conta.
   Offline first: tudo que precisa do servidor fica numa fila no aparelho
   e é enviado sozinho quando a conexão volta.
   v130 — "Minha conta": mostra tudo o que o servidor guarda sobre a pessoa
   (sem senha nem segredo do autenticador), baixa uma cópia, revoga acessos
   (sessões em outros aparelhos, notificações, chave antiga) e pede o aceite
   dos Termos de Uso e Privacidade quando a versão muda.
   ══════════════════════════════════════════════════════════════ */

const SIR_TERMOS_VERSAO = '2026-12-03.2';   /* igual a TERMOS_VERSAO no servidor (worker/src/auth.js) */
const _mc = { srv: null, erro: '', carregando: false };

async function _mcApi(rota, corpo = {}) {
  const s = typeof sirSessao === 'function' ? sirSessao() : null;
  if (!s || typeof SIR_PUSH_URL !== 'string') throw new Error('Entre com sua conta');
  const r = await fetch(SIR_PUSH_URL.replace(/\/+$/, '') + '/auth/' + rota, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...corpo, token: s.token }) });
  let j = {}; try { j = await r.json(); } catch (e) { window._sirIgnora?.(e, 'minha-conta:23'); }
  if (r.status === 401) { if (typeof sirSair === 'function') sirSair('expirou'); throw new Error('Sessão encerrada'); }
  if (!r.ok) throw new Error(j.error === 'rota' ? 'Servidor ainda não atualizado' : (j.error || 'Falha ' + r.status));
  return j;
}

const LS_CONTA_FILA = 'sir_conta_fila_v1';

function _mcUser() { return typeof sirUsuario === 'function' ? sirUsuario() : null; }
function _mcNome() {
  const u = _mcUser();
  let n = '';
  try { n = localStorage.getItem('sir_user_name') || ''; } catch (e) { window._sirIgnora?.(e, 'minha-conta:35'); }
  return n || (u && u.nome) || '';
}
const _mcToast = (t, tipo = 'success') => typeof showActionToast === 'function' && showActionToast(t, tipo);
const _mcEsc = s => (typeof escapeHtml === 'function' ? escapeHtml(s) : String(s ?? ''));

/* ── Cabeçalho ── */
function renderHdrUser() {
  const bar = document.querySelector('header .app-bar');
  if (!bar) return;
  let b = document.getElementById('hdr-user');
  if (!b) {
    b = document.createElement('button');
    b.type = 'button'; b.id = 'hdr-user'; b.className = 'hdr-user';
    b.addEventListener('click', abrirMeusDados);
    bar.appendChild(b);
  }
  const u = _mcUser(), nome = _mcNome();
  const nivel = u && typeof SIR_NIVEIS !== 'undefined' ? (SIR_NIVEIS[u.nivel] || '') : '';
  const ini = (nome || '?').trim().split(/\s+/).slice(0, 2).map(p => p[0] || '').join('').toUpperCase() || '?';
  b.innerHTML = `<span class="hdr-user-av" aria-hidden="true">${_mcEsc(ini)}</span>
    <span class="hdr-user-txt"><span class="hdr-user-nome">${_mcEsc(nome || 'Definir nome')}</span>${nivel ? `<span class="hdr-user-nivel">${_mcEsc(nivel)}</span>` : ''}</span>`;
  b.title = 'Minha conta — ver, baixar, alterar ou excluir meus dados';
  b.setAttribute('aria-label', `Minha conta de ${nome || 'usuário sem nome'}`);
}

/* ── Fila de pedidos ao servidor (offline first) ── */
function _mcFila() { try { return JSON.parse(localStorage.getItem(LS_CONTA_FILA) || '[]') || []; } catch (e) { return []; } }
function _mcFilaSalvar(f) { try { f.length ? localStorage.setItem(LS_CONTA_FILA, JSON.stringify(f)) : localStorage.removeItem(LS_CONTA_FILA); } catch (e) { window._sirIgnora?.(e, 'minha-conta:63'); } }
function _mcEnfileirar(rota, corpo) {
  const u = _mcUser(); if (!u) return;
  const fila = _mcFila(), mesmo = x => x.rota === rota && x.email === u.email;
  const ant = rota === 'eu-alterar' ? fila.find(mesmo) : null;   /* v146: nome e "como ser chamado" no mesmo pedido */
  const f = fila.filter(x => !mesmo(x));   /* vale só o pedido mais recente de cada tipo */
  f.push({ rota, corpo: ant ? { ...ant.corpo, ...corpo } : corpo, email: u.email, at: Date.now() });
  _mcFilaSalvar(f);
  _mcEnviarFila();
}
let _mcEnviando = false;
async function _mcEnviarFila() {
  const s = typeof sirSessao === 'function' ? sirSessao() : null;
  if (_mcEnviando || !s || !s.usuario || !navigator.onLine || typeof SIR_PUSH_URL !== 'string') return;
  _mcEnviando = true;
  const base = SIR_PUSH_URL.replace(/\/+$/, '');
  const feitos = [];
  try {
    /* só pedidos da conta que está conectada agora */
    for (const p of _mcFila().filter(x => x.email === s.usuario.email)) {
      try {
        const r = await fetch(`${base}/auth/${p.rota}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...p.corpo, token: s.token }) });
        if (r.status === 401) break;
        if (!r.ok) continue;   /* servidor ainda não aceita (ex.: rota não publicada) → tenta de novo depois */
        feitos.push(p.at + p.rota);
        if (p.rota === 'eu-excluir') { _mcFilaSalvar([]); _mcToast('Conta excluída no servidor'); setTimeout(() => typeof sirSair === 'function' && sirSair(), 1200); return; }
      } catch (e) { window._sirIgnora?.(e, 'minha-conta:89'); }
    }
    /* relê a fila: o que foi pedido durante o envio não se perde */
    _mcFilaSalvar(_mcFila().filter(x => !feitos.includes(x.at + x.rota)));
  } finally { _mcEnviando = false; }
}

/* ── Janela "Meus dados" ── */
function _mcGuardados() {
  const out = [];
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (!/^sir_/.test(k)) continue;
      out.push({ k, b: (localStorage.getItem(k) || '').length });
    }
  } catch (e) { window._sirIgnora?.(e, 'minha-conta:105'); }
  return out.sort((a, b) => b.b - a.b);
}
const _mcKB = b => b > 1024 ? (b / 1024).toFixed(1).replace('.', ',') + ' KB' : b + ' B';

function abrirMeusDados() {
  let ov = document.getElementById('meus-dados-modal');
  if (!ov) {
    ov = document.createElement('div');
    ov.className = 'modal-overlay'; ov.id = 'meus-dados-modal';
    ov.addEventListener('click', fecharMeusDados);
    ov.addEventListener('keydown', e => { if (e.key === 'Escape') fecharMeusDados(); });
    document.body.appendChild(ov);
  }
  _mcRender();
  ov.classList.add('active');
  setTimeout(() => ov.querySelector('.modal-close-btn')?.focus(), 50);
  if (_mcUser() && navigator.onLine) _mcCarregarServidor();
}

async function _mcCarregarServidor() {
  _mc.carregando = true; _mc.erro = '';
  try { _mc.srv = (await _mcApi('eu-dados')).dados; }
  catch (e) { _mc.erro = e.message; }
  _mc.carregando = false;
  if (document.getElementById('meus-dados-modal')?.classList.contains('active')) _mcRender();
}

function _mcRender() {
  const ov = document.getElementById('meus-dados-modal'); if (!ov) return;
  const u = _mcUser(), nome = _mcNome(), loc = _mcGuardados(), fila = _mcFila(), srv = _mc.srv;
  const totalB = loc.reduce((a, x) => a + x.b, 0);
  const quando = ms => ms ? new Date(ms).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }).replace(',', '') : '—';
  const linha = (rot, val) => `<div class="md-row"><dt>${rot}</dt><dd>${val}</dd></div>`;
  const nivelTxt = u ? ((typeof SIR_NIVEIS !== 'undefined' && SIR_NIVEIS[u.nivel]) || u.nivel || '—') : '';
  const sessoes = srv ? srv.sessoes || [] : [];
  const outras = sessoes.filter(x => !x.esta).length;
  const temPush = typeof pushActive === 'function' && pushActive();
  let chaveAntiga = false; try { chaveAntiga = localStorage.getItem('sir_auth_v1') === 'granted'; } catch (e) { window._sirIgnora?.(e, 'minha-conta:143'); }
  ov.innerHTML = `<div class="modal-content md-box" role="dialog" aria-modal="true" aria-labelledby="md-tit" onclick="event.stopPropagation()">
    <div class="modal-header">
      <div class="modal-title" id="md-tit">Minha conta</div>
      <button class="modal-close-btn" onclick="fecharMeusDados()" aria-label="Fechar">&times;</button>
    </div>
    <div class="md-body">
      <section class="md-sec">
        <h3 class="md-h">Meus dados</h3>
        <dl class="md-dl">
          ${linha('Nome', _mcEsc(nome || '—'))}
          ${u ? linha('E-mail', _mcEsc(u.email || '—')) : ''}
          ${u ? linha('Nível', _mcEsc(nivelTxt)) : ''}
          ${u && Array.isArray(u.areas) && u.areas.length ? linha(u.areas.length > 1 ? 'Áreas' : 'Área', _mcEsc(u.areas.join(', '))) : ''}
          ${u && u.aprovadoPor ? linha('Aprovado por', _mcEsc(u.aprovadoPor)) : ''}
          ${u ? linha('Conta criada', quando(u.criado)) : ''}
          ${srv && srv.termosAceitos ? linha('Termos aceitos', `versão ${_mcEsc(srv.termosAceitos.v)} em ${quando(srv.termosAceitos.at)}`) : ''}
          ${linha('Neste aparelho', `${loc.length} itens · ${_mcKB(totalB)}`)}
        </dl>
        ${srv ? `<details class="md-det"><summary>O que o servidor guarda sobre mim</summary>
          <ul class="md-lista">${(srv.guardadoNoServidor || []).map(t => `<li>${_mcEsc(t)}</li>`).join('')}</ul>
          <p class="md-nota">A senha e o segredo do autenticador nunca saem do servidor — nem o Desenvolvedor consegue vê-los.</p></details>`
          : `<p class="md-nota" role="status">${_mc.carregando ? 'Buscando os dados no servidor…' : _mc.erro ? 'Servidor: ' + _mcEsc(_mc.erro) : u ? 'Sem conexão — os dados do servidor aparecem quando a internet voltar.' : ''}</p>`}
        <details class="md-det"><summary>Ver o que está guardado neste aparelho</summary>
          <ul class="md-lista">${loc.map(x => `<li><code>${_mcEsc(x.k)}</code><span>${_mcKB(x.b)}</span></li>`).join('') || '<li>Nada guardado</li>'}</ul>
        </details>
        <div class="md-inline">
          ${u ? '<button type="button" class="md-btn" onclick="baixarMeusDados()">Baixar meus dados</button>' : ''}
          ${typeof exportBackup === 'function' ? '<button type="button" class="md-btn" onclick="exportBackup()">Backup das preferências (com senha)</button>' : ''}
        </div>
        <p class="md-nota"><a href="pages/termos.html" target="_blank" rel="noopener">Termos de Uso e Privacidade</a></p>
      </section>

      <section class="md-sec">
        <h3 class="md-h">Alterar</h3>
        ${u ? _mcChamadoHTML(u) : ''}
        <label class="md-lbl" for="md-nome">${u ? 'Nome completo (cadastro)' : 'Nome exibido (notas, eventos e cabeçalho)'}</label>
        <div class="md-inline">
          <input id="md-nome" class="md-inp" type="text" maxlength="60" autocomplete="name" value="${_mcEsc(u ? u.nome : nome)}">
          <button type="button" class="md-btn md-pri" onclick="salvarMeuNome()">Salvar</button>
        </div>
        <p class="md-nota">E-mail, nível e área são alterados pelo seu gestor imediato ou acima.</p>
        ${u && ['gmaster', 'gerencia', 'dev'].includes(u.nivel) && typeof abrirUsuarios === 'function' ? '<button type="button" class="md-btn" onclick="fecharMeusDados(); abrirUsuarios(\'gerenciar\')">Gerenciar usuários (níveis e áreas)</button>' : ''}
      </section>

      <section class="md-sec">
        <h3 class="md-h">Acessos</h3>
        ${u ? `<p class="md-nota">${srv ? `Sessões abertas: ${sessoes.length || 1} (${outras} em outros aparelhos)` : ''}</p>
        ${sessoes.length ? `<ul class="md-lista">${sessoes.map(x => `<li><span>${x.esta ? '<b>Este aparelho</b>' : 'Outro aparelho'} · rede ${_mcEsc(x.rede)}</span><span>${quando(x.inicio)}</span></li>`).join('')}</ul>` : ''}
        <div class="md-inline">
          <button type="button" class="md-btn" onclick="revogarSessoes(false)"${srv && !outras ? ' disabled' : ''}>Encerrar outros aparelhos</button>
          <button type="button" class="md-btn md-del" onclick="revogarSessoes(true)">Sair de todos os aparelhos</button>
        </div>` : ''}
        <div class="md-inline">
          <button type="button" class="md-btn" onclick="revogarNotificacoes()"${temPush || (typeof notifyEnabled === 'function' && notifyEnabled()) ? '' : ' disabled'}>Desligar notificações neste aparelho</button>
          ${chaveAntiga ? '<button type="button" class="md-btn" onclick="revogarChaveAntiga()">Remover a chave antiga deste aparelho</button>' : ''}
        </div>
        <p class="md-nota">Permissões do navegador (notificações, área de transferência) podem ser retiradas também no cadeado ao lado do endereço do site.</p>
      </section>

      ${u ? _mcAvisosHTML(u, quando) : ''}

      ${u ? _mcAutenticadorHTML(u, quando) : ''}

      <section class="md-sec md-perigo">
        <h3 class="md-h">Excluir</h3>
        <button type="button" class="md-btn md-del" onclick="apagarDadosAparelho()">Apagar dados deste aparelho</button>
        ${u ? '<button type="button" class="md-btn md-del" onclick="excluirMinhaConta()">Excluir minha conta</button>' : ''}
        <p class="md-nota">Apagar os dados do aparelho remove notas locais, preferências e cópias offline e encerra o acesso neste aparelho. Excluir a conta apaga do servidor seu nome, e-mail, área, senha cifrada e autenticador.</p>
      </section>
      ${fila.length ? `<p class="md-nota md-fila" role="status">${fila.length} pedido(s) aguardando envio ao servidor.</p>` : ''}
    </div>
  </div>`;
  ov.querySelector('#md-nome')?.addEventListener('keydown', e => { if (e.key === 'Enter') salvarMeuNome(); });
  if (typeof _mc2Ligar === 'function') _mc2Ligar();
  const fs = ov.querySelector('#md-chamado');
  if (fs) {
    const apl = fs.querySelector('#md-apelido');
    fs.addEventListener('change', e => { if (e.target.value === 'apelido') apl.focus(); });
    apl.addEventListener('focus', () => { fs.querySelector('input[value="apelido"]').checked = true; });   /* digitar o apelido já marca a opção */
    apl.addEventListener('keydown', e => { if (e.key === 'Enter') salvarComoChamado(); });
  }
}

/* v253 — Avisos: nota nova na área (Gestor para cima) e ticket em VALIDAR (Cop Rede).
   Cada um pode ser desligado; "Silenciar" pausa os dois até a hora escolhida. */
function _mcAvisos(u) {
  const a = (u && u.avisos) || {};
  return { notas: a.notas !== false, validar: a.validar !== false, silencioAte: a.silencioAte > Date.now() ? a.silencioAte : 0 };
}
function _mcAvisosHTML(u, quando) {
  const gestor = ['gestor', 'gmaster', 'gerencia', 'dev'].includes(u.nivel), cr = u.nivel === 'coprede' || u.nivel === 'dev';
  if (!gestor && !cr) return '';
  const a = _mcAvisos(u);
  const chk = (k, rot, dica) => `<label class="md-aviso"><input type="checkbox" ${a[k] ? 'checked' : ''} data-aviso="${k}">
      <span><b>${rot}</b><small>${dica}</small></span></label>`;
  return `<section class="md-sec">
    <h3 class="md-h">Avisos</h3>
    ${gestor ? chk('notas', 'Nota nova nas minhas áreas', 'Quando alguém insere uma nota em ticket da sua área') : ''}
    ${cr ? chk('validar', 'Ticket marcado VALIDAR', 'Quando um ticket das áreas que você monitora passa para VALIDAR') : ''}
    ${a.silencioAte
      ? `<p class="md-nota" role="status">🔕 Silenciado até ${quando(a.silencioAte)}</p>
         <div class="md-inline"><button type="button" class="md-btn md-pri" data-silenciar="0">Retomar avisos agora</button></div>`
      : `<p class="md-nota">Silenciar por um tempo:</p>
         <div class="md-inline">
           <button type="button" class="md-btn" data-silenciar="1">1 h</button>
           <button type="button" class="md-btn" data-silenciar="4">4 h</button>
           <button type="button" class="md-btn" data-silenciar="8">8 h</button>
           <button type="button" class="md-btn" data-silenciar="amanha">Até amanhã 07:00</button>
         </div>`}
    <p class="md-nota">Vale para todos os seus aparelhos. As notificações de RAL/REC novas continuam como estão neste aparelho.</p>
  </section>`;
}
async function salvarAvisos(mud) {
  const u = _mcUser(); if (!u) return;
  const atual = _mcAvisos(u), novo = { ...atual, ...mud };
  try {
    const j = await _mcApi('eu-avisos', { avisos: novo });
    if (j.usuario) _mcSalvarUsuario(j.usuario);
    else _mcSalvarUsuario({ ...u, avisos: j.avisos || novo });
    if (typeof showActionToast === 'function') showActionToast(novo.silencioAte ? 'Avisos silenciados' : 'Avisos atualizados', 'success');
  } catch (e) {
    if (typeof showActionToast === 'function') showActionToast('Não consegui salvar: ' + e.message, 'error');
  }
  _mcRender();
}
/* cliques da seção Avisos (sem onclick embutido) */
document.addEventListener('change', e => {
  const c = e.target.closest && e.target.closest('#meus-dados-modal [data-aviso]');
  if (c) salvarAvisos({ [c.dataset.aviso]: c.checked });
});
document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('#meus-dados-modal [data-silenciar]');
  if (!b) return;
  const v = b.dataset.silenciar;
  if (v === '0') salvarAvisos({ silencioAte: 0 }); else silenciarAvisos(v === 'amanha' ? 'amanha' : Number(v));
});
function silenciarAvisos(h) {
  let ate;
  if (h === 'amanha') { const d = new Date(); d.setDate(d.getDate() + 1); d.setHours(7, 0, 0, 0); ate = d.getTime(); }
  else ate = Date.now() + h * 3600000;
  salvarAvisos({ silencioAte: ate });
}

/* v146 — "Como quer ser chamado" */
function _mcChamadoHTML(u) {
  if (typeof sirNomeOpcoes !== 'function') return '';
  const op = sirNomeOpcoes(u.nome), p = (typeof sirChamadoPref === 'function' && sirChamadoPref()) || {};
  const atualNome = u.chamado || u.nome;   /* o servidor manda; a opção marcada sai do nome atual */
  const modo = Object.keys(op).find(k => op[k] === atualNome) ? (p.modo && op[p.modo] === atualNome ? p.modo : Object.keys(op).find(k => op[k] === atualNome)) : 'apelido';
  if (modo === 'apelido' && !p.apelido) p.apelido = atualNome;
  const opc = [['primeiro', 'Primeiro nome', op.primeiro], ['primeiro-ultimo', 'Primeiro e último nome', op['primeiro-ultimo']], ['completo', 'Nome completo', op.completo]]
    .filter((x, i, a) => x[2] && a.findIndex(y => y[2] === x[2]) === i);   /* nome de 1 ou 2 palavras: sem opções repetidas */
  const atual = modo === 'apelido' ? '' : (opc.find(x => x[2] === (op[modo] || op.completo)) || opc[opc.length - 1] || [])[0];
  const marcado = k => k === atual ? ' checked' : '';
  return `<fieldset class="md-chamado" id="md-chamado">
    <legend class="md-lbl">Como quer ser chamado (aparece nas notas, eventos e cabeçalho)</legend>
    ${opc.map(([k, rot, val]) => `<label class="md-opt"><input type="radio" name="md-chamado" value="${k}"${marcado(k)}><span><b>${_mcEsc(val)}</b><small>${rot}</small></span></label>`).join('')}
    <label class="md-opt md-opt-apelido"><input type="radio" name="md-chamado" value="apelido"${modo === 'apelido' ? ' checked' : ''}><span><input id="md-apelido" class="md-inp" type="text" maxlength="30" placeholder="Apelido" aria-label="Apelido" value="${_mcEsc(p.apelido || '')}"><small>Apelido</small></span></label>
    <div class="md-inline"><button type="button" class="md-btn md-pri" onclick="salvarComoChamado()">Salvar como quero ser chamado</button></div>
    <p class="md-nota">Vale para as próximas notas. Você continua podendo editar e excluir as notas que já escreveu com outro nome.</p>
  </fieldset>`;
}
function salvarComoChamado() {
  const m = document.querySelector('#md-chamado input[name="md-chamado"]:checked');
  if (!m || typeof sirSalvarChamado !== 'function') return;
  const apelido = (document.getElementById('md-apelido')?.value || '').trim();
  if (m.value === 'apelido' && apelido.length < 2) { _mcToast('Informe um apelido com pelo menos 2 letras', 'error'); return; }
  const nome = sirSalvarChamado(m.value, apelido);
  const u = _mcUser();
  if (u) _mcEnfileirar('eu-alterar', { chamado: u.chamado || '' });   /* vai para o servidor: vale em todos os aparelhos e para a equipe */
  renderHdrUser();
  if (typeof sirAplicarNivel === 'function') sirAplicarNivel();
  if (typeof _snRefreshOpenModal === 'function') _snRefreshOpenModal();
  _mcToast(`Pronto: você aparece como ${nome}`);
  _mcRender();
}

/* ── v130: baixar meus dados (portabilidade) — sem token de sessão ── */
async function baixarMeusDados() {
  try {
    const srv = navigator.onLine ? (await _mcApi('eu-dados')).dados : _mc.srv;
    const loc = {};
    _mcGuardados().forEach(x => { if (!/sess|auth|key|token|chave/i.test(x.k)) { try { loc[x.k] = localStorage.getItem(x.k); } catch (e) { window._sirIgnora?.(e, 'minha-conta:261'); } } });
    const out = { geradoEm: new Date().toISOString(), servidor: srv || 'sem conexão no momento', aparelho: loc };
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(out, null, 2)], { type: 'application/json' }));
    a.download = `sir-meus-dados-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a); a.click();
    setTimeout(() => { a.remove(); URL.revokeObjectURL(a.href); }, 400);
    _mcToast('Cópia dos seus dados baixada');
  } catch (e) { _mcToast(e.message, 'error'); }
}

/* ── v130: revogar acessos ── */
async function revogarSessoes(todas) {
  if (todas && !confirm('Sair de todos os aparelhos, inclusive deste? Você vai precisar entrar de novo com senha e autenticador.')) return;
  try {
    const j = await _mcApi('eu-revogar', { todas: !!todas });
    if (todas) { _mcToast('Todas as sessões foram encerradas'); setTimeout(() => typeof sirSair === 'function' && sirSair(), 900); return; }
    const s = sirSessao(); if (s && j.usuario) { s.usuario = j.usuario; try { localStorage.setItem('sir_sess_v1', JSON.stringify(s)); } catch (e) { window._sirIgnora?.(e, 'minha-conta:278'); } }
    _mcToast('Sessões dos outros aparelhos encerradas');
    _mcCarregarServidor();
  } catch (e) { _mcToast(e.message, 'error'); }
}
async function revogarNotificacoes() {
  try { localStorage.setItem('sir_notify', 'off'); } catch (e) { window._sirIgnora?.(e, 'minha-conta:284'); }
  try {
    if ('serviceWorker' in navigator) {
      const reg = await navigator.serviceWorker.ready;
      const sub = reg.pushManager && await reg.pushManager.getSubscription();
      if (sub) {
        try { if (typeof _pushPost === 'function') await _pushPost('/unsubscribe', { key: typeof _pushKey === 'function' ? _pushKey() : '', subscription: sub.toJSON() }); } catch (e) { window._sirIgnora?.(e, 'minha-conta:290'); }
        await sub.unsubscribe();
      }
    }
  } catch (e) { window._sirIgnora?.(e, 'minha-conta:294'); }
  try { if (typeof LS_PUSH_OK !== 'undefined') localStorage.setItem(LS_PUSH_OK, '0'); } catch (e) { window._sirIgnora?.(e, 'minha-conta:295'); }
  if (typeof _ntUpdateButton === 'function') _ntUpdateButton();
  _mcToast('Notificações desligadas neste aparelho');
  _mcRender();
}
function revogarChaveAntiga() {
  if (!confirm('Remover a chave antiga deste aparelho? A versão principal do SIR vai pedir login com conta.')) return;
  try { localStorage.removeItem('sir_auth_v1'); } catch (e) { window._sirIgnora?.(e, 'minha-conta:302'); }
  _mcToast('Chave antiga removida deste aparelho');
  _mcRender();
}

/* ── v130: aceite dos termos (quem entrou antes deles, ou quando o texto muda) ── */
function _mcConferirTermos() {
  const u = _mcUser();
  if (!u || !u.termosAtualizar || document.getElementById('termos-modal')) return;
  const ov = document.createElement('div');
  ov.className = 'modal-overlay active'; ov.id = 'termos-modal';
  ov.innerHTML = `<div class="modal-content md-box" role="dialog" aria-modal="true" aria-labelledby="tm-tit">
    <div class="modal-header"><div class="modal-title" id="tm-tit">Termos de Uso e Privacidade</div></div>
    <div class="md-body"><section class="md-sec">
      <p>O SIR guarda só o necessário para você entrar e ver os dados da sua área: nome, e-mail, nível, área, senha cifrada e o autenticador. Ninguém vê sua senha ou o segredo do autenticador. Você pode ver, baixar e apagar seus dados em <b>Minha conta</b>.</p>
      <p class="md-nota"><a href="pages/termos.html" target="_blank" rel="noopener">Ler os termos completos</a></p>
      <div class="md-inline"><button type="button" class="md-btn" id="tm-sair">Não aceito (sair)</button>
        <button type="button" class="md-btn md-pri" id="tm-ok">Li e aceito</button></div>
    </section></div></div>`;
  document.body.appendChild(ov);
  ov.querySelector('#tm-sair').onclick = () => typeof sirSair === 'function' && sirSair();
  ov.querySelector('#tm-ok').onclick = async e => {
    e.target.disabled = true;
    try {
      const j = await _mcApi('eu-termos', { termos: SIR_TERMOS_VERSAO });
      const s = sirSessao(); if (s && j.usuario) { s.usuario = j.usuario; try { localStorage.setItem('sir_sess_v1', JSON.stringify(s)); } catch (err) { window._sirIgnora?.(err, 'minha-conta:327'); } }
      ov.remove(); _mcToast('Termos aceitos');
    } catch (err) { e.target.disabled = false; _mcToast(err.message, 'error'); }
  };
  setTimeout(() => ov.querySelector('#tm-ok')?.focus(), 50);
}

function fecharMeusDados() { document.getElementById('meus-dados-modal')?.classList.remove('active'); }

function salvarMeuNome() {
  const v = (document.getElementById('md-nome')?.value || '').trim().replace(/\s+/g, ' ').slice(0, 60);
  if (v.length < 2) { _mcToast('Informe um nome com pelo menos 2 letras', 'error'); return; }
  try { localStorage.setItem('sir_user_name', v); } catch (e) { window._sirIgnora?.(e, 'minha-conta:339'); }
  const s = typeof sirSessao === 'function' ? sirSessao() : null;
  if (s && s.usuario) {
    s.usuario.nome = v;
    try { localStorage.setItem('sir_sess_v1', JSON.stringify(s)); } catch (e) { window._sirIgnora?.(e, 'minha-conta:343'); }
    try { if (typeof sirNomeExibicao === 'function') localStorage.setItem('sir_user_name', sirNomeExibicao()); } catch (e) { window._sirIgnora?.(e, 'minha-conta:344'); }
    _mcEnfileirar('eu-alterar', { nome: v });
  }
  renderHdrUser();
  if (typeof sirAplicarNivel === 'function') sirAplicarNivel();
  _mcToast(navigator.onLine ? 'Nome atualizado' : 'Nome atualizado — o servidor recebe quando a conexão voltar');
  fecharMeusDados();
}

function apagarDadosAparelho() {
  if (!confirm('Apagar TODOS os dados do SIR guardados neste aparelho (notas locais, preferências, cópias offline)?\n\nIsso não pode ser desfeito. Dica: use "Baixar cópia dos meus dados" antes.')) return;
  try {
    const ks = []; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (/^sir_/.test(k)) ks.push(k); }
    ks.forEach(k => localStorage.removeItem(k));
  } catch (e) { window._sirIgnora?.(e, 'minha-conta:358'); }
  try { indexedDB.databases && indexedDB.databases().then(dbs => dbs.forEach(d => /sir/i.test(d.name || '') && indexedDB.deleteDatabase(d.name))); } catch (e) { window._sirIgnora?.(e, 'minha-conta:359'); }
  location.replace('pages/login.html?sair=1');
}

function excluirMinhaConta() {
  const u = _mcUser(); if (!u) return;
  const conf = prompt(`Para excluir sua conta (${u.email}), digite EXCLUIR.\n\nSeu acesso, sessões e autenticador serão removidos do servidor.`);
  if ((conf || '').trim().toUpperCase() !== 'EXCLUIR') { _mcToast('Exclusão cancelada', 'info'); return; }
  _mcEnfileirar('eu-excluir', {});
  _mcToast(navigator.onLine ? 'Pedido de exclusão enviado' : 'Sem conexão — o pedido de exclusão será enviado quando a conexão voltar', 'info');
  fecharMeusDados();
}

window.addEventListener('online', _mcEnviarFila);
document.addEventListener('DOMContentLoaded', () => {
  renderHdrUser();
  setTimeout(_mcEnviarFila, 4000);
  setTimeout(_mcConferirTermos, 1200);
});
/* a sessão é conferida no servidor a cada 10 min: se os termos mudarem, pede o aceite */
window.addEventListener('storage', e => { if (e.key === 'sir_sess_v1') setTimeout(_mcConferirTermos, 300); });
/* Nome mudou em outra aba/versão (principal ↔ backup) */
window.addEventListener('storage', e => { if (e.key === 'sir_user_name' || e.key === 'sir_sess_v1') renderHdrUser(); });


/* ══ v214 — Autenticador: trocar de aparelho e códigos de recuperação ══
   Trocar: senha + código do app atual → QR novo → código do app NOVO.
   O antigo deixa de valer na hora e os outros aparelhos são desconectados. */
const _mc2 = { etapa: '', otpauth: '', segredo: '', codigos: null, msg: '' };
function _mcAutenticadorHTML(u, quando) {
  const n = typeof u.codigosRecup === 'number' ? u.codigosRecup : null;
  const msg = _mc2.msg ? `<p class="md-nota md-2fa-msg" role="alert">${_mcEsc(_mc2.msg)}</p>` : '';
  let corpo = '';
  if (_mc2.etapa === 'conferir') corpo = `
    <p class="md-nota">Para trocar, confirme sua senha e um código do app <b>atual</b>.</p>
    <label class="md-lbl" for="md-2fa-senha">Senha</label>
    <input id="md-2fa-senha" class="md-inp" type="password" autocomplete="current-password" maxlength="200">
    <label class="md-lbl" for="md-2fa-cod">Código do app atual</label>
    <div class="md-inline"><input id="md-2fa-cod" class="md-inp md-cod" inputmode="numeric" maxlength="6" autocomplete="one-time-code" placeholder="000000">
      <button type="button" class="md-btn md-pri" data-md2fa="trocarAutenticadorPasso1">Continuar</button>
      <button type="button" class="md-btn" data-md2fa="_mc2Cancelar">Cancelar</button></div>`;
  else if (_mc2.etapa === 'qr') corpo = `
    <p class="md-nota">No celular <b>novo</b>, abra o Google ou Microsoft Authenticator, toque em <b>+</b> e leia o QR (ou digite a chave). Vale por 10 minutos.</p>
    <div class="md-qr" id="md-2fa-qr" role="img" aria-label="Código QR para o app autenticador"></div>
    <p class="md-nota md-chave">${_mcEsc(_mc2.segredo.replace(/(.{4})/g, '$1 ').trim())}</p>
    <label class="md-lbl" for="md-2fa-novo">Código que aparece no celular novo</label>
    <div class="md-inline"><input id="md-2fa-novo" class="md-inp md-cod" inputmode="numeric" maxlength="6" autocomplete="one-time-code" placeholder="000000">
      <button type="button" class="md-btn md-pri" data-md2fa="trocarAutenticadorPasso2">Confirmar troca</button>
      <button type="button" class="md-btn" data-md2fa="_mc2Cancelar">Cancelar</button></div>`;
  else if (_mc2.etapa === 'gerar') corpo = `
    <p class="md-nota">Gerar códigos novos invalida os anteriores. Confirme com um código do app.</p>
    <label class="md-lbl" for="md-2fa-gcod">Código do app</label>
    <div class="md-inline"><input id="md-2fa-gcod" class="md-inp md-cod" inputmode="numeric" maxlength="6" autocomplete="one-time-code" placeholder="000000">
      <button type="button" class="md-btn md-pri" data-md2fa="gerarCodigosRecupPasso">Gerar</button>
      <button type="button" class="md-btn" data-md2fa="_mc2Cancelar">Cancelar</button></div>`;
  else if (_mc2.codigos) corpo = `
    <p class="md-nota"><b>Guarde agora</b> — eles não aparecem de novo. Cada um vale uma vez.</p>
    <ol class="md-codigos">${_mc2.codigos.map(c => `<li>${_mcEsc(c)}</li>`).join('')}</ol>
    <div class="md-inline"><button type="button" class="md-btn" data-md2fa="copiarCodigosRecup">Copiar</button>
      <button type="button" class="md-btn md-pri" data-md2fa="_mc2Cancelar">Já guardei</button></div>`;
  else corpo = `
    <p class="md-nota">Trocou de celular? Cadastre o autenticador no aparelho novo com o antigo ainda em mãos. Sem o antigo, use um código de recuperação na tela de entrada.</p>
    <div class="md-inline">
      <button type="button" class="md-btn md-pri" data-md2fa="_mc2Ir" data-arg="conferir">Trocar o aparelho do autenticador</button>
      <button type="button" class="md-btn" data-md2fa="_mc2Ir" data-arg="gerar">${n ? 'Gerar novos códigos de recuperação' : 'Gerar códigos de recuperação'}</button>
    </div>`;
  return `<section class="md-sec" id="md-2fa">
        <h3 class="md-h">Autenticador</h3>
        <dl class="md-dl">
          <div class="md-row"><dt>Códigos de recuperação</dt><dd>${n === null ? '—' : n ? `${n} disponíveis` : '<b>nenhum</b> — gere agora'}</dd></div>
          ${u.totpTrocado ? `<div class="md-row"><dt>Última troca</dt><dd>${quando(u.totpTrocado)}</dd></div>` : ''}
          ${u.restrito2fa ? `<div class="md-row"><dt>Administração</dt><dd>bloqueada até ${quando(u.restrito2fa)} (troca liberada pelo gestor)</dd></div>` : ''}
        </dl>${msg}${corpo}
      </section>`;
}
/* Botões da seção: um ouvinte só (sem onclick no HTML) */
const _MC2_ACOES = { trocarAutenticadorPasso1: () => trocarAutenticadorPasso1(), trocarAutenticadorPasso2: () => trocarAutenticadorPasso2(),
  gerarCodigosRecupPasso: () => gerarCodigosRecupPasso(), copiarCodigosRecup: () => copiarCodigosRecup(),
  _mc2Cancelar: () => _mc2Cancelar(), _mc2Ir: a => _mc2Ir(a) };
function _mc2Ligar() {
  const sec = document.getElementById('md-2fa');
  if (!sec || sec._ligado) return;
  sec._ligado = true;
  sec.addEventListener('click', e => { const b = e.target.closest('[data-md2fa]'); if (b && _MC2_ACOES[b.dataset.md2fa]) _MC2_ACOES[b.dataset.md2fa](b.dataset.arg); });
}
function _mc2Atualizar(foco) {
  _mcRender();
  const sec = document.getElementById('md-2fa');
  if (_mc2.etapa === 'qr') _mcQR(_mc2.otpauth);
  const el = foco && document.getElementById(foco);
  if (el) el.focus(); else sec?.querySelector('button')?.focus();
  sec?.scrollIntoView({ block: 'nearest' });
}
function _mc2Ir(etapa) { _mc2.etapa = etapa; _mc2.msg = ''; _mc2.codigos = null; _mc2Atualizar(etapa === 'conferir' ? 'md-2fa-senha' : 'md-2fa-gcod'); }
function _mc2Cancelar() { Object.assign(_mc2, { etapa: '', otpauth: '', segredo: '', codigos: null, msg: '' }); _mc2Atualizar(); }
function _mcSalvarUsuario(usuario) {
  const s = typeof sirSessao === 'function' ? sirSessao() : null;
  if (s && usuario) { s.usuario = usuario; try { localStorage.setItem('sir_sess_v1', JSON.stringify(s)); } catch (e) { window._sirIgnora?.(e, 'minha-conta:2fa'); } }
}
/* Biblioteca do QR só quando precisa (não pesa o painel) */
function _mcQR(otpauth) {
  const desenhar = () => {
    const box = document.getElementById('md-2fa-qr'); if (!box) return;
    try { const q = qrcode(0, 'M'); q.addData(otpauth); q.make(); box.innerHTML = q.createSvgTag({ cellSize: 4, margin: 0, scalable: true }); }
    catch (e) { box.textContent = 'QR indisponível — use a chave abaixo'; }
  };
  if (typeof qrcode === 'function') return desenhar();
  const sc = document.createElement('script'); sc.src = 'js/qrcode.js'; sc.onload = desenhar;
  sc.onerror = () => { const box = document.getElementById('md-2fa-qr'); if (box) box.textContent = 'QR indisponível — use a chave abaixo'; };
  document.head.appendChild(sc);
}
async function trocarAutenticadorPasso1() {
  const senha = document.getElementById('md-2fa-senha')?.value || '', codigo = document.getElementById('md-2fa-cod')?.value || '';
  if (!senha || !/^\d{6}$/.test(codigo.trim())) { _mc2.msg = 'Informe a senha e o código de 6 dígitos do app atual.'; return _mc2Atualizar('md-2fa-senha'); }
  try {
    const j = await _mcApi('eu-2fa-trocar', { senha, codigo: codigo.trim() });
    Object.assign(_mc2, { etapa: 'qr', otpauth: j.otpauth, segredo: j.segredo, msg: '' });
    _mc2Atualizar('md-2fa-novo');
  } catch (e) { _mc2.msg = e.message; _mc2Atualizar('md-2fa-senha'); }
}
async function trocarAutenticadorPasso2() {
  const codigo = (document.getElementById('md-2fa-novo')?.value || '').trim();
  if (!/^\d{6}$/.test(codigo)) { _mc2.msg = 'Digite o código de 6 dígitos do celular novo.'; return _mc2Atualizar('md-2fa-novo'); }
  try {
    const j = await _mcApi('eu-2fa-confirmar', { codigo });
    _mcSalvarUsuario(j.usuario);
    Object.assign(_mc2, { etapa: '', otpauth: '', segredo: '', msg: '' });
    _mcToast('Autenticador trocado. Os outros aparelhos foram desconectados.');
    _mc2Atualizar(); _mcCarregarServidor();
  } catch (e) {
    _mc2.msg = e.message;
    if (/venceu/.test(e.message)) _mc2.etapa = 'conferir';
    _mc2Atualizar(_mc2.etapa === 'qr' ? 'md-2fa-novo' : 'md-2fa-senha');
  }
}
async function gerarCodigosRecupPasso() {
  const codigo = (document.getElementById('md-2fa-gcod')?.value || '').trim();
  if (!/^\d{6}$/.test(codigo)) { _mc2.msg = 'Digite o código de 6 dígitos do app.'; return _mc2Atualizar('md-2fa-gcod'); }
  try {
    const j = await _mcApi('eu-2fa-codigos', { codigo });
    _mcSalvarUsuario(j.usuario);
    Object.assign(_mc2, { etapa: '', codigos: j.codigos, msg: '' });
    _mc2Atualizar();
  } catch (e) { _mc2.msg = e.message; _mc2Atualizar('md-2fa-gcod'); }
}
async function copiarCodigosRecup() {
  if (!_mc2.codigos) return;
  try { await navigator.clipboard.writeText('SIR — códigos de recuperação do autenticador\n' + _mc2.codigos.join('\n')); _mcToast('Códigos copiados — guarde num lugar seguro'); }
  catch (e) { _mcToast('Selecione a lista e copie', 'error'); }
}
;/* ── js/usuarios.js ── */
/* ══════════════════════════════════════════════════════════════
   v104 · v130 — Usuários e acessos (Gestor para cima)
   Abas: Pendentes · Equipe · Convidar · Pré-autorizados (Gerência/Dev) · Registro
   Tudo passa pelo servidor (/auth/*), que confere o que cada nível pode fazer:
   - Gestor: aprova Apoio da área dele, convida Apoio, suspende/bane o Apoio da área.
   - Gestor Master (v130): aprova/convida/promove até Gestor nas áreas dele,
     suspende/bane e reativa Gestores e Apoio.
   - Gerência: até Gestor Master, em todas as áreas; pré-autoriza e-mails.
   - Desenvolvedor: tudo, em qualquer nível.
   Reativar quem foi suspenso ou banido: só Gestor Master, Gerência ou Desenvolvedor.
   v131 — aba "Gerenciar": hierarquia completa (agrupada por nível), com busca e
   filtros, para trocar o nível e as áreas de cada pessoa (Gestor Master para cima;
   o servidor confere tudo de novo).
   ══════════════════════════════════════════════════════════════ */

const _us = { aba: 'pend', dados: null, carregando: false, busca: '', fNivel: '', fArea: '', recadastro: null };
const _US_NIVEIS = ['apoio', 'coprede', 'gestor', 'gmaster', 'gerencia', 'dev'];

function _usTodasAreas() {
  const out = [];
  if (typeof REGIONS !== 'undefined') for (const [rn, cfs] of Object.entries(REGIONS)) for (const cf of Object.keys(cfs)) out.push({ cf, rn });
  return out;
}
function _usAreasDisponiveis() {
  const eu = sirUsuario();
  const todas = _usTodasAreas();
  return eu && (eu.nivel === 'gestor' || (eu.nivel === 'gmaster' && (eu.areas || []).length)) ? todas.filter(a => (eu.areas || []).includes(a.cf)) : todas;
}
function _usNiveisPermitidos() {
  const max = _us.dados ? _us.dados.nivelMax : null;
  return max ? _US_NIVEIS.slice(0, _US_NIVEIS.indexOf(max) + 1) : [];
}
function _usQuando(ms) { return ms ? new Date(ms).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: '2-digit', hour: '2-digit', minute: '2-digit' }).replace(',', '') : '—'; }

async function _usApi(rota, corpo) {
  const s = sirSessao();
  if (!s) { sirSair('expirou'); throw new Error('sessão'); }
  const r = await fetch(SIR_PUSH_URL.replace(/\/+$/, '') + '/auth/' + rota, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token: s.token, ...corpo }) });
  let j = {}; try { j = await r.json(); } catch (e) { window._sirIgnora?.(e, 'usuarios:39'); }
  if (r.status === 401) { sirSair('expirou'); throw new Error('sessão'); }
  if (!r.ok) throw new Error(j.error === 'permissao' ? 'Seu nível de acesso não permite esta ação' : (j.error || 'Falha ' + r.status));
  return j;
}
const _usToast = (t, ok = true) => typeof showActionToast === 'function' && showActionToast(t, ok ? 'success' : 'error');

async function abrirUsuarios(aba) {
  if (!sirPode('usuarios')) return;
  _us.busca = ''; _us.fNivel = ''; _us.fArea = '';
  if (aba === 'pend') { _us.aba = 'pend'; try { sessionStorage.setItem('sir_pend_visto', String(typeof _sirPend === 'number' ? _sirPend : 0)); } catch (e) { window._sirIgnora?.(e, 'usuarios:49'); } document.getElementById('pend-aviso')?.remove(); }
  if (aba === 'gerenciar' && _usGerencia()) _us.aba = 'gerenciar';
  const ov = _usJanela();
  ov.classList.add('active');
  await _usCarregar();
}
function fecharUsuarios() { document.getElementById('usuarios-modal')?.classList.remove('active'); }

async function _usCarregar() {
  _us.carregando = true; _usRender();
  try { _us.dados = await _usApi('usuarios', {}); }
  catch (e) { _us.dados = null; _us.erro = e.message; }
  _us.carregando = false; _usRender();
}

function _usJanela() {
  let ov = document.getElementById('usuarios-modal');
  if (ov) return ov;
  ov = document.createElement('div');
  ov.className = 'modal-overlay mpe-overlay'; ov.id = 'usuarios-modal';
  ov.innerHTML = `<div class="modal-content mpe-box us-box" role="dialog" aria-modal="true" aria-labelledby="us-tit" onclick="event.stopPropagation()">
    <div class="modal-header">
      <div><div class="modal-title" id="us-tit">Usuários e acessos</div><div class="mpe-sub" id="us-sub"></div></div>
      <button class="modal-close-btn" onclick="fecharUsuarios()" aria-label="Fechar">&times;</button>
    </div>
    <div class="us-abas" role="tablist" aria-label="Seções"></div>
    <div class="mpe-body us-corpo" aria-live="polite"></div>
  </div>`;
  ov.addEventListener('click', fecharUsuarios);
  ov.addEventListener('keydown', e => { if (e.key === 'Escape') fecharUsuarios(); });
  ov.querySelector('.us-abas').addEventListener('click', e => { const b = e.target.closest('[data-aba]'); if (b) { _us.aba = b.dataset.aba; _usRender(); } });
  ov.querySelector('.us-corpo').addEventListener('click', _usAcao);
  /* v131: filtros da aba Gerenciar (sem redesenhar, para não perder o foco) e marca de "alterado" */
  ov.querySelector('.us-corpo').addEventListener('input', e => {
    if (e.target.closest('.us-filtros')) {
      if (e.target.id === 'us-g-busca') _us.busca = e.target.value;
      if (e.target.id === 'us-g-nivel') _us.fNivel = e.target.value;
      if (e.target.id === 'us-g-area') _us.fArea = e.target.value;
      _usFiltrar(); return;
    }
    const item = e.target.closest('.us-g-item');
    if (item) {
      item.classList.add('us-alterado');
      const sel = item.querySelector('[data-campo="nivel"]');
      if (sel) item.querySelector('.us-g-areas').hidden = _usSemAreas(sel.value);
    }
  });
  document.body.appendChild(ov);
  return ov;
}

function _usSelNivel(atual, attrs = '') {
  return `<select class="mpe-input us-sel" ${attrs}>${_usNiveisPermitidos().map(n => `<option value="${n}"${n === atual ? ' selected' : ''}>${SIR_NIVEIS[n]}</option>`).join('')}</select>`;
}
function _usChipsAreas(marcadas, nome) {
  const disp = _usAreasDisponiveis();
  /* v131: agrupadas por região */
  const grupos = {};
  disp.forEach(a => { (grupos[a.rn] = grupos[a.rn] || []).push(a); });
  return `<div class="us-areas" data-areas="${nome}">${Object.entries(grupos).map(([rn, lst]) =>
    `<div class="us-areas-grupo" role="group" aria-label="${escapeHtml(rn)}"><span class="us-areas-rn">${escapeHtml(rn)}</span>${lst.map(a =>
      `<label class="us-area"><input type="checkbox" value="${a.cf}"${(marcadas || []).includes(a.cf) ? ' checked' : ''}>${a.cf}</label>`).join('')}</div>`).join('')}</div>`;
}
/* Quem enxerga Gerenciar, Pré-autorizados e Registro: Gerência para cima */
const _usGerencia = () => ['gerencia', 'dev'].includes((sirUsuario() || {}).nivel);
const _usSemAreas = n => n === 'gerencia' || n === 'dev';
const _usAreasMarcadas = el => [...el.querySelectorAll('input:checked')].map(i => i.value);

function _usRender() {
  const ov = document.getElementById('usuarios-modal');
  if (!ov) return;
  const eu = sirUsuario() || {};
  const d = _us.dados;
  const vêTudo = eu.nivel === 'dev' || eu.nivel === 'gerencia';
  ov.querySelector('#us-sub').textContent = `Você: ${eu.nome || ''} · ${SIR_NIVEIS[eu.nivel] || ''}${(eu.nivel === 'gestor' || eu.nivel === 'gmaster') && (eu.areas || []).length ? ' · áreas ' + eu.areas.join(', ') : ''}`;
  const pend = d ? d.usuarios.filter(u => u.status === 'pendente') : [];
  const ehGerencia = _usGerencia();
  if (['gerenciar', 'pre', 'registro'].includes(_us.aba) && !ehGerencia) _us.aba = 'pend';
  const abas = [['pend', `Pendentes${pend.length ? ' (' + pend.length + ')' : ''}`], ['equipe', vêTudo ? 'Todos' : 'Minha equipe'],
    ...(ehGerencia ? [['gerenciar', 'Gerenciar']] : []), ['convidar', 'Convidar'],
    ...(ehGerencia ? [['pre', 'Pré-autorizados'], ['registro', 'Registro']] : [])];   /* Gerenciar, Pré-autorizados e Registro: Gerência para cima */
  ov.querySelector('.us-abas').innerHTML = abas.map(([k, t]) => `<button type="button" role="tab" data-aba="${k}" aria-selected="${_us.aba === k}">${t}</button>`).join('');
  const c = ov.querySelector('.us-corpo');
  if (_us.carregando) { c.innerHTML = '<div class="mpe-dica">Carregando…</div>'; return; }
  if (!d) { c.innerHTML = `<div class="mt-aviso">${escapeHtml(_us.erro || 'Não foi possível carregar')}</div><button type="button" class="mpe-btn" data-act="recarregar">Tentar de novo</button>`; return; }

  if (_us.aba === 'pend') {
    c.innerHTML = pend.length ? pend.map(u => `<div class="us-item" data-email="${escapeHtml(u.email)}">
        <div class="us-linha"><b>${escapeHtml(u.nome)}</b><span class="us-mail">${escapeHtml(u.email)}</span><span class="us-quando">pediu em ${_usQuando(u.criado)} · área de origem ${escapeHtml((u.areas || []).join(', ') || '—')}</span></div>
        ${u.podeAprovar ? `<div class="us-linha us-form">
          <label>Nível ${_usSelNivel(u.nivel, 'data-campo="nivel"')}</label>
        </div>
        <div class="us-rot">Áreas</div>${_usChipsAreas(u.areas, 'pend')}
        <div class="mpe-acoes"><span class="mpe-esp"></span>
          <button type="button" class="mpe-btn mpe-del" data-act="recusar">Recusar</button>
          <button type="button" class="mpe-btn mpe-btn-pri" data-act="aprovar">Aprovar</button></div>`
        : `<div class="mpe-dica">Área de origem: ${escapeHtml((u.areas || []).join(', ') || '—')} · qualquer gestor (ou acima) pode aprovar</div>`}
      </div>`).join('') : '<div class="mpe-dica">Nenhum cadastro aguardando aprovação.</div>';
    return;
  }
  if (_us.aba === 'equipe') {
    const lista = d.usuarios.filter(u => u.status !== 'pendente').sort((a, b) => _US_NIVEIS.indexOf(b.nivel) - _US_NIVEIS.indexOf(a.nivel) || a.nome.localeCompare(b.nome));
    const tag = u => u.status === 'banido' ? '<span class="us-tag-ban">Banido</span>' : (u.status === 'suspenso' || u.status === 'bloqueado') ? '<span class="us-tag-bloq">Suspenso</span>' : '';
    const restrito = u => u.status === 'banido' || u.status === 'suspenso' || u.status === 'bloqueado';
    const recad = _us.recadastro ? `<div class="us-item us-recad" data-email="${escapeHtml(_us.recadastro.email)}">
        <div class="mpe-dica">Cadastro de <b>${escapeHtml(_us.recadastro.email)}</b> zerado (${escapeHtml(SIR_NIVEIS[_us.recadastro.nivel] || _us.recadastro.nivel)}). Envie este link de recadastro (vale até ${_usQuando(_us.recadastro.validade)}, uso único):</div>
        <div class="us-link"><input class="mpe-input" readonly value="${escapeHtml(_us.recadastro.link)}" aria-label="Link de recadastro"><button type="button" class="mpe-btn mpe-btn-pri" data-act="copiar-recad">Copiar link</button><button type="button" class="mpe-btn" data-act="fechar-recad">Fechar</button></div>
      </div>` : '';
    c.innerHTML = recad + (lista.map(u => `<div class="us-item${restrito(u) ? ' us-bloq' : ''}" data-email="${escapeHtml(u.email)}">
        <div class="us-linha"><b>${escapeHtml(u.nome)}</b><span class="menu-conta-nivel nivel-${escapeHtml(u.nivel)}">${SIR_NIVEIS[u.nivel] || escapeHtml(u.nivel)}</span>${tag(u)}
          <span class="us-mail">${escapeHtml(u.email)}</span></div>
        <div class="us-linha us-meta">Áreas: ${escapeHtml((u.areas || []).join(', ') || (u.nivel === 'dev' || u.nivel === 'gerencia' ? 'todas' : '—'))} · último acesso ${_usQuando(u.ultimoAcesso)}${(u.ipsAtivos || []).length ? ' · conectado em ' + escapeHtml(u.ipsAtivos.join(', ')) : ''}${u.aprovadoPor ? ' · aprovado por ' + escapeHtml(u.aprovadoPor) : ''}</div>
        ${u.restricao ? `<div class="us-linha us-meta">${u.restricao.tipo === 'banido' ? 'Banido' : 'Suspenso'} por ${escapeHtml(u.restricao.por)} em ${_usQuando(u.restricao.at)}${u.restricao.motivo ? ' · motivo: ' + escapeHtml(u.restricao.motivo) : ''}</div>` : ''}
        ${u.podeGerir || u.podeRestringir || u.podeReativar || u.podeReset2fa || u.podeZerarCadastro ? `<details class="us-gerir"><summary>Alterar</summary>
          ${u.podeGerir ? `<div class="mpe-acoes"><button type="button" class="mpe-btn" data-act="ir-gerenciar">Alterar nível e áreas</button><span class="mpe-esp"></span></div>` : ''}
          ${u.podeRestringir && !restrito(u) ? `<label class="us-rot">Motivo (fica no registro)<input class="mpe-input us-motivo" data-campo="motivo" maxlength="200" autocomplete="off"></label>
          <div class="mpe-acoes"><button type="button" class="mpe-btn mpe-del" data-act="suspender">Suspender</button>
            <button type="button" class="mpe-btn mpe-del" data-act="banir">Banir</button><span class="mpe-esp"></span></div>` : ''}
          ${u.podeRestringir && u.status === 'suspenso' ? `<div class="mpe-acoes"><button type="button" class="mpe-btn mpe-del" data-act="banir">Banir</button><span class="mpe-esp"></span></div>` : ''}
          ${u.podeReativar ? `<div class="mpe-acoes"><span class="mpe-esp"></span><button type="button" class="mpe-btn mpe-btn-pri" data-act="reativar">Reativar acesso</button></div>`
            : restrito(u) ? '<div class="mpe-dica">Reativar depende do Gestor Master, da Gerência ou do Desenvolvedor.</div>' : ''}
          ${u.podeReset2fa ? `<div class="mpe-dica">Perdeu o celular do autenticador e não tem códigos de recuperação? Confirme a identidade da pessoa (pessoalmente ou por ligação) antes de liberar.</div>
          <div class="mpe-acoes"><button type="button" class="mpe-btn" data-act="reset-2fa">Liberar troca do autenticador</button><span class="mpe-esp"></span></div>
          <div class="us-r2fa" aria-live="polite"></div>` : ''}
          ${u.podeZerarCadastro ? `<div class="mpe-dica">Esqueceu a senha e perdeu o autenticador? Zerar o cadastro apaga o acesso antigo (sem banir), limpa bloqueios e gera um link de recadastro mantendo o mesmo nível e áreas.</div>
          <div class="mpe-acoes"><button type="button" class="mpe-btn mpe-del" data-act="zerar-cadastro">Zerar cadastro (refazer acesso)</button><span class="mpe-esp"></span></div>` : ''}
        </details>` : ''}
      </div>`).join('') || '<div class="mpe-dica">Ninguém por aqui ainda.</div>');
    return;
  }
  if (_us.aba === 'gerenciar' && ehGerencia) {
    const ordem = _US_NIVEIS.slice().reverse();
    const lista = d.usuarios.filter(u => u.status !== 'pendente');
    const areasEmUso = [...new Set(lista.flatMap(u => u.areas || []))].sort();
    const grupos = ordem.map(n => [n, lista.filter(u => u.nivel === n).sort((a, b) => a.nome.localeCompare(b.nome))]).filter(([, l]) => l.length);
    const item = u => {
      const busca = `${u.nome} ${u.email} ${(u.areas || []).join(' ')}`.toLowerCase();
      return `<div class="us-item us-g-item${u.status !== 'ativo' ? ' us-bloq' : ''}" data-email="${escapeHtml(u.email)}" data-busca="${escapeHtml(busca)}" data-nivel="${escapeHtml(u.nivel)}" data-areas-lista="${escapeHtml((u.areas || []).join(','))}">
        <div class="us-linha"><b>${escapeHtml(u.nome)}</b>${u.status !== 'ativo' ? `<span class="us-tag-bloq">${u.status === 'banido' ? 'Banido' : 'Suspenso'}</span>` : ''}<span class="us-mail">${escapeHtml(u.email)}</span></div>
        ${u.podeGerir ? `<div class="us-g-form">
            <label class="us-g-nivel">Nível ${_usSelNivel(u.nivel, 'data-campo="nivel"')}</label>
            <details class="us-g-areas"${_usSemAreas(u.nivel) ? ' hidden' : ''}><summary>Áreas: ${escapeHtml((u.areas || []).join(', ') || 'nenhuma')}</summary>${_usChipsAreas(u.areas, 'g')}</details>
            <button type="button" class="mpe-btn mpe-btn-pri us-g-salvar" data-act="salvar">Salvar</button>
          </div>`
        : `<div class="us-linha us-meta">${escapeHtml(SIR_NIVEIS[u.nivel] || u.nivel)} · áreas ${escapeHtml((u.areas || []).join(', ') || (_usSemAreas(u.nivel) ? 'todas' : '—'))}${u.email === eu.email ? ' · você' : ' · acima do seu nível'}</div>`}
      </div>`;
    };
    c.innerHTML = `<div class="us-filtros">
        <label class="us-filtro-busca"><span class="sr-only">Buscar</span><input id="us-g-busca" class="mpe-input" type="search" placeholder="Buscar nome, e-mail ou área" autocomplete="off" value="${escapeHtml(_us.busca)}"></label>
        <label><span class="sr-only">Nível</span><select id="us-g-nivel" class="mpe-input us-sel"><option value="">Todos os níveis</option>${ordem.map(n => `<option value="${n}"${_us.fNivel === n ? ' selected' : ''}>${SIR_NIVEIS[n]}</option>`).join('')}</select></label>
        <label><span class="sr-only">Área</span><select id="us-g-area" class="mpe-input us-sel"><option value="">Todas as áreas</option>${areasEmUso.map(a => `<option value="${escapeHtml(a)}"${_us.fArea === a ? ' selected' : ''}>${escapeHtml(a)}</option>`).join('')}</select></label>
      </div>
      <div class="mpe-dica">Hierarquia: Desenvolvedor › Gerência › Gestor Master › Gestor › Cop Rede › Apoio técnico. Você só altera quem está abaixo do seu nível${eu.nivel === 'gmaster' && (eu.areas || []).length ? ', nas suas áreas' : ''}. Gerência e Desenvolvedor veem todas as áreas.</div>
      ${grupos.map(([n, l]) => `<section class="us-g-grupo" data-grupo="${n}"><h4 class="us-g-tit"><span class="menu-conta-nivel nivel-${n}">${SIR_NIVEIS[n]}</span><span class="us-g-n">${l.length}</span></h4>${l.map(item).join('')}</section>`).join('')}
      <div class="mpe-dica" id="us-g-vazio" hidden>Ninguém encontrado com esses filtros.</div>`;
    _usFiltrar();
    return;
  }
  if (_us.aba === 'convidar') {
    c.innerHTML = `<div class="us-item">
      <div class="mpe-dica">O convite é um link de uso único, válido por 48 h. Quem abrir já entra com o nível e as áreas escolhidos aqui (sem precisar de aprovação), depois de ativar o autenticador.</div>
      <div class="mt-grid"><label class="mt-campo"><span>Nível</span>${_usSelNivel('apoio', 'id="us-conv-nivel"')}</label>
        <label class="mt-campo"><span>E-mail (opcional — trava o convite neste e-mail)</span><input id="us-conv-email" class="mpe-input" type="email" autocomplete="off"></label></div>
      <div class="us-rot">Áreas</div>${_usChipsAreas(eu.nivel === 'gestor' ? eu.areas : [], 'conv')}
      <div class="mpe-acoes"><span class="mpe-esp"></span><button type="button" class="mpe-btn mpe-btn-pri" data-act="convidar">Gerar link de convite</button></div>
      <div id="us-conv-link"></div></div>`;
    return;
  }
  if (_us.aba === 'pre' && ehGerencia) {
    c.innerHTML = `<div class="us-item">
      <div class="mpe-dica">E-mails pré-autorizados como Apoio técnico, Cop Rede ou Gestor entram direto, já com o nível e as áreas reservados aqui, assim que a pessoa se cadastra e ativa o autenticador (não passam por Pendentes). Quem já estava em Pendentes com um e-mail desta lista é liberado na hora. Gestor Master, Gerência e Desenvolvedor reservados ainda passam por Pendentes, por segurança.</div>
      <div class="mt-grid"><label class="mt-campo"><span>E-mail</span><input id="us-pre-email" class="mpe-input" type="email" autocomplete="off"></label>
        <label class="mt-campo"><span>Nível</span>${_usSelNivel(eu.nivel === 'gestor' ? 'apoio' : 'gestor', 'id="us-pre-nivel"')}</label></div>
      <div class="us-rot">Áreas</div>${_usChipsAreas(eu.nivel === 'gestor' ? eu.areas : [], 'pre')}
      <div class="mpe-acoes"><span class="mpe-esp"></span><button type="button" class="mpe-btn mpe-btn-pri" data-act="pre">Pré-autorizar</button></div></div>
      ${(d.preAutorizados || []).map(p => `<div class="us-item" data-email="${escapeHtml(p.email)}"><div class="us-linha"><b>${escapeHtml(p.email)}</b><span class="menu-conta-nivel nivel-${p.nivel}">${SIR_NIVEIS[p.nivel]}</span>
        <span class="us-meta">${escapeHtml((p.areas || []).join(', '))} · por ${escapeHtml(p.por)}</span><span class="mpe-esp"></span><button type="button" class="mpe-btn mpe-del" data-act="remover-pre">Remover</button></div></div>`).join('')}`;
    return;
  }
  if (_us.aba === 'registro' && ehGerencia) {
    c.innerHTML = (d.registro || []).length ? `<table class="us-reg"><thead><tr><th>Quando</th><th>Quem</th><th>Ação</th><th>Alvo</th></tr></thead><tbody>${d.registro.map(r => `<tr><td>${_usQuando(r.at)}</td><td>${escapeHtml(r.quem)}</td><td>${escapeHtml(r.acao)}${r.extra ? ' · ' + escapeHtml(r.extra) : ''}</td><td>${escapeHtml(r.alvo)}</td></tr>`).join('')}</tbody></table>` : '<div class="mpe-dica">Sem registros ainda.</div>';
  }
}

function _usFiltrar() {
  const c = document.querySelector('#usuarios-modal .us-corpo'); if (!c) return;
  const q = (_us.busca || '').trim().toLowerCase();
  const nv = (c.querySelector('#us-g-nivel') || {}).value || '', ar = (c.querySelector('#us-g-area') || {}).value || '';
  let vis = 0;
  c.querySelectorAll('.us-g-grupo').forEach(g => {
    let n = 0;
    g.querySelectorAll('.us-g-item').forEach(it => {
      const ok = (!q || it.dataset.busca.includes(q)) && (!nv || it.dataset.nivel === nv) && (!ar || _usSemAreas(it.dataset.nivel) || it.dataset.areasLista.split(',').includes(ar));
      it.hidden = !ok; if (ok) n++;
    });
    g.hidden = !n; vis += n;
    const cont = g.querySelector('.us-g-n'); if (cont) cont.textContent = n;
  });
  const v = c.querySelector('#us-g-vazio'); if (v) v.hidden = !!vis;
}

async function _usAcao(e) {
  const b = e.target.closest('[data-act]');
  if (!b) return;
  const act = b.dataset.act, item = b.closest('[data-email]'), email = item ? item.dataset.email : '';
  const box = b.closest('.us-item');
  const nivel = () => (box.querySelector('[data-campo="nivel"]') || {}).value;
  const areas = () => _usAreasMarcadas(box.querySelector('[data-areas]') || document.createElement('div'));
  b.disabled = true;
  try {
    if (act === 'recarregar') return await _usCarregar();
    if (act === 'aprovar') { await _usApi('aprovar', { email, nivel: nivel(), areas: areas() }); _usToast('Acesso aprovado'); }
    else if (act === 'recusar') { if (!confirm(`Recusar o cadastro de ${email}?`)) return; await _usApi('recusar', { email }); _usToast('Cadastro recusado'); }
    else if (act === 'ir-gerenciar') { _us.aba = 'gerenciar'; _us.busca = email; _usRender(); document.getElementById('us-g-busca')?.focus(); return; }
    else if (act === 'salvar') {
      const u = (_us.dados.usuarios || []).find(x => x.email === email) || {};
      const nv = nivel(), ars = _usSemAreas(nv) ? [] : areas();
      if (!_usSemAreas(nv) && !ars.length && !confirm(`${u.nome || email} vai ficar sem nenhuma área e não verá chamados. Continuar?`)) return;
      if (nv !== u.nivel && !confirm(`Mudar ${u.nome || email} de ${SIR_NIVEIS[u.nivel] || u.nivel} para ${SIR_NIVEIS[nv] || nv}?`)) return;
      await _usApi('alterar', { email, nivel: nv, areas: ars });
      _usToast(`${u.nome || 'Usuário'}: ${SIR_NIVEIS[nv] || nv}${ars.length ? ' · ' + ars.join(', ') : ''}`);
    }
    else if (act === 'suspender' || act === 'banir' || act === 'reativar') {
      const txt = { suspender: `Suspender o acesso de ${email}? A pessoa sai na hora e só volta se um Gestor Master, a Gerência ou o Desenvolvedor reativar.`,
        banir: `BANIR ${email}? O acesso é encerrado e o e-mail não pode se cadastrar de novo. Só um Gestor Master, a Gerência ou o Desenvolvedor pode reativar.`,
        reativar: `Reativar o acesso de ${email}?` }[act];
      if (!confirm(txt)) return;
      const motivo = ((box.querySelector('[data-campo="motivo"]') || {}).value || '').trim();
      await _usApi('situacao', { email, acao: act, motivo });
      _usToast({ suspender: 'Acesso suspenso', banir: 'Acesso banido', reativar: 'Acesso reativado' }[act]);
    }
    else if (act === 'reset-2fa') {   /* v214: código de troca de uso único (30 min) */
      if (!confirm(`Liberar a troca do autenticador de ${email}?\n\nSó faça isso depois de confirmar que é a própria pessoa. Ela vai precisar da senha dela e do código que vai aparecer aqui. Por 24 h depois da troca ela fica sem ações de administração, e os códigos de recuperação antigos dela deixam de valer.`)) return;
      const codigo = (prompt('Para liberar, digite o código de 6 dígitos do SEU app autenticador:') || '').replace(/\D/g, '');
      if (codigo.length !== 6) { _usToast('Liberação cancelada: informe o código de 6 dígitos', false); return; }
      const motivo = ((box.querySelector('[data-campo="motivo"]') || {}).value || '').trim();
      const j = await _usApi('reset-2fa', { email, motivo, codigo });
      box.querySelector('.us-r2fa').innerHTML = `<div class="us-link"><input class="mpe-input" readonly value="${escapeHtml(j.codigo)}" aria-label="Código de troca do autenticador"><button type="button" class="mpe-btn mpe-btn-pri" data-act="copiar-r2fa">Copiar</button></div>
        <div class="mpe-dica">Entregue só à própria pessoa. Na tela de entrada ela usa "Troquei ou perdi o celular do autenticador". Vale até ${_usQuando(j.validade)}, uma vez só.</div>`;
      _usToast('Troca liberada — código gerado');
      return;
    }
    else if (act === 'copiar-r2fa') {
      const inp = box.querySelector('.us-r2fa input');
      try { await navigator.clipboard.writeText(inp.value); _usToast('Código copiado'); } catch (err) { inp.select(); }
      return;
    }
    else if (act === 'zerar-cadastro') {   /* v229: apaga conta antiga sem banir + gera link de recadastro */
      const u = (_us.dados && _us.dados.usuarios || []).find(x => x.email === email) || {};
      const nivLbl = SIR_NIVEIS[u.nivel] || u.nivel || '';
      if (!confirm(`Zerar o cadastro de ${u.nome || email} (${email})?\n\nA conta atual será removida (sem banir), sessões e bloqueios serão limpos, e você receberá um link de uso único (48 h) para a pessoa refazer senha e autenticador mantendo o nível (${nivLbl}) e áreas.`)) return;
      const codigo = (prompt('Para zerar o cadastro, digite o código de 6 dígitos do SEU app autenticador:') || '').replace(/\D/g, '');
      if (codigo.length !== 6) { _usToast('Ação cancelada: informe o código de 6 dígitos', false); return; }
      const motivo = ((box.querySelector('[data-campo="motivo"]') || {}).value || '').trim();
      const j = await _usApi('zerar-cadastro', { email, motivo, codigo });
      const link = new URL('pages/login.html?convite=' + encodeURIComponent(j.convite), location.href).href;
      _us.recadastro = { email, link, validade: j.validade, nivel: j.nivel };
      _usToast('Cadastro zerado — envie o link de recadastro');
    }
    else if (act === 'copiar-recad') {
      const inp = box.querySelector('input');
      try { await navigator.clipboard.writeText(inp.value); _usToast('Link de recadastro copiado'); } catch (err) { inp.select(); }
      return;
    }
    else if (act === 'fechar-recad') {
      _us.recadastro = null;
      _usRender();
      return;
    }
    else if (act === 'convidar') {
      const j = await _usApi('convidar', { nivel: document.getElementById('us-conv-nivel').value, email: document.getElementById('us-conv-email').value.trim() || undefined, areas: areas() });
      const link = new URL('pages/login.html?convite=' + encodeURIComponent(j.codigo), location.href).href;
      document.getElementById('us-conv-link').innerHTML = `<div class="us-link"><input class="mpe-input" readonly value="${escapeHtml(link)}" aria-label="Link do convite"><button type="button" class="mpe-btn mpe-btn-pri" data-act="copiar-link">Copiar</button></div>
        <div class="mpe-dica">Vale até ${_usQuando(j.validade)} e só pode ser usado uma vez.</div>`;
      return;
    }
    else if (act === 'copiar-link') {
      const inp = box.querySelector('.us-link input');
      try { await navigator.clipboard.writeText(inp.value); _usToast('Link copiado — envie para a pessoa'); } catch (err) { inp.select(); }
      return;
    }
    else if (act === 'pre') { await _usApi('pre-autorizar', { email: document.getElementById('us-pre-email').value.trim(), nivel: document.getElementById('us-pre-nivel').value, areas: areas() }); _usToast('E-mail pré-autorizado'); }
    else if (act === 'remover-pre') { await _usApi('remover-pre', { email }); _usToast('Pré-autorização removida'); }
    await _usCarregar();
    if ((act === 'aprovar' || act === 'recusar') && _us.dados && typeof sirAvisoPendentes === 'function') sirAvisoPendentes(_us.dados.usuarios.filter(u => u.podeAprovar).length);
  } catch (err) { if (err.message !== 'sessão') _usToast(err.message, false); }
  finally { b.disabled = false; }
}
;/* ── js/natal.js ── */
/* ══════════════════════════════════════════════════════════════
   v164 — Tema Natal: neve leve e pisca-pisca do destaque
   - Liga/desliga sozinho conforme <html data-skin="natal">.
   - Neve num canvas por cima do painel (não recebe cliques), poucos
     flocos, ~30 quadros/s; para quando a aba fica oculta.
   - Respeita "reduzir movimento" do aparelho e o Alto Contraste.
   ══════════════════════════════════════════════════════════════ */
(function () {
  const CORES = ['#FF4D5E', '#F4D98B', '#5BD08F', '#7CC4FF', '#FBF7EF'];
  const menosMov = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  let cv = null, ctx = null, flocos = [], raf = 0, ultimo = 0, W = 0, H = 0, dpr = 1;

  const ativo = () => document.documentElement.getAttribute('data-skin') === 'natal';

  function luzes() {
    const hero = document.getElementById('nf-hero');
    if (!hero || hero.querySelector('.natal-luzes')) return;
    const fio = document.createElement('div');
    fio.className = 'natal-luzes'; fio.setAttribute('aria-hidden', 'true');
    const n = Math.max(8, Math.min(26, Math.round(hero.clientWidth / 42)));
    fio.innerHTML = Array.from({ length: n }, (_, i) =>
      `<i style="--c:${CORES[i % CORES.length]};--d:${(i * 0.37 % 2.4).toFixed(2)}s"></i>`).join('');
    hero.appendChild(fio);
  }

  function medir() {
    dpr = Math.min(2, window.devicePixelRatio || 1);
    W = innerWidth; H = innerHeight;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const alvo = Math.round(Math.min(90, Math.max(28, W * H / 16000)));   /* neve leve */
    while (flocos.length < alvo) flocos.push(novo(true));
    flocos.length = alvo;
  }
  function novo(espalhar) {
    const r = 0.8 + Math.random() * 2.2;
    return {
      x: Math.random() * W, y: espalhar ? Math.random() * H : -6,
      r, vy: 12 + r * 9 + Math.random() * 8,          /* px/s: os maiores caem um pouco mais rápido */
      amp: 6 + Math.random() * 14, fase: Math.random() * 6.28, vf: 0.4 + Math.random() * 0.7,
      a: 0.35 + Math.random() * 0.5
    };
  }
  function quadro(t) {
    raf = requestAnimationFrame(quadro);
    if (t - ultimo < 32) return;                        /* ~30 quadros/s bastam */
    const dt = Math.min(0.1, (t - ultimo) / 1000 || 0.033); ultimo = t;
    ctx.clearRect(0, 0, W, H);
    for (const f of flocos) {
      f.y += f.vy * dt; f.fase += f.vf * dt;
      const x = f.x + Math.sin(f.fase) * f.amp;
      if (f.y > H + 6) Object.assign(f, novo(false), { x: Math.random() * W });
      ctx.globalAlpha = f.a;
      ctx.beginPath(); ctx.arc(x, f.y, f.r, 0, 6.2832); ctx.fillStyle = '#FFFFFF'; ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  function ligarNeve() {
    if (raf || menosMov.matches || document.hidden || document.body.classList.contains('high-contrast')) return;
    if (!cv) {
      cv = document.createElement('canvas'); cv.id = 'natal-neve'; cv.setAttribute('aria-hidden', 'true');
      ctx = cv.getContext('2d');
      document.body.appendChild(cv);
      addEventListener('resize', () => { if (cv) medir(); }, { passive: true });
    }
    cv.hidden = false; medir(); ultimo = 0; raf = requestAnimationFrame(quadro);
  }
  function desligarNeve() {
    if (raf) cancelAnimationFrame(raf); raf = 0;
    if (cv) { ctx.clearRect(0, 0, W, H); cv.hidden = true; }
  }

  let _natalBootAdiado = true;
  function ligarNeveAgendado() {
    if (!_natalBootAdiado) { ligarNeve(); return; }
    _natalBootAdiado = false;
    const go = () => { if (ativo()) ligarNeve(); };
    if (typeof requestIdleCallback === 'function') requestIdleCallback(go, { timeout: 900 });
    else setTimeout(go, 600);
  }
  function sincronizar() {
    if (!document.body) return;
    if (ativo() && document.body.classList.contains('high-contrast')) desligarNeve();
    if (ativo()) { ligarNeveAgendado(); luzes(); }
    else { _natalBootAdiado = false; desligarNeve(); document.querySelectorAll('.natal-luzes').forEach(e => e.remove()); }
  }

  new MutationObserver(sincronizar).observe(document.documentElement, { attributes: true, attributeFilter: ['data-skin'] });
  const obsBody = () => new MutationObserver(sincronizar).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  if (document.body) obsBody(); else document.addEventListener('DOMContentLoaded', obsBody);
  document.addEventListener('visibilitychange', () => { if (document.hidden) desligarNeve(); else sincronizar(); });
  if (menosMov.addEventListener) menosMov.addEventListener('change', () => { desligarNeve(); sincronizar(); });
  /* o destaque é redesenhado a cada atualização: recoloca o fio de luzes quando dados chegam */
  addEventListener('sir:data-ready', () => { if (ativo() && !document.hidden) luzes(); });
  setInterval(() => { if (ativo() && !document.hidden) luzes(); }, 15000);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', sincronizar); else sincronizar();
  addEventListener('load', sincronizar);
})();
;/* ── js/reveillon.js ── */
/* ══════════════════════════════════════════════════════════════
   v259 — Tema "Virada 2026→2027" (Exclusivo do Desenvolvedor)
   Recriação fiel do protótipo Obsidian + Prata + Gold:
   - Barra de contagem regressiva em tempo real + botão Simular Virada 2027
     + seletor Prata 2026 / Transição / Dourado 2027.
   - Overlay celebratório "FELIZ 2027!" com SVG comemorativo.
   - Motor de fogos de artifício Prata & Dourado em tela cheia.
   ══════════════════════════════════════════════════════════════ */
(function () {
  const TARGET_AT = new Date('2027-01-01T00:00:00-03:00').getTime();
  const FW_COLORS = ['#ffffff', '#e2e8f0', '#cbd5e1', '#fef08a', '#fde68a', '#d4af37', '#f3e5ab'];
  const menosMov = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };

  let cv = null, ctx = null, particles = [], raf = 0;
  let celebrationActive = false, autoLaunch = null, cdTimer = 0, subMode = 'transition';

  const ativo = () => document.documentElement.getAttribute('data-skin') === 'reveillon';
  /* v262: liga/desliga uma classe sem reescrever o atributo quando já está como deveria */
  const _cls = (el, nome, on) => { if (el.classList.contains(nome) !== !!on) el.classList.toggle(nome, !!on); };

  try {
    const saved = localStorage.getItem('sir_rev_submode');
    if (saved === 'silver' || saved === 'gold' || saved === 'transition') subMode = saved;
  } catch (e) { window._sirIgnora?.(e, 'reveillon:init'); }

  function aplicarSubModo(mode) {
    subMode = mode;
    try { localStorage.setItem('sir_rev_submode', mode); } catch (e) { window._sirIgnora?.(e, 'reveillon:sub'); }
    if (!document.body) return;
    /* v262: só mexe na classe do body se mudar de verdade — classList.remove/add sempre reescreve o
       atributo "class" e dispara o observador abaixo, que chamava esta função de novo (loop infinito) */
    _cls(document.body, 'theme-silver', ativo() && mode === 'silver');
    _cls(document.body, 'theme-gold', ativo() && mode === 'gold');
    document.querySelectorAll('.rev-submode-btn').forEach(b => {
      const on = b.getAttribute('data-rev-mode') === mode;
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }

  function garantirHudBar() {
    const host = document.getElementById('nf-hero') || document.querySelector('.page-shell');
    if (!host) return;
    let bar = document.getElementById('rev-hud-bar');
    if (bar) return;
    bar = document.createElement('div');
    bar.id = 'rev-hud-bar';
    bar.className = 'rev-hud-bar';
    bar.innerHTML = `
      <div class="rev-hud-left">
        <span class="rev-hud-tag">Virada <b>2027</b></span>
        <div class="rev-hud-clock" id="rev-clock">
          <span id="rev-cd-days">00</span><span class="rev-hud-unit">d</span>
          <span class="rev-hud-sep">:</span>
          <span id="rev-cd-hours">00</span><span class="rev-hud-unit">h</span>
          <span class="rev-hud-sep">:</span>
          <span id="rev-cd-mins">00</span><span class="rev-hud-unit">m</span>
          <span class="rev-hud-sep">:</span>
          <span id="rev-cd-secs">00</span><span class="rev-hud-unit">s</span>
        </div>
        <button type="button" class="rev-btn-sim" id="rev-btn-sim">🎆 Simular Virada 2027</button>
      </div>
      <div class="rev-submodes" role="group" aria-label="Estilo metálico">
        <button type="button" class="rev-submode-btn" data-rev-mode="silver">Prata 2026</button>
        <button type="button" class="rev-submode-btn" data-rev-mode="transition">Transição</button>
        <button type="button" class="rev-submode-btn" data-rev-mode="gold">Dourado 2027</button>
      </div>`;
    host.insertBefore(bar, host.firstChild);
    bar.querySelector('#rev-btn-sim').addEventListener('click', triggerCelebration);
    bar.querySelectorAll('.rev-submode-btn').forEach(btn => {
      btn.addEventListener('click', () => aplicarSubModo(btn.getAttribute('data-rev-mode')));
    });
    aplicarSubModo(subMode);
  }

  function atualizarRelogio() {
    garantirHudBar();
    const diff = TARGET_AT - Date.now();
    const dEl = document.getElementById('rev-cd-days');
    if (!dEl) return;
    if (diff <= 0) {
      dEl.textContent = '00';
      document.getElementById('rev-cd-hours').textContent = '00';
      document.getElementById('rev-cd-mins').textContent = '00';
      document.getElementById('rev-cd-secs').textContent = '00';
      return;
    }
    const p = n => String(n).padStart(2, '0');
    dEl.textContent = p(Math.floor(diff / 86400000));
    document.getElementById('rev-cd-hours').textContent = p(Math.floor((diff % 86400000) / 3600000));
    document.getElementById('rev-cd-mins').textContent = p(Math.floor((diff % 3600000) / 60000));
    document.getElementById('rev-cd-secs').textContent = p(Math.floor((diff % 60000) / 1000));
  }

  function garantirOverlay() {
    let ov = document.getElementById('celebrationOverlay');
    if (ov) return ov;
    ov = document.createElement('div');
    ov.id = 'celebrationOverlay';
    ov.className = 'rev-overlay';
    ov.setAttribute('role', 'dialog');
    ov.setAttribute('aria-modal', 'true');
    ov.setAttribute('aria-labelledby', 'rev-cel-title');
    ov.hidden = true;
    ov.innerHTML = `
      <div class="rev-modal">
        <button type="button" class="rev-modal-x" id="rev-ov-x" aria-label="Fechar">&times;</button>
        <div class="rev-emblem" aria-hidden="true">
          <svg width="32" height="32" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z"/>
          </svg>
        </div>
        <div class="rev-kicker">Transição Concluída • 2026 → 2027</div>
        <h2 class="rev-h2" id="rev-cel-title">FELIZ 2027!</h2>
        <p class="rev-msg">
          Que o novo ano traga ainda mais estabilidade, conexões perfeitas, excelência operacional e conquistas brilhantes para toda a equipe do <b>SIR - COP Rede Fibra</b>!
        </p>
        <svg viewBox="0 0 360 110" class="rev-people-svg" aria-hidden="true">
          <defs>
            <linearGradient id="revPeopleGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#e2e8f0"/>
              <stop offset="50%" stop-color="#fde68a"/>
              <stop offset="100%" stop-color="#d4af37"/>
            </linearGradient>
          </defs>
          <circle cx="45" cy="25" r="2.5" fill="#fde68a" opacity="0.9"/>
          <circle cx="95" cy="15" r="2" fill="#e2e8f0" opacity="0.8"/>
          <circle cx="180" cy="12" r="3" fill="#d4af37" opacity="0.95"/>
          <circle cx="265" cy="18" r="2" fill="#e2e8f0" opacity="0.85"/>
          <circle cx="315" cy="28" r="2.5" fill="#fde68a" opacity="0.9"/>
          <circle cx="70" cy="48" r="9" fill="url(#revPeopleGrad)"/>
          <path d="M52 105 L56 68 L40 42 M88 105 L84 68 L100 40" stroke="url(#revPeopleGrad)" stroke-width="5.5" stroke-linecap="round" fill="none"/>
          <rect x="60" y="60" width="20" height="45" rx="6" fill="url(#revPeopleGrad)"/>
          <circle cx="135" cy="44" r="10" fill="url(#revPeopleGrad)"/>
          <path d="M115 105 L120 65 L105 34 M155 105 L150 65 L165 30" stroke="url(#revPeopleGrad)" stroke-width="6" stroke-linecap="round" fill="none"/>
          <rect x="124" y="56" width="22" height="49" rx="7" fill="url(#revPeopleGrad)"/>
          <circle cx="220" cy="46" r="10" fill="url(#revPeopleGrad)"/>
          <path d="M200 105 L205 66 L188 32 M240 105 L235 66 L252 35" stroke="url(#revPeopleGrad)" stroke-width="6" stroke-linecap="round" fill="none"/>
          <rect x="209" y="58" width="22" height="47" rx="7" fill="url(#revPeopleGrad)"/>
          <circle cx="290" cy="50" r="9" fill="url(#revPeopleGrad)"/>
          <path d="M272 105 L276 70 L262 42 M308 105 L304 70 L318 44" stroke="url(#revPeopleGrad)" stroke-width="5.5" stroke-linecap="round" fill="none"/>
          <rect x="280" y="62" width="20" height="43" rx="6" fill="url(#revPeopleGrad)"/>
        </svg>
        <div class="rev-modal-acts">
          <button type="button" class="rev-act-gold" id="rev-more-fw">🎆 Mais Fogos!</button>
          <button type="button" class="rev-act-sec" id="rev-back-btn">Voltar ao Painel</button>
        </div>
      </div>`;
    document.body.appendChild(ov);
    ov.addEventListener('click', e => { if (e.target === ov) stopCelebration(); });
    ov.querySelector('#rev-ov-x').addEventListener('click', stopCelebration);
    ov.querySelector('#rev-back-btn').addEventListener('click', stopCelebration);
    ov.querySelector('#rev-more-fw').addEventListener('click', () => launchFireworksBurst(6));
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !ov.hidden) stopCelebration(); });
    return ov;
  }

  function resizeCanvas() {
    if (!cv) return;
    cv.width = window.innerWidth;
    cv.height = window.innerHeight;
  }

  function createBurst(x, y) {
    if (particles.length > 260) return;
    const count = 48;
    const mainColor = FW_COLORS[Math.floor(Math.random() * FW_COLORS.length)];
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = Math.random() * 6 + 2;
      particles.push({
        x, y,
        color: Math.random() > 0.3 ? mainColor : '#ffffff',
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        alpha: 1,
        decay: Math.random() * 0.018 + 0.010,
        gravity: 0.06,
        size: Math.random() * 2.2 + 1.1
      });
    }
    ligarCanvas();
  }

  function launchFireworksBurst(n = 3) {
    if (!cv || menosMov.matches || document.body.classList.contains('high-contrast')) return;
    for (let i = 0; i < n; i++) {
      setTimeout(() => {
        if (!cv || !ativo()) return;
        const x = Math.random() * cv.width * 0.8 + cv.width * 0.1;
        const y = Math.random() * cv.height * 0.55 + cv.height * 0.1;
        createBurst(x, y);
      }, i * 260);
    }
  }

  function triggerCelebration() {
    if (!ativo()) return;
    celebrationActive = true;
    const ov = garantirOverlay();
    ov.hidden = false;
    ligarCanvas();
    launchFireworksBurst(5);
    if (autoLaunch) clearInterval(autoLaunch);
    autoLaunch = setInterval(() => { if (celebrationActive && !document.hidden) launchFireworksBurst(2); }, 1400);
  }

  function stopCelebration() {
    celebrationActive = false;
    const ov = document.getElementById('celebrationOverlay');
    if (ov) ov.hidden = true;
    if (autoLaunch) { clearInterval(autoLaunch); autoLaunch = null; }
  }

  function animarFogos() {
    if (!cv || !ctx || particles.length === 0) {
      raf = 0;
      if (cv) { if (ctx) ctx.clearRect(0, 0, cv.width, cv.height); cv.hidden = true; }
      return;
    }
    raf = requestAnimationFrame(animarFogos);
    ctx.clearRect(0, 0, cv.width, cv.height);
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.vx *= 0.98;
      p.vy *= 0.98;
      p.vy += p.gravity;
      p.x += p.vx;
      p.y += p.vy;
      p.alpha -= p.decay;
      if (p.alpha <= 0) { particles.splice(i, 1); continue; }
      const a = Math.max(p.alpha, 0);
      ctx.fillStyle = p.color;
      ctx.globalAlpha = a * 0.24;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * 2.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = a;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function ligarCanvas() {
    if (particles.length === 0 || raf || menosMov.matches || document.hidden || document.body.classList.contains('high-contrast')) return;
    if (!cv) {
      cv = document.createElement('canvas');
      cv.id = 'reveillon-fx';
      cv.setAttribute('aria-hidden', 'true');
      ctx = cv.getContext('2d');
      if (!ctx) { cv = null; return; }
      document.body.appendChild(cv);
      addEventListener('resize', resizeCanvas, { passive: true });
    }
    cv.hidden = false;
    resizeCanvas();
    raf = requestAnimationFrame(animarFogos);
  }

  function desligarCanvas() {
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    particles = [];
    if (cv) { if (ctx) ctx.clearRect(0, 0, cv.width, cv.height); cv.hidden = true; }
  }

  /* v262: o observador da classe do body só age quando o que importa aqui mudou
     (tema Virada ligado/desligado ou alto contraste) — qualquer outra troca de classe é ignorada */
  let _ultimoEstado = '';
  function sincronizarSeMudou() {
    if (!document.body) return;
    const estado = (ativo() ? 'on' : 'off') + (document.body.classList.contains('high-contrast') ? '-hc' : '');
    if (estado === _ultimoEstado) return;
    sincronizar();
  }

  function sincronizar() {
    if (!document.body) return;
    _ultimoEstado = (ativo() ? 'on' : 'off') + (document.body.classList.contains('high-contrast') ? '-hc' : '');
    if (ativo() && !document.body.classList.contains('high-contrast')) {
      aplicarSubModo(subMode);
      ligarCanvas();
      atualizarRelogio();
      if (!cdTimer) {
        cdTimer = setInterval(() => { if (ativo() && !document.hidden) atualizarRelogio(); }, 1000);
      }
    } else {
      _cls(document.body, 'theme-silver', false);
      _cls(document.body, 'theme-gold', false);
      stopCelebration();
      desligarCanvas();
      if (cdTimer) { clearInterval(cdTimer); cdTimer = 0; }
      document.getElementById('rev-hud-bar')?.remove();
    }
  }

  new MutationObserver(sincronizarSeMudou).observe(document.documentElement, { attributes: true, attributeFilter: ['data-skin'] });
  const obsBody = () => new MutationObserver(sincronizarSeMudou).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  if (document.body) obsBody(); else document.addEventListener('DOMContentLoaded', obsBody);
  document.addEventListener('visibilitychange', () => { if (document.hidden) desligarCanvas(); else sincronizar(); });
  if (menosMov.addEventListener) menosMov.addEventListener('change', () => { desligarCanvas(); sincronizar(); });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', sincronizar); else sincronizar();
  addEventListener('load', sincronizar);
})();
;/* ── js/presenca.js ── */
/* ══════════════════════════════════════════════════════════════
   v107 — Pessoas ativas agora
   - Cada aparelho com o painel aberto avisa o servidor a cada 2 min
     (e ao voltar para a tela). O servidor conta quem avisou nos últimos
     5 min — só na memória, nada fica gravado.
   - Rodapé: "N ativos agora" (principal e backup) e, ao tocar, a lista de nomes.
     v108: só aparece para quem entrou como Desenvolvedor (o servidor só devolve
     os números para ele; os demais apenas avisam que estão ativos).
   ══════════════════════════════════════════════════════════════ */

const PRES_MS = 120000;
const _pres = { dados: null, timer: null };

function _presDev() {
  try {
    let id = localStorage.getItem('sir_dev_id');
    if (!id) { id = 'd' + Date.now().toString(36) + Math.random().toString(36).slice(2, 10); localStorage.setItem('sir_dev_id', id); }
    return id;
  } catch (e) { return ''; }
}
const _presVer = () => /\/backup\//.test(location.pathname) ? 'backup' : 'principal';

async function presencaAvisar(verNomes) {
  if (typeof _pushUrl !== 'function' || !_pushUrl() || typeof _pushKey !== 'function' || !_pushKey() || location.protocol !== 'https:') return null;
  try {
    const nome = localStorage.getItem('sir_user_name') || '';
    const r = await fetch(_pushUrl() + '/presenca', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      /* v268: aba em segundo plano também conta — "ativo" = SIR aberto (principal ou backup), não só a aba visível */
      body: JSON.stringify({ key: _pushKey(), dev: _presDev(), nome, ver: _presVer(), verNomes: !!verNomes })
    });
    if (!r.ok) return null;
    const j = await r.json();
    _pres.dados = typeof j.pessoas === 'number' ? j : null;   /* só o Desenvolvedor recebe os números */
    _presRender();
    return _pres.dados;
  } catch (e) { return null; }
}

function _presRender() {
  const d = _pres.dados;
  let el = document.getElementById('presenca-ativos');
  if (!d || typeof sirNivel !== 'function' || sirNivel() !== 'dev') { if (el) el.remove(); return; }
  if (!el) {
    const footer = document.querySelector('.page-footer');
    if (!footer) return;
    el = document.createElement('button');
    el.type = 'button'; el.id = 'presenca-ativos'; el.className = 'presenca-ativos';
    el.addEventListener('click', presencaLista);
    footer.insertBefore(el, footer.querySelector('.footer-ctrls'));
  }
  el.innerHTML = `<i class="presenca-dot" aria-hidden="true"></i><b>${d.pessoas}</b> ativo${d.pessoas === 1 ? '' : 's'} agora`;
  el.title = `${d.pessoas} pessoa${d.pessoas === 1 ? '' : 's'} com o painel aberto nos últimos 5 min · principal: ${d.principal} aparelho${d.principal === 1 ? '' : 's'} · backup: ${d.backup}`;
  el.setAttribute('aria-label', el.title);
}

/* Toque no contador: lista de quem está ativo (se o nível permitir) */
async function presencaLista() {
  const d = await presencaAvisar(true);
  if (!d || !d.lista) return;
  document.getElementById('presenca-pop')?.remove();
  const pop = document.createElement('div');
  pop.id = 'presenca-pop'; pop.className = 'presenca-pop'; pop.setAttribute('role', 'dialog'); pop.setAttribute('aria-label', 'Pessoas ativas agora');
  const min = at => Math.max(0, Math.round((Date.now() - at) / 60000));
  pop.innerHTML = `<div class="presenca-pop-h"><b>Ativos agora</b><span>${d.pessoas} pessoa${d.pessoas === 1 ? '' : 's'} · ${d.aparelhos} aparelho${d.aparelhos === 1 ? '' : 's'}</span>
      <button type="button" class="presenca-x" aria-label="Fechar">&times;</button></div>
    <ul>${d.lista.map(p => `<li><span class="presenca-nome">${escapeHtml(p.nome)}</span>
      <span class="presenca-ver ver-${p.ver}">${p.ver === 'backup' ? 'BACKUP' : 'PRINCIPAL'}</span>
      <span class="presenca-min">${min(p.at) ? 'há ' + min(p.at) + ' min' : 'agora'}</span></li>`).join('')}</ul>`;
  document.body.appendChild(pop);
  const fechar = () => { pop.remove(); document.removeEventListener('click', fora, true); };
  const fora = e => { if (!pop.contains(e.target) && e.target.id !== 'presenca-ativos') fechar(); };
  pop.querySelector('.presenca-x').onclick = fechar;
  setTimeout(() => document.addEventListener('click', fora, true), 0);
}

document.addEventListener('DOMContentLoaded', () => {
  setTimeout(() => presencaAvisar(false), 4000);
  _pres.timer = setInterval(() => presencaAvisar(false), PRES_MS);   /* v268: avisa mesmo com a aba escondida */
  document.addEventListener('visibilitychange', () => { if (!document.hidden) presencaAvisar(false); });
});
;/* ── js/lista-abas.js ── */
/* ══════════════════════════════════════════════════════════════
   Tela de tickets: abas RAL | REC | RAL Qualidade + Cards/Lista
   - As abas trocam o tipo mantendo a mesma área (CF, região, total,
     Minhas áreas ou Lixeira).
   - RAL Qualidade usa a mesma tela de RAL/REC: notas, classificação,
     status, copiar, associar, filtro e CSV funcionam igual. No lugar
     do prazo de SLA aparece há quantos dias a RAL está em tela.
   - Cards/Lista: escolha salva neste aparelho ('sir_ticket_view').
   ══════════════════════════════════════════════════════════════ */

const TRASH_KEY = 'LIXO';
const _isH = k => typeof isHfcKey === 'function' && isHfcKey(k);
function listBase(key) { return isQualKey(key) ? key.slice(QKEY.length) : _isH(key) ? key.slice(HKEY.length) : String(key || ''); }
function listKind(key, isRal) { return isQualKey(key) ? 'qual' : _isH(key) ? 'hfc' : (isRal ? 'ral' : 'rec'); }
function isTrashKey(key) { return listBase(key) === TRASH_KEY; }
function listKeyFor(kind, base) { return kind === 'qual' ? QKEY + base : kind === 'hfc' ? HKEY + base : base; }
function currentListKind() { return listKind(appState.currentModalKey, appState.currentModalType === 'ral'); }

let _listLast = null;   /* [chave, isRal, título] da lista aberta */

function openList(kind, base) {
  openModal(listKeyFor(kind, base), kind !== 'rec', listTitle(kind, base));
}

function _listBar() {
  let bar = document.getElementById('list-bar');
  if (bar) return bar;
  const fb = document.getElementById('modal-filter-bar');
  if (!fb) return null;
  bar = document.createElement('div');
  bar.id = 'list-bar'; bar.className = 'list-bar';
  fb.parentNode.insertBefore(bar, fb);
  bar.addEventListener('click', e => {
    const t = e.target.closest('[data-kind]');
    if (t) { if (!t.classList.contains('on')) openList(t.dataset.kind, listBase(appState.currentModalKey)); return; }
    const v = e.target.closest('[data-view]');
    if (v && !v.classList.contains('on')) {
      setTicketView(v.dataset.view);
      if (typeof saveTableState === 'function')
        saveTableState(appState.currentModalType, appState.currentModalKey, document.getElementById('modal-tbody'));
      if (_listLast) openModal(..._listLast);
    }
  });
  return bar;
}

function renderListBar() {
  const bar = _listBar();
  if (!bar) return;
  const key = appState.currentModalKey, base = listBase(key), kind = currentListKind();
  const hasTabs = modalData.ral[QKEY + base] !== undefined;
  const n = { ral: (modalData.ral[base] || []).filter(it => !it.assoc && !it.ralMae).length, rec: (modalData.rec[base] || []).length, qual: (modalData.ral[QKEY + base] || []).length,
    hfc: typeof HKEY !== 'undefined' ? (modalData.ral[HKEY + base] || []).length : 0 };
  const tab = (k, label) => `<button type="button" role="tab" data-kind="${k}" class="${kind === k ? 'on' : ''}" aria-selected="${kind === k}"><span class="lt-label">${label}</span> <b>${n[k]}</b></button>`;
  const view = getTicketView();
  bar.innerHTML =
    (hasTabs ? `<div class="v2-seg list-tabs" role="tablist" aria-label="Tipo de ticket">${tab('ral', 'RAL')}${tab('rec', 'REC')}${tab('qual', '<span class="lt-long">RAL </span>Qualidade')}${typeof HKEY !== 'undefined' && modalData.ral[HKEY + base] !== undefined ? tab('hfc', 'HFC') : ''}</div>` : '<span></span>') +
    `<span class="list-bar-extra" id="list-bar-extra"></span>` +
    `<div class="v2-seg list-view" role="group" aria-label="Exibir tickets como">
       <button type="button" data-view="cards" class="${view === 'cards' ? 'on' : ''}" title="Exibir os tickets em cards">Cards</button>
       <button type="button" data-view="list" class="${view === 'list' ? 'on' : ''}" title="Exibir os tickets em lista">Lista</button>
     </div>`;
  const th = document.querySelector('#modal-overlay th.sla-col');
  if (th) th.textContent = isTrashKey(key) ? 'Saída' : kind === 'qual' ? 'Em tela' : 'Prazo SLA';
  document.dispatchEvent(new CustomEvent('sir-list-bar', { detail: { key, base, kind } }));
}

function qualDaysBadge(abertura) {
  const d = typeof calcDiasEmTela === 'function' ? calcDiasEmTela(abertura) : 0;
  return `<span class="sla-badge sla-days${d >= 7 ? ' sla-days-crit' : ''}" title="Há ${d} dia${d === 1 ? '' : 's'} em tela">${d} dia${d === 1 ? '' : 's'}</span>`;
}

document.addEventListener('DOMContentLoaded', () => {
  /* Qualidade: dias em tela no lugar do prazo de SLA */
  const _sla = buildSlaCellHTML;
  buildSlaCellHTML = function (abertura) {
    if (isQualKey(appState.currentModalKey)) return qualDaysBadge(abertura);
    return _sla.apply(this, arguments);
  };

  /* Texto copiado de uma RAL de Qualidade: dias em tela no lugar do SLA */
  const _fmt = formatTicketWA;
  formatTicketWA = function (item) {
    const t = _fmt.apply(this, arguments);
    if (!item || item.extra !== 'QUALIDADE') return t;
    const d = typeof calcDiasEmTela === 'function' ? calcDiasEmTela(item.abertura) : 0;
    return t.split('\n').map(l => l.startsWith('⏳ SLA:') ? `📆 Em tela há ${d} dia${d === 1 ? '' : 's'}` : l).join('\n');
  };

  const _open = openModal;
  openModal = function (dataKey, isRal, title) {
    _listLast = [dataKey, isRal, title];
    const ov = document.getElementById('modal-overlay');
    if (ov) { ov.classList.toggle('is-qual', isQualKey(dataKey)); ov.classList.toggle('is-hfc', _isH(dataKey)); ov.classList.toggle('trash-ro', isTrashKey(dataKey)); }
    const r = _open.apply(this, arguments);
    /* Com a tela já aberta: redesenha notas, classificações e (na lixeira) a hora da saída */
    if (typeof _snRefreshOpenModal === 'function') _snRefreshOpenModal();
    renderListBar();
    return r;
  };
});
;/* ── js/tickets-ui.js ── */
/* ══════════════════════════════════════════════════════════════
   Tela de tickets — complementos do novo visual (v45)
   - Título em duas linhas (título + área)
   - Botão de opções ao lado da busca: abre Ordenar / Filtrar status / CSV
   - (v58) Botão "Detalhes" removido: nota e status ficam sempre à vista
   - Rodapé com a contagem de tickets (toque: volta ao topo)
   Nada aqui muda dados: só organiza o que já existe na tela.
   ══════════════════════════════════════════════════════════════ */
const LS_TK_OPTS = 'sir_ticket_opts';   // '1' = opções abertas

function _tkContent() { return document.querySelector('#modal-overlay .modal-content'); }

/* Título: "RAL's em tela no CF NO2 - Norte 2 - RJ" → título + subtítulo.
   O texto do elemento continua igual (o nome do CSV usa esse texto).
   O trecho "RAL's em tela no " fica em .mt-pre: com as abas na tela ele é
   escondido (a aba já diz o tipo) e o título vira só "CF NO2". */
function _tkSplitTitle() {
  const el = document.getElementById('modal-title');
  if (!el || el.querySelector('.mt-main')) return;
  const txt = el.textContent, i = txt.indexOf(' - ');
  const mainTxt = i > 0 ? txt.slice(0, i) : txt;
  const pre = mainTxt.match(/^(.*\bem tela no )(CF .+)$/);
  if (i < 1 && !pre) return;
  el.textContent = '';
  const mk = (parent, cls, t) => { const s = document.createElement('span'); s.className = cls; s.textContent = t; parent.appendChild(s); return s; };
  const main = mk(el, 'mt-main', pre ? '' : mainTxt);
  if (pre) { mk(main, 'mt-pre', pre[1]); main.appendChild(document.createTextNode(pre[2])); }
  if (i > 0) { mk(el, 'mt-sep', ' - '); mk(el, 'mt-sub', txt.slice(i + 3)); }
}

/* Botão Cards/Lista ao lado da busca: um toque alterna a exibição.
   Usa os mesmos botões (agora escondidos) da barra de abas, então a troca
   continua passando pelo caminho de sempre. */
function _tkEnsureViewBtn() {
  let btn = document.getElementById('btn-tk-view');
  if (!btn) {
    const fb = document.getElementById('modal-filter-bar');
    if (!fb) return;
    btn = document.createElement('button');
    btn.type = 'button'; btn.id = 'btn-tk-view'; btn.className = 'btn-tk-view';
    btn.addEventListener('click', () => {
      const other = document.querySelector('#list-bar .list-view [data-view]:not(.on)');
      if (other) other.click();
    });
    fb.appendChild(btn);
  }
  const cards = typeof getTicketView === 'function' ? getTicketView() === 'cards' : true;
  btn.dataset.viewNow = cards ? 'cards' : 'list';
  btn.title = cards ? 'Exibindo em cards — toque para ver em lista' : 'Exibindo em lista — toque para ver em cards';
  btn.setAttribute('aria-label', btn.title);
}

/* Botões só com ícone precisam de nome para leitores de tela */
function _tkLabelIconBtns() {
  const a = document.getElementById('btn-modal-copy-all'), s = document.getElementById('btn-modal-copy-sel');
  if (a && !a.getAttribute('aria-label')) a.setAttribute('aria-label', 'Copiar todos');
  if (s && !s.getAttribute('aria-label')) s.setAttribute('aria-label', 'Copiar selecionados');
}

function _tkSetOpts(open) {
  const c = _tkContent(), btn = document.getElementById('btn-tk-opts');
  if (c) c.classList.toggle('tk-opts-open', open);
  if (btn) btn.setAttribute('aria-expanded', String(open));
}

function _tkEnsureOptsBtn() {
  if (document.getElementById('btn-tk-opts')) return;
  const fb = document.getElementById('modal-filter-bar');
  if (!fb) return;
  const btn = document.createElement('button');
  btn.type = 'button'; btn.id = 'btn-tk-opts'; btn.className = 'btn-tk-opts';
  btn.title = 'Opções: ordenar, filtrar status e exportar CSV';
  btn.setAttribute('aria-label', btn.title);
  btn.addEventListener('click', () => {
    const open = !_tkContent().classList.contains('tk-opts-open');
    _tkSetOpts(open);
    try { localStorage.setItem(LS_TK_OPTS, open ? '1' : '0'); } catch (e) { window._sirIgnora?.(e, 'tickets-ui:77'); }
    if (open) { const b = document.getElementById('modal-body-scroll'); if (b) b.scrollTop = 0; }
  });
  fb.appendChild(btn);
  let open = false;
  try { open = localStorage.getItem(LS_TK_OPTS) === '1'; } catch (e) { window._sirIgnora?.(e, 'tickets-ui:82'); }
  _tkSetOpts(open);
}

/* Detalhes: mostra/esconde nota e status do cartão */
function toggleTicketDetails(btn) {
  const row = btn.closest('tr.ticket-row');
  if (!row) return;
  const open = row.classList.toggle('tk-det-open');
  btn.setAttribute('aria-expanded', String(open));
}

/* Rodapé com a contagem */
function _tkEnsureFoot() {
  let f = document.getElementById('tk-foot');
  if (f) return f;
  const body = document.getElementById('modal-body-scroll');
  if (!body) return null;
  f = document.createElement('button');
  f.type = 'button'; f.id = 'tk-foot'; f.className = 'tk-foot'; f.title = 'Voltar ao início da lista';
  f.innerHTML = '<span id="tk-foot-txt"></span>';
  f.addEventListener('click', () => body.scrollTo({ top: 0, behavior: 'smooth' }));
  body.parentNode.insertBefore(f, body.nextSibling);
  return f;
}

function _tkCount() {
  const tbody = document.getElementById('modal-tbody');
  if (!tbody) return 0;
  let n = 0;
  tbody.querySelectorAll('tr.ticket-row').forEach(r => { if (r.style.display !== 'none' && !r.hidden) n++; });
  return n;
}

let _tkFootT = null;
function _tkUpdateFoot() {
  clearTimeout(_tkFootT);
  _tkFootT = setTimeout(() => {
    const f = _tkEnsureFoot(); if (!f) return;
    const n = _tkCount();
    document.getElementById('tk-foot-txt').textContent =
      n === 0 ? 'Nenhum ticket encontrado' : `${n} ticket${n === 1 ? '' : 's'} encontrado${n === 1 ? '' : 's'}`;
  }, 60);
}

/* ── v281: parte 6 da migração React — na BACKUP, os botões e o rodapé acima vêm do React
   (react/src/TicketsBarra.jsx, mesmos ids e classes). Sem o React pronto, ficam os de cima. ── */
function _tkReact() {
  return typeof SIR_IS_BACKUP !== 'undefined' && SIR_IS_BACKUP && window.SirReact && SirReact.montarBarraTickets;
}
const _tkR = { barra: null, rodape: null, n: null };
function _tkReactBarra() {
  const fb = document.getElementById('modal-filter-bar');
  if (!fb) return;
  if (!_tkR.barra || !_tkR.barra.isConnected) {
    /* tira os botões antigos (criados antes do React chegar) */
    ['btn-tk-opts', 'btn-tk-view'].forEach(id => document.getElementById(id)?.remove());
    _tkR.barra = document.createElement('span');
    _tkR.barra.className = 'tk-react-barra';
    _tkR.barra.style.display = 'contents';   /* os botões continuam como filhos diretos da barra no layout */
    fb.appendChild(_tkR.barra);
  }
  let aberto = false;
  try { aberto = localStorage.getItem(LS_TK_OPTS) === '1'; } catch (e) { window._sirIgnora?.(e, 'tickets-ui:react'); }
  const c = _tkContent();
  if (c) c.classList.toggle('tk-opts-open', aberto);
  SirReact.montarBarraTickets(_tkR.barra, {
    vista: typeof getTicketView === 'function' ? getTicketView() : 'cards',
    opcoesAbertas: aberto,
    aoTrocarVista: () => {
      const other = document.querySelector('#list-bar .list-view [data-view]:not(.on)');
      if (other) other.click();
      _tkReactBarra();
    },
    aoOpcoes: open => {
      try { localStorage.setItem(LS_TK_OPTS, open ? '1' : '0'); } catch (e) { window._sirIgnora?.(e, 'tickets-ui:react'); }
      if (open) { const b = document.getElementById('modal-body-scroll'); if (b) b.scrollTop = 0; }
      _tkReactBarra();
    },
  });
}
function _tkReactRodape() {
  const body = document.getElementById('modal-body-scroll');
  if (!body) return;
  if (!_tkR.rodape || !_tkR.rodape.isConnected) {
    document.getElementById('tk-foot')?.remove();
    _tkR.rodape = document.createElement('span');
    _tkR.rodape.className = 'tk-react-rodape';
    _tkR.rodape.style.display = 'contents';
    body.parentNode.insertBefore(_tkR.rodape, body.nextSibling);
  }
  SirReact.montarRodapeTickets(_tkR.rodape, { n: _tkR.n, aoTopo: () => body.scrollTo({ top: 0, behavior: 'smooth' }) });
}
/* No modo React a contagem do rodapé passa por aqui.
   ATENÇÃO: esta troca precisa vir ANTES do DOMContentLoaded abaixo (o MutationObserver guarda a função daquele momento). */
const _tkUpdateFootAntigo = _tkUpdateFoot;
_tkUpdateFoot = function () {
  if (!_tkReact()) return _tkUpdateFootAntigo();
  clearTimeout(_tkFootT);
  _tkFootT = setTimeout(() => { _tkR.n = _tkCount(); _tkReactRodape(); }, 60);
};

document.addEventListener('DOMContentLoaded', () => {
  _tkEnsureOptsBtn();
  _tkEnsureViewBtn();
  _tkLabelIconBtns();
  _tkEnsureFoot();
  /* Disparado por lista-abas.js sempre que a tela de tickets abre ou troca de aba */
  document.addEventListener('sir-list-bar', () => {
    if (_tkReact()) { _tkReactBarra(); _tkReactRodape(); }   /* v281: BACKUP com React */
    else { _tkEnsureOptsBtn(); _tkEnsureViewBtn(); }
    _tkLabelIconBtns(); _tkSplitTitle(); _tkUpdateFoot();
  });
  const tbody = document.getElementById('modal-tbody');
  if (tbody && 'MutationObserver' in window) {
    new MutationObserver(_tkUpdateFoot).observe(tbody, { childList: true, subtree: true, attributes: true, attributeFilter: ['style', 'hidden'] });
  }
});
;/* ── js/tickets-cel.js ── */
/* v274 — Lista de tickets no celular (par de css/tickets-cel.css), só BACKUP.
   Marca a janela como "entrando" por um instante ao abrir, para os cards
   aparecerem um por vez só na abertura (ordenar ou atualizar não repete). */
(function () {
  if (!/\/backup\//.test(location.pathname) || typeof openModal !== 'function') return;
  const orig = openModal;
  openModal = function () {
    const r = orig.apply(this, arguments);
    const ov = document.getElementById('modal-overlay');
    if (ov) {
      ov.classList.remove('tkc-entrando'); void ov.offsetWidth;
      ov.classList.add('tkc-entrando');
      clearTimeout(ov._tkc); ov._tkc = setTimeout(() => ov.classList.remove('tkc-entrando'), 1000);
    }
    return r;
  };
})();
;/* ── js/pdf-cf.js ── */
/* ══════════════════════════════════════════════════════════════
   Relatório Executivo em PDF — CF / RAL / REC / RAL de Qualidade (v226)
   - Botão no topo do modal (ao lado de Associar): gera PDF único com
     RAL, REC e RAL de Qualidade da área/CF aberta.
   - Botão dentro de cada tela (na barra de filtros/opções): gera PDF
     exclusivo da aba ativa (RAL, REC, RAL de Qualidade ou HFC).
   - Botão no modal dedicado "RALs de Qualidade": gera PDF de Qualidade.
   - Formato executivo em linha (A4 Paisagem) com todas as notas
     explicativas articuladas e nome de quem adicionou cada nota.
   - v226: acessa símbolos globais léxicos (const/let de topo) diretamente,
     sem prefixo window., garantindo 100% dos tickets, notas e contagens reais.
   ══════════════════════════════════════════════════════════════ */
(function (global) {
  'use strict';

  const KIND_META = {
    ral:  { label: 'RAL',              btnLabel: 'PDF RAL',       accent: [239, 68, 68],  soft: [254, 242, 242], border: [252, 165, 165], dark: [185, 28, 28]  },
    rec:  { label: 'REC',              btnLabel: 'PDF REC',       accent: [245, 158, 11], soft: [255, 251, 235], border: [252, 211, 77],  dark: [180, 83, 9]   },
    qual: { label: 'RAL de Qualidade', btnLabel: 'PDF Qualidade', accent: [139, 92, 246], soft: [245, 243, 255], border: [196, 181, 253], dark: [109, 40, 217] },
    hfc:  { label: 'HFC',              btnLabel: 'PDF HFC',       accent: [20, 184, 166], soft: [240, 253, 250], border: [153, 246, 228], dark: [15, 118, 110] }
  };

  let _busy = false;
  let _jspdfCtor = null;

  function _notify(msg, tone) {
    if (typeof showActionToast === 'function') showActionToast(msg, tone || 'info');
  }

  function _loadJsPDF() {
    if (_jspdfCtor) return Promise.resolve(_jspdfCtor);
    if (global.jspdf && global.jspdf.jsPDF) {
      _jspdfCtor = global.jspdf.jsPDF;
      return Promise.resolve(_jspdfCtor);
    }
    return new Promise((resolve, reject) => {
      const existing = document.querySelector('script[src*="jspdf-"]');
      if (existing) {
        existing.addEventListener('load', () => {
          _jspdfCtor = global.jspdf && global.jspdf.jsPDF;
          _jspdfCtor ? resolve(_jspdfCtor) : reject(new Error('jspdf'));
        }, { once: true });
        existing.addEventListener('error', () => reject(new Error('rede')), { once: true });
        return;
      }
      const s = document.createElement('script');
      s.src = 'assets/vendor/jspdf-2.5.2.umd.min.js';
      s.onload = () => {
        _jspdfCtor = global.jspdf && global.jspdf.jsPDF;
        _jspdfCtor ? resolve(_jspdfCtor) : reject(new Error('jspdf'));
      };
      s.onerror = () => { s.remove(); reject(new Error('rede')); };
      document.head.appendChild(s);
    });
  }

  /* Sanitiza texto para WinAnsi (Helvetica do jsPDF) preservando acentos do português */
  function _cleanText(v) {
    const s = String(v == null ? '' : v)
      .replace(/\r\n?/g, '\n')
      .replace(/\u00A0/g, ' ')
      .replace(/[≥]/g, '>=')
      .replace(/[≤]/g, '<=')
      .replace(/[→➔➜]/g, '->')
      .replace(/[←]/g, '<-')
      .replace(/[✕✖]/g, 'x')
      .replace(/[✓✔]/g, 'OK')
      .replace(/[•●◦▪]/g, '-')
      .replace(/[–—]/g, '-');
    let out = '';
    for (let i = 0; i < s.length; i++) {
      const cp = s.codePointAt(i);
      if (cp > 0xFFFF) { i++; continue; }
      if (cp === 0x0A || cp === 0x09 || (cp >= 0x20 && cp <= 0xFF)) {
        out += s[i];
      } else if (cp >= 0x2000 && cp <= 0x206F) {
        if (cp === 0x2018 || cp === 0x2019) out += "'";
        else if (cp === 0x201C || cp === 0x201D) out += '"';
        else if (cp === 0x2026) out += '...';
      }
    }
    return out.replace(/[ \t]+\n/g, '\n').trim();
  }

  function _singleLine(v) {
    return _cleanText(v).replace(/\s+/g, ' ').trim();
  }

  /* Quebra inteligente de notas (alinhada ao formatNoteHTML de shared-notes.js) */
  function _articulateNoteLines(raw) {
    let s = _cleanText(raw);
    if (!s) return [];
    if (!s.includes('\n') && s.length > 55) {
      s = s
        .replace(/\.\s+(?=[A-ZÀ-Ú]{3,})/g, '.\n')
        .replace(/\s+(?=[A-Z]{2,}\d{2,}[A-Z0-9]*_[A-Z0-9-]+)/g, '\n- ')
        .replace(/\s+(?=(?:DESIGNA[CÇ][ÕO]ES?(?:\s+DE\s+\w+)?|MEDIDO|STATUS|PREVIS[ÃA]O|ENDERE[CÇ]O|CONTATO|T[ÉE]CNICO|EQUIPE|MOTIVO|CAUSA|A[CÇ][ÃA]O|PONTO|DIST[ÂA]NCIA|ATUALIZA[CÇ][ÃA]O|OBS(?:ERVA[CÇ][ÃA]O)?)\s*:)/gi, '\n');
    }
    const rawLines = s.split('\n');
    const lines = [];
    let prevBlank = false;
    for (const ln of rawLines) {
      const t = ln.trim();
      if (!t) {
        if (lines.length && !prevBlank) { lines.push(''); prevBlank = true; }
        continue;
      }
      prevBlank = false;
      lines.push(t);
    }
    return lines;
  }

  function _fmtDtHora(ms) {
    if (!ms) return '';
    return new Date(ms).toLocaleString('pt-BR', {
      day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit'
    }).replace(',', '');
  }

  function _fmtAgoraFull() {
    return new Date().toLocaleString('pt-BR', {
      day: '2-digit', month: '2-digit', year: 'numeric',
      hour: '2-digit', minute: '2-digit'
    }).replace(',', ' as');
  }

  function _hexToRgb(hex, fallback) {
    const m = String(hex || '').trim().match(/^#?([0-9a-f]{6})$/i);
    if (!m) return fallback || [100, 116, 139];
    const n = parseInt(m[1], 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function _regiaoDoCf(cf) {
    if (!cf || typeof REGIONS === 'undefined') return '';
    for (const [rn, cfs] of Object.entries(REGIONS)) {
      if (Object.prototype.hasOwnProperty.call(cfs, cf)) return rn;
    }
    return '';
  }

  function _areaMeta(base) {
    const b = String(base || 'ALL');
    const names = typeof CF_NAMES !== 'undefined' ? CF_NAMES : {};
    const isCf = typeof _isCfKey === 'function' ? _isCfKey(b) : Boolean(names[b]);
    if (isCf) {
      const nm = names[b] || '';
      const reg = _regiaoDoCf(b);
      return {
        base: b,
        title: nm ? `CF ${b} - ${nm}` : `CF ${b}`,
        sub: reg ? `Regiao ${reg}` : 'Area operacional',
        slug: 'CF_' + b
      };
    }
    if (b === 'ALL') {
      return { base: b, title: 'Total RRE - RJ / ES', sub: 'Consolidado de todas as CFs do painel', slug: 'Total_RRE' };
    }
    if (b === 'MY_AREAS_V2') {
      const saved = typeof getUserSavedAreas === 'function' ? getUserSavedAreas() : [];
      return {
        base: b,
        title: 'Minhas Areas',
        sub: saved.length ? `CFs selecionadas: ${saved.join(', ')}` : 'Selecao personalizada',
        slug: 'Minhas_Areas'
      };
    }
    if (b === 'LIXO') {
      return { base: b, title: 'Lixeira - Saidas Recentes', sub: 'Tickets que sairam de tela recentemente', slug: 'Lixeira' };
    }
    return { base: b, title: `Regiao ${b}`, sub: 'Consolidado regional', slug: b };
  }

  function _loadQualExtraMap() {
    try { return JSON.parse(localStorage.getItem('sir_qualidade_v1') || '{}') || {}; }
    catch (e) { global._sirIgnora?.(e, 'pdf-cf:qual-ls'); return {}; }
  }

  function _qualExtraKey(item) {
    return `${item.cfOrigem}::${item.ticket}`.replace(/[^A-Za-z0-9:./-]/g, '_');
  }

  function _slaSummary(item, kind) {
    if (kind === 'qual') {
      const dias = typeof calcDiasEmTela === 'function' ? calcDiasEmTela(item.abertura) : 0;
      const tone = dias >= 7 ? 'lost' : dias >= 3 ? 'warn' : 'qual';
      return {
        text: dias === 0 ? 'Hoje (0 dias)' : `${dias} dia${dias === 1 ? '' : 's'} em tela`,
        tone,
        dias,
        lost: dias >= 7,
        urgent: dias >= 3 && dias < 7
      };
    }
    const r = typeof calcSla === 'function' ? calcSla(item.abertura || '', kind !== 'rec', item.slaH || 0) : null;
    if (!r) return { text: 'SLA N/D', tone: 'muted', dias: 0, lost: false, urgent: false };
    const fmt = ms => {
      const h = Math.floor(ms / 3600000), m = Math.floor((ms % 3600000) / 60000);
      return h > 0 ? `${h}h${String(m).padStart(2, '0')}m` : `${m}m`;
    };
    if (r.remaining <= 0) {
      return { text: `SLA PERDIDO +${fmt(Math.abs(r.remaining))}`, tone: 'lost', dias: 0, lost: true, urgent: true };
    }
    if (r.remaining < 3600000) {
      return { text: `${fmt(r.remaining)} restantes`, tone: 'urgent', dias: 0, lost: false, urgent: true };
    }
    if (r.remaining < 7200000) {
      return { text: `${fmt(r.remaining)} restantes`, tone: 'warn', dias: 0, lost: false, urgent: true };
    }
    return { text: `${fmt(r.remaining)} restantes`, tone: 'ok', dias: 0, lost: false, urgent: false };
  }

  function _activeDomFilter() {
    const q = (document.getElementById('modal-filter-input')?.value || '').trim();
    const tags = typeof tagFilter !== 'undefined' && tagFilter && tagFilter.size
      ? [...tagFilter] : [];
    if (!q && !tags.length) return { active: false, label: '', visibleIds: null };

    const visibleIds = new Set();
    document.querySelectorAll('#modal-tbody tr.ticket-row').forEach(r => {
      if (r.style.display !== 'none' && !r.classList.contains('tag-hidden') && !r.hidden) {
        visibleIds.add(r.dataset.identity);
      }
    });
    const parts = [];
    if (q) parts.push(`Busca: "${q}"`);
    if (tags.length) {
      const names = tags.map(k => {
        if (k === 'none') return 'Sem classificacao';
        if (k.startsWith('ev:')) return 'Evento';
        const t = typeof getTicketTag === 'function' ? getTicketTag(k) : null;
        return t ? t.label : k;
      });
      parts.push(`Classificacao: ${names.join(', ')}`);
    }
    return { active: true, label: parts.join(' · '), visibleIds };
  }

  function _qualItemsFallback(base) {
    if (typeof qualidadeItems === 'undefined' || !Array.isArray(qualidadeItems) || !qualidadeItems.length) return [];
    const regs = typeof REGIONS !== 'undefined' ? REGIONS : {};
    let cfs = null;
    if (base === 'ALL') cfs = null;
    else if (base === 'MY_AREAS_V2') cfs = new Set(typeof getUserSavedAreas === 'function' ? getUserSavedAreas() : []);
    else if (regs[base]) cfs = new Set(Object.keys(regs[base]));
    else cfs = new Set([base]);
    return qualidadeItems
      .filter(i => !cfs || cfs.has(i.cfOrigem))
      .map(i => ({ ticket: i.ticket, designacao: i.designacao, extra: 'QUALIDADE', cfOrigem: i.cfOrigem, abertura: i.abertura || '' }));
  }

  function _rawItemsFor(kind, base) {
    const md = typeof modalData !== 'undefined' ? modalData : null;
    if (md) {
      if (kind === 'ral') return (md.ral && md.ral[base]) || [];
      if (kind === 'rec') return (md.rec && md.rec[base]) || [];
      if (kind === 'qual') {
        const qk = typeof QKEY === 'string' ? QKEY : 'Q:';
        const arr = md.ral && md.ral[qk + base];
        if (Array.isArray(arr)) return arr;
      }
      if (kind === 'hfc') {
        const hk = typeof HKEY === 'string' ? HKEY : 'H:';
        return (md.ral && md.ral[hk + base]) || [];
      }
    }
    if (kind === 'qual') return _qualItemsFallback(base);
    return [];
  }

  /* Busca estado alternativo no appState.ticketStates caso a designação tenha mudado sem alias salvo */
  function _findFallbackState(states, tk, item, primaryId) {
    if (states[primaryId]) return { st: states[primaryId], id: primaryId };
    if (typeof normTicket !== 'function') return { st: {}, id: primaryId };
    const tNorm = normTicket(item.ticket);
    if (!tNorm) return { st: {}, id: primaryId };
    const cfNorm = typeof normalizeStr === 'function' ? normalizeStr(item.cfOrigem) : String(item.cfOrigem || '').toUpperCase();
    const prefix = `${tk}::${tNorm}::${cfNorm ? cfNorm + '::' : ''}`;
    for (const k of Object.keys(states)) {
      if (k.startsWith(prefix)) return { st: states[k] || {}, id: k };
    }
    return { st: {}, id: primaryId };
  }

  function _collectNotesFor(identity, fallbackId, st) {
    let notes = [];
    if (typeof getTicketNotes === 'function') {
      notes = getTicketNotes(identity);
      if (!notes.length && fallbackId && fallbackId !== identity) {
        notes = getTicketNotes(fallbackId);
      }
    } else {
      let list = Array.isArray(st.notes) ? st.notes.slice() : [];
      if (!list.length && st.obs) list = [{ i: 'legacy', t: st.obs, by: st.noteBy || '', at: st.noteAt || st.ts || 0 }];
      notes = list.sort((a, b) => (a.at || 0) - (b.at || 0));
    }
    return Array.isArray(notes) ? notes : [];
  }

  function _buildRows(kind, base, filterInfo, qlMap) {
    const tk = kind === 'rec' ? 'rec' : 'ral';
    const items = _rawItemsFor(kind, base);
    const asObj = typeof appState !== 'undefined' && appState ? appState : {};
    const states = asObj.ticketStates || {};
    const newSet = (asObj.allNewIdentities && asObj.allNewIdentities[tk]) || new Set();
    const parseAb = typeof parseAbertura === 'function' ? parseAbertura : () => 0;

    const rows = [];
    for (const item of items) {
      const identity = typeof makeIdentity === 'function' ? makeIdentity(tk, item) : `${tk}:${item.ticket}`;
      if (filterInfo && filterInfo.active && filterInfo.visibleIds && !filterInfo.visibleIds.has(identity)) {
        continue;
      }
      const resolved = _findFallbackState(states, tk, item, identity);
      const st = resolved.st || {};
      const tag = typeof getTicketTag === 'function' ? getTicketTag(st.eventColor) : null;
      const obsSt = st.obsStatus && st.obsStatus !== 'none' && typeof OBS_STATUSES !== 'undefined'
        ? OBS_STATUSES.find(x => x.key === st.obsStatus) : null;
      const ev = typeof evOf === 'function'
        ? (evOf(identity) || (resolved.id !== identity ? evOf(resolved.id) : null))
        : (st.ev && st.ev.id ? st.ev : null);

      const notes = _collectNotesFor(identity, resolved.id, st);

      /* Complemento estruturado do modal dedicado RALs de Qualidade, se preenchido */
      const qExtra = kind === 'qual' && qlMap ? qlMap[_qualExtraKey(item)] : null;
      const qualMeta = [];
      if (qExtra) {
        if (qExtra.motivo) qualMeta.push(`Motivo: ${qExtra.motivo}`);
        if (qExtra.tecnologia) qualMeta.push(`Tecnologia: ${qExtra.tecnologia}`);
        if (qExtra.status) qualMeta.push(`Status Analise: ${qExtra.status}`);
        if (qExtra.observacao) qualMeta.push(`Observacao: ${qExtra.observacao}`);
        if (qExtra.planoAcao) qualMeta.push(`Plano de Acao: ${qExtra.planoAcao}`);
      }

      const sla = _slaSummary(item, kind);
      const normKey = typeof TAG_NORMALIZADO === 'string' ? TAG_NORMALIZADO : 'pend-encerramento';
      const isNorm = Boolean(tag && tag.key === normKey);
      const isAssoc = Boolean(kind === 'ral' && (item.assoc || item.ralMae));

      rows.push({
        kind,
        identity,
        ticket: _singleLine(item.ticket || 'N/D'),
        cf: _singleLine(item.cfOrigem || ''),
        designacao: _singleLine(item.designacao && item.designacao !== 'N/D' ? item.designacao : '-'),
        detalhe: kind === 'qual' ? 'QUALIDADE' : _singleLine(item.extra || ''),
        abertura: _singleLine(item.abertura || '-'),
        abMs: parseAb(item.abertura || ''),
        sla,
        isNew: newSet.has(identity),
        manual: Boolean(item.manual),
        isAssoc,
        ralMae: _singleLine(item.ralMae || item.vide || ''),
        ev,
        tag,
        obsStatus: obsSt,
        notes,
        qualMeta,
        isNorm
      });
    }

    rows.sort((a, b) => {
      if (a.isNorm !== b.isNorm) return a.isNorm ? 1 : -1;
      const aEv = a.ev ? a.ev.id : '';
      const bEv = b.ev ? b.ev.id : '';
      if (aEv !== bEv) {
        if (aEv && !bEv) return -1;
        if (!aEv && bEv) return 1;
        if (aEv && bEv) return aEv.localeCompare(bEv);
      }
      if (kind === 'qual') return b.sla.dias - a.sla.dias || b.abMs - a.abMs;
      return b.abMs - a.abMs;
    });

    return rows;
  }

  /* Converte notas em blocos pré-quebrados para medição exata e paginação limpa */
  function _prepareRowBlocks(doc, row, colW) {
    const c1 = [];
    c1.push({ text: row.ticket, style: 'bold', size: 8.8, color: [15, 23, 42] });
    const subFlags = [];
    if (row.isNew) subFlags.push('NOVO');
    if (row.manual) subFlags.push('MANUAL');
    if (subFlags.length) c1.push({ text: subFlags.join(' · '), style: 'bold', size: 6.8, color: [180, 83, 9] });
    if (row.ralMae) c1.push({ text: `Assoc: ${row.ralMae}`, style: 'normal', size: 7, color: [29, 78, 216], wrap: true });
    if (row.ev) {
      const prefix = row.ev.k === 'vide' ? (row.ev.pi === row.identity ? '* PRINCIPAL' : 'VIDE') : 'EVENTO';
      const evLabel = row.ev.k === 'vide' && row.ev.pi === row.identity ? `* PRINCIPAL (${row.ev.n})` : `${prefix}: ${row.ev.n}`;
      c1.push({ text: _singleLine(evLabel), style: 'bold', size: 6.8, color: [79, 70, 229], wrap: true });
    }

    doc.setFont('helvetica', 'bold'); doc.setFontSize(7.8);
    const desigLines = doc.splitTextToSize(_cleanText(row.designacao), colW[1] - 10);
    doc.setFont('helvetica', 'normal'); doc.setFontSize(7.2);
    const detLabel = row.kind === 'rec' && row.detalhe ? `Cliente: ${row.detalhe}` : row.detalhe;
    const detLines = detLabel ? doc.splitTextToSize(_cleanText(detLabel), colW[1] - 10) : [];

    const noteBlocks = [];
    if (row.qualMeta.length) {
      const qLines = [];
      for (const qm of row.qualMeta) {
        doc.setFont('helvetica', 'normal'); doc.setFontSize(7.6);
        for (const l of doc.splitTextToSize(_cleanText(qm), colW[4] - 16)) qLines.push(l);
      }
      noteBlocks.push({
        isQualMeta: true,
        header: 'ANALISE DE QUALIDADE',
        lines: qLines,
        accent: [124, 58, 237]
      });
    }

    for (const n of row.notes) {
      const author = _singleLine(n.by || '') || 'Equipe COP Rede';
      const when = _fmtDtHora(n.at);
      const meta = `${n.cr ? '[COP REDE] ' : ''}${author}${when ? ' · ' + when : ''}${n.et ? ' (editada)' : ''}`;
      const rawLines = _articulateNoteLines(n.t);
      const wrapped = [];
      doc.setFont('helvetica', 'normal'); doc.setFontSize(7.8);
      for (const rl of rawLines) {
        if (rl === '') { wrapped.push(''); continue; }
        const parts = doc.splitTextToSize(rl, colW[4] - 18);
        for (const p of parts) wrapped.push(p);
      }
      if (!wrapped.length) wrapped.push('-');
      noteBlocks.push({
        isCopRede: Boolean(n.cr),
        header: meta,
        lines: wrapped,
        accent: n.cr ? [220, 38, 38] : [59, 130, 246]
      });
    }

    return { row, c1, desigLines, detLines, noteBlocks };
  }

  function _measureLeftColsHeight(doc, prep, colW) {
    let h1 = 16;
    for (const it of prep.c1) {
      if (it.wrap) {
        doc.setFont('helvetica', it.style); doc.setFontSize(it.size);
        h1 += doc.splitTextToSize(_cleanText(it.text), colW[0] - 12).length * (it.size + 2.2) + 2;
      } else {
        h1 += it.size + 3.2;
      }
    }
    const h2 = prep.desigLines.length * 10 + (prep.detLines.length ? prep.detLines.length * 9.5 + 2 : 0) + (prep.row.obsStatus ? 16 : 0);
    const h3 = 28;
    let h4 = 18;
    if (prep.row.tag) {
      doc.setFont('helvetica', 'bold'); doc.setFontSize(7);
      const tl = doc.splitTextToSize(_cleanText(prep.row.tag.label), colW[3] - 18);
      h4 = Math.max(18, tl.length * 9 + 7);
    }
    return Math.max(h1, h2, h3, h4, 30);
  }

  function _measureNoteBlockHeight(nb) {
    let h = 11;
    for (const ln of nb.lines) {
      h += ln === '' ? 4.5 : 10.2;
    }
    return h + 5;
  }

  async function _generateReport(opts) {
    if (_busy) return;
    _busy = true;
    const btn = opts.triggerBtn || null;
    const lblEl = btn ? btn.querySelector('span') : null;
    const prevBtnTxt = btn ? (lblEl ? lblEl.textContent : btn.textContent) : '';
    if (btn) {
      btn.disabled = true;
      if (lblEl) lblEl.textContent = 'Gerando...';
      else btn.textContent = 'Gerando...';
    }

    try {
      if (typeof pullSharedNotes === 'function' && typeof sharedNotesReady === 'function' && sharedNotesReady()) {
        await Promise.race([
          pullSharedNotes(true).catch(e => { global._sirIgnora?.(e, 'pdf-cf:pull'); }),
          new Promise(res => setTimeout(res, 2200))
        ]);
      }

      const JsPDF = await _loadJsPDF();
      const kinds = opts.kinds;
      const isUnified = kinds.length > 1;
      const meta = _areaMeta(opts.base);
      const filterInfo = opts.respectDomFilter ? _activeDomFilter() : { active: false, label: '', visibleIds: null };
      const qlMap = kinds.includes('qual') ? _loadQualExtraMap() : null;

      const sections = kinds.map((k, idx) => {
        const km = KIND_META[k] || KIND_META.ral;
        const rows = _buildRows(k, opts.base, filterInfo, qlMap);
        const realCount = k === 'ral' ? rows.filter(r => !r.isAssoc).length : rows.length;
        const assocCount = rows.length - realCount;
        const totalNotes = rows.reduce((acc, r) => acc + r.notes.length, 0);
        const lostCount = rows.filter(r => r.sla.lost).length;
        const urgentCount = rows.filter(r => r.sla.urgent && !r.sla.lost).length;
        return { kind: k, index: idx + 1, meta: km, rows, realCount, assocCount, totalNotes, lostCount, urgentCount };
      });

      const allRows = sections.flatMap(s => s.rows);
      const totalReal = sections.reduce((acc, s) => acc + s.realCount, 0);
      const totalRowsCount = allRows.length;
      const totalWithNotes = allRows.filter(r => r.notes.length > 0 || r.qualMeta.length > 0).length;
      const totalNotes = allRows.reduce((acc, r) => acc + r.notes.length, 0);
      const authors = new Set();
      allRows.forEach(r => r.notes.forEach(n => { const by = _singleLine(n.by); if (by) authors.add(by); }));

      const doc = new JsPDF({ orientation: 'landscape', unit: 'pt', format: 'a4' });
      const W = doc.internal.pageSize.getWidth();
      const H = doc.internal.pageSize.getHeight();
      const M = 28;
      const UW = W - 2 * M;
      const FOOTER_H = 32;
      const COL_W = [110, 156, 92, 92, UW - 450];
      const primaryKind = isUnified ? null : (KIND_META[kinds[0]] || KIND_META.ral);
      const heroAccent = isUnified ? [229, 9, 20] : primaryKind.accent;

      const u = typeof sirUsuario === 'function' ? (sirUsuario() || {}) : {};
      const emitente = _singleLine(u.chamado || u.nome || u.email || 'Equipe COP Rede');
      const nivelMap = typeof SIR_NIVEIS === 'object' && SIR_NIVEIS ? SIR_NIVEIS : {};
      const nivelTxt = u.nivel && nivelMap[u.nivel] ? _singleLine(nivelMap[u.nivel]) : '';
      const appVer = typeof SIR_APP_VERSION === 'string' ? SIR_APP_VERSION : '';
      const agora = _fmtAgoraFull();

      /* ── Cabeçalho Executivo (Página 1) ── */
      doc.setFillColor(15, 23, 42);
      doc.rect(0, 0, W, 72, 'F');
      doc.setFillColor(...heroAccent);
      doc.rect(0, 70, W, 3, 'F');

      doc.setFont('helvetica', 'bold'); doc.setFontSize(7.5);
      doc.setTextColor(isUnified ? 252 : primaryKind.border[0], isUnified ? 165 : primaryKind.border[1], isUnified ? 165 : primaryKind.border[2]);
      doc.text('COP REDE FIBRA RJ/ES  ·  RELATORIO EXECUTIVO OPERACIONAL', M, 20);

      doc.setFont('helvetica', 'bold'); doc.setFontSize(16); doc.setTextColor(248, 250, 252);
      const mainTitle = isUnified ? meta.title : `${primaryKind.label} - ${meta.title}`;
      doc.text(_cleanText(mainTitle), M, 39);

      doc.setFont('helvetica', 'normal'); doc.setFontSize(8.5); doc.setTextColor(203, 213, 225);
      const scopeSub = isUnified
        ? `Relatorio Unificado: RAL, REC e RAL de Qualidade  ·  ${meta.sub}`
        : `Relatorio Individual (${primaryKind.label})  ·  ${meta.sub}`;
      const fullSub = filterInfo.active ? `${scopeSub}  ·  Filtro: ${filterInfo.label}` : scopeSub;
      doc.text(_cleanText(fullSub).slice(0, 125), M, 55);

      const metaBoxW = 212;
      doc.setFillColor(30, 41, 59);
      doc.roundedRect(W - M - metaBoxW, 13, metaBoxW, 46, 5, 5, 'F');
      doc.setFont('helvetica', 'normal'); doc.setFontSize(7.5); doc.setTextColor(148, 163, 184);
      doc.text('EMITIDO EM', W - M - metaBoxW + 10, 25);
      doc.text('RESPONSAVEL', W - M - metaBoxW + 10, 42);
      doc.setFont('helvetica', 'bold'); doc.setFontSize(8); doc.setTextColor(248, 250, 252);
      doc.text(`${agora}${appVer ? '  ·  ' + appVer : ''}`, W - M - metaBoxW + 70, 25);
      const respStr = _cleanText(`${emitente}${nivelTxt ? ' (' + nivelTxt + ')' : ''}`).slice(0, 28);
      doc.text(respStr, W - M - metaBoxW + 70, 42);

      let y = 86;

      /* ── Cartões KPI Executivos (Contagem real idêntica às abas e cards) ── */
      const pctNotes = totalRowsCount ? Math.round((totalWithNotes / totalRowsCount) * 100) : 0;
      let kpiCards;
      if (isUnified) {
        const sRal = sections.find(s => s.kind === 'ral') || { realCount: 0, assocCount: 0, lostCount: 0 };
        const sRec = sections.find(s => s.kind === 'rec') || { realCount: 0, lostCount: 0 };
        const sQual = sections.find(s => s.kind === 'qual') || { realCount: 0, lostCount: 0 };
        const ralSub = [
          sRal.lostCount ? `${sRal.lostCount} SLA perdido` : 'Nenhum SLA perdido',
          sRal.assocCount ? `+${sRal.assocCount} assoc.` : ''
        ].filter(Boolean).join(' · ');
        kpiCards = [
          { lbl: 'TOTAL EM TELA', val: String(totalReal), sub: `${totalWithNotes} card(s) com notas (${pctNotes}%)`, bar: [15, 23, 42] },
          { lbl: 'RAL', val: String(sRal.realCount), sub: ralSub, bar: KIND_META.ral.accent },
          { lbl: 'REC', val: String(sRec.realCount), sub: sRec.lostCount ? `${sRec.lostCount} SLA perdido` : 'Nenhum SLA perdido', bar: KIND_META.rec.accent },
          { lbl: 'RAL QUALIDADE', val: String(sQual.realCount), sub: sQual.lostCount ? `${sQual.lostCount} critica(s) >= 7d` : 'Sem criticas >= 7d', bar: KIND_META.qual.accent },
          { lbl: 'NOTAS NA EQUIPE', val: String(totalNotes), sub: `${authors.size || 0} autor(es) registrado(s)`, bar: [59, 130, 246] }
        ];
      } else {
        const sec = sections[0];
        const slaLbl = sec.kind === 'qual' ? 'CRITICAS (>= 7 DIAS)' : 'SLA PERDIDO';
        const slaSub = sec.kind === 'qual'
          ? (sec.urgentCount ? `${sec.urgentCount} entre 3 e 6 dias` : 'Acompanhamento regular')
          : (sec.urgentCount ? `${sec.urgentCount} em alerta (< 2h)` : 'Sem alertas criticos');
        let midLbl = 'COM NOTAS', midVal = `${totalWithNotes} / ${totalRowsCount}`, midSub = `${pctNotes}% documentados`;
        if (sec.kind === 'qual' && sec.rows.length) {
          const avgD = Math.round(sec.rows.reduce((a, r) => a + r.sla.dias, 0) / sec.rows.length);
          midLbl = 'MEDIA EM TELA';
          midVal = `${avgD} dia${avgD === 1 ? '' : 's'}`;
          midSub = `${totalWithNotes} com notas (${pctNotes}%)`;
        }
        const totSub = sec.assocCount
          ? `+${sec.assocCount} associada(s) listada(s)`
          : (filterInfo.active ? 'Filtro aplicado' : 'Em tela no momento');
        kpiCards = [
          { lbl: `TOTAL ${sec.meta.label.toUpperCase()}`, val: String(sec.realCount), sub: totSub, bar: sec.meta.accent },
          { lbl: slaLbl, val: String(sec.lostCount), sub: slaSub, bar: sec.lostCount ? [220, 38, 38] : [22, 163, 74] },
          { lbl: midLbl, val: midVal, sub: midSub, bar: [15, 23, 42] },
          { lbl: 'NOTAS EXPLICATIVAS', val: String(totalNotes), sub: `${authors.size || 0} colaborador(es) na autoria`, bar: [59, 130, 246] }
        ];
      }

      const gap = 8;
      const cardW = (UW - gap * (kpiCards.length - 1)) / kpiCards.length;
      kpiCards.forEach((c, i) => {
        const cx = M + i * (cardW + gap);
        doc.setFillColor(248, 250, 252);
        doc.setDrawColor(226, 232, 240);
        doc.roundedRect(cx, y, cardW, 46, 4, 4, 'FD');
        doc.setFillColor(...c.bar);
        doc.rect(cx, y + 4, 3, 38, 'F');
        doc.setFont('helvetica', 'bold'); doc.setFontSize(7); doc.setTextColor(100, 116, 139);
        doc.text(_cleanText(c.lbl), cx + 10, y + 13);
        doc.setFont('helvetica', 'bold'); doc.setFontSize(14.5); doc.setTextColor(15, 23, 42);
        doc.text(_cleanText(c.val), cx + 10, y + 29);
        doc.setFont('helvetica', 'normal'); doc.setFontSize(7.2); doc.setTextColor(71, 85, 105);
        doc.text(_cleanText(c.sub).slice(0, 34), cx + 10, y + 40);
      });
      y += 56;

      /* ── Resumo de Classificações (quando existir) ── */
      const tagMap = new Map();
      allRows.forEach(r => {
        if (!r.tag) return;
        const cur = tagMap.get(r.tag.key) || { tag: r.tag, n: 0 };
        cur.n++;
        tagMap.set(r.tag.key, cur);
      });
      if (tagMap.size) {
        doc.setFont('helvetica', 'bold'); doc.setFontSize(7.5); doc.setTextColor(71, 85, 105);
        doc.text('Classificacoes:', M, y + 10);
        let px = M + 68;
        let py = y;
        for (const { tag, n } of tagMap.values()) {
          const pillTxt = _cleanText(`${tag.label} (${n})`);
          doc.setFont('helvetica', 'bold'); doc.setFontSize(6.8);
          const pw = doc.getTextWidth(pillTxt) + 12;
          if (px + pw > W - M) { px = M + 68; py += 16; }
          const bg = _hexToRgb(tag.bg, [100, 116, 139]);
          const fg = _hexToRgb(tag.fg, [255, 255, 255]);
          doc.setFillColor(...bg);
          doc.roundedRect(px, py, pw, 13.5, 3, 3, 'F');
          doc.setTextColor(...fg);
          doc.text(pillTxt, px + 6, py + 9.2);
          px += pw + 5;
        }
        y = py + 20;
      }

      /* ── Helpers de paginação e desenho de tabela ── */
      function drawContHeader(secTitle) {
        doc.setFillColor(15, 23, 42);
        doc.rect(0, 0, W, 28, 'F');
        doc.setFillColor(...heroAccent);
        doc.rect(0, 26.5, W, 1.5, 'F');
        doc.setFont('helvetica', 'bold'); doc.setFontSize(8.5); doc.setTextColor(248, 250, 252);
        doc.text(_cleanText(`${mainTitle}  ·  ${secTitle} (continuacao)`), M, 17.5);
        doc.setFont('helvetica', 'normal'); doc.setFontSize(7.5); doc.setTextColor(148, 163, 184);
        doc.text(agora, W - M, 17.5, { align: 'right' });
        return 38;
      }

      function drawTableHeader(posY, isQual) {
        doc.setFillColor(30, 41, 59);
        doc.rect(M, posY, UW, 18, 'F');
        doc.setFont('helvetica', 'bold'); doc.setFontSize(7.2); doc.setTextColor(248, 250, 252);
        let x = M;
        const headers = [
          'TICKET / CF',
          'DESIGNACAO / DETALHE',
          isQual ? 'ABERTURA / EM TELA' : 'ABERTURA / SLA',
          'CLASSIFICACAO',
          'NOTAS EXPLICATIVAS E AUTORIA'
        ];
        headers.forEach((hTxt, i) => {
          doc.text(hTxt, x + 7, posY + 11.5);
          x += COL_W[i];
        });
        return posY + 18;
      }

      function drawRowChunk(posY, prep, sliceBlocks, zebra, isContinuation, isLastChunk) {
        const padY = 6;
        const leftH = _measureLeftColsHeight(doc, prep, COL_W);
        let rightH = 12;
        if (sliceBlocks.length) {
          rightH = sliceBlocks.reduce((acc, nb) => acc + _measureNoteBlockHeight(nb), 0) - 3;
        }
        const rowH = Math.max(leftH, rightH) + padY * 2;
        const r = prep.row;

        if (zebra) doc.setFillColor(248, 250, 252);
        else doc.setFillColor(255, 255, 255);
        doc.setDrawColor(226, 232, 240);
        doc.rect(M, posY, UW, rowH, 'FD');

        const sideColor = r.tag ? _hexToRgb(r.tag.bg, KIND_META[r.kind].accent) : KIND_META[r.kind].accent;
        doc.setFillColor(...sideColor);
        doc.rect(M, posY, 3, rowH, 'F');

        doc.setDrawColor(241, 245, 249);
        let dx = M;
        for (let i = 0; i < COL_W.length - 1; i++) {
          dx += COL_W[i];
          doc.line(dx, posY, dx, posY + rowH);
        }

        const topY = posY + padY;

        /* COL 1: Ticket + CF + vínculos */
        const c1x = M + 8;
        let c1y = topY + 8;
        doc.setFont('helvetica', 'bold'); doc.setFontSize(8.8); doc.setTextColor(15, 23, 42);
        doc.text(_cleanText(r.ticket), c1x, c1y);
        c1y += 11;

        if (r.cf) {
          const cfTxt = `CF ${r.cf}`;
          doc.setFont('helvetica', 'bold'); doc.setFontSize(6.8);
          const cfW = doc.getTextWidth(cfTxt) + 9;
          doc.setFillColor(226, 232, 240);
          doc.roundedRect(c1x, c1y - 7.5, cfW, 11, 2.5, 2.5, 'F');
          doc.setTextColor(30, 41, 59);
          doc.text(cfTxt, c1x + 4.5, c1y);
          c1y += 10;
        }
        if (isContinuation) {
          doc.setFont('helvetica', 'italic'); doc.setFontSize(6.8); doc.setTextColor(100, 116, 139);
          doc.text('(continua notas)', c1x, c1y);
          c1y += 9;
        } else {
          for (const extra of prep.c1.slice(1)) {
            doc.setFont('helvetica', extra.style); doc.setFontSize(extra.size);
            doc.setTextColor(...extra.color);
            if (extra.wrap) {
              const ls = doc.splitTextToSize(_cleanText(extra.text), COL_W[0] - 12);
              ls.forEach(l => { doc.text(l, c1x, c1y); c1y += extra.size + 2; });
            } else {
              doc.text(_cleanText(extra.text), c1x, c1y);
              c1y += extra.size + 2.5;
            }
          }
        }

        /* COL 2: Designação + Detalhe + OBS Status */
        const c2x = M + COL_W[0] + 6;
        let c2y = topY + 8;
        doc.setFont('helvetica', 'bold'); doc.setFontSize(7.8); doc.setTextColor(15, 23, 42);
        prep.desigLines.forEach(l => { doc.text(l, c2x, c2y); c2y += 10; });
        if (prep.detLines.length) {
          c2y += 1;
          doc.setFont('helvetica', 'normal'); doc.setFontSize(7.2); doc.setTextColor(71, 85, 105);
          prep.detLines.forEach(l => { doc.text(l, c2x, c2y); c2y += 9.5; });
        }
        if (r.obsStatus) {
          c2y += 2;
          const obsTxt = _cleanText(r.obsStatus.label);
          doc.setFont('helvetica', 'bold'); doc.setFontSize(6.6);
          const ow = Math.min(COL_W[1] - 12, doc.getTextWidth(obsTxt) + 10);
          const oc = _hexToRgb(r.obsStatus.color, [100, 116, 139]);
          doc.setFillColor(oc[0], oc[1], oc[2]);
          doc.roundedRect(c2x, c2y - 7.5, ow, 11.5, 2.5, 2.5, 'F');
          doc.setTextColor(255, 255, 255);
          doc.text(obsTxt, c2x + 5, c2y);
        }

        /* COL 3: Abertura + SLA / Em tela */
        const c3x = M + COL_W[0] + COL_W[1] + 6;
        let c3y = topY + 8;
        doc.setFont('helvetica', 'normal'); doc.setFontSize(7.3); doc.setTextColor(51, 65, 85);
        doc.text(_cleanText(r.abertura), c3x, c3y);
        c3y += 13;

        const slaPalette = {
          lost:   { bg: [254, 226, 226], fg: [185, 28, 28]  },
          urgent: { bg: [255, 237, 213], fg: [194, 65, 12]  },
          warn:   { bg: [254, 243, 199], fg: [161, 98, 7]   },
          ok:     { bg: [220, 252, 231], fg: [21, 128, 61]  },
          qual:   { bg: [237, 233, 254], fg: [109, 40, 217] },
          muted:  { bg: [241, 245, 249], fg: [100, 116, 139] }
        }[r.sla.tone || 'muted'];
        const slaTxt = _cleanText(r.sla.text);
        doc.setFont('helvetica', 'bold'); doc.setFontSize(6.7);
        const sw = Math.min(COL_W[2] - 10, doc.getTextWidth(slaTxt) + 9);
        doc.setFillColor(...slaPalette.bg);
        doc.roundedRect(c3x, c3y - 8, sw, 12, 2.5, 2.5, 'F');
        doc.setTextColor(...slaPalette.fg);
        doc.text(slaTxt, c3x + 4.5, c3y);

        /* COL 4: Classificação */
        const c4x = M + COL_W[0] + COL_W[1] + COL_W[2] + 6;
        const c4y = topY + 8;
        if (r.tag) {
          doc.setFont('helvetica', 'bold'); doc.setFontSize(7);
          const tl = doc.splitTextToSize(_cleanText(r.tag.label), COL_W[3] - 18);
          const bh = tl.length * 9 + 5;
          const tbg = _hexToRgb(r.tag.bg, [100, 116, 139]);
          const tfg = _hexToRgb(r.tag.fg, [255, 255, 255]);
          doc.setFillColor(...tbg);
          doc.roundedRect(c4x, c4y - 8, COL_W[3] - 12, bh, 3, 3, 'F');
          doc.setTextColor(...tfg);
          tl.forEach((line, idx) => doc.text(line, c4x + 5, c4y + idx * 9));
        } else {
          doc.setFont('helvetica', 'italic'); doc.setFontSize(7.2); doc.setTextColor(148, 163, 184);
          doc.text('Sem classificacao', c4x, c4y);
        }

        /* COL 5: Notas explicativas em formato de linha com autoria */
        const c5x = M + COL_W[0] + COL_W[1] + COL_W[2] + COL_W[3] + 7;
        let c5y = topY + 7.5;
        if (!sliceBlocks.length && isLastChunk) {
          doc.setFont('helvetica', 'italic'); doc.setFontSize(7.6); doc.setTextColor(148, 163, 184);
          doc.text('Sem notas registradas.', c5x, c5y);
        } else {
          sliceBlocks.forEach((nb, idx) => {
            const bTop = c5y - 6.5;
            const bH = _measureNoteBlockHeight(nb) - 4;
            doc.setFillColor(...nb.accent);
            doc.rect(c5x, bTop, 2, bH, 'F');

            doc.setFont('helvetica', 'bold'); doc.setFontSize(7.1);
            if (nb.isCopRede) doc.setTextColor(185, 28, 28);
            else if (nb.isQualMeta) doc.setTextColor(109, 40, 217);
            else doc.setTextColor(15, 23, 42);
            doc.text(_cleanText(nb.header), c5x + 6, c5y);
            c5y += 10.5;

            doc.setFont('helvetica', 'normal'); doc.setFontSize(7.8); doc.setTextColor(30, 41, 59);
            for (const ln of nb.lines) {
              if (ln === '') { c5y += 4.5; continue; }
              doc.text(ln, c5x + 6, c5y);
              c5y += 10.2;
            }
            if (idx < sliceBlocks.length - 1) {
              c5y += 3.5;
            }
          });
        }

        return posY + rowH;
      }

      /* ── Renderização das Seções ── */
      for (const sec of sections) {
        const secHeading = isUnified ? `${sec.index}. ${sec.meta.label}` : sec.meta.label;

        if (y + 62 > H - FOOTER_H) {
          doc.addPage();
          y = drawContHeader(secHeading);
        }

        doc.setFillColor(...sec.meta.soft);
        doc.setDrawColor(...sec.meta.border);
        doc.roundedRect(M, y, UW, 24, 4, 4, 'FD');
        doc.setFillColor(...sec.meta.accent);
        doc.rect(M, y, 4.5, 24, 'F');
        doc.setFont('helvetica', 'bold'); doc.setFontSize(10.5); doc.setTextColor(15, 23, 42);
        doc.text(_cleanText(secHeading.toUpperCase()), M + 12, y + 15.5);

        doc.setFont('helvetica', 'bold'); doc.setFontSize(8); doc.setTextColor(...sec.meta.dark);
        const assocTag = sec.assocCount ? ` (+${sec.assocCount} assoc.)` : '';
        const secRight = `${sec.realCount} ticket${sec.realCount === 1 ? '' : 's'}${assocTag}  ·  ${sec.totalNotes} nota${sec.totalNotes === 1 ? '' : 's'}`;
        doc.text(secRight, W - M - 10, y + 15.5, { align: 'right' });
        y += 30;

        if (!sec.rows.length) {
          doc.setFillColor(248, 250, 252);
          doc.setDrawColor(226, 232, 240);
          doc.roundedRect(M, y, UW, 26, 3, 3, 'FD');
          doc.setFont('helvetica', 'italic'); doc.setFontSize(8.2); doc.setTextColor(100, 116, 139);
          doc.text(`Nenhum ticket ${_cleanText(sec.meta.label)} em tela nesta selecao.`, M + 12, y + 16);
          y += 36;
          continue;
        }

        y = drawTableHeader(y, sec.kind === 'qual');

        sec.rows.forEach((row, rIdx) => {
          const prep = _prepareRowBlocks(doc, row, COL_W);
          const zebra = rIdx % 2 === 1;
          const leftH = _measureLeftColsHeight(doc, prep, COL_W);
          const allBlocks = prep.noteBlocks;
          const maxBodyH = H - FOOTER_H - 58;

          const fullRightH = allBlocks.length
            ? allBlocks.reduce((acc, nb) => acc + _measureNoteBlockHeight(nb), 0) - 3
            : 12;
          const fullH = Math.max(leftH, fullRightH) + 12;

          if (y + fullH <= H - FOOTER_H) {
            y = drawRowChunk(y, prep, allBlocks, zebra, false, true);
            return;
          }

          if (fullH <= maxBodyH) {
            doc.addPage();
            y = drawContHeader(secHeading);
            y = drawTableHeader(y, sec.kind === 'qual');
            y = drawRowChunk(y, prep, allBlocks, zebra, false, true);
            return;
          }

          /* Ticket muito extenso: divide entre blocos de notas sem cortar texto */
          let cursor = 0;
          let isCont = false;
          while (cursor < allBlocks.length) {
            if (y + Math.max(leftH, 34) + 16 > H - FOOTER_H) {
              doc.addPage();
              y = drawContHeader(secHeading);
              y = drawTableHeader(y, sec.kind === 'qual');
            }
            const avail = H - FOOTER_H - y - 14;
            const chunk = [];
            let usedH = 0;
            while (cursor < allBlocks.length) {
              const bh = _measureNoteBlockHeight(allBlocks[cursor]);
              if (chunk.length && usedH + bh > avail) break;
              chunk.push(allBlocks[cursor]);
              usedH += bh;
              cursor++;
            }
            const lastChunk = cursor >= allBlocks.length;
            y = drawRowChunk(y, prep, chunk, zebra, isCont, lastChunk);
            isCont = true;
          }
        });

        y += 14;
      }

      /* ── Rodapé com numeração de páginas em todo o documento ── */
      const totalPages = doc.getNumberOfPages();
      for (let p = 1; p <= totalPages; p++) {
        doc.setPage(p);
        doc.setDrawColor(203, 213, 225);
        doc.line(M, H - 24, W - M, H - 24);
        doc.setFont('helvetica', 'normal'); doc.setFontSize(7.2); doc.setTextColor(100, 116, 139);
        doc.text(_cleanText(`SIR Dashboard ${appVer}  ·  COP REDE Fibra RJ/ES  ·  Documento operacional`), M, H - 12);
        doc.text(`Pagina ${p} de ${totalPages}`, W - M, H - 12, { align: 'right' });
      }

      const dtSlug = new Date().toLocaleDateString('pt-BR').replace(/\//g, '-');
      const kindSlug = isUnified ? 'Relatorio_Completo' : (primaryKind.label.replace(/\s+/g, '_'));
      const fileName = `SIR_${kindSlug}_${meta.slug}_${dtSlug}.pdf`.replace(/[^A-Za-z0-9_.-]/g, '_');
      doc.save(fileName);
      _notify('Relatório PDF gerado com sucesso', 'success');
      return {
        fileName,
        pages: totalPages,
        totalTickets: totalReal,
        totalRows: totalRowsCount,
        totalNotes,
        sections: sections.map(s => ({ kind: s.kind, realCount: s.realCount, assocCount: s.assocCount, totalNotes: s.totalNotes }))
      };
    } catch (e) {
      global._sirIgnora?.(e, 'pdf-cf:gerar');
      _notify(e && e.message === 'rede'
        ? 'Não foi possível carregar o gerador de PDF'
        : 'Não foi possível gerar o relatório em PDF', 'error');
      return null;
    } finally {
      _busy = false;
      if (btn) {
        btn.disabled = false;
        const lblEl2 = btn.querySelector('span');
        if (lblEl2) lblEl2.textContent = prevBtnTxt;
        else btn.textContent = prevBtnTxt;
      }
    }
  }

  function _currentKey() {
    return typeof appState !== 'undefined' && appState && appState.currentModalKey
      ? appState.currentModalKey
      : 'ALL';
  }

  function _podePdf() {
    if (typeof sirPode === 'function') return sirPode('relatorioPdf');
    const n = typeof sirNivel === 'function'
      ? sirNivel()
      : (document.documentElement && document.documentElement.dataset ? document.documentElement.dataset.papel : '');
    return ['dev', 'gerencia', 'gmaster', 'gestor'].includes(n);
  }

  /* ── API Pública ── */
  function exportarPdfCF(btn, baseOverride) {
    if (!_podePdf()) {
      _notify('Relatório em PDF disponível apenas de Gestor para cima', 'error');
      return null;
    }
    const key = _currentKey();
    const base = baseOverride ? String(baseOverride) : (typeof listBase === 'function' ? listBase(key) : String(key || 'ALL'));
    const isHfc = !baseOverride && typeof isHfcKey === 'function' && isHfcKey(key);
    return _generateReport({
      base,
      kinds: isHfc ? ['ral', 'rec', 'qual', 'hfc'] : ['ral', 'rec', 'qual'],
      respectDomFilter: false,
      triggerBtn: btn || document.getElementById('btn-modal-pdf-all')
    });
  }

  function exportarPdfAba(btn) {
    if (!_podePdf()) {
      _notify('Relatório em PDF disponível apenas de Gestor para cima', 'error');
      return null;
    }
    const key = _currentKey();
    const base = typeof listBase === 'function' ? listBase(key) : String(key || 'ALL');
    const kind = typeof currentListKind === 'function'
      ? currentListKind()
      : (typeof isQualKey === 'function' && isQualKey(key)
        ? 'qual'
        : (typeof appState !== 'undefined' && appState && appState.currentModalType === 'rec' ? 'rec' : 'ral'));
    return _generateReport({
      base,
      kinds: [kind],
      respectDomFilter: true,
      triggerBtn: btn || document.getElementById('btn-modal-pdf-tab')
    });
  }

  function exportarPdfQualidadeModal(btn) {
    if (!_podePdf()) {
      _notify('Relatório em PDF disponível apenas de Gestor para cima', 'error');
      return null;
    }
    const base = typeof qlSelectedCf === 'string' && qlSelectedCf ? qlSelectedCf : 'ALL';
    return _generateReport({
      base,
      kinds: ['qual'],
      respectDomFilter: false,
      triggerBtn: btn || document.getElementById('btn-ql-pdf')
    });
  }

  /* ── Injeção dos botões na UI (somente Gestor para cima) ── */
  function _ensureTopPdfBtn() {
    if (!_podePdf()) return;
    if (document.getElementById('btn-modal-pdf-all')) return;
    const ref = document.getElementById('btn-modal-assoc') || document.getElementById('btn-modal-copy-sel');
    if (!ref) return;
    const b = document.createElement('button');
    b.type = 'button';
    b.id = 'btn-modal-pdf-all';
    b.className = 'modal-csv-btn btn-modal-pdf-all';
    b.textContent = 'Relatório PDF';
    b.title = 'Gerar relatório executivo único em PDF (RAL, REC e RAL de Qualidade)';
    b.setAttribute('aria-label', b.title);
    b.addEventListener('click', e => {
      e.stopPropagation();
      exportarPdfCF(b);
    });
    ref.insertAdjacentElement('afterend', b);
  }

  function _ensureTabPdfBtn() {
    if (!_podePdf()) return null;
    const fb = document.getElementById('modal-filter-bar');
    if (!fb) return null;
    let b = document.getElementById('btn-modal-pdf-tab');
    if (!b) {
      b = document.createElement('button');
      b.type = 'button';
      b.id = 'btn-modal-pdf-tab';
      b.className = 'btn-modal-pdf-tab';
      b.addEventListener('click', e => {
        e.stopPropagation();
        exportarPdfAba(b);
      });
      const anchor = document.getElementById('btn-tk-opts') || document.getElementById('btn-tk-view') || fb.querySelector('.tag-filter-btn');
      if (anchor && anchor.parentNode === fb) fb.insertBefore(b, anchor);
      else fb.appendChild(b);
    }
    _syncTabPdfBtn();
    return b;
  }

  function _syncTabPdfBtn() {
    const b = document.getElementById('btn-modal-pdf-tab');
    if (!b) return;
    const kind = typeof currentListKind === 'function' ? currentListKind() : 'ral';
    const km = KIND_META[kind] || KIND_META.ral;
    b.dataset.pdfKind = kind;
    if (!_busy) b.textContent = km.btnLabel;
    b.title = `Gerar PDF executivo somente de ${km.label} desta tela`;
    b.setAttribute('aria-label', b.title);
  }

  function _ensureQualModalPdfBtn() {
    if (!_podePdf()) return;
    const tools = document.querySelector('#qualidade-modal .modal-header .modal-tools');
    if (!tools || document.getElementById('btn-ql-pdf')) return;
    const b = document.createElement('button');
    b.type = 'button';
    b.id = 'btn-ql-pdf';
    b.className = 'ql-pdf-btn';
    b.textContent = 'PDF Qualidade';
    b.title = 'Gerar relatório executivo em PDF das RALs de Qualidade';
    b.setAttribute('aria-label', b.title);
    b.addEventListener('click', e => {
      e.stopPropagation();
      exportarPdfQualidadeModal(b);
    });
    const closeBtn = tools.querySelector('.modal-close-btn');
    if (closeBtn) tools.insertBefore(b, closeBtn);
    else tools.appendChild(b);
  }

  function _syncPdfVisibility() {
    if (!_podePdf()) {
      document.getElementById('btn-modal-pdf-all')?.remove();
      document.getElementById('btn-modal-pdf-tab')?.remove();
      document.getElementById('btn-ql-pdf')?.remove();
      return;
    }
    _ensureTopPdfBtn();
    _ensureTabPdfBtn();
    _ensureQualModalPdfBtn();
    _syncTabPdfBtn();
  }

  document.addEventListener('DOMContentLoaded', () => {
    setTimeout(_syncPdfVisibility, 0);
    document.addEventListener('sir-list-bar', _syncPdfVisibility);
    document.addEventListener('sir-nivel-aplicado', _syncPdfVisibility);
    global.addEventListener('storage', e => { if (!e.key || e.key === 'sir_sess_v1') _syncPdfVisibility(); });
  });

  global.exportarPdfCF = exportarPdfCF;
  global.exportarPdfAba = exportarPdfAba;
  global.exportarPdfQualidadeModal = exportarPdfQualidadeModal;
  global.SirPdfCF = {
    exportarPdfCF,
    exportarPdfAba,
    exportarPdfQualidadeModal,
    _cleanText,
    _articulateNoteLines
  };
})(window);
;/* ── js/lixeira.js ── */
/* ══════════════════════════════════════════════════════════════
   Lixeira — tickets que saíram da tela dos CFs
   - A cada atualização compara a tela atual com a anterior: o ticket
     (RAL, REC ou RAL de Qualidade) que sumiu vai para a lixeira com as
     notas, a classificação e o status que tinha naquele momento.
   - Abre pelo botão da lixeira ao lado de "Minhas Áreas", na mesma tela
     de tickets (cards ou lista), só para consulta: não dá para adicionar,
     editar ou excluir notas, nem mudar classificação/status. Só copiar.
   - Cada ticket é apagado 2 anos depois de entrar na lixeira (v140; antes 60 dias, e 24h até a v51).
     Se o ticket voltar para a tela, sai da lixeira.
   - Fica guardada neste aparelho, no banco do navegador (IndexedDB, 'trash_v1'),
     e o SIR pede ao navegador armazenamento persistente para não ser apagado sozinho;
     a cópia antiga do localStorage é migrada.
   - v141: com conta, a lixeira também fica no servidor (rota /lixeira, uma por
     pessoa, 2 anos). Cada aparelho envia o que entrou e o que voltou para a tela
     e baixa só o que mudou desde a última vez. Trocar de aparelho ou limpar o
     navegador não perde mais a lixeira.
   ══════════════════════════════════════════════════════════════ */

const LS_TRASH       = 'sir_trash_v1';
const LS_TRASH_LAST  = 'sir_trash_last_v1';
const LS_TRASH_SCOPE = 'sir_trash_scope';     // 'mine' | 'all'
const LS_TRASH_SYNC  = 'sir_trash_sync_v1';   // v141: { email, seq, del: [ids] } — sincronia com o servidor
const TRASH_TTL      = 730 * 24 * 3600 * 1000; /* v140: 2 anos */
const TRASH_MAX      = 150000;                  /* teto de segurança do armazenamento do aparelho (≈ 2 anos de tickets) */

let _trash = [];          /* [{ id, tk: 'ral'|'rec'|'qual', item, st, at }] */
let _trashBlocked = 0;

/* ── v249: velocidade da lixeira ──
   - índice por id (antes cada linha procurava na lista inteira: lento com 2 anos de tickets)
   - gravação no aparelho agrupada e em momento ocioso (antes a lista inteira a cada 2 min)
   - limpeza dos vencidos no máximo 1 vez por hora
   - abre em blocos: os 300 mais recentes de cada tipo, com "Mostrar mais" e "Todos";
     a busca da tela procura na lixeira inteira
   - notas/status de quando o ticket saiu não são mais copiados para o armazenamento
     dos tickets em tela (deixava toda gravação de nota mais lenta) */
const TRASH_BLOCO = 300;
let _trashIdx = null, _trashVer = 0, _trashVisCache = null, _trashUltLimpeza = 0;
let _trashLimite = TRASH_BLOCO, _trashBusca = '', _trashTotais = { ral: 0, rec: 0, qual: 0 }, _trashModalSujo = true;
function _trashMudou() { _trashIdx = null; _trashVisCache = null; _trashVer++; _trashModalSujo = true; }
function _trashMapa() {
  if (!_trashIdx) { _trashIdx = new Map(); for (const e of _trash) if (e && e.id) _trashIdx.set(e.id, e); }
  return _trashIdx;
}

function _trashRead(k, d) { try { const v = JSON.parse(localStorage.getItem(k) || 'null'); return v == null ? d : v; } catch (e) { return d; } }
function _trashWrite(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { window._sirIgnora?.(e, 'lixeira:31'); } }
let _trashLoaded = false, _trashDirty = false;
/* Guarda no IndexedDB (cabe muito mais que o localStorage). Até a leitura
   inicial terminar, só marca que precisa salvar — para não apagar o que já estava lá. */
let _trashSaveT = 0;
function _trashSave() {
  if (!_trashLoaded || typeof tx !== 'function') { _trashDirty = true; if (typeof tx !== 'function') _trashWrite(LS_TRASH, _trash); return; }
  /* v249: junta várias alterações seguidas numa gravação só, quando o aparelho estiver livre */
  clearTimeout(_trashSaveT);
  _trashSaveT = setTimeout(() => {
    _trashSaveT = 0;
    if (typeof requestIdleCallback === 'function') requestIdleCallback(_trashSaveAgora, { timeout: 5000 }); else _trashSaveAgora();
  }, 1500);
}
function _trashSaveAgora() {
  tx('snapshots', 'readwrite', st => st.put({ key: 'trash_v1', list: _trash, ts: Date.now() }))
    .then(() => { try { localStorage.removeItem(LS_TRASH); } catch (e) { window._sirIgnora?.(e, 'lixeira:38'); } })
    .catch(() => _trashWrite(LS_TRASH, _trash));
}
function _trashPurge(forcar) {
  /* v249: com prazo de 2 anos, conferir 1 vez por hora basta */
  if (!forcar && Date.now() - _trashUltLimpeza < 3600000) return;
  _trashUltLimpeza = Date.now();
  const cut = Date.now() - TRASH_TTL, n = _trash.length;
  _trash = _trash.filter(e => e && e.id && e.item && e.at > cut);
  if (_trash.length > TRASH_MAX) _trash = _trash.sort((a, b) => b.at - a.at).slice(0, TRASH_MAX);
  if (_trash.length !== n) { _trashMudou(); if (_trashLoaded) _trashSave(); }
}
function _trashLoad() {
  const v = _trashRead(LS_TRASH, []);
  _trash = Array.isArray(v) ? v : [];
  const done = () => {
    _trashLoaded = true; _trashMudou(); _trashPurge(true); if (_trashDirty) _trashSave(); _trashDirty = false;
    if (typeof updateTrashBadge === 'function') updateTrashBadge();
    try { window.dispatchEvent(new CustomEvent('sir:trash-ready')); } catch (e) { window._sirIgnora?.(e, 'lixeira:53'); }
  };
  /* v140: 2 anos guardados — pede ao navegador para não apagar este armazenamento quando faltar espaço */
  try { if (navigator.storage && navigator.storage.persist) navigator.storage.persisted().then(p => p || navigator.storage.persist()).catch(() => {}); } catch (e) { window._sirIgnora?.(e, 'lixeira:56'); }
  if (typeof tx !== 'function') { _trashLoaded = true; _trashMudou(); _trashPurge(true); return; }
  tx('snapshots', 'readonly', st => st.get('trash_v1')).then(rec => {
    const saved = rec && Array.isArray(rec.list) ? rec.list : [];
    const ids = new Set(_trash.map(e => e && e.id));
    if (_trash.length) _trashDirty = true;   /* entrou algo antes da leitura: grava a junção */
    for (const e of saved) if (e && !ids.has(e.id)) { _trash.push(e); ids.add(e.id); }   /* junta com o que já entrou nesta sessão */
    done();
  }).catch(done);
}
function _trashSlim(i) { return { ticket: i.ticket, designacao: i.designacao, extra: i.extra, cfOrigem: i.cfOrigem, abertura: i.abertura || '' }; }
function getTrashItemsFor(tk, cf) {
  if (!Array.isArray(_trash) || !_trash.length) return [];
  const out = [];
  for (const e of _trash) {
    if (!e || e.tk !== tk || !e.item) continue;
    if (cf && e.item.cfOrigem !== cf) continue;
    out.push(e.item);
  }
  return out;
}
function _trashIdTk(tk) { return tk === 'rec' ? 'rec' : 'ral'; }
/* v152 — entradas da Lixeira com a hora de saída da tela (at), para o relatório gerencial
   (saída da tela usada como aproximação do fechamento). */
window.trashEntries = function () { return Array.isArray(_trash) ? _trash.slice() : []; };

/* Tudo o que está em tela agora: identidade → { tk, item } */
function _trashCurrent() {
  const cur = new Map();
  ['ral', 'rec'].forEach(tk => (modalData[tk]['ALL'] || []).forEach(i => cur.set(makeIdentity(tk, i), { tk, item: _trashSlim(i) })));
  _qualAll().forEach(i => cur.set(makeIdentity('ral', i), { tk: 'qual', item: i }));
  return cur;
}

function trashTrack() {
  const cur = _trashCurrent();
  if (!cur.size) return;                       /* fonte vazia ou com erro: não mexe */
  const prev = _trashRead(LS_TRASH_LAST, null);
  let entrou = false;
  if (prev && typeof prev === 'object') {
    const ids = Object.keys(prev), gone = ids.filter(id => !cur.has(id));
    /* Mais da metade sumiu de uma vez: pode ser um arquivo incompleto. Espera
       duas atualizações seguidas antes de aceitar. */
    if (ids.length >= 30 && gone.length > ids.length * 0.5 && _trashBlocked < 2) { _trashBlocked++; return; }
    _trashBlocked = 0;
    const have = _trashMapa(), now = Date.now();
    gone.forEach(id => {
      if (have.has(id) || !prev[id] || !prev[id].item) return;
      const st = appState.ticketStates[id];
      _trash.push({ id, tk: prev[id].tk, item: prev[id].item, st: st ? JSON.parse(JSON.stringify(st)) : null, at: now });
      entrou = true;
    });
    if (entrou) _trashMudou();
  }
  /* voltou para a tela: sai da lixeira (e do servidor, se já estava lá) */
  const voltou = _trash.filter(e => cur.has(e.id) && e.srv).map(e => e.id);
  if (voltou.length) {
    const sy = _trashRead(LS_TRASH_SYNC, {});
    if (sy && sy.email) { sy.del = [...new Set([...(sy.del || []), ...voltou])].slice(-5000); _trashWrite(LS_TRASH_SYNC, sy); }
  }
  let saiu = false;
  const sts = appState.ticketStates;
  for (const id of cur.keys()) {
    if (!_trashMapa().has(id)) continue;
    saiu = true;
    /* voltou para a tela: a nota/status de quando saiu passa a ser gravada normalmente */
    const d = Object.getOwnPropertyDescriptor(sts, id);
    if (d && !d.enumerable) { delete sts[id]; sts[id] = d.value; }
  }
  if (saiu) { _trash = _trash.filter(e => !cur.has(e.id)); _trashMudou(); }
  _trashPurge();
  if (saiu || entrou) _trashSave();
  const last = {};
  cur.forEach((v, id) => { last[id] = v; });
  _trashWrite(LS_TRASH_LAST, last);
  clearTimeout(_trashSyncT); _trashSyncT = setTimeout(trashSync, 3000);
}

/* ── v141: sincronia com o servidor ── */
let _trashSyncing = false, _trashSyncAgain = false, _trashSyncT = 0;
function _trashSessao() {
  const s = typeof sirSessao === 'function' ? sirSessao() : null;
  return s && s.usuario && s.token && typeof SIR_PUSH_URL === 'string' && navigator.onLine ? s : null;
}
async function _trashApi(s, op, extra) {
  const r = await fetch(SIR_PUSH_URL.replace(/\/+$/, '') + '/lixeira', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ key: s.token, op, ...extra }) });
  if (!r.ok) throw new Error('lixeira ' + r.status);
  return r.json();
}
/* lê de novo antes de gravar: o trashTrack pode ter posto ids em 'del' no meio da sincronia */
function _trashSyncSalvar(email, mudar) {
  const atual = _trashRead(LS_TRASH_SYNC, {});
  const sy = atual && atual.email === email ? atual : { email, seq: 0, del: [] };
  mudar(sy); _trashWrite(LS_TRASH_SYNC, sy); return sy;
}
async function trashSync() {
  const s = _trashSessao();
  if (!_trashLoaded || !s) return;
  if (_trashSyncing) { _trashSyncAgain = true; return; }
  _trashSyncing = true;
  try {
    const email = s.usuario.email;
    let sy = _trashSyncSalvar(email, () => {});   /* outra conta neste aparelho: começa do zero para ela */
    /* 1. o que voltou para a tela sai do servidor */
    while ((sy.del || []).length) {
      const lote = sy.del.slice(0, 1000);
      await _trashApi(s, 'del', { ids: lote });
      sy = _trashSyncSalvar(email, x => { x.del = (x.del || []).filter(id => !lote.includes(id)); });
    }
    /* 2. envia o que ainda não está no servidor (até 3.000 por vez; o resto vai na próxima) */
    const pend = _trash.filter(e => e.srv !== email).slice(0, 3000);
    for (let i = 0; i < pend.length; i += 300) {
      const parte = pend.slice(i, i + 300);
      await _trashApi(s, 'add', { itens: parte.map(e => ({ id: e.id, tk: e.tk, item: e.item, st: e.st || null, at: e.at })) });
      parte.forEach(e => { e.srv = email; });
      /* voltou para a tela enquanto enviava: tira do servidor também */
      const atuais = new Set(_trash.map(e => e.id)), sumiram = parte.filter(e => !atuais.has(e.id)).map(e => e.id);
      if (sumiram.length) _trashSyncSalvar(email, x => { x.del = [...new Set([...(x.del || []), ...sumiram])]; });
    }
    /* 3. baixa só o que mudou desde a última vez */
    let emTela = null; try { emTela = _trashCurrent(); } catch (e) { window._sirIgnora?.(e, 'lixeira:163'); }
    let mais = true, novos = 0, seq = sy.seq || 0;
    while (mais) {
      const j = await _trashApi(s, 'list', { desde: seq });
      const idx = _trashMapa();   /* v249: índice mantido; refeito só se o _trash mudou */
      for (const e of j.itens || []) {
        if (!e || !e.id || !e.item) continue;
        const l = idx.get(e.id);
        if (l) { l.srv = email; if (!l.st && e.st) l.st = e.st; if (e.at < l.at) l.at = e.at; }
        else if (!(emTela && emTela.has(e.id))) { const n = { id: e.id, tk: e.tk, item: e.item, st: e.st || null, at: e.at, srv: email }; _trash.push(n); idx.set(e.id, n); novos++; _trashMudou(); }
      }
      seq = Math.max(seq, j.seq || 0); mais = !!j.mais;
      _trashSyncSalvar(email, x => { x.seq = Math.max(x.seq || 0, seq); });
    }
    _trashPurge(); if (novos || pend.length) _trashSave();
    if (novos) { updateTrashBadge(); if (trashModeActive()) _trashReabrir(); }
    if (_trash.some(e => e.srv !== email) && pend.length === 3000) _trashSyncAgain = true;   /* ainda falta enviar parte */
  } catch (e) { /* sem servidor ou limite do dia: tenta de novo na próxima atualização */ }
  finally {
    _trashSyncing = false;
    if (_trashSyncAgain) { _trashSyncAgain = false; clearTimeout(_trashSyncT); _trashSyncT = setTimeout(trashSync, 5000); }
  }
}
window.addEventListener('sir:trash-ready', () => setTimeout(trashSync, 2000));
window.addEventListener('online', () => setTimeout(trashSync, 2000));

function trashScope() {
  const hasMine = getUserSavedAreas().length > 0;
  if (!hasMine) return 'all';
  try { return localStorage.getItem(LS_TRASH_SCOPE) === 'all' ? 'all' : 'mine'; } catch (e) { return 'mine'; }
}
function _trashVisible() {
  const areas = getUserSavedAreas(), sc = trashScope(), chave = _trashVer + '|' + sc + '|' + areas.join(',');
  if (_trashVisCache && _trashVisCache.chave === chave) return _trashVisCache.lista;
  const set = new Set(areas);
  const lista = sc === 'mine' ? _trash.filter(e => set.has(e.item.cfOrigem)) : _trash;
  _trashVisCache = { chave, lista };
  return lista;
}
function trashEntry(id) { return _trashMapa().get(id) || null; }

/* Listas da lixeira para a tela de tickets (chave 'LIXO') */
function _trashCombina(e, q) {
  const i = e.item || {};
  return (String(i.ticket || '') + ' ' + (i.designacao || '') + ' ' + (i.extra || '') + ' ' + (i.cfOrigem || '')).toLowerCase().includes(q);
}
/* v249: em blocos — os mais recentes primeiro; com busca, procura na lixeira inteira */
function buildTrashModalData() {
  const vis = _trashVisible();
  const q = _trashBusca.length >= 3 ? _trashBusca.toLowerCase() : '';
  const ord = vis.slice().sort((a, b) => b.at - a.at);
  const por = { ral: [], rec: [], qual: [] }, tot = { ral: 0, rec: 0, qual: 0 };
  for (const e of ord) {
    if (!por[e.tk]) continue;
    tot[e.tk]++;
    if (q && !_trashCombina(e, q)) continue;
    if (por[e.tk].length < _trashLimite) por[e.tk].push(e);
  }
  _trashTotais = tot;
  modalData.ral[TRASH_KEY] = por.ral.map(e => e.item);
  modalData.rec[TRASH_KEY] = por.rec.map(e => e.item);
  modalData.ral[QKEY + TRASH_KEY] = por.qual.map(e => e.item);
  /* Notas, classificação e status de quando o ticket saiu — só dos que vão aparecer, e sem
     entrar na gravação dos tickets em tela (propriedade não enumerável: JSON.stringify ignora) */
  const sts = appState.ticketStates;
  for (const k of ['ral', 'rec', 'qual']) for (const e of por[k]) {
    if (!e.st || Object.prototype.hasOwnProperty.call(sts, e.id)) continue;
    try { Object.defineProperty(sts, e.id, { value: { ...e.st }, enumerable: false, configurable: true, writable: true }); } catch (err) { window._sirIgnora?.(err, 'lixeira:st'); }
  }
  _trashModalSujo = false;
}
/* Redesenha a lixeira aberta mantendo a rolagem e o texto da busca */
function _trashReabrir() {
  if (!trashModeActive()) return;
  const sc = document.getElementById('modal-body-scroll'), y = sc ? sc.scrollTop : 0;
  const inp = document.getElementById('modal-filter-input'), txt = inp ? inp.value : '', foco = inp && document.activeElement === inp;
  buildTrashModalData();
  openList(currentListKind(), TRASH_KEY);
  const inp2 = document.getElementById('modal-filter-input');
  if (inp2 && txt) { inp2.value = txt; if (typeof filterModalTable === 'function') filterModalTable(); }
  if (inp2 && foco) { inp2.focus(); try { inp2.setSelectionRange(txt.length, txt.length); } catch (e) { window._sirIgnora?.(e, 'lixeira:foco'); } }
  if (sc && y) sc.scrollTop = y;
}

function updateTrashBadge() {
  const n = _trashVisible().length;
  document.querySelectorAll('.trash-count').forEach(b => { b.textContent = n > 99 ? '99+' : n; b.hidden = !n; });
}

function trashModeActive() {
  const ov = document.getElementById('modal-overlay');
  return !!(ov && ov.classList.contains('active') && isTrashKey(appState.currentModalKey));
}

function openTrash(kind) {
  _trashPurge();
  _trashLimite = TRASH_BLOCO; _trashBusca = '';
  buildTrashModalData();
  updateTrashBadge();
  const n = _trashTotais;
  const k = kind || ['ral', 'rec', 'qual'].find(x => n[x]) || 'ral';
  openList(k, TRASH_KEY);
}

function _trashWhen(ts) {
  return new Date(ts).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: '2-digit', hour: '2-digit', minute: '2-digit' }).replace(',', '');
}
function _trashLeft(at) {
  const ms = Math.max(0, at + TRASH_TTL - Date.now());
  const d = Math.floor(ms / 86400000), h = Math.floor((ms % 86400000) / 3600000), m = Math.floor((ms % 3600000) / 60000);
  if (d >= 60) { const meses = Math.floor(d / 30); return `${meses} meses`; }   /* v140 */
  if (d > 0) return `${d}d ${h}h`;
  return h > 0 ? `${h}h${String(m).padStart(2, '0')}` : `${m} min`;
}

/* Em cada ticket da lixeira: quando saiu e quando será apagado */
function trashDecorate() {
  if (!trashModeActive()) return;
  const tb = document.getElementById('modal-tbody');
  if (!tb) return;
  tb.querySelectorAll('tr.ticket-row').forEach(row => {
    const e = trashEntry(row.dataset.identity), cell = row.querySelector('td.sla-col');
    if (!e || !cell) return;
    let m = cell.querySelector('.trash-meta');
    if (!m) { m = document.createElement('div'); m.className = 'trash-meta'; const b = cell.querySelector('.sla-badge'); if (b) b.insertAdjacentElement('afterend', m); else cell.prepend(m); }
    m.innerHTML = `${_trashWhen(e.at)}<br>apaga em ${_trashLeft(e.at)}`;
    m.title = 'Quando saiu da tela e em quanto tempo será apagado da lixeira';
  });
  const empty = tb.querySelector('.empty-state');
  if (empty) empty.textContent = 'Nenhum ticket deste tipo saiu da tela nos últimos 2 anos.';
}

document.addEventListener('DOMContentLoaded', () => {
  _trashLoad();
  updateTrashBadge();

  /* Detecta as saídas a cada atualização (não vale para o modo offline) */
  const _odr = onDataReady;
  onDataReady = function (ralRes, recRes, ralText, recText) {
    const r = _odr.apply(this, arguments);
    try {
      if (ralText && recText && !window._sirReproc) trashTrack();
      /* v249: a lista da lixeira só é montada quando ela está aberta (ou ao abrir) */
      if (trashModeActive()) buildTrashModalData(); else _trashModalSujo = true;
      updateTrashBadge();
    } catch (e) { console.warn('lixeira:', e && e.message); }
    return r;
  };

  const _lt = listTitle;
  listTitle = function (kind, base) {
    if (base !== TRASH_KEY) return _lt.apply(this, arguments);
    return `Lixeira · ${kind === 'qual' ? 'RAL Qualidade' : kind.toUpperCase()}`;
  };

  /* No lugar do SLA: "Saiu da tela" */
  const _sla = buildSlaCellHTML;
  buildSlaCellHTML = function () {
    if (isTrashKey(appState.currentModalKey)) return '<span class="sla-badge sla-out" title="Saiu da tela">Saiu</span>';
    return _sla.apply(this, arguments);
  };
  const _rat = renderAllTicketTags;
  renderAllTicketTags = function () { const r = _rat.apply(this, arguments); trashDecorate(); return r; };

  /* Somente leitura: nada de notas, classificação, status ou associação */
  const _no = notesOp;
  notesOp = function () { if (trashModeActive()) return Promise.resolve(); return _no.apply(this, arguments); };
  const _pts = persistTicketState;
  persistTicketState = function () { if (trashModeActive()) return; return _pts.apply(this, arguments); };
  const ov = document.getElementById('modal-overlay');
  if (ov) ov.addEventListener('contextmenu', e => { if (trashModeActive()) { e.stopPropagation(); } }, true);

  /* Texto copiado: como o ticket estava ao sair, com a hora da saída no lugar do SLA */
  const _fmt = formatTicketWA;
  formatTicketWA = function (item, isRal) {
    const t = _fmt.apply(this, arguments);
    if (!trashModeActive() || !item) return t;
    const e = trashEntry(makeIdentity(isRal ? 'ral' : 'rec', item));
    if (!e) return t;
    const out = `✅ Saiu da tela: ${_trashWhen(e.at)}`;
    let done = false;
    const L = t.split('\n').map(l => (l.startsWith('⏳ SLA:') || l.startsWith('📆 Em tela')) ? (done = true, out) : l);
    if (!done) L.push(out);
    return L.join('\n');
  };

  /* Barra da tela de tickets: escopo (Minhas áreas / Todas) e aviso de somente leitura */
  document.addEventListener('sir-list-bar', ev => {
    const box = document.getElementById('list-bar-extra');
    if (!box || ev.detail.base !== TRASH_KEY) return;
    const hasMine = getUserSavedAreas().length > 0, sc = trashScope();
    /* v249: abas com o total real; botões para carregar o próximo bloco */
    const bar = document.getElementById('list-bar');
    if (bar) bar.querySelectorAll('.list-tabs [data-kind]').forEach(t => { const b = t.querySelector('b'); if (b && _trashTotais[t.dataset.kind] != null) b.textContent = _trashTotais[t.dataset.kind]; });
    const kind = ev.detail.kind, tot = _trashTotais[kind] || 0;
    const mostrados = ((kind === 'qual' ? modalData.ral[QKEY + TRASH_KEY] : modalData[kind === 'rec' ? 'rec' : 'ral'][TRASH_KEY]) || []).length;
    const blocos = (!_trashBusca || _trashBusca.length < 3) && mostrados < tot
      ? `<span class="trash-more">Mostrando ${mostrados} de ${tot} · <button type="button" class="trash-more-btn" data-tmais="1">Mostrar mais ${Math.min(TRASH_BLOCO, tot - mostrados)}</button> <button type="button" class="trash-more-btn" data-ttodos="1">Todos</button></span>`
      : '';
    box.innerHTML =
      (hasMine ? `<div class="v2-seg trash-scope" role="group" aria-label="Áreas">
         <button type="button" data-tscope="mine" class="${sc === 'mine' ? 'on' : ''}">Minhas áreas</button>
         <button type="button" data-tscope="all" class="${sc === 'all' ? 'on' : ''}">Todas</button>
       </div>` : '') +
      `<span class="trash-note">Somente consulta e cópia · cada ticket fica 2 anos (salvo na sua conta)</span>` + blocos;
  });
  /* v249: "Mostrar mais" / "Todos" (fase de captura: a janela de tickets barra a propagação do clique) */
  document.addEventListener('click', e => {
    const m = e.target.closest && e.target.closest('#list-bar [data-tmais], #list-bar [data-ttodos]');
    if (!m) return;
    _trashLimite = m.dataset.ttodos ? Infinity : _trashLimite + TRASH_BLOCO;
    _trashReabrir();
  }, true);
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('#list-bar [data-tscope]');
    if (!b || b.classList.contains('on')) return;
    try { localStorage.setItem(LS_TRASH_SCOPE, b.dataset.tscope); } catch (err) { window._sirIgnora?.(err, 'lixeira:325'); }
    openTrash(currentListKind());
  });

  /* v249: busca na lixeira inteira (não só no bloco carregado), a partir de 3 letras */
  let _trashBuscaT = 0;
  document.addEventListener('input', e => {
    if (!e.target || e.target.id !== 'modal-filter-input' || !trashModeActive()) return;
    clearTimeout(_trashBuscaT);
    _trashBuscaT = setTimeout(() => {
      const v = (e.target.value || '').trim();
      const antes = _trashBusca.length >= 3 ? _trashBusca : '';
      const agora = v.length >= 3 ? v : '';
      if (antes === agora) return;
      const tudoCarregado = ['ral', 'rec', 'qual'].every(k => {
        const arr = (k === 'qual' ? modalData.ral[QKEY + TRASH_KEY] : modalData[k === 'rec' ? 'rec' : 'ral'][TRASH_KEY]) || [];
        return arr.length >= (_trashTotais[k] || 0);
      });
      _trashBusca = v;
      if (tudoCarregado && !antes) return;   /* já está tudo na tela: o filtro normal resolve */
      _trashReabrir();
    }, 350);
  });

  setInterval(() => { if (document.hidden) return; _trashPurge(); updateTrashBadge(); if (trashModeActive()) trashDecorate(); }, 60000);
  /* v249: grava a lixeira pendente antes de fechar/esconder o app */
  document.addEventListener('visibilitychange', () => { if (document.hidden && _trashSaveT) { clearTimeout(_trashSaveT); _trashSaveT = 0; if (_trashLoaded) _trashSaveAgora(); } });
});
;/* ── js/stale.js ── */
/* ══════════════════════════════════════════════════════════════
   Aviso de dados parados
   Os dados chegam a cada ~5 min. Se passar de 20 min sem
   nenhuma atualização, aparece uma faixa no topo do painel:
     amarela  → 20 min ou mais
     vermelha → 60 min ou mais
   Hora da última atualização:
     - lendo do seu servidor: a última mudança que ele recebeu
     - na reserva pública: a data do último envio no GitHub da fonte
   O rodapé também mostra "atualizado há X min".
   ══════════════════════════════════════════════════════════════ */

const STALE_WARN_MIN = 20, STALE_CRIT_MIN = 60;
const STALE_OWN_GH_API = 'https://api.github.com/repos/srfelipehenrique-creator/sir-dados/commits?path=dados_ral.csv&per_page=1';
const STALE_GH_API     = 'https://api.github.com/repos/cpralonrj-pralon/embratel-sir/commits?path=dados_ral.csv&per_page=1';
let _staleGh = { at: 0, checked: 0, src: '' }, _staleDismissed = 0;

async function _staleSourceTime() {
  const ds = appState.dataSource || {};
  if (ds.src && ds.src !== 'publica' && ds.at) return ds.at;
  const api = ds.src === 'github' ? STALE_OWN_GH_API : STALE_GH_API;
  /* Consulta a data do último envio no GitHub (no máx. a cada 4 min) */
  if (_staleGh.src !== ds.src || Date.now() - _staleGh.checked > 4 * 60000) {
    _staleGh.checked = Date.now(); _staleGh.src = ds.src || '';
    try {
      const r = await fetch(api, { cache: 'no-store', headers: { Accept: 'application/vnd.github+json' } });
      if (r.ok) { const j = await r.json(); const d = j && j[0] && j[0].commit && j[0].commit.committer && j[0].commit.committer.date; if (d) _staleGh.at = Date.parse(d); }
    } catch (e) { window._sirIgnora?.(e, 'stale:28'); }
  }
  return _staleGh.at || 0;
}

function _staleAgo(min) {
  if (min < 1) return 'agora';
  if (min < 60) return `há ${min} min`;
  const h = Math.floor(min / 60), m = min % 60;
  return `há ${h}h${m ? String(m).padStart(2, '0') : ''}`;
}

async function updateStaleWarning() {
  const at = await _staleSourceTime();
  const foot = document.getElementById('data-source');
  let bar = document.getElementById('stale-banner');
  if (!at) { bar?.remove(); return; }
  const min = Math.max(0, Math.floor((Date.now() - at) / 60000));
  const hhmm = new Date(at).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }).replace(',', ' às');

  /* Rodapé: idade dos dados + LED vermelho intermitente se parado/offline */
  if (foot) {
    let age = document.getElementById('data-age');
    if (!age) { age = document.createElement('span'); age.id = 'data-age'; foot.insertAdjacentElement('afterend', age); }
    age.textContent = `atualizado ${_staleAgo(min)}`;
    age.className = 'data-age' + (min >= STALE_CRIT_MIN ? ' crit' : min >= STALE_WARN_MIN ? ' warn' : '');
    age.title = `Última atualização da fonte: ${hhmm}`;
    const ds = appState.dataSource || {};
    const serverOff = !!appState.isOffline || ds.src === 'publica' || min >= STALE_WARN_MIN;
    foot.classList.toggle('ds-off', serverOff);
  }

  if (min < STALE_WARN_MIN) { bar?.remove(); _staleDismissed = 0; return; }
  /* Fechado pelo usuário: volta a aparecer quando piorar (passar para vermelho) */
  const level = min >= STALE_CRIT_MIN ? 'crit' : 'warn';
  if (_staleDismissed && !(level === 'crit' && _staleDismissed === 1)) { bar?.remove(); return; }

  if (!bar) {
    bar = document.createElement('div');
    bar.id = 'stale-banner'; bar.setAttribute('role', 'alert');
    /* No topo da coluna do painel (acima dos totais), nos dois layouts */
    const anchor = document.getElementById('main-grid');
    anchor?.parentNode.insertBefore(bar, anchor);
  }
  bar.className = 'stale-banner ' + level;
  bar.innerHTML = `
    <span class="stale-ic" aria-hidden="true">${level === 'crit' ? '⛔' : '⚠️'}</span>
    <div class="stale-txt"><b>Dados sem atualizar ${_staleAgo(min)}</b>
      <span>Os números na tela são de ${hhmm}. Para voltar a atualizar, ligue o seu coletor.</span></div>
    ${typeof openColetor === 'function' ? '<button type="button" class="stale-btn stale-btn-main" id="stale-coletor">Ligar meu coletor</button>' : ''}
    <button type="button" class="stale-btn" id="stale-reload">Tentar de novo</button>
    <button type="button" class="stale-x" id="stale-x" aria-label="Fechar aviso" title="Fechar (volta se piorar)">&times;</button>`;
  bar.querySelector('#stale-reload').onclick = () => { _staleGh.checked = 0; if (typeof loadNow === 'function') loadNow(); else location.reload(); };
  const colBtn = bar.querySelector('#stale-coletor');
  if (colBtn) colBtn.onclick = () => openColetor();
  bar.querySelector('#stale-x').onclick = () => { _staleDismissed = level === 'crit' ? 2 : 1; bar.remove(); };
}

document.addEventListener('DOMContentLoaded', () => {
  if (typeof setDataSource === 'function') {
    const _sds = setDataSource;
    setDataSource = function () { const r = _sds.apply(this, arguments); setTimeout(updateStaleWarning, 0); return r; };
  }
  setInterval(() => { if (!document.hidden) updateStaleWarning(); }, 30000);   /* v176: pausa com a aba oculta */
  document.addEventListener('visibilitychange', () => { if (!document.hidden) updateStaleWarning(); });
});
;/* ── js/reconnect-video.js ── */
/* ══════════════════════════════════════════════════════════════
   Loading de reconexão após > 20 min fora + atalho Alt+mingau (v98)
   - Exibe assets/reconnect.mp4 (compactado) como tela de loading
     EXCLUSIVAMENTE quando o dashboard restabelece a conexão com o
     servidor após ficar mais de 20 minutos fora / sem resposta.
   - Atalho manual: digitar "Alt + mingau" no teclado (segurando
     Alt durante a palavra, segurando Alt+M e completando "ingau",
     ou tocando Alt seguido de "mingau").
   - No celular: adaptado em tela cheia (retrato e paisagem) e
     acessível também digitando "mingau" na Busca rápida.
   ══════════════════════════════════════════════════════════════ */
(function () {
  const VIDEO_SRC    = 'assets/reconnect.mp4';
  const LIMIT_MS     = 20 * 60000;   /* 20 minutos fora */
  const LS_LAST_OK   = 'sir_rc_last_ok';
  const LS_DOWN_AT   = 'sir_rc_down_at';
  const LS_STALE_AT  = 'sir_rc_stale_at';
  const SEQ          = 'mingau';

  let ativo = null;
  let ultimoPlay = 0;

  function lsGetNum(k) {
    try { const n = Number(localStorage.getItem(k)); return Number.isFinite(n) && n > 0 ? n : 0; }
    catch (e) { return 0; }
  }
  function lsSetNum(k, v) {
    try {
      if (v > 0) localStorage.setItem(k, String(v));
      else localStorage.removeItem(k);
    } catch (e) { window._sirIgnora?.(e, 'reconnect-video:31'); }
  }

  function fecharOverlay() {
    if (!ativo) return;
    const { ov, vid, timer, onKey } = ativo;
    ativo = null;
    clearTimeout(timer);
    document.removeEventListener('keydown', onKey, true);
    try { vid.pause(); } catch (e) { window._sirIgnora?.(e, 'reconnect-video:40'); }
    ov.classList.remove('on');
    ov.classList.add('sai');
    setTimeout(() => { if (ov.isConnected) ov.remove(); }, 380);
  }

  function playReconnectVideo(motivo) {
    if (ativo) return;
    const now = Date.now();
    if (motivo === 'reconnect' && now - ultimoPlay < 15000) return;
    ultimoPlay = now;

    /* Se a entrada padrão ainda estiver na tela, remove para não sobrepor */
    const intro = document.getElementById('sir-intro');
    if (intro) intro.remove();

    const ehAtalho = motivo === 'shortcut';
    const texto = ehAtalho
      ? 'Reprodução via atalho · mingau'
      : 'Conexão restabelecida · Carregando painel...';

    const ov = document.createElement('div');
    ov.id = 'sir-reconnect-ov';
    ov.setAttribute('role', 'dialog');
    ov.setAttribute('aria-modal', 'true');
    ov.setAttribute('aria-label', texto);
    ov.innerHTML = `
      <div class="rc-stage">
        <video class="rc-video" preload="auto" playsinline webkit-playsinline></video>
        <div class="rc-bar-track" aria-hidden="true"><div class="rc-bar-fill"></div></div>
      </div>
      <div class="rc-foot">
        <div class="rc-caption"><span class="rc-dot" aria-hidden="true"></span><span>${texto}</span></div>
        <div class="rc-actions">
          <button type="button" class="rc-btn" data-rc="som" aria-label="Ativar ou silenciar som">Ativar som</button>
          <button type="button" class="rc-btn" data-rc="pular">Pular</button>
        </div>
      </div>`;

    const vid  = ov.querySelector('video');
    const fill = ov.querySelector('.rc-bar-fill');
    const btnSom   = ov.querySelector('[data-rc="som"]');
    const btnPular = ov.querySelector('[data-rc="pular"]');

    vid.src = VIDEO_SRC;
    vid.playsInline = true;
    vid.setAttribute('playsinline', '');
    vid.setAttribute('webkit-playsinline', '');
    /* Reconexão automática começa muda (garante autoplay em iOS/Android/PC);
       no atalho manual tenta com som primeiro e cai para mudo se o navegador bloquear */
    vid.muted = !ehAtalho;

    function syncSom() {
      btnSom.textContent = vid.muted ? 'Ativar som' : 'Silenciar';
      btnSom.setAttribute('aria-pressed', String(!vid.muted));
    }
    syncSom();

    btnSom.addEventListener('click', () => {
      vid.muted = !vid.muted;
      if (vid.paused) vid.play().catch(() => {});
      syncSom();
    });
    btnPular.addEventListener('click', fecharOverlay);

    vid.addEventListener('timeupdate', () => {
      if (vid.duration && Number.isFinite(vid.duration)) {
        fill.style.width = Math.min(100, (vid.currentTime / vid.duration) * 100) + '%';
      }
    });
    vid.addEventListener('ended', fecharOverlay);
    vid.addEventListener('error', fecharOverlay);

    const onKey = e => {
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); fecharOverlay(); }
    };
    document.addEventListener('keydown', onKey, true);

    /* Rede de segurança: nunca deixa o painel travado se o vídeo não encerrar */
    const timer = setTimeout(fecharOverlay, 14000);
    ativo = { ov, vid, timer, onKey };

    (document.body || document.documentElement).appendChild(ov);
    requestAnimationFrame(() => ov.classList.add('on'));

    const iniciar = vid.play();
    if (iniciar && typeof iniciar.catch === 'function') {
      iniciar.catch(() => {
        /* Fallback mudo caso o navegador bloqueie reprodução com áudio */
        vid.muted = true;
        syncSom();
        vid.play().catch(() => fecharOverlay());
      });
    }
  }

  window.playReconnectVideo = playReconnectVideo;

  /* ── 1. Detecção de queda > 20 min e restabelecimento da conexão ── */
  function marcarFora(ts) {
    if (!lsGetNum(LS_DOWN_AT)) {
      const lastOk = lsGetNum(LS_LAST_OK);
      lsSetNum(LS_DOWN_AT, ts || lastOk || Date.now());
    }
  }

  window.addEventListener('offline', () => marcarFora(Date.now()));

  /* Falha de comunicação com o servidor (fallback offline) */
  if (typeof loadFromSnapshot === 'function') {
    const _origSnap = loadFromSnapshot;
    loadFromSnapshot = function () {
      marcarFora(lsGetNum(LS_LAST_OK) || Date.now());
      return _origSnap.apply(this, arguments);
    };
  }

  /* Dados recebidos com sucesso: só dispara se veio rede real (ralText && recText)
     e ficou fora por mais de 20 minutos */
  if (typeof onDataReady === 'function') {
    const _origReady = onDataReady;
    onDataReady = function (ralRes, recRes, ralText, recText, userSavedAreas) {
      const onlineReal = Boolean(ralText && recText);
      const now = Date.now();
      if (onlineReal) {
        const downAt = lsGetNum(LS_DOWN_AT);
        if (downAt && (now - downAt) >= LIMIT_MS) {
          lsSetNum(LS_DOWN_AT, 0);
          lsSetNum(LS_STALE_AT, 0);
          try { playReconnectVideo('reconnect'); } catch (e) { console.warn('reconnect-video', e); }
        } else if (downAt) {
          lsSetNum(LS_DOWN_AT, 0);
        }
        lsSetNum(LS_LAST_OK, now);
      }
      return _origReady.apply(this, arguments);
    };
  }

  /* Também detecta quando os dados do servidor ficaram parados > 20 min e voltaram a atualizar */
  if (typeof setDataSource === 'function') {
    const _origSrc = setDataSource;
    setDataSource = function (src, at) {
      const r = _origSrc.apply(this, arguments);
      try {
        const now = Date.now();
        if (at && at > 0) {
          const idade = now - at;
          const staleAt = lsGetNum(LS_STALE_AT);
          if (idade >= LIMIT_MS) {
            if (!staleAt) lsSetNum(LS_STALE_AT, at);
          } else if (staleAt && (now - staleAt) >= LIMIT_MS) {
            lsSetNum(LS_STALE_AT, 0);
            playReconnectVideo('reconnect');
          } else if (staleAt) {
            lsSetNum(LS_STALE_AT, 0);
          }
        }
      } catch (e) { window._sirIgnora?.(e, 'reconnect-video:198'); }
      return r;
    };
  }

  /* ── 2. Atalho de teclado: Alt + mingau (v98) ──
     Aceita:
       a) segurar Alt enquanto digita m-i-n-g-a-u (usa e.code para
          funcionar mesmo se Alt gerar caractere especial);
       b) apertar Alt+M e continuar digitando i-n-g-a-u;
       c) apertar e soltar Alt e digitar m-i-n-g-a-u (fora de campos de texto). */
  let pos = 0;
  let seqTimer = null;
  let altArmadoAte = 0;

  function resetSeq() {
    pos = 0;
    clearTimeout(seqTimer);
    seqTimer = null;
  }
  function armarSeq() {
    clearTimeout(seqTimer);
    seqTimer = setTimeout(resetSeq, 4000);
  }
  function emCampoTexto(el) {
    if (!el) return false;
    const tag = (el.tagName || '').toUpperCase();
    return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || el.isContentEditable;
  }
  function letraTecla(e) {
    if (typeof e.code === 'string' && /^Key[A-Z]$/.test(e.code)) return e.code[3].toLowerCase();
    const k = String(e.key || '').toLowerCase();
    return (k.length === 1 && k >= 'a' && k <= 'z') ? k : '';
  }

  document.addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey) { resetSeq(); return; }
    if (e.key === 'Alt') {
      if (!e.repeat && !emCampoTexto(e.target)) altArmadoAte = Date.now() + 4000;
      return;
    }
    const k = letraTecla(e);
    if (!k) {
      if (pos > 0) resetSeq();
      return;
    }

    const editando = emCampoTexto(e.target);
    const esperado = SEQ[pos];

    if (pos === 0) {
      if (k === esperado && (e.altKey || (!editando && Date.now() <= altArmadoAte))) {
        if (e.altKey) e.preventDefault();
        pos = 1;
        altArmadoAte = 0;
        armarSeq();
      }
      return;
    }

    /* Já no meio da palavra "mingau" */
    if (k === esperado && (e.altKey || !editando)) {
      e.preventDefault();
      e.stopPropagation();
      pos++;
      if (pos >= SEQ.length) {
        resetSeq();
        playReconnectVideo('shortcut');
      } else {
        armarSeq();
      }
    } else if (k === SEQ[0] && e.altKey) {
      e.preventDefault();
      pos = 1;
      armarSeq();
    } else {
      resetSeq();
    }
  }, true);
})();
;/* ── js/menu.js ── */
/* ── Menu lateral (☰) ──
   Todos os botões de ferramentas (Torpedos, Máscaras, Qualidade, Textos,
   Histórico, Siglas, Endereços, Timer, Minhas Áreas, Lixeira, Alimentar
   off-line) ficam dentro do menu. Os botões são os mesmos de antes — só
   mudaram de lugar — então cada um continua com a sua função. */
function openAppMenu() {
  const m = document.getElementById('app-menu');
  if (!m) return;
  m.removeAttribute('inert');
  m.setAttribute('aria-hidden', 'false');
  document.body.classList.add('app-menu-open');
  document.getElementById('btn-app-menu')?.setAttribute('aria-expanded', 'true');
  setTimeout(() => m.querySelector('.app-menu-close')?.focus({ preventScroll: true }), 50);
}
function closeAppMenu() {
  const m = document.getElementById('app-menu');
  if (!m || !document.body.classList.contains('app-menu-open')) return;
  document.body.classList.remove('app-menu-open');
  m.setAttribute('aria-hidden', 'true');
  m.setAttribute('inert', '');
  const b = document.getElementById('btn-app-menu');
  b?.setAttribute('aria-expanded', 'false');
}
function toggleAppMenu() {
  document.body.classList.contains('app-menu-open') ? closeAppMenu() : openAppMenu();
}

function toggleSirSubmenu(btn) {
  const sub = document.getElementById('menu-sir-sub');
  if (!sub || !btn) return;
  const open = sub.hidden;
  sub.hidden = !open;
  btn.setAttribute('aria-expanded', String(open));
  btn.classList.toggle('is-open', open);
}

function toggleGestaoSubmenu(btn) {
  const sub = document.getElementById('menu-gestao-sub');
  if (!sub || !btn) return;
  const open = sub.hidden;
  sub.hidden = !open;
  btn.setAttribute('aria-expanded', String(open));
  btn.classList.toggle('is-open', open);
}

function toggleAvancadoSubmenu(btn) {
  const sub = document.getElementById('menu-avancado-sub');
  if (!sub || !btn) return;
  const open = sub.hidden;
  sub.hidden = !open;
  btn.setAttribute('aria-expanded', String(open));
  btn.classList.toggle('is-open', open);
}

function _moverOfflineParaAvancado() {
  const off = document.getElementById('btn-offline-feed');
  const sub = document.getElementById('menu-avancado-sub');
  if (off && sub && off.parentNode !== sub) {
    off.classList.add('menu-avancado-item');
    sub.insertBefore(off, sub.firstChild);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  const body = document.querySelector('#app-menu .app-menu-body');
  /* Tocou numa ferramenta: ela abre e o menu fecha (exceto toggles de submenu) */
  body?.addEventListener('click', e => {
    const btn = e.target.closest('button');
    if (!btn || btn.hasAttribute('data-menu-keep-open')) return;
    closeAppMenu();
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeAppMenu(); });
  if (typeof lucide !== 'undefined')
    lucide.createIcons({ nodes: Array.from(document.querySelectorAll('header [data-lucide], #app-menu [data-lucide]')) });
  setTimeout(_moverOfflineParaAvancado, 0);
});
;/* ── js/fit-tela.js ── */
/* ══════════════════════════════════════════════════════════════
   v66 — Página inteira na tela do computador
   - No computador (tela com 1101px ou mais de largura), com tudo
     recolhido, o painel se ajusta à altura da janela: os totais
     ficam numa linha só, cada grupo de CFs numa linha e, se ainda
     faltar espaço, o painel é reduzido até caber (sem rolagem).
   - Ao expandir qualquer card (CF, "Minhas áreas", gráfico do grupo,
     Linha do Tempo ou módulo fixado), o ajuste sai e a página cresce
     normalmente, com rolagem. Ao recolher tudo, volta a caber.
   - Celular e tablet não mudam.
   ══════════════════════════════════════════════════════════════ */
(function () {
  const MQ = window.matchMedia ? matchMedia('(min-width: 1101px)') : null;
  const MIN_ZOOM = 0.6;
  let raf = 0, applying = false;

  function hasExpanded() {
    const grid = document.getElementById('main-grid');
    if (!grid) return true;
    if (grid.querySelector('.v2-open') || document.querySelector('#nf-hero-kpis .v2-open')) return true; /* card de CF / Minhas áreas aberto */
    const fhd = document.documentElement.classList.contains('rec-fhd') && window.innerWidth >= 1101;   /* v83: no Full HD os gráficos de grupo ficam escondidos */
    if (!fhd && grid.querySelector('.v2-reg-charts:not([hidden])')) return true;          /* gráfico de grupo aberto */
    if (grid.querySelector('.v2-timeline:not(.tl-closed)')) return true;          /* Linha do Tempo aberta */
    const pin = document.getElementById('pinned-modules-area');
    if (pin && pin.children.length) return true;                                  /* módulo fixado na tela */
    return false;
  }

  function apply() {
    raf = 0;
    const body = document.body, col = document.querySelector('.v2-dash-col');
    if (!body || !col) return;
    const fit = !!(MQ && MQ.matches) && body.classList.contains('layout-v2') && !hasExpanded();
    applying = true;
    body.classList.toggle('fit-tela', fit);
    if (!fit) {
      if (col.style.zoom) col.style.zoom = '';
      applying = false;
      return;
    }
    const prevZoom = parseFloat(col.style.zoom) || 1;
    const r = col.getBoundingClientRect();
    const natH = prevZoom !== 1 ? (r.height / prevZoom) : r.height;
    const shell = document.querySelector('.page-shell');
    const padB = shell ? parseFloat(getComputedStyle(shell).paddingBottom) || 0 : 0;
    const avail = window.innerHeight - (r.top + window.scrollY) - padB - 2;
    const next = (natH > avail && avail > 0) ? Math.max(MIN_ZOOM, avail / natH).toFixed(3) : '';
    if (col.style.zoom !== next) col.style.zoom = next;
    applying = false;
  }
  let _fitT = 0;
  function schedule() {
    if (applying || _fitT) return;
    _fitT = setTimeout(() => { _fitT = 0; if (!raf) raf = requestAnimationFrame(apply); }, 80);
  }
  window.sirFitTela = schedule;

  function start() {
    const grid = document.getElementById('main-grid'), pin = document.getElementById('pinned-modules-area');
    const mo = new MutationObserver(schedule);
    const opts = { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'hidden'] };
    if (grid) mo.observe(grid, opts);
    if (pin) mo.observe(pin, { childList: true });
    new MutationObserver(schedule).observe(document.body, { attributes: true, attributeFilter: ['class'] });
    window.addEventListener('resize', schedule);
    if (MQ && MQ.addEventListener) MQ.addEventListener('change', schedule);
    schedule();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();

/* ══════════════════════════════════════════════════════════════
   v235 — Painel de informações em tela cheia no celular
   - No celular (até 760px de largura), o painel de destaque (#nf-hero)
     ocupa exatamente o espaço visível entre a barra de cima e as barras
     fixas de baixo (rodapé + navegação). O restante fica na rolagem.
   - A altura é medida no próprio aparelho (cada modelo de telefone,
     notch, barra do navegador e girar a tela) e guardada em
     --sir-tela-util; o CSS usa essa medida só como altura mínima,
     então nada é cortado se o conteúdo for maior.
   ══════════════════════════════════════════════════════════════ */
(function () {
  const MQ = window.matchMedia ? matchMedia('(max-width: 760px)') : null;
  let raf = 0;

  function fixoEmBaixo(el) {
    if (!el || el.hidden) return null;
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden' || (cs.position !== 'fixed' && cs.position !== 'sticky')) return null;
    const r = el.getBoundingClientRect();
    return r.height > 0 && r.bottom >= window.innerHeight - 2 ? r.top : null;
  }

  function medir() {
    raf = 0;
    const root = document.documentElement;
    if (!(MQ && MQ.matches)) { root.style.removeProperty('--sir-tela-util'); document.body.classList.remove('hero-tela-cheia'); return; }
    const vv = window.visualViewport;
    const alturaTela = vv ? vv.height : window.innerHeight;
    /* Topo: a barra do app (sticky) */
    const hdr = document.querySelector('body > header');
    let topo = 0;
    if (hdr) { const cs = getComputedStyle(hdr); if (cs.position === 'sticky' || cs.position === 'fixed') topo = hdr.getBoundingClientRect().height; }
    /* Base: o ponto mais alto entre as barras fixas de baixo */
    let base = window.innerHeight;
    document.querySelectorAll('.nav-celular, .page-footer').forEach(el => {
      const t = fixoEmBaixo(el);
      if (t !== null && t < base) base = t;
    });
    const baixo = Math.max(0, window.innerHeight - base);
    const folga = 20;   /* respiro entre o painel e as barras */
    const util = Math.max(320, Math.round(alturaTela - topo - baixo - folga));
    root.style.setProperty('--sir-tela-util', util + 'px');
    document.body.classList.toggle('hero-tela-cheia', !!document.getElementById('nf-hero'));
  }
  function agendar() { if (!raf) raf = requestAnimationFrame(medir); }
  window.sirTelaCheia = agendar;

  function iniciar() {
    window.addEventListener('resize', agendar);
    window.addEventListener('orientationchange', () => setTimeout(agendar, 250));
    if (window.visualViewport) window.visualViewport.addEventListener('resize', agendar);
    if (MQ && MQ.addEventListener) MQ.addEventListener('change', agendar);
    /* O painel e as barras podem nascer depois (dados, temas): mede de novo quando mudarem */
    const shell = document.querySelector('.page-shell');
    if (shell && 'MutationObserver' in window) new MutationObserver(agendar).observe(shell, { childList: true });
    new MutationObserver(agendar).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    agendar();
    setTimeout(agendar, 800);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar); else iniciar();
})();
;/* ── js/mapa-calor.js ── */
/* ══════════════════════════════════════════════════════════════
   v71 — MAPA DE CALOR de RAL / REC
   - Em cada ticket (cartão ou linha) há o botão "Inserir endereço do evento".
     Você digita o endereço, o SIR procura no mapa (OpenStreetMap), você
     escolhe o resultado certo (e pode arrastar o pino para acertar) e salva.
   - O mapa mostra o calor e um pino por evento (RAL vermelho, REC azul),
     com o ticket, CF, designação, endereço e data.
   - Período: Hoje · 7 dias · 30 dias · 60 dias (pela data de abertura do
     ticket). Tipo: RAL · REC · Ambos. Botão para ver em tela cheia.
   - Fica guardado no seu servidor por 60 dias (rota /mapa), igual para o
     PC, o celular e quem tiver a chave do SIR. Sem servidor/chave, guarda
     só neste aparelho.
   - v73: a busca usa o servidor (CEP pela AwesomeAPI e TomTom, com a chave
     escondida lá) e, sem resultado da TomTom, o OpenStreetMap.
   - Computador: abaixo de "Novas Entradas", à direita.
     Celular (v76): logo abaixo do TOTAL, antes das áreas. Tablet: no topo.
   - v132: alternância Pinos · Mancha · Ambos; filtro escuro recalibrado;
     no celular o mapa só arrasta depois de um toque (a página rola livre).
   ══════════════════════════════════════════════════════════════ */

const MAPA_DIAS = 60;
/* v135 — classificação do evento (ordem alfabética; o servidor aceita só estes valores) */
const MAPA_CLASSES = ['ÁREA DE RISCO', 'CABO QUEIMADO', 'CAIXA BOMBA', 'CARGA ALTA', 'CURTO NA REDE', 'DAF', 'DANO PARCIAL', 'DESVIO DE FIBRA', 'FIBRA DESVIADA', 'FIBRA MAL ACOMODADA', 'FIBRA QUEBRADA NA CAIXA', 'FURTO DE RTO', 'LINHA DE PIPA', 'SABOTAGEM', 'SEM ENERGIA', 'TERCEIRA BANDOLADA', 'TROCA DE POSTE', 'VANDALISMO'];
const MAPA_POLL_MS = 120000;
const MAPA_CALOR_MAX = 5;   /* v75: com 5 ou mais eventos no mesmo local o calor fica vermelho completo */
const MAPA_LIBS = {
  css:  'assets/vendor/leaflet/leaflet.css',
  js:   'assets/vendor/leaflet/leaflet.js',
  heat: 'assets/vendor/leaflet/leaflet-heat-0.2.0.js',
};
/* Região de busca preferida (RJ + ES); não impede achar fora dela */
const MAPA_VIEWBOX = '-44.95,-17.85,-39.6,-23.45';
const MAPA_CENTRO = [-22.9, -43.25];

const _mp = { itens: {}, carregado: false, local: false, mapa: null, calor: null, pinos: null, sync: 0, carregando: null };

/* ── Utilitários ── */
/* v150: o mapa também aceita HFC e Qualidade, além de RAL e REC */
const _MP_TKS = { rec: 'rec', hfc: 'hfc', qual: 'qual', avul: 'avul' };   /* v178: avul = evento sem ticket */
const _mpId = (tk, ticket) => `${_MP_TKS[tk] || 'ral'}:${String(ticket || '').trim()}`;
const _mpTkDoId = id => { const p = String(id || '').split(':')[0]; return _MP_TKS[p] || 'ral'; };
/* v150: "3 RAL · 1 REC · 2 HFC · 1 Qualidade" — só os tipos presentes */
const _MP_TK_NOME = { ral: 'RAL', rec: 'REC', hfc: 'HFC', qual: 'Qualidade', avul: 'Avulso' };
function _mpResumoTipos(lista) {
  return ['ral', 'rec', 'hfc', 'qual', 'avul']
    .map(tk => [tk, lista.filter(x => x.tk === tk).length])
    .filter(([, n]) => n > 0)
    .map(([tk, n]) => `${n} ${_MP_TK_NOME[tk]}`)
    .join(' · ') || '0 eventos';
}
function _mpServidor() { return typeof _pushUrl === 'function' && _pushUrl() && typeof _pushKey === 'function' && _pushKey() && location.protocol === 'https:'; }
function _mpAutor() { try { return localStorage.getItem('sir_user_name') || ''; } catch (e) { return ''; } }
function _mpDataTxt(ms) {
  return ms ? new Date(ms).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: '2-digit', hour: '2-digit', minute: '2-digit' }).replace(',', '') : '—';
}
function _mpLimpar() {   /* tira o que passou de 60 dias */
  const lim = Date.now() - MAPA_DIAS * 86400000;
  for (const [id, it] of Object.entries(_mp.itens)) if (Math.max(it.dt || 0, it.at || 0) < lim) delete _mp.itens[id];
}

/* ── Servidor ── */
async function _mpPost(payload) {
  const r = await fetch(_pushUrl() + '/mapa', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ key: _pushKey(), by: _mpAutor(), ...payload })
  });
  let j = {}; try { j = await r.json(); } catch (e) { window._sirIgnora?.(e, 'mapa-calor:67'); }
  if (!r.ok) throw new Error(j.error || ('HTTP ' + r.status));
  return j;
}
function mapaCarregar() {
  if (_mp.carregando) return _mp.carregando;
  if (!_mp.carregado) { _mp.itens = SirStore.get('mapaCache'); _mpLimpar(); }
  if (!_mpServidor()) {
    _mp.local = true; _mp.carregado = true;
    _mpAtualizarTela();
    return Promise.resolve();
  }
  _mp.carregando = _mpPost({ op: 'list' })
    .then(j => { _mp.itens = j.itens || {}; _mp.local = false; SirStore.set('mapaCache', _mp.itens); })
    .catch(e => console.warn('mapa', e))
    .finally(() => { _mp.carregando = null; _mp.carregado = true; _mpAtualizarTela(); });
  return _mp.carregando;
}
async function _mpSalvar(id, item) {
  if (_mpServidor()) {
    const j = await _mpPost({ op: 'set', id, item });
    _mp.itens[id] = j.item;
  } else {
    _mp.itens[id] = { ...item, tk: _mpTkDoId(id), by: _mpAutor(), at: Date.now() };
  }
  SirStore.set('mapaCache', _mp.itens);
  _mpAtualizarTela();
}
async function _mpRemover(id) {
  if (_mpServidor()) await _mpPost({ op: 'del', id });
  delete _mp.itens[id];
  SirStore.set('mapaCache', _mp.itens);
  _mpAtualizarTela();
}

/* ── Botão nos tickets (chamado por modal.js ao montar cada linha/cartão) ── */
function mapaBotaoHTML(tk, item) {
  /* v150: HFC e Qualidade entram no mapa com o próprio tipo (o tipo vem do ticket) */
  const realTk = (item && item.hfc) ? 'hfc' : (item && (item.qual || item.extra === 'QUALIDADE')) ? 'qual' : tk;
  const id = _mpId(realTk, item.ticket), tem = !!_mp.itens[id];
  return `<button type="button" class="btn-ev-end${tem ? ' tem' : ''}" data-mapa-id="${escapeHtml(id)}" onclick="abrirEnderecoEvento(this)"
      title="${tem ? 'Ver ou trocar o endereço do evento no mapa de calor' : 'Inserir o endereço do evento no mapa de calor'}">
      <span aria-hidden="true">📍</span><span class="btn-ev-lbl">${tem ? 'Evento ✓' : 'Inserir evento'}</span></button>${_mpClasseChip(id)}`;
}
/* v135: etiqueta da classificação, ao lado do botão "Evento ✓" */
function _mpClasseChip(id) {
  const c = _mp.itens[id] && _mp.itens[id].classe;
  return c ? `<span class="ev-classe" data-classe-de="${escapeHtml(id)}" title="Classificação do evento">${escapeHtml(c)}</span>` : '';
}
function _mpAtualizarBotoes() {
  document.querySelectorAll('[data-mapa-id]').forEach(b => {
    const tem = !!_mp.itens[b.dataset.mapaId];
    b.classList.toggle('tem', tem);
    const l = b.querySelector('.btn-ev-lbl'); if (l) l.textContent = tem ? 'Evento ✓' : 'Inserir evento';
    const prox = b.nextElementSibling, chip = prox && prox.classList.contains('ev-classe') ? prox : null;
    const html = _mpClasseChip(b.dataset.mapaId);
    if (chip && !html) chip.remove();
    else if (chip) chip.outerHTML = html;
    else if (html) b.insertAdjacentHTML('afterend', html);
  });
}

/* ── Janela: inserir / trocar endereço ── */
let _mpAtual = null;   /* { id, tk, item, escolhido:{lat,lon,achado} } */
function abrirEnderecoEvento(btn) {
  const id = btn.dataset.mapaId, tk = _mpTkDoId(id);   /* v150: hfc/qual além de ral/rec */
  const salvo = _mp.itens[id];
  const row = btn.closest('tr.ticket-row');
  const lista = (typeof _waCurrentList === 'function' ? _waCurrentList().list : []) || [];
  const item = (row && lista.find(i => makeIdentity(tk, i) === row.dataset.identity))
            || lista.find(i => _mpId(tk, i.ticket) === id)
            || { ticket: (salvo && salvo.ticket) || id.slice(id.indexOf(':') + 1), designacao: (salvo && salvo.desig) || '', cfOrigem: (salvo && salvo.cf) || '', abertura: '' };
  _mpAtual = { id, tk, item, escolhido: salvo ? { lat: salvo.lat, lon: salvo.lon, achado: salvo.achado } : null };

  const ov = _mpJanela();
  ov.querySelector('.mpe-avul').hidden = true;
  ov.querySelector('.mpe-tit').textContent = `${tk.toUpperCase()} ${item.ticket}`;
  ov.querySelector('.mpe-sub').textContent = [item.cfOrigem && 'CF ' + item.cfOrigem, item.designacao, item.abertura].filter(Boolean).join(' · ');
  ov.querySelector('#mpe-q').value = salvo ? salvo.end : '';
  ov.querySelector('#mpe-cidade').value = '';
  ov.querySelector('#mpe-uf').value = 'RJ';
  _mpCidadeUF();
  ov.querySelector('#mpe-classe').value = (salvo && salvo.classe) || '';
  ov.querySelector('.mpe-res').innerHTML = salvo ? '' : '<div class="mpe-dica">Digite rua, número, bairro e cidade — ou só o CEP. Ex.: <i>Rua Uruguai 200, Tijuca, Rio de Janeiro</i> ou <i>20510-060</i></div>';
  ov.querySelector('.mpe-del').hidden = !salvo;
  ov.querySelector('.mpe-quem').textContent = salvo ? `Salvo em ${_mpDataTxt(salvo.at)}${salvo.by ? ' por ' + salvo.by : ''}` : '';
  _mpMostrarEscolha();
  ov.classList.add('active');
  setTimeout(() => ov.querySelector('#mpe-q').focus(), 60);
}
/* v253 — Mesma localização para todos os tickets de um evento (botão "Local p/ todos").
   alvos: [{ id, tk, item }]. Usa a janela de sempre; ao salvar grava em cada ticket. */
function mapaEventoLote(alvos, nome) {
  const ref = alvos.find(a => _mp.itens[a.id]) || alvos[0], salvo = _mp.itens[ref.id];
  _mpAtual = { id: ref.id, tk: ref.tk, item: ref.item, lote: alvos, escolhido: salvo ? { lat: salvo.lat, lon: salvo.lon, achado: salvo.achado } : null };
  const ov = _mpJanela();
  ov.querySelector('.mpe-avul').hidden = true;
  ov.querySelector('.mpe-tit').textContent = `${nome} · ${alvos.length} ticket${alvos.length === 1 ? '' : 's'}`;
  ov.querySelector('.mpe-sub').textContent = 'A localização vale para todos: ' + alvos.map(a => a.item.ticket).filter(Boolean).slice(0, 6).join(', ') + (alvos.length > 6 ? '…' : '');
  ov.querySelector('#mpe-q').value = salvo ? salvo.end : '';
  ov.querySelector('#mpe-cidade').value = '';
  ov.querySelector('#mpe-uf').value = 'RJ';
  _mpCidadeUF();
  ov.querySelector('#mpe-classe').value = (salvo && salvo.classe) || '';
  ov.querySelector('.mpe-res').innerHTML = salvo ? '' : '<div class="mpe-dica">Digite o endereço do evento (ou o CEP) e toque em Buscar. Ele será gravado em todos os tickets do evento.</div>';
  ov.querySelector('.mpe-del').hidden = true;
  ov.querySelector('.mpe-quem').textContent = salvo ? `Endereço atual de ${ref.item.ticket}, salvo em ${_mpDataTxt(salvo.at)}${salvo.by ? ' por ' + salvo.by : ''}` : '';
  _mpMostrarEscolha();
  ov.classList.add('active');
  setTimeout(() => ov.querySelector('#mpe-q').focus(), 60);
}
/* v178 — Evento avulso: inserido direto no mapa, sem ticket. Mesma janela e mesmas funções
   (busca de endereço, cidade, classificação, prévia, remover); pede descrição e CF opcional. */
function mapaNovoEvento(idExistente) {
  const salvo = idExistente ? _mp.itens[idExistente] : null;
  const id = salvo ? idExistente : 'avul:' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  _mpAtual = { id, tk: 'avul', avulso: true, item: { ticket: '', designacao: '', cfOrigem: '', abertura: '' },
               escolhido: salvo ? { lat: salvo.lat, lon: salvo.lon, achado: salvo.achado } : null, dtSalvo: salvo ? salvo.dt : 0 };
  const ov = _mpJanela();
  ov.querySelector('.mpe-avul').hidden = false;
  ov.querySelector('.mpe-tit').textContent = salvo ? 'Evento avulso' : 'Novo evento avulso';
  ov.querySelector('.mpe-sub').textContent = 'Não vinculado a nenhum ticket';
  ov.querySelector('#mpe-avul-desc').value = salvo ? (salvo.desig || salvo.ticket || '') : '';
  ov.querySelector('#mpe-avul-cf').value = salvo ? (salvo.cf || '') : '';
  ov.querySelector('#mpe-q').value = salvo ? salvo.end : '';
  ov.querySelector('#mpe-cidade').value = '';
  ov.querySelector('#mpe-uf').value = 'RJ';
  _mpCidadeUF();
  ov.querySelector('#mpe-classe').value = (salvo && salvo.classe) || '';
  ov.querySelector('.mpe-res').innerHTML = salvo ? '' : '<div class="mpe-dica">Descreva o evento, digite o endereço (ou o CEP) e toque em Buscar.</div>';
  ov.querySelector('.mpe-del').hidden = !salvo;
  ov.querySelector('.mpe-quem').textContent = salvo ? `Salvo em ${_mpDataTxt(salvo.at)}${salvo.by ? ' por ' + salvo.by : ''}` : '';
  _mpMostrarEscolha();
  ov.classList.add('active');
  setTimeout(() => ov.querySelector(salvo ? '#mpe-q' : '#mpe-avul-desc').focus(), 60);
}
document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('[data-mp-editar]');
  if (!b) return;
  e.preventDefault();
  if (_mp.mapa) _mp.mapa.closePopup();
  mapaNovoEvento(b.dataset.mpEditar);
});

/* v174: cidades oficiais do IBGE (RJ/ES) — sugestões e cidade junto na busca */
function _mpCidadeUF() {
  const uf = document.getElementById('mpe-uf')?.value || 'RJ';
  const dl = document.getElementById('mpe-cidades'); if (dl) dl.innerHTML = '';
  if (window.SirIbge) SirIbge.carregar(uf).then(() => _mpCidadeSug());
}
function _mpCidadeSug() {
  const ov = document.getElementById('mapa-end-modal'); if (!ov || !window.SirIbge) return;
  const uf = ov.querySelector('#mpe-uf').value, txt = ov.querySelector('#mpe-cidade').value;
  ov.querySelector('#mpe-cidades').innerHTML = SirIbge.sugerir(txt, uf).map(m => `<option value="${escapeHtml(m.nome)}"></option>`).join('');
}
/* Acrescenta a cidade e a UF à busca, se o endereço ainda não tiver a cidade */
function _mpQueryComCidade(q, ov) {
  const cid = ov.querySelector('#mpe-cidade').value.trim(), uf = ov.querySelector('#mpe-uf').value;
  if (!cid || (window.SirIbge && SirIbge.normaliza(q).includes(SirIbge.normaliza(cid)))) return q;
  return `${q}, ${cid} - ${uf}`;
}
function fecharEnderecoEvento() { document.getElementById('mapa-end-modal')?.classList.remove('active'); }

function _mpJanela() {
  let ov = document.getElementById('mapa-end-modal');
  if (ov) return ov;
  ov = document.createElement('div');
  ov.className = 'modal-overlay mpe-overlay'; ov.id = 'mapa-end-modal';
  ov.innerHTML = `<div class="modal-content mpe-box" role="dialog" aria-modal="true" aria-labelledby="mpe-tit" onclick="event.stopPropagation()">
    <div class="modal-header">
      <div><div class="modal-title"><span aria-hidden="true">📍</span> Endereço do evento · <span class="mpe-tit" id="mpe-tit"></span></div><div class="mpe-sub"></div></div>
      <button class="modal-close-btn" onclick="fecharEnderecoEvento()" aria-label="Fechar">&times;</button>
    </div>
    <div class="mpe-body">
      <div class="mpe-avul" hidden>
        <label class="mpe-classe-lbl" for="mpe-avul-desc">Descrição do evento *</label>
        <input type="text" id="mpe-avul-desc" class="mpe-input" maxlength="120" placeholder="Ex.: Poste caído na Av. Brasil" autocomplete="off">
        <label class="mpe-classe-lbl" for="mpe-avul-cf">CF (opcional)</label>
        <select id="mpe-avul-cf" class="mpe-input"><option value="">— Sem CF —</option>${Object.entries(REGIONS).map(([rn, cfs]) =>
          `<optgroup label="${escapeHtml(rn)}">${Object.keys(cfs).map(cf => `<option value="${escapeHtml(cf)}">${escapeHtml(cf)}</option>`).join('')}</optgroup>`).join('')}</select>
      </div>
      <form class="mpe-busca" onsubmit="event.preventDefault(); _mpBuscar();">
        <input type="search" id="mpe-q" class="mpe-input" placeholder="Endereço do evento ou CEP" autocomplete="off" aria-label="Endereço do evento">
        <button type="submit" class="mpe-btn mpe-btn-pri">Buscar</button>
      </form>
      <div class="mpe-cid">
        <select id="mpe-uf" class="mpe-input mpe-uf" aria-label="Estado" onchange="_mpCidadeUF()">
          <option value="RJ">RJ</option><option value="ES">ES</option>
        </select>
        <input type="text" id="mpe-cidade" class="mpe-input" list="mpe-cidades" placeholder="Cidade (opcional, ajuda a acertar)" autocomplete="off" aria-label="Cidade" oninput="_mpCidadeSug()">
        <datalist id="mpe-cidades"></datalist>
      </div>
      <label class="mpe-classe-lbl" for="mpe-classe">Classificação do evento</label>
      <select id="mpe-classe" class="mpe-input mpe-classe">
        <option value="">— Sem classificação —</option>
        ${MAPA_CLASSES.map(c => `<option value="${c}">${c}</option>`).join('')}
      </select>
      <div class="mpe-res" aria-live="polite"></div>
      <div class="mpe-prev" hidden><div class="mpe-prev-map"></div><div class="mpe-prev-txt"></div></div>
      <div class="mpe-quem"></div>
      <div class="mpe-acoes">
        <button type="button" class="mpe-btn mpe-del" onclick="_mpExcluirAtual()">Remover do mapa</button>
        <span class="mpe-esp"></span>
        <button type="button" class="mpe-btn" onclick="fecharEnderecoEvento()">Cancelar</button>
        <button type="button" class="mpe-btn mpe-btn-pri mpe-salvar" onclick="_mpSalvarAtual()" disabled>Salvar no mapa</button>
      </div>
    </div>
  </div>`;
  ov.addEventListener('click', fecharEnderecoEvento);
  document.body.appendChild(ov);
  return ov;
}

/* Busca do endereço (v73):
   1º seu servidor: CEP (AwesomeAPI/IBGE) e TomTom (chave escondida lá; limite diário na cota grátis);
   2º OpenStreetMap (Nominatim), quando a TomTom não trouxer nada (sem chave, limite do dia ou sem resultado).
   Cada resultado mostra de onde veio e a precisão. */
async function _mpServidorBusca(q) {
  if (!_mpServidor()) return null;
  try {
    const r = await fetch(_pushUrl() + '/geocode', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ key: _pushKey(), q }) });
    if (!r.ok) return null;
    const j = await r.json();
    return Array.isArray(j.resultados) ? j : null;
  } catch (e) { return null; }
}
async function _mpOsm(q) {
  const url = 'https://nominatim.openstreetmap.org/search?format=jsonv2&limit=6&countrycodes=br&accept-language=pt-BR'
    + '&viewbox=' + MAPA_VIEWBOX + '&q=' + encodeURIComponent(q);
  const r = await fetch(url, { headers: { 'Accept': 'application/json' }, referrerPolicy: 'origin' });
  if (!r.ok) throw new Error(r.status);
  return (await r.json()).map(x => ({ lat: +x.lat, lon: +x.lon, display_name: x.display_name, fonte: 'OpenStreetMap',
    precisao: x.addresstype === 'house' || x.type === 'house' ? 'numero' : (x.addresstype === 'road' ? 'rua' : 'aprox') }));
}
const _MP_PRECISAO = { numero: 'número exato', faixa: 'número aproximado', rua: 'rua', cruzamento: 'cruzamento', CEP: 'região do CEP', aprox: 'aproximado' };
async function _mpBuscar() {
  const ov = _mpJanela(), q = ov.querySelector('#mpe-q').value.trim(), box = ov.querySelector('.mpe-res');
  if (q.length < 4) { box.innerHTML = '<div class="mpe-dica">Digite um endereço mais completo ou o CEP.</div>'; return; }
  box.innerHTML = '<div class="mpe-dica">Procurando…</div>';
  const qc = _mpQueryComCidade(q, ov);
  const srv = await _mpServidorBusca(qc);
  let lista = srv ? srv.resultados.slice() : [];
  const soCep = /^\s*(cep[:\s]*)?\d{2}\.?\d{3}-?\d{3}\s*$/i.test(q);
  if (!lista.some(x => x.fonte === 'TomTom') && !(soCep && lista.length)) {
    try { lista = lista.concat(await _mpOsm(qc)); }
    catch (e) {
      if (!lista.length) { box.innerHTML = '<div class="mpe-dica">Não foi possível buscar agora (sem internet ou serviço de mapas fora do ar). Tente de novo em instantes.</div>'; return; }
    }
  }
  if (!lista.length) {
    box.innerHTML = '<div class="mpe-dica">Nada encontrado. Tente sem o complemento (sala, loja), com o bairro e a cidade, ou só o CEP.</div>';
    return;
  }
  box.innerHTML = lista.map((x, i) => `<button type="button" class="mpe-op" data-i="${i}">
      <span aria-hidden="true">📍</span><span class="mpe-op-txt">${escapeHtml(x.display_name)}
        <small class="mpe-prec"><b class="mpe-fonte mpe-f-${escapeHtml(String(x.fonte || '').toLowerCase())}">${escapeHtml(x.fonte || '')}</b>${_MP_PRECISAO[x.precisao] ? ' ' + _MP_PRECISAO[x.precisao] : ''}</small></span></button>`).join('')
    + '<div class="mpe-dica">Escolha o resultado certo. Depois, se precisar, arraste o pino para o local exato.</div>';
  box.querySelectorAll('.mpe-op').forEach(b => b.addEventListener('click', () => {
    const x = lista[+b.dataset.i];
    box.querySelectorAll('.mpe-op').forEach(o => o.classList.toggle('on', o === b));
    _mpAtual.escolhido = { lat: +x.lat, lon: +x.lon, achado: x.display_name };
    _mpMostrarEscolha();
  }));
  if (lista.length === 1) box.querySelector('.mpe-op').click();
}

/* Prévia com pino arrastável */
let _mpPrev = null, _mpPrevPino = null;
async function _mpMostrarEscolha() {
  const ov = _mpJanela(), e = _mpAtual && _mpAtual.escolhido;
  const prev = ov.querySelector('.mpe-prev');
  ov.querySelector('.mpe-salvar').disabled = !e;
  prev.hidden = !e;
  if (!e) return;
  ov.querySelector('.mpe-prev-txt').textContent = e.achado || '';
  if (!(await _mpLibs())) return;
  const el = ov.querySelector('.mpe-prev-map');
  if (!_mpPrev) {
    _mpPrev = L.map(el, { zoomControl: true, attributionControl: true });
    _mpTiles().addTo(_mpPrev);
    _mpAplicarTema();
    _mpPrevPino = L.marker([e.lat, e.lon], { draggable: true, icon: _mpIcone(_mpAtual.tk) }).addTo(_mpPrev);
    _mpPrevPino.on('dragend', () => {
      const p = _mpPrevPino.getLatLng();
      _mpAtual.escolhido = { ..._mpAtual.escolhido, lat: p.lat, lon: p.lng, ajustado: true };
    });
  }
  _mpPrevPino.setIcon(_mpIcone(_mpAtual.tk));
  _mpPrevPino.setLatLng([e.lat, e.lon]);
  setTimeout(() => { _mpPrev.invalidateSize(); _mpPrev.setView([e.lat, e.lon], 17); }, 30);
}

async function _mpSalvarAtual() {
  const a = _mpAtual; if (!a || !a.escolhido) return;
  const ov = _mpJanela(), btn = ov.querySelector('.mpe-salvar');
  if (a.avulso) {   /* v178 */
    const desc = ov.querySelector('#mpe-avul-desc').value.trim();
    if (!desc) { ov.querySelector('#mpe-avul-desc').focus(); if (typeof showActionToast === 'function') showActionToast('Escreva a descrição do evento', 'error'); return; }
    btn.disabled = true; btn.textContent = 'Salvando…';
    try {
      await _mpSalvar(a.id, {
        ticket: desc.slice(0, 40), desig: desc, cf: ov.querySelector('#mpe-avul-cf').value || '',
        end: ov.querySelector('#mpe-q').value.trim(), achado: a.escolhido.achado || '',
        lat: a.escolhido.lat, lon: a.escolhido.lon, classe: ov.querySelector('#mpe-classe').value || '',
        dt: a.dtSalvo || Date.now(),
      });
      fecharEnderecoEvento();
      if (typeof showActionToast === 'function') showActionToast('Evento avulso no mapa de calor', 'success');
      mapaFocar(a.id);
    } catch (e) {
      if (typeof showActionToast === 'function') showActionToast('Não foi possível salvar: ' + (e.message === 'chave' ? 'chave de acesso inválida' : e.message), 'error');
    } finally { btn.textContent = 'Salvar no mapa'; btn.disabled = false; }
    return;
  }
  btn.disabled = true; btn.textContent = 'Salvando…';
  if (a.lote) {   /* v250: mesmo endereço em todos os tickets do evento */
    const base = { end: ov.querySelector('#mpe-q').value.trim(), achado: a.escolhido.achado || '',
                   lat: a.escolhido.lat, lon: a.escolhido.lon, classe: ov.querySelector('#mpe-classe').value || '' };
    let ok = 0;
    for (const t of a.lote) {
      try {
        await _mpSalvar(t.id, { ...base, ticket: t.item.ticket, desig: t.item.designacao || '', cf: t.item.cfOrigem || '',
          dt: (typeof parseAbertura === 'function' && parseAbertura(t.item.abertura || '')) || (_mp.itens[t.id] && _mp.itens[t.id].dt) || Date.now() });
        ok++;
      } catch (e) { window._sirIgnora?.(e, 'mapa-calor:lote'); }
    }
    btn.textContent = 'Salvar no mapa'; btn.disabled = false;
    if (ok) { fecharEnderecoEvento(); mapaFocar(a.lote[0].id); }
    if (typeof showActionToast === 'function') showActionToast(ok === a.lote.length ? `Localização inserida em ${ok} ticket${ok === 1 ? '' : 's'}` : `Salvo em ${ok} de ${a.lote.length} tickets`, ok === a.lote.length ? 'success' : 'error');
    return;
  }
  try {
    await _mpSalvar(a.id, {
      ticket: a.item.ticket, desig: a.item.designacao || '', cf: a.item.cfOrigem || '',
      end: ov.querySelector('#mpe-q').value.trim(), achado: a.escolhido.achado || '',
      lat: a.escolhido.lat, lon: a.escolhido.lon, classe: ov.querySelector('#mpe-classe').value || '',
      dt: (typeof parseAbertura === 'function' && parseAbertura(a.item.abertura || '')) || (_mp.itens[a.id] && _mp.itens[a.id].dt) || Date.now(),
    });
    fecharEnderecoEvento();
    if (typeof showActionToast === 'function') showActionToast(`${a.tk.toUpperCase()} ${a.item.ticket} no mapa de calor`, 'success');
    mapaFocar(a.id);
  } catch (e) {
    if (typeof showActionToast === 'function') showActionToast('Não foi possível salvar: ' + (e.message === 'chave' ? 'chave de acesso inválida' : e.message), 'error');
  } finally { btn.textContent = 'Salvar no mapa'; btn.disabled = false; }
}
async function _mpExcluirAtual() {
  const a = _mpAtual; if (!a) return;
  try { await _mpRemover(a.id); fecharEnderecoEvento(); if (typeof showActionToast === 'function') showActionToast('Removido do mapa', 'success'); }
  catch (e) { if (typeof showActionToast === 'function') showActionToast('Não foi possível remover', 'error'); }
}

/* ── Bibliotecas do mapa (carregadas só quando precisa) ── */
let _mpLibsP = null;
function _mpLibs() {
  if (window.L && L.heatLayer) return Promise.resolve(true);
  if (_mpLibsP) return _mpLibsP;
  const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = MAPA_LIBS.css; document.head.appendChild(css);
  const js = src => new Promise((ok, err) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = err; document.head.appendChild(s); });
  _mpLibsP = js(MAPA_LIBS.js).then(() => js(MAPA_LIBS.heat)).then(() => true)
    .catch(() => { _mpLibsP = null; const m = document.querySelector('#mapa-calor .mp-map'); if (m) m.innerHTML = '<div class="mp-vazio">Não foi possível carregar o mapa (sem internet?).</div>'; return false; });
  return _mpLibsP;
}
/* v74: fundo do OpenStreetMap (grátis, sem chave). O CARTO passou a exigir chave.
   No tema escuro o fundo é escurecido por CSS (.mp-escuro), sem mudar os pinos e o calor. */
function _mpEscuro() { return document.documentElement.getAttribute('data-mode') !== 'light'; }
function _mpTiles() {
  return L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19, referrerPolicy: 'origin',   /* o OpenStreetMap pede a origem do site (a página usa no-referrer) */
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>'
  });
}
function _mpAplicarTema() {
  const esc = _mpEscuro();
  document.querySelectorAll('.mp-map, .mpe-prev-map').forEach(el => el.classList.toggle('mp-escuro', esc));
}
/* v136: evento classificado como ÁREA DE RISCO aparece com o símbolo de alerta no lugar do pino */
const MAPA_RISCO = 'ÁREA DE RISCO';
const MAPA_SEM_ENERGIA = 'SEM ENERGIA';   /* v150 */
function _mpIconeRisco(n) {
  return L.divIcon({ className: 'mp-pin-wrap mp-risco-wrap', iconSize: [28, 26], iconAnchor: [14, 24], popupAnchor: [0, -22],
    html: `<svg class="mp-risco" viewBox="0 0 28 26" aria-hidden="true"><path d="M14 2.2 26.6 23.4H1.4Z" fill="#facc15" stroke="#111827" stroke-width="1.8" stroke-linejoin="round"/><rect x="12.6" y="9" width="2.8" height="8" rx="1.2" fill="#111827"/><circle cx="14" cy="20" r="1.6" fill="#111827"/></svg>${n > 1 ? `<b class="mp-pin-n">${n}</b>` : ''}` });
}
/* v150: SEM ENERGIA — raio cortado por uma barra, para destacar a falta de energia */
function _mpIconeSemEnergia(n) {
  return L.divIcon({ className: 'mp-pin-wrap mp-energia-wrap', iconSize: [28, 28], iconAnchor: [14, 25], popupAnchor: [0, -23],
    html: `<svg class="mp-energia" viewBox="0 0 28 28" aria-hidden="true">
      <circle cx="14" cy="14" r="12" fill="#1f2937" stroke="#fbbf24" stroke-width="2"/>
      <path d="M15.4 5 8.6 15.3h4.3L12.2 23l7-10.6h-4.4z" fill="#fbbf24"/>
      <line x1="6" y1="6.4" x2="22" y2="21.6" stroke="#f87171" stroke-width="2.6" stroke-linecap="round"/>
    </svg>${n > 1 ? `<b class="mp-pin-n">${n}</b>` : ''}` });
}
function _mpIcone(tk, n) {
  return L.divIcon({ className: 'mp-pin-wrap', iconSize: [22, 30], iconAnchor: [11, 29], popupAnchor: [0, -26],
    html: `<span class="mp-pin mp-pin-${tk}"></span>${n > 1 ? `<b class="mp-pin-n">${n}</b>` : ''}` });
}

/* ── Painel do mapa ── */
function _mpPainelHTML() {
  return `<div class="mp-head">
      <div class="mp-tit"><span class="mp-dot" aria-hidden="true"></span>Mapa de calor <small class="mp-qtd"></small></div>
      <div class="mp-head-btns">
        <button type="button" class="mp-novo" title="Inserir um evento direto no mapa, sem vincular a um ticket" aria-label="Inserir evento no mapa"><span aria-hidden="true">＋</span> Evento</button>
        <button type="button" class="v2-charts-toggle mp-toggle" aria-expanded="true" aria-controls="mp-corpo" title="Recolher ou expandir o Mapa de calor">▾ Recolher</button>
        <button type="button" class="mp-ico" onclick="mapaTelaCheia()" title="Ver em tela cheia" aria-label="Ver mapa em tela cheia">⤢</button>
      </div>
    </div>
    <div class="mp-corpo" id="mp-corpo">
    <div class="mp-filtros" role="group" aria-label="Filtros do mapa">
      <label class="mp-sel-wrap" title="Período"><span class="sr-only">Período</span>
        <select class="mp-sel" data-mp-sel="mapaPeriodo"><option value="1">Hoje</option><option value="7">7 d</option><option value="30">30 d</option><option value="60">60 d</option></select></label>
      <label class="mp-sel-wrap" title="O que mostrar no mapa"><span class="sr-only">O que mostrar no mapa</span>
        <select class="mp-sel" data-mp-sel="mapaCamada"><option value="ambos">Ambos</option><option value="pinos">Pinos</option><option value="calor">Mancha</option></select></label>
      <label class="mp-sel-wrap" title="Filtrar por CF"><span class="sr-only">Filtrar por CF</span>
        <select class="mp-sel mp-sel-filtro" data-mp-sel="mapaCF"><option value="">CFs</option>${Object.entries(REGIONS).map(([rn, cfs]) =>
          `<optgroup label="${escapeHtml(rn)}">${Object.keys(cfs).map(cf => `<option value="${escapeHtml(cf)}">${escapeHtml(cf)}${typeof CF_NAMES !== 'undefined' && CF_NAMES[cf] ? ' · ' + escapeHtml(CF_NAMES[cf]) : ''}</option>`).join('')}</optgroup>`).join('')}</select></label>
      <label class="mp-sel-wrap" title="Filtrar por classificação"><span class="sr-only">Filtrar por classificação</span>
        <select class="mp-sel mp-sel-filtro" data-mp-sel="mapaClasse"><option value="">Tipos</option>${MAPA_CLASSES.map(c => `<option value="${c}">${c}</option>`).join('')}<option value="-">Sem classificação</option></select></label>
      <button type="button" class="mp-limpar" hidden title="Limpar filtros de CF e classificação" aria-label="Limpar filtros de CF e classificação">✕</button>
    </div>
    <div class="mp-map"><div class="mp-vazio">Carregando mapa…</div><button type="button" class="mp-toque" hidden>Toque para mover o mapa</button></div>
    <div class="mp-rodape">
      <span class="mp-leg"><i class="mp-pin mp-pin-ral"></i>RAL <i class="mp-pin mp-pin-rec"></i>REC <i class="mp-pin mp-pin-hfc"></i>HFC <i class="mp-pin mp-pin-qual"></i>Qualidade <i class="mp-pin mp-pin-avul"></i>Avulso <i class="mp-pin mp-pin-mix"></i>Vários <i class="mp-leg-risco" aria-hidden="true">⚠</i>Área de risco <i class="mp-leg-energia" aria-hidden="true">⚡</i>Sem energia</span>
      <span class="mp-escala" title="Cor do calor pela quantidade de eventos no mesmo local">1<i></i>${MAPA_CALOR_MAX}+</span>
      <span class="mp-info"></span>
    </div>
    </div>`;
}
/* v84 — celular: recolher / expandir o card (igual aos outros). Fica salvo neste aparelho. */
function _mpAplicarFechado(sec) {
  const fechado = SirStore.get('mapaFechado') === '1';
  sec.classList.toggle('mp-closed', fechado);
  const b = sec.querySelector('.mp-toggle');
  if (b) { b.textContent = fechado ? '▸ Expandir' : '▾ Recolher'; b.setAttribute('aria-expanded', String(!fechado)); }
  if (!fechado && _mp.mapa) setTimeout(() => _mp.mapa && _mp.mapa.invalidateSize(), 60);
}
function _mpPainel() {
  let sec = document.getElementById('mapa-calor');
  if (sec) return sec;
  const inbox = document.getElementById('inbox-section');
  if (!inbox) return null;
  /* Coluna da direita: "Novas Entradas" + mapa (no celular os dois seguem a ordem da página) */
  let lado = inbox.closest('.v2-side');
  if (!lado) {
    lado = document.createElement('aside');
    lado.className = 'v2-side';
    inbox.parentNode.insertBefore(lado, inbox);
    lado.appendChild(inbox);
  }
  sec = document.createElement('section');
  sec.className = 'mapa-calor'; sec.id = 'mapa-calor'; sec.setAttribute('aria-label', 'Mapa de calor de RAL e REC');
  sec.innerHTML = _mpPainelHTML();
  lado.appendChild(sec);
  _mpAplicarFechado(sec);
  /* v136: filtros por CF e por classificação */
  sec.querySelectorAll('[data-mp-sel]').forEach(sel => {
    sel.value = SirStore.get(sel.dataset.mpSel) || '';
    sel.addEventListener('change', () => {
      SirStore.set(sel.dataset.mpSel, sel.value);
      if (sel.dataset.mpSel === 'mapaCamada') _mpCamadas(); else _mpDesenhar(true);   /* v139: tudo numa linha */
    });
  });
  sec.querySelector('.mp-limpar').addEventListener('click', () => {
    SirStore.set('mapaCF', ''); SirStore.set('mapaClasse', '');
    sec.querySelectorAll('[data-mp-sel]').forEach(sel => { sel.value = ''; });
    _mpDesenhar(true);
  });
  sec.addEventListener('click', e => {
    if (e.target.closest('.mp-novo')) { mapaNovoEvento(); return; }   /* v178 */
    if (e.target.closest('.mp-toggle')) { SirStore.set('mapaFechado', SirStore.get('mapaFechado') === '1' ? '0' : '1'); _mpAplicarFechado(sec); return; }
    const b = e.target.closest('.mp-seg button'); if (!b) return;
    const grupo = b.parentNode.dataset.mp;
    if (grupo === 'periodo') { SirStore.set('mapaPeriodo', b.dataset.v); _mpDesenhar(true); return; }
    if (grupo === 'camada') { SirStore.set('mapaCamada', b.dataset.v); _mpCamadas(); }
  });
  return sec;
}

function _mpFiltrados() {
  const dias = +SirStore.get('mapaPeriodo') || 60;   /* v75: RAL e REC sempre juntos no mesmo mapa */
  let desde;
  if (dias === 1) { const d = new Date(); d.setHours(0, 0, 0, 0); desde = d.getTime(); }   /* "Hoje" = desde 00h */
  else desde = Date.now() - dias * 86400000;
  const cf = SirStore.get('mapaCF') || '', classe = SirStore.get('mapaClasse') || '';
  return Object.entries(_mp.itens)
    .filter(([, it]) => (it.dt || it.at || 0) >= desde)
    .filter(([, it]) => !cf || it.cf === cf)
    .filter(([, it]) => !classe || (classe === '-' ? !it.classe : it.classe === classe))
    .map(([id, it]) => ({ id, ...it }));
}

/* v132 — Pinos · Mancha de calor · Ambos */
function _mpCamadas() {
  const sec = document.getElementById('mapa-calor'); if (!sec) return;
  const c = SirStore.get('mapaCamada') || 'ambos';
  const selC = sec.querySelector('[data-mp-sel="mapaCamada"]'); if (selC && selC.value !== c) selC.value = c;
  sec.querySelectorAll('[data-mp="camada"] button').forEach(b => { const on = b.dataset.v === c; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); });
  sec.querySelector('.mp-leg')?.toggleAttribute('hidden', c === 'calor');
  sec.querySelector('.mp-escala')?.toggleAttribute('hidden', c === 'pinos');
  if (!_mp.mapa) return;
  const mostrar = (camada, sim) => { if (!camada) return; if (sim && !_mp.mapa.hasLayer(camada)) camada.addTo(_mp.mapa); if (!sim && _mp.mapa.hasLayer(camada)) _mp.mapa.removeLayer(camada); };
  mostrar(_mp.calor, c !== 'pinos');
  mostrar(_mp.pinos, c !== 'calor');
}
/* v132 — celular: o mapa não "prende" a rolagem da página; arrasta só depois de um toque nele */
function _mpToqueParaMover(sec) {
  if (!(window.matchMedia && matchMedia('(pointer: coarse)').matches)) return;
  const aviso = sec.querySelector('.mp-toque');
  const travar = () => { if (sec.classList.contains('mp-full')) return; _mp.mapa.dragging.disable(); _mp.mapa.touchZoom.disable(); if (aviso) aviso.hidden = false; };
  const soltar = () => { _mp.mapa.dragging.enable(); _mp.mapa.touchZoom.enable(); if (aviso) aviso.hidden = true; };
  travar();
  aviso?.addEventListener('click', soltar);
  _mp.mapa.on('click', soltar);
  document.addEventListener('touchstart', e => { if (!e.target.closest('#mapa-calor .mp-map')) travar(); }, { passive: true });
  _mp.travar = travar; _mp.soltar = soltar;
}

let _mpUltimaChave = '';
async function _mpDesenhar(ajustarVista) {
  const sec = _mpPainel(); if (!sec) return;
  const per = SirStore.get('mapaPeriodo');
  sec.querySelectorAll('[data-mp="periodo"] button').forEach(b => b.classList.toggle('on', b.dataset.v === per));
  const lista = _mpFiltrados();
  const resumoTipos = _mpResumoTipos(lista);   /* v150: conta RAL/REC/HFC/Qualidade separados */
  sec.querySelector('.mp-qtd').textContent = `${lista.length} evento${lista.length === 1 ? '' : 's'}`;
  const fCF = SirStore.get('mapaCF') || '', fCl = SirStore.get('mapaClasse') || '';
  sec.querySelectorAll('.mp-sel-filtro').forEach(sel => sel.classList.toggle('on', !!sel.value));
  sec.querySelector('.mp-limpar').hidden = !(fCF || fCl);
  sec.querySelector('.mp-info').textContent = _mp.local
    ? 'Só neste aparelho (sem servidor/chave)'
    : `${resumoTipos}${fCF ? ' · CF ' + fCF : ''}${fCl ? ' · ' + (fCl === '-' ? 'sem classificação' : fCl) : ''} · guarda ${MAPA_DIAS} dias`;

  if (!(await _mpLibs())) return;
  const el = sec.querySelector('.mp-map');
  if (!_mp.mapa) {
    el.innerHTML = '';
    _mp.mapa = L.map(el, { zoomControl: true, scrollWheelZoom: false, attributionControl: true }).setView(MAPA_CENTRO, 10);
    _mp.mapa.on('focus click', () => _mp.mapa.scrollWheelZoom.enable());
    _mp.mapa.on('mouseout', () => { if (!sec.classList.contains('mp-full')) _mp.mapa.scrollWheelZoom.disable(); });
    _mp.tiles = _mpTiles().addTo(_mp.mapa);
    _mpAplicarTema();
    /* v75: círculo menor e claro; vai até o vermelho completo com MAPA_CALOR_MAX eventos no mesmo local.
       maxZoom 0 = a mesma força em qualquer zoom (o plugin enfraquece o calor ao afastar). */
    _mp.calor = L.heatLayer([], { radius: 16, blur: 12, maxZoom: 0, max: MAPA_CALOR_MAX, minOpacity: 0.18,
      gradient: { 0.15: '#fef3c7', 0.35: '#fde68a', 0.55: '#fbbf24', 0.75: '#f97316', 0.9: '#ef4444', 1: '#dc2626' } }).addTo(_mp.mapa);
    _mp.pinos = L.layerGroup().addTo(_mp.mapa);
    _mp.mapa.attributionControl.setPrefix(false);   /* v132: legenda do canto menor */
    new ResizeObserver(() => _mp.mapa && _mp.mapa.invalidateSize()).observe(el);
    _mpToqueParaMover(sec);
  }
  _mpCamadas();
  /* Eventos no mesmo local (até ~40 m) viram um ponto só: o calor soma e o pino mostra a quantidade */
  const grupos = _mpAgrupar(lista);
  _mp.calor.setLatLngs(grupos.map(g => [g.lat, g.lon, g.itens.length]));
  _mp.pinos.clearLayers();
  grupos.forEach(g => {
    const tipos = new Set(g.itens.map(x => x.tk)), tk = tipos.size > 1 ? 'mix' : [...tipos][0];
    const risco = g.itens.some(x => x.classe === MAPA_RISCO);
    const semEnergia = !risco && g.itens.some(x => x.classe === MAPA_SEM_ENERGIA);   /* v150 */
    const icone = risco ? _mpIconeRisco(g.itens.length) : semEnergia ? _mpIconeSemEnergia(g.itens.length) : _mpIcone(tk, g.itens.length);
    const m = L.marker([g.lat, g.lon], { icon: icone, keyboard: true,
      zIndexOffset: risco ? 1000 : semEnergia ? 900 : 0,
      title: (risco ? 'Área de risco · ' : semEnergia ? 'Sem energia · ' : '') + (g.itens.length > 1 ? `${g.itens.length} eventos neste local` : `${g.itens[0].tk.toUpperCase()} ${g.itens[0].ticket}`) });
    m.bindPopup(_mpPopupHTML(g), { maxWidth: 300 });
    m._mpIds = g.itens.map(x => x.id);
    _mp.pinos.addLayer(m);
  });
  const chave = per + lista.length;
  if ((ajustarVista || chave !== _mpUltimaChave) && lista.length) {
    const b = L.latLngBounds(lista.map(x => [x.lat, x.lon]));
    _mp.mapa.fitBounds(b.pad(0.25), { maxZoom: 15 });
  }
  _mpUltimaChave = chave;
}
/* Agrupa eventos a até ~40 m um do outro (mesmo prédio/esquina) */
function _mpAgrupar(lista) {
  const grupos = [], perto = (a, b) => {
    const dy = (a.lat - b.lat) * 111320, dx = (a.lon - b.lon) * 111320 * Math.cos(a.lat * Math.PI / 180);
    return dx * dx + dy * dy <= 40 * 40;
  };
  lista.slice().sort((a, b) => (b.dt || 0) - (a.dt || 0)).forEach(x => {
    const g = grupos.find(g => perto(g, x));
    if (g) g.itens.push(x); else grupos.push({ lat: x.lat, lon: x.lon, itens: [x] });
  });
  return grupos;
}
function _mpPopupHTML(g) {
  const n = g.itens.length;
  const end = g.itens[0].end || g.itens[0].achado || '';
  return `<div class="mp-pop">
    ${n > 1 ? `<div class="mp-pop-h"><b>${n} eventos neste local</b> <span class="mp-pop-cf">${_mpResumoTipos(g.itens)}</span></div>` : ''}
    <div class="mp-pop-l">📍 ${escapeHtml(end)}</div>
    <div class="mp-pop-lista">${g.itens.map(x => `<div class="mp-pop-it">
      <div><b class="mp-pop-tk mp-pop-${x.tk}">${x.tk === 'avul' ? 'AVULSO' : x.tk.toUpperCase()}</b> <b>${escapeHtml(x.ticket)}</b>${x.cf ? ` <span class="mp-pop-cf">CF ${escapeHtml(x.cf)}</span>` : ''}</div>
      ${x.desig ? `<div class="mp-pop-l">${escapeHtml(x.desig)}</div>` : ''}
      ${x.classe ? `<div class="mp-pop-l"><b class="mp-pop-classe">${escapeHtml(x.classe)}</b></div>` : ''}
      <div class="mp-pop-s">${x.tk === 'avul' ? 'Inserido' : 'Abertura'}: ${_mpDataTxt(x.dt)}${x.by ? ` · marcado por ${escapeHtml(x.by)}` : ''}</div>
      ${x.tk === 'avul' ? `<button type="button" class="mp-pop-edit" data-mp-editar="${escapeHtml(x.id)}">Editar / remover</button>` : ''}
    </div>`).join('')}</div>
  </div>`;
}
function _mpAtualizarTela() { _mpAtualizarBotoes(); _mpDesenhar(false); if (typeof window._mcDashRefresh === 'function') window._mcDashRefresh(); }

/* Depois de salvar: mostra o pino no mapa */
function mapaFocar(id) {
  const it = _mp.itens[id]; if (!it || !_mp.mapa) return;
  if (SirStore.get('mapaCamada') === 'calor') { SirStore.set('mapaCamada', 'ambos'); _mpCamadas(); }   /* v132: o pino precisa aparecer */
  _mp.mapa.setView([it.lat, it.lon], 15);
  _mp.pinos.eachLayer(m => { if ((m._mpIds || []).includes(id)) m.openPopup(); });
}
/* Tela cheia (v74): o mapa vai para o fim da página enquanto está em tela cheia
   (a coluna da direita "gruda" na tela e prendia o mapa atrás dos cards) e volta ao lugar ao fechar. */
let _mpLugar = null;
function mapaTelaCheia() {
  const sec = document.getElementById('mapa-calor'); if (!sec) return;
  const on = !sec.classList.contains('mp-full');
  if (on) {
    _mpLugar = document.createComment('lugar do mapa');
    sec.parentNode.insertBefore(_mpLugar, sec);
    document.body.appendChild(sec);
  } else if (_mpLugar && _mpLugar.parentNode) {
    _mpLugar.parentNode.insertBefore(sec, _mpLugar); _mpLugar.remove(); _mpLugar = null;
  }
  sec.classList.toggle('mp-full', on);
  document.body.classList.toggle('mp-full-on', on);
  const b = sec.querySelector('.mp-ico'); b.textContent = on ? '✕' : '⤢';
  b.title = on ? 'Fechar tela cheia' : 'Ver em tela cheia'; b.setAttribute('aria-label', b.title);
  if (_mp.mapa) { _mp.mapa.scrollWheelZoom[on ? 'enable' : 'disable'](); setTimeout(() => _mp.mapa.invalidateSize(), 60); }
  if (on && _mp.soltar) _mp.soltar(); else if (!on && _mp.travar) _mp.travar();   /* v132: em tela cheia o mapa arrasta direto */
}
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && document.getElementById('mapa-calor')?.classList.contains('mp-full')) mapaTelaCheia();
});

/* Tema claro/escuro: escurece ou clareia o fundo do mapa */
new MutationObserver(_mpAplicarTema).observe(document.documentElement, { attributes: true, attributeFilter: ['data-mode'] });

/* Início (v207): cria o card e só baixa Leaflet/tiles após os tickets principais ou 900ms */
document.addEventListener('DOMContentLoaded', () => {
  _mpPainel();
  let _mpIniciado = false;
  const arrancar = () => { if (_mpIniciado) return; _mpIniciado = true; mapaCarregar(); };
  window.addEventListener('sir:data-ready', arrancar, { once: true });
  setTimeout(arrancar, 900);
  setInterval(() => { if (!document.hidden && _mpIniciado) mapaCarregar(); }, MAPA_POLL_MS);
  document.addEventListener('visibilitychange', () => { if (!document.hidden && _mpIniciado) mapaCarregar(); });
});
;/* ── js/pressable.js ── */
/* ══════════════════════════════════════════════════════════════
   Pressable (v62) — aplica a todos os botões do painel, inclusive os
   que são criados depois (cartões, abas, modais, menus).
   - Marca .is-pressed no instante do toque e tira ao soltar, cancelar
     ou arrastar o dedo para fora (rolar a tela não "aperta" o botão).
   - Tamanho do afundamento proporcional ao botão (grandes afundam menos).
   - Vibração curta no celular (se o aparelho permitir).
   - Teclado: Espaço/Enter mostram o mesmo estado pressionado.
   Não altera o que cada botão faz: só o retorno visual/tátil.
   ══════════════════════════════════════════════════════════════ */
(function () {
  const SELETOR = [
    'button', '[role="button"]', '[role="tab"]', '[role="menuitem"]',
    'input[type="button"]', 'input[type="submit"]', 'input[type="reset"]',
    'a.btn', 'a[class*="btn"]', '.card', '.v2-cell', '.v2-kpi-btn',
    '[class*="btn-"]', '[class^="btn"]', '[onclick]:not(.modal-overlay):not(input[type="text"]):not(textarea):not([contenteditable])'
  ].join(',');
  const REAIS = 'button, [role="button"], [role="tab"], [role="menuitem"], input[type="button"], input[type="submit"], input[type="reset"], a[href], a[onclick]';
  const IGNORAR = '.modal-overlay, .modal-content, .app-menu-backdrop, tr, td, th, table, section, main, body, input[type="text"], input[type="search"], textarea, select, [contenteditable="true"], .pressable-off';
  const MOVE_LIMITE = 10;   // px: passou disso, é rolagem, não toque

  let atual = null, x0 = 0, y0 = 0;

  function alvo(el) {
    if (!el || !el.closest) return null;
    /* Prefere o botão de verdade (assim, tocar no texto de dentro aperta o botão inteiro) */
    const b = el.closest(REAIS) || el.closest(SELETOR);
    if (!b || b.matches(IGNORAR)) return null;
    if (b.disabled || b.getAttribute('aria-disabled') === 'true') return null;
    return b;
  }
  function preparar(b) {
    if (!b.classList.contains('pressable')) b.classList.add('pressable');
    const r = b.getBoundingClientRect();
    const lado = Math.max(r.width, r.height);
    const esc = lado > 260 ? 0.985 : lado > 140 ? 0.97 : lado > 60 ? 0.955 : 0.92;
    b.style.setProperty('--press-scale', esc);
  }
  function apertar(b) { preparar(b); b.classList.add('is-pressed'); atual = b; }
  function soltar() { if (atual) { atual.classList.remove('is-pressed'); atual = null; } }

  document.addEventListener('pointerdown', e => {
    if (e.button && e.button !== 0) return;
    const b = alvo(e.target); if (!b) return;
    x0 = e.clientX; y0 = e.clientY;
    apertar(b);
    if (e.pointerType === 'touch' && navigator.vibrate) { try { navigator.vibrate(8); } catch (_) { window._sirIgnora?.(_, 'pressable:47'); } }
  }, { passive: true, capture: true });

  document.addEventListener('pointermove', e => {
    if (!atual) return;
    if (Math.abs(e.clientX - x0) > MOVE_LIMITE || Math.abs(e.clientY - y0) > MOVE_LIMITE) soltar();
  }, { passive: true, capture: true });

  ['pointerup', 'pointercancel', 'dragstart', 'scroll', 'blur'].forEach(ev =>
    (ev === 'blur' ? window : document).addEventListener(ev, soltar, { passive: true, capture: true }));
  document.addEventListener('pointerleave', e => { if (e.target === atual) soltar(); }, true);
  document.addEventListener('visibilitychange', soltar);

  /* Teclado */
  document.addEventListener('keydown', e => {
    if (e.key !== ' ' && e.key !== 'Enter') return;
    const b = alvo(document.activeElement); if (b && !e.repeat) apertar(b);
  }, true);
  document.addEventListener('keyup', e => { if (e.key === ' ' || e.key === 'Enter') soltar(); }, true);

  /* Marca os botões que já existem e os que forem aparecendo (para o foco por teclado
     e as transições funcionarem desde o primeiro uso) */
  function marcar(raiz) {
    if (!raiz || !raiz.querySelectorAll) return;
    if (raiz.matches && raiz.matches(SELETOR) && !raiz.matches(IGNORAR)) raiz.classList.add('pressable');
    raiz.querySelectorAll(SELETOR).forEach(b => { if (!b.matches(IGNORAR)) b.classList.add('pressable'); });
  }
  let fila = [];
  const obs = new MutationObserver(muts => {
    const vazia = !fila.length;
    muts.forEach(m => m.addedNodes.forEach(n => { if (n.nodeType === 1) fila.push(n); }));
    if (vazia && fila.length) requestAnimationFrame(() => { const f = fila; fila = []; f.forEach(marcar); });
  });
  function iniciar() { marcar(document.body); obs.observe(document.body, { childList: true, subtree: true }); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar); else iniciar();
})();
;/* ── js/botoes-vivos.js ── */
/* ══════════════════════════════════════════════════════════════
   v272 — Botões vivos (só na Backup por enquanto)
   Microinterações do vídeo de referência "UI Moments", escolhidas só onde
   ajudam a ler a ação e no tom executivo do SIR: curtas, monocromáticas
   (usam a cor do próprio botão) e só no ícone — o botão não muda de lugar.
     Atualizar   → a nuvem gira uma volta            (Refresh)
     Notificações→ o sino balança                     (Notify)
     Tema        → sol/lua gira e troca               (Dark Mode)
     Menu        → as três linhas se recolhem         (Menu)
     Fixar       → o alfinete desce e crava           (Pin)
     Lixeira     → a tampa sacode                     (Delete)
     Baixar/CSV  → a seta desce                       (Download)
     Enviar/Upload → a seta sobe                      (Send)
     Configurar  → a engrenagem gira 1/3              (Settings)
     Copiar / Aplicar / Salvar → um ✓ desenha no botão (Copy / Submit)
     Setas ‹ ›   → empurrão curto na direção          (Stepper)
   Tudo por Web Animations (só transform/opacity). "Reduzir movimento": nada se mexe.
   ══════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (typeof SIR_IS_BACKUP === 'undefined' || !SIR_IS_BACKUP) return;   /* v272: por enquanto só na BACKUP */
  const rm = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  const EASE = 'cubic-bezier(.2,.8,.2,1)', MOLA = 'cubic-bezier(.34,1.56,.64,1)';

  /* ícone (lucide) → quadros da animação */
  const ICONES = [
    { m: /cloud-sync|refresh|rotate-cw|repeat/, q: [{ transform: 'rotate(0)' }, { transform: 'rotate(360deg)' }], o: { duration: 650, easing: EASE } },
    { m: /bell/, q: [0, 14, -12, 8, -5, 2, 0].map(g => ({ transform: `rotate(${g}deg)` })), o: { duration: 620, easing: 'ease-out' }, origem: '50% 8%' },
    { m: /sun-moon|sun|moon/, q: [{ transform: 'rotate(0) scale(1)' }, { transform: 'rotate(-90deg) scale(.6)', opacity: .4 }, { transform: 'rotate(-180deg) scale(1)', opacity: 1 }], o: { duration: 520, easing: EASE } },
    { m: /^menu$|lucide-menu\b/, q: [{ transform: 'scaleX(1)' }, { transform: 'scaleX(.55)' }, { transform: 'scaleX(1)' }], o: { duration: 380, easing: MOLA } },
    { m: /pin/, q: [{ transform: 'translateY(0) rotate(0)' }, { transform: 'translateY(-5px) rotate(-18deg)' }, { transform: 'translateY(1px) rotate(0)' }, { transform: 'translateY(0)' }], o: { duration: 460, easing: EASE } },
    { m: /trash/, q: [0, -12, 9, -5, 0].map(g => ({ transform: `rotate(${g}deg)` })), o: { duration: 420, easing: 'ease-out' }, origem: '50% 100%' },
    { m: /download/, q: [{ transform: 'translateY(0)' }, { transform: 'translateY(4px)' }, { transform: 'translateY(-1px)' }, { transform: 'translateY(0)' }], o: { duration: 420, easing: EASE } },
    { m: /upload|send/, q: [{ transform: 'translate(0,0)' }, { transform: 'translate(2px,-4px)', opacity: .5 }, { transform: 'translate(0,0)', opacity: 1 }], o: { duration: 420, easing: EASE } },
    { m: /settings|cog/, q: [{ transform: 'rotate(0)' }, { transform: 'rotate(120deg)' }], o: { duration: 520, easing: MOLA } },
    { m: /chevron/, q: null }   /* setas de abrir/fechar já têm a própria rotação */
  ];
  const nomeIcone = svg => (svg.getAttribute('class') || '').replace(/\blucide\b/g, '').replace(/lucide-/g, '').trim();

  function animarIcone(btn) {
    const svg = btn.querySelector('svg');
    if (!svg || !svg.animate) return false;
    const nome = nomeIcone(svg);
    const r = ICONES.find(x => x.m.test(nome));
    if (!r || !r.q) return false;
    svg.style.transformOrigin = r.origem || '50% 50%';
    svg.style.transformBox = 'fill-box';
    svg.animate(r.q, r.o);
    return true;
  }

  /* ✓ desenhado por cima do botão (Copiar, Aplicar, Salvar…) */
  function check(btn) {
    if (btn.querySelector(':scope > .bv-check')) return;
    const c = document.createElement('span');
    c.className = 'bv-check'; c.setAttribute('aria-hidden', 'true');
    c.innerHTML = '<svg viewBox="0 0 24 24" width="14" height="14"><path d="M5 12.5l4.2 4.2L19 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    if (getComputedStyle(btn).position === 'static') btn.classList.add('bv-rel');
    btn.appendChild(c);
    setTimeout(() => { c.remove(); btn.classList.remove('bv-rel'); }, 1100);
  }

  const TXT_OK = /^(copiar|copiar todos|copiar selecionados|copiar escala|copiar com texto|copiar designa|aplicar|salvar|aplicar ao torpedo)/i;
  const COPIA = '.copy-btn, .btn-copy-all, .btn-torpedo-copy, .btn-scripts-save, .btn-historico-save, .btn-save-settings, .btn-pers-save, .btn-sla-apply, .esc-btn-wpp, [data-esc="copiar-dia"]';

  function stepper(btn) {
    const dir = /prox|›|next|direita/i.test((btn.dataset.esc || '') + btn.textContent + (btn.getAttribute('aria-label') || '')) ? 1 : -1;
    btn.animate([{ transform: 'translateX(0)' }, { transform: `translateX(${dir * 3}px)` }, { transform: 'translateX(0)' }], { duration: 260, easing: EASE });
  }

  document.addEventListener('click', e => {
    if (rm.matches) return;
    const btn = e.target.closest && e.target.closest('button, [role="button"]');
    if (!btn || btn.disabled || btn.closest('#sir-load, .sir-odo')) return;
    try {
      if (btn.matches('.esc-seta, .nf-rail-btn, .timer-adj')) { stepper(btn); return; }
      const ehOk = btn.matches(COPIA) || TXT_OK.test((btn.textContent || '').trim());
      animarIcone(btn);
      if (ehOk) check(btn);
    } catch (err) { window._sirIgnora?.(err, 'botoes-vivos'); }
  }, { capture: true, passive: true });

  document.documentElement.classList.add('sir-bv');
})();
;/* ── js/ibge.js ── */
/* v174 — Municípios oficiais do IBGE (RJ e ES) — API de Localidades, sem chave.
   Guardado no aparelho por 180 dias; sem internet usa o último cache (ou nada).
   Uso: SirIbge.codigo('Niterói', 'RJ') → { id: 3303302, nome: 'NITERÓI' } */
const SirIbge = (function () {
  const KEY = 'sir_ibge_mun_v1', TTL = 180 * 86400000;
  const UFS = { RJ: 33, ES: 32 };
  const URL = uf => `https://servicodados.ibge.gov.br/api/v1/localidades/estados/${uf}/municipios?orderBy=nome`;
  const norm = s => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase().replace(/\s+/g, ' ').trim();

  function _ler() { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { return {}; } }
  function _gravar(v) { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) { window._sirIgnora?.(e, 'ibge:11'); } }

  /* Lista de municípios da UF (RJ/ES). Busca na rede só se o cache venceu. */
  async function carregar(sigla) {
    const uf = String(sigla || '').toUpperCase(), cod = UFS[uf];
    if (!cod) return [];
    const cache = _ler(), item = cache[uf];
    if (item && Date.now() - item.at < TTL) return item.mun;
    try {
      const r = await fetch(URL(cod), { cache: 'no-store' });
      if (!r.ok) throw new Error('ibge ' + r.status);
      const j = await r.json();
      const mun = (Array.isArray(j) ? j : [])
        .filter(m => m && Number.isInteger(m.id) && typeof m.nome === 'string')
        .map(m => ({ id: m.id, nome: norm(m.nome) }));
      if (!mun.length) throw new Error('vazio');
      const novo = _ler(); novo[uf] = { at: Date.now(), mun }; _gravar(novo);
      return mun;
    } catch (e) {
      return item ? item.mun : [];   /* sem internet: usa o último cache, se existir */
    }
  }

  /* Acha o município pelo nome (sem acento, sem caixa) dentro da UF; devolve { id, nome } ou null */
  function codigo(nome, sigla) {
    const uf = String(sigla || '').toUpperCase(), n = norm(nome);
    const lista = (_ler()[uf] || {}).mun || [];
    return lista.find(m => m.nome === n) || null;
  }

  /* Sugestões para um texto digitado pela pessoa (começa com / contém) */
  function sugerir(texto, sigla, max = 8) {
    const t = norm(texto);
    if (t.length < 2) return [];
    const lista = (_ler()[String(sigla || '').toUpperCase()] || {}).mun || [];
    const ini = lista.filter(m => m.nome.startsWith(t)), meio = lista.filter(m => !m.nome.startsWith(t) && m.nome.includes(t));
    return [...ini, ...meio].slice(0, max);
  }

  /* Carrega RJ e ES quando o aparelho está ocioso e com internet (não atrasa o painel) */
  function aquecer() {
    if (!navigator.onLine) return;
    const go = () => { carregar('RJ'); carregar('ES'); };
    if ('requestIdleCallback' in window) requestIdleCallback(go, { timeout: 8000 }); else setTimeout(go, 4000);
  }

  return { carregar, codigo, sugerir, normaliza: norm, aquecer };
})();
if (typeof window !== 'undefined') { window.SirIbge = SirIbge; SirIbge.aquecer(); }
if (typeof module !== 'undefined') module.exports = SirIbge;
;/* ── js/app.js ── */
/* Initialization — all other modules are loaded as globals via <script> tags */

/* Register Service Worker (only works on http/https, silently ignored on file://) */
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  const _hadSW = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' })
    .then(reg => reg.update())
    .catch(e => console.warn('SW:', e));
  /* v101: sem recarregar sozinho. Antes, quando um service worker assumia a página
     (versão nova, ou a backup tomando o lugar do da principal, que cobre /backup/ também),
     a página era recarregada logo depois de abrir. Os arquivos do app já vêm da rede
     primeiro (sw.js), então a página aberta já está na versão nova: só avisa. */
  /* v179: com os arquivos vindo do cache (v177), a página aberta pode estar na versão anterior.
     Quando a versão nova assume: recarrega já se ninguém estiver digitando nem com janela aberta;
     senão, recarrega na próxima vez que a aba voltar a ficar visível. */
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!_hadSW || window.__sirSwAviso) return;
    window.__sirSwAviso = true;
    const ocupado = () => !!document.querySelector('.modal-overlay.active') ||
      ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement && document.activeElement.tagName) ||
      (document.activeElement && document.activeElement.isContentEditable);
    if (!ocupado()) { location.reload(); return; }
    if (typeof showActionToast === 'function') showActionToast('Versão nova do SIR disponível — atualiza ao voltar para esta aba', 'success');
    document.addEventListener('visibilitychange', () => { if (!document.hidden) location.reload(); }, { once: true });
  });

  /* v181: painel aberto o dia todo também se atualiza. A cada 5 min (aba visível) confere
     data/versao.json; se a versão publicada for outra, pede ao service worker para se atualizar
     e recarrega quando ninguém estiver digitando nem com janela aberta. */
  const _sirOcupado = () => !!document.querySelector('.modal-overlay.active') ||
    ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement && document.activeElement.tagName) ||
    (document.activeElement && document.activeElement.isContentEditable);
  let _sirVerPend = false;
  async function _sirConferirVersao() {
    if (document.hidden || typeof SIR_APP_VERSION !== 'string') return;
    try {
      const r = await fetch('data/versao.json?_=' + Date.now(), { cache: 'no-store' });
      if (!r.ok) return;
      const v = (await r.json()).v;
      if (!v || v === SIR_APP_VERSION) return;
      if (!_sirVerPend) {
        _sirVerPend = true;
        try { const reg = await navigator.serviceWorker.getRegistration(); if (reg) await reg.update(); } catch (e) { window._sirIgnora?.(e, 'app:versao'); }
      }
      if (!_sirOcupado()) location.reload();
    } catch (e) { window._sirIgnora?.(e, 'app:versao'); }
  }
  setInterval(_sirConferirVersao, 5 * 60000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) setTimeout(_sirConferirVersao, 1500); });
}

function applySettings() {
  /* v249: redesenha na hora com os dados já recebidos (sem esperar a rede) */
  saveSettings(() => { resetForReload(); if (!reprocessarLocal(getUserSavedAreas())) loadAll(getUserSavedAreas()); });
}

/* Keyboard shortcuts */
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    closeModal(); closeSettings(); closeScripts(); closeTorpedos();
    closeMascaras(); closeHistorico();
    closeBackupModal(); closeSiglas(); closePersonalizacao();
    if (typeof closeQualidade === 'function') closeQualidade();
  }
});

document.addEventListener('DOMContentLoaded', () => {
  /* Script/historico keyboard shortcuts */
  const nomeInput  = document.getElementById('scripts-nome');
  const textoInput = document.getElementById('scripts-texto');
  if (nomeInput)  nomeInput.addEventListener('keydown',  e => { if (e.key === 'Enter') { e.preventDefault(); textoInput?.focus(); } });
  if (textoInput) textoInput.addEventListener('keydown', e => { if (e.key === 'Enter' && e.shiftKey) { e.preventDefault(); saveScript(); } });

  const histDesig = document.getElementById('hist-designacao');
  const histObs   = document.getElementById('hist-observacao');
  const histTexto = document.getElementById('hist-texto');
  if (histDesig) histDesig.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); histObs?.focus(); } });
  if (histObs)   histObs.addEventListener('keydown',   e => { if (e.key === 'Enter') { e.preventDefault(); histTexto?.focus(); } });
  if (histTexto) histTexto.addEventListener('keydown', e => { if (e.key === 'Enter' && e.shiftKey) { e.preventDefault(); salvarHistorico(); } });

  const mCustom = document.getElementById('m_customText');
  const mNewVar = document.getElementById('m_newVariation');
  if (mCustom) mCustom.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); copiarMascaraCustom(); } });
  if (mNewVar) mNewVar.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); adicionarMascaraVariacao(); } });

  document.addEventListener('keydown', e => {
    if (e.key !== 'Enter' || !e.target.hasAttribute('contenteditable')) return;
    if (!document.getElementById('torpedo-notepad')?.contains(e.target)) return;
    e.preventDefault();
    const campos = Array.from(document.querySelectorAll('#torpedo-notepad [contenteditable="true"]'));
    const idx = campos.indexOf(e.target);
    if (idx > -1 && idx < campos.length - 1) campos[idx + 1].focus();
    else e.target.blur();
  });

  /* PWA shortcut: ?refresh=1 forces immediate refresh */
  if (new URLSearchParams(location.search).get('refresh') === '1') {
    history.replaceState(null, '', location.pathname);
    setTimeout(() => loadNow(getUserSavedAreas()), 1200);
  }

  /* Boot sequence */
  carregarCacheTorpedo();
  iniciarTimerTorpedo();
  initTheme();
  initPreferences();
  renderToolbarButtons();
  cleanupStorage();
  loadTicketStates();
  initTimerDrag();

  /* Dispara carga principal imediatamente (antes da hidratação de ícones SVG) para pintar snapshot/dados sem atraso */
  loadAll(getUserSavedAreas());

  if (typeof lucide !== 'undefined') {
    const _runIcons = () => {
      try {
        const vis = document.querySelectorAll('header [data-lucide], .page-footer [data-lucide], .app-menu-btn [data-lucide]');
        if (vis.length) lucide.createIcons({ nodes: Array.from(vis) });
        const rest = () => {
          try {
            const rem = document.querySelectorAll('[data-lucide]');
            if (rem.length) lucide.createIcons({ nodes: Array.from(rem) });
          } catch (e) { window._sirIgnora?.(e, 'app:lucide-idle'); }
        };
        if (typeof requestIdleCallback === 'function') requestIdleCallback(rest, { timeout: 1200 });
        else setTimeout(rest, 500);
      } catch (e) { window._sirIgnora?.(e, 'app:lucide'); }
    };
    if (typeof requestAnimationFrame === 'function') requestAnimationFrame(_runIcons);
    else _runIcons();
  }

  /* Inicializa sistema de módulos fixados (wraps de open/close + estado dos botões) */
  if (typeof initPinnedSystem === 'function') initPinnedSystem();

  setTimeout(dismissToast, 5000);

  Promise.resolve().then(() => initHistorico()).catch(e => console.warn('histórico indisponível', e)).finally(() => {
    try { if (typeof restorePinnedModules === 'function') restorePinnedModules(); } catch (e) { console.warn(e); }
  });
});
;/* ── js/liquid-glass.js ── */
/* ══════════════════════════════════════════════════════════════
   v263–v265 — Menu de vidro + entrada em foco (versão BACKUP)
   Liga SÓ na versão BACKUP (SIR_IS_BACKUP).
   • Natal, Escuro, Claro suave e Virada: efeito da v263 (pílula com bordas
     easeOutCubic 300/70+480 ms; painel entra em foco em 550 ms).
   • Tema "Claro Telecom" (4º tema, css/claro.css): o que vem abaixo.
   • Uma única pílula de vidro atrás do item ativo do menu, que DESLIZA com
     física de mola (stiffness 420, damping 34); a borda de trás sai 70 ms
     depois, então a gota estica e se recolhe. Cliques rápidos continuam da
     posição e velocidade atuais (sem salto, sem pílula duplicada).
   • Troca de tela/janela: o painel novo entra com fade + sobe 14px + blur 8px
     → nítido em ~350 ms; o antigo sai com fade rápido (120 ms). Cards em
     cascata, 60 ms um após o outro.
   • Telas largas (≥ 1280px): o menu fica fixo à esquerda; no celular continua gaveta.
   • prefers-reduced-motion: sem mola, sem blur e sem subida (troca imediata / fade curto).
   Não muda rotas, nomes, ordem nem a função de nenhum botão.
   ══════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (typeof SIR_IS_BACKUP === 'undefined' || !SIR_IS_BACKUP) return;
  document.documentElement.classList.add('sir-lg');

  /* v264: a pílula desliza com física de mola (stiffness 420, damping 34, massa 1).
     A borda da frente parte na hora; a de trás só troca de alvo 70 ms depois,
     então a gota estica um pouco e se recolhe ao assentar. */
  const K = 420, C = 34, ATRASO_TRAS = 70;
  const KEY = 'sir-lg-ativo';
  const SEL = '#header-action-btns .tool-group-btn, .btn-offline-feed, .menu-layout-opt';
  const rm = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  const ease = t => 1 - Math.pow(1 - t, 3);                     /* easeOutCubic (pílula horizontal) */
  const clamp = t => t < 0 ? 0 : t > 1 ? 1 : t;
  const lerp = (a, b, p) => a + (b - a) * p;
  const DUR = 550, LEAD = 300, TRAIL_D = 70, TRAIL = 480;
  /* v265: o visual novo (mola, transição curta, menu fixo) vale só no tema "Claro Telecom";
     os outros temas seguem o efeito da v263 (bordas easeOutCubic, foco em 550 ms) */
  const ehClaro = () => document.documentElement.getAttribute('data-skin') === 'claro';

  let body = null, pill = null, rimT = null, rimB = null;
  let cur = null;          /* {top, bot, left, w} posição atual da pílula */
  let mola = null;         /* {top,bot,left,w: {x,v,alvo}} */
  let raf = 0, animando = false;

  const lerKey = () => { try { return localStorage.getItem(KEY) || ''; } catch (e) { return ''; } };
  const gravarKey = k => { try { localStorage.setItem(KEY, k); } catch (e) { /* sem armazenamento */ } };
  const chave = el => el.id || (el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 48);

  function itens() {
    if (!body) return [];
    return Array.from(body.querySelectorAll(SEL)).filter(el =>
      !el.hasAttribute('data-menu-keep-open') &&
      !el.classList.contains('menu-gestao-toggle') && !el.classList.contains('menu-avancado-toggle') &&
      el.getClientRects().length);
  }
  function ativo() {
    const k = lerKey();
    return k ? itens().find(el => chave(el) === k) || null : null;
  }
  function medir(el) {
    const b = body.getBoundingClientRect(), r = el.getBoundingClientRect();
    const top = r.top - b.top + body.scrollTop;
    return { top, bot: top + r.height, left: r.left - b.left, w: r.width };
  }

  function garantirPilula() {
    if (pill && pill.parentNode === body) return;
    pill = document.createElement('div');
    pill.className = 'lg-pill'; pill.setAttribute('aria-hidden', 'true');
    rimT = document.createElement('i'); rimT.className = 'lg-rim t';
    rimB = document.createElement('i'); rimB.className = 'lg-rim b';
    pill.append(rimT, rimB);
    body.insertBefore(pill, body.firstChild);
  }

  /* cintura levemente estreitada durante o esticamento */
  function cintura(w, h, p) {
    const r = Math.min(12, h / 2), m = h / 2;
    return `path('M${r},0 H${w - r} Q${w},0 ${w},${r} Q${w - 2 * p},${m} ${w},${h - r} Q${w},${h} ${w - r},${h} H${r} Q0,${h} 0,${h - r} Q${2 * p},${m} 0,${r} Q0,0 ${r},0 Z')`;
  }

  function cobertura(lista, top, bot) {
    for (const it of lista) {
      const ih = it.r.bot - it.r.top || 1;
      const c = Math.max(0, Math.min(bot, it.r.bot) - Math.max(top, it.r.top)) / ih;
      it.el.style.setProperty('--lg-cov', c > 0.995 ? '1' : c.toFixed(3));
    }
  }

  function aplicar(p, estica, desce) {
    cur = p;
    const h = Math.max(1, p.bot - p.top);
    pill.style.top = p.top + 'px'; pill.style.height = h + 'px';
    pill.style.left = p.left + 'px'; pill.style.width = Math.max(1, p.w) + 'px';
    const pinch = Math.min(1, estica) * 6;
    pill.style.clipPath = pinch > 0.25 ? cintura(p.w, h, pinch) : '';
    const lider = desce ? rimB : rimT, outro = desce ? rimT : rimB;
    lider.style.opacity = estica > 0.01 ? Math.min(1, 0.35 + estica * 2.4).toFixed(2) : '0';
    lider.style.height = (1 + Math.min(1, estica) * 3).toFixed(2) + 'px';
    outro.style.opacity = '0'; outro.style.height = '1px';
  }

  /* posiciona sem animar (abrir menu, redimensionar, recolher/expandir) */
  function posicionar() {
    if (!body || animando) return;
    garantirPilula();
    const el = ativo();
    const lista = itens();
    lista.forEach(x => x.classList.toggle('lg-ativo', x === el));
    if (!el) { pill.classList.remove('on'); cur = null; mola = null; lista.forEach(x => x.style.setProperty('--lg-cov', '0')); return; }
    const r = medir(el);
    aplicar(r, 0, true); mola = null;
    pill.classList.add('on');
    cobertura(lista.map(x => ({ el: x, r: medir(x) })), r.top, r.bot);
    posicionarSeg();
  }

  function irPara(el) {
    garantirPilula();
    const lista = itens();
    const alvo = medir(el);
    gravarKey(chave(el));
    lista.forEach(x => x.classList.toggle('lg-ativo', x === el));
    const comR = lista.map(x => ({ el: x, r: medir(x) }));
    cancelAnimationFrame(raf);
    if (!cur || rm.matches || !pill.classList.contains('on')) {
      animando = false; mola = null; aplicar(alvo, 0, true); pill.classList.add('on');
      cobertura(comR, alvo.top, alvo.bot); return;
    }
    if (!ehClaro()) {                               /* v263: borda da frente 300 ms, a de trás 70 + 480 ms */
      mola = null;
      const de = { ...cur };
      const desce = (alvo.top + alvo.bot) >= (de.top + de.bot);
      const t0 = performance.now();
      animando = true;
      const passo = now => {
        const e = now - t0;
        const pL = ease(clamp(e / LEAD)), pT = ease(clamp((e - TRAIL_D) / TRAIL));
        const p = desce
          ? { bot: lerp(de.bot, alvo.bot, pL), top: lerp(de.top, alvo.top, pT) }
          : { top: lerp(de.top, alvo.top, pL), bot: lerp(de.bot, alvo.bot, pT) };
        p.left = lerp(de.left, alvo.left, pL); p.w = lerp(de.w, alvo.w, pL);
        aplicar(p, Math.abs(pL - pT), desce);
        cobertura(comR, p.top, p.bot);
        if (e < DUR) raf = requestAnimationFrame(passo);
        else { animando = false; aplicar(alvo, 0, desce); cobertura(comR, alvo.top, alvo.bot); }
      };
      raf = requestAnimationFrame(passo);
      return;
    }
    /* continua da posição e da velocidade atuais (cliques rápidos não saltam) */
    if (!mola) mola = { top: { x: cur.top, v: 0 }, bot: { x: cur.bot, v: 0 }, left: { x: cur.left, v: 0 }, w: { x: cur.w, v: 0 } };
    const desce = (alvo.top + alvo.bot) >= (mola.top.x + mola.bot.x);
    const frente = desce ? mola.bot : mola.top, tras = desce ? mola.top : mola.bot;
    frente.alvo = desce ? alvo.bot : alvo.top;
    mola.left.alvo = alvo.left; mola.w.alvo = alvo.w;
    if (tras.alvo === undefined) tras.alvo = tras.x;
    const alvoTras = desce ? alvo.top : alvo.bot;
    const hAlvo = alvo.bot - alvo.top;
    const t0 = performance.now();
    let tAnt = t0;
    animando = true;
    const passo = now => {
      if (now - t0 >= ATRASO_TRAS) tras.alvo = alvoTras;
      let dt = Math.min(0.064, (now - tAnt) / 1000); tAnt = now;
      while (dt > 0) {                     /* sub-passos de até 4 ms: estável em qualquer taxa de quadros */
        const h = Math.min(dt, 0.004); dt -= h;
        for (const e of [mola.top, mola.bot, mola.left, mola.w]) {
          const a = -K * (e.x - e.alvo) - C * e.v;
          e.v += a * h; e.x += e.v * h;
        }
      }
      if (mola.bot.x < mola.top.x + 4) mola.bot.x = mola.top.x + 4;
      const p = { top: mola.top.x, bot: mola.bot.x, left: mola.left.x, w: mola.w.x };
      const estica = Math.abs((p.bot - p.top) - hAlvo) / Math.max(1, hAlvo);
      aplicar(p, estica, desce);
      cobertura(comR, p.top, p.bot);
      const parado = [mola.top, mola.bot, mola.left, mola.w].every(e => Math.abs(e.x - e.alvo) < 0.3 && Math.abs(e.v) < 4);
      if (!parado || now - t0 < ATRASO_TRAS + 20) raf = requestAnimationFrame(passo);
      else { animando = false; mola = null; aplicar(alvo, 0, desce); cobertura(comR, alvo.top, alvo.bot); }
    };
    raf = requestAnimationFrame(passo);
  }

  /* ── Pílula horizontal (Layout: Painel / Grafana) ── */
  let segAnt = null, segRaf = 0;
  function posicionarSeg(animar) {
    const seg = document.querySelector('#app-menu .menu-layout-seg');
    if (!seg) return;
    const on = seg.querySelector('.menu-layout-seg-opt.on');
    let hp = seg.querySelector(':scope > .lg-pill.h');
    if (!on) { hp?.remove(); return; }
    if (!hp) {
      hp = document.createElement('div'); hp.className = 'lg-pill h'; hp.setAttribute('aria-hidden', 'true');
      seg.insertBefore(hp, seg.firstChild);
    }
    const s = seg.getBoundingClientRect(), r = on.getBoundingClientRect();
    const alvo = { a: r.left - s.left, b: r.right - s.left, top: r.top - s.top, h: r.height };
    const pint = p => {
      hp.style.left = p.a + 'px'; hp.style.width = Math.max(1, p.b - p.a) + 'px';
      hp.style.top = alvo.top + 'px'; hp.style.height = alvo.h + 'px';
    };
    cancelAnimationFrame(segRaf);
    if (!animar || !segAnt || rm.matches) { pint(alvo); segAnt = alvo; return; }
    const de = segAnt, dir = alvo.a >= de.a, t0 = performance.now();
    const passo = now => {
      const e = now - t0, pL = ease(clamp(e / LEAD)), pT = ease(clamp((e - TRAIL_D) / TRAIL));
      const p = dir ? { b: lerp(de.b, alvo.b, pL), a: lerp(de.a, alvo.a, pT) }
                    : { a: lerp(de.a, alvo.a, pL), b: lerp(de.b, alvo.b, pT) };
      pint(p); segAnt = p;
      if (e < DUR) segRaf = requestAnimationFrame(passo); else { pint(alvo); segAnt = alvo; }
    };
    segRaf = requestAnimationFrame(passo);
  }

  /* ── Entrada em foco (v264): fade + sobe 14px + blur 8px → nítido, ~350 ms ── */
  const QUADROS = [
    { opacity: 0, transform: 'translateY(14px)', filter: 'blur(8px)' },
    { opacity: 1, transform: 'translateY(0)', filter: 'blur(0px)' }
  ];
  const EASE_IN = 'cubic-bezier(.22,1,.36,1)';
  const QUADROS_263 = [
    { opacity: 0.35, filter: 'blur(16px) saturate(0.8)' },
    { opacity: 1, filter: 'blur(0px) saturate(1)' }
  ];
  function foco(el, atraso, semBlur) {
    if (!el || !el.animate || !el.getClientRects().length) return;
    if (rm.matches) { el.animate([{ opacity: 0.6 }, { opacity: 1 }], { duration: 140, easing: 'ease-out' }); return; }
    if (!ehClaro()) {                               /* v263: opacity .35 + blur 16px → nítido em 550 ms */
      el.animate(QUADROS_263, { duration: DUR, delay: atraso || 0, easing: 'cubic-bezier(.215,.61,.355,1)', fill: 'backwards' });
      return;
    }
    const q = semBlur ? QUADROS.map(f => ({ opacity: f.opacity, transform: f.transform })) : QUADROS;
    el.animate(q, { duration: 350, delay: atraso || 0, easing: EASE_IN, fill: 'backwards' });
  }
  /* cards em cascata, 60 ms um após o outro (só os que estão na tela) */
  const UNIDADES = '.nf-hero-grid, #nf-hero-kpis .v2-kpi, .nf-ticker, .v2-kpis:not(#nf-hero-kpis > .v2-kpis) > .v2-kpi, .v2-region-head, .v2-tile, .mapa-calor, .inbox-section, .v2-chart, .v2-timeline';
  function focoPainel() {
    const shell = document.querySelector('.page-shell');
    if (!shell) return;
    if (!ehClaro()) {                               /* v263: topo 0, KPIs 60, conteúdo 120, resto 180 ms */
      const atrasos = [0, 60, 120, 180];
      foco(document.querySelector('header'), 0);
      let j = 0;
      for (const c of shell.children) { if (c.getClientRects().length) foco(c, atrasos[Math.min(j++, 3)]); }
      return;
    }
    const altura = window.innerHeight || 900;
    let i = 0;
    for (const el of shell.querySelectorAll(UNIDADES)) {
      if (!el.getClientRects().length) continue;
      const r = el.getBoundingClientRect();
      if (r.bottom < 0 || r.top > altura) continue;
      foco(el, Math.min(i * 60, 720), i > 14);   /* blur só nos primeiros: mais leve */
      i++;
    }
    if (!i) foco(shell, 0);
  }
  function sairRapido(fn) {
    const shell = document.querySelector('.page-shell');
    if (!shell || rm.matches || !shell.animate || !ehClaro()) { fn(); return; }
    const a = shell.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 120, easing: 'ease-in', fill: 'forwards' });
    let feito = false;
    const rodar = () => { if (feito) return; feito = true; try { fn(); } finally { a.cancel(); } };
    a.onfinish = rodar;
    setTimeout(rodar, 160);   /* aba em segundo plano: a troca acontece mesmo assim */
  }

  /* ── Menu fixo à esquerda em telas largas ── */
  const mqDock = window.matchMedia ? matchMedia('(min-width: 1280px)') : null;
  function aplicarDock() {
    const menu = document.getElementById('app-menu');
    if (!menu || !mqDock) return;
    const dock = mqDock.matches && ehClaro();
    document.documentElement.classList.toggle('sir-dock', dock);
    if (dock) {
      document.body.classList.remove('app-menu-open');
      menu.removeAttribute('inert'); menu.setAttribute('aria-hidden', 'false');
    } else if (!document.body.classList.contains('app-menu-open')) {
      menu.setAttribute('inert', ''); menu.setAttribute('aria-hidden', 'true');
    }
  }

  function iniciar() {
    body = document.querySelector('#app-menu .app-menu-body');
    const menu = document.getElementById('app-menu');
    if (!body || !menu) return;
    garantirPilula();

    /* clique num item: a pílula vai até ele (fase de captura: não interfere na ação do botão) */
    let ultimoClique = 0;
    body.addEventListener('click', e => {
      const el = e.target.closest(SEL);
      if (!el || !body.contains(el) || !itens().includes(el)) return;
      ultimoClique = performance.now();
      irPara(el);
    }, true);

    /* o menu espera a gota assentar um pouco antes de fechar (só após clicar num item) */
    if (typeof window.closeAppMenu === 'function') {
      const fecharOrig = window.closeAppMenu;
      let tFechar = 0;
      window.closeAppMenu = function () {
        clearTimeout(tFechar);
        if (!rm.matches && performance.now() - ultimoClique < 60) {
          tFechar = setTimeout(() => fecharOrig.apply(this, arguments), 320);
          return;
        }
        return fecharOrig.apply(this, arguments);
      };
    }

    /* abrir a gaveta / mudar conteúdo / redimensionar → recalcula sem animar */
    let agendado = 0;
    const agendar = () => { cancelAnimationFrame(agendado); agendado = requestAnimationFrame(() => posicionar()); };
    new MutationObserver(ms => {
      if (ms.some(m => m.target !== pill && !(pill && pill.contains(m.target)))) agendar();
    }).observe(body, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden', 'class'] });
    new MutationObserver(agendar).observe(document.body, { attributes: true, attributeFilter: ['class'] });
    if ('ResizeObserver' in window) new ResizeObserver(agendar).observe(body);
    window.addEventListener('resize', agendar, { passive: true });
    posicionar();

    /* Layout / escopo: o painel antigo some rápido e o novo entra em foco */
    ['setLayout', 'setV2Scope'].forEach(nome => {
      const orig = window[nome];
      if (typeof orig !== 'function') return;
      window[nome] = function () {
        const self = this, args = arguments;
        sairRapido(() => {
          orig.apply(self, args);
          requestAnimationFrame(() => { focoPainel(); if (nome === 'setLayout') posicionarSeg(true); });
        });
      };
    });

    /* primeira chegada dos dados: os cards entram em cascata (as atualizações seguintes não animam) */
    if (typeof window.onDataReady === 'function') {
      const origDados = window.onDataReady;
      let primeira = true;
      window.onDataReady = function () {
        const r = origDados.apply(this, arguments);
        if (primeira) { primeira = false; if (ehClaro()) requestAnimationFrame(focoPainel); }
        return r;
      };
    }

    /* menu fixo em telas largas */
    if (mqDock) {
      aplicarDock();
      (mqDock.addEventListener ? mqDock.addEventListener('change', () => { aplicarDock(); agendar(); }) : mqDock.addListener(aplicarDock));
    }

    /* Janelas (modais) também entram em foco */
    new MutationObserver(ms => {
      for (const m of ms) {
        const t = m.target;
        if (!t.classList || !t.classList.contains('modal-overlay') || !t.classList.contains('active')) continue;
        if ((m.oldValue || '').split(/\s+/).includes('active')) continue;
        foco(t.querySelector('.modal-content') || t.firstElementChild, 0);
      }
    }).observe(document.body, { attributes: true, attributeFilter: ['class'], attributeOldValue: true, subtree: true });

    /* abertura inicial: no tema Claro os cards entram quando os dados chegam; nos outros, como na v263 */
    if (ehClaro()) foco(document.querySelector('header'), 0); else focoPainel();
    /* trocou de tema: menu fixo/gaveta e pílula se ajustam sem animar */
    new MutationObserver(() => { aplicarDock(); agendar(); })
      .observe(document.documentElement, { attributes: true, attributeFilter: ['data-skin'] });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar);
  else iniciar();
})();
;/* ── js/micro.js ── */
/* ══════════════════════════════════════════════════════════════
   v266 — Microinterações (só na versão BACKUP; seguem as cores de cada tema)
   Escolhidas do vídeo de referência, só onde cabem no SIR e sem exagero:
   • Aba deslizante: o destaque das abas (RAL/REC/Qualidade, Cards/Lista,
     Painel/Grafana…) desliza de uma aba para a outra, com a borda da frente
     puxando e a de trás alcançando (mesma "gota" do menu).
   • Busca que nasce da lupa: a janela de busca cresce a partir do botão.
   • Botão ímã: "Ver RAL" e a lupa seguem levemente o mouse (até 3px).
   • Interruptor elástico: a bolinha do "Letreiro" estica ao apertar.
   • Favorito "líquido": a estrela enche com um pulo curto ao favoritar.
   Não muda a função de nenhum botão. Com prefers-reduced-motion, nada se mexe.
   ══════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (typeof SIR_IS_BACKUP === 'undefined' || !SIR_IS_BACKUP) return;
  const rm = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  const ease = t => 1 - Math.pow(1 - t, 3);
  const clamp = t => t < 0 ? 0 : t > 1 ? 1 : t;
  const lerp = (a, b, p) => a + (b - a) * p;

  /* ── 1. Abas deslizantes ── */
  const SEGS = '.v2-seg, .inbox-view-seg';
  const memo = new Map();          /* chave do grupo → { a, b } última posição do destaque */
  const anim = new WeakMap();      /* indicador → id do rAF */
  const chaveSeg = seg => (seg.getAttribute('aria-label') || '') + '|' + seg.className.replace(/\blg-seg\b/g, '').trim();

  function estiloDoAtivo(on) {
    on.classList.add('lg-probe');           /* sem o "apagar" do CSS, para ler o visual do tema */
    const cs = getComputedStyle(on);
    const est = {
      bg: cs.backgroundColor, img: cs.backgroundImage, sh: cs.boxShadow, r: cs.borderRadius,
      bw: parseFloat(cs.borderBottomWidth) || 0, bc: cs.borderBottomColor
    };
    on.classList.remove('lg-probe');
    const semFundo = (est.img === 'none') && /rgba\(0, 0, 0, 0\)|transparent/.test(est.bg);
    est.linha = semFundo && est.bw >= 2;
    return est;
  }

  function atualizaSeg(seg) {
    const on = seg.querySelector(':scope > button.on');
    let ind = seg.querySelector(':scope > .lg-seg-ind');
    if (!on || !on.getClientRects().length) { if (ind) ind.style.opacity = '0'; return; }
    const est = estiloDoAtivo(on);
    const semNada = !est.linha && est.img === 'none' && /rgba\(0, 0, 0, 0\)|transparent/.test(est.bg) && est.sh === 'none';
    if (semNada) { seg.classList.remove('lg-seg'); ind?.remove(); return; }
    seg.classList.add('lg-seg');
    if (!ind) { ind = document.createElement('i'); ind.className = 'lg-seg-ind'; ind.setAttribute('aria-hidden', 'true'); seg.insertBefore(ind, seg.firstChild); }
    ind.classList.toggle('linha', est.linha);
    if (est.linha) { ind.style.background = est.bc; ind.style.boxShadow = 'none'; ind.style.borderRadius = '2px'; ind.style.height = est.bw + 'px'; }
    else { ind.style.backgroundColor = est.bg; ind.style.backgroundImage = est.img; ind.style.boxShadow = est.sh; ind.style.borderRadius = est.r; ind.style.height = ''; }
    const s = seg.getBoundingClientRect(), r = on.getBoundingClientRect();
    const alvo = { a: r.left - s.left + seg.scrollLeft, b: r.right - s.left + seg.scrollLeft };
    ind.style.top = est.linha ? (r.bottom - s.top - est.bw) + 'px' : (r.top - s.top) + 'px';
    if (!est.linha) ind.style.height = r.height + 'px';
    ind.style.opacity = '1';
    const k = chaveSeg(seg), de = memo.get(k);
    memo.set(k, alvo);
    const pinta = p => { ind.style.left = p.a + 'px'; ind.style.width = Math.max(1, p.b - p.a) + 'px'; };
    cancelAnimationFrame(anim.get(ind) || 0);
    if (!de || rm.matches || (Math.abs(de.a - alvo.a) < 1 && Math.abs(de.b - alvo.b) < 1)) { pinta(alvo); return; }
    const dir = alvo.a >= de.a, t0 = performance.now();
    const passo = now => {
      const e = now - t0, pL = ease(clamp(e / 240)), pT = ease(clamp((e - 50) / 340));
      pinta(dir ? { b: lerp(de.b, alvo.b, pL), a: lerp(de.a, alvo.a, pT) } : { a: lerp(de.a, alvo.a, pL), b: lerp(de.b, alvo.b, pT) });
      if (e < 400) anim.set(ind, requestAnimationFrame(passo)); else pinta(alvo);
    };
    anim.set(ind, requestAnimationFrame(passo));
  }
  let agendado = 0;
  function varrer() {
    cancelAnimationFrame(agendado);
    agendado = requestAnimationFrame(() => document.querySelectorAll(SEGS).forEach(seg => {
      if (seg.closest('#app-menu')) return;      /* o menu já tem a pílula própria */
      atualizaSeg(seg);
    }));
  }

  /* ── 2. Busca que nasce da lupa ── */
  function ligarBusca(ov) {
    if (ov.__lg) return; ov.__lg = true;
    new MutationObserver(() => {
      if (ov.hidden || rm.matches) return;
      const box = ov.querySelector('.cmd-box'), btn = document.getElementById('btn-cmd');
      if (!box || !box.animate) return;
      const br = box.getBoundingClientRect();
      const from = btn && btn.getClientRects().length ? btn.getBoundingClientRect() : null;
      const ox = from ? from.left + from.width / 2 - br.left : br.width / 2;
      const oy = from ? from.top + from.height / 2 - br.top : 0;
      box.animate([
        { transformOrigin: `${ox}px ${oy}px`, transform: 'scale(0.18)', opacity: 0, filter: 'blur(6px)' },
        { transformOrigin: `${ox}px ${oy}px`, transform: 'scale(1)', opacity: 1, filter: 'blur(0px)' }
      ], { duration: 320, easing: 'cubic-bezier(.2,.9,.25,1)' });
    }).observe(ov, { attributes: true, attributeFilter: ['hidden'] });
  }

  /* ── 3. Botão ímã (só com mouse) ── */
  const IMA = '.nf-btn-play, #btn-cmd';
  let imaAtual = null;
  function ligarIma() {
    if (!window.matchMedia || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    document.addEventListener('pointermove', e => {
      if (rm.matches) return;
      const el = e.target.closest && e.target.closest(IMA);
      if (imaAtual && imaAtual !== el) { imaAtual.style.translate = ''; imaAtual.classList.remove('lg-ima'); }
      imaAtual = el;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const dx = ((e.clientX - r.left) / r.width - 0.5) * 6, dy = ((e.clientY - r.top) / r.height - 0.5) * 6;
      el.classList.add('lg-ima');
      el.style.translate = `${dx.toFixed(1)}px ${dy.toFixed(1)}px`;
    }, { passive: true });
  }

  /* ── 5. Favorito "líquido" ── */
  function ligarFavorito() {
    document.addEventListener('click', e => {
      const b = e.target.closest && e.target.closest('.at-fav-btn[data-fav-id]');
      if (!b || rm.matches) return;
      const id = b.getAttribute('data-fav-id'), virou = b.getAttribute('aria-pressed') !== 'true';
      if (!virou) return;
      setTimeout(() => {
        const novo = document.querySelector(`.at-fav-btn[data-fav-id="${CSS.escape(id)}"]`);
        const ico = novo && novo.querySelector('svg, i');
        if (ico && ico.animate) ico.animate([
          { transform: 'scale(0.6)' }, { transform: 'scale(1.28)' }, { transform: 'scale(0.94)' }, { transform: 'scale(1)' }
        ], { duration: 420, easing: 'cubic-bezier(.3,.7,.3,1)' });
        if (novo) { novo.classList.add('lg-fav-pop'); setTimeout(() => novo.classList.remove('lg-fav-pop'), 520); }
      }, 30);
    }, true);
  }

  function iniciar() {
    document.documentElement.classList.add('sir-micro');
    varrer();
    /* só reage quando uma aba troca de "on" ou um grupo de abas é (re)desenhado — nada de varrer a cada mudança da tela */
    const temOn = v => /(^|\s)on(\s|$)/.test(v || '');
    new MutationObserver(ms => {
      let mexeu = false;
      for (const m of ms) {
        const t = m.target;
        if (m.type === 'attributes') {
          if (t.parentElement && t.parentElement.matches(SEGS) && temOn(m.oldValue) !== temOn(t.getAttribute('class'))) { mexeu = true; break; }
          if (t.classList && t.classList.contains('modal-overlay') && /(^|\s)active(\s|$)/.test(t.getAttribute('class')) !== /(^|\s)active(\s|$)/.test(m.oldValue || '')) { mexeu = true; break; }
        } else {
          if (t.closest && t.closest(SEGS)) { if (![...m.addedNodes].every(n => n.classList && n.classList.contains('lg-seg-ind'))) { mexeu = true; break; } continue; }
          for (const n of m.addedNodes) if (n.nodeType === 1 && (n.matches(SEGS) || n.querySelector(SEGS))) { mexeu = true; break; }
          if (!mexeu) for (const n of m.addedNodes) if (n.nodeType === 1 && n.classList.contains('cmd-overlay')) ligarBusca(n);
          if (mexeu) break;
        }
      }
      if (mexeu) varrer();
    }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'], attributeOldValue: true });
    window.addEventListener('resize', varrer, { passive: true });
    new MutationObserver(varrer).observe(document.documentElement, { attributes: true, attributeFilter: ['data-skin', 'data-mode'] });
    ligarIma();
    ligarFavorito();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar); else iniciar();
})();
