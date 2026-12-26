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
  { id: 'cfg-estatisticas', label: 'Estatísticas', icon: 'chart-column', onclick: 'openEstatisticas()', visible: true, group: 'consulta', minNivel: 'dev' },  /* v346: uso do painel por semana — só Desenvolvedor */
  { id: 'cfg-ots',        label: 'Projeto OTS - FIDERE', icon: 'external-link', onclick: 'openOtsFidere()', visible: true, group: 'consulta', minNivel: 'gestor', parent: 'gestao' },
  { id: 'cfg-escala',     label: 'Escala',     icon: 'calendar-clock', onclick: 'openEscala()', visible: true, group: 'consulta', minNivel: 'apoio' },  /* v157: escala dos técnicos; v380: sai da Gestão e vai para o menu (ao lado de Minhas Áreas), Apoio técnico para cima */
  { id: 'cfg-ops',        label: 'Tratamento OPS', icon: 'activity',   onclick: 'openTratamentoOps()', visible: true, group: 'consulta', minNivel: 'gestor', parent: 'gestao' },  /* v203: dashboard OPS (Gestor para cima) */
  { id: 'cfg-bfm',        label: 'BFM · Fechamentos', icon: 'bar-chart-3', onclick: 'abrirBfmMenu()', visible: true, group: 'consulta', minNivel: 'gestor', parent: 'gestao' },  /* v203: dashboard BFM (Gestor para cima) */
  { id: 'cfg-mapa-calor', label: 'Mapa de Calor', icon: 'flame',       onclick: 'openMapaCalorDash()', visible: true, group: 'consulta', minNivel: 'gestor', parent: 'gestao' },  /* v205: dashboard interativo Mapa de Calor (Gestor para cima) */
  { id: 'cfg-rede-externa', label: 'Gestão Rede Externa', icon: 'external-link', onclick: 'openGestaoRedeExterna()', visible: true, group: 'consulta', minNivel: 'gestor', parent: 'gestao' },  /* v208: link externo Gestão Rede Externa (Gestor para cima) */
  { id: 'cfg-alimentacao', label: 'Alimentação manual', icon: 'file-input', onclick: 'abrirAlimentacao()', visible: true, group: 'util', minNivel: 'gestor', parent: 'dados' },  /* v337: inserir tickets e enviar o CSV do SGO (Gestor para cima) */
  { id: 'cfg-coletor',    label: 'Baixar coletor', icon: 'download', onclick: 'abrirGuiaColetor()', visible: true, group: 'util', minNivel: 'gestor', parent: 'dados' },  /* v331: extensão Coletor SIR, com passo a passo (Gestor para cima) */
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
  { id: 'reveillon', label: 'Virada 2026→2027', color: '#D4AF37', bg: '#C9CED6', dark: false },
  { id: 'dark',      label: 'Escuro',           color: '#E50914', bg: '#141414', dark: true  },
  { id: 'light',     label: 'Claro suave',      color: '#B8252E', bg: '#ECE8E1', dark: false },
  { id: 'claro',     label: 'Claro Telecom',    color: '#D52B1E', bg: '#0A0A0A', dark: true  },   /* v265: liberado por sirClaroLiberado() */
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

/* ── v343: Rede preferencial (Embratel = Rede 1 · NET = Rede 2): onde o SIR e o Critel abrem.
   v345: logo abaixo de Apoio Técnico, com o mesmo seletor do Layout (Painel / Grafana) ── */
const MENU_REDE_HTML = '<div class="menu-layout menu-rede" id="menu-rede"></div>';
function renderMenuRede() {
  const el = document.getElementById('menu-rede'); if (!el) return;
  const at = redePreferencial(), op = (v, n, nome) => `<button type="button" class="menu-layout-seg-opt${at === v ? ' on' : ''}" data-rede="${v}" data-menu-keep-open="true" aria-pressed="${at === v}" aria-label="Rede ${n}, ${nome}" title="Rede ${n} (${nome}): o SIR e o Critel abrem por ela"><span>${n} · ${nome}</span></button>`;
  el.innerHTML = `<div class="menu-layout-seg-wrap"><span class="menu-layout-seg-lbl">Rede</span><div class="menu-layout-seg" role="group" aria-label="Rede preferencial"${at ? '' : ' aria-describedby="menu-rede-dica"'}>${op('embratel', 1, 'Embratel')}${op('net', 2, 'NET')}</div></div>${at ? '' : '<div class="menu-rede-dica" id="menu-rede-dica">Toque na rede que você usa. O SIR e o Critel passam a abrir por ela.</div>'}`;
  el.onclick = e => { const b = e.target.closest('[data-rede]'); if (b) escolherRede(b.dataset.rede); };
}
function escolherRede(v) {
  try { localStorage.setItem(LS_REDE_PREF, v === 'embratel' ? 'embratel' : 'net'); } catch (e) { window._sirIgnora?.(e, 'personalizacao:rede'); }
  document.querySelectorAll('a.sv-desig-link, a[href*="/critel/index.php"]').forEach(a => { a.href = critelNaRede(a.href); });   /* telas do SIR já abertas */
  renderMenuRede();
  document.querySelector(`#menu-rede [data-rede="${redePreferencial()}"]`)?.focus();
  window.sirMoverSeletores?.();   /* desliza a pílula até a rede escolhida (liquid-glass.js) */
}

