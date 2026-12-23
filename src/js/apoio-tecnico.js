/* ══════════════════════════════════════════════════════════════
   Apoio Técnico (v191) — Hub Navegável em Carrosséis Empilhados
   Visível somente para o Desenvolvedor por enquanto.
   Exibe 2 grupos em paralelo na tela e os demais com rolagem
   vertical, com botão Copiar link operante em cada card.
   ══════════════════════════════════════════════════════════════ */
(function () {
  const AT_GRUPOS = [
    {
      id: 'rede1',
      nome: 'REDE 1',
      descricao: 'Sistemas de monitoramento, roteamento, topologia e U2000 GPON da Rede 1',
      itens: [
        {
          id: 'critel',
          titulo: 'Critel · Roteadores/Switches',
          subtitulo: 'Acesso e consulta de roteadores e switches Claro/Embratel',
          url: 'http://www-critel.embratel.net.br/critel/',
          img: 'assets/apoio/critel.png',
          mode: 'logo',
          accent: '#e50914',
          accent2: '#f59e0b',
          tag: 'Roteadores / Switches',
        },
        {
          id: 'topologia-rede',
          titulo: 'Topologia de Rede',
          subtitulo: 'Mapa dinâmico do backbone nacional e links internacionais (AMX / BKB)',
          url: 'http://www-grbs.embratel.net.br/grb/topologia_rede/www/index.php',
          img: 'assets/apoio/topologia.jpg',
          mode: 'cover',
          accent: '#10b981',
          accent2: '#06b6d4',
          tag: 'Topologia Backbone',
        },
        {
          id: 'datacom',
          titulo: 'Datacom · Device Manage',
          subtitulo: 'Gestão e diagnóstico de equipamentos Datacom na rede',
          url: 'https://10.16.159.126:8101/#/device/manage',
          img: 'assets/apoio/datacom.png',
          mode: 'dark-logo',
          plaqueBg: '#001e5f',
          accent: '#2563eb',
          accent2: '#38bdf8',
          tag: 'Equipamentos',
        },
        {
          id: 'grafana-fo-rj',
          titulo: 'Grafana · Painel FO RJ',
          subtitulo: 'Telemetria e indicadores em tempo real de Fibra Óptica (RJ)',
          url: 'http://10.10.62.42:3000/d/fdlb6lzthks1sc/painel-fo-rj?orgId=1&refresh=1m',
          img: 'assets/apoio/grafana.png',
          mode: 'dark-logo',
          plaqueBg: '#181b1f',
          accent: '#f97316',
          accent2: '#facc15',
          tag: 'Telemetria FO RJ',
        },
        {
          id: 'sir-rede1',
          titulo: 'SIR · Rede 1',
          subtitulo: 'Sistema Integrado de Recuperação — acesso direto REDE 1 (nofoc)',
          url: 'http://10.13.54.150:20020/index.cfm?nofoc=yes',
          img: 'assets/apoio/sir-rede1.png',
          mode: 'dark-logo',
          plaqueBg: '#000058',
          accent: '#eab308',
          accent2: '#2563eb',
          tag: 'SIR 10.5.0',
        },
        {
          id: 'u2000-gpon-net',
          titulo: 'U2000 - GPON NET',
          subtitulo: 'Portal Huawei iMaster NCE / U2000 para gerenciamento GPON NET (Rede 1)',
          url: 'https://10.16.236.3:31943/unisso/login.action?service=%2Funisess%2Fv1%2Fauth%3Fservice%3D%252Fncecommonwebsite%252Fv1%252Fnewportal%252Findex.html%253Frefr-flags%253De',
          img: 'assets/apoio/imaster-nce.png',
          mode: 'logo',
          stamp: 'GPON',
          accent: '#2563eb',
          accent2: '#06b6d4',
          tag: 'U2000 · Rede 1',
        },
      ],
    },
    {
      id: 'rede2',
      nome: 'REDE 2',
      descricao: 'Acesso rápido ao SIR, GRB, Critel e U2000 GPON na Rede 2',
      itens: [
        {
          id: 'sir-rede2',
          titulo: 'SIR · Rede 2',
          subtitulo: 'Sistema Integrado de Recuperação — acesso direto REDE 2 (finalizada)',
          url: 'http://10.53.224.155/index.cfm?finalizada=sim',
          img: 'assets/apoio/sir-rede1.png',
          mode: 'dark-logo',
          plaqueBg: '#000058',
          accent: '#eab308',
          accent2: '#2563eb',
          tag: 'SIR 10.5.0',
        },
        {
          id: 'grb-rede2',
          titulo: 'GRB · Topologia de Rede',
          subtitulo: 'Mapa dinâmico de topologia e backbone (acesso GRB Rede 2)',
          url: 'http://200.255.253.12/grb/topologia_rede/www/index.php',
          img: 'assets/apoio/topologia.jpg',
          mode: 'cover',
          accent: '#10b981',
          accent2: '#06b6d4',
          tag: 'Topologia GRB',
        },
        {
          id: 'critel-rede2',
          titulo: 'CRITEL · Rede 2',
          subtitulo: 'Consulta de roteadores e switches pelo portal Critel (Rede 2)',
          url: 'http://200.255.253.12/grb/critel/',
          img: 'assets/apoio/critel.png',
          mode: 'logo',
          accent: '#e50914',
          accent2: '#f59e0b',
          tag: 'Roteadores / Switches',
        },
        {
          id: 'u2000-gpon-net-rede2',
          titulo: 'U2000 - GPON NET · Rede 2',
          subtitulo: 'Portal Huawei iMaster NCE / U2000 para gerenciamento GPON NET (Rede 2)',
          url: 'https://10.53.224.169:31943/unisso/login.action?service=%2Funisess%2Fv1%2Fauth%3Fservice%3D%252Fncecommonwebsite%252Fv1%252Fnewportal%252Findex.html%253Frefr-flags%253De&decision=1',
          img: 'assets/apoio/imaster-nce.png',
          mode: 'logo',
          stamp: 'GPON R2',
          accent: '#0284c7',
          accent2: '#14b8a6',
          tag: 'U2000 · Rede 2',
        },
      ],
    },
    {
      id: 'residencial',
      nome: 'RESIDENCIAL',
      descricao: 'SGO Outage, Visium FTTH/HFC, VIAVI XPERTrak e Centreon',
      itens: [
        {
          id: 'sgo-residencial',
          titulo: 'SGO · Outage Claro',
          subtitulo: 'Lista de incidentes e gestão de falhas massivas (SGO Outage)',
          url: 'https://outage.claro.com.br/inc/list',
          mode: 'emblem',
          emblemText: 'SGO',
          emblemSub: 'OUTAGE · CLARO',
          accent: '#e50914',
          accent2: '#fb7185',
          tag: 'Incidentes SGO',
        },
        {
          id: 'visium-ftth',
          titulo: 'VISIUM - FTTH',
          subtitulo: 'Mapa GPON e diagnóstico de rede óptica residencial (Visium FTTH)',
          url: 'http://201.55.234.76:8080/Maps_/VisiumMapsGPON',
          img: 'assets/apoio/visium.png',
          mode: 'logo',
          stamp: 'FTTH',
          accent: '#10b981',
          accent2: '#06b6d4',
          tag: 'Visium FTTH',
        },
        {
          id: 'visium-hfc',
          titulo: 'VISIUM - HFC',
          subtitulo: 'Acesso Visium Live para monitoramento e diagnóstico da planta HFC',
          url: 'http://201.55.234.76/Login',
          img: 'assets/apoio/visium.png',
          mode: 'logo',
          stamp: 'HFC',
          accent: '#2563eb',
          accent2: '#f59e0b',
          tag: 'Visium HFC',
        },
        {
          id: 'xpertrak-1',
          titulo: 'XPERTRAK-1',
          subtitulo: 'Monitoramento de espectro e retorno HFC — servidor XPERTrak 1 (RJO)',
          url: 'http://xpertrak-1.rjo.virtua.com.br/',
          img: 'assets/apoio/xpertrak.png',
          mode: 'logo',
          plaqueBg: '#f5f6f8',
          stamp: '1',
          stampNum: true,
          accent: '#7c3aed',
          accent2: '#a855f7',
          tag: 'XPERTrak 1',
        },
        {
          id: 'xpertrak-2',
          titulo: 'XPERTRAK-2',
          subtitulo: 'PathTrak / XPERTrak 2 — análise de retorno e ruído na planta (RJO)',
          url: 'http://xpertrak-2.rjo.virtua.com.br/pathtrak/login/view.html#/login',
          img: 'assets/apoio/xpertrak.png',
          mode: 'logo',
          plaqueBg: '#f5f6f8',
          stamp: '2',
          stampNum: true,
          accent: '#c026d3',
          accent2: '#ec4899',
          tag: 'XPERTrak 2',
        },
        {
          id: 'centreon',
          titulo: 'Centreon',
          subtitulo: 'Monitoramento e alarmes de infraestrutura em tempo real',
          url: 'http://201.17.47.202/centreon/login',
          img: 'assets/apoio/centreon.png',
          mode: 'logo',
          accent: '#2563eb',
          accent2: '#14b8a6',
          tag: 'Monitoramento',
        },
      ],
    },
    {
      id: 'ferramentas',
      nome: 'FERRAMENTAS',
      descricao: 'Portais operacionais, busca de sites, workflow, mapas e testes',
      itens: [
        {
          id: 'gestao-tecnica-360',
          titulo: 'Gestão Técnica 360',
          subtitulo: 'Portal de gestão técnica e acompanhamento operacional',
          url: 'https://www.gestaotecnica360.com.br/',
          img: 'assets/apoio/gestao360.png',
          mode: 'logo',
          accent: '#ea580c',
          accent2: '#f97316',
          tag: 'Gestão 360',
        },
        {
          id: 'find-sites',
          titulo: 'Find-Sites',
          subtitulo: 'Busca de sites Claro Empresas por ID Móvel, Alias (EBT) ou Logradouro',
          url: 'http://189.52.135.100/sites/index.html',
          img: 'assets/apoio/find-sites.png',
          mode: 'cover',
          accent: '#0284c7',
          accent2: '#e50914',
          tag: 'Busca de Sites',
        },
        {
          id: 'wfep-1',
          titulo: 'WFEP 1.0',
          subtitulo: 'Portal WFEP 1.0 — Claro Brasil / NET / Embratel',
          url: 'https://secure.embratel.com.br/wf/',
          img: 'assets/apoio/wfep.png',
          mode: 'logo',
          accent: '#0284c7',
          accent2: '#e50914',
          tag: 'Workflow WFEP',
        },
        {
          id: 'scam',
          titulo: 'SCAM · Mapas Claro',
          subtitulo: 'Autenticação e consulta de mapas no portal SCAM (NET / Claro / Embratel)',
          url: 'https://mapas.claro.com.br/index.php',
          img: 'assets/apoio/scam.png',
          mode: 'dark-logo',
          plaqueBg: '#4f8cc2',
          accent: '#3b82f6',
          accent2: '#38bdf8',
          tag: 'Mapas / SCAM',
        },
        {
          id: 'bfm',
          titulo: 'BFM',
          subtitulo: 'Acesso ao sistema operacional BFM',
          url: 'http://189.23.51.168/bfm/',
          img: 'assets/apoio/bfm.png',
          mode: 'logo',
          accent: '#dc2626',
          accent2: '#f43f5e',
          tag: 'BFM',
        },
        {
          id: 'construcao',
          titulo: 'CONSTRUÇÃO',
          subtitulo: 'Portal Construção Fibra Óptica (Workflow NET / Embratel)',
          url: 'https://secure.embratel.com.br/wf/net/Login.asp',
          img: 'assets/apoio/construcao.png',
          mode: 'logo',
          accent: '#0369a1',
          accent2: '#38bdf8',
          tag: 'Construção FO',
        },
        {
          id: 'sit',
          titulo: 'SIT',
          subtitulo: 'Sistema Integrado de Testes',
          url: 'http://10.53.5.77/Arcos/SitDefault.aspx',
          img: 'assets/apoio/sit.png',
          mode: 'logo',
          plaqueBg: '#ffffff',
          accent: '#0a5fc4',
          accent2: '#ef4444',
          tag: 'Testes',
        },
      ],
    },
  ];
  /* v330 (por enquanto só Gestor para cima, pedido do usuário): a Rede 1 aparece como Rede Embratel e a Rede 2 como Rede NET. Só os textos mudam; ids, links e favoritos ficam iguais */
  const _novoVisual = () => typeof sirNivel === 'function' && ['gestor', 'gmaster', 'gerencia', 'dev'].includes(sirNivel());
  let _renomeado = false;
  function _renomearRedes() {
    if (_renomeado || !_novoVisual()) return; _renomeado = true;
    const t = x => (typeof x === 'string' ? x.replace(/REDE 1\b/g, 'REDE EMBRATEL').replace(/Rede 1\b/g, 'Rede Embratel').replace(/REDE 2\b/g, 'REDE NET').replace(/Rede 2\b/g, 'Rede NET').replace(/^GPON R2$/, 'GPON NET') : x);
    for (const g of AT_GRUPOS) { for (const k of ['nome', 'descricao']) g[k] = t(g[k]); for (const it of g.itens) for (const k of ['titulo', 'subtitulo', 'descricao', 'tag', 'stamp']) if (it[k]) it[k] = t(it[k]); }
  }

  const _state = {
    busca: '',
    aberto: false,
  };

  function _podeAbrir() {
    return typeof sirNivel === 'function' && ['apoio', 'coprede', 'gestor', 'gmaster', 'gerencia', 'dev'].includes(sirNivel());
  }

  /* ── Favoritos personalizados por usuário (localStorage + Worker por conta) ── */
  let _favSyncTimer = null;

  function _favEmail() {
    return (typeof sirUsuario === 'function' && sirUsuario() && sirUsuario().email)
      ? String(sirUsuario().email).trim().toLowerCase()
      : 'local';
  }

  function _favStorageKey() { return 'sir_apoio_favs_v1:' + _favEmail(); }
  function _favDirtyKey() { return 'sir_apoio_favs_dirty_v1:' + _favEmail(); }
  function _pushUrlBase() { return (typeof SIR_PUSH_URL === 'string' && SIR_PUSH_URL) ? SIR_PUSH_URL.replace(/\/+$/, '') : ''; }
  function _sessToken() { return (typeof sirSessao === 'function' && sirSessao() && sirSessao().token) ? sirSessao().token : ''; }

  function _allItemsMap() {
    const map = new Map();
    AT_GRUPOS.forEach(g => {
      g.itens.forEach(it => map.set(it.id, { item: it, grupo: g }));
    });
    return map;
  }

  function _sanitizeFavs(ids) {
    const map = _allItemsMap();
    const seen = new Set();
    return (Array.isArray(ids) ? ids : []).filter(
      id => typeof id === 'string' && map.has(id) && !seen.has(id) && seen.add(id)
    );
  }

  function _loadFavs() {
    try {
      const rawStr = localStorage.getItem(_favStorageKey());
      if (rawStr === null) {
        const u = typeof sirUsuario === 'function' ? sirUsuario() : null;
        return Array.isArray(u && u.apoioFavs) ? _sanitizeFavs(u.apoioFavs) : [];
      }
      return _sanitizeFavs(JSON.parse(rawStr || '[]'));
    } catch (e) {
      return [];
    }
  }

  function _updateSessFavs(clean) {
    try {
      const key = typeof LS_SESS === 'string' ? LS_SESS : 'sir_sess_v1';
      const s = JSON.parse(localStorage.getItem(key) || 'null');
      if (s && s.usuario && String(s.usuario.email || '').trim().toLowerCase() === _favEmail()) {
        s.usuario.apoioFavs = clean;
        localStorage.setItem(key, JSON.stringify(s));
      }
    } catch (e) { window._sirIgnora?.(e, 'apoio-tecnico:sess'); }
  }

  async function _enviarFavsServidor(ids) {
    const token = _sessToken(), base = _pushUrlBase();
    if (!token || !base || !navigator.onLine) return;
    const clean = _sanitizeFavs(ids);
    try {
      const r = await fetch(base + '/auth/eu-apoio-favs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, favs: clean }),
      });
      if (r.ok) {
        try { localStorage.removeItem(_favDirtyKey()); } catch (e) { window._sirIgnora?.(e, 'apoio-tecnico:dirty'); }
        _updateSessFavs(clean);
      }
    } catch (e) { window._sirIgnora?.(e, 'apoio-tecnico:push'); }
  }

  function _syncFavsPush(ids, imediato) {
    try { localStorage.setItem(_favDirtyKey(), '1'); } catch (e) { window._sirIgnora?.(e, 'apoio-tecnico:dirty'); }
    clearTimeout(_favSyncTimer);
    if (imediato) {
      _enviarFavsServidor(ids);
    } else {
      _favSyncTimer = setTimeout(() => _enviarFavsServidor(_loadFavs()), 450);
    }
  }

  async function _syncFavsPull() {
    const token = _sessToken(), base = _pushUrlBase();
    if (!token || !base || !navigator.onLine) { _favPullAt = 0; return; }   /* v269: sem rede → tenta na próxima abertura */
    try {
      if (localStorage.getItem(_favDirtyKey()) === '1') {
        await _enviarFavsServidor(_loadFavs());
        return;
      }
      const r = await fetch(base + '/auth/eu', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token }),
      });
      if (!r.ok) { _favPullAt = 0; return; }   /* v269: falhou → tenta de novo na próxima abertura */
      const j = await r.json();
      if (!j || !j.usuario) return;
      if (j.usuario.apoioFavs === null) {
        const temLocal = localStorage.getItem(_favStorageKey()) !== null;
        const locais = _loadFavs();
        if (temLocal && locais.length) await _enviarFavsServidor(locais);
        return;
      }
      if (Array.isArray(j.usuario.apoioFavs)) {
        const remoto = _sanitizeFavs(j.usuario.apoioFavs);
        const atual = _loadFavs();
        if (JSON.stringify(remoto) !== JSON.stringify(atual)) {
          _saveFavs(remoto, { skipSync: true });
          if (_state.aberto) _renderPreservandoScroll();
        } else {
          _updateSessFavs(remoto);
        }
      }
    } catch (e) { _favPullAt = 0; window._sirIgnora?.(e, 'apoio-tecnico:pull'); }
  }

  function _saveFavs(ids, opts) {
    const clean = _sanitizeFavs(ids);
    try { localStorage.setItem(_favStorageKey(), JSON.stringify(clean)); } catch (e) { window._sirIgnora?.(e, 'apoio-tecnico:fav'); }
    _updateSessFavs(clean);
    if (!opts || !opts.skipSync) _syncFavsPush(clean, false);
    return clean;
  }

  function _renderPreservandoScroll() {
    const mainEl = document.getElementById('at-main');
    const favTrack = document.querySelector('#at-row-favoritos .at-track');
    const top = mainEl ? mainEl.scrollTop : 0;
    const left = favTrack ? favTrack.scrollLeft : 0;
    _render();
    const m2 = document.getElementById('at-main');
    const ft2 = document.querySelector('#at-row-favoritos .at-track');
    if (m2) m2.scrollTop = top;
    if (ft2) ft2.scrollLeft = left;
  }

  function _toggleFav(id) {
    const list = _loadFavs();
    const idx = list.indexOf(id);
    if (idx === -1) list.push(id);
    else list.splice(idx, 1);
    _saveFavs(list);
    _renderPreservandoScroll();
  }

  function _moveFav(id, delta) {
    const list = _loadFavs();
    const idx = list.indexOf(id);
    const next = idx + delta;
    if (idx === -1 || next < 0 || next >= list.length) return;
    const [item] = list.splice(idx, 1);
    list.splice(next, 0, item);
    _saveFavs(list);
    _renderPreservandoScroll();
  }

  function _reorderFav(fromId, toId) {
    if (!fromId || !toId || fromId === toId) return;
    const list = _loadFavs();
    const fromIdx = list.indexOf(fromId);
    const toIdx = list.indexOf(toId);
    if (fromIdx === -1 || toIdx === -1) return;
    const [moved] = list.splice(fromIdx, 1);
    list.splice(toIdx, 0, moved);
    _saveFavs(list);
    _renderPreservandoScroll();
  }

  function _esc(s) {
    return typeof escapeHtml === 'function'
      ? escapeHtml(s)
      : String(s == null ? '' : s)
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;')
          .replace(/"/g, '&quot;');
  }

  function _abrirLink(url) {
    const w = window.open(url, '_blank', 'noopener,noreferrer');
    if (w) w.opener = null;
  }

  function _copiarTexto(texto) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(texto).catch(() => _copiarFallback(texto));
    }
    return _copiarFallback(texto);
  }

  function _copiarFallback(texto) {
    return new Promise((resolve, reject) => {
      try {
        const ta = document.createElement('textarea');
        ta.value = texto;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        ta.style.left = '-9999px';
        document.body.appendChild(ta);
        ta.select();
        ta.setSelectionRange(0, texto.length);
        const ok = document.execCommand('copy');
        document.body.removeChild(ta);
        ok ? resolve() : reject(new Error('copy_failed'));
      } catch (e) {
        reject(e);
      }
    });
  }

  function _aplicarAura(hub, accent, accent2) {
    if (!hub) return;
    if (accent) hub.style.setProperty('--at-accent', accent);
    if (accent2) hub.style.setProperty('--at-accent-2', accent2);
  }

  function _criarHub() {
    let hub = document.getElementById('apoio-tecnico-hub');
    if (hub) return hub;

    hub = document.createElement('section');
    hub.id = 'apoio-tecnico-hub';
    hub.className = 'at-hub';
    hub.setAttribute('role', 'dialog');
    hub.setAttribute('aria-modal', 'true');
    hub.setAttribute('aria-label', 'Apoio Técnico');

    hub.innerHTML = `
      <div class="at-backdrop" aria-hidden="true"></div>
      <header class="at-header">
        <div class="at-header-left">
          <button type="button" class="at-back-btn" id="at-btn-back" aria-label="Voltar ao SIR">
            <i data-lucide="arrow-left"></i>
            <span>Voltar</span>
          </button>
          <div class="at-title-wrap">
            <h1 class="at-title">Apoio Técnico</h1>
            ${typeof sirNivel === 'function' && sirNivel() === 'dev' ? '<span class="at-dev-pill">Dev</span>' : ''}
          </div>
        </div>
        <nav class="at-header-mid" id="at-group-pills" aria-label="Atalhos dos grupos"></nav>
        <div class="at-header-right">
          <div class="at-search-wrap">
            <i data-lucide="search"></i>
            <input type="search" id="at-search" class="at-search" placeholder="Filtrar sistemas…" autocomplete="off" aria-label="Filtrar sistemas">
          </div>
        </div>
      </header>
      <main class="at-main" id="at-main"></main>`;

    document.body.appendChild(hub);

    hub.querySelector('#at-btn-back').addEventListener('click', closeApoioTecnico);
    hub.querySelector('#at-search').addEventListener('input', e => {
      _state.busca = e.target.value || '';
      _render();
    });

    document.addEventListener('keydown', e => {
      if (!_state.aberto) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        closeApoioTecnico();
      }
    });

    if (typeof lucide !== 'undefined') {
      lucide.createIcons({ nodes: Array.from(hub.querySelectorAll('[data-lucide]')) });
    }
    return hub;
  }

  function _ligarTilt3D(card) {
    card.addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse') return;
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      card.style.setProperty('--ry', (px * 7).toFixed(2) + 'deg');
      card.style.setProperty('--rx', (-py * 5).toFixed(2) + 'deg');
    });
    card.addEventListener('pointerleave', () => {
      card.style.setProperty('--rx', '0deg');
      card.style.setProperty('--ry', '0deg');
    });
  }

  function _cardHtml(g, it, i, opts) {
    const o = opts || {};
    const isFav = !!o.isFav;
    const inFavRow = !!o.inFavRow;
    const num = String(i + 1).padStart(2, '0');
    const reorderBtns = inFavRow
      ? `<button type="button" class="at-reorder-btn" data-move-id="${_esc(it.id)}" data-move-dir="-1"
                 title="Mover para a esquerda" aria-label="Mover ${_esc(it.titulo)} para a esquerda"
                 ${o.favIdx <= 0 ? 'disabled' : ''}>◀</button>
         <button type="button" class="at-reorder-btn" data-move-id="${_esc(it.id)}" data-move-dir="1"
                 title="Mover para a direita" aria-label="Mover ${_esc(it.titulo)} para a direita"
                 ${o.favIdx >= o.favTotal - 1 ? 'disabled' : ''}>▶</button>`
      : '';
    const favActionsHtml = `
      <div class="at-card-fav-actions">
        ${reorderBtns}
        <button type="button" class="at-fav-btn${isFav ? ' is-fav' : ''}" data-fav-id="${_esc(it.id)}"
                title="${isFav ? 'Remover dos favoritos' : 'Favoritar card'}"
                aria-label="${isFav ? 'Remover dos favoritos' : 'Favoritar card'} ${_esc(it.titulo)}"
                aria-pressed="${isFav ? 'true' : 'false'}">
          <i data-lucide="star"></i>
        </button>
      </div>`;
    const stampHtml = it.stamp
      ? `<span class="at-plaque-stamp${it.stampNum ? ' is-num' : ''}">${_esc(it.stamp)}</span>`
      : '';
    const mediaHtml = (it.mode === 'logo' || it.mode === 'dark-logo')
      ? `<div class="at-card-media ${it.mode === 'dark-logo' ? 'is-dark-logo' : 'is-logo'}">
           <span class="at-card-badge">${_esc(g.nome)}</span>
           <span class="at-card-index">${num}</span>
           ${favActionsHtml}
           <div class="at-logo-plaque"${it.plaqueBg ? ` style="--plaque-bg:${_esc(it.plaqueBg)};"` : ''}><img src="${_esc(it.img)}" alt="${_esc(it.titulo)}" loading="lazy">${stampHtml}</div>
         </div>`
      : it.mode === 'emblem'
        ? `<div class="at-card-media is-emblem">
             <span class="at-card-badge">${_esc(g.nome)}</span>
             <span class="at-card-index">${num}</span>
             ${favActionsHtml}
             <div class="at-emblem-plaque">
               <span class="at-emblem-title">${_esc(it.emblemText || it.titulo)}</span>
               ${it.emblemSub ? `<span class="at-emblem-sub">${_esc(it.emblemSub)}</span>` : ''}
             </div>
           </div>`
        : `<div class="at-card-media is-cover">
             <span class="at-card-badge">${_esc(g.nome)}</span>
             <span class="at-card-index">${num}</span>
             ${favActionsHtml}
             <img src="${_esc(it.img)}" alt="${_esc(it.titulo)}" loading="lazy">
           </div>`;

    return `
      <article class="at-card" tabindex="0" role="button"
               ${inFavRow ? `draggable="true" data-fav-card-id="${_esc(it.id)}"` : ''}
               aria-label="${_esc(it.titulo)} — ${_esc(it.subtitulo)}"
               data-url="${_esc(it.url)}"
               data-accent="${_esc(it.accent || '#2563eb')}"
               data-accent2="${_esc(it.accent2 || '#14b8a6')}"
               style="--card-accent:${_esc(it.accent)};--card-accent-2:${_esc(it.accent2)};">
        ${mediaHtml}
        <div class="at-card-body">
          <h3 class="at-card-title">${_esc(it.titulo)}</h3>
          <p class="at-card-sub">${_esc(it.subtitulo)}</p>
          <div class="at-card-foot">
            <button type="button" class="at-card-copy" data-copy-url="${_esc(it.url)}" title="Copiar link: ${_esc(it.url)}">
              <i data-lucide="copy"></i>
              <span>Copiar link</span>
            </button>
            <span class="at-card-cta">Acessar ↗</span>
          </div>
        </div>
      </article>`;
  }

  function _render() {
    const hub = document.getElementById('apoio-tecnico-hub');
    if (!hub) return;
    const q = _state.busca.trim().toLowerCase();
    const favIds = _loadFavs();
    const favSet = new Set(favIds);
    const itemsMap = _allItemsMap();

    const favItens = favIds
      .map(id => itemsMap.get(id))
      .filter(Boolean)
      .filter(({ item, grupo }) => {
        if (!q) return true;
        return ('favoritos ' + grupo.nome + ' ' + item.titulo + ' ' + item.subtitulo + ' ' + item.tag + ' ' + item.url)
          .toLowerCase()
          .includes(q);
      });

    const gruposFiltrados = AT_GRUPOS.map(g => {
      const itens = !q
        ? g.itens
        : g.itens.filter(it =>
            (g.nome + ' ' + it.titulo + ' ' + it.subtitulo + ' ' + it.tag + ' ' + it.url)
              .toLowerCase()
              .includes(q)
          );
      return { ...g, itens };
    }).filter(g => g.itens.length > 0);

    /* Atalhos de grupo no cabeçalho (rolam até a fileira) */
    const pillsEl = hub.querySelector('#at-group-pills');
    const mainEl0 = hub.querySelector('#at-main');
    /* v302 (parte 13a da migração React): atalhos e fileiras pelo React; os eventos abaixo ligam cada elemento uma vez só */
    const viaReact = typeof SIR_RECURSOS !== 'undefined' && SIR_RECURSOS && !!window.SirReact && typeof window.SirReact.montarApoio === 'function';
    if (viaReact) {
      window.SirReact.montarApoio({ atalhos: pillsEl, fileiras: mainEl0 }, { favItens, grupos: gruposFiltrados, favSet, busca: q });
      /* como antes: redesenhar volta o destaque para o primeiro atalho (o clique o move direto no elemento) */
      pillsEl.querySelectorAll('.at-group-pill').forEach((p, i) => p.classList.toggle('is-active', i === 0));
    } else if (typeof SIR_RECURSOS !== 'undefined' && SIR_RECURSOS && window.SirLazy && !_render._pedido) {
      _render._pedido = true;
      window.SirLazy.loadJs('js/react-ilhas.js').then(() => { if (_state.aberto) _renderPreservandoScroll(); }).catch(() => { _render._pedido = false; });
    }
    const _ligados = _render._ligados || (_render._ligados = new WeakSet());
    const novo = el => { if (!viaReact) return true; if (_ligados.has(el)) return false; _ligados.add(el); return true; };
    const favPillHtml = favItens.length
      ? `<button type="button" class="at-group-pill is-fav-pill is-active" data-jump="favoritos">
           <span>★ Favoritos</span>
           <span class="at-group-count">${favItens.length}</span>
         </button>`
      : '';
    if (!viaReact) pillsEl.innerHTML = favPillHtml + gruposFiltrados.map((g, idx) => `
      <button type="button" class="at-group-pill ${!favItens.length && idx === 0 ? 'is-active' : ''}" data-jump="${_esc(g.id)}">
        <span>${_esc(g.nome)}</span>
        <span class="at-group-count">${g.itens.length}</span>
      </button>`).join('');

    pillsEl.querySelectorAll('.at-group-pill').forEach(btn => {
      if (!novo(btn)) return;
      btn.addEventListener('click', () => {
        const alvo = hub.querySelector(`#at-row-${btn.dataset.jump}`);
        if (alvo) alvo.scrollIntoView({ behavior: 'smooth', block: 'start' });
        pillsEl.querySelectorAll('.at-group-pill').forEach(p => p.classList.toggle('is-active', p === btn));
      });
    });

    const mainEl = hub.querySelector('#at-main');
    if (!gruposFiltrados.length && !favItens.length) {
      if (!viaReact) mainEl.innerHTML = '<div class="at-empty">Nenhum link corresponde ao filtro digitado.</div>';
      return;
    }

    const favRowHtml = favItens.length
      ? `<section class="at-row at-row-fav" id="at-row-favoritos" aria-label="Favoritos">
           <div class="at-row-head">
             <div class="at-row-title-wrap">
               <h2 class="at-row-title">★ Favoritos</h2>
               <span class="at-row-badge">${favItens.length}</span>
             </div>
             <span class="at-row-desc">Sua linha principal personalizada — arraste ou use ◀ ▶ para reordenar</span>
           </div>
           <div class="at-stage">
             <button type="button" class="at-nav-btn at-nav-prev" data-dir="-1" aria-label="Anterior em Favoritos">
               <i data-lucide="chevron-left"></i>
             </button>
             <div class="at-track" role="region" aria-label="Carrossel Favoritos">
               ${favItens.map((entry, i) => _cardHtml(entry.grupo, entry.item, i, {
                 isFav: true,
                 inFavRow: true,
                 favIdx: i,
                 favTotal: favItens.length,
               })).join('')}
             </div>
             <button type="button" class="at-nav-btn at-nav-next" data-dir="1" aria-label="Próximo em Favoritos">
               <i data-lucide="chevron-right"></i>
             </button>
           </div>
         </section>`
      : (!q
          ? `<div class="at-fav-empty" id="at-row-favoritos">
               <span>★</span>
               <span><b>Sua linha principal de Favoritos está vazia:</b> clique na estrela em qualquer card abaixo para fixá-lo aqui e reordenar como preferir.</span>
             </div>`
          : '');

    if (!viaReact) mainEl.innerHTML = favRowHtml + gruposFiltrados.map(g => `
      <section class="at-row" id="at-row-${_esc(g.id)}" aria-label="${_esc(g.nome)}">
        <div class="at-row-head">
          <div class="at-row-title-wrap">
            <h2 class="at-row-title">${_esc(g.nome)}</h2>
            <span class="at-row-badge">${g.itens.length}</span>
          </div>
          <span class="at-row-desc">${_esc(g.descricao)}</span>
        </div>
        <div class="at-stage">
          <button type="button" class="at-nav-btn at-nav-prev" data-dir="-1" aria-label="Anterior em ${_esc(g.nome)}">
            <i data-lucide="chevron-left"></i>
          </button>
          <div class="at-track" role="region" aria-label="Carrossel ${_esc(g.nome)}">
            ${g.itens.map((it, i) => _cardHtml(g, it, i, { isFav: favSet.has(it.id) })).join('')}
          </div>
          <button type="button" class="at-nav-btn at-nav-next" data-dir="1" aria-label="Próximo em ${_esc(g.nome)}">
            <i data-lucide="chevron-right"></i>
          </button>
        </div>
      </section>`).join('');

    /* Setas horizontais independentes por fileira */
    mainEl.querySelectorAll('.at-row').forEach(row => {
      if (!novo(row)) return;
      const track = row.querySelector('.at-track');
      row.querySelectorAll('.at-nav-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const dir = Number(btn.dataset.dir) || 1;
          track.scrollBy({ left: dir * Math.max(300, track.clientWidth * 0.65), behavior: 'smooth' });
        });
      });
    });

    /* Botões de favoritar (★) e reordenar (◀ ▶) */
    mainEl.querySelectorAll('.at-fav-btn').forEach(btn => {
      if (!novo(btn)) return;
      btn.addEventListener('click', e => {
        e.preventDefault();
        e.stopPropagation();
        const id = btn.dataset.favId;
        if (id) _toggleFav(id);
      });
    });

    mainEl.querySelectorAll('.at-reorder-btn').forEach(btn => {
      if (!novo(btn)) return;
      btn.addEventListener('click', e => {
        e.preventDefault();
        e.stopPropagation();
        const id = btn.dataset.moveId;
        const dir = Number(btn.dataset.moveDir) || 0;
        if (id && dir) _moveFav(id, dir);
      });
    });

    /* Drag & Drop na linha Favoritos */
    let draggingFavId = null;
    mainEl.querySelectorAll('#at-row-favoritos .at-card[data-fav-card-id]').forEach(card => {
      if (!novo(card)) return;
      card.addEventListener('dragstart', e => {
        draggingFavId = card.dataset.favCardId;
        card.classList.add('is-dragging');
        if (e.dataTransfer) {
          e.dataTransfer.effectAllowed = 'move';
          e.dataTransfer.setData('text/plain', draggingFavId);
        }
      });
      card.addEventListener('dragover', e => {
        if (!draggingFavId || draggingFavId === card.dataset.favCardId) return;
        e.preventDefault();
        if (e.dataTransfer) e.dataTransfer.dropEffect = 'move';
        card.classList.add('is-drag-over');
      });
      card.addEventListener('dragleave', () => {
        card.classList.remove('is-drag-over');
      });
      card.addEventListener('drop', e => {
        e.preventDefault();
        card.classList.remove('is-drag-over');
        const fromId = draggingFavId || (e.dataTransfer && e.dataTransfer.getData('text/plain'));
        const toId = card.dataset.favCardId;
        draggingFavId = null;
        if (fromId && toId && fromId !== toId) _reorderFav(fromId, toId);
      });
      card.addEventListener('dragend', () => {
        draggingFavId = null;
        mainEl.querySelectorAll('#at-row-favoritos .at-card').forEach(c => {
          c.classList.remove('is-dragging', 'is-drag-over');
        });
      });
    });

    /* Interações dos cartões (tilt 3D, aura dinâmica, abrir link e copiar link) */
    mainEl.querySelectorAll('.at-card').forEach(card => {
      if (viaReact && card._atLigado) return;
      card._atLigado = true;
      _ligarTilt3D(card);

      card.addEventListener('mouseenter', () => {
        _aplicarAura(hub, card.dataset.accent, card.dataset.accent2);
      });
      card.addEventListener('focusin', () => {
        _aplicarAura(hub, card.dataset.accent, card.dataset.accent2);
      });

      const copyBtn = card.querySelector('.at-card-copy');
      if (copyBtn) {
        copyBtn.addEventListener('click', e => {
          e.preventDefault();
          e.stopPropagation();
          const url = copyBtn.dataset.copyUrl || card.dataset.url;
          if (!url) return;
          _copiarTexto(url).then(() => {
            const sp = copyBtn.querySelector('span');
            copyBtn.classList.add('is-copied');
            if (sp) sp.textContent = 'Copiado!';
            clearTimeout(copyBtn._t);
            copyBtn._t = setTimeout(() => {
              copyBtn.classList.remove('is-copied');
              if (sp) sp.textContent = 'Copiar link';
            }, 1600);
          }).catch(() => {
            const sp = copyBtn.querySelector('span');
            if (sp) { sp.textContent = 'Erro ao copiar'; setTimeout(() => { sp.textContent = 'Copiar link'; }, 1600); }
          });
        });
      }

      card.addEventListener('click', e => {
        if (e.target.closest('.at-card-copy, .at-fav-btn, .at-reorder-btn')) return;
        const url = card.dataset.url;
        if (url) _abrirLink(url);
      });

      card.addEventListener('keydown', e => {
        if (e.target.closest('.at-card-copy, .at-fav-btn, .at-reorder-btn')) return;
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          const url = card.dataset.url;
          if (url) _abrirLink(url);
        }
      });
    });

    if (typeof lucide !== 'undefined') {
      lucide.createIcons({ nodes: Array.from(mainEl.querySelectorAll('[data-lucide]')) });
    }
    if (_state.aberto) _carrossel3D(hub);
  }

  /* v330 (Gestor para cima): carrossel 3D. A rolagem continua a do próprio aparelho (dedo, roda, teclado);
     aqui só se calcula a posição de cada cartão em relação ao centro, e o CSS faz a profundidade. */
  /* v334: se todos os cartões cabem lado a lado, mostra todos de uma vez, em arco leve, e um clique já abre.
     Devolve true nesse modo; o carrossel fica só para quando não cabem. */
  function _vitrine(track, cards) {
    const VAO = 18, n = cards.length, row = track.closest('.at-row'), larg = Math.min(320, Math.floor((track.clientWidth - 24 - VAO * (n - 1)) / n));
    const cabe = larg >= 232 && window.innerWidth > 640;
    if (row.classList.contains('at-cabe') !== cabe) { row.classList.toggle('at-cabe', cabe); track._total = -1; track.scrollLeft = 0; }
    if (!cabe) { track.style.removeProperty('--larg'); return false; }
    track.style.setProperty('--larg', larg + 'px');
    cards.forEach((c, i) => {
      c.style.setProperty('--giro', n > 1 ? ((i - (n - 1) / 2) / ((n - 1) / 2)).toFixed(3) : '0');
      c.classList.remove('is-centro', 'at-longe'); c.style.zIndex = '';
    });
    return true;
  }
  function _posicionar3D(track) {
    const cards = track.querySelectorAll('.at-card'); if (!cards.length || !track.clientWidth) return;
    if (_vitrine(track, cards)) return;
    const passo = cards[1] ? cards[1].offsetLeft - cards[0].offsetLeft : cards[0].offsetWidth, meio = track.scrollLeft + track.clientWidth / 2;
    let perto = 0, menor = Infinity;
    cards.forEach((c, i) => {
      const d = (c.offsetLeft + c.offsetWidth / 2 - meio) / passo, a = Math.abs(d), v = Math.max(-3, Math.min(3, d));
      c.style.setProperty('--d', v.toFixed(3)); c.style.setProperty('--a', Math.min(3, a).toFixed(3));
      c.style.setProperty('--giro', Math.max(-1, Math.min(1, d)).toFixed(3)); c.style.zIndex = String(100 - Math.round(a * 10));
      c.classList.toggle('at-longe', a > 2.6);   /* longe do centro: nem desenha */
      if (a < menor) { menor = a; perto = i; }
    });
    if (track._atual === perto && track._total === cards.length) return;
    track._atual = perto; track._total = cards.length;
    cards.forEach((c, i) => c.classList.toggle('is-centro', i === perto));
    const p = track.closest('.at-stage').parentElement.querySelector('.at-pos3d');
    if (p) p.innerHTML = Array.from(cards, (c, i) => `<i class="${i === perto ? 'on' : ''}"></i>`).join('');
  }
  function _irPara3D(track, i) {
    const cards = track.querySelectorAll('.at-card'), c = cards[(i + cards.length) % cards.length]; if (!c) return;
    track.scrollTo({ left: c.offsetLeft + c.offsetWidth / 2 - track.clientWidth / 2, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }
  function _carrossel3D(hub) {
    if (!_novoVisual()) return;
    if (!hub._3d) {
      hub._3d = true; hub.classList.add('at-3d');
      let noCentro = true;
      hub.addEventListener('pointerdown', e => { const c = e.target.closest('.at-card'); noCentro = !c || c.classList.contains('is-centro') || !!c.closest('.at-cabe'); }, true);
      hub.addEventListener('click', e => {
        const n = e.target.closest('.at-nav-btn'), c = e.target.closest('.at-card');
        if (n) { const t = n.closest('.at-stage').querySelector('.at-track'); e.stopPropagation(); _irPara3D(t, (t._atual || 0) + (Number(n.dataset.dir) || 1)); }
        else if (c && e.detail && !noCentro) {   /* cartão do lado: o toque traz para a frente; o próximo abre */
          e.preventDefault(); e.stopPropagation(); const t = c.closest('.at-track'); _irPara3D(t, Array.from(t.querySelectorAll('.at-card')).indexOf(c));
        }
      }, true);
      hub.addEventListener('focusin', e => { const c = e.target.closest('.at-card'); if (c && !c.closest('.at-cabe') && c.matches(':focus-visible, :has(:focus-visible)')) { const t = c.closest('.at-track'); _irPara3D(t, Array.from(t.querySelectorAll('.at-card')).indexOf(c)); } });
      window.addEventListener('resize', () => { if (_state.aberto) hub.querySelectorAll('.at-track').forEach(_posicionar3D); });
    }
    requestAnimationFrame(() => hub.querySelectorAll('.at-track').forEach(t => {
      if (!t._3d) {
        t._3d = true; let q = 0, fim = 0, dedo = false;
        /* encaixe no centro feito aqui: o do navegador mede o cartão já girado e pularia cartões */
        const encaixa = () => { clearTimeout(fim); fim = setTimeout(() => { if (dedo || t.closest('.at-cabe')) return; const c = t.querySelectorAll('.at-card')[t._atual]; if (c && Math.abs(c.offsetLeft + c.offsetWidth / 2 - t.clientWidth / 2 - t.scrollLeft) > 2) _irPara3D(t, t._atual); }, 110); };
        t.addEventListener('touchstart', () => { dedo = true; }, { passive: true });
        for (const ev of ['touchend', 'touchcancel']) t.addEventListener(ev, () => { dedo = false; encaixa(); }, { passive: true });
        const cs = t.querySelectorAll('.at-card'); if (!_vitrine(t, cs) && cs.length > 2 && !t.scrollLeft) t.scrollLeft = cs[1].offsetLeft + cs[1].offsetWidth / 2 - t.clientWidth / 2;   /* começa com um cartão de cada lado */
        t.addEventListener('scroll', () => { encaixa(); if (!q) q = requestAnimationFrame(() => { q = 0; _posicionar3D(t); }); }, { passive: true });
        const p = document.createElement('div'); p.className = 'at-pos3d'; p.setAttribute('aria-hidden', 'true'); t.closest('.at-stage').after(p);
      }
      t._total = -1; _posicionar3D(t);
    }));
  }

  let _favPullAt = 0;   /* v269: última consulta dos favoritos ao servidor */
  window.openApoioTecnico = function () {
    if (!_podeAbrir()) return;
    if (typeof closeAppMenu === 'function') closeAppMenu();
    _renomearRedes();
    const hub = _criarHub();
    _state.aberto = true;
    _render();
    hub.classList.add('active');
    _carrossel3D(hub);
    document.body.style.overflow = 'hidden';
    if (typeof pushModalHistory === 'function') pushModalHistory('apoio-tecnico');
    /* v269: os favoritos já vêm do aparelho; o servidor só é consultado na 1ª abertura
       e depois no máximo a cada 10 min (antes: /auth/eu completo a cada abertura) */
    if (Date.now() - _favPullAt > 600000) { _favPullAt = Date.now(); _syncFavsPull(); }
  };

  window.addEventListener('online', () => { _syncFavsPull(); });

  window.closeApoioTecnico = function () {
    const hub = document.getElementById('apoio-tecnico-hub');
    _state.aberto = false;
    if (hub) hub.classList.remove('active');
    document.body.style.overflow = '';
  };
})();
