/* ══════════════════════════════════════════════════════════════
   Dashboard Interativo — Mapa de Calor (Menu Gestão · v205)
   Tela inteira responsiva com mapa Leaflet (pinos + mancha de calor),
   botões de filtro rápidos e avançados, hotspots reincidentes,
   gráficos analíticos clicáveis, tabela CRUD e Relatório em PDF (jsPDF).
   ══════════════════════════════════════════════════════════════ */
(function (global) {
  'use strict';

  const HUB_ID = 'mapa-calor-dash-hub';
  const DIA_MS = 86400000;

  const TK_META = {
    ral:  { nome: 'RAL',       cor: '#ef4444', tone: 'bad'  },
    rec:  { nome: 'REC',       cor: '#3b82f6', tone: 'info' },
    hfc:  { nome: 'HFC',       cor: '#14b8a6', tone: 'ok'   },
    qual: { nome: 'Qualidade', cor: '#8b5cf6', tone: 'warn' },
    avul: { nome: 'Avulso',    cor: '#f59e0b', tone: 'warn' }
  };

  const S = {
    open: false,
    filters: {
      periodo: '60', /* 1 | 7 | 15 | 30 | 60 | 0 */
      tk: '',        /* '' | ral | rec | hfc | qual | avul */
      camada: 'ambos', /* ambos | pinos | calor */
      regiao: '',
      cf: '',
      classe: '',
      autor: '',
      dia: '',
      q: '',
      soRisco: false,
      soEnergia: false,
      soReinc: false
    },
    sort: { key: 'dt', dir: 'desc' },
    page: 1,
    pageSize: 20,
    pdfBusy: false,
    map: null,
    tiles: null,
    heat: null,
    pins: null,
    markerById: new Map(),
    pendingFit: true,
    resizeObs: null,
    themeObs: null
  };

  function G() { return global.SirGestaoDash; }

  function rawMapaItems() {
    try { if (typeof _mp !== 'undefined' && _mp && _mp.itens) return _mp.itens; } catch (e) {}
    try { return typeof SirStore !== 'undefined' ? (SirStore.get('mapaCache') || {}) : {}; } catch (e) { return {}; }
  }

  function regiaoDoCf(cf) {
    if (!cf || typeof REGIONS === 'undefined') return '';
    for (const [rn, cfs] of Object.entries(REGIONS)) {
      if (Object.prototype.hasOwnProperty.call(cfs, cf)) return rn;
    }
    return '';
  }

  function nomeCf(cf) {
    if (!cf) return '';
    return (typeof CF_NAMES !== 'undefined' && CF_NAMES[cf]) ? `${cf} · ${CF_NAMES[cf]}` : cf;
  }

  function evTime(it) {
    return Number(it.dt || it.at || 0);
  }

  function fmtDt(ms) {
    if (!ms) return '—';
    return new Date(ms).toLocaleString('pt-BR', {
      day: '2-digit', month: '2-digit', year: '2-digit', hour: '2-digit', minute: '2-digit'
    }).replace(',', '');
  }

  function diaBr(ms) {
    if (!ms) return '(Sem data)';
    return new Date(ms).toLocaleDateString('pt-BR');
  }

  function allEvents() {
    const out = [];
    for (const [id, it] of Object.entries(rawMapaItems())) {
      if (!it || !Number.isFinite(+it.lat) || !Number.isFinite(+it.lon)) continue;
      const tk = it.tk || String(id).split(':')[0] || 'ral';
      const cf = String(it.cf || '').trim();
      const dt = evTime(it);
      out.push({
        id,
        tk,
        ticket: String(it.ticket || '').trim(),
        desig: String(it.desig || '').trim(),
        cf,
        regiao: regiaoDoCf(cf),
        end: String(it.end || it.achado || '').trim(),
        achado: String(it.achado || '').trim(),
        classe: String(it.classe || '').trim(),
        by: String(it.by || '').trim(),
        lat: +it.lat,
        lon: +it.lon,
        dt,
        at: Number(it.at || dt || 0),
        dia: diaBr(dt)
      });
    }
    return out;
  }

  function clusterList(lista) {
    if (typeof _mpAgrupar === 'function') return _mpAgrupar(lista);
    const grupos = [];
    const perto = (a, b) => {
      const dy = (a.lat - b.lat) * 111320;
      const dx = (a.lon - b.lon) * 111320 * Math.cos(a.lat * Math.PI / 180);
      return dx * dx + dy * dy <= 40 * 40;
    };
    lista.slice().sort((a, b) => (b.dt || 0) - (a.dt || 0)).forEach(x => {
      const g = grupos.find(k => perto(k, x));
      if (g) g.itens.push(x);
      else grupos.push({ lat: x.lat, lon: x.lon, itens: [x] });
    });
    return grupos;
  }

  function baseFiltered(all) {
    const f = S.filters;
    const dias = Number(f.periodo);
    let desde = 0;
    if (dias === 1) {
      const d = new Date(); d.setHours(0, 0, 0, 0);
      desde = d.getTime();
    } else if (dias > 0) {
      desde = Date.now() - dias * DIA_MS;
    }
    const q = f.q.trim().toLowerCase();

    return all.filter(x => {
      if (desde && x.dt < desde) return false;
      if (f.tk && x.tk !== f.tk) return false;
      if (f.regiao && x.regiao !== f.regiao) return false;
      if (f.cf && x.cf !== f.cf) return false;
      if (f.classe) {
        if (f.classe === '-' && x.classe) return false;
        if (f.classe !== '-' && x.classe !== f.classe) return false;
      }
      if (f.autor && (x.by || '(Sem autor)') !== f.autor) return false;
      if (f.dia && x.dia !== f.dia) return false;
      if (f.soRisco && x.classe !== (typeof MAPA_RISCO !== 'undefined' ? MAPA_RISCO : 'ÁREA DE RISCO')) return false;
      if (f.soEnergia && x.classe !== (typeof MAPA_SEM_ENERGIA !== 'undefined' ? MAPA_SEM_ENERGIA : 'SEM ENERGIA')) return false;
      if (q) {
        const hay = [x.ticket, x.desig, x.end, x.achado, x.cf, x.regiao, x.classe, x.by, x.tk].join(' ').toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  function getFilteredData() {
    const all = allEvents();
    let list = baseFiltered(all);
    let grupos = clusterList(list);
    if (S.filters.soReinc) {
      const reincIds = new Set();
      grupos.filter(g => g.itens.length >= 2).forEach(g => g.itens.forEach(x => reincIds.add(x.id)));
      list = list.filter(x => reincIds.has(x.id));
      grupos = clusterList(list);
    }
    const sorted = list.slice();
    const { key, dir } = S.sort;
    const mul = dir === 'desc' ? -1 : 1;
    sorted.sort((a, b) => {
      if (key === 'dt') return (a.dt - b.dt) * mul;
      return String(a[key] || '').localeCompare(String(b[key] || ''), 'pt-BR') * mul;
    });
    return { all, list: sorted, grupos };
  }

  function clearFilters() {
    S.filters.periodo = '60';
    S.filters.tk = '';
    S.filters.regiao = '';
    S.filters.cf = '';
    S.filters.classe = '';
    S.filters.autor = '';
    S.filters.dia = '';
    S.filters.q = '';
    S.filters.soRisco = false;
    S.filters.soEnergia = false;
    S.filters.soReinc = false;
    S.page = 1;
    S.pendingFit = true;
    const qEl = document.getElementById('mc-q');
    if (qEl) qEl.value = '';
    renderAll();
  }

  function syncThemeOnMap() {
    const el = document.getElementById('mc-dash-map');
    if (!el) return;
    const escuro = typeof _mpEscuro === 'function'
      ? _mpEscuro()
      : document.documentElement.getAttribute('data-mode') !== 'light';
    el.classList.toggle('mp-escuro', escuro);
  }

  async function updateMapLayers(list, grupos) {
    const el = document.getElementById('mc-dash-map');
    const emptyEl = document.getElementById('mc-dash-map-empty');
    if (!el) return;

    if (emptyEl) emptyEl.hidden = list.length > 0;
    if (typeof _mpLibs !== 'function' || !(await _mpLibs())) return;
    if (!document.getElementById('mc-dash-map')) return;

    if (!S.map) {
      const centro = typeof MAPA_CENTRO !== 'undefined' ? MAPA_CENTRO : [-22.9, -43.25];
      const maxCalor = typeof MAPA_CALOR_MAX !== 'undefined' ? MAPA_CALOR_MAX : 5;
      S.map = L.map(el, { zoomControl: true, scrollWheelZoom: true, attributionControl: true }).setView(centro, 10);
      S.tiles = (typeof _mpTiles === 'function' ? _mpTiles() : L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19 })).addTo(S.map);
      S.heat = L.heatLayer([], {
        radius: 18, blur: 13, maxZoom: 0, max: maxCalor, minOpacity: 0.20,
        gradient: { 0.15: '#fef3c7', 0.35: '#fde68a', 0.55: '#fbbf24', 0.75: '#f97316', 0.9: '#ef4444', 1: '#dc2626' }
      }).addTo(S.map);
      S.pins = L.layerGroup().addTo(S.map);
      S.map.attributionControl?.setPrefix(false);
      if (typeof ResizeObserver !== 'undefined') {
        S.resizeObs = new ResizeObserver(() => { if (S.map && S.open) S.map.invalidateSize(); });
        S.resizeObs.observe(el);
      }
      syncThemeOnMap();
    }

    const camada = S.filters.camada || 'ambos';
    const toggleLayer = (layer, on) => {
      if (!layer) return;
      if (on && !S.map.hasLayer(layer)) layer.addTo(S.map);
      if (!on && S.map.hasLayer(layer)) S.map.removeLayer(layer);
    };
    toggleLayer(S.heat, camada !== 'pinos');
    toggleLayer(S.pins, camada !== 'calor');

    S.heat.setLatLngs(grupos.map(g => [g.lat, g.lon, g.itens.length]));
    S.pins.clearLayers();
    S.markerById.clear();

    const riscoLbl = typeof MAPA_RISCO !== 'undefined' ? MAPA_RISCO : 'ÁREA DE RISCO';
    const energLbl = typeof MAPA_SEM_ENERGIA !== 'undefined' ? MAPA_SEM_ENERGIA : 'SEM ENERGIA';

    grupos.forEach(g => {
      const tipos = new Set(g.itens.map(x => x.tk));
      const tk = tipos.size > 1 ? 'mix' : ([...tipos][0] || 'ral');
      const risco = g.itens.some(x => x.classe === riscoLbl);
      const semEnergia = !risco && g.itens.some(x => x.classe === energLbl);
      const icone = risco && typeof _mpIconeRisco === 'function'
        ? _mpIconeRisco(g.itens.length)
        : semEnergia && typeof _mpIconeSemEnergia === 'function'
          ? _mpIconeSemEnergia(g.itens.length)
          : typeof _mpIcone === 'function'
            ? _mpIcone(tk, g.itens.length)
            : undefined;
      const m = L.marker([g.lat, g.lon], {
        ...(icone ? { icon: icone } : {}),
        keyboard: true,
        zIndexOffset: risco ? 1000 : semEnergia ? 900 : 0,
        title: (g.itens.length > 1 ? `${g.itens.length} eventos neste local` : `${(g.itens[0].tk || 'ral').toUpperCase()} ${g.itens[0].ticket}`)
      });
      if (typeof _mpPopupHTML === 'function') m.bindPopup(_mpPopupHTML(g), { maxWidth: 310 });
      m._mcIds = g.itens.map(x => x.id);
      g.itens.forEach(x => S.markerById.set(x.id, m));
      S.pins.addLayer(m);
    });

    setTimeout(() => {
      if (!S.map || !S.open) return;
      S.map.invalidateSize();
      if (S.pendingFit && list.length) {
        const b = L.latLngBounds(list.map(x => [x.lat, x.lon]));
        S.map.fitBounds(b.pad(0.22), { maxZoom: 15 });
        S.pendingFit = false;
      }
    }, 50);
  }

  function focusOnCoords(lat, lon, id) {
    if (!S.map) return;
    if (S.filters.camada === 'calor') {
      S.filters.camada = 'ambos';
      renderFilters();
      if (S.pins && !S.map.hasLayer(S.pins)) S.pins.addTo(S.map);
    }
    document.getElementById('mc-map-card')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    S.map.setView([lat, lon], 16, { animate: true });
    if (id && S.markerById.has(id)) {
      S.markerById.get(id).openPopup();
    } else if (S.pins) {
      S.pins.eachLayer(m => {
        const p = m.getLatLng();
        if (Math.abs(p.lat - lat) < 0.0004 && Math.abs(p.lng - lon) < 0.0004) m.openPopup();
      });
    }
  }

  /* v293 (parte 9): na BACKUP com o React pronto, as áreas do painel são do React (react/src/MapaDash.jsx) */
  function _mcReact() { return typeof SIR_IS_BACKUP !== 'undefined' && SIR_IS_BACKUP && !!global.SirReact && typeof global.SirReact.montarDashMapa === 'function'; }
  function _mcDias(list) {
    const byDay = new Map();
    const riscoLbl = typeof MAPA_RISCO !== 'undefined' ? MAPA_RISCO : 'ÁREA DE RISCO';
    const energLbl = typeof MAPA_SEM_ENERGIA !== 'undefined' ? MAPA_SEM_ENERGIA : 'SEM ENERGIA';
    list.forEach(x => {
      const cur = byDay.get(x.dia) || { dia: x.dia, ms: x.dt, total: 0, crit: 0 };
      cur.total++;
      if (x.classe === riscoLbl || x.classe === energLbl) cur.crit++;
      cur.ms = Math.min(cur.ms, x.dt || cur.ms);
      byDay.set(x.dia, cur);
    });
    return Array.from(byDay.values()).sort((a, b) => a.ms - b.ms).slice(-18);
  }
  /* cartão de barras para o React: mesmos campos de renderBarCard, com as cores já calculadas */
  function _mcCartao(cfg) {
    const items = (cfg.items || []).slice(0, cfg.maxItems || 10);
    return Object.assign({}, cfg, { cores: items.map(it => cfg.colorFn ? cfg.colorFn(it.key, it) : 'var(--gd-accent)'), colorFn: undefined });
  }

  function renderDailySvg(list) {
    const esc = G().esc;
    const byDay = new Map();
    const riscoLbl = typeof MAPA_RISCO !== 'undefined' ? MAPA_RISCO : 'ÁREA DE RISCO';
    const energLbl = typeof MAPA_SEM_ENERGIA !== 'undefined' ? MAPA_SEM_ENERGIA : 'SEM ENERGIA';
    list.forEach(x => {
      const cur = byDay.get(x.dia) || { dia: x.dia, ms: x.dt, total: 0, crit: 0 };
      cur.total++;
      if (x.classe === riscoLbl || x.classe === energLbl) cur.crit++;
      cur.ms = Math.min(cur.ms, x.dt || cur.ms);
      byDay.set(x.dia, cur);
    });
    const days = Array.from(byDay.values()).sort((a, b) => a.ms - b.ms).slice(-18);
    if (!days.length) {
      return `<section class="gd-card"><div class="gd-card-head"><h3 class="gd-card-title">Evolução Diária</h3></div><div class="gd-muted" style="font-size:0.78rem;padding:20px 4px">Sem eventos no recorte atual.</div></section>`;
    }
    const W = 520, H = 205, padL = 26, padR = 12, padT = 18, padB = 34;
    const maxV = Math.max(1, ...days.map(d => d.total));
    const slotW = (W - padL - padR) / days.length;
    const barW = Math.min(32, Math.max(12, slotW * 0.62));
    const plotH = H - padT - padB;
    const step = Math.max(1, Math.ceil(days.length / 9));

    const bars = days.map((d, i) => {
      const x = padL + i * slotW + (slotW - barW) / 2;
      const h = (d.total / maxV) * plotH;
      const y = padT + plotH - h;
      const hc = (d.crit / maxV) * plotH;
      const sel = S.filters.dia === d.dia;
      const showLbl = i % step === 0 || i === days.length - 1;
      return `<g class="gd-svg-pt" data-mc-dia="${esc(d.dia)}">
        <title>${esc(d.dia)}: ${d.total} evento(s)${d.crit ? ` (${d.crit} Risco/Energia)` : ''}</title>
        <rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${barW.toFixed(1)}" height="${Math.max(2, h).toFixed(1)}" rx="4"
          fill="${sel ? '#38bdf8' : '#f97316'}" fill-opacity="${sel ? '1' : '0.84'}" stroke="${sel ? '#fff' : 'none'}" stroke-width="1.5" />
        ${d.crit ? `<rect x="${x.toFixed(1)}" y="${(padT + plotH - hc).toFixed(1)}" width="${barW.toFixed(1)}" height="${Math.max(2, hc).toFixed(1)}" rx="3" fill="#ef4444" fill-opacity="0.95" />` : ''}
        <text x="${(x + barW / 2).toFixed(1)}" y="${Math.max(11, y - 4).toFixed(1)}" text-anchor="middle" fill="currentColor" font-size="9.5" font-weight="700">${d.total}</text>
        ${showLbl ? `<text x="${(x + barW / 2).toFixed(1)}" y="${H - 12}" text-anchor="middle" fill="currentColor" opacity="0.72" font-size="9">${esc(d.dia.slice(0, 5))}</text>` : ''}
      </g>`;
    }).join('');

    return `<section class="gd-card">
      <div class="gd-card-head">
        <h3 class="gd-card-title">Evolução Diária</h3>
        <span class="gd-card-hint">Clique na barra para filtrar o dia · vermelho = Risco/Sem Energia</span>
      </div>
      <div class="gd-svg-wrap">
        <svg class="gd-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Evolução diária dos eventos do mapa de calor">
          <line x1="${padL}" y1="${padT + plotH}" x2="${W - padR}" y2="${padT + plotH}" stroke="rgba(148,163,184,0.3)" />
          ${bars}
        </svg>
      </div>
    </section>`;
  }

  function renderFilters(all) {
    const slot = document.getElementById('mc-filters-slot');
    if (!slot) return;
    const esc = G().esc;
    const f = S.filters;

    const periodos = [['1', 'Hoje'], ['7', '7 dias'], ['15', '15 dias'], ['30', '30 dias'], ['60', '60 dias'], ['0', 'Todos']];
    const tipos = [['', 'Todos'], ['ral', 'RAL'], ['rec', 'REC'], ['hfc', 'HFC'], ['qual', 'Qualidade'], ['avul', 'Avulso']];
    const camadas = [['ambos', 'Ambos'], ['pinos', 'Pinos'], ['calor', 'Mancha']];

    const regioesOpts = typeof REGIONS !== 'undefined' ? Object.keys(REGIONS) : [];
    const cfHtml = typeof REGIONS !== 'undefined'
      ? Object.entries(REGIONS)
          .filter(([rn]) => !f.regiao || rn === f.regiao)
          .map(([rn, cfs]) => `<optgroup label="${esc(rn)}">${Object.keys(cfs).map(cf => `<option value="${esc(cf)}"${f.cf === cf ? ' selected' : ''}>${esc(nomeCf(cf))}</option>`).join('')}</optgroup>`)
          .join('')
      : G().uniqueVals(all, 'cf').map(cf => `<option value="${esc(cf)}"${f.cf === cf ? ' selected' : ''}>${esc(cf)}</option>`).join('');

    const classesLista = typeof MAPA_CLASSES !== 'undefined' ? MAPA_CLASSES : G().uniqueVals(all, 'classe');
    const autoresLista = Array.from(new Set((all || []).map(x => x.by || '(Sem autor)'))).sort((a, b) => a.localeCompare(b, 'pt-BR'));

    const chips = [];
    if (f.periodo !== '60') chips.push(['periodo', 'Período', f.periodo === '0' ? 'Todos' : (f.periodo === '1' ? 'Hoje' : f.periodo + 'd')]);
    if (f.tk) chips.push(['tk', 'Tipo', (TK_META[f.tk]?.nome || f.tk.toUpperCase())]);
    if (f.regiao) chips.push(['regiao', 'Região', f.regiao]);
    if (f.cf) chips.push(['cf', 'CF', f.cf]);
    if (f.classe) chips.push(['classe', 'Classificação', f.classe === '-' ? 'Sem classificação' : f.classe]);
    if (f.autor) chips.push(['autor', 'Marcado por', f.autor]);
    if (f.dia) chips.push(['dia', 'Data', f.dia]);
    if (f.q) chips.push(['q', 'Busca', f.q]);
    if (f.soRisco) chips.push(['soRisco', 'Atalho', 'Área de Risco']);
    if (f.soEnergia) chips.push(['soEnergia', 'Atalho', 'Sem Energia']);
    if (f.soReinc) chips.push(['soReinc', 'Atalho', 'Reincidentes ≥ 2']);

    if (_mcReact()) {
      global.SirReact.montarDashMapa('filtros', slot, {
        f, periodos, tipos, camadas, regioes: regioesOpts, classes: classesLista, autores: autoresLista, chips,
        cfs: typeof REGIONS !== 'undefined'
          ? { grupos: Object.entries(REGIONS).filter(([rn]) => !f.regiao || rn === f.regiao).map(([rn, cfs]) => [rn, Object.keys(cfs).map(cf => [cf, nomeCf(cf)])]) }
          : { soltos: G().uniqueVals(all, 'cf') },
      });
      return;
    }
    slot.innerHTML = `<div class="mc-quick-bar">
        <div class="mc-seg-group" role="group" aria-label="Filtro de período">
          <span class="mc-seg-lbl">Período</span>
          ${periodos.map(([v, lbl]) => `<button type="button" class="mc-fbtn${f.periodo === v ? ' is-on' : ''}" aria-pressed="${f.periodo === v}" data-mc-per="${v}">${lbl}</button>`).join('')}
        </div>
        <div class="mc-seg-group" role="group" aria-label="Filtro por tipo">
          <span class="mc-seg-lbl">Tipo</span>
          ${tipos.map(([v, lbl]) => `<button type="button" class="mc-fbtn${f.tk === v ? ' is-on' : ''}" aria-pressed="${f.tk === v}" data-mc-tk="${v}">${lbl}</button>`).join('')}
        </div>
        <div class="mc-seg-group" role="group" aria-label="Camadas do mapa">
          <span class="mc-seg-lbl">Camada</span>
          ${camadas.map(([v, lbl]) => `<button type="button" class="mc-fbtn${f.camada === v ? ' is-on' : ''}" aria-pressed="${f.camada === v}" data-mc-camada="${v}">${lbl}</button>`).join('')}
        </div>
        <div class="mc-seg-group" role="group" aria-label="Atalhos críticos">
          <button type="button" class="mc-fbtn mc-fbtn--warn${f.soRisco ? ' is-on' : ''}" aria-pressed="${f.soRisco}" data-mc-toggle="soRisco">⚠ Área de Risco</button>
          <button type="button" class="mc-fbtn mc-fbtn--warn${f.soEnergia ? ' is-on' : ''}" aria-pressed="${f.soEnergia}" data-mc-toggle="soEnergia">⚡ Sem Energia</button>
          <button type="button" class="mc-fbtn mc-fbtn--bad${f.soReinc ? ' is-on' : ''}" aria-pressed="${f.soReinc}" data-mc-toggle="soReinc">🔁 Reincidentes (≥2)</button>
        </div>
      </div>
      <div class="gd-filter-grid">
        <div class="gd-field-mini">
          <label for="mc-flt-regiao">Região</label>
          <select id="mc-flt-regiao" class="gd-select" data-mc-sel="regiao">
            <option value="">Todas regiões</option>
            ${regioesOpts.map(rn => `<option value="${esc(rn)}"${f.regiao === rn ? ' selected' : ''}>${esc(rn)}</option>`).join('')}
          </select>
        </div>
        <div class="gd-field-mini">
          <label for="mc-flt-cf">CF</label>
          <select id="mc-flt-cf" class="gd-select" data-mc-sel="cf">
            <option value="">Todos os CFs</option>
            ${cfHtml}
          </select>
        </div>
        <div class="gd-field-mini">
          <label for="mc-flt-classe">Classificação</label>
          <select id="mc-flt-classe" class="gd-select" data-mc-sel="classe">
            <option value="">Todas</option>
            ${classesLista.map(c => `<option value="${esc(c)}"${f.classe === c ? ' selected' : ''}>${esc(c)}</option>`).join('')}
            <option value="-"${f.classe === '-' ? ' selected' : ''}>Sem classificação</option>
          </select>
        </div>
        <div class="gd-field-mini">
          <label for="mc-flt-autor">Marcado por</label>
          <select id="mc-flt-autor" class="gd-select" data-mc-sel="autor">
            <option value="">Todos</option>
            ${autoresLista.map(a => `<option value="${esc(a)}"${f.autor === a ? ' selected' : ''}>${esc(a)}</option>`).join('')}
          </select>
        </div>
      </div>
      ${chips.length ? `<div class="gd-active-chips">
        ${chips.map(([k, lbl, val]) => `<button type="button" class="gd-chip" data-mc-clear-key="${k}">${lbl}: <strong>${esc(val)}</strong> ✕</button>`).join('')}
        <button type="button" class="gd-chip gd-chip-clear" data-mc-act="clear-filters">Limpar filtros</button>
      </div>` : ''}`;
  }

  function renderKpisAndAnalytics(data) {
    const { all, list, grupos } = data;
    const esc = G().esc;
    const f = S.filters;
    const riscoLbl = typeof MAPA_RISCO !== 'undefined' ? MAPA_RISCO : 'ÁREA DE RISCO';
    const energLbl = typeof MAPA_SEM_ENERGIA !== 'undefined' ? MAPA_SEM_ENERGIA : 'SEM ENERGIA';

    const hotspots = grupos.filter(g => g.itens.length >= 2).sort((a, b) => b.itens.length - a.itens.length);
    const nRisco = list.filter(x => x.classe === riscoLbl).length;
    const nEnerg = list.filter(x => x.classe === energLbl).length;
    const cfsUnicos = new Set(list.map(x => x.cf).filter(Boolean));
    const topCf = G().countBy(list.filter(x => x.cf), x => x.cf)[0];
    const topClasse = G().countBy(list.filter(x => x.classe), x => x.classe)[0];
    const resumo = typeof _mpResumoTipos === 'function' ? _mpResumoTipos(list) : `${list.length} eventos`;

    const kpiSlot = document.getElementById('mc-kpis-slot');
    const R = _mcReact();
    if (kpiSlot && R) global.SirReact.montarDashMapa('kpis', kpiSlot, { k: {
      n: list.length, total: all.length, resumo, focos: hotspots.length, maiorFoco: hotspots.length ? hotspots[0].itens.length : 0,
      nRisco, nEnerg, cfs: cfsUnicos.size, topCf, topClasse, classe: f.classe, soReinc: !!f.soReinc, soRisco: !!f.soRisco, soEnergia: !!f.soEnergia,
    } });
    else if (kpiSlot) {
      kpiSlot.innerHTML = `<section class="gd-kpis">
        <button type="button" class="gd-kpi" style="--kpi-color:#f97316" data-mc-act="clear-filters">
          <div class="gd-kpi-lbl">Eventos no Recorte</div>
          <div class="gd-kpi-val">${list.length} <span style="font-size:0.85rem;opacity:.6">/ ${all.length}</span></div>
          <div class="gd-kpi-sub">${esc(resumo)}</div>
        </button>
        <button type="button" class="gd-kpi${f.soReinc ? ' is-filtered' : ''}" style="--kpi-color:#ef4444" data-mc-toggle="soReinc">
          <div class="gd-kpi-lbl">Locais Reincidentes</div>
          <div class="gd-kpi-val">${hotspots.length}</div>
          <div class="gd-kpi-sub">${hotspots.length ? `Maior foco: ${hotspots[0].itens.length} eventos` : 'Nenhum ponto ≥ 2 eventos'}</div>
        </button>
        <button type="button" class="gd-kpi${f.soRisco ? ' is-filtered' : ''}" style="--kpi-color:#facc15" data-mc-toggle="soRisco">
          <div class="gd-kpi-lbl">Área de Risco</div>
          <div class="gd-kpi-val">${nRisco}</div>
          <div class="gd-kpi-sub">Alerta crítico no mapa</div>
        </button>
        <button type="button" class="gd-kpi${f.soEnergia ? ' is-filtered' : ''}" style="--kpi-color:#f59e0b" data-mc-toggle="soEnergia">
          <div class="gd-kpi-lbl">Sem Energia</div>
          <div class="gd-kpi-val">${nEnerg}</div>
          <div class="gd-kpi-sub">Ocorrências de energia</div>
        </button>
        <div class="gd-kpi" style="--kpi-color:#38bdf8;cursor:default">
          <div class="gd-kpi-lbl">CFs Impactados</div>
          <div class="gd-kpi-val">${cfsUnicos.size}</div>
          <div class="gd-kpi-sub">${topCf ? `Líder: CF ${esc(topCf.key)} (${topCf.count})` : 'Sem CF associado'}</div>
        </div>
        <button type="button" class="gd-kpi${topClasse && f.classe === topClasse.key ? ' is-filtered' : ''}" style="--kpi-color:#14b8a6"
          ${topClasse ? `data-filter-key="classe" data-filter-val="${esc(topClasse.key)}"` : 'disabled'}>
          <div class="gd-kpi-lbl">Classificação Líder</div>
          <div class="gd-kpi-val" style="font-size:1.05rem;line-height:1.25">${esc(topClasse ? topClasse.key : '—')}</div>
          <div class="gd-kpi-sub">${topClasse ? `${topClasse.count} ocorrência(s)` : 'Sem classificação'}</div>
        </button>
      </section>`;
    }

    const mapFoot = document.getElementById('mc-map-foot-info');
    if (mapFoot) {
      mapFoot.textContent = `${list.length} evento(s) em ${grupos.length} local(is) · ${resumo}`;
    }

    const hotSlot = document.getElementById('mc-hotspots-slot');
    if (hotSlot && R) {
      const rankList = hotspots.length ? hotspots : grupos.slice().sort((a, b) => b.itens.length - a.itens.length || (b.itens[0].dt || 0) - (a.itens[0].dt || 0)).slice(0, 10);
      global.SirReact.montarDashMapa('hotspots', hotSlot, {
        temFocos: !!hotspots.length, nFocos: hotspots.length,
        itens: rankList.slice(0, 20).map(g => {
          const first = g.itens[0];
          const cls = G().uniqueVals(g.itens.filter(x => x.classe), 'classe').slice(0, 2).join(', ');
          const cfs = G().uniqueVals(g.itens.filter(x => x.cf), 'cf').join(', ');
          const res = typeof _mpResumoTipos === 'function' ? _mpResumoTipos(g.itens) : `${g.itens.length} ev.`;
          return { id: first.id, lat: g.lat, lon: g.lon, n: g.itens.length, end: first.end || first.achado || `${g.lat.toFixed(4)}, ${g.lon.toFixed(4)}`,
            linha: `${res}${cfs ? ` · CF ${cfs}` : ''}${cls ? ` · ${cls}` : ''}` };
        }),
      });
    } else if (hotSlot) {
      const rankList = hotspots.length ? hotspots : grupos.slice().sort((a, b) => b.itens.length - a.itens.length || (b.itens[0].dt || 0) - (a.itens[0].dt || 0)).slice(0, 10);
      hotSlot.innerHTML = `<section class="gd-card mc-hotspots-card">
        <div class="gd-card-head">
          <h3 class="gd-card-title">${hotspots.length ? 'Pontos Reincidentes (≤ 40 m)' : 'Locais Recentes no Mapa'}</h3>
          <span class="gd-card-hint">${hotspots.length ? `${hotspots.length} foco(s) ≥ 2` : 'Clique para focar no mapa'}</span>
        </div>
        <div class="mc-hotspots-list">
          ${rankList.length ? rankList.slice(0, 20).map(g => {
            const first = g.itens[0];
            const end = first.end || first.achado || `${g.lat.toFixed(4)}, ${g.lon.toFixed(4)}`;
            const cls = G().uniqueVals(g.itens.filter(x => x.classe), 'classe').slice(0, 2).join(', ');
            const cfs = G().uniqueVals(g.itens.filter(x => x.cf), 'cf').join(', ');
            const res = typeof _mpResumoTipos === 'function' ? _mpResumoTipos(g.itens) : `${g.itens.length} ev.`;
            return `<button type="button" class="mc-hotspot-item" data-mc-focus-lat="${g.lat}" data-mc-focus-lon="${g.lon}" data-mc-focus-id="${esc(first.id)}">
              <div class="mc-hotspot-rank">${g.itens.length}</div>
              <div style="min-width:0;flex:1">
                <div style="font-weight:700;font-size:0.78rem;overflow:hidden;text-overflow:ellipsis;white-space:nowrap" title="${esc(end)}">${esc(end)}</div>
                <div class="gd-muted" style="font-size:0.7rem;margin-top:2px">${esc(res)}${cfs ? ` · CF ${esc(cfs)}` : ''}${cls ? ` · ${esc(cls)}` : ''}</div>
              </div>
            </button>`;
          }).join('') : '<div class="gd-muted" style="font-size:0.78rem;padding:12px 4px">Nenhum local encontrado com os filtros atuais.</div>'}
        </div>
      </section>`;
    }

    const chartsSlot = document.getElementById('mc-charts-slot');
    if (chartsSlot && R) {
      global.SirReact.montarDashMapa('graficos', chartsSlot, { dias: _mcDias(list), diaSel: S.filters.dia, cartoes: [
        _mcCartao({ title: 'Por Classificação', hint: 'Clique para filtrar', items: G().countBy(list, x => x.classe || '(Sem classificação)'),
          filterKey: 'classe', activeVal: f.classe === '-' ? '(Sem classificação)' : f.classe, totalRef: list.length, maxItems: 9,
          colorFn: k => k === riscoLbl ? '#facc15' : k === energLbl ? '#f59e0b' : '#f97316' }),
        _mcCartao({ title: 'Por CF / Área', hint: 'Clique para filtrar', items: G().countBy(list, x => x.cf || '(Sem CF)'),
          filterKey: 'cf', activeVal: f.cf, totalRef: list.length, maxItems: 9, colorFn: () => '#38bdf8' }),
        _mcCartao({ title: 'Por Tipo de Evento', hint: 'RAL / REC / HFC / Qualidade / Avulso',
          items: G().countBy(list, x => TK_META[x.tk]?.nome || x.tk.toUpperCase()),
          filterKey: 'tkLabel', activeVal: f.tk ? (TK_META[f.tk]?.nome || '') : '', totalRef: list.length,
          colorFn: k => { const found = Object.values(TK_META).find(m => m.nome === k); return found ? found.cor : '#f97316'; } }),
      ] });
    } else if (chartsSlot) {
      chartsSlot.innerHTML = `<section class="gd-charts-grid">
        ${renderDailySvg(list)}
        ${G().renderBarCard({
          title: 'Por Classificação', hint: 'Clique para filtrar',
          items: G().countBy(list, x => x.classe || '(Sem classificação)'),
          filterKey: 'classe', activeVal: f.classe === '-' ? '(Sem classificação)' : f.classe,
          totalRef: list.length, maxItems: 9,
          colorFn: k => k === riscoLbl ? '#facc15' : k === energLbl ? '#f59e0b' : '#f97316'
        })}
        ${G().renderBarCard({
          title: 'Por CF / Área', hint: 'Clique para filtrar',
          items: G().countBy(list, x => x.cf || '(Sem CF)'),
          filterKey: 'cf', activeVal: f.cf,
          totalRef: list.length, maxItems: 9, colorFn: () => '#38bdf8'
        })}
        ${G().renderBarCard({
          title: 'Por Tipo de Evento', hint: 'RAL / REC / HFC / Qualidade / Avulso',
          items: G().countBy(list, x => TK_META[x.tk]?.nome || x.tk.toUpperCase()),
          filterKey: 'tkLabel', activeVal: f.tk ? (TK_META[f.tk]?.nome || '') : '',
          totalRef: list.length,
          colorFn: k => {
            const found = Object.values(TK_META).find(m => m.nome === k);
            return found ? found.cor : '#f97316';
          }
        })}
      </section>`;
    }
  }

  function renderTable(list) {
    const slot = document.getElementById('mc-table-slot');
    if (!slot) return;
    const esc = G().esc;
    const totalPages = Math.max(1, Math.ceil(list.length / S.pageSize));
    if (S.page > totalPages) S.page = totalPages;
    const start = (S.page - 1) * S.pageSize;
    const slice = list.slice(start, start + S.pageSize);
    const arrow = k => S.sort.key === k ? (S.sort.dir === 'asc' ? ' ↑' : ' ↓') : '';
    const th = (k, lbl) => `<th data-sort-key="${k}" class="${S.sort.key === k ? 'is-sorted' : ''}">${esc(lbl)}${arrow(k)}</th>`;

    const riscoLbl = typeof MAPA_RISCO !== 'undefined' ? MAPA_RISCO : 'ÁREA DE RISCO';
    const energLbl = typeof MAPA_SEM_ENERGIA !== 'undefined' ? MAPA_SEM_ENERGIA : 'SEM ENERGIA';

    if (_mcReact()) {
      global.SirReact.montarDashMapa('tabela', slot, {
        total: list.length, pagina: S.page, paginas: totalPages, inicio: start, ordem: S.sort, tamanho: S.pageSize,
        linhas: slice.map(x => {
          const meta = TK_META[x.tk] || { nome: x.tk.toUpperCase(), tone: 'muted' };
          return { id: x.id, tom: meta.tone, tipoNome: meta.nome, ticket: x.ticket, desig: x.desig, cf: x.cf, regiao: x.regiao, classe: x.classe,
            tomClasse: x.classe === riscoLbl || x.classe === energLbl ? 'bad' : (x.classe ? 'warn' : 'muted'),
            end: x.end, coords: `${x.lat.toFixed(5)}, ${x.lon.toFixed(5)}`, data: fmtDt(x.dt), by: x.by, lat: x.lat, lon: x.lon,
            mapUrl: `https://maps.google.com/?q=${encodeURIComponent(x.lat + ',' + x.lon)}` };
        }),
      });
      return;
    }
    const trs = slice.length ? slice.map(x => {
      const meta = TK_META[x.tk] || { nome: x.tk.toUpperCase(), tone: 'muted' };
      const clsTone = x.classe === riscoLbl || x.classe === energLbl ? 'bad' : (x.classe ? 'warn' : 'muted');
      const mapUrl = `https://maps.google.com/?q=${encodeURIComponent(x.lat + ',' + x.lon)}`;
      return `<tr>
        <td><span class="gd-pill gd-pill--${meta.tone}">${esc(meta.nome)}</span></td>
        <td>
          <div style="font-weight:700">${esc(x.ticket || '—')}</div>
          ${x.desig ? `<div class="gd-muted gd-ellipsis" title="${esc(x.desig)}">${esc(x.desig)}</div>` : ''}
        </td>
        <td>
          <div>${x.cf ? 'CF ' + esc(x.cf) : '—'}</div>
          ${x.regiao ? `<div class="gd-muted">${esc(x.regiao)}</div>` : ''}
        </td>
        <td>${x.classe ? `<span class="gd-pill gd-pill--${clsTone}">${esc(x.classe)}</span>` : '<span class="gd-muted">—</span>'}</td>
        <td>
          <div class="gd-ellipsis" title="${esc(x.end)}">${esc(x.end || '—')}</div>
          <div class="gd-muted gd-mono">${x.lat.toFixed(5)}, ${x.lon.toFixed(5)}</div>
        </td>
        <td class="gd-mono">${esc(fmtDt(x.dt))}</td>
        <td>${esc(x.by || '—')}</td>
        <td>
          <div class="gd-row-actions">
            <button type="button" class="gd-icon-btn" data-mc-focus-lat="${x.lat}" data-mc-focus-lon="${x.lon}" data-mc-focus-id="${esc(x.id)}" title="Focar no mapa"><i data-lucide="locate-fixed"></i></button>
            <a class="gd-icon-btn" href="${mapUrl}" target="_blank" rel="noopener" title="Abrir no Google Maps"><i data-lucide="map-pin"></i></a>
            <button type="button" class="gd-icon-btn" data-mc-edit="${esc(x.id)}" title="Editar no mapa"><i data-lucide="pencil"></i></button>
            <button type="button" class="gd-icon-btn gd-icon-btn--del" data-mc-del="${esc(x.id)}" title="Remover do mapa"><i data-lucide="trash-2"></i></button>
          </div>
        </td>
      </tr>`;
    }).join('') : `<tr><td colspan="8" style="text-align:center;padding:28px" class="gd-muted">Nenhum evento coletado corresponde aos filtros atuais.</td></tr>`;

    slot.innerHTML = `<section class="gd-table-card">
      <div class="gd-table-toolbar">
        <div class="gd-table-info">Exibindo <strong>${list.length}</strong> eventos do mapa de calor (pág. ${S.page}/${totalPages})</div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <button type="button" class="gd-btn gd-btn--primary" data-mc-act="new"><i data-lucide="plus"></i>Novo Evento</button>
          <button type="button" class="gd-btn" data-mc-act="csv"><i data-lucide="download"></i>Exportar CSV</button>
          <button type="button" class="gd-btn" data-mc-act="pdf"><i data-lucide="file-down"></i>Relatório PDF</button>
        </div>
      </div>
      <div class="gd-table-scroll">
        <table class="gd-table">
          <thead><tr>
            ${th('tk', 'Tipo')}
            ${th('ticket', 'Ticket / Descrição')}
            ${th('cf', 'CF / Região')}
            ${th('classe', 'Classificação')}
            ${th('end', 'Endereço')}
            ${th('dt', 'Data')}
            ${th('by', 'Marcado por')}
            <th>Ações</th>
          </tr></thead>
          <tbody>${trs}</tbody>
        </table>
      </div>
      <div class="gd-pager">
        <span>Mostrando ${list.length ? start + 1 : 0}–${Math.min(start + S.pageSize, list.length)} de ${list.length}</span>
        <div class="gd-pager-btns">
          <button type="button" class="gd-btn" data-mc-page="${S.page - 1}" ${S.page <= 1 ? 'disabled' : ''}>Anterior</button>
          <button type="button" class="gd-btn" data-mc-page="${S.page + 1}" ${S.page >= totalPages ? 'disabled' : ''}>Próxima</button>
        </div>
      </div>
    </section>`;
  }

  function renderAll() {
    if (!S.open) return;
    const data = getFilteredData();
    renderFilters(data.all);
    renderKpisAndAnalytics(data);
    renderTable(data.list);
    updateMapLayers(data.list, data.grupos);
    G().lucideRefresh(document.getElementById(HUB_ID));
  }

  /* ── Carregamento de jsPDF + geração do Relatório em PDF ── */
  function loadJsPdf() {
    if (global.jspdf && global.jspdf.jsPDF) return Promise.resolve(global.jspdf.jsPDF);
    return new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = 'assets/vendor/jspdf-2.5.2.umd.min.js';
      s.onload = () => (global.jspdf && global.jspdf.jsPDF) ? resolve(global.jspdf.jsPDF) : reject(new Error('jspdf'));
      s.onerror = () => { s.remove(); reject(new Error('rede')); };
      document.head.appendChild(s);
    });
  }

  function mkCanvas(w, h) {
    const c = document.createElement('canvas');
    c.width = w * 2;
    c.height = h * 2;
    const g = c.getContext('2d');
    g.scale(2, 2);
    return { c, g, w, h };
  }

  function lon2wx(lon, z) { return ((lon + 180) / 360) * Math.pow(2, z) * 256; }
  function lat2wy(lat, z) {
    const r = Math.max(-85.0511, Math.min(85.0511, lat)) * Math.PI / 180;
    return (0.5 - Math.log(Math.tan(Math.PI / 4 + r / 2)) / (2 * Math.PI)) * Math.pow(2, z) * 256;
  }

  function loadCorsTile(url, timeoutMs) {
    return new Promise(resolve => {
      const img = new Image();
      let done = false;
      const fin = res => { if (!done) { done = true; clearTimeout(tm); resolve(res); } };
      const tm = setTimeout(() => fin(null), timeoutMs || 4500);
      img.crossOrigin = 'anonymous';
      img.referrerPolicy = 'origin';
      img.onload = () => fin(img);
      img.onerror = () => fin(null);
      img.src = url;
    });
  }

  async function fetchTileBest(z, tx, ty) {
    const n = Math.pow(2, z);
    const x = ((tx % n) + n) % n;
    if (ty < 0 || ty >= n) return null;
    const osm = `https://tile.openstreetmap.org/${z}/${x}/${ty}.png`;
    const im1 = await loadCorsTile(osm, 4200);
    if (im1) return im1;
    const carto = `https://a.basemaps.cartocdn.com/rastertiles/voyager/${z}/${x}/${ty}.png`;
    return loadCorsTile(carto, 4200);
  }

  function drawPdfOverlayAndLegend(g, w, h, legH, mapH, grupos, X, Y, hasTiles) {
    /* Mancha de calor radial proporcional ao cluster */
    grupos.forEach(gr => {
      const px = X(gr.lon), py = Y(gr.lat);
      const n = gr.itens.length;
      const rad = Math.min(44, 15 + n * 5);
      const grad = g.createRadialGradient(px, py, 1, px, py, rad);
      grad.addColorStop(0, n >= 3 ? 'rgba(239,68,68,0.68)' : 'rgba(249,115,22,0.56)');
      grad.addColorStop(0.55, 'rgba(245,158,11,0.26)');
      grad.addColorStop(1, 'rgba(245,158,11,0)');
      g.fillStyle = grad;
      g.beginPath(); g.arc(px, py, rad, 0, Math.PI * 2); g.fill();
    });

    const riscoLbl = typeof MAPA_RISCO !== 'undefined' ? MAPA_RISCO : 'ÁREA DE RISCO';
    const energLbl = typeof MAPA_SEM_ENERGIA !== 'undefined' ? MAPA_SEM_ENERGIA : 'SEM ENERGIA';

    grupos.forEach(gr => {
      const px = X(gr.lon), py = Y(gr.lat);
      const hasRisco = gr.itens.some(x => x.classe === riscoLbl);
      const hasEnerg = !hasRisco && gr.itens.some(x => x.classe === energLbl);
      const tk0 = gr.itens[0].tk;
      const fill = hasRisco ? '#facc15' : hasEnerg ? '#f59e0b' : (TK_META[tk0]?.cor || '#ef4444');
      const r = gr.itens.length > 1 ? 7.5 : 5.2;
      g.beginPath(); g.arc(px, py, r, 0, Math.PI * 2);
      g.fillStyle = fill; g.fill();
      g.lineWidth = 1.6; g.strokeStyle = '#ffffff'; g.stroke();
      g.lineWidth = 0.6; g.strokeStyle = 'rgba(15,23,42,0.45)'; g.stroke();
      if (gr.itens.length > 1) {
        g.fillStyle = hasRisco ? '#111827' : '#ffffff';
        g.font = 'bold 8px sans-serif';
        g.textAlign = 'center';
        g.fillText(String(gr.itens.length), px, py + 2.8);
      }
    });

    if (hasTiles) {
      g.fillStyle = 'rgba(255,255,255,0.80)';
      g.fillRect(w - 110, mapH - 14, 108, 12);
      g.fillStyle = '#334155';
      g.font = '7.5px sans-serif';
      g.textAlign = 'right';
      g.fillText('© OpenStreetMap / CARTO', w - 5, mapH - 5);
    }

    /* Legenda */
    g.fillStyle = 'rgba(15,23,42,0.94)';
    g.fillRect(0, h - legH, w, legH);
    const legItems = [
      ['#ef4444', 'RAL'], ['#3b82f6', 'REC'], ['#14b8a6', 'HFC'],
      ['#8b5cf6', 'Qualidade'], ['#facc15', 'Área de Risco'], ['#f59e0b', 'Sem Energia / Avulso']
    ];
    let lx = 12;
    g.font = '9px sans-serif';
    g.textAlign = 'left';
    legItems.forEach(([cor, lbl]) => {
      g.beginPath(); g.arc(lx + 4, h - 13, 4, 0, Math.PI * 2); g.fillStyle = cor; g.fill();
      g.fillStyle = '#e2e8f0';
      g.fillText(lbl, lx + 11, h - 10);
      lx += 16 + g.measureText(lbl).width + 10;
    });
  }

  async function pdfMapaImg(list, grupos) {
    const w = 540, h = 280, legH = 26, mapH = h - legH;

    const renderFallback = () => {
      const { c, g } = mkCanvas(w, h);
      g.fillStyle = '#0f172a';
      g.fillRect(0, 0, w, h);
      g.strokeStyle = 'rgba(148,163,184,0.12)';
      g.lineWidth = 1;
      for (let x = 24; x < w; x += 36) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, mapH); g.stroke(); }
      for (let y = 20; y < mapH; y += 36) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
      if (!list.length) {
        g.fillStyle = '#94a3b8';
        g.font = '11px sans-serif';
        g.fillText('Sem eventos geolocalizados nos filtros aplicados.', 16, 30);
        return c.toDataURL('image/png');
      }
      let laMin = Infinity, laMax = -Infinity, loMin = Infinity, loMax = -Infinity;
      list.forEach(e => {
        laMin = Math.min(laMin, e.lat); laMax = Math.max(laMax, e.lat);
        loMin = Math.min(loMin, e.lon); loMax = Math.max(loMax, e.lon);
      });
      const latC = (laMin + laMax) / 2;
      const kx = Math.cos(latC * Math.PI / 180) || 1;
      const dLa = (laMax - laMin) || 0.02;
      const dLo = ((loMax - loMin) * kx) || 0.02;
      const pad = 26;
      const scale = Math.min((mapH - pad * 2) / dLa, (w - pad * 2) / dLo);
      const ox = (w - dLo * scale) / 2;
      const oy = pad + ((mapH - pad * 2) - dLa * scale) / 2;
      const X = lo => ox + (lo - loMin) * kx * scale;
      const Y = la => oy + (laMax - la) * scale;
      drawPdfOverlayAndLegend(g, w, h, legH, mapH, grupos, X, Y, false);
      return c.toDataURL('image/png');
    };

    if (!list.length) return renderFallback();

    let laMin = Infinity, laMax = -Infinity, loMin = Infinity, loMax = -Infinity;
    list.forEach(e => {
      laMin = Math.min(laMin, e.lat); laMax = Math.max(laMax, e.lat);
      loMin = Math.min(loMin, e.lon); loMax = Math.max(loMax, e.lon);
    });

    /* Escolhe o maior zoom Web Mercator (8..16) que enquadra todos os pontos */
    let z = 15;
    if (laMax - laMin > 0.0005 || loMax - loMin > 0.0005) {
      z = 8;
      for (let cand = 16; cand >= 8; cand--) {
        const dx = lon2wx(loMax, cand) - lon2wx(loMin, cand);
        const dy = lat2wy(laMin, cand) - lat2wy(laMax, cand);
        if (dx <= w - 72 && dy <= mapH - 64) { z = cand; break; }
      }
    }

    const cx = (lon2wx(loMin, z) + lon2wx(loMax, z)) / 2;
    const cy = (lat2wy(laMin, z) + lat2wy(laMax, z)) / 2;
    const viewX0 = cx - w / 2;
    const viewY0 = cy - mapH / 2;
    const X = lo => lon2wx(lo, z) - viewX0;
    const Y = la => lat2wy(la, z) - viewY0;

    const txMin = Math.floor(viewX0 / 256);
    const txMax = Math.floor((viewX0 + w) / 256);
    const tyMin = Math.floor(viewY0 / 256);
    const tyMax = Math.floor((viewY0 + mapH) / 256);

    const jobs = [];
    for (let tx = txMin; tx <= txMax; tx++) {
      for (let ty = tyMin; ty <= tyMax; ty++) {
        jobs.push(fetchTileBest(z, tx, ty).then(img => ({ tx, ty, img })));
      }
    }
    const tiles = await Promise.all(jobs);
    const okTiles = tiles.filter(t => t.img);
    if (!okTiles.length) return renderFallback();

    try {
      const { c, g } = mkCanvas(w, h);
      g.fillStyle = '#e2e8f0';
      g.fillRect(0, 0, w, mapH);
      g.save();
      g.beginPath();
      g.rect(0, 0, w, mapH);
      g.clip();
      okTiles.forEach(t => {
        const dx = t.tx * 256 - viewX0;
        const dy = t.ty * 256 - viewY0;
        g.drawImage(t.img, dx, dy, 256, 256);
      });
      /* Leve véu para destacar calor e pinos sobre as ruas */
      g.fillStyle = 'rgba(255,255,255,0.08)';
      g.fillRect(0, 0, w, mapH);
      drawPdfOverlayAndLegend(g, w, h, legH, mapH, grupos, X, Y, true);
      g.restore();
      return c.toDataURL('image/png');
    } catch (e) {
      return renderFallback();
    }
  }

  function pdfChartsImg(list) {
    const { c, g, w, h } = mkCanvas(540, 175);
    g.fillStyle = '#ffffff';
    g.fillRect(0, 0, w, h);

    const drawBars = (ox, title, items, barColor) => {
      g.fillStyle = '#0f172a';
      g.font = 'bold 10.5px sans-serif';
      g.textAlign = 'left';
      g.fillText(title, ox, 14);
      const top = items.slice(0, 6);
      if (!top.length) {
        g.fillStyle = '#64748b'; g.font = '9px sans-serif';
        g.fillText('Sem dados', ox, 34);
        return;
      }
      const max = Math.max(1, ...top.map(i => i.count));
      const bw = 135;
      top.forEach((it, idx) => {
        const y = 26 + idx * 23;
        g.fillStyle = '#334155'; g.font = '8.5px sans-serif'; g.textAlign = 'left';
        g.fillText(String(it.key).slice(0, 26), ox, y);
        g.fillStyle = '#e2e8f0';
        g.fillRect(ox, y + 4, bw, 8);
        g.fillStyle = barColor;
        g.fillRect(ox, y + 4, Math.max(3, (it.count / max) * bw), 8);
        g.fillStyle = '#0f172a'; g.font = 'bold 8.5px sans-serif';
        g.fillText(String(it.count), ox + bw + 6, y + 11);
      });
    };

    const topClasses = G().countBy(list, x => x.classe || 'Sem classificação');
    const topCfs = G().countBy(list.filter(x => x.cf), x => 'CF ' + x.cf);

    drawBars(6, 'Top Classificações', topClasses, '#f97316');
    drawBars(190, 'Top CFs Impactados', topCfs, '#3b82f6');

    /* Coluna 3: Evolução por dia (últimos 7 dias presentes) */
    g.fillStyle = '#0f172a'; g.font = 'bold 10.5px sans-serif'; g.textAlign = 'left';
    g.fillText('Eventos por Dia (recentes)', 374, 14);
    const byDay = new Map();
    list.forEach(x => {
      const cur = byDay.get(x.dia) || { dia: x.dia, ms: x.dt, total: 0 };
      cur.total++; cur.ms = Math.min(cur.ms, x.dt || cur.ms);
      byDay.set(x.dia, cur);
    });
    const days = Array.from(byDay.values()).sort((a, b) => a.ms - b.ms).slice(-7);
    if (days.length) {
      const maxD = Math.max(1, ...days.map(d => d.total));
      const slot = 156 / days.length;
      const bw = Math.min(18, slot * 0.65);
      days.forEach((d, i) => {
        const bx = 374 + i * slot + (slot - bw) / 2;
        const bh = (d.total / maxD) * 105;
        const by = 142 - bh;
        g.fillStyle = '#ef4444';
        g.fillRect(bx, by, bw, Math.max(2, bh));
        g.fillStyle = '#0f172a'; g.font = 'bold 8px sans-serif'; g.textAlign = 'center';
        g.fillText(String(d.total), bx + bw / 2, by - 3);
        g.fillStyle = '#475569'; g.font = '7.5px sans-serif';
        g.fillText(d.dia.slice(0, 5), bx + bw / 2, 155);
      });
    } else {
      g.fillStyle = '#64748b'; g.font = '9px sans-serif';
      g.fillText('Sem datas', 374, 34);
    }

    return c.toDataURL('image/png');
  }

  function filtroResumoTexto() {
    const f = S.filters;
    const partes = [];
    partes.push('Período: ' + (f.periodo === '0' ? 'Todos' : f.periodo === '1' ? 'Hoje' : `Últimos ${f.periodo} dias`));
    if (f.tk) partes.push('Tipo: ' + (TK_META[f.tk]?.nome || f.tk));
    if (f.regiao) partes.push('Região: ' + f.regiao);
    if (f.cf) partes.push('CF: ' + f.cf);
    if (f.classe) partes.push('Classificação: ' + (f.classe === '-' ? 'Sem classificação' : f.classe));
    if (f.dia) partes.push('Data: ' + f.dia);
    if (f.soRisco) partes.push('Somente Área de Risco');
    if (f.soEnergia) partes.push('Somente Sem Energia');
    if (f.soReinc) partes.push('Somente Reincidentes (>=2)');
    if (f.q) partes.push('Busca: "' + f.q + '"');
    return partes.join(' · ');
  }

  async function gerarRelatorioPdf() {
    if (S.pdfBusy) return;
    S.pdfBusy = true;
    document.querySelectorAll('[data-mc-act="pdf"]').forEach(b => { b.disabled = true; });
    G().notify('Gerando relatório PDF do Mapa de Calor…', 'info');

    try {
      const JsPDF = await loadJsPdf();
      const { list, grupos } = getFilteredData();
      const doc = new JsPDF({ unit: 'pt', format: 'a4' });
      const W = doc.internal.pageSize.getWidth();
      const H = doc.internal.pageSize.getHeight();
      const M = 34;

      const u = typeof sirUsuario === 'function' ? (sirUsuario() || {}) : {};
      const autor = u.chamado || u.nome || u.email || 'Gestão SIR';
      const agoraStr = new Date().toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }).replace(',', '');

      /* Cabeçalho escuro executivo */
      doc.setFillColor(15, 23, 42);
      doc.rect(0, 0, W, 68, 'F');
      doc.setFillColor(249, 115, 22);
      doc.rect(0, 66, W, 3, 'F');
      doc.setFont('helvetica', 'bold'); doc.setFontSize(16); doc.setTextColor(248, 250, 252);
      doc.text('Relatório Analítico — Mapa de Calor SIR', M, 28);
      doc.setFont('helvetica', 'normal'); doc.setFontSize(9); doc.setTextColor(203, 213, 225);
      doc.text(`Emitido por ${autor} em ${agoraStr}`, M, 44);
      doc.text(doc.splitTextToSize(filtroResumoTexto(), W - 2 * M)[0] || '', M, 57);

      let y = 86;
      const hotspots = grupos.filter(g => g.itens.length >= 2).sort((a, b) => b.itens.length - a.itens.length);
      const riscoLbl = typeof MAPA_RISCO !== 'undefined' ? MAPA_RISCO : 'ÁREA DE RISCO';
      const energLbl = typeof MAPA_SEM_ENERGIA !== 'undefined' ? MAPA_SEM_ENERGIA : 'SEM ENERGIA';
      const nRisco = list.filter(x => x.classe === riscoLbl).length;
      const nEnerg = list.filter(x => x.classe === energLbl).length;
      const nCfs = new Set(list.map(x => x.cf).filter(Boolean)).size;

      /* Cartões KPI */
      const kpis = [
        ['Eventos Filtrados', String(list.length), (typeof _mpResumoTipos === 'function' ? _mpResumoTipos(list) : '')],
        ['Pontos Reincidentes', String(hotspots.length), hotspots.length ? `Maior foco: ${hotspots[0].itens.length}x` : 'Raio <= 40m'],
        ['Risco / Sem Energia', `${nRisco} / ${nEnerg}`, 'Ocorrências críticas'],
        ['CFs Impactados', String(nCfs), `${grupos.length} local(is) distintos`]
      ];
      const gap = 8, cw = (W - 2 * M - gap * 3) / 4;
      kpis.forEach(([lbl, val, sub], i) => {
        const kx = M + i * (cw + gap);
        doc.setFillColor(248, 250, 252); doc.setDrawColor(203, 213, 225);
        doc.roundedRect(kx, y, cw, 48, 4, 4, 'FD');
        doc.setFont('helvetica', 'bold'); doc.setFontSize(7.5); doc.setTextColor(100, 116, 139);
        doc.text(lbl.toUpperCase(), kx + 8, y + 13);
        doc.setFontSize(14); doc.setTextColor(15, 23, 42);
        doc.text(val, kx + 8, y + 30);
        doc.setFont('helvetica', 'normal'); doc.setFontSize(7); doc.setTextColor(71, 85, 105);
        doc.text(String(sub).slice(0, 26), kx + 8, y + 42);
      });
      y += 62;

      /* Mapa geográfico renderizado com ruas */
      doc.setFont('helvetica', 'bold'); doc.setFontSize(11); doc.setTextColor(15, 23, 42);
      doc.text('Distribuição Geográfica e Mancha de Calor', M, y);
      y += 8;
      const mw = W - 2 * M, mh = mw * 280 / 540;
      const mapaPng = await pdfMapaImg(list, grupos);
      doc.addImage(mapaPng, 'PNG', M, y, mw, mh);
      y += mh + 14;

      /* Gráficos analíticos */
      const chH = mw * 175 / 540;
      if (y + chH + 20 > H - 40) { doc.addPage(); y = 40; }
      doc.setFont('helvetica', 'bold'); doc.setFontSize(11); doc.setTextColor(15, 23, 42);
      doc.text('Indicadores por Classificação, CF e Dia', M, y);
      y += 6;
      doc.addImage(pdfChartsImg(list), 'PNG', M, y, mw, chH);
      y += chH + 14;

      /* Pontos Reincidentes */
      if (hotspots.length) {
        if (y > H - 110) { doc.addPage(); y = 40; }
        doc.setFont('helvetica', 'bold'); doc.setFontSize(11); doc.setTextColor(185, 28, 28);
        doc.text(`Pontos Reincidentes (>= 2 eventos no mesmo local · ${hotspots.length})`, M, y);
        y += 14;
        hotspots.slice(0, 15).forEach(gr => {
          if (y > H - 42) { doc.addPage(); y = 40; }
          const end = gr.itens[0].end || gr.itens[0].achado || `${gr.lat.toFixed(4)}, ${gr.lon.toFixed(4)}`;
          const cls = G().uniqueVals(gr.itens.filter(x => x.classe), 'classe').join(', ') || '—';
          const cfs = G().uniqueVals(gr.itens.filter(x => x.cf), 'cf').join(', ') || '—';
          doc.setFont('helvetica', 'bold'); doc.setFontSize(8.5); doc.setTextColor(15, 23, 42);
          doc.text(`${gr.itens.length}x`, M, y);
          doc.setFont('helvetica', 'normal'); doc.setTextColor(51, 65, 85);
          doc.text(`${end.slice(0, 58)} | CF: ${cfs} | ${cls.slice(0, 32)}`, M + 22, y);
          y += 12;
        });
        y += 8;
      }

      /* Tabela detalhada */
      const drawTableHeader = () => {
        doc.setFillColor(241, 245, 249);
        doc.rect(M, y - 9, W - 2 * M, 14, 'F');
        doc.setFont('helvetica', 'bold'); doc.setFontSize(8); doc.setTextColor(30, 41, 59);
        doc.text('Data', M + 3, y);
        doc.text('Tipo', M + 68, y);
        doc.text('Ticket / Desc.', M + 106, y);
        doc.text('CF', M + 204, y);
        doc.text('Classificação', M + 236, y);
        doc.text('Endereço', M + 344, y);
        y += 12;
      };

      if (y > H - 90) { doc.addPage(); y = 40; }
      doc.setFont('helvetica', 'bold'); doc.setFontSize(11); doc.setTextColor(15, 23, 42);
      doc.text(`Detalhamento dos Eventos (${list.length})`, M, y);
      y += 14;
      drawTableHeader();

      list.forEach((e, idx) => {
        if (y > H - 42) {
          doc.addPage(); y = 40;
          drawTableHeader();
        }
        if (idx % 2 === 1) {
          doc.setFillColor(248, 250, 252);
          doc.rect(M, y - 8, W - 2 * M, 12, 'F');
        }
        doc.setFont('helvetica', 'normal'); doc.setFontSize(7.5); doc.setTextColor(51, 65, 85);
        doc.text(fmtDt(e.dt).slice(0, 14), M + 3, y);
        doc.text((TK_META[e.tk]?.nome || e.tk.toUpperCase()).slice(0, 8), M + 68, y);
        doc.text((e.ticket || '—').slice(0, 20), M + 106, y);
        doc.text((e.cf || '—').slice(0, 7), M + 204, y);
        doc.text((e.classe || '—').slice(0, 21), M + 236, y);
        doc.text((e.end || '—').slice(0, 42), M + 344, y);
        y += 12;
      });

      const totalPgs = doc.getNumberOfPages();
      for (let p = 1; p <= totalPgs; p++) {
        doc.setPage(p);
        doc.setFont('helvetica', 'normal'); doc.setFontSize(7.5); doc.setTextColor(148, 163, 184);
        doc.text(`SIR Dashboard · Mapa de Calor`, M, H - 18);
        doc.text(`Página ${p} de ${totalPgs}`, W - M, H - 18, { align: 'right' });
      }

      const hoje = new Date().toLocaleDateString('pt-BR').replace(/\//g, '-');
      doc.save(`Relatorio_Mapa_de_Calor_${hoje}.pdf`);
      G().notify('Relatório PDF gerado com sucesso', 'success');
    } catch (e) {
      G().notify(e.message === 'rede' ? 'Sem internet para carregar o gerador de PDF' : 'Não foi possível gerar o PDF', 'error');
    } finally {
      S.pdfBusy = false;
      document.querySelectorAll('[data-mc-act="pdf"]').forEach(b => { b.disabled = false; });
    }
  }

  function ensureHub() {
    let hub = document.getElementById(HUB_ID);
    if (hub) return hub;
    hub = document.createElement('div');
    hub.id = HUB_ID;
    hub.className = 'gd-hub gd-hub--mapa';
    hub.innerHTML = `
      <div class="gd-backdrop"></div>
      <header class="gd-header">
        <div class="gd-header-left">
          <button type="button" class="gd-back-btn" data-mc-act="close"><i data-lucide="arrow-left"></i>Voltar</button>
          <div class="gd-title-wrap">
            <div class="gd-title-row">
              <h2 class="gd-title">Mapa de Calor</h2>
              <span class="gd-badge">Gestão</span>
            </div>
            <div class="gd-sub">Eventos geolocalizados RAL, REC, HFC, Qualidade e Avulsos · filtros interativos e relatório em PDF</div>
          </div>
        </div>
        <div class="gd-header-actions">
          <button type="button" class="gd-btn" data-mc-act="refresh" title="Sincronizar com servidor"><i data-lucide="refresh-cw"></i>Atualizar</button>
          <button type="button" class="gd-btn" data-mc-act="new"><i data-lucide="plus"></i>Novo Evento</button>
          <button type="button" class="gd-btn" data-mc-act="csv"><i data-lucide="download"></i>CSV</button>
          <button type="button" class="gd-btn gd-btn--primary" data-mc-act="pdf"><i data-lucide="file-down"></i>Relatório PDF</button>
        </div>
      </header>
      <main class="gd-main" id="mc-dash-main">
        <section class="gd-filter-panel" aria-label="Filtros do Mapa de Calor">
          <div class="gd-field-mini gd-field-search">
            <label for="mc-q">Pesquisa livre</label>
            <input id="mc-q" class="gd-input" type="search" placeholder="Ticket, endereço, descrição, CF, classificação, autor…" value="">
          </div>
          <div id="mc-filters-slot" style="display:flex;flex-direction:column;gap:10px"></div>
        </section>
        <div id="mc-kpis-slot"></div>
        <section class="mc-stage-grid">
          <article class="mc-map-card" id="mc-map-card">
            <div class="gd-card-head">
              <h3 class="gd-card-title">Mapa Interativo (Mancha de Calor &amp; Pinos)</h3>
              <div style="display:flex;align-items:center;gap:8px">
                <span class="gd-card-hint" id="mc-map-foot-info"></span>
                <button type="button" class="gd-btn" style="padding:4px 9px;font-size:0.72rem" data-mc-act="fit"><i data-lucide="maximize-2"></i>Enquadrar</button>
              </div>
            </div>
            <div class="mc-map-wrap">
              <div id="mc-dash-map" class="mc-map-canvas"></div>
              <div id="mc-dash-map-empty" class="mc-map-empty" hidden>Nenhum evento geolocalizado corresponde aos filtros atuais.</div>
            </div>
            <div class="mc-map-foot">
              <span class="mp-leg"><i class="mp-pin mp-pin-ral"></i>RAL <i class="mp-pin mp-pin-rec"></i>REC <i class="mp-pin mp-pin-hfc"></i>HFC <i class="mp-pin mp-pin-qual"></i>Qualidade <i class="mp-pin mp-pin-avul"></i>Avulso <i class="mp-leg-risco" aria-hidden="true">⚠</i>Área de risco <i class="mp-leg-energia" aria-hidden="true">⚡</i>Sem energia</span>
              <span class="mp-escala" title="Intensidade pela quantidade de eventos próximos">1<i></i>${typeof MAPA_CALOR_MAX !== 'undefined' ? MAPA_CALOR_MAX : 5}+</span>
            </div>
          </article>
          <div id="mc-hotspots-slot"></div>
        </section>
        <div id="mc-charts-slot"></div>
        <div id="mc-table-slot"></div>
      </main>
    `;
    document.body.appendChild(hub);
    bindEvents(hub);
    S.themeObs = new MutationObserver(syncThemeOnMap);
    S.themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-mode', 'data-skin'] });
    G().lucideRefresh(hub);
    return hub;
  }

  function bindEvents(hub) {
    hub.addEventListener('click', e => {
      const actEl = e.target.closest('[data-mc-act]');
      if (actEl) {
        const a = actEl.dataset.mcAct;
        if (a === 'close') return closeMapaCalorDash();
        if (a === 'clear-filters') return clearFilters();
        if (a === 'pdf') return gerarRelatorioPdf();
        if (a === 'new') {
          if (typeof mapaNovoEvento === 'function') mapaNovoEvento();
          return;
        }
        if (a === 'refresh') {
          S.pendingFit = true;
          if (typeof mapaCarregar === 'function') {
            mapaCarregar().then(() => { G().notify('Mapa de calor sincronizado', 'success'); renderAll(); });
          } else renderAll();
          return;
        }
        if (a === 'fit') {
          const { list } = getFilteredData();
          if (S.map && list.length && global.L) {
            S.map.fitBounds(L.latLngBounds(list.map(x => [x.lat, x.lon])).pad(0.22), { maxZoom: 15 });
          }
          return;
        }
        if (a === 'csv') {
          const { list } = getFilteredData();
          return G().exportCsv('mapa-calor-' + new Date().toISOString().slice(0, 10) + '.csv', [
            { key: 'tk', label: 'Tipo', get: x => TK_META[x.tk]?.nome || x.tk.toUpperCase() },
            { key: 'ticket', label: 'Ticket / Descrição' },
            { key: 'desig', label: 'Designação' },
            { key: 'cf', label: 'CF' },
            { key: 'regiao', label: 'Região' },
            { key: 'classe', label: 'Classificação' },
            { key: 'end', label: 'Endereço' },
            { key: 'lat', label: 'Latitude' },
            { key: 'lon', label: 'Longitude' },
            { key: 'dt', label: 'Data', get: x => fmtDt(x.dt) },
            { key: 'by', label: 'Marcado por' }
          ], list);
        }
      }

      const perBtn = e.target.closest('[data-mc-per]');
      if (perBtn) {
        S.filters.periodo = perBtn.dataset.mcPer;
        S.page = 1; S.pendingFit = true;
        return renderAll();
      }

      const tkBtn = e.target.closest('[data-mc-tk]');
      if (tkBtn) {
        const val = tkBtn.dataset.mcTk;
        S.filters.tk = (val && S.filters.tk === val) ? '' : val;
        S.page = 1; S.pendingFit = true;
        return renderAll();
      }

      const camBtn = e.target.closest('[data-mc-camada]');
      if (camBtn) {
        S.filters.camada = camBtn.dataset.mcCamada;
        const { list, grupos } = getFilteredData();
        renderFilters(allEvents());
        updateMapLayers(list, grupos);
        return;
      }

      const togBtn = e.target.closest('[data-mc-toggle]');
      if (togBtn) {
        const k = togBtn.dataset.mcToggle;
        S.filters[k] = !S.filters[k];
        S.page = 1; S.pendingFit = true;
        return renderAll();
      }

      const clrEl = e.target.closest('[data-mc-clear-key]');
      if (clrEl) {
        const k = clrEl.dataset.mcClearKey;
        if (k === 'periodo') S.filters.periodo = '60';
        else if (typeof S.filters[k] === 'boolean') S.filters[k] = false;
        else S.filters[k] = '';
        if (k === 'q') {
          const qEl = document.getElementById('mc-q');
          if (qEl) qEl.value = '';
        }
        S.page = 1; S.pendingFit = true;
        return renderAll();
      }

      const fk = e.target.closest('[data-filter-key]');
      if (fk) {
        const k = fk.dataset.filterKey, v = fk.dataset.filterVal;
        if (k === 'tkLabel') {
          const entry = Object.entries(TK_META).find(([, m]) => m.nome === v);
          const tkKey = entry ? entry[0] : '';
          S.filters.tk = S.filters.tk === tkKey ? '' : tkKey;
        } else if (k === 'classe' && v === '(Sem classificação)') {
          S.filters.classe = S.filters.classe === '-' ? '' : '-';
        } else if (k === 'cf' && v === '(Sem CF)') {
          S.filters.cf = '';
        } else {
          S.filters[k] = S.filters[k] === v ? '' : v;
        }
        S.page = 1; S.pendingFit = true;
        return renderAll();
      }

      const diaEl = e.target.closest('[data-mc-dia]');
      if (diaEl) {
        const d = diaEl.dataset.mcDia;
        S.filters.dia = S.filters.dia === d ? '' : d;
        S.page = 1; S.pendingFit = true;
        return renderAll();
      }

      const focusEl = e.target.closest('[data-mc-focus-lat]');
      if (focusEl) {
        focusOnCoords(+focusEl.dataset.mcFocusLat, +focusEl.dataset.mcFocusLon, focusEl.dataset.mcFocusId);
        return;
      }

      const editEl = e.target.closest('[data-mc-edit]');
      if (editEl) {
        const id = editEl.dataset.mcEdit;
        if (id.startsWith('avul:') && typeof mapaNovoEvento === 'function') {
          mapaNovoEvento(id);
        } else if (typeof abrirEnderecoEvento === 'function') {
          const tmp = document.createElement('button');
          tmp.dataset.mapaId = id;
          abrirEnderecoEvento(tmp);
        }
        return;
      }

      const delEl = e.target.closest('[data-mc-del]');
      if (delEl) {
        const id = delEl.dataset.mcDel;
        const ev = rawMapaItems()[id];
        if (!confirm(`Remover o evento "${ev?.ticket || id}" do mapa de calor?`)) return;
        if (typeof _mpRemover === 'function') {
          _mpRemover(id)
            .then(() => { G().notify('Evento removido do mapa de calor', 'success'); renderAll(); })
            .catch(() => G().notify('Não foi possível remover o evento', 'error'));
        }
        return;
      }

      const th = e.target.closest('th[data-sort-key]');
      if (th) {
        const k = th.dataset.sortKey;
        S.sort = { key: k, dir: (S.sort.key === k && S.sort.dir === 'asc') ? 'desc' : 'asc' };
        renderTable(getFilteredData().list);
        G().lucideRefresh(document.getElementById('mc-table-slot'));
        return;
      }

      const pg = e.target.closest('[data-mc-page]');
      if (pg && !pg.disabled) {
        S.page = Number(pg.dataset.mcPage) || 1;
        renderTable(getFilteredData().list);
        G().lucideRefresh(document.getElementById('mc-table-slot'));
      }
    });

    hub.addEventListener('input', e => {
      if (e.target.id === 'mc-q') {
        S.filters.q = e.target.value;
        S.page = 1;
        S.pendingFit = true;
        renderAll();
      }
    });

    hub.addEventListener('change', e => {
      const sel = e.target.closest('[data-mc-sel]');
      if (!sel) return;
      const k = sel.dataset.mcSel;
      S.filters[k] = sel.value;
      if (k === 'regiao' && S.filters.cf && regiaoDoCf(S.filters.cf) !== sel.value && sel.value) {
        S.filters.cf = '';
      }
      S.page = 1; S.pendingFit = true;
      renderAll();
    });
  }

  function openMapaCalorDash() {
    if (!G() || !G().podeVer()) {
      G()?.notify('Disponível para Gestor ou superior.', 'warn');
      return;
    }
    if (typeof closeAppMenu === 'function') closeAppMenu();
    const hub = ensureHub();
    hub.classList.add('active');
    S.open = true;
    S.pendingFit = true;
    document.body.style.overflow = 'hidden';
    if (typeof pushModalHistory === 'function') pushModalHistory('mapa-calor-dash');

    renderAll();
    if (typeof mapaCarregar === 'function') {
      mapaCarregar().then(() => { if (S.open) renderAll(); });
    }
  }

  function closeMapaCalorDash() {
    const hub = document.getElementById(HUB_ID);
    if (hub) hub.classList.remove('active');
    S.open = false;
    document.body.style.overflow = '';
  }

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && S.open) {
      const endModal = document.getElementById('mapa-end-modal');
      if (endModal && endModal.classList.contains('active')) return;
      closeMapaCalorDash();
    }
  });

  global._mcDashRefresh = function () { if (S.open) renderAll(); };
  global.openMapaCalorDash = openMapaCalorDash;
  global.closeMapaCalorDash = closeMapaCalorDash;
})(window);
