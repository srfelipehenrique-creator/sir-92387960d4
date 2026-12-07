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