document.addEventListener('sir-recursos', () => renderToolbarButtons());
function renderToolbarButtons() {
  const container = document.getElementById('header-action-btns');
  if (!container) return;
  const config = loadToolbarConfig().sort((a, b) => a.order - b.order).filter(b => b.visible && _btnPermitido(b))
    .filter(b => b.id !== 'cfg-nodes' || !document.documentElement.classList.contains('rec-netflix'));   /* v370: Endereços fica só no botão do painel; volta ao menu se o Visual Netflix for desligado */

  if (!config.length) { container.innerHTML = MENU_REDE_HTML; renderMenuRede(); return; }

  /* Constrói a barra segmentada agrupada (Minhas Áreas ocupa o lugar de Qualidade em Operação; Qualidade vai para Painel) */
  const gestaoOrdem = ['cfg-relatorios', 'cfg-ots', 'cfg-ops', 'cfg-bfm', 'cfg-mapa-calor', 'cfg-rede-externa'];
  const gestaoBtns = config
    .filter(b => b.parent === 'gestao')
    .sort((a, b) => gestaoOrdem.indexOf(a.id) - gestaoOrdem.indexOf(b.id));
  const qualBtn = config.find(b => b.id === 'cfg-qualidade');
  const opOrdem = ['cfg-apoio-tecnico', 'cfg-areas', 'cfg-escala', 'cfg-nodes', 'cfg-buscador-dev', 'cfg-estatisticas', 'cfg-historico', 'cfg-coletor', 'cfg-alimentacao'];   /* v369: Baixar coletor logo acima da Alimentação manual */
  const mainBtns = [
    ...config.filter(b => b.parent !== 'gestao' && b.parent !== 'dados' && b.id !== 'cfg-qualidade'),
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
  if (!mainBtns.some(b => b.id === 'cfg-apoio-tecnico')) html += MENU_REDE_HTML;   /* Apoio Técnico escondido: a rede fica no topo */
  mainBtns.forEach(btn => {
    const dest = btn.id === 'cfg-apoio-tecnico' ? ' menu-item-destaque' : '';
    if (btn.id === 'cfg-coletor' && window._sirColVelho) { html += btnHtml({ ...btn, label: 'Atualize seu coletor', icon: 'refresh-cw' }, ' menu-col-velho'); return; }   /* v369 */
    html += btnHtml(btn, dest) + (dest ? MENU_REDE_HTML : '');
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
  /* v377: Dados é uma função-mãe: abre com o mouse (e com o toque) e traz Alimentação manual, Baixar coletor e Alimentar off-line */
  const dadosBtns = config.filter(b => b.parent === 'dados');
  const dadosHtml = dadosBtns.map(btn => btn.id === 'cfg-coletor' && window._sirColVelho
    ? btnHtml({ ...btn, label: 'Atualize seu coletor', icon: 'refresh-cw' }, ' menu-gestao-item menu-col-velho')
    : btnHtml(btn, ' menu-gestao-item')).join('');
  if (dadosBtns.length) {
    html += `
      <div class="menu-sec-lbl">Dados</div>
      <div class="menu-gestao-wrap menu-dados-wrap">
        <button type="button" class="tool-group-btn menu-gestao-toggle" id="btn-menu-dados"
                data-menu-keep-open="true" aria-expanded="false" aria-controls="menu-dados-sub"
                title="Dados" aria-label="Dados">
          <i data-lucide="database"></i>
          <span>Dados</span>
          <i data-lucide="chevron-down" class="menu-gestao-chev"></i>
        </button>
        <div class="menu-gestao-sub menu-dados-sub" id="menu-dados-sub" hidden>${dadosHtml}<div id="menu-dados-offline"></div></div>
      </div>`;
  }
  if (qualBtn) html += '<div class="menu-sec-lbl">Painel</div>' + btnHtml(qualBtn, '');
  html += '</div>';

  container.innerHTML = html;
  renderMenuRede();
  container.querySelector('#btn-menu-gestao')?.addEventListener('click', function () { toggleGestaoSubmenu(this); });
  const dadosWrap = container.querySelector('.menu-dados-wrap'), dadosBtn = container.querySelector('#btn-menu-dados');
  if (dadosWrap && dadosBtn) {
    dadosBtn.addEventListener('click', function () { toggleDadosSubmenu(this, true); });
    if (window.matchMedia && matchMedia('(hover: hover) and (pointer: fine)').matches) {   /* com mouse: abre ao passar; no toque, fica no clique */
      dadosWrap.addEventListener('mouseenter', () => toggleDadosSubmenu(dadosBtn, false, true));
      dadosWrap.addEventListener('mouseleave', () => toggleDadosSubmenu(dadosBtn, false, false));
    }
  }
  if (typeof _moverOfflineParaDados === 'function') _moverOfflineParaDados();
  container.closest('.header-actions')?.classList.add('has-tool-areas');
  if (typeof _updateQlIndicators === 'function') _updateQlIndicators();
  if (typeof lucide !== 'undefined')
    lucide.createIcons({ nodes: Array.from(container.querySelectorAll('[data-lucide]')) });
}

/* ── Link externo: Projeto OTS - FIDERE ── */
const OTS_FIDERE_URL = 'https://ots-fidere.pages.dev';
/* v330 (Gestor para cima): BFM e Fidere abrem na tela simples; as telas completas continuam dentro dela */
function abrirBfmMenu() { openGestaoSimples('bfm'); }
function openOtsFidere() {
  if (['gestor', 'gmaster', 'gerencia', 'dev'].includes(sirNivel())) { openGestaoSimples('fidere'); return; }   /* v330 */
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
  }).map(t => t.id === 'light' && typeof window.sirClaroVidro === 'function' && window.sirClaroVidro() ? { ...t, label: 'Claro', color: '#8E95A0', bg: '#E8EBEF' } : t).map(t => `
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

