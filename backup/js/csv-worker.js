/* Web Worker — fetch + parse CSV off main thread */

const CF_COL = 'CF Exec.';

const normalizeStr = s => String(s||'').toUpperCase().normalize('NFD').replace(/[̀-ͯ]/g,'');
/* v123: texto com acento "quebrado" (UTF-8 lido como Latin-1: "DesignaÃ§Ã£o") volta ao normal */
const fixMojibake = s => {
  s = String(s || '');
  if (!/[ÃÂ][\u0080-\u00BF]/.test(s)) return s;
  try { return decodeURIComponent(escape(s)); } catch (e) { return s; }
};
const normTkKey    = s => String(s||'').replace(/\s+/g,'').replace(/[^A-Za-z0-9/-]/g,'').toUpperCase();

const REGIONS = {
  'CAPITAL': { 'NO1':['RT/RJO /NO1/NET/FO','RC/RJO /NO1/NET/FO'], 'NO2':['RT/RJO /NO2/NET/FO','RC/RJO /NO2/NET/FO'], 'NO3':['RT/RJO /NO3/PCS/FO','RC/RJO /NO3/NET/FO'], 'OE1':['RT/RJO /OE1/NET/FO','RC/RJO /OE1/NET/FO'], 'SU2':['RT/RJO /SU2/NET/FO','RC/RJO /SU2/NET/FO'], 'CZS':['RT/RJO /CZS/NET/FO','RC/RJO /CZS/NET/FO'] },
  'INTERIOR': { 'SUF':['RT/RJO /SUF/NET/FO','RC/RJO /SUF/NET/FO'], 'SEF':['RT/RJO /SEF/NET/FO','RC/RJO /SEF/NET/FO'], 'NOF':['RT/RJO /NOF/NET/FO','RC/RJO /NOF/NET/FO'], 'LGS':['RT/RJO /LGS/NET/FO','RC/RJO /LGS/NET/FO'], 'BX1':['RT/RJO /BX1/NET/FO','RC/RJO /BX1/NET/FO'], 'MTP':['RT/RJO /MTP/NET/FO','RC/RJO /MTP/NET/FO'] },
  'ES':    { 'MTN':['RT/VTA /MTN/FFA/FO'], 'MTS':['RT/VTA /MTS/FFA/FO'], 'NOR':['RT/VTA /NOR/FFA/FO'], 'SUL':['RT/VTA /SUL/FFA/FO'] }
};

const normCFKey = s => String(s || '').toUpperCase().replace(/\s*\/\s*/g, '/').replace(/\s+/g, ' ').trim();
const patternToCF = {};
const normToPattern = {};
for (const [, cfs] of Object.entries(REGIONS))
  for (const [cfKey, patterns] of Object.entries(cfs))
    for (const p of patterns) { patternToCF[p] = cfKey; normToPattern[normCFKey(p)] = p; }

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

