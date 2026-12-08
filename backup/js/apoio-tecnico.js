/* ══════════════════════════════════════════════════════════════
   Apoio Técnico (v187) — Dashboard navegável em carrossel de links
   Visível somente para o Desenvolvedor por enquanto.
   Para adicionar novos grupos ou links, basta incluir em AT_GRUPOS.
   ══════════════════════════════════════════════════════════════ */
(function () {
  const AT_GRUPOS = [
    {
      id: 'rede1',
      nome: 'REDE 1',
      descricao: 'Sistemas de monitoramento, roteamento e topologia da Rede 1',
      itens: [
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
        {
          id: 'critel',
          titulo: 'Critel · Roteadores/Switches',
          subtitulo: 'Acesso e consulta de roteadores e switches Claro/Embratel',
          url: 'http://www-grbs.embratel.net.br/grb/critel_claro/index.php',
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
      ],
    },
    {
      id: 'rede2',
      nome: 'REDE 2',
      descricao: 'Acesso rápido ao SIR, GRB, Critel e SGO na Rede 2',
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
          id: 'sgo-rede2',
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
      ],
    },
    {
      id: 'ferramentas',
      nome: 'FERRAMENTAS',
      descricao: 'Portais operacionais, busca de sites, workflow e mapas',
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
      ],
    },
  ];

  const _state = {
    grupoId: AT_GRUPOS[0].id,
    idx: 0,
    busca: '',
    aberto: false,
  };

  function _podeAbrir() {
    return typeof sirNivel === 'function' && sirNivel() === 'dev';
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

  function _hostDe(url) {
    try {
      const u = new URL(url);
      return u.host + (u.pathname && u.pathname !== '/' ? u.pathname : '');
    } catch (e) {
      return url;
    }
  }

  function _grupoAtual() {
    return AT_GRUPOS.find(g => g.id === _state.grupoId) || AT_GRUPOS[0];
  }

  function _itensVisiveis() {
    const q = _state.busca.trim().toLowerCase();
    const g = _grupoAtual();
    const base = g ? g.itens : [];
    if (!q) return base;
    return base.filter(it =>
      (it.titulo + ' ' + it.subtitulo + ' ' + it.tag + ' ' + it.url).toLowerCase().includes(q)
    );
  }

  function _abrirLink(url) {
    const w = window.open(url, '_blank', 'noopener,noreferrer');
    if (w) w.opener = null;
  }

  function _aplicarAura(hub, item) {
    if (!hub || !item) return;
    hub.style.setProperty('--at-accent', item.accent || '#2563eb');
    hub.style.setProperty('--at-accent-2', item.accent2 || '#14b8a6');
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
            <span class="at-dev-pill">Dev</span>
          </div>
        </div>
        <div class="at-header-right">
          <div class="at-search-wrap">
            <i data-lucide="search"></i>
            <input type="search" id="at-search" class="at-search" placeholder="Filtrar sistemas…" autocomplete="off" aria-label="Filtrar sistemas">
          </div>
        </div>
      </header>
      <main class="at-main">
        <div class="at-groups-bar">
          <div class="at-groups-tabs" id="at-groups-tabs" role="tablist" aria-label="Grupos de links"></div>
          <div class="at-group-meta" id="at-group-meta"></div>
        </div>

        <div class="at-stage">
          <button type="button" class="at-nav-btn at-nav-prev" id="at-prev" aria-label="Anterior">
            <i data-lucide="chevron-left"></i>
          </button>
          <div class="at-track" id="at-track" role="region" aria-label="Carrossel de links"></div>
          <button type="button" class="at-nav-btn at-nav-next" id="at-next" aria-label="Próximo">
            <i data-lucide="chevron-right"></i>
          </button>
        </div>

        <div class="at-dots" id="at-dots" aria-label="Navegação por página"></div>

        <div class="at-spotlight" id="at-spotlight"></div>
      </main>`;

    document.body.appendChild(hub);

    hub.querySelector('#at-btn-back').addEventListener('click', closeApoioTecnico);
    hub.querySelector('#at-prev').addEventListener('click', () => _mover(-1));
    hub.querySelector('#at-next').addEventListener('click', () => _mover(1));
    hub.querySelector('#at-search').addEventListener('input', e => {
      _state.busca = e.target.value || '';
      _state.idx = 0;
      _render();
    });

    /* Navegação por teclado quando o hub está aberto */
    document.addEventListener('keydown', e => {
      if (!_state.aberto) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        closeApoioTecnico();
        return;
      }
      if (document.activeElement && document.activeElement.id === 'at-search') return;
      if (e.key === 'ArrowLeft') { e.preventDefault(); _mover(-1); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); _mover(1); }
      else if (e.key === 'Enter') {
        const itens = _itensVisiveis();
        const cur = itens[_state.idx];
        if (cur) { e.preventDefault(); _abrirLink(cur.url); }
      }
    });

    if (typeof lucide !== 'undefined') {
      lucide.createIcons({ nodes: Array.from(hub.querySelectorAll('[data-lucide]')) });
    }
    return hub;
  }

  function _mover(delta) {
    const itens = _itensVisiveis();
    if (!itens.length) return;
    _state.idx = (_state.idx + delta + itens.length) % itens.length;
    _atualizarFoco(true);
  }

  function _selecionar(index, abrirSeAtivo) {
    const itens = _itensVisiveis();
    if (!itens[index]) return;
    if (abrirSeAtivo && _state.idx === index) {
      _abrirLink(itens[index].url);
      return;
    }
    _state.idx = index;
    _atualizarFoco(true);
  }

  function _atualizarFoco(rolar) {
    const hub = document.getElementById('apoio-tecnico-hub');
    if (!hub) return;
    const itens = _itensVisiveis();
    if (_state.idx >= itens.length) _state.idx = Math.max(0, itens.length - 1);
    const cur = itens[_state.idx];
    const g = _grupoAtual();

    hub.querySelectorAll('.at-card').forEach((el, i) => {
      const ativo = i === _state.idx;
      el.classList.toggle('is-active', ativo);
      el.setAttribute('aria-current', ativo ? 'true' : 'false');
      if (ativo && rolar) {
        el.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
      }
    });

    hub.querySelectorAll('.at-dot').forEach((el, i) => {
      el.classList.toggle('is-active', i === _state.idx);
    });

    const prevBtn = hub.querySelector('#at-prev');
    const nextBtn = hub.querySelector('#at-next');
    if (prevBtn) prevBtn.disabled = itens.length <= 1;
    if (nextBtn) nextBtn.disabled = itens.length <= 1;

    const spot = hub.querySelector('#at-spotlight');
    if (!cur) {
      spot.innerHTML = `<div class="at-spot-info"><span class="at-spot-title">Nenhum sistema encontrado</span><span class="at-spot-url">Tente limpar o filtro de busca.</span></div>`;
      return;
    }

    _aplicarAura(hub, cur);
    spot.innerHTML = `
      <div class="at-spot-info">
        <span class="at-spot-eyebrow">${_esc(g.nome)} · ${_esc(cur.tag)} · ${_state.idx + 1}/${itens.length}</span>
        <h2 class="at-spot-title">${_esc(cur.titulo)}</h2>
        <div class="at-spot-url" title="${_esc(cur.url)}">${_esc(cur.url)}</div>
      </div>
      <div class="at-spot-actions">
        <button type="button" class="at-btn-ghost" id="at-copy-url">
          <i data-lucide="copy"></i>
          <span>Copiar link</span>
        </button>
        <a class="at-btn-primary" href="${_esc(cur.url)}" target="_blank" rel="noopener noreferrer">
          <span>Abrir sistema</span>
          <i data-lucide="external-link"></i>
        </a>
      </div>
      <div class="at-kbd-hint">
        <span><kbd>←</kbd> <kbd>→</kbd> navegar</span>
        <span><kbd>Enter</kbd> abrir</span>
        <span><kbd>Esc</kbd> voltar</span>
      </div>`;

    spot.querySelector('#at-copy-url')?.addEventListener('click', function () {
      const btn = this;
      navigator.clipboard?.writeText(cur.url).then(() => {
        const sp = btn.querySelector('span');
        if (sp) { sp.textContent = 'Copiado!'; setTimeout(() => { sp.textContent = 'Copiar link'; }, 1600); }
      }).catch(() => {});
    });

    if (typeof lucide !== 'undefined') {
      lucide.createIcons({ nodes: Array.from(spot.querySelectorAll('[data-lucide]')) });
    }
  }

  function _ligarTilt3D(card) {
    card.addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse') return;
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      card.style.setProperty('--ry', (px * 8).toFixed(2) + 'deg');
      card.style.setProperty('--rx', (-py * 6).toFixed(2) + 'deg');
    });
    card.addEventListener('pointerleave', () => {
      card.style.setProperty('--rx', '0deg');
      card.style.setProperty('--ry', '0deg');
    });
  }

  function _render() {
    const hub = document.getElementById('apoio-tecnico-hub');
    if (!hub) return;
    const g = _grupoAtual();
    const itens = _itensVisiveis();

    /* Tabs de grupos */
    const tabsEl = hub.querySelector('#at-groups-tabs');
    tabsEl.innerHTML = AT_GRUPOS.map(gr => `
      <button type="button" role="tab" class="at-group-tab ${gr.id === g.id ? 'is-active' : ''}"
              aria-selected="${gr.id === g.id}" data-grupo="${_esc(gr.id)}">
        <span>${_esc(gr.nome)}</span>
        <span class="at-group-count">${gr.itens.length}</span>
      </button>`).join('');
    tabsEl.querySelectorAll('.at-group-tab').forEach(btn => {
      btn.addEventListener('click', () => {
        _state.grupoId = btn.dataset.grupo;
        _state.idx = 0;
        _render();
      });
    });

    hub.querySelector('#at-group-meta').textContent = g ? g.descricao : '';

    /* Cartões do carrossel */
    const track = hub.querySelector('#at-track');
    const dots = hub.querySelector('#at-dots');

    if (!itens.length) {
      track.innerHTML = '<div class="at-empty">Nenhum link corresponde ao filtro digitado.</div>';
      dots.innerHTML = '';
      _atualizarFoco(false);
      return;
    }

    track.innerHTML = itens.map((it, i) => {
      const num = String(i + 1).padStart(2, '0');
      const mediaHtml = (it.mode === 'logo' || it.mode === 'dark-logo')
        ? `<div class="at-card-media ${it.mode === 'dark-logo' ? 'is-dark-logo' : 'is-logo'}">
             <span class="at-card-badge">${_esc(g.nome)}</span>
             <span class="at-card-index">${num}</span>
             <div class="at-logo-plaque"${it.plaqueBg ? ` style="--plaque-bg:${_esc(it.plaqueBg)};"` : ''}><img src="${_esc(it.img)}" alt="${_esc(it.titulo)}" loading="lazy"></div>
           </div>`
        : it.mode === 'emblem'
          ? `<div class="at-card-media is-emblem">
               <span class="at-card-badge">${_esc(g.nome)}</span>
               <span class="at-card-index">${num}</span>
               <div class="at-emblem-plaque">
                 <span class="at-emblem-title">${_esc(it.emblemText || it.titulo)}</span>
                 ${it.emblemSub ? `<span class="at-emblem-sub">${_esc(it.emblemSub)}</span>` : ''}
               </div>
             </div>`
          : `<div class="at-card-media is-cover">
               <span class="at-card-badge">${_esc(g.nome)}</span>
               <span class="at-card-index">${num}</span>
               <img src="${_esc(it.img)}" alt="${_esc(it.titulo)}" loading="lazy">
             </div>`;

      return `
        <article class="at-card" tabindex="0" role="button"
                 aria-label="${_esc(it.titulo)} — ${_esc(it.subtitulo)}"
                 style="--card-accent:${_esc(it.accent)};--card-accent-2:${_esc(it.accent2)};"
                 data-idx="${i}">
          ${mediaHtml}
          <div class="at-card-body">
            <h3 class="at-card-title">${_esc(it.titulo)}</h3>
            <p class="at-card-sub">${_esc(it.subtitulo)}</p>
            <div class="at-card-foot">
              <span class="at-card-host" title="${_esc(it.url)}">${_esc(_hostDe(it.url))}</span>
              <span class="at-card-cta">Acessar ↗</span>
            </div>
          </div>
        </article>`;
    }).join('');

    track.querySelectorAll('.at-card').forEach((card, i) => {
      _ligarTilt3D(card);
      card.addEventListener('click', e => {
        if (e.target.closest('.at-card-cta')) {
          _state.idx = i;
          _atualizarFoco(true);
          _abrirLink(itens[i].url);
          return;
        }
        _selecionar(i, true);
      });
      card.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          _selecionar(i, true);
        }
      });
    });

    dots.innerHTML = itens.map((it, i) =>
      `<button type="button" class="at-dot" aria-label="Ir para ${_esc(it.titulo)}" data-idx="${i}"></button>`
    ).join('');
    dots.querySelectorAll('.at-dot').forEach((d, i) => {
      d.addEventListener('click', () => _selecionar(i, false));
    });

    _atualizarFoco(false);
  }

  window.openApoioTecnico = function () {
    if (!_podeAbrir()) return;
    if (typeof closeAppMenu === 'function') closeAppMenu();
    const hub = _criarHub();
    _state.aberto = true;
    _render();
    hub.classList.add('active');
    document.body.style.overflow = 'hidden';
    if (typeof pushModalHistory === 'function') pushModalHistory('apoio-tecnico');
  };

  window.closeApoioTecnico = function () {
    const hub = document.getElementById('apoio-tecnico-hub');
    _state.aberto = false;
    if (hub) hub.classList.remove('active');
    document.body.style.overflow = '';
  };
})();
