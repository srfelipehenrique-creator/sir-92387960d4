/* ══════════════════════════════════════════════════════════════
   Utilitários compartilhados — Dashboards de Gestão (v203)
   Sync Cloudflare Worker (/gestao-dados) + cache localStorage,
   exportação CSV, agregações e componentes HUD reutilizáveis.
   ══════════════════════════════════════════════════════════════ */
(function (global) {
  'use strict';

  const NIVEIS_GESTAO = { gestor: 1, gmaster: 1, gerencia: 1, dev: 1 };

  function podeVer() {
    try { return !!NIVEIS_GESTAO[typeof sirNivel === 'function' ? sirNivel() : '']; }
    catch (e) { return false; }
  }

  function esc(v) {
    if (v === null || v === undefined) return '';
    if (typeof escapeHtml === 'function') return escapeHtml(String(v));
    return String(v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function sessToken() {
    try { const s = typeof sirSessao === 'function' ? sirSessao() : null; return s && s.token ? s.token : ''; }
    catch (e) { return ''; }
  }

  function uniqueVals(rows, key) {
    const set = new Set();
    (rows || []).forEach(r => {
      const v = String(r && r[key] !== undefined && r[key] !== null ? r[key] : '').trim();
      if (v) set.add(v);
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b, 'pt-BR'));
  }

  function countBy(rows, fn) {
    const map = new Map();
    (rows || []).forEach(r => {
      const k = String(fn(r) || '(Vazio)').trim() || '(Vazio)';
      map.set(k, (map.get(k) || 0) + 1);
    });
    return Array.from(map.entries())
      .map(([key, count]) => ({ key, count }))
      .sort((a, b) => b.count - a.count || a.key.localeCompare(b.key, 'pt-BR'));
  }

  function exportCsv(filename, cols, rows) {
    const sep = ';';
    const q = v => {
      const s = v === null || v === undefined ? '' : String(v);
      return '"' + s.replace(/"/g, '""') + '"';
    };
    const head = cols.map(c => q(c.label)).join(sep);
    const body = (rows || []).map(r => cols.map(c => q(typeof c.get === 'function' ? c.get(r) : r[c.key])).join(sep)).join('\r\n');
    const blob = new Blob(['\uFEFF' + head + '\r\n' + body], { type: 'text/csv;charset=utf-8;' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  }

  function readLocal(lsKey) {
    try {
      const raw = localStorage.getItem(lsKey);
      return raw ? JSON.parse(raw) : null;
    } catch (e) { return null; }
  }

  function writeLocal(lsKey, payload) {
    try { localStorage.setItem(lsKey, JSON.stringify(payload)); } catch (e) {}
  }

  /* v330: versão carregada; se outra pessoa salvou ou enviou arquivo depois, o servidor recusa em vez de apagar */
  const _rev = {}, _fila = {}, _comRev = () => true;
  async function apiGestao(op, modulo, data) {
    const token = sessToken();
    const base = typeof SIR_PUSH_URL === 'string' ? SIR_PUSH_URL : '';
    if (!token || !base) throw new Error('offline-auth');
    const res = await fetch(base + '/gestao-dados', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ key: token, op, modulo, data, ...(op === 'save' && _comRev() && _rev[modulo] ? { rev: _rev[modulo] } : {}) })
    });
    if (!res.ok) throw new Error('http-' + res.status);
    const j = await res.json(); if (j && j.rev) _rev[modulo] = j.rev;
    return j;
  }

  /* v327: a base inicial vem do servidor (só Gestor para cima); não fica mais aberta no site */
  async function baseInicial(modulo) {
    const r = await apiGestao('base', modulo);
    if (!r || !r.data) throw new Error('base');
    return r.data;
  }

  async function syncSave(opts) {
    const { lsKey, modulo, data, onState } = opts;
    writeLocal(lsKey, { data, ts: Date.now(), rev: _rev[modulo] });
    localStorage.setItem(lsKey + '_dirty', '1');
    if (onState) onState('saving', 'Salvando na nuvem…');
    try {
      let r;
      if (_comRev()) {   /* um salvamento por vez: dois seguidos não podem se recusar entre si */
        const p = (_fila[modulo] || Promise.resolve()).catch(() => null).then(() => apiGestao('save', modulo, data));
        _fila[modulo] = p; r = await p;
      } else r = await apiGestao('save', modulo, data);
      const c = readLocal(lsKey); if (c && r && r.rev) writeLocal(lsKey, { ...c, rev: r.rev });   /* a cópia do aparelho acompanha a versão salva */
      localStorage.removeItem(lsKey + '_dirty');
      if (onState) onState('ok', 'Sincronizado · rev ' + (r.rev || 1));
      return r;
    } catch (e) {
      if (e.message === 'http-409') {
        localStorage.removeItem(lsKey + '_dirty'); localStorage.removeItem(lsKey);
        if (onState) onState('offline', 'Outra pessoa atualizou antes');
        notify('Outra pessoa atualizou estes dados antes. Sua última alteração não foi salva: feche, abra de novo e repita', 'error');
        return null;
      }
      if (onState) onState('offline', 'Salvo no aparelho (aguardando rede)');
      return null;
    }
  }

  async function syncLoad(opts) {
    const { lsKey, modulo, onData, onState } = opts;
    const cached = readLocal(lsKey);
    if (cached && cached.data) {
      if (cached.rev) _rev[modulo] = cached.rev;   /* a versão que está na tela é a do aparelho até o servidor responder */
      onData(cached.data, { source: 'cache' });
    }
    const isDirty = localStorage.getItem(lsKey + '_dirty') === '1';
    if (isDirty && cached && cached.data) {
      await syncSave({ lsKey, modulo, data: cached.data, onState });
      if (!_comRev() || localStorage.getItem(lsKey)) return;   /* recusado: segue e busca os dados novos */
    }
    if (onState) onState('saving', 'Sincronizando…');
    try {
      const srv = await apiGestao('get', modulo);
      if (srv && srv.found && srv.data) {
        writeLocal(lsKey, { data: srv.data, ts: Date.now(), rev: srv.rev });
        onData(srv.data, { source: 'server', rev: srv.rev, updatedBy: srv.updatedBy });
        if (onState) onState('ok', 'Sincronizado · rev ' + (srv.rev || 1));
        return;
      }
    } catch (e) {
      if (cached && cached.data) {
        if (onState) onState('offline', 'Modo offline (cache local)');
        return;
      }
    }
    if (!cached || !cached.data) {
      try {
        const seed = await baseInicial(modulo);
        writeLocal(lsKey, { data: seed, ts: Date.now() });
        onData(seed, { source: 'seed' });
        if (onState) onState('ok', 'Base da planilha carregada');
      } catch (e) { if (onState) onState('offline', 'Não consegui carregar os dados. Confira a conexão e abra de novo'); }
    }
  }

  async function restoreSeed(opts) {
    const { lsKey, modulo, onData, onState } = opts;
    let seed;
    try { seed = await baseInicial(modulo); }
    catch (e) { notify('Não consegui buscar a planilha original. Nada foi alterado', 'error'); return null; }
    onData(seed, { source: 'seed-reset' });
    await syncSave({ lsKey, modulo, data: seed, onState });
    return seed;
  }

  function renderBarCard(cfg) {
    const { title, hint, items, filterKey, activeVal, maxItems, totalRef, colorFn } = cfg;
    const list = (items || []).slice(0, maxItems || 10);
    const maxCount = list.reduce((m, x) => Math.max(m, x.count), 1);
    const tot = totalRef || list.reduce((s, x) => s + x.count, 0) || 1;
    const rowsHtml = list.length ? list.map(it => {
      const sel = activeVal && activeVal === it.key ? ' is-selected' : '';
      const pctW = Math.max(3, Math.round((it.count / maxCount) * 100));
      const pctT = ((it.count / tot) * 100).toFixed(1).replace('.0', '');
      const col = colorFn ? colorFn(it.key, it) : 'var(--gd-accent)';
      return `<button type="button" class="gd-bar-item${sel}" data-filter-key="${esc(filterKey)}" data-filter-val="${esc(it.key)}">
        <div class="gd-bar-top">
          <span class="gd-bar-name" title="${esc(it.key)}">${esc(it.key)}</span>
          <span class="gd-bar-num">${it.count} <span class="gd-muted">(${pctT}%)</span></span>
        </div>
        <div class="gd-bar-track"><div class="gd-bar-fill" style="width:${pctW}%;--bar-c:${col}"></div></div>
      </button>`;
    }).join('') : '<div class="gd-muted" style="font-size:0.78rem;padding:12px 4px">Sem dados para os filtros atuais.</div>';

    return `<section class="gd-card">
      <div class="gd-card-head">
        <h3 class="gd-card-title">${esc(title)}</h3>
        ${hint ? `<span class="gd-card-hint">${esc(hint)}</span>` : ''}
      </div>
      <div class="gd-bar-list">${rowsHtml}</div>
    </section>`;
  }

  function lucideRefresh(root) {
    try {
      if (window.lucide && root) window.lucide.createIcons({ root });
    } catch (e) {}
  }

  function notify(msg, type) {
    if (typeof showActionToast === 'function') showActionToast(msg, type || 'info');
  }

  global.SirGestaoDash = {
    podeVer, esc, uniqueVals, countBy, exportCsv,
    syncLoad, syncSave, restoreSeed, baseInicial, renderBarCard,
    lucideRefresh, notify
  };
})(window);