function parseRaw(text, isRal) {
  const lines = text.split('\n');
  if (lines.length < 2) return { counts:{}, details:{}, total:0, rawText: text };
  let headerLine = '', headerIdx = 0;
  for (let i = 0; i < lines.length; i++) {
    const t = lines[i].trim();
    if (t) { headerLine = t; headerIdx = i; break; }
  }
  const clean = s => fixMojibake(s).replace(/^["'\s]+|["'\s]+$/g,'').trim();
  const check = sep => {
    const a = headerLine.split(sep).map(clean);
    const i = a.findIndex(h => h.toLowerCase() === CF_COL.toLowerCase());
    return i !== -1 ? { sep, idx: i, hArray: a } : null;
  };
  const vs = check(',') || check(';');
  if (!vs) return { counts:{}, details:{}, total:0, rawText: text };
  return { ...parseWithSep(lines, headerIdx, vs.idx, vs.sep, isRal, vs.hArray), rawText: text };
}

function parseWithSep(lines, headerIdx, cfIdx, sep, isRal, headers) {
  const clean   = s => fixMojibake(s).replace(/^["'\s]+|["'\s]+$/g,'').trim();
  const getIdx  = kw => headers.findIndex(h => normalizeStr(h).includes(kw));

  let numIdx = getIdx('NUM.RECUP');
  if (numIdx === -1) numIdx = getIdx('NUM.RAL');
  if (numIdx === -1) {
    numIdx = headers.findIndex(h => {
      const n = normalizeStr(h);
      return n === 'TICKET' || n === 'NUMERO' || n === 'NUM';
    });
  }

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
  const counts = {}, details = {}, qualidadeDetails = {};
  const dpDetails = [];
  allP.forEach(p => { counts[p] = 0; details[p] = []; qualidadeDetails[p] = []; });
  let total = 0;
  const seenMain = new Map();  /* normTkKey → item já incluído (evita duplicidade entre itens/CFs) */
  const seenQual = new Set();
  const seenDp   = new Set();

  for (let i = headerIdx + 1; i < lines.length; i++) {
    const line = lines[i];
    if (!line || line.trim() === '') continue;
    if (isRal && line.toUpperCase().indexOf('QUALIDADE') !== -1) {
      /* Captura RALs de Qualidade em estrutura separada em vez de descartar */
      const qCells = line.split(sep).map(clean);
      if (qCells.length > cfIdx) {
        const qp = normToPattern[normCFKey(qCells[cfIdx])];
        if (qp) {
          const qTk = numIdx > -1 && qCells[numIdx] ? qCells[numIdx] : 'N/D';
          const qKey = normTkKey(qTk);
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

    const ncf = normCFKey(cf);
    const matchedP = normToPattern[ncf];
    if (matchedP) {
      const it = buildItem(patternToCF[matchedP]);
      const tkKey = normTkKey(it.ticket);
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
      const tkKey = normTkKey(it.ticket);
      if (tkKey && tkKey !== 'N/D' && tkKey !== 'ND') {
        if (seenDp.has(tkKey) || seenMain.has(tkKey)) continue;
        seenDp.add(tkKey);
      }
      dpDetails.push(it);
    }
  }
  return { counts, details, total, qualidadeDetails, dpDetails };
}

/* v249: assinatura rápida (FNV-1a) do texto recebido — se for igual à da última
   atualização, o painel não precisa reprocessar nem redesenhar nada. */
function assinatura(str) {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 0x01000193); }
  return (h >>> 0).toString(36) + ':' + str.length;
}

/* v82: fetch com limite de tempo */
function fetchLimite(url, opt, ms = 30000) {
  /* v83: o limite cobre também a leitura do conteúdo (.text/.json) */
  const ac = new AbortController(), t = setTimeout(() => ac.abort(), ms);
  return fetch(url, Object.assign({}, opt || {}, { signal: ac.signal })).then(r => {
    if (!r.ok) clearTimeout(t);
    const ler = f => r[f]().finally(() => clearTimeout(t));
    return { ok: r.ok, status: r.status, text: () => ler('text'), json: () => ler('json') };
  }, e => { clearTimeout(t); throw e; });
}

function needsAreaSupplement(ralRes, recRes, src) {
  const covered = new Set();
  for (const p of Object.keys(patternToCF)) {
    const qLen = (ralRes.qualidadeDetails && ralRes.qualidadeDetails[p]) ? ralRes.qualidadeDetails[p].length : 0;
    if ((ralRes.counts[p] || 0) > 0 || (recRes.counts[p] || 0) > 0 || qLen > 0) {
      covered.add(patternToCF[p]);
    }
  }
  const hasRegion = reg => Object.keys(REGIONS[reg] || {}).some(cf => covered.has(cf));
  const missingRegs = Object.keys(REGIONS).filter(reg => !hasRegion(reg));
  if (src === 'coletor') {
    if (!missingRegs.length) return { needs: false, covered };
    /* Quando o coletor está ativo, mantém TODAS as CFs das regiões que ele enxerga (mesmo as zeradas)
       e só completa regiões inteiras invisíveis ao login (ex.: ES quando o login é só RJ). */
    const keep = new Set();
    for (const reg of Object.keys(REGIONS)) {
      if (hasRegion(reg)) for (const cf of Object.keys(REGIONS[reg])) keep.add(cf);
    }
    return { needs: true, covered: keep };
  }
  const needs = covered.size < 8 || missingRegs.length > 0;
  return { needs, covered };
}

function mergeWithFallback(primary, fallback, coveredCFs) {
  if (!fallback || !fallback.counts) return primary;
  const seen = new Set();
  for (const p of Object.keys(patternToCF)) {
    if (coveredCFs.has(patternToCF[p])) {
      for (const it of (primary.details[p] || [])) {
        const k = normTkKey(it.ticket);
        if (k && k !== 'N/D' && k !== 'ND') seen.add(k);
      }
    }
  }
  for (const p of Object.keys(patternToCF)) {
    const cf = patternToCF[p];
    if (!coveredCFs.has(cf)) {
      const kept = [];
      for (const it of (fallback.details[p] || [])) {
        const k = normTkKey(it.ticket);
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
      const k = normTkKey(it.ticket);
      if (k && k !== 'N/D' && k !== 'ND') {
        if (seen.has(k)) return false;
        seen.add(k);
      }
      return true;
    });
  }
  return primary;
}

self.onmessage = async function(e) {
  const { type } = e.data;

  if (type === 'FETCH_PARSE') {
    const { ralUrl, recUrl, statusUrl, fallbackRalUrl, fallbackRecUrl, own, lastSig } = e.data;
    try {
      let ralText = null, recText = null, src = 'publica', srcAt = 0, merged = false, staleOwn = null;
      const ts = Date.now();
      /* 1º (principal): seu repositório GitHub (srfelipehenrique-creator/sir-dados) — desligado na v143 */
      if (ralUrl) try {
        const [ralResp, recResp, stResp] = await Promise.all([
          fetchLimite(`${ralUrl}?_=${ts}`, { cache: 'no-store' }, 15000),
          fetchLimite(`${recUrl}?_=${ts}`, { cache: 'no-store' }, 15000),
          statusUrl ? fetchLimite(`${statusUrl}?_=${ts}`, { cache: 'no-store' }, 8000).catch(() => null) : Promise.resolve(null)
        ]);
        if (ralResp.ok && recResp.ok) {
          const [rt, ct] = await Promise.all([ralResp.text(), recResp.text()]);
          if (rt && rt.trim().length > 20 && ct && ct.trim().length > 20) {
            ralText = rt; recText = ct; src = 'github';
            if (stResp && stResp.ok) {
              try { const j = await stResp.json(); if (j && j.atualizadoEm) srcAt = Date.parse(j.atualizadoEm) || 0; } catch (err) {}
            }
          }
        }
      } catch (err) { /* cai para o servidor/reserva */ }

      /* 2º: o seu servidor Cloudflare Worker */
      if (ralText === null && own && own.url && own.key) {
        try {
          const r = await fetchLimite(own.url + '/data', {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ key: own.key }), cache: 'no-store'
          }, 12000);
          if (r.ok) {
            const d = await r.json();
            if (d && d.ral && d.rec) {
              let coletorVivo = !(d.at && Date.now() - d.at > 15 * 60000);
              if (!coletorVivo && d.src === 'coletor') {
                try {
                  const stR = await fetchLimite(own.url + '/', {
                    method: 'POST', headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ key: own.key }), cache: 'no-store'
                  }, 6000);
                  if (stR.ok) {
                    const stJ = await stR.json();
                    if (stJ && stJ.coletor && stJ.coletor.ativo) {
                      coletorVivo = true;
                      if (stJ.coletor.ultimoEnvio) d.at = Date.parse(stJ.coletor.ultimoEnvio) || d.at;
                    }
                  }
                } catch (err) { /* segue validação padrão */ }
              }
              if (coletorVivo) {
                ralText = d.ral; recText = d.rec; src = d.src || 'espelho'; srcAt = d.at || 0;
              } else {
                staleOwn = { ral: d.ral, rec: d.rec, src: d.src || 'espelho', at: d.at || 0 };
              }
            }
          }
        } catch (err) { /* cai para a reserva */ }
      }

      /* 3º (reserva): fonte pública do Pralon (se falhar e houver cópia do Worker >15min, usa ela em vez de derrubar) */
      const fbRal = fallbackRalUrl || ralUrl, fbRec = fallbackRecUrl || recUrl;
      if (ralText === null && (!fbRal || !fbRec)) {
        if (staleOwn) { ralText = staleOwn.ral; recText = staleOwn.rec; src = staleOwn.src; srcAt = staleOwn.at; }
        else throw new Error('servidor do SIR indisponível');
      }
      if (ralText === null) {
        try {
          const [ralResp, recResp] = await Promise.all([
            fetchLimite(`${fbRal}?_=${ts}`, { cache: 'no-store' }),
            fetchLimite(`${fbRec}?_=${ts}`, { cache: 'no-store' })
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
      /* v249: dados iguais aos da última atualização → não reprocessa (sem complemento da reserva) */
      const sig = assinatura(src + '\u0001' + ralText + '\u0001' + recText);
      if (lastSig && sig === lastSig && !(src !== 'publica' && fbRal && fbRec)) {
        self.postMessage({ type: 'SAME', src, srcAt, merged: false, sig });
        return;
      }
      let ralRes = parseRaw(ralText, true);
      let recRes = parseRaw(recText, false);

      /* Complemento automático: se o login no SIR não enxerga alguma região inteira (ex.: ES),
         mantém 100% dos dados ao vivo nas regiões coletadas e completa apenas a região ausente com a reserva. */
      if (src !== 'publica' && fbRal && fbRec) {
        const chk = needsAreaSupplement(ralRes, recRes, src);
        if (chk.needs) {
          try {
            const [fbRalResp, fbRecResp] = await Promise.all([
              fetchLimite(`${fbRal}?_=${ts}`, { cache: 'no-store' }, 20000),
              fetchLimite(`${fbRec}?_=${ts}`, { cache: 'no-store' }, 20000)
            ]);
            if (fbRalResp.ok && fbRecResp.ok) {
              const [fbRalTxt, fbRecTxt] = await Promise.all([fbRalResp.text(), fbRecResp.text()]);
              const fbRalRes = parseRaw(fbRalTxt, true);
              const fbRecRes = parseRaw(fbRecTxt, false);
              ralRes = mergeWithFallback(ralRes, fbRalRes, chk.covered);
              recRes = mergeWithFallback(recRes, fbRecRes, chk.covered);
              merged = true;
              if (chk.covered.size <= 3) { ralText = fbRalTxt; recText = fbRecTxt; }
            }
          } catch (err) { /* mantém apenas os dados já coletados */ }
        }
      }
      self.postMessage({ type: 'RESULT', ralRes, recRes, ralText, recText, src, srcAt, merged, sig });
    } catch(err) {
      self.postMessage({ type: 'ERROR', message: err.message });
    }
  }

  if (type === 'PARSE_TEXT') {
    const { ralText, recText } = e.data;
    try {
      const ralRes = parseRaw(ralText, true);
      const recRes = parseRaw(recText, false);
      self.postMessage({ type: 'RESULT', ralRes, recRes, ralText: null, recText: null });
    } catch(err) {
      self.postMessage({ type: 'ERROR', message: err.message });
    }
  }
};
