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

  if (typeof SirEstado !== 'undefined') SirEstado.avisar({ at: now });   /* v310: estado num lugar só (também dispara sir:data-ready) */
  else try { window.dispatchEvent(new CustomEvent('sir:data-ready', { detail: { at: now } })); } catch (e) { window._sirIgnora?.(e, 'data-loader:518'); }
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
