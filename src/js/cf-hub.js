/* ══════════════════════════════════════════════════════════════
   Central do CF — Página completa da área selecionada (v234)
   Ao clicar em qualquer card de CF no painel principal, abre uma
   página inteira dedicada à CF com:
   1. Técnicos de plantão no dia ("EM CAMPO AGORA", idêntico à Escala)
   2. Tickets em colunas separadas (RAL, REC, Qualidade e HFC)
   3. Mapa de calor da CF + gráficos de acompanhamento
   4. Linha do Tempo + gráficos de relatório da área selecionada
   Totalmente responsivo e integrado aos temas do SIR Dashboard.
   ══════════════════════════════════════════════════════════════ */
(function (global) {
  'use strict';

  const OVERLAY_ID = 'cf-hub-overlay';
  const NIVEIS_ESCALA = new Set(['gestor', 'gmaster', 'gerencia', 'dev']);
  /* v235: "Em campo agora" (só o dia de hoje do CF aberto) — Apoio técnico e Cop Rede para cima.
     A escala completa (botão Escala / Abrir Escala) continua só para Gestor para cima. */
  const NIVEIS_CAMPO = new Set(['apoio', 'coprede', 'gestor', 'gmaster', 'gerencia', 'dev']);
  const DIA_MS = 86400000;
  const HORA_MS = 3600000;

  const TIPO_ESC = {
    M:   { nome: 'Manhã',         curto: 'M',  trab: true  },
    T:   { nome: 'Tarde',         curto: 'T',  trab: true  },
    N:   { nome: 'Noite',         curto: 'N',  trab: true  },
    P:   { nome: 'Plantão',       curto: 'P',  trab: true  },
    TR:  { nome: 'Treinamento',   curto: 'TR', trab: true  },
    BP:  { nome: 'Base parceira', curto: 'BP', trab: true  },
    F:   { nome: 'Folga',         curto: 'F',  trab: false },
    FE:  { nome: 'Férias',        curto: 'FÉ', trab: false },
    A:   { nome: 'Atestado médico', curto: 'A',  trab: false },
    AJ:  { nome: 'Aus. just.',    curto: 'AJ', trab: false },
    ANJ: { nome: 'Aus. inj.',     curto: 'ANJ', trab: false }
  };
  const TURNO_PADRAO_ESC = {
    M:  { hi: '07:00', hf: '16:00', ai: '12:00', af: '13:00' },
    T:  { hi: '13:00', hf: '22:00', ai: '17:00', af: '18:00' },
    N:  { hi: '22:00', hf: '07:00', ai: '02:00', af: '03:00' },
    P:  { hi: '08:00', hf: '20:00', ai: '12:00', af: '13:00' },
    TR: { hi: '08:00', hf: '17:00', ai: '12:00', af: '13:00' }
  };
  const TK_MAPA_META = {
    ral:  { nome: 'RAL',       cor: '#ef4444' },
    rec:  { nome: 'REC',       cor: '#3b82f6' },
    hfc:  { nome: 'HFC',       cor: '#14b8a6' },
    qual: { nome: 'Qualidade', cor: '#8b5cf6' },
    avul: { nome: 'Avulso',    cor: '#f59e0b' }
  };

  const S = {
    open: false,
    cf: '',
    lastFocus: null,
    slaTimer: null,
    escala: { loading: false, err: '', mes: '', tec: {}, dias: {}, gestores: [] },
    tkFilter: { q: '', tag: '', critOnly: false, mobileTab: 'all', openNoteId: '', noteDraft: '' },
    mapa: { periodo: '60', tk: '', camada: 'ambos', classe: '', dia: '' },
    tl: { tk: 'ral', win: 'all' },
    rel: { periodo: 'sem' },
    map: null,
    tiles: null,
    heat: null,
    pins: null,
    markerById: new Map(),
    resizeObs: null,
    themeObs: null,
    dataObs: null,
    pendingFit: true
  };

  /* ── Helpers seguros de escopo e utilidades ── */
  const esc = s => (typeof escapeHtml === 'function')
    ? escapeHtml(String(s ?? ''))
    : String(s ?? '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  const pad2 = n => String(n).padStart(2, '0');
  const notify = (msg, tone) => { if (typeof showActionToast === 'function') showActionToast(msg, tone || 'info'); };
  const G = () => global.SirGestaoDash;

  function _regionsObj() { return typeof REGIONS !== 'undefined' && REGIONS ? REGIONS : {}; }
  function _cfNamesObj() { return typeof CF_NAMES !== 'undefined' && CF_NAMES ? CF_NAMES : {}; }
  function _modalDataObj() { return typeof modalData !== 'undefined' && modalData ? modalData : { ral: {}, rec: {} }; }
  function _appStateObj() { return typeof appState !== 'undefined' && appState ? appState : { ticketStates: {}, allNewIdentities: {} }; }
  function _qKey() { return typeof QKEY !== 'undefined' ? QKEY : 'Q:'; }
  function _hKey() { return typeof HKEY !== 'undefined' ? HKEY : 'H:'; }
  function _pushBase() { return (typeof SIR_PUSH_URL === 'string' && SIR_PUSH_URL) ? SIR_PUSH_URL.replace(/\/+$/, '') : ''; }
  function _sess() { try { return typeof sirSessao === 'function' ? sirSessao() : null; } catch (e) { window._sirIgnora?.(e, 'cf-hub:sess'); return null; } }
  function _nivel() { try { return typeof sirNivel === 'function' ? sirNivel() : ''; } catch (e) { window._sirIgnora?.(e, 'cf-hub:nivel'); return ''; } }
  function _podeEscala() { return NIVEIS_ESCALA.has(_nivel()) && !!(_sess() && _sess().token); }
  function _podeVerCampo() { return NIVEIS_CAMPO.has(_nivel()) && !!(_sess() && _sess().token); }
  function _podePdf() {
    if (typeof sirPode === 'function') return sirPode('relatorioPdf');
    return NIVEIS_ESCALA.has(_nivel());
  }

  function regiaoDoCf(cf) {
    for (const [rn, cfs] of Object.entries(_regionsObj())) {
      if (cfs && Object.prototype.hasOwnProperty.call(cfs, cf)) return rn;
    }
    return '';
  }

  function nomeCf(cf) {
    return _cfNamesObj()[cf] || '';
  }

  function todosCfs() {
    return Object.values(_regionsObj()).flatMap(o => Object.keys(o || {}));
  }

  function _reducedMotion() {
    return !!(global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }
  function _saveFocusSel(container) {
    const ae = document.activeElement;
    if (!ae || !container || !container.contains(ae)) return '';
    if (ae.id) return '#' + CSS.escape(ae.id);
    if (ae.dataset && ae.dataset.cfh) {
      let s = `[data-cfh="${CSS.escape(ae.dataset.cfh)}"]`;
      ['v', 'kind', 'id', 'target', 'cf', 'evid'].forEach(k => {
        if (ae.dataset[k] !== undefined) s += `[data-${k}="${CSS.escape(ae.dataset[k])}"]`;
      });
      return s;
    }
    if (ae.dataset && ae.dataset.filterKey) {
      return `[data-filter-key="${CSS.escape(ae.dataset.filterKey)}"][data-filter-val="${CSS.escape(ae.dataset.filterVal || '')}"]`;
    }
    if (ae.dataset && ae.dataset.cfhDia) return `[data-cfh-dia="${CSS.escape(ae.dataset.cfhDia)}"]`;
    return '';
  }
  function _restoreFocusSel(container, sel) {
    if (!sel || !container) return;
    const el = container.querySelector(sel);
    if (el && typeof el.focus === 'function') el.focus({ preventScroll: true });
  }

  /* ── Helpers de SLA e Qualidade independentes de appState.currentModalKey ── */
  function _slaState(it, kind) {
    const parseAb = typeof parseAbertura === 'function' ? parseAbertura : () => 0;
    if (kind === 'qual') {
      const opened = parseAb(it.abertura);
      if (!opened) return { rem: Infinity, lost: false, urgent: false };
      const dias = Math.max(0, Math.floor((Date.now() - opened) / DIA_MS));
      return { rem: dias, lost: dias >= 7, urgent: dias >= 3 && dias < 7 };
    }
    const isRal = kind !== 'rec';
    const hrs = Number(it.slaH || (kind === 'hfc' ? 6 : 0)) || 0;
    const res = typeof calcSla === 'function' ? calcSla(it.abertura, isRal, hrs) : null;
    if (!res) return { rem: Infinity, lost: false, urgent: false };
    return {
      rem: res.remaining,
      lost: res.remaining <= 0,
      urgent: res.remaining > 0 && res.remaining < 3600000
    };
  }

  function _slaBadgeHTML(aberturaStr, kind, slaH) {
    if (kind === 'qual') {
      const parseAb = typeof parseAbertura === 'function' ? parseAbertura : () => 0;
      const opened = parseAb(aberturaStr);
      if (!opened) return '<span class="sla-badge" style="color:var(--text-muted)">—</span>';
      const dias = Math.max(0, Math.floor((Date.now() - opened) / DIA_MS));
      const cls = dias >= 7 ? 'sla-lost' : dias >= 3 ? 'sla-warn' : 'sla-ok';
      return `<span class="sla-badge ${cls}">${dias} ${dias === 1 ? 'dia' : 'dias'}</span>`;
    }
    const isRal = kind !== 'rec';
    const hrs = Number(slaH || (kind === 'hfc' ? 6 : 0)) || 0;
    const res = typeof calcSla === 'function' ? calcSla(aberturaStr, isRal, hrs) : null;
    if (!res) return '<span class="sla-badge" style="color:var(--text-muted)">—</span>';
    const { remaining } = res;
    if (remaining <= 0) {
      const over = Math.abs(remaining);
      const oh = Math.floor(over / HORA_MS);
      const om = Math.floor((over % HORA_MS) / 60000);
      return `<span class="sla-badge sla-lost">SLA PERDIDO<br><span style="font-size:11px;font-weight:400;">${oh > 0 ? `+${oh}h${pad2(om)}m` : `+${om}m`}</span></span>`;
    }
    const h = Math.floor(remaining / HORA_MS);
    const m = Math.floor((remaining % HORA_MS) / 60000);
    const timeStr = h > 0 ? `${h}h ${pad2(m)}m` : `${m}m`;
    const cls = remaining < 3600000 ? 'sla-urgent' : remaining < 7200000 ? 'sla-warn' : 'sla-ok';
    return `<span class="sla-badge ${cls}">${timeStr}</span>`;
  }

  /* ── Favoritos da Escala (mesma chave do módulo Escala) ── */
  function _favEmail() {
    const s = _sess(), u = (s && s.usuario) || (typeof sirUsuario === 'function' ? sirUsuario() : null);
    return u && u.email ? String(u.email).trim().toLowerCase() : 'local';
  }
  function _favLoad() {
    try {
      const raw = localStorage.getItem('sir_escala_favs_v1:' + _favEmail());
      if (raw !== null) {
        const arr = JSON.parse(raw || '[]');
        return Array.isArray(arr) ? arr : [];
      }
      const u = typeof sirUsuario === 'function' ? sirUsuario() : null;
      return Array.isArray(u && u.escalaFavs) ? u.escalaFavs : [];
    } catch (e) { window._sirIgnora?.(e, 'cf-hub:favLoad'); return []; }
  }
  function _favToggle(id) {
    const k = 'sir_escala_favs_v1:' + _favEmail();
    const list = _favLoad().slice();
    const i = list.indexOf(id);
    if (i === -1) list.push(id); else list.splice(i, 1);
    const clean = list.filter((x, idx, arr) => typeof x === 'string' && x && arr.indexOf(x) === idx).slice(0, 120);
    try { localStorage.setItem(k, JSON.stringify(clean)); } catch (e) { window._sirIgnora?.(e, 'cf-hub:favSave'); }
    const base = _pushBase(), s = _sess();
    if (base && s && s.token && global.navigator && navigator.onLine) {
      fetch(base + '/auth/eu-escala-favs', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: s.token, favs: clean })
      }).catch(e => window._sirIgnora?.(e, 'cf-hub:favPush'));
    }
    return clean;
  }

  /* ── Lógica de horário e status ao vivo (compatível com escala.js v232) ── */
  const _min = h => { const m = /^(\d\d):(\d\d)$/.exec(String(h || '')); return m ? +m[1] * 60 + +m[2] : null; };
  const _dur = (a, b) => { const x = _min(a), y = _min(b); if (x === null || y === null) return 0; return ((y - x) + 1440) % 1440 || 1440; };
  const _fmtH = m => { m = Math.max(0, Math.round(m)); const h = Math.floor(m / 60), r = m % 60; return r ? `${h}h${pad2(r)}` : `${h}h`; };

  function horarioEscala(cel, tec) {
    if (!cel || !TIPO_ESC[cel.c] || !TIPO_ESC[cel.c].trab) return null;
    const p = TURNO_PADRAO_ESC[cel.c] || {};
    const temTec = !!(tec && tec.hi && tec.hf);
    const temCel = !!(cel.hi || cel.hf);
    let h;
    if (temCel) {
      const base = temTec ? tec : p;
      const semAlmCel = !!(cel.hi && cel.hf);
      h = {
        hi: cel.hi || base.hi || '',
        hf: cel.hf || base.hf || '',
        ai: cel.ai || (semAlmCel ? '' : (base.ai || '')),
        af: cel.af || (semAlmCel ? '' : (base.af || ''))
      };
    } else if (temTec) {
      h = { hi: tec.hi, hf: tec.hf, ai: tec.ai || '', af: tec.af || '' };
    } else {
      h = { hi: p.hi || '', hf: p.hf || '', ai: p.ai || '', af: p.af || '' };
    }
    h.min = h.hi && h.hf ? _dur(h.hi, h.hf) - (h.ai && h.af ? _dur(h.ai, h.af) : 0) : 0;
    return h;
  }

  /* v371: ausência temporária do dia, gravada pela Escala na observação ("Ausente 14:00–16:00"), depois do empréstimo */
  function _ausencia(cel) {
    const x = /^(?:Emprestado [A-Z0-9_-]{1,8} → [A-Z0-9_-]{1,8} · )?Ausente ([01]\d:[0-5]\d|2[0-3]:[0-5]\d)–([01]\d:[0-5]\d|2[0-3]:[0-5]\d)(?: · |$)/.exec((cel && cel.ob) || '');
    return x ? { ini: x[1], fim: x[2] } : null;
  }
  function statusAoVivo(h, agoraMin, aus) {
    if (aus) {
      const i = _min(aus.ini), f = _min(aus.fim), hi = h ? _min(h.hi) : null, hf = h ? _min(h.hf) : null;
      const madrugada = hi !== null && hf !== null && hf <= hi && i < hf;   /* turno que vira a noite: a hora é do dia seguinte */
      if (!madrugada && agoraMin >= i && (f <= i || agoraMin < f)) return { k: 'ausente', prio: 2, cls: 'is-ausente', txt: 'AUSENTE ATÉ ' + aus.fim };
    }
    if (!h) return { k: 'entra', prio: 2, cls: 'is-entra', txt: 'ESCALADO' };
    const a = _min(h.hi), b = _min(h.hf);
    if (a === null || b === null) return { k: 'entra', prio: 2, cls: 'is-entra', txt: 'ESCALADO' };
    const vira = b <= a, fim = vira ? 1440 : b;
    const al = h.ai && h.af ? [_min(h.ai), _min(h.af)] : null;
    if (al && al[0] !== null && al[1] !== null && al[1] > al[0] && agoraMin >= al[0] && agoraMin < al[1]) {
      return { k: 'almoco', prio: 1, cls: 'is-almoco', txt: 'ALMOÇO' };
    }
    if (agoraMin >= a && agoraMin < fim) return { k: 'campo', prio: 0, cls: 'is-campo', txt: 'EM CAMPO' };
    if (agoraMin < a) return { k: 'entra', prio: 2, cls: 'is-entra', txt: 'ENTRA ' + h.hi };
    return { k: 'fim', prio: 3, cls: 'is-fim', txt: 'ENCERRADO' };
  }

  function iniciais(nome) {
    const p = String(nome || '').trim().split(/\s+/).filter(Boolean);
    if (!p.length) return '?';
    return ((p[0][0] || '') + (p.length > 1 ? p[p.length - 1][0] || '' : '')).toUpperCase();
  }

  function waUrl(tel) {
    let d = String(tel || '').replace(/\D/g, '');
    if (d.length < 10 || d.length > 13) return '';
    if (!d.startsWith('55') && d.length <= 11) d = '55' + d;
    return 'https://wa.me/' + d;
  }

  function gestorNomeEscala(t) {
    if (!t) return '';
    const em = String(t.gestorEmail || '').trim().toLowerCase();
    if (em) {
      const g = (S.escala.gestores || []).find(x => String(x.email || '').trim().toLowerCase() === em);
      if (g && g.nome) return g.nome;
    }
    return String(t.gestor || '').trim();
  }

  /* v366: empréstimo do dia (gravado pela Escala no começo da observação: "Emprestado NO2 → NO1") */
  const _nomeArea = cf => String((typeof CF_NAMES === 'object' && CF_NAMES[cf]) || cf).replace(/ - RJ$/, '');
  function _destinoEmp(cel) {
    const x = /^Emprestado [A-Z0-9_-]{1,8} → ([A-Z0-9_-]{1,8})(?: · |$)/.exec((cel && cel.ob) || '');
    return x ? x[1] : '';
  }

  /* Quem trabalha hoje no CF: a equipe da área + quem veio emprestado. Quem foi emprestado para fora
     aparece no fim, com o destino, e não conta como disponível aqui (list = todos; n = disponíveis). */
  function getPlantaoHoje(cf, nowDate) {
    const agora = nowDate || new Date();
    const d = agora.getDate();
    const agoraMin = agora.getHours() * 60 + agora.getMinutes();
    const favSet = new Set(_favLoad());
    const tecs = Object.values(S.escala.tec || {}).filter(t => t && t.ativo !== false);
    const list = [];
    for (const t of tecs) {
      const cel = (S.escala.dias && S.escala.dias[t.id] && S.escala.dias[t.id][d]) || null;
      const tp = cel && TIPO_ESC[cel.c];
      if (!tp || !tp.trab) continue;
      const para = _destinoEmp(cel), onde = para || t.cf;
      if (t.cf !== cf && onde !== cf) continue;
      const fora = onde !== cf, h = horarioEscala(cel, t);
      const st = fora ? { k: 'fora', prio: 9, cls: 'is-fim', txt: 'EMPRESTADO' } : statusAoVivo(h, agoraMin, _ausencia(cel));
      const emp = fora ? `Emprestado para ${_nomeArea(para)}` : t.cf !== cf ? `Emprestado de ${_nomeArea(t.cf)}` : '';
      list.push({ t, cel, tp, h, st, fora, emp, fav: favSet.has(t.id) });
    }
    list.sort((a, b) =>
      a.st.prio - b.st.prio
      || (Number(b.fav) - Number(a.fav))
      || ((_min(a.h && a.h.hi) ?? 0) - (_min(b.h && b.h.hi) ?? 0))
      || String(a.t.nome || '').localeCompare(String(b.t.nome || ''), 'pt-BR')
    );
    return { list, n: list.filter(x => !x.fora && x.st.k !== 'ausente').length, emCampo: list.filter(x => x.st.k === 'campo').length, agora };
  }

  async function loadEscalaHoje() {
    if (!_podeVerCampo()) {
      S.escala.loading = false;
      S.escala.err = 'restrito';
      return;
    }
    const base = _pushBase(), s = _sess();
    if (!base || !s || !s.token) return;
    const now = new Date();
    const mes = `${now.getFullYear()}-${pad2(now.getMonth() + 1)}`;
    const cfPedido = S.cf;
    /* Gestor para cima recebe a escala do mês (como antes); Apoio e Cop Rede só o dia de hoje deste CF */
    const completo = _podeEscala();
    if (!completo) { S.escala.tec = {}; S.escala.dias = {}; }
    S.escala.loading = true;
    S.escala.err = '';
    renderPlantao();
    try {
      const r = await fetch(base + '/escala', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(completo
          ? { key: s.token, op: 'get', mes }
          : { key: s.token, op: 'hoje', mes, dia: now.getDate(), cf: cfPedido })
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.error || ('http-' + r.status));
      if (!completo && cfPedido !== S.cf) return;   /* trocou de CF durante a busca: a nova busca cuida */
      S.escala = {
        loading: false,
        err: '',
        mes,
        tec: j.tec || {},
        dias: j.dias || {},
        gestores: Array.isArray(j.gestores) ? j.gestores : []
      };
    } catch (e) {
      window._sirIgnora?.(e, 'cf-hub:escala');
      if (!completo && cfPedido !== S.cf) return;   /* erro de uma busca antiga não apaga a busca nova */
      S.escala.loading = false;
      S.escala.err = 'erro';
    }
    if (S.open) {
      renderPlantao();
      renderKpis();
    }
  }

  function formatarCopiaPlantao(cf, nowDate) {
    const { list: todos, agora } = getPlantaoHoje(cf, nowDate);
    if (!todos.length) return '';
    const list = todos.filter(x => !x.fora), fora = todos.filter(x => x.fora);
    const semLongo = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
    const dataFmt = `${pad2(agora.getDate())}/${pad2(agora.getMonth() + 1)}/${agora.getFullYear()} (${semLongo[agora.getDay()]})`;
    const linhas = [`*ESCALA SIR · ${dataFmt}*`, `Área: ${cf}`];
    const porTipo = new Map();
    list.forEach(x => {
      if (!porTipo.has(x.cel.c)) porTipo.set(x.cel.c, []);
      porTipo.get(x.cel.c).push(x);
    });
    for (const [cod, tp] of Object.entries(TIPO_ESC)) {
      if (!tp.trab || !porTipo.has(cod)) continue;
      const grp = porTipo.get(cod).slice().sort((a, b) =>
        String(a.t.nome || '').localeCompare(String(b.t.nome || ''), 'pt-BR')
      );
      linhas.push('', `*${tp.nome.toUpperCase()} (${grp.length})*`);
      grp.forEach(({ t, h, emp, st }) => {
        linhas.push(`• [${t.cf}] ${t.nome}${emp ? ` (*${emp.replace(/^E/, 'e')}*)` : ''}${h && h.hi && h.hf ? ` · ${h.hi}–${h.hf}` : ''}${st.k === 'ausente' ? ` · *${st.txt.toLowerCase()}*` : ''}`);
      });
    }
    if (fora.length) {
      linhas.push('', `*EMPRESTADOS PARA OUTRA ÁREA (${fora.length})*`);
      fora.forEach(({ t, h, emp }) => linhas.push(`• ${t.nome} (*${emp.replace(/^E/, 'e')}*)${h && h.hi && h.hf ? ` · ${h.hi}–${h.hf}` : ''}`));
    }
    return linhas.join('\n');
  }

  /* ── Dados de tickets por coluna (RAL, REC, Qualidade, HFC) ── */
  function _getBucket(kind, cf) {
    const md = _modalDataObj();
    if (kind === 'ral') return ((md.ral && md.ral[cf]) || []).slice();
    if (kind === 'rec') return ((md.rec && md.rec[cf]) || []).slice();
    if (kind === 'qual') return ((md.ral && md.ral[_qKey() + cf]) || []).slice();
    if (kind === 'hfc') return ((md.ral && md.ral[_hKey() + cf]) || []).slice();
    return [];
  }

  function _sortTickets(items, kind) {
    const stAll = _appStateObj().ticketStates || {};
    const newSet = (_appStateObj().allNewIdentities && _appStateObj().allNewIdentities[kind === 'rec' ? 'rec' : 'ral']) || new Set();
    const normTag = typeof TAG_NORMALIZADO !== 'undefined' ? TAG_NORMALIZADO : 'pend-encerramento';
    const parseAb = typeof parseAbertura === 'function' ? parseAbertura : () => 0;
    const mkId = (it) => typeof makeIdentity === 'function' ? makeIdentity(kind === 'rec' ? 'rec' : 'ral', it) : `${kind}:${it.ticket}`;

    return items.slice().sort((a, b) => {
      const idA = mkId(a), idB = mkId(b);
      const normA = (stAll[idA] && stAll[idA].eventColor) === normTag ? 1 : 0;
      const normB = (stAll[idB] && stAll[idB].eventColor) === normTag ? 1 : 0;
      if (normA !== normB) return normA - normB;
      const nwA = newSet.has(idA) ? 1 : 0, nwB = newSet.has(idB) ? 1 : 0;
      if (nwA !== nwB) return nwB - nwA;
      return parseAb(b.abertura || '') - parseAb(a.abertura || '');
    });
  }

  function _filterTicketList(items, kind) {
    const q = S.tkFilter.q.trim().toLowerCase();
    const tagSel = S.tkFilter.tag;
    const critOnly = S.tkFilter.critOnly;
    const stAll = _appStateObj().ticketStates || {};
    const tkId = kind === 'rec' ? 'rec' : 'ral';

    return items.filter(it => {
      const id = typeof makeIdentity === 'function' ? makeIdentity(tkId, it) : `${tkId}:${it.ticket}`;
      const st = stAll[id] || {};
      const notes = typeof getTicketNotes === 'function' ? getTicketNotes(id) : [];
      if (tagSel) {
        if (tagSel === '__none__' && st.eventColor && st.eventColor !== 'none') return false;
        if (tagSel !== '__none__' && st.eventColor !== tagSel) return false;
      }
      if (critOnly) {
        const s = _slaState(it, kind);
        if (!s.lost && !s.urgent) return false;
      }
      if (q) {
        const txt = [it.ticket, it.designacao, it.extra, it.abertura, it.ralMae || '', ...notes.map(n => `${n.by || ''} ${n.t || ''}`)].join(' ').toLowerCase();
        if (!txt.includes(q)) return false;
      }
      return true;
    });
  }

  /* ── Dados de Mapa de Calor da CF ── */
  function _rawMapa() {
    try { if (typeof _mp !== 'undefined' && _mp && _mp.itens) return _mp.itens; } catch (e) { window._sirIgnora?.(e, 'cf-hub:mp'); }
    try { return typeof SirStore !== 'undefined' ? (SirStore.get('mapaCache') || {}) : {}; } catch (e) { window._sirIgnora?.(e, 'cf-hub:mpLs'); return {}; }
  }

  function getMapaCfEvents(cf, fOverride) {
    const f = fOverride || S.mapa;
    const dias = Number(f.periodo);
    let desde = 0;
    if (dias === 1) {
      const d = new Date(); d.setHours(0, 0, 0, 0); desde = d.getTime();
    } else if (dias > 0) {
      desde = Date.now() - dias * DIA_MS;
    }
    const raw = _rawMapa();
    const out = [];
    for (const [id, it] of Object.entries(raw)) {
      if (!it || String(it.cf || '').trim() !== cf) continue;
      if (!Number.isFinite(+it.lat) || !Number.isFinite(+it.lon)) continue;
      const tk = it.tk || String(id).split(':')[0] || 'ral';
      const dt = Number(it.dt || it.at || 0);
      if (desde && dt < desde) continue;
      if (f.tk && tk !== f.tk) continue;
      if (f.classe) {
        if (f.classe === '-' && it.classe) continue;
        if (f.classe !== '-' && it.classe !== f.classe) continue;
      }
      const diaStr = dt ? new Date(dt).toLocaleDateString('pt-BR') : '(Sem data)';
      if (f.dia && diaStr !== f.dia) continue;
      out.push({
        id, tk,
        ticket: String(it.ticket || '').trim(),
        desig: String(it.desig || '').trim(),
        cf,
        end: String(it.end || it.achado || '').trim(),
        achado: String(it.achado || '').trim(),
        classe: String(it.classe || '').trim(),
        by: String(it.by || '').trim(),
        lat: +it.lat, lon: +it.lon, dt, dia: diaStr
      });
    }
    out.sort((a, b) => b.dt - a.dt);
    let grupos = [];
    if (typeof _mpAgrupar === 'function') {
      grupos = _mpAgrupar(out);
    } else {
      const perto = (a, b) => {
        const dy = (a.lat - b.lat) * 111320;
        const dx = (a.lon - b.lon) * 111320 * Math.cos(a.lat * Math.PI / 180);
        return dx * dx + dy * dy <= 1600;
      };
      out.forEach(x => {
        const gr = grupos.find(k => perto(k, x));
        if (gr) gr.itens.push(x); else grupos.push({ lat: x.lat, lon: x.lon, itens: [x] });
      });
    }
    return { list: out, grupos };
  }

  /* ── Dados de Relatório (abertos, SLA fechados, comparativo na região) ── */
  function getRelatorioData(cf, periodoKey, nowMs) {
    const agora = nowMs || Date.now();
    let desde, diasN, lbl;
    if (periodoKey === 'dia') {
      const d = new Date(agora); d.setHours(0, 0, 0, 0);
      desde = d.getTime(); diasN = 1; lbl = 'Hoje';
    } else if (periodoKey === 'mes') {
      desde = agora - 30 * DIA_MS; diasN = 30; lbl = 'Últimos 30 dias';
    } else {
      desde = agora - 7 * DIA_MS; diasN = 7; lbl = 'Últimos 7 dias';
    }

    const md = _modalDataObj();
    const trash = typeof global.trashEntries === 'function' ? global.trashEntries() : [];
    const parseAb = typeof parseAbertura === 'function' ? parseAbertura : () => 0;
    const nTk = typeof normTicket === 'function' ? normTicket : t => String(t || '').trim().toUpperCase();

    const contarAbertos = (tk) => {
      const seen = new Set(), porDia = {};
      let total = 0;
      const push = (it) => {
        if (!it || it.cfOrigem !== cf || it.hfc) return;
        if (tk === 'ral' && (it.assoc || it.ralMae)) return;
        const t = parseAb(it.abertura);
        if (!t || t < desde || t > agora) return;
        const k = nTk(it.ticket);
        if (k) { if (seen.has(k)) return; seen.add(k); }
        total++;
        const d0 = new Date(t); d0.setHours(0, 0, 0, 0);
        porDia[d0.getTime()] = (porDia[d0.getTime()] || 0) + 1;
      };
      ((md[tk] && md[tk][cf]) || []).forEach(push);
      trash.forEach(e => { if (e && e.tk === tk) push(e.item); });
      return { total, porDia };
    };

    const contarFechados = (tk) => {
      const vistos = new Map();
      const limPadrao = tk === 'rec' ? 4 : 6;
      trash.forEach(e => {
        if (!e || e.tk !== tk || !e.item || e.item.cfOrigem !== cf || e.item.hfc) return;
        const it = e.item;
        if (tk === 'ral' && (it.assoc || it.ralMae)) return;
        const fim = Number(e.at || 0);
        if (!fim || fim < desde || fim > agora) return;
        const ab = parseAb(it.abertura);
        if (!ab) return;
        const k = nTk(it.ticket) || ('x' + fim);
        const ant = vistos.get(k);
        const slaH = +it.slaH || limPadrao;
        if (!ant || fim > ant.fim) vistos.set(k, { fim, dentro: (fim - ab) <= slaH * HORA_MS });
      });
      let dentro = 0, fora = 0;
      vistos.forEach(v => { if (v.dentro) dentro++; else fora++; });
      return { dentro, fora, total: dentro + fora };
    };

    const contarHfcFech = () => {
      let dentro = 0, fora = 0;
      const arr = typeof hfcFechados === 'function' ? hfcFechados() : [];
      arr.forEach(r => {
        if (!r || r.cf !== cf) return;
        const fim = Number(r.fim || 0);
        if (!fim || fim < desde || fim > agora) return;
        if (r.noPrazo === true) dentro++; else if (r.noPrazo === false) fora++;
      });
      return { dentro, fora, total: dentro + fora };
    };

    const ralAb = contarAbertos('ral');
    const recAb = contarAbertos('rec');
    const ralFe = contarFechados('ral');
    const recFe = contarFechados('rec');
    const hfcFe = contarHfcFech();

    /* Comparativo na região */
    const reg = regiaoDoCf(cf);
    const regCfs = reg && _regionsObj()[reg] ? Object.keys(_regionsObj()[reg]) : [cf];
    const comp = regCfs.map(code => {
      const r = ((md.ral && md.ral[code]) || []).filter(i => !i.assoc && !i.ralMae).length;
      const c = ((md.rec && md.rec[code]) || []).length;
      return { cf: code, ral: r, rec: c, total: r + c, isAtual: code === cf };
    });

    return {
      desde, ate: agora, diasN, lbl, reg,
      ralAb, recAb,
      sla: [
        { nome: 'RAL', ...ralFe },
        { nome: 'REC', ...recFe },
        { nome: 'HFC', ...hfcFe }
      ],
      comp
    };
  }

  /* ── Overlay lifecycle ── */
  function destroyMap() {
    if (S.resizeObs) { S.resizeObs.disconnect(); S.resizeObs = null; }
    if (S.map) {
      try { S.map.remove(); } catch (e) { window._sirIgnora?.(e, 'cf-hub:mapRm'); }
      S.map = null; S.tiles = null; S.heat = null; S.pins = null;
    }
    S.markerById.clear();
  }

  function ensureOverlay() {
    let ov = document.getElementById(OVERLAY_ID);
    if (ov) return ov;
    ov = document.createElement('div');
    ov.id = OVERLAY_ID;
    ov.className = 'cfh-overlay';
    ov.setAttribute('role', 'dialog');
    ov.setAttribute('aria-modal', 'true');
    ov.setAttribute('aria-labelledby', 'cfh-title');
    ov.hidden = true;
    document.body.appendChild(ov);
    bindOverlayEvents(ov);
    observeThemeAndData();
    return ov;
  }

  function observeThemeAndData() {
    if (!S.themeObs && typeof MutationObserver !== 'undefined') {
      S.themeObs = new MutationObserver(() => {
        syncMapTheme();
      });
      S.themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-mode', 'data-skin'] });
    }
    if (!S.dataObs && typeof MutationObserver !== 'undefined') {
      const lu = document.getElementById('last-update');
      if (lu) {
        S.dataObs = new MutationObserver(() => {
          if (S.open) renderDynamicParts();
        });
        S.dataObs.observe(lu, { childList: true, characterData: true, subtree: true });
      }
      const modOv = document.getElementById('modal-overlay');
      if (modOv) {
        let wasActive = modOv.classList.contains('active');
        new MutationObserver(() => {
          const isAct = modOv.classList.contains('active');
          if (wasActive && !isAct && S.open) renderDynamicParts();
          wasActive = isAct;
        }).observe(modOv, { attributes: true, attributeFilter: ['class'] });
      }
    }
  }

  /* ── Renderização Principal ── */
  function renderShell() {
    const ov = ensureOverlay();
    const cf = S.cf;
    const rn = regiaoDoCf(cf);
    const fullName = nomeCf(cf);
    const selHtml = Object.entries(_regionsObj()).map(([reg, cfs]) =>
      `<optgroup label="${esc(reg)}">${Object.keys(cfs).map(c =>
        `<option value="${esc(c)}"${c === cf ? ' selected' : ''}>${esc(c)}${nomeCf(c) ? ' · ' + esc(nomeCf(c)) : ''}</option>`
      ).join('')}</optgroup>`
    ).join('');

    const showPdf = _podePdf();
    const showEsc = _podeEscala();

    const nomeAtual = `${cf}${fullName ? ' · ' + fullName : ''}`;
    ov.innerHTML = `<div class="cfh-shell">
      <header class="cfh-head">
        <button type="button" class="cfh-back" data-cfh="close" aria-label="Voltar ao painel principal" title="Voltar ao painel">
          <i data-lucide="arrow-left"></i><span class="cfh-lbl">Voltar</span>
        </button>
        <div class="cfh-id cfh-switcher" title="Toque para trocar de CF">
          <div class="cfh-cf-badge">
            <span class="cfh-cf-pre">CF</span>
            <h1 id="cfh-title" class="cfh-cf-code">${esc((fullName || cf).replace(/ - RJ$/, ''))}</h1>
          </div>
          <div class="cfh-id-meta">
            <div class="cfh-cf-name" id="cfh-gestor"></div>
            <div class="cfh-cf-sub">
              <b class="cfh-sigla">${esc(cf)}</b>
              ${rn ? `<span class="cfh-reg-pill">${esc(rn)}</span>` : ''}
              <span class="cfh-live-tag"><i aria-hidden="true"></i><span class="cfh-live-txt">Painel ao vivo do CF</span></span>
            </div>
          </div>
          <i data-lucide="chevrons-up-down" class="cfh-sw-ico" aria-hidden="true"></i>
          <select id="cfh-sel-cf" class="cfh-select-over" aria-label="CF atual: ${esc(nomeAtual)}. Trocar de CF">${selHtml}</select>
        </div>
        <div class="cfh-head-acts">
          <button type="button" class="cfh-btn cfh-btn-recs" data-cfh="critel-cf" title="Testar no Critel, de uma vez, todas as RECs deste CF">TESTAR REC’S</button>
          ${showPdf ? `<button type="button" class="cfh-btn cfh-btn-pdf" id="cfh-btn-pdf" data-cfh="pdf" aria-label="Relatório PDF" title="Gerar relatório executivo em PDF deste CF"><i data-lucide="file-text"></i><span class="cfh-lbl">Relatório PDF</span></button>` : ''}
          ${showEsc ? `<button type="button" class="cfh-btn" data-cfh="open-escala" aria-label="Escala" title="Abrir módulo completo de Escala"><i data-lucide="calendar-clock"></i><span class="cfh-lbl">Escala</span></button>` : ''}
          <button type="button" class="cfh-btn" data-cfh="refresh" aria-label="Atualizar" title="Atualizar escala, notas e mapa"><i data-lucide="refresh-cw"></i><span class="cfh-lbl">Atualizar</span></button>
          <button type="button" class="cfh-close" data-cfh="close" aria-label="Fechar página do CF" title="Fechar (Esc)">&times;</button>
        </div>
      </header>

      <main class="cfh-main">
        <section id="cfh-fila-slot" class="sir-fila" data-cf="${esc(cf)}" aria-labelledby="sir-fila-tit" hidden></section>
        <section id="cfh-kpis-slot" class="cfh-kpis-slot" aria-label="Indicadores do CF ${esc(cf)}"></section>
        <section id="cfh-plantao-slot" class="cfh-sec" aria-label="Técnicos de plantão hoje no CF ${esc(cf)}"></section>
        <section id="cfh-tickets-slot" class="cfh-sec" aria-label="Tickets em aberto por categoria no CF ${esc(cf)}"></section>
        <section id="cfh-mapa-slot" class="cfh-sec" aria-label="Mapa de calor e gráficos de acompanhamento"></section>
        <section id="cfh-rel-slot" class="cfh-sec" aria-label="Linha do tempo e gráficos de relatório da área"></section>
      </main>
    </div>`;

    if (typeof lucide !== 'undefined') lucide.createIcons({ nodes: Array.from(ov.querySelectorAll('[data-lucide]')) });
  }

  function renderKpis() {
    const slot = document.getElementById('cfh-kpis-slot');
    if (!slot) return;
    const cf = S.cf;
    const rals = _getBucket('ral', cf);
    const ralsReais = rals.filter(it => !it.assoc && !it.ralMae);
    const recs = _getBucket('rec', cf);
    const quals = _getBucket('qual', cf);
    const hfcs = _getBucket('hfc', cf);

    const contarSla = (arr, kind) => {
      let lost = 0, urgent = 0;
      arr.forEach(it => {
        const s = _slaState(it, kind);
        if (s.lost) lost++; else if (s.urgent) urgent++;
      });
      return { lost, urgent };
    };
    const slaRal = contarSla(ralsReais, 'ral');
    const slaRec = contarSla(recs, 'rec');
    const slaTxt = (tot, s) => {
      if (!tot) return 'Nenhum ticket aberto';
      const p = [];
      if (s.lost) p.push(`${s.lost} estourado`);
      if (s.urgent) p.push(`${s.urgent} < 1h`);
      return p.length ? p.join(' · ') : 'Todos no prazo';
    };

    const pl = _podeVerCampo() ? getPlantaoHoje(cf) : { list: [], n: 0, emCampo: 0 };
    const mp = getMapaCfEvents(cf);
    const reinc = mp.grupos.filter(g => g.itens.length >= 2).length;

    if (_cfhReact()) {
      return _cfhMontar(slot, 'kpis', { ralsReais: ralsReais.length, rals: rals.length, recs: recs.length, quals: quals.length, hfcs: hfcs.length,
        slaRal, slaRec, txtRal: slaTxt(ralsReais.length, slaRal), txtRec: slaTxt(recs.length, slaRec),
        podeCampo: _podeVerCampo(), carregando: S.escala.loading, emCampo: pl.emCampo, nPlantao: pl.n,
        nMapa: mp.list.length, reinc, nLocais: mp.grupos.length });
    }
    _cfhPedirReact();
    slot.innerHTML = `<div class="cfh-kpis">
      <button type="button" class="cfh-kpi${slaRal.lost ? ' is-crit' : ralsReais.length >= 10 ? ' is-crit' : ralsReais.length >= 6 ? ' is-warn' : ' is-ok'}" data-cfh="jump" data-target="cfh-col-ral">
        <span class="cfh-kpi-lbl">RAL</span>
        <strong class="cfh-kpi-val">${ralsReais.length}</strong>
        <span class="cfh-kpi-sub">${esc(slaTxt(ralsReais.length, slaRal))}${rals.length > ralsReais.length ? ` · +${rals.length - ralsReais.length} assoc.` : ''}</span>
      </button>
      <button type="button" class="cfh-kpi${slaRec.lost ? ' is-crit' : recs.length >= 10 ? ' is-crit' : recs.length >= 6 ? ' is-warn' : ' is-info'}" data-cfh="jump" data-target="cfh-col-rec">
        <span class="cfh-kpi-lbl">REC</span>
        <strong class="cfh-kpi-val">${recs.length}</strong>
        <span class="cfh-kpi-sub">${esc(slaTxt(recs.length, slaRec))}</span>
      </button>
      <button type="button" class="cfh-kpi is-qual" data-cfh="jump" data-target="cfh-col-qual">
        <span class="cfh-kpi-lbl">Qualidade</span>
        <strong class="cfh-kpi-val">${quals.length}</strong>
        <span class="cfh-kpi-sub">${quals.length ? 'RALs de qualidade abertas' : 'Sem qualidade aberta'}</span>
      </button>
      <button type="button" class="cfh-kpi is-hfc" data-cfh="jump" data-target="cfh-col-hfc">
        <span class="cfh-kpi-lbl">HFC</span>
        <strong class="cfh-kpi-val">${hfcs.length}</strong>
        <span class="cfh-kpi-sub">${hfcs.length ? 'OUTAGE(s) em tela' : 'Sem HFC em tela'}</span>
      </button>
      <button type="button" class="cfh-kpi is-campo" data-cfh="jump" data-target="cfh-plantao-slot">
        <span class="cfh-kpi-lbl">Em campo agora</span>
        <strong class="cfh-kpi-val">${_podeVerCampo() ? (S.escala.loading ? '…' : `${pl.emCampo}/${pl.n}`) : '—'}</strong>
        <span class="cfh-kpi-sub">${_podeVerCampo() ? (S.escala.loading ? 'Carregando escala…' : `${pl.n} técnico(s) escalados hoje`) : 'Entre com sua conta'}</span>
      </button>
      <button type="button" class="cfh-kpi is-mapa" data-cfh="jump" data-target="cfh-mapa-slot">
        <span class="cfh-kpi-lbl">Mapa de Calor</span>
        <strong class="cfh-kpi-val">${mp.list.length}</strong>
        <span class="cfh-kpi-sub">${reinc ? `${reinc} ponto(s) reincidente(s)` : `${mp.grupos.length} local(is) no período`}</span>
      </button>
    </div>`;
  }

  /* v300 (parte 12a da migração React): números do topo, Em Campo Agora e colunas de tickets pelo React */
  function _cfhReact() { return typeof SIR_RECURSOS !== 'undefined' && SIR_RECURSOS && !!global.SirReact && typeof global.SirReact.montarCfHub === 'function'; }
  let _cfhPedido = false;
  function _cfhPedirReact() {
    if (_cfhPedido || typeof SIR_RECURSOS === 'undefined' || !SIR_RECURSOS || !global.SirLazy) return;
    _cfhPedido = true;
    global.SirLazy.loadJs('js/react-ilhas.js').then(() => { if (S.open) renderDynamicParts(); }).catch(() => { _cfhPedido = false; });
  }
  function _cfhMontar(slot, parte, dados) {
    global.SirReact.montarCfHub(slot, { parte, ...dados });
  }

  /* ── Seção 1: Técnicos de Plantão no Dia (EM CAMPO AGORA — padrão Imagem 1) ── */
  /* v371: gestor(es) da área em destaque no título, pelos técnicos ativos da escala */
  function renderGestor() {
    const el = document.getElementById('cfh-gestor'); if (!el) return;
    const g = global.sirGestoresDaArea(Object.values(S.escala.tec).filter(t => t.cf === S.cf && t.ativo !== false).map(gestorNomeEscala));
    el.innerHTML = g ? `<span class="sr-only">Gestor: </span>${esc(g)}` : '';
    el.title = g ? 'Gestor: ' + g : ''; el.hidden = !g;
  }
  function renderPlantao() {
    renderGestor();
    const slot = document.getElementById('cfh-plantao-slot');
    if (!slot) return;
    const cf = S.cf;

    if (_cfhReact()) {
      const pode = _podeVerCampo(), carregando = pode && S.escala.loading && !Object.keys(S.escala.tec).length;
      const pl = pode && !carregando ? getPlantaoHoje(cf) : null;
      return _cfhMontar(slot, 'plantao', { cf, pode, carregando, pl, erro: S.escala.err === 'erro', podeEscala: _podeEscala(),
        aux: { TIPO_ESC, waUrl, gestorNomeEscala, iniciais, fmtH: _fmtH, pad2 } });
    }
    if (!_podeVerCampo()) {
      slot.innerHTML = `<div class="cfh-card cfh-plantao-card">
        <div class="esc-live-head">
          <div class="esc-live-title"><span class="esc-live-dot" aria-hidden="true"></span>EM CAMPO AGORA · ${esc(cf)}</div>
          <span class="esc-live-sub">Disponível para Apoio técnico, Cop Rede e Gestores</span>
        </div>
        <p class="cfh-empty-msg">Entre com a sua conta (Apoio técnico, Cop Rede ou Gestor) para ver quem está em campo agora neste CF.</p>
      </div>`;
      return;
    }

    if (S.escala.loading && !Object.keys(S.escala.tec).length) {
      slot.innerHTML = `<div class="cfh-card cfh-plantao-card">
        <div class="esc-live-head">
          <div class="esc-live-title"><span class="esc-live-dot" aria-hidden="true"></span>EM CAMPO AGORA · ${esc(cf)}</div>
          <span class="esc-live-sub">Carregando escala do dia…</span>
        </div>
        <div class="cfh-loading-row">Buscando técnicos escalados no CF ${esc(cf)}…</div>
      </div>`;
      return;
    }

    const focoSel = _saveFocusSel(slot);
    const { list, n, emCampo, agora } = getPlantaoHoje(cf);
    const liveCard = ({ t, cel, h, st, fav, fora, emp }) => {
      const tp = TIPO_ESC[cel.c];
      const ax = cel.ax || t.aux;
      const solo = String(cel.ax || '').trim().toUpperCase() === 'TÉCNICO SOLO';   /* v250: falta do auxiliar */
      const wa = waUrl(t.tel);
      const gn = t.cf === cf ? '' : gestorNomeEscala(t);   /* v371: o gestor da área fica no título */
      const btnFav = `<button type="button" class="esc-fav-btn${fav ? ' on' : ''}" data-cfh="fav-tec" data-id="${esc(t.id)}" aria-pressed="${fav}" aria-label="${fav ? 'Desafixar' : 'Fixar'} técnico ${esc(t.nome)}" title="${fav ? 'Desafixar técnico' : 'Fixar técnico'}"><span aria-hidden="true">★</span></button>`;
      return `<article class="esc-live-card esc-c-${esc(cel.c)}${fav ? ' is-fav' : ''}${fora || st.k === 'ausente' ? ' cfh-fora' : ''}">
        <div class="esc-live-top">
          <span class="esc-avatar" aria-hidden="true">${esc(iniciais(t.nome))}</span>
          <span class="esc-live-st ${st.cls}">${st.k === 'campo' ? '<i></i>' : ''}${esc(st.txt)}</span>
          ${btnFav}
        </div>
        <div class="esc-live-mid">
          <b title="${esc(t.nome)}">${esc(t.nome)}</b>
          <span class="esc-live-meta"><em>${esc(t.cf)}</em>${gn ? ` · ${esc(gn)}` : ''} · ${esc(tp.nome)}</span>
          <small>${h && h.hi && h.hf ? `${esc(h.hi)}–${esc(h.hf)} (${esc(_fmtH(h.min))})` : esc(tp.nome)}${ax && !solo ? ` · ↳ ${esc(ax)}` : ''}</small>
          ${emp ? `<span class="esc-emp-tag">↗ ${esc(emp)}</span>` : ''}
        </div>
        ${wa ? `<div class="esc-live-acts">
          ${solo ? `<span class="esc-solo-chip" title="Falta do auxiliar neste dia"><i data-lucide="user-x"></i>Técnico solo</span>` : ''}
          <a class="esc-wa-btn" href="${esc(wa)}" target="_blank" rel="noopener noreferrer" title="Abrir conversa no WhatsApp com ${esc(t.nome)}"><i data-lucide="message-circle"></i>WhatsApp</a>
          <button type="button" class="esc-tel-btn" data-cfh="copiar-tel" data-tel="${esc(t.tel)}" data-nome="${esc(t.nome)}" title="Copiar telefone: ${esc(t.tel)}" aria-label="Copiar telefone de ${esc(t.nome)}"><i data-lucide="phone"></i></button>
        </div>` : `<div class="esc-live-acts cfh-no-tel">${solo ? `<span class="esc-solo-chip" title="Falta do auxiliar neste dia"><i data-lucide="user-x"></i>Técnico solo</span>` : ''}<span>Sem telefone cadastrado</span></div>`}
      </article>`;
    };

    const bodyHtml = list.length
      ? `<div class="esc-live-stage">
          <button type="button" class="esc-live-nav prev" data-cfh="live-nav" data-dir="-1" aria-label="Anterior">‹</button>
          <div class="esc-live-track">${list.map(liveCard).join('')}</div>
          <button type="button" class="esc-live-nav next" data-cfh="live-nav" data-dir="1" aria-label="Próximo">›</button>
        </div>`
      : `<p class="cfh-empty-msg">${S.escala.err === 'erro'
          ? 'Não foi possível carregar a escala agora. Clique em Atualizar para tentar novamente.'
          : `Nenhum técnico escalado para trabalhar hoje (${pad2(agora.getDate())}/${pad2(agora.getMonth() + 1)}) no CF ${esc(cf)}.`}</p>`;

    slot.innerHTML = `<div class="cfh-card cfh-plantao-card">
      <div class="esc-live-sec">
        <div class="esc-live-head cfh-live-head">
          <div class="esc-live-title">
            <span class="esc-live-dot" aria-hidden="true"></span>
            EM CAMPO AGORA
            <b>${emCampo}/${n}</b>
          </div>
          <div class="cfh-live-right">
            <span class="esc-live-sub">Atualizado às ${pad2(agora.getHours())}:${pad2(agora.getMinutes())} · ★ fixados aparecem primeiro</span>
            ${list.length ? `<button type="button" class="cfh-btn-mini" data-cfh="copiar-escala" title="Copiar plantonistas do CF para WhatsApp"><i data-lucide="copy"></i><span>Copiar escala</span></button>` : ''}
            ${_podeEscala() ? `<button type="button" class="cfh-btn-mini" data-cfh="open-escala" title="Gerenciar escala completa"><i data-lucide="external-link"></i><span>Abrir Escala</span></button>` : ''}
          </div>
        </div>
        ${bodyHtml}
      </div>
    </div>`;

    if (typeof lucide !== 'undefined') lucide.createIcons({ nodes: Array.from(slot.querySelectorAll('[data-lucide]')) });
    _restoreFocusSel(slot, focoSel);
  }

  /* ── Seção 2: RAL, REC, Qualidade e HFC em colunas diferentes ── */
  function _colDefs(cf) {
    return [
      { kind: 'ral',  key: cf,           lbl: 'RAL',       sub: 'Falhas abertas',    isRal: true,  cls: 'is-ral'  },
      { kind: 'rec',  key: cf,           lbl: 'REC',       sub: 'Reclamações',       isRal: false, cls: 'is-rec'  },
      { kind: 'qual', key: _qKey() + cf, lbl: 'QUALIDADE', sub: 'RALs de Qualidade', isRal: true,  cls: 'is-qual' },
      { kind: 'hfc',  key: _hKey() + cf, lbl: 'HFC',       sub: 'Outages em tela',   isRal: true,  cls: 'is-hfc'  }
    ];
  }

  function _ticketCardHTML(it, def, comoPartes) {
    const tkId = def.kind === 'rec' ? 'rec' : 'ral';
    const isRal = def.isRal;
    const iden = typeof makeIdentity === 'function' ? makeIdentity(tkId, it) : `${tkId}:${it.ticket}`;
    const st = (_appStateObj().ticketStates && _appStateObj().ticketStates[iden]) || {};
    const tag = typeof getTicketTag === 'function' ? getTicketTag(st.eventColor) : null;
    const isNew = !!(_appStateObj().allNewIdentities && _appStateObj().allNewIdentities[tkId] && _appStateObj().allNewIdentities[tkId].has(iden));
    const mae = it.ralMae || it.vide || '';
    const notes = typeof getTicketNotes === 'function' ? getTicketNotes(iden) : [];
    const slaHtml = _slaBadgeHTML(it.abertura || '', def.kind, it.slaH || (def.kind === 'hfc' ? 6 : 0));

    const tkBtn = typeof makeTicketHTML === 'function' && def.kind !== 'hfc'
      ? makeTicketHTML(it.ticket, isRal, it.designacao)
      : `<span class="cfh-tk-code">${esc(it.ticket)}</span>`;
    const desigHtml = (it.designacao && it.designacao !== 'N/D')
      ? (typeof makeDesigHTML === 'function' ? makeDesigHTML(it.designacao, isRal) : esc(it.designacao))
      : '<span class="cfh-muted">Sem designação</span>';

    const mapRaw = _rawMapa();
    const mapTk = def.kind === 'hfc' ? 'hfc' : def.kind === 'qual' ? 'qual' : tkId;
    const mapId = `${mapTk}:${String(it.ticket || '').trim()}`;
    const mpEv = mapRaw[mapId] || null;

    const aut = typeof noteAutores === 'function' ? noteAutores(notes) : null;   /* v318: uma cor por pessoa */
    const notesHtml = notes.length ? `<div class="cfh-tk-notes">${aut ? aut.resumo() : ''}
      ${notes.map(n => `<div class="cfh-tk-note${n.cr ? ' is-cr' : ''}${aut ? aut.classe(n) : ''}">
        <div class="note-text">${typeof formatNoteHTML === 'function' ? formatNoteHTML(n.t) : esc(n.t)}</div>
        <div class="cfh-tk-note-meta">${aut ? aut.selo(n) : ''}${typeof noteMetaHTML === 'function' ? noteMetaHTML(n) : esc((n.by || '') + ' ' + (n.t || ''))}</div>
      </div>`).join('')}
    </div>` : '';

    const noteFormHtml = S.tkFilter.openNoteId === iden ? `<div class="cfh-note-form">
      <label class="sr-only" for="cfh-note-ta">Nota de atualização do ticket</label>
      <textarea class="cfh-note-ta" id="cfh-note-ta" rows="2" maxlength="300" aria-label="Nota de atualização do ticket" placeholder="Digite a nota de atualização...">${esc(S.tkFilter.noteDraft || '')}</textarea>
      <div class="cfh-note-form-acts">
        <button type="button" class="cfh-btn-mini" data-cfh="note-cancel">Cancelar</button>
        <button type="button" class="cfh-btn-mini cfh-btn-pri" data-cfh="note-save" data-id="${esc(iden)}">Salvar nota</button>
      </div>
    </div>` : '';

    const inner = `
      <div class="cfh-tk-top">
        <button type="button" class="cfh-tk-dot" data-cfh="cycle-tag" data-id="${esc(iden)}" title="${tag ? esc(tag.label + ' — clique para trocar') : 'Clique para classificar'}" aria-label="Classificar ticket ${esc(it.ticket)}"${tag ? ` style="background:${esc(tag.bg)};border-color:${esc(tag.bg)}"` : ''}></button>
        <div class="cfh-tk-head-mid">
          <div class="cfh-tk-num-row">
            ${tkBtn}
            ${isNew ? '<span class="new-badge">NOVO</span>' : ''}
            ${mae ? `<span class="ticket-mae-badge" title="Associado a ${esc(mae)}">🔗 ${esc(mae)}</span>` : ''}
          </div>
          ${tag ? `<button type="button" class="cfh-tk-tag" data-cfh="cycle-tag" data-id="${esc(iden)}" style="background:${esc(tag.bg)};color:${esc(tag.fg)}" title="Clique para alternar classificação">${esc(tag.label)}</button>` : ''}
        </div>
        <div class="cfh-tk-sla">${slaHtml}</div>
      </div>
      <div class="cfh-tk-desig" title="${esc(it.designacao || '')}">${desigHtml}</div>
      <div class="cfh-tk-meta">
        <span>${esc(it.abertura || '—')}</span>
        ${it.extra ? `<span class="cfh-tk-extra" title="${esc(it.extra)}">${esc(it.extra)}</span>` : ''}
      </div>
      ${notesHtml}
      ${noteFormHtml}
      <div class="cfh-tk-acts">
        <button type="button" class="cfh-tk-btn" data-cfh="open-note" data-id="${esc(iden)}" title="Adicionar nota">+ Nota</button>
        ${mpEv && Number.isFinite(+mpEv.lat) && Number.isFinite(+mpEv.lon)
          ? `<button type="button" class="cfh-tk-btn is-ev" data-cfh="focus-ev" data-lat="${mpEv.lat}" data-lon="${mpEv.lon}" data-evid="${esc(mapId)}" title="Ver endereço marcado no mapa abaixo">📍 Evento ✓</button>`
          : `<button type="button" class="cfh-tk-btn" data-cfh="open-col" data-kind="${esc(def.kind)}" data-ticket="${esc(it.ticket)}" title="Abrir modal para inserir endereço ou editar">📍 Evento</button>`}
        <button type="button" class="cfh-tk-btn cfh-tk-copy" data-cfh="copy-ticket" data-kind="${esc(def.kind)}" data-id="${esc(iden)}" title="Copiar para WhatsApp">Copiar</button>
        <button type="button" class="cfh-tk-btn" data-cfh="open-col" data-kind="${esc(def.kind)}" data-ticket="${esc(it.ticket)}" title="Abrir na tela completa do tipo">Abrir</button>
      </div>
    `;
    const cls = `cfh-tk-card${isNew ? ' is-new' : ''}${tag ? ' has-tag' : ''}${mae ? ' is-assoc' : ''}`;
    if (comoPartes) return { iden, cls, kind: def.kind, ticket: String(it.ticket ?? ''), tagBg: tag ? tag.bg : '', inner };   /* v300: para o React */
    return `<article class="${cls}" data-tk-card="${esc(iden)}" data-tk-kind="${esc(def.kind)}" data-ticket="${esc(it.ticket)}"${tag ? ` style="--cfh-tag:${esc(tag.bg)}"` : ''}>${inner}</article>`;
  }

  function renderTicketsCols() {
    const slot = document.getElementById('cfh-tickets-slot');
    if (!slot) return;
    const cf = S.cf;
    const cols = _colDefs(cf);
    const tags = typeof TICKET_TAGS !== 'undefined' && Array.isArray(TICKET_TAGS) ? TICKET_TAGS : [];

    const focoSel = _saveFocusSel(slot);
    const activeEl = document.activeElement;
    const isSearchFocused = activeEl && activeEl.id === 'cfh-tk-q';
    const isTaFocused = activeEl && activeEl.id === 'cfh-note-ta';
    const selStart = (isSearchFocused || isTaFocused) ? activeEl.selectionStart : null;
    if (isTaFocused && typeof activeEl.value === 'string') S.tkFilter.noteDraft = activeEl.value;

    const colData = cols.map(def => {
      const raw = _getBucket(def.kind, cf);
      const sorted = _sortTickets(raw, def.kind);
      const filtered = _filterTicketList(sorted, def.kind);
      const baseReais = def.kind === 'ral' ? raw.filter(i => !i.assoc && !i.ralMae) : raw;
      const realCount = baseReais.length;
      const lostCount = baseReais.filter(i => _slaState(i, def.kind).lost).length;
      return { def, raw, filtered, realCount, lostCount };
    });

    const viaReact = _cfhReact();
    if (viaReact) {
      _cfhMontar(slot, 'tickets', { cf, tags, f: S.tkFilter,
        cols: colData.map(({ def, raw, filtered, realCount, lostCount }) => ({ kind: def.kind, lbl: def.lbl, cls: def.cls, nRaw: raw.length, realCount, lostCount,
          cards: filtered.map(it => _ticketCardHTML(it, def, true)) })) });
    }
    const colsHtml = viaReact ? '' : colData.map(({ def, raw, filtered, realCount, lostCount }) => {
      const hiddenMob = S.tkFilter.mobileTab !== 'all' && S.tkFilter.mobileTab !== def.kind ? ' is-mob-hidden' : '';
      const cardsHtml = filtered.length
        ? filtered.map(it => _ticketCardHTML(it, def)).join('')
        : `<div class="cfh-col-empty">${raw.length ? 'Nenhum ticket corresponde ao filtro.' : `Sem ${esc(def.lbl)} no CF ${esc(cf)}.`}</div>`;
      return `<div class="cfh-col ${def.cls}${hiddenMob}" id="cfh-col-${esc(def.kind)}">
        <header class="cfh-col-head">
          <div class="cfh-col-title-wrap">
            <h3>${esc(def.lbl)}</h3>
            <span class="cfh-col-count">${realCount}</span>
            ${lostCount ? `<span class="cfh-col-lost" title="${lostCount} com SLA estourado">${lostCount} estourado</span>` : ''}
          </div>
          <div class="cfh-col-acts">
            ${def.kind === 'hfc' ? `<button type="button" class="cfh-btn-mini" data-cfh="new-hfc" title="Inserir OUTAGE HFC">+ HFC</button>` : ''}
            ${def.kind === 'rec' && filtered.length ? `<button type="button" class="cfh-btn-mini" data-cfh="critel-rec" title="Testar no Critel todas as RECs desta coluna" >TESTAR REC’S</button>` : ''}
            <button type="button" class="cfh-btn-mini" data-cfh="open-col" data-kind="${esc(def.kind)}" title="Abrir lista completa de ${esc(def.lbl)}">Lista</button>
          </div>
        </header>
        <div class="cfh-col-list">${cardsHtml}</div>
      </div>`;
    }).join('');

    const mobTabs = colData.map(({ def, realCount }) =>
      `<button type="button" class="mc-fbtn${S.tkFilter.mobileTab === def.kind ? ' is-on' : ''}" data-cfh="mob-tab" data-kind="${esc(def.kind)}" aria-pressed="${S.tkFilter.mobileTab === def.kind}">${esc(def.lbl)} (${realCount})</button>`
    ).join('');

    /* Preserva foco da busca/nota se o usuário está digitando */
    if (!viaReact) slot.innerHTML = `<div class="cfh-card cfh-tickets-wrap">
      <div class="cfh-sec-head">
        <div>
          <h2 class="cfh-sec-title"><i data-lucide="columns-4"></i><span>Tickets em Aberto por Categoria · CF ${esc(cf)}</span></h2>
          <p class="cfh-sec-sub">RAL, REC, Qualidade e HFC lado a lado com SLA ao vivo, notas da equipe e ações rápidas.</p>
        </div>
        <div class="cfh-tk-filters">
          <input type="search" id="cfh-tk-q" class="cfh-input" value="${esc(S.tkFilter.q)}" placeholder="Buscar ticket, designação ou nota…" aria-label="Buscar tickets do CF ${esc(cf)}">
          <select id="cfh-tk-tag" class="cfh-select" aria-label="Filtrar por classificação">
            <option value="">Todas classificações</option>
            ${tags.map(tg => `<option value="${esc(tg.key)}"${S.tkFilter.tag === tg.key ? ' selected' : ''}>${esc(tg.label)}</option>`).join('')}
            <option value="__none__"${S.tkFilter.tag === '__none__' ? ' selected' : ''}>Sem classificação</option>
          </select>
          <button type="button" class="mc-fbtn mc-fbtn--warn${S.tkFilter.critOnly ? ' is-on' : ''}" data-cfh="tk-crit" aria-pressed="${S.tkFilter.critOnly}">⚠ SLA &lt; 1h / Estourado</button>
        </div>
      </div>
      <div class="cfh-mob-col-tabs" role="group" aria-label="Alternar coluna no celular">
        <button type="button" class="mc-fbtn${S.tkFilter.mobileTab === 'all' ? ' is-on' : ''}" data-cfh="mob-tab" data-kind="all" aria-pressed="${S.tkFilter.mobileTab === 'all'}">Todas</button>
        ${mobTabs}
      </div>
      <div class="cfh-cols">${colsHtml}</div>
    </div>`;

    if (typeof lucide !== 'undefined') lucide.createIcons({ nodes: Array.from(slot.querySelectorAll('[data-lucide]')) });
    if (isSearchFocused) {
      const inp = document.getElementById('cfh-tk-q');
      if (inp) { inp.focus({ preventScroll: true }); if (selStart !== null) inp.setSelectionRange(selStart, selStart); }
    } else if (S.tkFilter.openNoteId) {
      const ta = document.getElementById('cfh-note-ta');
      if (ta) { ta.focus({ preventScroll: true }); if (selStart !== null) ta.setSelectionRange(selStart, selStart); }
    } else {
      _restoreFocusSel(slot, focoSel);
    }
  }

  /* ── Seção 3: Mapa de Calor + Gráficos de Acompanhamento ── */
  function renderMapaDailySvg(list) {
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
    const days = Array.from(byDay.values()).sort((a, b) => a.ms - b.ms).slice(-14);
    if (!days.length) {
      return `<div class="gd-card"><div class="gd-card-head"><h3 class="gd-card-title">Evolução Diária no Mapa</h3></div><div class="gd-muted cfh-chart-empty">Sem eventos georreferenciados neste recorte.</div></div>`;
    }
    const W = 460, H = 186, padL = 30, padR = 10, padT = 20, padB = 34;
    const rawMax = Math.max(1, ...days.map(d => d.total));
    const passo = Math.max(1, Math.ceil(rawMax / 4));
    const maxV = passo * 4;
    const slotW = (W - padL - padR) / days.length;
    const barW = Math.min(28, Math.max(10, slotW * 0.62));
    const plotH = H - padT - padB;
    const step = Math.max(1, Math.ceil(days.length / 7));
    let grid = '';
    for (let k = 0; k <= 4; k++) {
      const gy = padT + (plotH * k) / 4;
      grid += `<line x1="${padL}" y1="${gy.toFixed(1)}" x2="${W - padR}" y2="${gy.toFixed(1)}" stroke="var(--line-strong, rgba(148,163,184,0.3))" stroke-dasharray="${k === 4 ? '' : '3 4'}"/>`;
      grid += `<text x="${padL - 5}" y="${(gy + 4).toFixed(1)}" text-anchor="end" fill="var(--text-muted)" font-size="11">${passo * (4 - k)}</text>`;
    }
    const bars = days.map((d, i) => {
      const slotX = padL + i * slotW;
      const x = slotX + (slotW - barW) / 2;
      const hDraw = d.total ? Math.max(3, (d.total / maxV) * plotH) : 0;
      const y = padT + plotH - hDraw;
      const hcDraw = d.crit ? Math.max(3, (d.crit / maxV) * plotH) : 0;
      const sel = S.mapa.dia === d.dia;
      const showLbl = i % step === 0 || i === days.length - 1;
      const lblDia = d.dia === '(Sem data)' ? 'S/data' : d.dia.slice(0, 5);
      return `<g class="gd-svg-pt" data-cfh-dia="${esc(d.dia)}" role="button" tabindex="0" aria-label="${esc(d.dia)}: ${d.total} evento(s)">
        <title>${esc(d.dia)}: ${d.total} evento(s)${d.crit ? ` (${d.crit} Risco/Energia)` : ''}</title>
        <rect x="${slotX.toFixed(1)}" y="${padT}" width="${slotW.toFixed(1)}" height="${plotH}" fill="transparent"/>
        ${hDraw ? `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${barW.toFixed(1)}" height="${hDraw.toFixed(1)}" rx="4" fill="${sel ? 'var(--accent, #e50914)' : '#f97316'}" fill-opacity="${sel ? '1' : '0.84'}" stroke="${sel ? 'var(--text-main)' : 'none'}" stroke-width="1.5"/>` : ''}
        ${hcDraw ? `<rect x="${x.toFixed(1)}" y="${(padT + plotH - hcDraw).toFixed(1)}" width="${barW.toFixed(1)}" height="${hcDraw.toFixed(1)}" rx="3" fill="var(--v2-crit, #ef4444)"/>` : ''}
        <text x="${(x + barW / 2).toFixed(1)}" y="${Math.max(12, y - 4).toFixed(1)}" text-anchor="middle" fill="currentColor" font-size="11" font-weight="700">${d.total}</text>
        ${showLbl ? `<text x="${(x + barW / 2).toFixed(1)}" y="${H - 10}" text-anchor="middle" fill="var(--text-muted)" font-size="11">${esc(lblDia)}</text>` : ''}
      </g>`;
    }).join('');
    return `<div class="gd-card">
      <div class="gd-card-head"><h3 class="gd-card-title">Evolução Diária no Mapa</h3><span class="gd-card-hint"><i class="cfh-dot-ev" aria-hidden="true"></i>Eventos · <i class="cfh-dot-ral" aria-hidden="true"></i>Risco/Energia · Clique p/ filtrar</span></div>
      <div class="gd-svg-wrap"><svg class="gd-svg cfh-svg" viewBox="0 0 ${W} ${H}" role="group" aria-label="Evolução diária de eventos no mapa do CF ${esc(S.cf)}">
        ${grid}
        ${bars}
      </svg></div>
    </div>`;
  }

  function syncMapTheme() {
    const el = document.getElementById('cfh-map');
    if (!el) return;
    const escuro = typeof _mpEscuro === 'function' ? _mpEscuro() : document.documentElement.getAttribute('data-mode') !== 'light';
    el.classList.toggle('mp-escuro', escuro);
  }

  async function updateMapaLeaflet(list, grupos) {
    const el = document.getElementById('cfh-map');
    const emptyEl = document.getElementById('cfh-map-empty');
    if (!el) return;
    if (emptyEl) {
      emptyEl.hidden = list.length > 0;
      emptyEl.textContent = 'Sem eventos geolocalizados neste recorte.';
    }
    if (typeof _mpLibs !== 'function' || !(await _mpLibs())) {
      if (emptyEl && list.length > 0) {
        emptyEl.hidden = false;
        emptyEl.textContent = 'Mapa indisponível offline sem cache dos arquivos do mapa.';
      }
      return;
    }
    if (!document.getElementById('cfh-map')) return;

    if (!S.map) {
      const centro = typeof MAPA_CENTRO !== 'undefined' ? MAPA_CENTRO : [-22.9, -43.25];
      const maxCalor = typeof MAPA_CALOR_MAX !== 'undefined' ? MAPA_CALOR_MAX : 5;
      S.map = L.map(el, { zoomControl: true, scrollWheelZoom: true, attributionControl: true }).setView(centro, 11);
      S.tiles = (typeof _mpTiles === 'function' ? _mpTiles() : L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19 })).addTo(S.map);
      S.heat = L.heatLayer([], {
        radius: 18, blur: 13, maxZoom: 0, max: maxCalor, minOpacity: 0.22,
        gradient: { 0.15: '#fef3c7', 0.35: '#fde68a', 0.55: '#fbbf24', 0.75: '#f97316', 0.9: '#ef4444', 1: '#dc2626' }
      }).addTo(S.map);
      S.pins = L.layerGroup().addTo(S.map);
      S.map.attributionControl?.setPrefix(false);
      if (typeof ResizeObserver !== 'undefined') {
        S.resizeObs = new ResizeObserver(() => { if (S.map && S.open) S.map.invalidateSize(); });
        S.resizeObs.observe(el);
      }
      syncMapTheme();
    }

    const camada = S.mapa.camada || 'ambos';
    const toggle = (layer, on) => {
      if (!layer) return;
      if (on && !S.map.hasLayer(layer)) layer.addTo(S.map);
      if (!on && S.map.hasLayer(layer)) S.map.removeLayer(layer);
    };
    toggle(S.heat, camada !== 'pinos');
    toggle(S.pins, camada !== 'calor');

    S.heat.setLatLngs(grupos.map(g => [g.lat, g.lon, g.itens.length]));
    S.pins.clearLayers();
    S.markerById.clear();

    const riscoLbl = typeof MAPA_RISCO !== 'undefined' ? MAPA_RISCO : 'ÁREA DE RISCO';
    const energLbl = typeof MAPA_SEM_ENERGIA !== 'undefined' ? MAPA_SEM_ENERGIA : 'SEM ENERGIA';

    grupos.forEach(g => {
      const tipos = new Set(g.itens.map(x => x.tk));
      const tk = tipos.size > 1 ? 'mix' : ([...tipos][0] || 'ral');
      const risco = g.itens.some(x => x.classe === riscoLbl);
      const semEn = !risco && g.itens.some(x => x.classe === energLbl);
      const icone = risco && typeof _mpIconeRisco === 'function' ? _mpIconeRisco(g.itens.length)
        : semEn && typeof _mpIconeSemEnergia === 'function' ? _mpIconeSemEnergia(g.itens.length)
        : typeof _mpIcone === 'function' ? _mpIcone(tk, g.itens.length) : undefined;
      const m = L.marker([g.lat, g.lon], {
        ...(icone ? { icon: icone } : {}),
        keyboard: true,
        zIndexOffset: risco ? 1000 : semEn ? 900 : 0,
        title: g.itens.length > 1 ? `${g.itens.length} eventos neste local` : `${(g.itens[0].tk || 'ral').toUpperCase()} ${g.itens[0].ticket}`
      });
      if (typeof _mpPopupHTML === 'function') m.bindPopup(_mpPopupHTML(g), { maxWidth: 310 });
      g.itens.forEach(x => S.markerById.set(x.id, m));
      S.pins.addLayer(m);
    });

    setTimeout(() => {
      if (!S.map || !S.open) return;
      S.map.invalidateSize();
      if (S.pendingFit && list.length) {
        const b = L.latLngBounds(list.map(x => [x.lat, x.lon]));
        S.map.fitBounds(b.pad(0.24), { maxZoom: 15 });
        S.pendingFit = false;
      }
    }, 60);
  }

  async function focusOnMapa(lat, lon, evId) {
    const mapCard = document.getElementById('cfh-mapa-slot');
    if (mapCard) mapCard.scrollIntoView({ behavior: _reducedMotion() ? 'auto' : 'smooth', block: 'center' });
    if (!S.map) return;
    if (S.mapa.camada === 'calor') {
      S.mapa.camada = 'ambos';
      const { list, grupos } = getMapaCfEvents(S.cf);
      renderMapaSec();
      await updateMapaLeaflet(list, grupos);
    }
    S.map.setView([lat, lon], 16, { animate: !_reducedMotion() });
    if (evId && S.markerById.has(evId)) S.markerById.get(evId).openPopup();
  }

  function renderMapaSec() {
    const slot = document.getElementById('cfh-mapa-slot');
    if (!slot) return;
    const focoSel = _saveFocusSel(slot);
    const cf = S.cf;
    const f = S.mapa;
    const { list, grupos } = getMapaCfEvents(cf);
    const hotspots = grupos.filter(g => g.itens.length >= 2).sort((a, b) => b.itens.length - a.itens.length);
    const resumo = typeof _mpResumoTipos === 'function' ? _mpResumoTipos(list) : `${list.length} evento(s)`;
    const riscoLbl = typeof MAPA_RISCO !== 'undefined' ? MAPA_RISCO : 'ÁREA DE RISCO';
    const energLbl = typeof MAPA_SEM_ENERGIA !== 'undefined' ? MAPA_SEM_ENERGIA : 'SEM ENERGIA';

    const periodos = [['1', 'Hoje'], ['7', '7d'], ['15', '15d'], ['30', '30d'], ['60', '60d'], ['0', 'Todos']];
    const tipos = [['', 'Todos'], ['ral', 'RAL'], ['rec', 'REC'], ['hfc', 'HFC'], ['qual', 'Qualidade']];
    const camadas = [['ambos', 'Ambos'], ['pinos', 'Pinos'], ['calor', 'Mancha']];

    const gObj = G();
    const clsCard = gObj && typeof gObj.renderBarCard === 'function'
      ? gObj.renderBarCard({
          title: 'Por Classificação', hint: 'Clique para filtrar o mapa',
          items: gObj.countBy(list, x => x.classe || '(Sem classificação)'),
          filterKey: 'classe', activeVal: f.classe === '-' ? '(Sem classificação)' : f.classe,
          totalRef: list.length, maxItems: 8,
          colorFn: k => k === riscoLbl ? '#facc15' : k === energLbl ? '#f59e0b' : '#f97316'
        })
      : '';
    const tipoCard = gObj && typeof gObj.renderBarCard === 'function'
      ? gObj.renderBarCard({
          title: 'Por Tipo no Mapa', hint: 'Clique para filtrar por tipo',
          items: gObj.countBy(list, x => (TK_MAPA_META[x.tk] && TK_MAPA_META[x.tk].nome) || x.tk.toUpperCase()),
          filterKey: 'tkLabel', activeVal: f.tk ? ((TK_MAPA_META[f.tk] && TK_MAPA_META[f.tk].nome) || '') : '',
          totalRef: list.length, maxItems: 6,
          colorFn: k => {
            const found = Object.values(TK_MAPA_META).find(m => m.nome === k);
            return found ? found.cor : '#f97316';
          }
        })
      : '';

    const rankList = hotspots.length ? hotspots : grupos.slice(0, 8);
    const hotHtml = `<div class="gd-card mc-hotspots-card">
      <div class="gd-card-head">
        <h3 class="gd-card-title">${hotspots.length ? 'Pontos Reincidentes (≤ 40 m)' : 'Locais Recentes no Mapa'}</h3>
        <span class="gd-card-hint">${hotspots.length ? `${hotspots.length} foco(s)` : 'Clique para centralizar'}</span>
      </div>
      <div class="mc-hotspots-list cfh-hotspots-list">
        ${rankList.length ? rankList.slice(0, 10).map(gr => {
          const fst = gr.itens[0];
          const end = fst.end || fst.achado || `${gr.lat.toFixed(4)}, ${gr.lon.toFixed(4)}`;
          const res = typeof _mpResumoTipos === 'function' ? _mpResumoTipos(gr.itens) : `${gr.itens.length} ev.`;
          return `<button type="button" class="mc-hotspot-item" data-cfh="focus-ev" data-lat="${gr.lat}" data-lon="${gr.lon}" data-evid="${esc(fst.id)}">
            <div class="mc-hotspot-rank">${gr.itens.length}</div>
            <div class="cfh-hot-txt">
              <div class="cfh-hot-end" title="${esc(end)}">${esc(end)}</div>
              <div class="cfh-hot-sub">${esc(res)}${fst.classe ? ' · ' + esc(fst.classe) : ''}</div>
            </div>
          </button>`;
        }).join('') : '<div class="cfh-empty-msg">Nenhum evento geolocalizado nesta área no período selecionado.</div>'}
      </div>
    </div>`;

    /* Preserva container #cfh-map se já montado para evitar recriar Leaflet desnecessariamente */
    let mapCardEl = document.getElementById('cfh-map-card');
    if (!mapCardEl) {
      slot.innerHTML = `<div class="cfh-card">
        <div class="cfh-sec-head">
          <div>
            <h2 class="cfh-sec-title"><i data-lucide="map-pinned"></i><span>Mapa de Calor e Acompanhamento · CF ${esc(cf)}</span></h2>
            <p class="cfh-sec-sub" id="cfh-mapa-resumo">${esc(list.length)} evento(s) em ${esc(grupos.length)} local(is) · ${esc(resumo)}</p>
          </div>
          <div class="cfh-mapa-ctrls" id="cfh-mapa-ctrls"></div>
        </div>
        <div class="cfh-mapa-grid">
          <div class="gd-card mc-map-card" id="cfh-map-card">
            <div class="mc-map-wrap cfh-map-wrap">
              <div id="cfh-map" class="mc-map-el cfh-map-el" role="region" aria-label="Mapa de calor do CF ${esc(cf)}"></div>
              <div id="cfh-map-empty" class="mc-map-empty" hidden>Sem eventos geolocalizados neste recorte.</div>
            </div>
          </div>
          <div class="cfh-mapa-side" id="cfh-mapa-side"></div>
        </div>
      </div>`;
      if (typeof lucide !== 'undefined') lucide.createIcons({ nodes: Array.from(slot.querySelectorAll('[data-lucide]')) });
    } else {
      const resEl = document.getElementById('cfh-mapa-resumo');
      if (resEl) resEl.textContent = `${list.length} evento(s) em ${grupos.length} local(is) · ${resumo}`;
    }

    const ctrlsEl = document.getElementById('cfh-mapa-ctrls');
    const sideEl0 = document.getElementById('cfh-mapa-side');
    if (_cfhReact() && ctrlsEl && sideEl0) {   /* v301 (parte 12b): controles e gráficos do mapa pelo React; o mapa segue aqui */
      _cfhMontar(ctrlsEl, 'mapa-ctrls', { f, limpar: !!(f.classe || f.dia || f.tk), completo: typeof openMapaCalorDash === 'function' });
      const temBar = !!(gObj && typeof gObj.renderBarCard === 'function');
      _cfhMontar(sideEl0, 'mapa-lado', {
        list, cf, f, risco: riscoLbl, energ: energLbl, G: gObj, hotspots: hotspots.length, rank: rankList,
        resumoDe: itens => (typeof _mpResumoTipos === 'function' ? _mpResumoTipos(itens) : `${itens.length} ev.`),
        cls: temBar ? { title: 'Por Classificação', hint: 'Clique para filtrar o mapa', itemDe: x => x.classe || '(Sem classificação)', filterKey: 'classe',
          activeVal: f.classe === '-' ? '(Sem classificação)' : f.classe, totalRef: list.length, maxItems: 8,
          colorFn: k => k === riscoLbl ? '#facc15' : k === energLbl ? '#f59e0b' : '#f97316' } : null,
        tipo: temBar ? { title: 'Por Tipo no Mapa', hint: 'Clique para filtrar por tipo', itemDe: x => (TK_MAPA_META[x.tk] && TK_MAPA_META[x.tk].nome) || x.tk.toUpperCase(),
          filterKey: 'tkLabel', activeVal: f.tk ? ((TK_MAPA_META[f.tk] && TK_MAPA_META[f.tk].nome) || '') : '', totalRef: list.length, maxItems: 6,
          colorFn: k => { const found = Object.values(TK_MAPA_META).find(m => m.nome === k); return found ? found.cor : '#f97316'; } } : null
      });
      updateMapaLeaflet(list, grupos);
      _restoreFocusSel(slot, focoSel);
      return;
    }
    if (ctrlsEl) {
      ctrlsEl.innerHTML = `<div class="mc-seg-group" role="group" aria-label="Período do mapa">${periodos.map(([v, l]) => `<button type="button" class="mc-fbtn${f.periodo === v ? ' is-on' : ''}" data-cfh="mp-per" data-v="${v}" aria-pressed="${f.periodo === v}">${l}</button>`).join('')}</div>
        <div class="mc-seg-group" role="group" aria-label="Tipo no mapa">${tipos.map(([v, l]) => `<button type="button" class="mc-fbtn${f.tk === v ? ' is-on' : ''}" data-cfh="mp-tk" data-v="${v}" aria-pressed="${f.tk === v}">${l}</button>`).join('')}</div>
        <div class="mc-seg-group" role="group" aria-label="Camada">${camadas.map(([v, l]) => `<button type="button" class="mc-fbtn${f.camada === v ? ' is-on' : ''}" data-cfh="mp-camada" data-v="${v}" aria-pressed="${f.camada === v}">${l}</button>`).join('')}</div>
        ${(f.classe || f.dia || f.tk) ? `<button type="button" class="cfh-btn-mini" data-cfh="mp-clear">Limpar filtros</button>` : ''}
        ${typeof openMapaCalorDash === 'function' ? `<button type="button" class="cfh-btn-mini" data-cfh="open-mapa-dash" title="Abrir dashboard completo do Mapa de Calor">Mapa Completo</button>` : ''}`;
    }

    const sideEl = document.getElementById('cfh-mapa-side');
    if (sideEl) {
      sideEl.innerHTML = `<div class="cfh-mapa-charts">${renderMapaDailySvg(list)}${clsCard}${tipoCard}${hotHtml}</div>`;
    }

    updateMapaLeaflet(list, grupos);
    _restoreFocusSel(slot, focoSel);
  }

  /* ── Seção 4: Linha do Tempo + Gráficos de Relatório da Área ── */
  function _svgAberturasPeriodo(rel) {
    const dias = [];
    const d0 = new Date(rel.desde); d0.setHours(0, 0, 0, 0);
    const nd = Math.max(1, Math.min(31, Math.round((rel.ate - d0.getTime()) / DIA_MS) + 1));
    for (let i = 0; i < nd; i++) dias.push(d0.getTime() + i * DIA_MS);
    const vr = dias.map(d => rel.ralAb.porDia[d] || 0);
    const vc = dias.map(d => rel.recAb.porDia[d] || 0);
    let max = Math.max(1, ...vr, ...vc);
    const passo = Math.max(1, Math.ceil(max / 4)); max = passo * 4;

    const W = 500, H = 205, padL = 32, padR = 12, padT = 18, padB = 36;
    const plotW = W - padL - padR, plotH = H - padT - padB;
    const bw = plotW / dias.length, bar = Math.min(16, Math.max(4, bw / 2.6));
    const stepLbl = Math.max(1, Math.ceil(dias.length / 8));

    let g = '';
    for (let i = 0; i <= 4; i++) {
      const y = padT + (plotH * i) / 4;
      g += `<line x1="${padL}" x2="${W - padR}" y1="${y.toFixed(1)}" y2="${y.toFixed(1)}" stroke="var(--line-strong, rgba(148,163,184,.28))" stroke-dasharray="${i === 4 ? '' : '3 4'}"/>`;
      g += `<text x="${padL - 5}" y="${(y + 4).toFixed(1)}" text-anchor="end" fill="var(--text-muted)" font-size="11">${passo * (4 - i)}</text>`;
    }
    dias.forEach((d, i) => {
      const x0 = padL + bw * i + bw / 2;
      const hr = (vr[i] / max) * plotH, hc = (vc[i] / max) * plotH;
      const dtLbl = new Date(d).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
      g += `<g><title>${dtLbl}: ${vr[i]} RAL · ${vc[i]} REC</title>`;
      if (vr[i]) g += `<rect x="${(x0 - bar - 1).toFixed(1)}" y="${(padT + plotH - hr).toFixed(1)}" width="${bar.toFixed(1)}" height="${hr.toFixed(1)}" rx="2.5" fill="#ef4444"/>`;
      if (vc[i]) g += `<rect x="${(x0 + 1).toFixed(1)}" y="${(padT + plotH - hc).toFixed(1)}" width="${bar.toFixed(1)}" height="${hc.toFixed(1)}" rx="2.5" fill="#3b82f6"/>`;
      g += `</g>`;
      if (i % stepLbl === 0 || i === dias.length - 1) {
        g += `<text x="${x0.toFixed(1)}" y="${H - 12}" text-anchor="middle" fill="var(--text-muted)" font-size="11">${dtLbl}</text>`;
      }
    });

    return `<div class="gd-card cfh-rel-card">
      <div class="gd-card-head">
        <h3 class="gd-card-title">Aberturas por Dia (${esc(rel.lbl)})</h3>
        <span class="gd-card-hint"><i class="cfh-dot-ral" aria-hidden="true"></i>${rel.ralAb.total} RAL · <i class="cfh-dot-rec" aria-hidden="true"></i>${rel.recAb.total} REC</span>
      </div>
      <div class="gd-svg-wrap"><svg class="gd-svg cfh-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Aberturas por dia no CF ${esc(S.cf)}">${g}</svg></div>
    </div>`;
  }

  function _svgSlaFechados(rel) {
    const linhas = rel.sla;
    const rows = linhas.map(l => {
      const tot = l.dentro + l.fora;
      const pOkExact = tot ? (l.dentro / tot) * 100 : 0;
      const wOk = l.dentro ? Math.max(2, pOkExact) : 0;
      const wNo = l.fora ? Math.max(2, 100 - wOk) : 0;
      const pOkTxt = tot ? Math.round(pOkExact) : 0;
      return `<div class="cfh-sla-row">
        <div class="cfh-sla-head">
          <strong>${esc(l.nome)}</strong>
          <span>${tot ? `${l.dentro} no prazo (${pOkTxt}%) · ${l.fora} fora` : 'Sem fechamentos registrados no período'}</span>
        </div>
        <div class="cfh-sla-bar" role="img" aria-label="${esc(l.nome)}: ${l.dentro} no prazo e ${l.fora} fora">
          ${tot ? `${wOk ? `<span class="is-ok" style="width:${wOk.toFixed(2)}%"></span>` : ''}${wNo ? `<span class="is-fora" style="width:${wNo.toFixed(2)}%"></span>` : ''}` : '<span class="is-zero"></span>'}
        </div>
      </div>`;
    }).join('');
    return `<div class="gd-card cfh-rel-card">
      <div class="gd-card-head">
        <h3 class="gd-card-title">Fechados no Prazo vs Fora do Prazo</h3>
        <span class="gd-card-hint">RAL 6h · REC 4h · HFC</span>
      </div>
      <div class="cfh-sla-rows">${rows}</div>
    </div>`;
  }

  function _svgComparativoRegiao(rel) {
    const items = rel.comp;
    if (!items.length) return '';
    const rawMax = Math.max(1, ...items.map(x => Math.max(x.ral, x.rec)));
    const passo = Math.max(1, Math.ceil(rawMax / 4));
    const max = passo * 4;
    const W = 500, H = 205, padL = 32, padR = 10, padT = 22, padB = 34;
    const plotW = W - padL - padR, plotH = H - padT - padB;
    const slotW = plotW / items.length, bw = Math.min(18, Math.max(5, slotW * 0.34));

    let g = '';
    for (let i = 0; i <= 4; i++) {
      const y = padT + (plotH * i) / 4;
      g += `<line x1="${padL}" x2="${W - padR}" y1="${y.toFixed(1)}" y2="${y.toFixed(1)}" stroke="var(--line-strong, rgba(148,163,184,.28))" stroke-dasharray="${i === 4 ? '' : '3 4'}"/>`;
      g += `<text x="${padL - 5}" y="${(y + 4).toFixed(1)}" text-anchor="end" fill="var(--text-muted)" font-size="11">${passo * (4 - i)}</text>`;
    }
    items.forEach((x, i) => {
      const slotX = padL + slotW * i, cx = slotX + slotW * 0.5;
      const hr = x.ral ? Math.max(2, (x.ral / max) * plotH) : 0;
      const hc = x.rec ? Math.max(2, (x.rec / max) * plotH) : 0;
      const hi = x.isAtual;
      g += `<g class="cfh-comp-grp${hi ? ' is-atual' : ''}" data-cfh="switch-cf" data-cf="${esc(x.cf)}" role="button" tabindex="0" aria-label="${esc(x.cf)}: ${x.ral} RAL e ${x.rec} REC">
        <title>${esc(x.cf)}: ${x.ral} RAL · ${x.rec} REC (clique para abrir ${esc(x.cf)})</title>
        <rect x="${slotX.toFixed(1)}" y="${padT - 8}" width="${slotW.toFixed(1)}" height="${plotH + 34}" fill="transparent"/>
        ${hi ? `<rect x="${(cx - slotW * 0.45).toFixed(1)}" y="${padT - 8}" width="${(slotW * 0.9).toFixed(1)}" height="${plotH + 14}" rx="6" fill="color-mix(in srgb, var(--accent, #e50914) 18%, transparent)" stroke="color-mix(in srgb, var(--accent, #e50914) 55%, transparent)" stroke-width="1"/>` : ''}
        ${hr ? `<rect x="${(cx - bw - 1).toFixed(1)}" y="${(padT + plotH - hr).toFixed(1)}" width="${bw.toFixed(1)}" height="${hr.toFixed(1)}" rx="2.5" fill="#ef4444" fill-opacity="${hi ? '1' : '0.72'}"/>` : ''}
        ${hc ? `<rect x="${(cx + 1).toFixed(1)}" y="${(padT + plotH - hc).toFixed(1)}" width="${bw.toFixed(1)}" height="${hc.toFixed(1)}" rx="2.5" fill="#3b82f6" fill-opacity="${hi ? '1' : '0.72'}"/>` : ''}
        <text x="${cx.toFixed(1)}" y="${H - 11}" text-anchor="middle" fill="${hi ? 'var(--text-main)' : 'var(--text-muted)'}" font-weight="${hi ? '800' : '600'}" font-size="11">${esc(x.cf)}</text>
      </g>`;
    });

    return `<div class="gd-card cfh-rel-card">
      <div class="gd-card-head">
        <h3 class="gd-card-title">Comparativo · ${esc(rel.reg || 'Região')}</h3>
        <span class="gd-card-hint"><i class="cfh-dot-ral" aria-hidden="true"></i>RAL · <i class="cfh-dot-rec" aria-hidden="true"></i>REC · Clique p/ trocar</span>
      </div>
      <div class="gd-svg-wrap"><svg class="gd-svg cfh-svg" viewBox="0 0 ${W} ${H}" role="group" aria-label="Comparativo RAL e REC na região ${esc(rel.reg || '')}">${g}</svg></div>
    </div>`;
  }

  function _tlTipShow(col) {
    const holder = col.closest('.cfh-tl-chart');
    const tip = holder && holder.querySelector('.tl-tip');
    if (!tip) return;
    const T = S.tl.tk.toUpperCase();
    const h = +col.dataset.tlBucket, a = +col.dataset.le, b = +col.dataset.gt, win = col.dataset.win;
    const pLe = `<i class="tl-key tl-key-le"></i>${a} até 24h`, pGt = `<i class="tl-key tl-key-gt"></i>${b} mais de 24h`;
    const det = win === 'le' ? pLe : win === 'gt' ? pGt : `${pLe} · ${pGt}`;
    const hTxt = typeof _tlHH === 'function' ? _tlHH(h) : pad2(h);
    tip.innerHTML = `<b>${hTxt}h · ${a + b} ${esc(T)}</b><span>${det}</span><em>Toque para ver a lista</em>`;
    tip.hidden = false;
    const hr = holder.getBoundingClientRect(), cr = col.getBoundingClientRect(), sx = holder.scrollLeft;
    const x = Math.min(Math.max(cr.left - hr.left + sx + cr.width / 2, sx + tip.offsetWidth / 2 + 4), sx + hr.width - tip.offsetWidth / 2 - 4);
    tip.style.left = x + 'px';
  }
  function _tlTipHide(holder) { const tip = holder && holder.querySelector('.tl-tip'); if (tip) tip.hidden = true; }

  function renderRelatorioSec() {
    const slot = document.getElementById('cfh-rel-slot');
    if (!slot) return;
    const cf = S.cf;
    const focoSel = _saveFocusSel(slot);

    /* A. Linha do Tempo (reutilizando _tlData e _tlSVG de timeline.js com rolagem no celular) */
    let tlHtml = '', tlReact = null;
    if (typeof _tlData === 'function' && typeof _tlSVG === 'function') {
      const tk = S.tl.tk, win = S.tl.win;
      const d = _tlData(tk, cf, cf);
      const pct = v => d.total ? Math.round((v / d.total) * 100) : 0;
      let ph = -1, pv = 0;
      if (typeof TL_HOURS !== 'undefined' && typeof _tlHourItems === 'function') {
        TL_HOURS.forEach(h => { const n = _tlHourItems(d, h, win).length; if (n > pv) { pv = n; ph = h; } });
      }
      const cw = Math.max(300, (slot.clientWidth || 960) - 48);
      const minW = typeof TL_MIN_W !== 'undefined' ? TL_MIN_W : 1104;
      const needScroll = cw < minW && !!(global.matchMedia && global.matchMedia('(max-width: 760px), (pointer: coarse)').matches);
      const geo = {};
      const svg = _tlSVG(tk, d, win, needScroll ? minW : Math.min(1180, cw), 'cfh' + cf, geo);
      const yAxis = needScroll && typeof _tlYAxis === 'function' ? _tlYAxis(geo) : '';
      const T = tk.toUpperCase();
      tlReact = { tk, win, d, ph, pv, needScroll, graficoHtml: `${yAxis}${svg}<div class="tl-tip" hidden></div>` };
      tlHtml = `<section class="v2-timeline cfh-timeline" data-cfh-tl="${esc(cf)}">
        <div class="tl-head">
          <div class="tl-title-wrap">
            <span class="tl-dot"></span>
            <div>
              <div class="tl-title">Linha do Tempo · ${esc(T)} · ${esc(cf)}</div>
              <div class="tl-sub">Volume por hora de abertura (00h–23:59) · <i class="tl-key tl-key-le"></i>≤ 24h <i class="tl-key tl-key-gt"></i>&gt; 24h</div>
            </div>
          </div>
          <div class="tl-ctrls">
            <div class="tl-seg" role="group" aria-label="Tipo na Linha do Tempo">
              <button type="button" class="${tk === 'ral' ? 'on' : ''}" data-cfh="tl-tk" data-v="ral" aria-pressed="${tk === 'ral'}">RAL</button>
              <button type="button" class="${tk === 'rec' ? 'on' : ''}" data-cfh="tl-tk" data-v="rec" aria-pressed="${tk === 'rec'}">REC</button>
            </div>
            <div class="tl-seg" role="group" aria-label="Janela de tempo na Linha do Tempo">
              <button type="button" class="${win === 'all' ? 'on' : ''}" data-cfh="tl-win" data-v="all" aria-pressed="${win === 'all'}">Todas</button>
              <button type="button" class="${win === 'le' ? 'on' : ''}" data-cfh="tl-win" data-v="le" aria-pressed="${win === 'le'}">≤ 24h</button>
              <button type="button" class="${win === 'gt' ? 'on' : ''}" data-cfh="tl-win" data-v="gt" aria-pressed="${win === 'gt'}">&gt; 24h</button>
            </div>
            <span class="tl-pill"><b>${d.total}</b> ${tk === 'ral' ? 'RALs de falha' : 'RECs'}</span>
          </div>
        </div>
        <div class="tl-body">
          <div class="tl-cards">
            <div class="tl-card tl-le${win === 'gt' ? ' dim' : ''}"><div class="tl-card-top"><span>Dentro de 24h (≤ 24h)</span><b>${d.le} <small>(${pct(d.le)}%)</small></b></div><div class="tl-track"><i style="width:${pct(d.le)}%"></i></div></div>
            <div class="tl-card tl-gt${win === 'le' ? ' dim' : ''}"><div class="tl-card-top"><span>Mais de 24h (&gt; 24h)</span><b>${d.gt} <small>(${pct(d.gt)}%)</small></b></div><div class="tl-track"><i style="width:${pct(d.gt)}%"></i></div></div>
            <div class="tl-card tl-peak"><div class="tl-card-top"><span>Hora de pico</span></div><b class="tl-peak-v">${ph < 0 ? '—' : `${pad2(ph)}h <small>${pv} ${pv > 1 ? T + 's' : T}</small>`}</b></div>
          </div>
          <div class="tl-chart cfh-tl-chart${needScroll ? ' tl-scroll' : ''}">${yAxis}${svg}<div class="tl-tip" hidden></div></div>
          ${d.semData ? `<div class="tl-note">${d.semData} ${T} sem data de abertura não entra${d.semData > 1 ? 'm' : ''} no gráfico.</div>` : ''}
        </div>
      </section>`;
    }

    /* B. Gráficos de Relatório da área */
    const rel = getRelatorioData(cf, S.rel.periodo);
    const periodosRel = [['dia', 'Hoje'], ['sem', '7 dias'], ['mes', '30 dias']];
    const miniHtml = (typeof SirUI !== 'undefined' && typeof SirUI.miniGrafico === 'function')
      ? `<div class="gd-card cfh-rel-card cfh-rel-mini">
          <div class="gd-card-head"><h3 class="gd-card-title">Curva de Aberturas nas Últimas 24h</h3><span class="gd-card-hint">Média móvel 3h · mesma escala do painel</span></div>
          <div class="cfh-mini-wrap">${SirUI.miniGrafico(cf)}</div>
        </div>`
      : '';

    if (_cfhReact()) {   /* v301 (parte 12b): relatório pelo React */
      _cfhMontar(slot, 'relatorio', { cf, periodo: S.rel.periodo, tl: tlReact, rel, DIA_MS, pad2,
        gerencial: typeof openRelatorios === 'function' && ['gmaster', 'gerencia', 'dev'].includes(_nivel()),
        miniHtml: (typeof SirUI !== 'undefined' && typeof SirUI.miniGrafico === 'function') ? SirUI.miniGrafico(cf) : null });
      _restoreFocusSel(slot, focoSel);
      return;
    }
    slot.innerHTML = `<div class="cfh-card">
      <div class="cfh-sec-head">
        <div>
          <h2 class="cfh-sec-title"><i data-lucide="bar-chart-3"></i><span>Gráficos de Acompanhamento e Relatório · CF ${esc(cf)}</span></h2>
          <p class="cfh-sec-sub">Linha do tempo horária, volume diário, desempenho de SLA, comparativo regional e tendência 24h.</p>
        </div>
        <div class="cfh-rel-ctrls">
          <div class="mc-seg-group" role="group" aria-label="Período do relatório">
            ${periodosRel.map(([v, l]) => `<button type="button" class="mc-fbtn${S.rel.periodo === v ? ' is-on' : ''}" data-cfh="rel-per" data-v="${v}" aria-pressed="${S.rel.periodo === v}">${l}</button>`).join('')}
          </div>
          ${typeof openRelatorios === 'function' && ['gmaster', 'gerencia', 'dev'].includes(_nivel())
            ? `<button type="button" class="cfh-btn-mini" data-cfh="open-relatorios"><i data-lucide="file-spreadsheet"></i><span>Relatórios Gerenciais</span></button>`
            : ''}
        </div>
      </div>
      ${tlHtml}
      <div class="cfh-rel-grid">
        ${_svgAberturasPeriodo(rel)}
        ${_svgSlaFechados(rel)}
        ${_svgComparativoRegiao(rel)}
        ${miniHtml}
      </div>
    </div>`;

    if (typeof lucide !== 'undefined') lucide.createIcons({ nodes: Array.from(slot.querySelectorAll('[data-lucide]')) });
    _restoreFocusSel(slot, focoSel);
  }

  function renderDynamicParts() {
    global.SirFila?.desenhar();   /* v331: Atacar agora deste CF (js/fila.js) */
    renderKpis();
    renderPlantao();
    renderTicketsCols();
    renderMapaSec();
    renderRelatorioSec();
  }

  function refreshAll() {
    if (!S.open) return;
    S.pendingFit = true;
    renderDynamicParts();
    loadEscalaHoje();
    if (typeof mapaCarregar === 'function') Promise.resolve(mapaCarregar()).then(() => { if (S.open) renderMapaSec(); });
    if (typeof pullSharedNotes === 'function') Promise.resolve(pullSharedNotes(true)).then(() => { if (S.open) renderTicketsCols(); });
  }

  /* ── Eventos delegados do Overlay ── */
  function bindOverlayEvents(ov) {
    ov.addEventListener('click', e => {
      /* Clique em coluna da Linha do Tempo dentro do CF Hub */
      const tlCol = e.target.closest('.cfh-timeline [data-tl-bucket]');
      if (tlCol) {
        const h = parseInt(tlCol.dataset.tlBucket, 10);
        if (h >= 0 && h < 24 && typeof _tlData === 'function' && typeof _tlHourItems === 'function' && typeof openModal === 'function') {
          const md = _modalDataObj();
          const key = `TL_CFH_${S.cf}_${h}`;
          ['ral', 'rec'].forEach(tk => { md[tk][key] = _tlHourItems(_tlData(tk, S.cf, S.cf), h, S.tl.win); });
          const w = S.tl.win === 'le' ? ' · ≤ 24h' : S.tl.win === 'gt' ? ' · > 24h' : '';
          openModal(key, S.tl.tk === 'ral', `${S.tl.tk.toUpperCase()} :: aberto ${pad2(h)}:00–${pad2(h)}:59${w} · ${S.cf}`);
        }
        return;
      }
      /* Clique em link de ticket / designação dentro das colunas */
      const tkLnk = e.target.closest('.ticket-link');
      if (tkLnk && tkLnk.dataset.url) {
        if (typeof openTicketWindow === 'function') openTicketWindow(tkLnk.dataset.url);
        return;
      }
      const dLnk = e.target.closest('.desig-link');
      if (dLnk && dLnk.dataset.url) {
        abrirDesignacao(dLnk.dataset.url);
        return;
      }
      /* Clique em barra do gráfico de classificação/tipo (SirGestaoDash.renderBarCard) */
      const filtBtn = e.target.closest('[data-filter-key]');
      if (filtBtn) {
        const fk = filtBtn.dataset.filterKey, fv = filtBtn.dataset.filterVal;
        if (fk === 'classe') {
          const val = fv === '(Sem classificação)' ? '-' : fv;
          S.mapa.classe = S.mapa.classe === val ? '' : val;
          S.pendingFit = true;
          renderMapaSec();
        } else if (fk === 'tkLabel') {
          const found = Object.entries(TK_MAPA_META).find(([, m]) => m.nome === fv);
          const tkCod = found ? found[0] : '';
          S.mapa.tk = S.mapa.tk === tkCod ? '' : tkCod;
          S.pendingFit = true;
          renderMapaSec();
        }
        return;
      }
      const diaEl = e.target.closest('[data-cfh-dia]');
      if (diaEl) {
        const d = diaEl.dataset.cfhDia;
        S.mapa.dia = S.mapa.dia === d ? '' : d;
        S.pendingFit = true;
        renderMapaSec();
        return;
      }

      const b = e.target.closest('[data-cfh]');
      if (!b) return;
      const a = b.dataset.cfh;

      if (a === 'close') { closeCfHub(); return; }
      if (a === 'refresh') { refreshAll(); notify(`Dados do CF ${S.cf} atualizados`, 'success'); return; }
      if (a === 'pdf') {
        if (global.SirPdfCF && typeof global.SirPdfCF.exportarPdfCF === 'function') global.SirPdfCF.exportarPdfCF(b, S.cf);
        else if (typeof global.exportarPdfCF === 'function') global.exportarPdfCF(b, S.cf);
        return;
      }
      if (a === 'open-escala') { if (_podeEscala() && typeof global.openEscala === 'function') global.openEscala(); return; }
      if (a === 'open-mapa-dash') { if (typeof global.openMapaCalorDash === 'function') global.openMapaCalorDash(); return; }
      if (a === 'open-relatorios') { if (typeof global.openRelatorios === 'function') global.openRelatorios(); return; }
      if (a === 'new-hfc') {
        if (typeof global.abrirInserirHfc === 'function') {
          global.abrirInserirHfc();
          const selH = document.getElementById('hfc-cf');
          if (selH && [...selH.options].some(o => o.value === S.cf)) selH.value = S.cf;
        }
        return;
      }
      if (a === 'jump') {
        const alvo = document.getElementById(b.dataset.target);
        if (alvo) alvo.scrollIntoView({ behavior: _reducedMotion() ? 'auto' : 'smooth', block: 'start' });
        return;
      }
      if (a === 'critel-cf') {   /* v350: todas as RECs do CF, mesmo as escondidas pela busca ou pelo filtro */
        testarDesignacoesCritel(_getBucket('rec', S.cf).map(i => i.designacao), `Nenhuma REC do CF ${S.cf} tem designação para testar`);
        return;
      }
      if (a === 'critel-rec') { testarTodasCritel(document.getElementById('cfh-col-rec'), '[data-tk-card]'); return; }   /* v344 */
      if (a === 'switch-cf' && b.dataset.cf) { openCfHub(b.dataset.cf); return; }
      if (a === 'live-nav') {
        const track = ov.querySelector('.esc-live-track');
        if (track) track.scrollBy({ left: (+b.dataset.dir || 1) * 480, behavior: _reducedMotion() ? 'auto' : 'smooth' });
        return;
      }
      if (a === 'fav-tec') {
        _favToggle(b.dataset.id);
        renderPlantao();
        return;
      }
      if (a === 'copiar-tel') {
        const tel = b.dataset.tel || '';
        const copyFn = typeof _waWrite === 'function' ? _waWrite(tel) : navigator.clipboard.writeText(tel).then(() => true, () => false);
        Promise.resolve(copyFn).then(ok => notify(ok ? `Telefone de ${b.dataset.nome || 'técnico'} copiado!` : 'Não foi possível copiar', ok ? 'success' : 'error'));
        return;
      }
      if (a === 'copiar-escala') {
        const txt = formatarCopiaPlantao(S.cf);
        if (!txt) { notify('Nenhum técnico escalado hoje neste CF', 'info'); return; }
        const copyFn = typeof _waWrite === 'function' ? _waWrite(txt) : navigator.clipboard.writeText(txt).then(() => true, () => false);
        Promise.resolve(copyFn).then(ok => notify(ok ? `Escala de ${S.cf} copiada para o WhatsApp!` : 'Não foi possível copiar', ok ? 'success' : 'error'));
        return;
      }
      if (a === 'tk-crit') {
        S.tkFilter.critOnly = !S.tkFilter.critOnly;
        renderTicketsCols();
        return;
      }
      if (a === 'mob-tab') {
        S.tkFilter.mobileTab = b.dataset.kind || 'all';
        renderTicketsCols();
        return;
      }
      if (a === 'cycle-tag') {
        const id = b.dataset.id;
        if (!id || typeof EVENT_COLORS === 'undefined' || typeof persistTicketState !== 'function') return;
        const st = (_appStateObj().ticketStates && _appStateObj().ticketStates[id]) || {};
        const cur = st.eventColor || 'none';
        const nxt = EVENT_COLORS[(EVENT_COLORS.indexOf(cur) + 1) % EVENT_COLORS.length];
        persistTicketState(id, { eventColor: nxt });
        renderTicketsCols();
        return;
      }
      if (a === 'open-note') {
        const id = b.dataset.id;
        S.tkFilter.noteDraft = '';
        S.tkFilter.openNoteId = S.tkFilter.openNoteId === id ? '' : id;
        renderTicketsCols();
        return;
      }
      if (a === 'note-cancel') {
        S.tkFilter.openNoteId = '';
        S.tkFilter.noteDraft = '';
        renderTicketsCols();
        return;
      }
      if (a === 'note-save') {
        const id = b.dataset.id;
        const ta = document.getElementById('cfh-note-ta');
        const txt = ta ? ta.value.replace(/\r\n?/g, '\n').replace(/[ \t]+\n/g, '\n').trim() : '';
        S.tkFilter.openNoteId = '';
        S.tkFilter.noteDraft = '';
        if (!txt) { renderTicketsCols(); return; }
        if (typeof notesOp === 'function') {
          Promise.resolve(notesOp(id, 'add', { text: txt })).then(() => {
            if (S.open) { renderTicketsCols(); renderKpis(); }
          });
        }
        return;
      }
      if (a === 'focus-ev') {
        focusOnMapa(+b.dataset.lat, +b.dataset.lon, b.dataset.evid);
        return;
      }
      if (a === 'copy-ticket') {
        const kind = b.dataset.kind, iden = b.dataset.id;
        const bucket = _getBucket(kind, S.cf);
        const tkId = kind === 'rec' ? 'rec' : 'ral';
        const isRal = kind !== 'rec';
        const item = bucket.find(it => (typeof makeIdentity === 'function' ? makeIdentity(tkId, it) : `${tkId}:${it.ticket}`) === iden);
        if (!item) return;
        const isQualOrHfc = kind === 'qual' || kind === 'hfc' || item.extra === 'QUALIDADE' || !!item.hfc;
        const notes = typeof getTicketNotes === 'function' ? getTicketNotes(iden) : [];
        if (!isQualOrHfc && notes.length && typeof _waOpenNotesPicker === 'function') {
          _waOpenNotesPicker(b, item, isRal, notes);
          return;
        }
        if (typeof formatTicketWA === 'function') {
          const text = isQualOrHfc ? formatTicketWA(item, isRal) : formatTicketWA(item, isRal, { notes: [] });
          const copyFn = typeof _waWrite === 'function' ? _waWrite(text) : navigator.clipboard.writeText(text).then(() => true, () => false);
          Promise.resolve(copyFn).then(ok => notify(ok ? 'Ticket copiado — cole no WhatsApp' : 'Não foi possível copiar', ok ? 'success' : 'error'));
        }
        return;
      }
      if (a === 'open-col') {
        const def = _colDefs(S.cf).find(d => d.kind === b.dataset.kind);
        if (def && typeof openModal === 'function') {
          const tit = typeof listTitle === 'function' ? listTitle(def.kind, S.cf) : `${def.lbl} · ${S.cf}`;
          openModal(def.key, def.isRal, tit, b.dataset.ticket || null);
        }
        return;
      }
      if (a === 'mp-per') { S.mapa.periodo = b.dataset.v; S.pendingFit = true; renderMapaSec(); renderKpis(); return; }
      if (a === 'mp-tk') { S.mapa.tk = b.dataset.v; S.pendingFit = true; renderMapaSec(); return; }
      if (a === 'mp-camada') { S.mapa.camada = b.dataset.v; renderMapaSec(); return; }
      if (a === 'mp-clear') { S.mapa.tk = ''; S.mapa.classe = ''; S.mapa.dia = ''; S.pendingFit = true; renderMapaSec(); return; }
      if (a === 'tl-tk') { S.tl.tk = b.dataset.v; renderRelatorioSec(); return; }
      if (a === 'tl-win') { S.tl.win = b.dataset.v; renderRelatorioSec(); return; }
      if (a === 'rel-per') { S.rel.periodo = b.dataset.v; renderRelatorioSec(); return; }
    });

    ov.addEventListener('change', e => {
      if (e.target.id === 'cfh-sel-cf') { openCfHub(e.target.value); return; }
      if (e.target.id === 'cfh-tk-tag') { S.tkFilter.tag = e.target.value; renderTicketsCols(); return; }
    });

    ov.addEventListener('input', e => {
      if (e.target.id === 'cfh-tk-q') {
        S.tkFilter.q = e.target.value;
        renderTicketsCols();
        return;
      }
      if (e.target.id === 'cfh-note-ta') {
        S.tkFilter.noteDraft = e.target.value;
      }
    });

    ov.addEventListener('mouseover', e => {
      const col = e.target.closest('.cfh-timeline [data-tl-bucket]');
      if (col) { e.stopPropagation(); _tlTipShow(col); }
    });
    ov.addEventListener('mouseout', e => {
      const col = e.target.closest('.cfh-timeline [data-tl-bucket]');
      if (col && !col.contains(e.relatedTarget)) { e.stopPropagation(); _tlTipHide(col.closest('.cfh-tl-chart')); }
    });
    ov.addEventListener('focusin', e => {
      const col = e.target.closest('.cfh-timeline [data-tl-bucket]');
      if (col) { e.stopPropagation(); _tlTipShow(col); }
    });
    ov.addEventListener('focusout', e => {
      const col = e.target.closest('.cfh-timeline [data-tl-bucket]');
      if (col) { e.stopPropagation(); _tlTipHide(col.closest('.cfh-tl-chart')); }
    });

    ov.addEventListener('keydown', e => {
      if (e.target.id === 'cfh-note-ta' && e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        ov.querySelector('[data-cfh="note-save"]')?.click();
        return;
      }
      if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[data-cfh-dia], [data-cfh="switch-cf"], .cfh-timeline [data-tl-bucket]')) {
        e.preventDefault();
        e.stopPropagation();
        e.target.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
      }
    });
  }

  function _onGlobalKeydown(e) {
    if (!S.open) return;
    if (document.getElementById('wa-notes-backdrop')) return;
    if (document.querySelector('.modal-overlay.active, #escala-modal.active, #mapa-calor-dash-hub.active')) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      closeCfHub();
      return;
    }
    if (e.key === 'Tab') {
      const ov = document.getElementById(OVERLAY_ID);
      if (!ov) return;
      const focaveis = [...ov.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex="0"]')]
        .filter(x => !x.closest('[hidden]') && (x.offsetParent !== null || x.tagName === 'g'));
      if (!focaveis.length) return;
      if (e.shiftKey && document.activeElement === focaveis[0]) {
        e.preventDefault(); focaveis[focaveis.length - 1].focus();
      } else if (!e.shiftKey && document.activeElement === focaveis[focaveis.length - 1]) {
        e.preventDefault(); focaveis[0].focus();
      }
    }
  }

  function openCfHub(cf) {
    const cleanCf = String(cf || '').trim().toUpperCase();
    const valid = todosCfs().includes(cleanCf) ? cleanCf : (todosCfs()[0] || cleanCf);
    if (!valid) return;

    const changedCf = S.cf !== valid;
    S.cf = valid;
    if (changedCf) {
      S.tkFilter.openNoteId = '';
      S.tkFilter.noteDraft = '';
      S.mapa.classe = '';
      S.mapa.dia = '';
      S.pendingFit = true;
    }
    destroyMap();

    if (!S.open) {
      S.lastFocus = document.activeElement;
      S.open = true;
      global.addEventListener('keydown', _onGlobalKeydown);
      if (S.slaTimer) clearInterval(S.slaTimer);
      S.slaTimer = setInterval(() => {
        if (!S.open || document.hidden) return;
        renderPlantao();
        global.SirFila?.desenhar();
        if (!S.tkFilter.openNoteId && !document.activeElement?.closest('#cfh-tickets-slot')) renderTicketsCols();
      }, 30000);
    }

    const ov = ensureOverlay();
    ov.hidden = false;
    document.body.style.overflow = 'hidden';

    renderShell();
    renderDynamicParts();
    loadEscalaHoje();

    ov.querySelector('.cfh-back')?.focus({ preventScroll: true });
  }

  function closeCfHub() {
    if (!S.open) return;
    S.open = false;
    global.removeEventListener('keydown', _onGlobalKeydown);
    if (S.slaTimer) { clearInterval(S.slaTimer); S.slaTimer = null; }
    destroyMap();
    const ov = document.getElementById(OVERLAY_ID);
    if (ov) ov.hidden = true;
    document.body.style.overflow = '';
    try { S.lastFocus?.focus?.({ preventScroll: true }); } catch (e) { window._sirIgnora?.(e, 'cf-hub:focusBack'); }
  }

  global.openCfHub = openCfHub;
  global.closeCfHub = closeCfHub;
  global.SirCfHub = {
    open: openCfHub,
    close: closeCfHub,
    refresh: refreshAll,
    horarioEscala,
    statusAoVivo,
    getPlantaoHoje,
    formatarCopiaPlantao,
    getMapaCfEvents,
    getRelatorioData,
    _state: S
  };
})(window);
