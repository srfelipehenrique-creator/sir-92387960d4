/* ══════════════════════════════════════════════════════════════
   SIR Push — servidor de notificações (Cloudflare Worker)
   - Guarda os dados de RAL/REC neste servidor (o SIR lê daqui, com a chave).
     Fonte: o seu coletor (POST /ingest) ou, sem ele, um espelho da fonte
     pública atualizado pelo cron a cada 2 min.
   - A cada mudança descobre tickets novos e envia notificação push para
     cada aparelho inscrito, filtrando pelas "Minhas Áreas" daquele aparelho.
   - Funciona com o SIR fechado/minimizado (Web Push padrão):
     iPhone (app na Tela de Início, iOS 16.4+), Android, PC.
   - Inscrição protegida pela mesma chave de acesso do SIR
     (comparada pelo hash SHA-256, igual à tela de bloqueio).
   - Chaves VAPID geradas no primeiro uso e guardadas no KV.
   ══════════════════════════════════════════════════════════════ */

import { rotasAuth, usuarioDaSessao, aprovadoresDe, acompanhamentoValido, equipeDaArea, gestoresEscala, nomeNivel, avisoLiberado, avisosDe, usuariosAtivos, termosEmDia, contaAtiva, auditar } from './auth.js';
import { usoOp, usoPedir } from './uso.js';   /* v346 */

const CSV_URLS = {
  ral: 'https://raw.githubusercontent.com/cpralonrj-pralon/embratel-sir/refs/heads/main/dados_ral.csv',
  rec: 'https://raw.githubusercontent.com/cpralonrj-pralon/embratel-sir/refs/heads/main/dados_rec.csv',
};

/* Mesmo mapeamento do SIR (js/config.js). Se mudar lá, mude aqui. */
const REGIONS = {
  'ES':    { MTN: ['RT/VTA /MTN/FFA/FO'], MTS: ['RT/VTA /MTS/FFA/FO'], NOR: ['RT/VTA /NOR/FFA/FO'], SUL: ['RT/VTA /SUL/FFA/FO'] },
  'INTERIOR': { SUF: ['RT/RJO /SUF/NET/FO','RC/RJO /SUF/NET/FO'], SEF: ['RT/RJO /SEF/NET/FO','RC/RJO /SEF/NET/FO'], NOF: ['RT/RJO /NOF/NET/FO','RC/RJO /NOF/NET/FO'], LGS: ['RT/RJO /LGS/NET/FO','RC/RJO /LGS/NET/FO'], BX1: ['RT/RJO /BX1/NET/FO','RC/RJO /BX1/NET/FO'], MTP: ['RT/RJO /MTP/NET/FO','RC/RJO /MTP/NET/FO'] },
  'CAPITAL': { NO1: ['RT/RJO /NO1/NET/FO','RC/RJO /NO1/NET/FO'], NO2: ['RT/RJO /NO2/NET/FO','RC/RJO /NO2/NET/FO'], NO3: ['RT/RJO /NO3/PCS/FO','RC/RJO /NO3/NET/FO'], OE1: ['RT/RJO /OE1/NET/FO','RC/RJO /OE1/NET/FO'], SU2: ['RT/RJO /SU2/NET/FO','RC/RJO /SU2/NET/FO'], CZS: ['RT/RJO /CZS/NET/FO','RC/RJO /CZS/NET/FO'] },
};
const PATTERN_TO_CF = {};
for (const cfs of Object.values(REGIONS))
  for (const [cf, pats] of Object.entries(cfs)) for (const p of pats) PATTERN_TO_CF[p] = cf;

const CF_COL = 'CF Exec.';
const MAX_SUBS = 400;   /* v328: era 20 — do 21º aparelho em diante a inscrição era recusada */
const PUSH_LOTE = 30, PUSH_DIRETO = 8;

/* ─────────────────────────── Utilidades ─────────────────────────── */
const enc = new TextEncoder();
const b64u = buf => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64u = s => { s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; return Uint8Array.from(atob(s), c => c.charCodeAt(0)); };
const concat = (...arrs) => { const n = arrs.reduce((a, x) => a + x.length, 0); const o = new Uint8Array(n); let i = 0; for (const a of arrs) { o.set(a, i); i += a.length; } return o; };
async function sha256Hex(str) { const d = await crypto.subtle.digest('SHA-256', enc.encode(str)); return [...new Uint8Array(d)].map(b => b.toString(16).padStart(2, '0')).join(''); }
const normalize = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase().trim();

const BOT_UA_RE = /\b(GPTBot|ChatGPT-User|OAI-SearchBot|ClaudeBot|Claude-Web|anthropic-ai|Google-Extended|PerplexityBot|Perplexity-User|CCBot|Bytespider|Applebot-Extended|Meta-ExternalAgent|FacebookBot|Amazonbot|Diffbot|cohere-ai|YouBot|Scrapy|HTTrack|WebCopier)\b/i;

function origemPermitida(env, origin, pathname = '') {
  if (!origin) return false;
  if (pathname === '/ingest' && /^(chrome-extension:\/\/[a-p]{32}|moz-extension:\/\/[0-9a-f-]{36})$/i.test(origin)) return true;
  const allowed = (env.ALLOWED_ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean);
  return allowed.includes(origin) ||
    /^https:\/\/([a-z0-9-]+\.)?ots-fidere(-[a-z0-9]+)?\.pages\.dev$/.test(origin) ||
    /^https:\/\/([a-z0-9-]+\.)?sir-coprede\.pages\.dev$/.test(origin);
}

function cors(env, req, pathname = '') {
  const origin = req.headers.get('Origin') || '';
  const allowed = (env.ALLOWED_ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean);
  const ok = origemPermitida(env, origin, pathname);
  return {
    'Access-Control-Allow-Origin': ok ? origin : (allowed[0] || 'null'),
    'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Vary': 'Origin',
    'X-Robots-Tag': 'noindex, nofollow, noarchive, noai, noimageai',
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Referrer-Policy': 'no-referrer',
    /* v275: respostas com dados pessoais não ficam guardadas em cache; só HTTPS */
    'Cache-Control': 'no-store',
    'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
  };
}
const json = (obj, status, headers) => new Response(JSON.stringify(obj), { status, headers: { 'Content-Type': 'application/json', ...headers } });

/* ─────────────────────────── CSV ─────────────────────────── */
function parseCsv(text, isRal) {
  const lines = text.split('\n');
  let hi = lines.findIndex(l => l.trim());
  if (hi < 0) return [];
  const clean = s => s.replace(/^["'\s]+|["'\s]+$/g, '').trim();
  let sep = null, headers = null, cfIdx = -1;
  for (const s of [',', ';']) {
    const h = lines[hi].trim().split(s).map(clean);
    const i = h.findIndex(x => x.toLowerCase() === CF_COL.toLowerCase());
    if (i !== -1) { sep = s; headers = h; cfIdx = i; break; }
  }
  if (!sep) return [];
  const idx = kw => headers.findIndex(h => normalize(h).includes(kw));
  let numIdx = idx('NUM.RECUP'); if (numIdx === -1) numIdx = idx('NUM.RAL');
  const desigIdx = idx('DESIGNACAO'), tipoIdx = idx('TIPO RAL'), cliIdx = idx('CLIENTE'), abIdx = idx('ABERTURA');
  const out = [];
  for (let i = hi + 1; i < lines.length; i++) {
    const line = lines[i];
    if (!line || !line.trim()) continue;
    if (isRal && line.toUpperCase().includes('QUALIDADE')) continue;   /* igual ao SIR */
    const c = line.split(sep).map(clean);
    const cf = PATTERN_TO_CF[c[cfIdx]];
    if (!cf) continue;
    const ticket = (numIdx > -1 && c[numIdx]) || 'N/D';
    out.push({
      tk: isRal ? 'ral' : 'rec', cf, ticket,
      designacao: (desigIdx > -1 && c[desigIdx]) || '',
      extra: isRal ? ((tipoIdx > -1 && c[tipoIdx]) || '') : ((cliIdx > -1 && c[cliIdx]) || ''),
      abertura: (abIdx > -1 && c[abIdx]) || '',
    });
  }
  return out;
}
const idOf = t => `${t.tk}|${t.ticket}|${t.cf}`;

/* ─────────────────────────── VAPID ─────────────────────────── */
async function getVapid(env) {
  let v = await env.SIR_KV.get('vapid', 'json');
  if (!v) {
    const kp = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
    const pub = new Uint8Array(await crypto.subtle.exportKey('raw', kp.publicKey));
    const priv = await crypto.subtle.exportKey('jwk', kp.privateKey);
    v = { publicKey: b64u(pub), privateJwk: priv };
    await env.SIR_KV.put('vapid', JSON.stringify(v));
  }
  return v;
}
async function vapidAuth(endpoint, vapid, subject) {
  const aud = new URL(endpoint).origin;
  const header = b64u(enc.encode(JSON.stringify({ typ: 'JWT', alg: 'ES256' })));
  const claims = b64u(enc.encode(JSON.stringify({ aud, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: subject })));
  const key = await crypto.subtle.importKey('jwk', vapid.privateJwk, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, enc.encode(`${header}.${claims}`));
  return `vapid t=${header}.${claims}.${b64u(sig)}, k=${vapid.publicKey}`;
}

/* ─────────────── Criptografia do conteúdo (RFC 8291, aes128gcm) ─────────────── */
async function hkdf(salt, ikm, info, len) {
  const k = await crypto.subtle.importKey('raw', ikm, 'HKDF', false, ['deriveBits']);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt, info }, k, len * 8));
}
async function encryptPayload(sub, payload) {
  const uaPub = unb64u(sub.keys.p256dh), auth = unb64u(sub.keys.auth);
  const as = await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']);
  const asPub = new Uint8Array(await crypto.subtle.exportKey('raw', as.publicKey));
  const uaKey = await crypto.subtle.importKey('raw', uaPub, { name: 'ECDH', namedCurve: 'P-256' }, false, []);
  const shared = new Uint8Array(await crypto.subtle.deriveBits({ name: 'ECDH', public: uaKey }, as.privateKey, 256));
  const ikm = await hkdf(auth, shared, concat(enc.encode('WebPush: info\0'), uaPub, asPub), 32);
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const cek = await hkdf(salt, ikm, enc.encode('Content-Encoding: aes128gcm\0'), 16);
  const nonce = await hkdf(salt, ikm, enc.encode('Content-Encoding: nonce\0'), 12);
  const aes = await crypto.subtle.importKey('raw', cek, 'AES-GCM', false, ['encrypt']);
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv: nonce }, aes, concat(enc.encode(payload), new Uint8Array([2]))));
  const rs = new Uint8Array([0, 0, 16, 0]);   /* 4096 */
  return concat(salt, rs, new Uint8Array([asPub.length]), asPub, ct);
}
async function _enviarPush(env, vapid, sub, payloadObj) {
  const body = await encryptPayload(sub, JSON.stringify(payloadObj));
  const res = await fetch(sub.endpoint, {
    method: 'POST',
    headers: {
      'Authorization': await vapidAuth(sub.endpoint, vapid, env.VAPID_SUBJECT),
      'Content-Encoding': 'aes128gcm',
      'Content-Type': 'application/octet-stream',
      'TTL': String(payloadObj.data && (payloadObj.data.notaNova || payloadObj.data.notaCr) ? 12 * 3600 : 3600),   /* v328: nota espera o celular voltar por até 12 h */
      'Urgency': 'high',
    },
    body,
  });
  let reason = '';
  if (res.status >= 300) { try { reason = (await res.text()).slice(0, 200); } catch (e) {} }
  return { status: res.status, log: { at: Date.now(), host: new URL(sub.endpoint).host, status: res.status, reason, title: payloadObj.title } };
}
/* Registro das últimas tentativas (diagnóstico): uma gravação por envio, não uma por aparelho */
async function _registrarPush(env, logs) {
  if (!logs.length) return;
  try { await hotPut(env, 'pushlog', [...logs.reverse(), ...((await hotGet(env, 'pushlog')) || [])].slice(0, 10)); } catch (e) {}
}
async function sendPush(env, vapid, sub, payloadObj) {
  const r = await _enviarPush(env, vapid, sub, payloadObj);
  await _registrarPush(env, [r.log]);
  return r.status;
}

/* ══ v328 — Aparelhos inscritos ══════════════════════════════════
   Antes, cada aviso listava o KV e lia um aparelho por vez: com a equipe crescendo, passava dos
   limites do plano grátis (chamadas por pedido e operações por dia) e o aviso se perdia sem erro.
   Agora há um índice com todos os aparelhos no armazenamento rápido (uma leitura por aviso).
   O KV continua sendo a cópia de segurança: serve para montar o índice se ele não existir. */
async function _hotOp(env, corpo) {
  const r = await _hotStub(env).fetch('https://notes/hot', { method: 'POST', body: JSON.stringify(corpo) });
  if (!r.ok) throw new Error('hot ' + r.status);
  return r.json();
}
async function lerSubs(env) {
  const idx = await hotGet(env, 'subs_idx');
  if (idx && idx.m) return Object.entries(idx.m);
  const m = {}, nomes = []; let c;
  do { const l = await env.SIR_KV.list({ prefix: 'sub:', cursor: c }); nomes.push(...l.keys.map(k => k.name)); c = l.list_complete === false ? l.cursor : null; } while (c);
  for (let i = 0; i < nomes.length; i += 6)
    await Promise.all(nomes.slice(i, i + 6).map(async k => { const r = await env.SIR_KV.get(k, 'json'); if (r) m[k] = r; }));
  await _hotOp(env, { op: 'juntar', k: 'subs_idx', m });   /* junta dentro do objeto: não apaga quem se inscreveu nesse meio-tempo */
  return Object.entries(m);
}
async function apagarSub(env, id) {
  try { await _hotOp(env, { op: 'item', k: 'subs_idx', id, v: null }); } catch (e) {}
  try { await env.SIR_KV.delete(id); } catch (e) {}
}
/* itens: [{ id, sub, payload }] → { ok, falhas }. Vários ao mesmo tempo; um aparelho com erro não segura os outros */
async function enviarLote(env, itens) {
  if (itens.length <= PUSH_DIRETO) return _enviarAqui(env, itens);
  /* cada pedido só pode fazer ~50 chamadas no plano grátis: divide em objetos separados, cada um com o seu limite */
  const partes = []; for (let i = 0; i < itens.length; i += PUSH_LOTE) partes.push(itens.slice(i, i + PUSH_LOTE));
  const rs = await Promise.all(partes.map(async (p, i) => {
    try {
      const r = await env.NOTES.get(env.NOTES.idFromName('push:' + i)).fetch('https://notes/enviar', { method: 'POST', body: JSON.stringify({ itens: p }) });
      if (r.ok) return await r.json();
    } catch (e) {}
    return { ok: 0, falhas: p.length };
  }));
  return rs.reduce((a, r) => ({ ok: a.ok + r.ok, falhas: a.falhas + r.falhas }), { ok: 0, falhas: 0 });
}
async function _enviarAqui(env, itens) {
  if (!itens.length) return { ok: 0, falhas: 0 };
  const vapid = await getVapid(env), logs = [], mortos = []; let ok = 0, falhas = 0;
  for (let i = 0; i < itens.length; i += 6)
    await Promise.all(itens.slice(i, i + 6).map(async x => {
      try {
        const r = await _enviarPush(env, vapid, x.sub, x.payload);
        logs.push(r.log);
        if (r.status === 404 || r.status === 410) { mortos.push(x.id); falhas++; } else if (r.status < 300) ok++; else falhas++;
      } catch (e) { falhas++; }
    }));
  for (const id of mortos) await apagarSub(env, id);   /* inscrição expirou */
  await _registrarPush(env, logs);
  return { ok, falhas };
}
/* true = pode avisar. Se o controle falhar, avisa mesmo assim: repetir é melhor do que perder */
async function umaVez(env, chave, seg) {
  try { return !!(await _hotOp(env, { op: 'umavez', id: (await sha256Hex(chave)).slice(0, 24), ttl: seg * 1000 })).nova; }
  catch (e) { return true; }
}

/* ─────────────────────────── Mensagem ─────────────────────────── */
function buildPayload(items) {
  const first = items[0], label = t => (t.tk === 'ral' ? 'RAL' : 'REC');
  if (items.length === 1) {
    return {
      title: `${label(first)} nova · ${first.cf}`,
      body: `${first.ticket} — ${first.designacao}${first.extra ? '\n' + first.extra : ''}${first.abertura ? '\nAbertura ' + first.abertura : ''}`,
      data: { cf: first.cf, tk: first.tk, ticket: first.ticket },
    };
  }
  const ral = items.filter(i => i.tk === 'ral').length, rec = items.length - ral;
  return {
    title: `${items.length} tickets novos nas suas áreas`,
    body: [ral ? `${ral} RAL` : '', rec ? `${rec} REC` : ''].filter(Boolean).join(' · ') + '\n' +
      items.slice(0, 4).map(i => `${label(i)} ${i.cf} · ${i.ticket}`).join('\n') + (items.length > 4 ? `\n+${items.length - 4}` : ''),
    data: { inbox: true },
  };
}

/* ─────────────────────────── Dados (RAL/REC) ───────────────────────────
   Os CSVs ficam guardados NESTE servidor (KV "data") e o SIR lê daqui.
   Origem dos dados, por prioridade:
     1. "coletor"  → enviados pelo seu próprio coletor (POST /ingest)
     2. "espelho"  → cópia da fonte pública, feita pelo cron enquanto
                     o seu coletor não estiver ativo
   ─────────────────────────────────────────────────────────────────────── */
const OWN_FRESH_MS = 25 * 60000;   /* coletor é considerado ativo se enviou há menos de 25 min */
const HB_EVERY_MS  = 8 * 60000;    /* grava o "sinal de vida" no máximo a cada 8 min (limite do plano grátis) */

/* ══ v124 — Armazenamento "quente" ═══════════════════════════════
   O KV grátis aceita só 1.000 gravações por dia. O robô (a cada 2 min),
   o coletor e os avisos gastavam esse limite e o LOGIN parava de
   funcionar até as 21h. Estas chaves agora ficam num Durable Object
   (SQLite, limite muito maior). Leitura cai no KV antigo se ainda não existir. */
const HOT_KEYS = new Set(['data', 'state', 'data_hb', 'pushlog', 'lasterr', 'lasterr_auth', 'ingest_tok', 'ingest_tok_gest', 'hist_ext', 'ingest_feeds', 'col_vers', 'ext_chave', 'ext_uso', 'desig_hist']);
const _hotStub = env => env.NOTES.get(env.NOTES.idFromName('hot'));
async function hotGet(env, k) {
  try {
    const r = await _hotStub(env).fetch('https://notes/hot', { method: 'POST', body: JSON.stringify({ op: 'get', k }) });
    if (r.ok) { const j = await r.json(); if (j.v !== null && j.v !== undefined) return j.v; }
  } catch (e) {}
  try { return await env.SIR_KV.get(k, 'json'); } catch (e) { return null; }
}
async function hotPut(env, k, v) {
  const r = await _hotStub(env).fetch('https://notes/hot', { method: 'POST', body: JSON.stringify({ op: 'put', k, v }) });
  if (!r.ok) throw new Error('hot put ' + r.status);
}

/* v371 — Tickets de cada designação nos últimos 60 dias, iguais para todos ("2ª RAL em 60 dias nesta designação").
   Antes a conta usava só a Lixeira de cada pessoa. Guarda número e quando apareceu; { 'ral|DESIGNAÇÃO': { '123456/2026': ms } } */
const REINC_MS = 60 * 86400000, REINC_MAX = 10000;
const RX_REINC_CH = /^(ral|rec)\|.{5,80}$/, RX_REINC_N = /^\d{1,8}\/20\d\d$/;
const reincChave = d => { const k = String(d || '').toUpperCase().replace(/\s*\/\s*/g, '/').replace(/\s+/g, ' ').trim().slice(0, 80); return k.length >= 5 && k !== 'N/D' ? k : ''; };   /* igual a localChave no painel */
const reincNum = t => { const m = String(t || '').match(/(\d{4,8})\s*\/\s*(20\d\d)/); return m ? +m[1] + '/' + m[2] : ''; };
async function reincGravar(env, itens) {   /* itens: [chave, número, ms] */
  const agora = Date.now(), m = (await hotGet(env, 'desig_hist')) || {};
  let novos = 0;
  for (const [k, n, at] of itens) {
    if (!RX_REINC_CH.test(k) || !RX_REINC_N.test(n) || !(at > agora - REINC_MS && at <= agora + 60000)) continue;
    const row = Object.prototype.hasOwnProperty.call(m, k) ? m[k] : null;
    if (row && row[n]) continue;
    if (row) row[n] = at; else m[k] = { [n]: at };
    novos++;
  }
  if (!novos) return 0;
  let todos = [];
  for (const [k, row] of Object.entries(m)) for (const [n, at] of Object.entries(row)) if (at > agora - REINC_MS) todos.push([k, n, at]);
  if (todos.length > REINC_MAX) todos = todos.sort((a, b) => b[2] - a[2]).slice(0, REINC_MAX);
  const limpo = {};
  for (const [k, n, at] of todos) (limpo[k] = limpo[k] || {})[n] = at;
  await hotPut(env, 'desig_hist', limpo);
  return novos;
}

async function processData(env, ralTxt, recTxt, src) {
  const ts = Date.now();
  const fp = await sha256Hex(ralTxt + '\u0001' + recTxt);
  const state = (await hotGet(env, 'state')) || null;
  /* Nada mudou e a cópia guardada já é esta → nada a fazer */
  if (state && state.fp === fp && state.dfp === fp) return { changed: false, fonte: state.src || src };

  const tickets = [...parseCsv(ralTxt, true), ...parseCsv(recTxt, false)];
  if (!tickets.length) return { changed: false, warn: 'csv vazio' };   /* não troca dados bons por um CSV ruim */

  /* 1º guarda os dados; se falhar, para aqui */
  if (!state || state.dfp !== fp) {
    try { await hotPut(env, 'data', { ral: ralTxt, rec: recTxt, at: ts, src, fp }); }
    catch (e) { return { changed: true, erro: 'kv-data' }; }
  }

  try { await reincGravar(env, tickets.map(t => [t.tk + '|' + reincChave(t.designacao), reincNum(t.ticket), ts])); } catch (e) { console.log('reinc', e && e.message); }   /* extra: não derruba o envio */

  const ids = tickets.map(idOf);
  const TTL_SEEN = 24 * 60 * 60 * 1000;   /* 24 h: não renotifica ticket já visto ao alternar coletores */
  const seen = {};
  const prevSeen = (state && state.seen && typeof state.seen === 'object') ? state.seen : {};
  for (const [k, t] of Object.entries(prevSeen)) {
    if (ts - Number(t || 0) < TTL_SEEN) seen[k] = t;
  }
  for (const id of (state && Array.isArray(state.ids) ? state.ids : [])) {
    if (!seen[id]) seen[id] = (state && state.at) || ts;
  }
  const fresh = state ? tickets.filter(t => !seen[idOf(t)]) : [];   /* 1ª execução: só memoriza */
  for (const id of ids) seen[id] = ts;

  /* Se não conseguir gravar o estado, não envia nada (evita avisar o mesmo ticket de novo) */
  try { await hotPut(env, 'state', { fp, dfp: fp, ids, seen, at: ts, src, pfp: src === 'espelho' ? fp : lastPublicFp(state) }); }
  catch (e) { return { changed: true, erro: 'kv' }; }
  if (!fresh.length) return { changed: true, novos: 0, fonte: src };

  let sent = 0;
  try {
    const itens = (await lerSubs(env)).filter(([, r]) => r && r.enabled !== false)
      .map(([id, r]) => ({ id, sub: r.subscription, mine: fresh.filter(t => (r.areas || []).includes(t.cf)) }))
      .filter(x => x.mine.length).map(x => ({ id: x.id, sub: x.sub, payload: buildPayload(x.mine) }));
    sent = (await enviarLote(env, itens)).ok;
  } catch (e) { console.log('avisos', e && e.message); }   /* os dados já foram guardados: o aviso não derruba o envio */
  return { changed: true, novos: fresh.length, enviados: sent, fonte: src };
}

/* ─────────────────────────── Verificação periódica ─────────────────────────── */
/* Impressão digital do último conteúdo visto na fonte pública */
function lastPublicFp(state) {
  if (!state) return null;
  return state.pfp || (state.src !== 'coletor' ? state.fp : null);
}

async function check(env) {
  const ts = Date.now();
  /* Seu coletor está ativo → ele mesmo entrega os dados; não usa a fonte pública */
  const hb = await hotGet(env, 'data_hb');
  if (hb && ts - hb.at < OWN_FRESH_MS) return { changed: false, fonte: 'coletor' };

  const [ralTxt, recTxt] = await Promise.all(Object.values(CSV_URLS).map(u =>
    fetch(`${u}?_=${ts}`, { cf: { cacheTtl: 0 } }).then(r => { if (!r.ok) throw new Error('CSV ' + r.status); return r.text(); })));

  /* A fonte pública só entra se ELA mudou desde a última vez que foi vista.
     Parada (mesmo conteúdo de antes), ela nunca troca dados mais novos do seu
     coletor por dados velhos — nem dispara avisos de tickets antigos. */
  const state = (await hotGet(env, 'state')) || null;
  const fp = await sha256Hex(ralTxt + '\u0001' + recTxt);
  const last = lastPublicFp(state);
  if (state && last === fp) return { changed: false, fonte: state.src || 'espelho', publica: 'sem mudança' };
  if (state && state.src === 'coletor' && !last) {
    /* 1ª vez que vê a fonte pública depois do coletor: só memoriza */
    try { await hotPut(env, 'state', { ...state, pfp: fp }); } catch (e) {}
    return { changed: false, fonte: 'coletor', publica: 'memorizada' };
  }
  return processData(env, ralTxt, recTxt, 'espelho');
}


/* ─────────────── Base de nodes criptografada (GitHub + fallback Cloudflare Pages) ─────────────── */
const NODES_ENC_URLS = [
  'https://sir-coprede.pages.dev/data/nodes.enc.json',   /* v329: 1º o site (funciona com o repositório privado) */
  'https://raw.githubusercontent.com/srfelipehenrique-creator/sir-92387960d4/main/data/nodes.enc.json',
];
async function fetchEncPkg(urls) {
  let lastStatus = 0;
  for (const base of urls) {
    try {
      const res = await fetch(base + '?_=' + Date.now(), { cf: { cacheTtl: 0 } });
      if (res.ok) return { ok: true, pkg: await res.json() };
      lastStatus = res.status;
    } catch (e) {}
  }
  return { ok: false, status: lastStatus };
}
async function getNodesKeypair(env) {
  let kp = await env.SIR_KV.get('nodes_kp', 'json');
  if (!kp) {
    const k = await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']);
    kp = { publicKey: b64u(await crypto.subtle.exportKey('raw', k.publicKey)), privateJwk: await crypto.subtle.exportKey('jwk', k.privateKey) };
    await env.SIR_KV.put('nodes_kp', JSON.stringify(kp));
  }
  return kp;
}
/* v327: bases iniciais dos dashboards de gestão (nomes, telefones e endereços): no site e no
   repositório só existe a versão trancada; o servidor abre e entrega a quem é Gestor para cima */
const _basesGestao = new Map();
async function baseGestao(env, mod) {
  if (_basesGestao.has(mod)) return _basesGestao.get(mod);
  const got = await fetchEncPkg([`https://sir-coprede.pages.dev/data/${mod}.enc.json`]);
  if (!got.ok) throw new Error('enc ' + (got.status || 'fetch'));
  const p = got.pkg, kp = await getNodesKeypair(env);
  const priv = await crypto.subtle.importKey('jwk', kp.privateJwk, { name: 'ECDH', namedCurve: 'P-256' }, false, ['deriveBits']);
  const epk = await crypto.subtle.importKey('raw', unb64u(p.epk), { name: 'ECDH', namedCurve: 'P-256' }, false, []);
  const shared = new Uint8Array(await crypto.subtle.deriveBits({ name: 'ECDH', public: epk }, priv, 256));
  const aes = await crypto.subtle.importKey('raw', await hkdf(unb64u(p.salt), shared, enc.encode('SIR gestao v1'), 32), 'AES-GCM', false, ['decrypt']);
  const data = JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64u(p.iv) }, aes, unb64u(p.ct))));
  _basesGestao.set(mod, data);
  return data;
}
let _nodesCheckedAt = 0;
async function importNodesFromGithub(env, force) {
  if (!force && Date.now() - _nodesCheckedAt < 10 * 60000) return { verificado: false };
  _nodesCheckedAt = Date.now();
  const got = await fetchEncPkg(NODES_ENC_URLS);
  if (!got.ok) {
    if (got.status === 404) return { arquivo: false };
    throw new Error('enc ' + (got.status || 'fetch'));
  }
  const pkg = got.pkg;
  const meta = await env.SIR_KV.get('nodes_meta', 'json');
  /* Só importa se o arquivo do GitHub for mais novo que a base atual (inclusive a enviada pelo botão) */
  if (!force && meta && meta.at >= pkg.createdAt) return { importado: false, motivo: 'base atual é mais nova' };
  if (force && meta && meta.src === pkg.createdAt) return { importado: false, motivo: 'já importado', count: meta.count };
  const kp = await getNodesKeypair(env);
  const priv = await crypto.subtle.importKey('jwk', kp.privateJwk, { name: 'ECDH', namedCurve: 'P-256' }, false, ['deriveBits']);
  const epk = await crypto.subtle.importKey('raw', unb64u(pkg.epk), { name: 'ECDH', namedCurve: 'P-256' }, false, []);
  const shared = new Uint8Array(await crypto.subtle.deriveBits({ name: 'ECDH', public: epk }, priv, 256));
  const aesRaw = await hkdf(unb64u(pkg.salt), shared, enc.encode('SIR nodes v1'), 32);
  const aes = await crypto.subtle.importKey('raw', aesRaw, 'AES-GCM', false, ['decrypt']);
  const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64u(pkg.iv) }, aes, unb64u(pkg.ct));
  const rows = JSON.parse(new TextDecoder().decode(plain));
  if (!Array.isArray(rows) || !rows.length) throw new Error('arquivo vazio');
  const at = Math.max(Date.now(), pkg.createdAt);
  await env.SIR_KV.put('nodes', JSON.stringify(rows));
  await env.SIR_KV.put('nodes_meta', JSON.stringify({ at, by: 'GitHub (planilha)', count: rows.length, src: pkg.createdAt }));
  return { importado: true, count: rows.length };
}


/* ─────────────── Durable Object das notas ───────────────
   Guarda o mapa de notas com consistência imediata. Na 1ª vez,
   importa o que existia no KV (versões anteriores). */
const jsonPlain = (obj, status) => new Response(JSON.stringify(obj), { status, headers: { 'Content-Type': 'application/json' } });
/* v330 — junta o arquivo enviado com os fechamentos atuais. Só campos conhecidos entram; célula vazia não apaga */
const BFM_CAMPOS = ['ID_DADOS', 'OS_WF', 'SERVICO', 'AREA', 'AREA_USUARIO', 'TIPO_CAIXA', 'EMPRESA', 'CLUSTER', 'GESTOR', 'NOME_TECNICO', 'USR_TECNICO', 'TELEFONE', 'UF', 'CIDADE', 'BAIRRO', 'ENDERECO', 'TAG', 'POP_ORIGEM', 'NOME_PROJETO', 'DT_INICIO', 'DT_TERMINO', 'CAIXA_CRITICA', 'DESCRICAO_CRITICIDADE', 'LATLONG', 'OCORRENCIA', 'USR_ALTERACAO', 'EVENTO_GERADO', 'NUMERO_EVENTO', 'OBSERVACAO_EVENTO', 'OBSERVACAO', 'OBSERVACAO2'];
const _limpo = (v, n) => String(v == null ? '' : v).replace(/[\u0000-\u0009\u000b-\u001f]/g, ' ').trim().slice(0, n);
const _mesmo = v => _limpo(v, 5000).replace(/_x000D_/g, '').replace(/\s+/g, ' ');   /* o Excel deixa _x000D_ e espaços: não é mudança */
const _chaveNome = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().replace(/[^A-Z0-9]+/g, ' ').trim();
function mesclarBfm(data, b) {
  const linhas = Array.isArray(b.linhas) ? b.linhas.slice(0, 8000) : [], trocar = b.modo === 'trocar';
  const atuais = Array.isArray(data.fechamentos) ? data.fechamentos : [], por = new Map(atuais.map(r => [_chaveNome(r.ID_DADOS), r]));
  const res = { novos: 0, atualizados: 0, iguais: 0, retirados: 0, gestores: 0, exemplos: [] }, novos = [], mudou = new Map(), vistos = new Set();
  for (const l of linhas) {
    if (!l || typeof l !== 'object') continue;
    const o = {}; for (const k of BFM_CAMPOS) { const v = _limpo(l[k], 600); if (v) o[k] = v; }
    const ch = _chaveNome(o.ID_DADOS); if (!ch || vistos.has(ch)) continue; vistos.add(ch);
    const a = por.get(ch);
    if (!a) { const n = {}; for (const k of BFM_CAMPOS) n[k] = o[k] || ''; if (!n.CAIXA_CRITICA) n.CAIXA_CRITICA = 'NÃO'; novos.push(n); res.novos++; continue; }
    const dif = Object.keys(o).filter(k => k !== 'ID_DADOS' && _mesmo(a[k]) !== _mesmo(o[k]));
    if (!dif.length) { res.iguais++; continue; }
    res.atualizados++; mudou.set(ch, { ...a, ...o, ID_DADOS: a.ID_DADOS });
    if (res.exemplos.length < 12) res.exemplos.push({ id: a.ID_DADOS, campo: dif[0], de: String(a[dif[0]] ?? '').slice(0, 80), para: o[dif[0]].slice(0, 80) });
  }
  if (!vistos.size) return { erro: 'vazio' };
  const ficam = atuais.filter(r => !trocar || vistos.has(_chaveNome(r.ID_DADOS))); res.retirados = atuais.length - ficam.length;
  const fechamentos = [...novos, ...ficam.map(r => mudou.get(_chaveNome(r.ID_DADOS)) || r)];
  const gestores = (data.gestores || []).map(g => ({ ...g })), gPor = new Map(gestores.map(g => [_chaveNome(g.gestor), g]));
  const AREAS = ['Capital', 'Interior', 'FTTH', 'Madrugada', 'Sem área'];
  for (const x of (Array.isArray(b.gestores) ? b.gestores : []).slice(0, 300)) {
    const nome = _limpo(x && x.gestor, 80).toUpperCase(), ch = _chaveNome(nome); if (!ch) continue;
    const area = AREAS.find(z => _chaveNome(z) === _chaveNome(x.area)) || '', meta = Math.max(0, Math.min(1e6, Number(x.meta) || 0)), g = gPor.get(ch);
    if (!g) { const n = { id: 'g_' + Date.now() + '_' + gestores.length, gestor: nome, area: area || 'Sem área', meta }; gestores.push(n); gPor.set(ch, n); res.gestores++; }
    else if ((meta && Number(g.meta) !== meta) || (area && g.area !== area)) { if (meta) g.meta = meta; if (area) g.area = area; res.gestores++; }
  }
  const tecnicos = (data.tecnicos || []).slice(), tem = new Set(tecnicos.map(t => _chaveNome(t.nome)));
  for (const r of novos) { const ch = _chaveNome(r.NOME_TECNICO); if (ch && !tem.has(ch)) { tem.add(ch); tecnicos.push({ id: 't_' + Date.now() + '_' + tecnicos.length, nome: r.NOME_TECNICO.toUpperCase() }); } }
  return { res: { ...res, total: fechamentos.length }, data: { ...data, fechamentos, gestores, tecnicos } };
}

const PORTAL_RESTRITO = true;   /* v340: /portal só responde de Gestor para cima (ver js/ftth.js) */
const CFS_PORTAL = new Set(Object.values(REGIONS).flatMap(c => Object.keys(c)));   /* v337 */
export class NotesStore {
  constructor(state, env) { this.state = state; this.env = env; this.pres = new Map(); }
  /* v107 — Pessoas ativas agora: só na memória (sem gravar nada). Cada aparelho avisa a cada 2 min;
     conta quem avisou nos últimos 5 min. Se o objeto reiniciar, a lista se refaz em 2 min. */
  async presenca(request) {
    const b = await request.json();
    const agora = Date.now(), lim = agora - 5 * 60000;
    for (const [k, v] of this.pres) if (v.at < lim) this.pres.delete(k);
    if (b.dev) {
      const ver = b.ver === 'backup' ? 'backup' : 'principal';
      const dev = String(b.dev).slice(0, 40) + ':' + ver;   /* principal e backup abertas no mesmo aparelho contam separado */
      this.pres.delete(dev);                                 /* reinsere no fim: a ordem vira a do último aviso */
      this.pres.set(dev, { nome: String(b.nome || '').trim().slice(0, 40), ver: b.ver === 'backup' ? 'backup' : 'principal', nivel: String(b.nivel || ''), conta: String(b.conta || ''), at: agora });
      if (this.pres.size > 500) this.pres.delete(this.pres.keys().next().value);
    }
    const lista = [...this.pres.values()];
    /* Pessoas = contas distintas (backup) ou nomes distintos; sem nome conta o aparelho */
    const pessoa = v => v.conta || (v.nome ? 'n:' + v.nome.toLowerCase() : null);
    const pessoas = new Set(lista.map(pessoa).filter(Boolean)).size + lista.filter(v => !pessoa(v)).length;
    const por = ver => lista.filter(v => v.ver === ver).length;
    const out = { pessoas, aparelhos: lista.length, principal: por('principal'), backup: por('backup'), at: agora };
    if (b.verNomes) out.lista = lista.map(v => ({ nome: v.nome || '(sem nome)', ver: v.ver, nivel: v.nivel, at: v.at })).sort((a, c) => a.nome.localeCompare(c.nome));
    return jsonPlain(out, 200);
  }
  /* v324 — Alerta do local: aviso de risco preso à designação, sem prazo de validade.
     Uma instância só ('locais'). loc:DESIGNAÇÃO → { t, by, em, at }. _u vem pronto do roteador (sessão). */
  async locais(request) {
    const b = await request.json(), st = this.state.storage, u = b._u || {};
    const d = String(b.d || '').toUpperCase().replace(/\s*\/\s*/g, '/').replace(/\s+/g, ' ').trim().slice(0, 80);
    const pode = () => !!u.gestor;   /* v375: nota fixa é só de Gestor para cima (criar, editar e apagar); todos veem */
    if (b.op === 'gravar' || b.op === 'excluir') {
      if (d.length < 5 || d === 'N/D') return jsonPlain({ error: 'designacao' }, 400);
      const k = 'loc:' + d, ant = await st.get(k);
      if (!pode()) return jsonPlain({ error: 'nivel' }, 403);   /* v375: só Gestor para cima grava ou apaga a nota fixa */
      if (b.op === 'excluir') await st.delete(k);
      else {
        const t = String(b.t == null ? '' : b.t).replace(/\r\n?/g, '\n').replace(/[\u0000-\u0009\u000b-\u001f]/g, ' ').trim().slice(0, 300);
        if (!t) return jsonPlain({ error: 'texto' }, 400);
        if (!ant && (await st.list({ prefix: 'loc:', limit: 2000 })).size >= 2000) return jsonPlain({ error: 'limite' }, 409);
        await st.put(k, { t, by: String(u.nome || '').slice(0, 40), em: ant ? ant.em : u.em, at: Date.now() });
      }
    } else if (b.op !== 'lista') return jsonPlain({ error: 'op' }, 400);
    const l = {};
    for (const [k, x] of await st.list({ prefix: 'loc:' })) l[k.slice(4)] = { t: x.t, by: x.by, at: x.at, ...(pode(x) ? { pode: 1 } : {}) };
    return jsonPlain({ l }, 200);
  }
  /* v157 — Escala dos técnicos. Uma instância só ('escala'): um pedido por vez, sem perder gravação.
     esc:tec       → { id: { id, nome, cf, mat, tel, aux, auxTel, ativo, at, by } }
     esc:m:AAAA-MM → { idTecnico: { dia: { c: código, ax?: auxiliar só naquele dia,
                        hi/hf: início/fim 'HH:MM', ai/af: almoço, j: justificativa, ob: observação } } }
     esc:just      → [{ k, nome }] justificativas criadas pelos gestores (além das padrão)
     A permissão (_u) vem pronta do roteador (conferida pela sessão). */
  async escala(request) {
    const b = await request.json(), st = this.state.storage, u = b._u || {};
    const CODES = ['M', 'T', 'N', 'P', 'F', 'FE', 'A', 'TR', 'AJ', 'ANJ', 'BP'];
    const pode = cf => !!u.tudo || (Array.isArray(u.areas) && u.areas.includes(cf));
    const anoAgora = new Date().getFullYear();
    const anoOk = a => /^\d{4}$/.test(String(a)) && Math.abs(+a - anoAgora) <= 3;
    const mesOk = m => /^\d{4}-(0[1-9]|1[0-2])$/.test(String(m || '')) && anoOk(String(m).slice(0, 4));
    const txt = (v, n) => String(v == null ? '' : v).replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, n);
    const err = (e, c) => jsonPlain({ error: e }, c || 400);
    const tecs = (await st.get('esc:tec')) || {};
    const JUST_PADRAO = ['aj', 'anj', 'of', 'tr', 'bh'];
    const justExtra = (await st.get('esc:just')) || [];
    const justOk = k => JUST_PADRAO.includes(k) || justExtra.some(x => x.k === k);
    const hora = v => /^([01]\d|2[0-3]):[0-5]\d$/.test(String(v || '')) ? String(v) : '';
    const revAtual = async () => (await st.get('esc:rev')) || 0;
    const novaRev = async () => { const r = (await revAtual()) + 1; await st.put('esc:rev', r); return r; };
    const diasNoMes = m => new Date(+m.slice(0, 4), +m.slice(5, 7), 0).getDate();
    if (b.op === 'get') {
      if (!mesOk(b.mes)) return err('mes');
      return jsonPlain({ tec: tecs, dias: (await st.get('esc:m:' + b.mes)) || {}, just: justExtra, rev: await revAtual() }, 200);
    }
    if (b.op === 'plantao') {   /* v371: plantão do dia de todas as áreas para o resumo dos cards, sem nome nem contato */
      const dia = +b.dia;
      if (!mesOk(b.mes)) return err('mes');
      if (!Number.isInteger(dia) || dia < 1 || dia > diasNoMes(b.mes)) return err('dia');
      const mes = (await st.get('esc:m:' + b.mes)) || {}, itens = [];
      const PADRAO = { M: ['07:00', '16:00'], T: ['13:00', '22:00'], N: ['22:00', '07:00'], P: ['08:00', '20:00'], TR: ['08:00', '17:00'], BP: ['', ''] };
      for (const t of Object.values(tecs)) {
        const c = t && t.ativo !== false && (mes[t.id] || {})[dia];
        if (!c || !PADRAO[c.c]) continue;
        const base = t.hi && t.hf ? [t.hi, t.hf] : PADRAO[c.c];
        const x = /^(?:Emprestado [A-Z0-9_-]{1,8} → ([A-Z0-9_-]{1,8})(?: · |$))?(?:Ausente ([0-2]\d:[0-5]\d)–([0-2]\d:[0-5]\d)(?: · |$))?/.exec(c.ob || '') || [];
        itens.push({ cf: String(t.cf || '').toUpperCase(), c: c.c, hi: hora(c.hi || base[0]), hf: hora(c.hf || base[1]), ...(x[1] ? { para: x[1] } : {}), ...(x[2] ? { aus: [x[2], x[3]] } : {}) });
      }
      return jsonPlain({ itens }, 200);
    }
    if (b.op === 'hoje') {
      /* v235: só os técnicos ativos de UM CF e só a célula do dia pedido (sem matrícula, sem outros dias) */
      const cf = txt(b.cf, 8).toUpperCase(), dia = +b.dia;
      if (!/^[A-Z0-9_-]{1,8}$/.test(cf)) return err('cf');
      if (!mesOk(b.mes)) return err('mes');
      if (!Number.isInteger(dia) || dia < 1 || dia > diasNoMes(b.mes)) return err('dia');
      const mes = (await st.get('esc:m:' + b.mes)) || {};
      const tec = {}, dias = {};
      /* v366: técnico emprestado hoje para este CF entra também (o destino fica no começo da observação do dia) */
      const veio = t => {
        const c = (mes[t.id] || {})[dia]; if (!c || !['M', 'T', 'N', 'P', 'TR', 'BP'].includes(c.c)) return false;   /* só em dia de trabalho */
        const x = /^Emprestado [A-Z0-9_-]{1,8} → ([A-Z0-9_-]{1,8})(?: · |$)/.exec(c.ob || ''); return !!x && x[1] === cf;
      };
      for (const t of Object.values(tecs)) {
        if (!t || t.ativo === false || (String(t.cf || '').toUpperCase() !== cf && !veio(t))) continue;
        tec[t.id] = { id: t.id, nome: t.nome, cf: t.cf, tel: t.tel || '', aux: t.aux || '', turno: t.turno || '',
                      gestor: t.gestor || '', gestorEmail: t.gestorEmail || '',
                      hi: t.hi || '', hf: t.hf || '', ai: t.ai || '', af: t.af || '', ativo: true };
        const cel = mes[t.id] && mes[t.id][dia];
        if (cel) dias[t.id] = { [dia]: cel };
      }
      return jsonPlain({ tec, dias, rev: await revAtual() }, 200);
    }
    if (b.op === 'ano') {
      const ano = String(b.ano || '');
      if (!anoOk(ano)) return err('ano');
      const meses = {};
      for (let i = 1; i <= 12; i++) { const k = ano + '-' + String(i).padStart(2, '0'); const v = await st.get('esc:m:' + k); if (v) meses[k] = v; }
      return jsonPlain({ tec: tecs, meses, just: justExtra, rev: await revAtual() }, 200);
    }
    if (b.op === 'tec') {
      const t = b.tec || {}, cf = txt(t.cf, 8).toUpperCase(), nome = txt(t.nome, 60);
      if (!nome) return err('nome');
      if (!/^[A-Z0-9_-]{1,8}$/.test(cf) || !pode(cf)) return err('area', 403);
      let id = txt(t.id, 24);
      if (id && !Object.hasOwn(tecs, id)) id = '';          /* só ids que existem (e nunca __proto__ e afins) */
      if (id && !pode(tecs[id].cf)) return err('area', 403);
      if (!id) {
        if (Object.keys(tecs).length >= 1500) return err('limite');
        id = 't' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
      }
      const antTec = (id && tecs[id]) || {};
      const turnoVal = t.turno !== undefined ? (['M', 'T', 'N', 'P'].includes(String(t.turno).toUpperCase()) ? String(t.turno).toUpperCase() : '') : (antTec.turno || '');
      const gestorVal = t.gestor !== undefined ? txt(t.gestor, 60) : (antTec.gestor || '');
      const gestorEmailVal = t.gestorEmail !== undefined ? txt(t.gestorEmail, 120).toLowerCase() : (antTec.gestorEmail || '');
      const hiVal = t.hi !== undefined ? hora(t.hi) : (antTec.hi || '');
      const hfVal = t.hf !== undefined ? hora(t.hf) : (antTec.hf || '');
      const temHorFixo = !!(hiVal && hfVal);
      const aiRaw = t.ai !== undefined ? hora(t.ai) : (antTec.ai || '');
      const afRaw = t.af !== undefined ? hora(t.af) : (antTec.af || '');
      const temAlmFixo = temHorFixo && !!(aiRaw && afRaw);
      tecs[id] = { id, nome, cf, mat: txt(t.mat, 20), tel: txt(t.tel, 20), aux: txt(t.aux, 60), auxTel: txt(t.auxTel, 20),
                   turno: turnoVal, gestor: gestorVal, gestorEmail: gestorEmailVal,
                   hi: temHorFixo ? hiVal : '', hf: temHorFixo ? hfVal : '',
                   ai: temAlmFixo ? aiRaw : '', af: temAlmFixo ? afRaw : '',
                   ativo: t.ativo !== false, at: Date.now(), by: txt(u.nome, 60) };
      await st.put('esc:tec', tecs);
      return jsonPlain({ ok: true, id, tec: tecs[id], rev: await novaRev() }, 200);
    }
    if (b.op === 'tec-excluir') {
      const id = txt(b.id, 24);
      if (!id || !Object.hasOwn(tecs, id)) return err('tec', 404);
      if (!pode(tecs[id].cf)) return err('area', 403);
      delete tecs[id];
      await st.put('esc:tec', tecs);
      const mesesMap = await st.list({ prefix: 'esc:m:' });
      for (const [k, m] of mesesMap.entries()) {
        if (m && Object.hasOwn(m, id)) {
          delete m[id];
          await st.put(k, m);
        }
      }
      return jsonPlain({ ok: true, id, tec: tecs, rev: await novaRev() }, 200);
    }
    if (b.op === 'tec-gestor') {
      const novoGestor = txt(b.gestor, 60);
      const novoEmail = txt(b.gestorEmail, 120).toLowerCase();
      const cfFiltro = txt(b.cf, 8).toUpperCase();
      const deGestor = txt(b.deGestor, 60).toLowerCase();
      const deEmail = txt(b.deGestorEmail, 120).toLowerCase();
      const idsReq = Array.isArray(b.ids) ? b.ids.map(x => txt(x, 24)).filter(Boolean).slice(0, 500) : null;
      let alvos = [];
      if (idsReq && idsReq.length) {
        alvos = idsReq.filter(id => Object.hasOwn(tecs, id)).map(id => tecs[id]);
      } else if (deEmail || deGestor || b.deSemGestor) {
        alvos = Object.values(tecs).filter(t => {
          if (!t || !t.ativo) return false;
          if (cfFiltro && t.cf !== cfFiltro) return false;
          if (b.deSemGestor) return !t.gestor && !t.gestorEmail;
          if (deEmail && (t.gestorEmail || '').toLowerCase() === deEmail) return true;
          if (deGestor && (t.gestor || '').trim().toLowerCase() === deGestor) return true;
          return false;
        });
      } else {
        return err('alvos');
      }
      let feitos = 0, negados = 0;
      const agora = Date.now(), por = txt(u.nome, 60);
      for (const t of alvos) {
        if (!pode(t.cf)) { negados++; continue; }
        t.gestor = novoGestor;
        t.gestorEmail = novoEmail;
        t.at = agora;
        t.by = por;
        feitos++;
      }
      if (feitos) await st.put('esc:tec', tecs);
      return jsonPlain({ ok: true, feitos, negados, tec: tecs, rev: feitos ? await novaRev() : await revAtual() }, 200);
    }
    if (b.op === 'lote') {
      /* itens: [{ id, d, c, ax? }] — c vazio apaga o dia; ax só muda se vier no item */
      if (!mesOk(b.mes)) return err('mes');
      const itens = Array.isArray(b.itens) ? b.itens.slice(0, 5000) : [];
      if (!itens.length) return err('itens');
      const nd = diasNoMes(b.mes), K = 'esc:m:' + b.mes, m = (await st.get(K)) || {};
      let feitos = 0, negados = 0;
      for (const it of itens) {
        const id = txt(it && it.id, 24), t = Object.hasOwn(tecs, id) ? tecs[id] : null, d = Number(it && it.d), c = String((it && it.c) || '');
        if (!t || !Number.isInteger(d) || d < 1 || d > nd || (c && !CODES.includes(c))) continue;
        if (!pode(t.cf)) { negados++; continue; }
        const row = Object.hasOwn(m, id) ? m[id] : {};
        if (!c) delete row[d];
        else {
          const ant = row[d] || {}, cel = { c };
          /* campo que não veio no item fica como estava; o horário é do turno: muda o turno sem horário → volta ao padrão */
          const manter = (k, val) => { if (val) cel[k] = val; };
          manter('ax', it.ax !== undefined ? txt(it.ax, 60) : ant.ax);
          for (const k of ['hi', 'hf', 'ai', 'af']) manter(k, it[k] !== undefined ? hora(it[k]) : (ant.c === c ? ant[k] : ''));
          manter('j', it.j !== undefined ? (justOk(String(it.j)) ? String(it.j) : '') : ant.j);
          manter('ob', it.ob !== undefined ? txt(it.ob, 140) : ant.ob);
          row[d] = cel;
        }
        if (Object.keys(row).length) m[id] = row; else delete m[id];
        feitos++;
      }
      if (feitos) await st.put(K, m);
      return jsonPlain({ ok: true, feitos, negados, rev: feitos ? await novaRev() : await revAtual() }, 200);
    }
    if (b.op === 'just') {
      /* nova justificativa (qualquer gestor que edita alguma área); apagar só Gerência/Desenvolvedor */
      if (!u.tudo && !(Array.isArray(u.areas) && u.areas.length)) return err('area', 403);
      if (b.apagar) {
        if (!u.tudo) return err('nivel', 403);
        const k = String(b.apagar);
        const nova = justExtra.filter(x => x.k !== k);
        await st.put('esc:just', nova);
        return jsonPlain({ ok: true, just: nova, rev: await novaRev() }, 200);
      }
      const nome = txt(b.nome, 40);
      if (!nome) return err('nome');
      const igual = justExtra.find(x => x.nome.toLowerCase() === nome.toLowerCase());
      if (igual) return jsonPlain({ ok: true, k: igual.k, just: justExtra, rev: await revAtual() }, 200);
      if (justExtra.length >= 40) return err('limite');
      const k = 'c' + Date.now().toString(36);
      justExtra.push({ k, nome, by: txt(u.nome, 60) });
      await st.put('esc:just', justExtra);
      return jsonPlain({ ok: true, k, just: justExtra, rev: await novaRev() }, 200);
    }
    return err('op');
  }
  /* v330 — arquivo enviado por um gestor (BFM). A mescla é feita aqui, sobre os dados do momento.
     Antes de gravar, guarda uma cópia; "desfazer" só vale se ninguém mexeu depois. */
  async _gdLer(prefix) {
    const st = this.state.storage, meta = await st.get(prefix + ':meta');
    if (!meta || !meta.chunks) return { meta: null, data: null };
    let raw = ''; for (let i = 0; i < meta.chunks; i++) raw += (await st.get(prefix + ':c' + i)) || '';
    return { meta, data: JSON.parse(raw) };
  }
  async _gdGravar(prefix, data, extra) {
    const raw = JSON.stringify(data), n = Math.max(1, Math.ceil(raw.length / 60000));
    /* transação: ou grava tudo, ou nada */
    await this.state.storage.transaction(async st => {
    const ant = await st.get(prefix + ':meta');
    for (let i = 0; i < n; i += 100) { const m = {}; for (let k = i; k < Math.min(n, i + 100); k++) m[prefix + ':c' + k] = raw.slice(k * 60000, (k + 1) * 60000); await st.put(m); }
    await st.put(prefix + ':meta', { ...extra, chunks: n });
    for (let i = n; ant && i < ant.chunks; i++) await st.delete(prefix + ':c' + i);
    });
  }
  async bfmArquivo(request) {
    const b = await request.json(), err = (e, c) => jsonPlain({ error: e }, c || 400), P = 'gd:bfm', A = 'gd:bfm:ant';
    return this.state.blockConcurrencyWhile(async () => {
      try {
        const cur = await this._gdLer(P), agora = new Date().toISOString();
        if (b.op === 'desfazer') {
          const a = await this._gdLer(A);
          if (!a.data || !cur.meta || a.meta.revDepois !== cur.meta.rev) return err('mudou', 409);
          await this._gdGravar(P, a.data, { rev: cur.meta.rev + 1, updatedAt: agora, updatedBy: b.by });
          return jsonPlain({ ok: true }, 200);
        }
        const data = cur.data || b.base; if (!data) return err('base', 503);
        const r = mesclarBfm(data, b);
        if (r.erro) return err(r.erro);
        if (b.op === 'importar') {
          const rev = ((cur.meta && cur.meta.rev) || 0) + 1;
          await this._gdGravar(A, data, { revDepois: rev, at: agora });
          await this._gdGravar(P, r.data, { rev, updatedAt: agora, updatedBy: b.by });
        }
        return jsonPlain({ ok: true, ...r.res }, 200);
      } catch (e) { console.log('bfm arquivo', e && e.message); return err('servidor', 500); }
    });
  }
  /* v203: Dashboards de Gestão (Tratamento OPS e BFM Fechamentos) com chunking <=60k chars */
  async gestaoDash(request) {
    const b = await request.json();
    const mod = b.modulo === 'bfm' ? 'bfm' : (b.modulo === 'ops' ? 'ops' : '');
    const err = (e, c) => jsonPlain({ error: e }, c || 400);
    if (!mod) return err('modulo');
    const st = this.state.storage, prefix = 'gd:' + mod;
    if (b.op === 'get') {
      const meta = await st.get(prefix + ':meta');
      if (!meta || !meta.chunks) return jsonPlain({ ok: true, found: false }, 200);
      const keys = [];
      for (let i = 0; i < meta.chunks; i++) keys.push(prefix + ':c' + i);
      const got = new Map();   /* o armazenamento devolve no máximo 128 pedaços por vez */
      for (let i = 0; i < keys.length; i += 100) for (const [k, v] of await st.get(keys.slice(i, i + 100))) got.set(k, v);
      let raw = '';
      for (let i = 0; i < meta.chunks; i++) raw += (got.get(prefix + ':c' + i) || '');
      let data = null;
      try { data = JSON.parse(raw); } catch (e) { return err('corrupt'); }
      return jsonPlain({ ok: true, found: true, data, rev: meta.rev || 1, updatedAt: meta.updatedAt || '', updatedBy: meta.updatedBy || '' }, 200);
    }
    if (b.op === 'save') {
      const prev = (await st.get(prefix + ':meta')) || { rev: 0, chunks: 0 };
      if (Number(b.rev) && Number(b.rev) !== Number(prev.rev || 0)) return err('mudou', 409);   /* v330 */
      const rev = (Number(prev.rev) || 0) + 1;
      const updatedAt = new Date().toISOString();
      const updatedBy = String(b.by || '');
      const raw = JSON.stringify(b.data ?? null);
      const CHUNK = 60000;
      const n = Math.max(1, Math.ceil(raw.length / CHUNK));
      const putMap = {};
      for (let i = 0; i < n; i++) putMap[prefix + ':c' + i] = raw.slice(i * CHUNK, (i + 1) * CHUNK);
      putMap[prefix + ':meta'] = { rev, updatedAt, updatedBy, chunks: n };
      await st.put(putMap);
      if (prev.chunks > n) {
        const delKeys = [];
        for (let i = n; i < prev.chunks; i++) delKeys.push(prefix + ':c' + i);
        await st.delete(delKeys);
      }
      return jsonPlain({ ok: true, rev, updatedAt, updatedBy }, 200);
    }
    return err('op');
  }
  /* v356 — Fechamento técnico das RAL/REC (instância só dele: 'fechamentos'). Só número do ticket e data/hora.
     f:<ticket> → 'dd/mm/aaaa hh:mm' · fila → { ticket: { d: designação, em: saiu da tela, t: pedido, l: entregue a um coletor, n: tentativas } } */
  async fechamentos(request) {
    const b = await request.json(), st = this.state.storage, agora = Date.now(), DIA = 86400000;
    const RX = /^(RAL|REC)-\d{4,8}\/20\d\d$/;
    const fila = (await st.get('fila')) || {};
    /* v358: primeiro o que alguém está vendo ou pesquisou agora (últimos 3 min); depois os que saíram da tela por último */
    const vendo = x => (agora - (x.p || 0) < 3 * 60000 ? 1 : 0), ordem = (x, y) => vendo(y) - vendo(x) || y.em - x.em;
    if (b.op === 'ver') {
      const itens = new Map();
      for (const x of (Array.isArray(b.itens) ? b.itens : []).slice(0, 300)) if (x && RX.test(x.id)) itens.set(x.id, x);
      const ids = [...itens.keys()], f = {};
      for (let i = 0; i < ids.length; i += 100) for (const [k, v] of await st.get(ids.slice(i, i + 100).map(x => 'f:' + x))) f[k.slice(2)] = v;
      let mudou = false;
      for (const [id, x] of itens) {
        if (f[id]) continue;
        if (fila[id]) { if (agora - (fila[id].p || 0) > 60000) { fila[id].p = agora; mudou = true; } continue; }   /* v358: está na tela agora */
        fila[id] = { d: String(x.d || '').replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, 60), em: Math.min(Number(x.em) || 0, agora), t: agora, p: agora, l: 0, n: 0 };
        mudou = true;
      }
      if (mudou) {
        /* pedido vale 7 dias; no máximo 1.500, os que saíram da tela por último primeiro */
        const vale = Object.entries(fila).filter(([, x]) => agora - x.t < 7 * DIA).sort((x, y) => ordem(x[1], y[1])).slice(0, 1500);
        await st.put('fila', Object.fromEntries(vale));
      }
      return jsonPlain({ f, sem: ids.filter(id => fila[id] && fila[id].n > 0), naoAchou: ids.filter(id => fila[id] && fila[id].q) }, 200);
    }
    if (b.op === 'pedir') {
      /* espera entre tentativas: 5 min para o coletor responder; depois 30 min, 1 h, 2 h… até 12 h */
      const livre = x => agora - x.l > (x.n ? Math.min(12, 2 ** (x.n - 1) / 2) * 3600000 : 5 * 60000);
      const l = Object.entries(fila).filter(([, x]) => livre(x)).sort((x, y) => ordem(x[1], y[1])).slice(0, Math.min(10, Number(b.max) || 6));
      if (l.length) { for (const [, x] of l) x.l = agora; await st.put('fila', fila); }
      return jsonPlain({ itens: l.map(([id, x]) => ({ id, d: x.d })) }, 200);
    }
    if (b.op === 'gravar') {
      let n = 0, mudou = false;
      for (const [id, v] of Object.entries(b.fec && typeof b.fec === 'object' ? b.fec : {}).slice(0, 60)) {
        if (!RX.test(id)) continue;
        if (/^\d\d\/\d\d\/20\d\d \d\d:\d\d$/.test(v)) { await st.put('f:' + id, v); n++; if (fila[id]) { delete fila[id]; mudou = true; } }
        else if (fila[id]) { fila[id].n = Math.min(20, (fila[id].n || 0) + 1); fila[id].l = agora; fila[id].q = v === '?' ? 1 : 0; mudou = true; }   /* ainda sem fechamento técnico, ou não deu para ler */
      }
      if (mudou) await st.put('fila', fila);
      return jsonPlain({ ok: true, n }, 200);
    }
    return jsonPlain({ error: 'op' }, 400);
  }
  async load() {
    let notes = await this.state.storage.get('notesmap');
    if (!notes) {
      notes = (await this.env.SIR_KV.get('notesmap', 'json')) || {};
      await this.state.storage.put('notesmap', notes);
    }
    return notes;
  }
  async fetch(request) {
    const path = new URL(request.url).pathname;
    if (path === '/mapa') return this.mapa(request);
    if (path === '/hfc') return this.hfc(request);   /* v178 */
    if (path === '/portal') return this.portal(request);   /* v337 */
    if (path === '/presenca') return this.presenca(request);
    if (path === '/uso') return jsonPlain(await usoOp(this.state.storage, await request.json()), 200);   /* v346: estatísticas de uso (instância 'uso') */
    if (path === '/escala') return this.escala(request);   /* v157 */
    if (path === '/fechamentos') return this.fechamentos(request);   /* v356 */
    if (path === '/locais') return this.locais(request);   /* v324 */
    if (path === '/enviar') return jsonPlain(await _enviarAqui(this.env, (await request.json()).itens || []), 200);   /* v328 */
    if (path === '/gestao-dados') return this.gestaoDash(request);   /* v203 */
    if (path === '/bfm-arquivo') return this.bfmArquivo(request);   /* v330 */
    if (path === '/kv') {   /* v124: armazenamento das contas/sessões (ver auth.js) */
      const b = await request.json(), K = 'kv:' + b.k, agora = Date.now(), st = this.state.storage;
      if (b.op === 'put') { await st.put(K, { s: b.s, exp: b.ttl ? agora + b.ttl * 1000 : 0 }); return jsonPlain({ ok: true }, 200); }
      if (b.op === 'del') { await st.put(K, { del: true }); return jsonPlain({ ok: true }, 200); }   /* marca: não ressuscita do KV antigo */
      if (b.op === 'get') {
        const v = await st.get(K);
        if (!v) return jsonPlain({ found: false }, 200);
        if (v.del) return jsonPlain({ found: true, del: true }, 200);
        if (v.exp && v.exp < agora) { await st.put(K, { del: true }); return jsonPlain({ found: true, del: true }, 200); }
        return jsonPlain({ found: true, s: v.s }, 200);
      }
      if (b.op === 'listv') {   /* v252: lista COM os valores numa chamada só (antes: 1 chamada por conta → estourava o limite de 50 subpedidos do plano grátis) */
        const pre = String(b.prefix || ''), m = await st.list({ prefix: 'kv:' + pre }), items = {}, dels = new Set();
        for (const [k, v] of m) { const nome = k.slice(3); if (v.del || (v.exp && v.exp < agora)) dels.add(nome); else items[nome] = v.s; }
        /* Migra para cá o que ainda só existe no KV antigo (até 30 por chamada; o resto na próxima) */
        let pend = false, gets = 0, c;
        do {
          const r = await this.env.SIR_KV.list({ prefix: pre, cursor: c });
          for (const x of r.keys) {
            if (items[x.name] !== undefined || dels.has(x.name)) continue;
            if (gets >= 30) { pend = true; continue; }
            gets++;
            const s = await this.env.SIR_KV.get(x.name);
            if (s === null) continue;
            const exp = x.expiration ? x.expiration * 1000 : 0;
            await st.put('kv:' + x.name, { s, exp });
            items[x.name] = s;
          }
          c = r.list_complete ? null : r.cursor;
        } while (c && gets < 30);
        if (c) pend = true;
        return jsonPlain({ items, pend }, 200);
      }
      if (b.op === 'list') {
        const m = await st.list({ prefix: 'kv:' + (b.prefix || '') }), keys = [], dels = [];
        for (const [k, v] of m) { const nome = k.slice(3); (v.del || (v.exp && v.exp < agora) ? dels : keys).push(nome); }
        return jsonPlain({ keys, dels }, 200);
      }
      return jsonPlain({ error: 'op' }, 400);
    }
    if (path === '/hot') {   /* v124: chaves gravadas o tempo todo (fora do KV, que só aceita 1.000 gravações/dia) */
      const b = await request.json();
      if (b.op === 'put') { await this.state.storage.put('hot:' + b.k, b.v); return jsonPlain({ ok: true }, 200); }
      if (b.op === 'item') {   /* v328: muda um item do índice sem regravar por cima de outro pedido */
        const o = await this.state.storage.get('hot:' + b.k);
        if (!o || !o.m) return jsonPlain({ ok: false }, 200);
        if (b.v) o.m[b.id] = b.v; else delete o.m[b.id];
        await this.state.storage.put('hot:' + b.k, o);
        return jsonPlain({ ok: true }, 200);
      }
      if (b.op === 'juntar') {
        const o = (await this.state.storage.get('hot:' + b.k)) || {};
        await this.state.storage.put('hot:' + b.k, { at: Date.now(), m: { ...(b.m || {}), ...(o.m || {}) } });
        return jsonPlain({ ok: true }, 200);
      }
      if (b.op === 'umavez') {   /* v328: em memória; se o objeto reiniciar, no pior caso um aviso repete */
        const t = Date.now(); this.vez = this.vez || new Map();
        for (const [k, ate] of this.vez) if (ate <= t) this.vez.delete(k);
        const nova = !this.vez.has(b.id);
        if (nova) this.vez.set(b.id, t + Math.min(600000, Number(b.ttl) || 0));
        return jsonPlain({ nova }, 200);
      }
      const v = await this.state.storage.get('hot:' + b.k);
      return jsonPlain({ v: v === undefined ? null : v }, 200);
    }
    if (path === '/status') { const n = await this.load(); return jsonPlain({ tickets: Object.keys(n).length, notas: Object.values(n).reduce((a, x) => a + (Array.isArray(x.list) ? x.list.length : (x.obs ? 1 : 0)), 0) }, 200); }
    const body = await request.json();
      const notes = await this.load();
      const now = Date.now();
      /* Formato antigo (uma nota só em "obs") → lista */
      const norm = n => {
        if (!n) return null;
        if (!Array.isArray(n.list)) n.list = n.obs ? [{ i: 'n' + (n.at || now).toString(36), t: n.obs, by: n.by || '', at: n.at || now }] : [];
        delete n.obs; delete n.by;
        n.st = n.st || 'none'; n.tag = n.tag || 'none';
        return n;
      };
      /* Limpa tickets sem mexer há mais de 15 dias */
      const old = now - 15 * 86400000;
      for (const [k, n] of Object.entries(notes)) { if (!n.at || n.at < old) delete notes[k]; else norm(n); }

      if (path === '/notes') return jsonPlain({ notes, at: now }, 200);

      /* Associar tickets (evento / vide): grava o vínculo em vários tickets de uma vez
         body: { op:'evset', ev:{id,n,k,pt,pi}, ids:[...], clear:[...] } */
      if (String(body.op || '') === 'evset') {
        const cl = s => String(s || '').slice(0, 300);
        const ids = (Array.isArray(body.ids) ? body.ids : []).map(cl).filter(Boolean).slice(0, 200);
        const clear = (Array.isArray(body.clear) ? body.clear : []).map(cl).filter(Boolean).slice(0, 200);
        const e = body.ev || {};
        const ev = ids.length ? {
          id: String(e.id || '').replace(/[^a-z0-9]/gi, '').slice(0, 24),
          n: String(e.n || '').trim().slice(0, 60),
          k: e.k === 'vide' ? 'vide' : 'evento',
          pt: String(e.pt || '').slice(0, 60),
          pi: cl(e.pi)
        } : null;
        if (ev && (!ev.id || !ev.n)) return jsonPlain({ error: 'evento' }, 400);
        const by = String(body.by || '').slice(0, 40);
        const out = {};
        for (const id of clear) {
          const c = norm(notes[id]); if (!c) continue;
          delete c.ev; c.at = now;
          if (!c.list.length && c.st === 'none' && c.tag === 'none') delete notes[id]; else notes[id] = c;
          out[id] = notes[id] || null;
        }
        for (const id of ids) {
          const c = norm(notes[id]) || { list: [], st: 'none', tag: 'none' };
          c.ev = { ...ev, by }; c.at = now; notes[id] = c; out[id] = c;
        }
        await this.state.storage.put('notesmap', notes);
        return jsonPlain({ ok: true, notes: out }, 200);
      }

      const id = String(body.id || '').slice(0, 300);
      if (!id) return jsonPlain({ error: 'id' }, 400);
      const by  = String(body.by || '').slice(0, 40);
      const cur = norm(notes[id]) || { list: [], st: 'none', tag: 'none' };
      const nid = String(body.nid || '').replace(/[^a-z0-9]/gi, '').slice(0, 20);
      const txt = String(body.text || '').trim().slice(0, 500);
      const op  = String(body.op || '');
      const tagAntes = cur.tag;   /* v251: para avisar só quando a classificação MUDA para VALIDAR */

      if (op === 'add') {
        if (!txt) return jsonPlain({ error: 'texto' }, 400);
        const i = nid && !cur.list.some(x => x.i === nid) ? nid : 'n' + now.toString(36) + Math.random().toString(36).slice(2, 6);
        const item = body._em ? { i, t: txt, by, em: String(body._em), at: now } : { i, t: txt, by, at: now };
        if (body._cr === true) item.cr = 1;   /* v149: escrita pelo Cop Rede */
        cur.list.push(item);
        if (cur.list.length > 30) cur.list = cur.list.slice(-30);
      } else if (op === 'edit' || op === 'del') {
        /* v58 — só o autor edita/exclui a própria nota (notas sem autor continuam livres) */
        const nn = v => String(v || '').trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ');
        const n = cur.list.find(x => x.i === nid);
        /* v104: Desenvolvedor, Gerência e o Gestor da área (marcados pelo servidor) podem mexer na nota de outra pessoa */
        const minha = n && (n.em && body._em ? n.em === body._em
          : !n.by || [by, ...(Array.isArray(body._nomes) ? body._nomes : [])].some(x => nn(x) === nn(n.by)));   /* v146: e-mail; notas antigas pelo nome (atual ou anterior) */
        if (n && !minha && body._admin !== true) return jsonPlain({ error: 'autor', note: notes[id] || null }, 409);
        if (op === 'edit') { if (n && txt) { n.t = txt; n.et = now; if (by) n.eb = by; } }
        else cur.list = cur.list.filter(x => x.i !== nid);
      } else if (op === 'meta' || !op) {
        if ('st' in body)  cur.st  = String(body.st || 'none').slice(0, 30);
        if ('tag' in body) cur.tag = String(body.tag || 'none').slice(0, 30);
        /* Versões antigas do app mandavam a nota em "obs" */
        if (!op && body.obs && !cur.list.some(x => x.t === String(body.obs).trim()))
          cur.list.push({ i: 'n' + now.toString(36), t: String(body.obs).trim().slice(0, 500), by, at: now });
      } else return jsonPlain({ error: 'op' }, 400);

      cur.at = now;
      cur.list.sort((a, b) => a.at - b.at);
      if (!cur.list.length && cur.st === 'none' && cur.tag === 'none' && !cur.ev) delete notes[id];
      else notes[id] = cur;
      await this.state.storage.put('notesmap', notes);
      return jsonPlain({ ok: true, note: notes[id] || null, ...(op === 'meta' || !op ? { tagAntes } : {}) }, 200);
  }

  /* ── Mapa de calor (v71): endereço de cada evento RAL/REC, guardado por 60 dias ──
     Instância própria (idFromName('mapa')): não mistura com as notas.
     Cada evento numa chave 'm:<tk>:<ticket>' (sem limite de tamanho do mapa todo).
     body: { op:'list' } | { op:'set', id, item:{...} } | { op:'del', id } */
  async mapa(request) {
    let b = {}; try { b = await request.json(); } catch (e) {}
    const st = this.state.storage, now = Date.now(), LIM = 60 * 86400000;
    const all = await st.list({ prefix: 'm:' });
    const itens = {}, velhos = [];
    for (const [k, v] of all) {
      if (Math.max(v.dt || 0, v.at || 0) < now - LIM) velhos.push(k); else itens[k.slice(2)] = v;
    }
    for (let i = 0; i < velhos.length; i += 128) await st.delete(velhos.slice(i, i + 128));
    const op = String(b.op || 'list');
    if (op === 'list') return jsonPlain({ itens, at: now }, 200);
    const id = String(b.id || '').slice(0, 120);
    if (!/^(ral|rec|hfc|qual|avul):.+/.test(id)) return jsonPlain({ error: 'id' }, 400);   /* v150: HFC e Qualidade · v178: avulso (sem ticket) */
    if (op === 'del') { await st.delete('m:' + id); return jsonPlain({ ok: true }, 200); }
    if (op !== 'set') return jsonPlain({ error: 'op' }, 400);
    const e = b.item || {};
    const txt = (v, n) => String(v == null ? '' : v).trim().slice(0, n);
    const lat = Number(e.lat), lon = Number(e.lon), dt = Number(e.dt) || now;
    if (!(lat >= -34 && lat <= 6 && lon >= -75 && lon <= -28)) return jsonPlain({ error: 'coordenadas' }, 400);   /* dentro do Brasil */
    const _tkId = id.split(':')[0];
    const item = {
      tk: ['ral', 'rec', 'hfc', 'qual', 'avul'].includes(_tkId) ? _tkId : 'ral', ticket: txt(e.ticket, 40), desig: txt(e.desig, 120), cf: txt(e.cf, 12),
      end: txt(e.end, 200), achado: txt(e.achado, 240), lat: +lat.toFixed(6), lon: +lon.toFixed(6),
      dt: Math.min(dt, now + 86400000), by: txt(b.by, 40), at: now
    };
    /* v135: classificação do evento (só valores da lista) */
    const classe = txt(e.classe, 40).toUpperCase();
    if (MAPA_CLASSES.includes(classe)) item.classe = classe;
    await st.put('m:' + id, item);
    return jsonPlain({ ok: true, id, item }, 200);
  }

  /* ── v337: FTTH e HFC do portal (CSV) + FTTH inserido à mão, iguais para toda a equipe ──
     Uma chave só ('portal'). Sem nomes nem matrículas: o painel nem envia essas colunas, e aqui só entram os campos abaixo.
     op: list {rev} | area {ticket, cf} — qualquer pessoa logada
         set {item} | del {ticket} — todos menos o Apoio · csv {itens} | opcoes {fora, interna} | limpar — Gestor para cima (conferido na rota)
     orig = CF, topologia e tipo da 1ª vez: é a identidade do ticket, para as notas não se perderem quando algo muda. */
  async portal(request) {
    const b = await request.json().catch(() => ({})), st = this.state.storage, now = Date.now();
    const p = (await st.get('portal')) || { rev: 0, at: 0, by: '', itens: [], fora: [], interna: false, areas: {}, manual: [], orig: {} };
    if (b.op === 'cf') { const t = String(b.ticket || ''), r = p.itens.concat(p.manual).find(x => x.t === t); return jsonPlain({ cf: r ? r.cf || p.areas[t] || '' : '' }, 200); }
    if (!b.op || b.op === 'list') return jsonPlain(b.rev === p.rev ? { same: true, rev: p.rev } : p, 200);
    const txt = (v, n) => String(v == null ? '' : v).replace(/[\u0000-\u001f]+/g, ' ').trim().slice(0, n);
    const num = t => txt(t, 40).toUpperCase().replace(/\s+/g, ''), rx = /^[A-Z0-9/_.-]{3,40}$/;
    const area = c => { const x = txt(c, 12).toUpperCase(); return CFS_PORTAL.has(x) ? x : ''; };
    const data = d => (/^\d{1,2}\/\d{1,2}\/\d{4}\s*-?\s*\d{1,2}:\d{2}/.test(txt(d, 20)) ? txt(d, 20) : '');
    const limpa = e => ({ t: num(e.t), ini: data(e.ini), top: txt(e.top, 160), rede: e.rede === 'hfc' ? 'hfc' : 'ftth', tipo: e.tipo === 'PERFORMANCE' ? 'PERFORMANCE' : 'INTERRUPÇÃO', cf: area(e.cf) });
    const marca = r => { p.orig[r.t] = { o: (p.orig[r.t] || {}).o || [r.cf || p.areas[r.t] || '', r.top, r.tipo], u: now }; };
    if (b.op === 'csv') {
      if (!Array.isArray(b.itens) || b.itens.length > 1500) return jsonPlain({ error: 'itens' }, 400);
      const vistos = new Set(), itens = [];
      for (const e of b.itens) {
        const r = e && typeof e === 'object' ? limpa(e) : null;
        if (!r || !rx.test(r.t) || !r.ini || vistos.has(r.t)) continue;
        vistos.add(r.t);
        itens.push({ ...r, st: txt(e.st, 30).toUpperCase(), interna: !!e.interna, prev: txt(e.prev, 20), mot: txt(e.mot, 80), off: Math.max(0, Math.min(99999, parseInt(e.off, 10) || 0)) });
      }
      if (b.itens.length && !itens.length) return jsonPlain({ error: 'itens' }, 400);
      for (const m of p.manual) if (vistos.has(m.t) && !p.areas[m.t]) p.areas[m.t] = m.cf;   /* o CSV assume o que foi inserido à mão; a área escolhida fica */
      p.manual = p.manual.filter(m => !vistos.has(m.t));
      p.itens = itens; p.at = now; p.by = txt(b.by, 40); p.zer = {};   /* CSV novo: não dá mais para desfazer o zerar */
    } else if (b.op === 'opcoes') {
      p.fora = (Array.isArray(b.fora) ? b.fora : []).slice(0, 20).map(x => txt(x, 30).toUpperCase()); p.interna = !!b.interna;
    } else if (b.op === 'zerar') {   /* v341: tira uma rede inteira (CSV + à mão), com cópia para desfazer; b.hfc = { g, n } da última cópia dos HFC à mão */
      const rede = b.rede === 'hfc' ? 'hfc' : 'ftth', sai = x => x.rede === rede, itens = p.itens.filter(sai), manual = p.manual.filter(sai);
      const g = rede === 'hfc' && b.hfc && b.hfc.g && b.hfc.g !== p.zg ? b.hfc.g : 0, n = itens.length + manual.length + (g ? b.hfc.n : 0);   /* cópia já contada antes não conta de novo */
      if (!n) return jsonPlain(p, 200);
      await st.put('z:' + rede, { itens, manual, at: p.at, by: p.by });
      p.itens = p.itens.filter(x => !sai(x)); p.manual = p.manual.filter(x => !sai(x));
      if (!p.itens.length) { p.at = 0; p.by = ''; }
      if (g) p.zg = g;
      p.zer = { ...p.zer, [rede]: { n, at: now, g } };
    } else if (b.op === 'desfazer' || b.op === 'conferir') {
      const rede = b.rede === 'hfc' ? 'hfc' : 'ftth', z = (p.zer || {})[rede], c = await st.get('z:' + rede);
      if (!z || !c || now - z.at > 86400000) return jsonPlain({ error: 'desfazer' }, 409);
      if (b.op === 'conferir') return jsonPlain({ g: z.g || 0 }, 200);
      const tem = new Set(p.itens.concat(p.manual).map(x => x.t)), falta = x => !tem.has(x.t);
      p.itens = p.itens.concat(c.itens.filter(falta)); p.manual = p.manual.concat(c.manual.filter(falta));
      if (c.itens.length && !p.at) { p.at = c.at; p.by = c.by; }
      p.zer = { ...p.zer }; delete p.zer[rede]; await st.delete('z:' + rede);
    } else if (b.op === 'limpar') { p.itens = []; p.at = 0; p.by = ''; }
    else if (b.op === 'set') {
      const r = limpa({ ...(b.item || {}), rede: 'ftth' });
      if (!rx.test(r.t)) return jsonPlain({ error: 'numero' }, 400);
      if (!r.cf) return jsonPlain({ error: 'cf' }, 400);
      if (!r.ini) return jsonPlain({ error: 'inicio' }, 400);
      if (p.itens.some(x => x.t === r.t)) return jsonPlain({ error: 'nocsv' }, 409);
      if (p.manual.length >= 500 && !p.manual.some(x => x.t === r.t)) return jsonPlain({ error: 'limite' }, 400);
      p.manual = p.manual.filter(x => x.t !== r.t).concat({ ...r, st: '', manual: true, by: txt(b.by, 40), at: now });
    } else if (b.op === 'del') p.manual = p.manual.filter(x => x.t !== num(b.ticket));
    else if (b.op === 'area') {
      const t = num(b.ticket), cf = area(b.cf);
      if (!p.itens.some(x => x.t === t)) return jsonPlain({ error: 'numero' }, 400);
      if (cf) p.areas[t] = cf; else delete p.areas[t];
    } else return jsonPlain({ error: 'op' }, 400);
    p.itens.forEach(marca); p.manual.forEach(marca);
    for (const t of Object.keys(p.orig)) if (now - p.orig[t].u > 30 * 86400000) { delete p.orig[t]; delete p.areas[t]; }
    p.rev = Math.max(now, p.rev + 1);
    await st.put('portal', p);
    return jsonPlain(p, 200);
  }

  /* ── HFC (v178): OUTAGEs inseridos à mão, vistos por toda a equipe ──
     Chave 'h:<OUTAGE>'. Some ao encerrar; sem atualização há 30 dias, sai sozinho.
     body: { op:'list' } | { op:'set', item:{ticket,cfOrigem,designacao,abertura,extra} } | { op:'del', ticket } */
  async hfc(request) {
    let b = {}; try { b = await request.json(); } catch (e) {}
    const st = this.state.storage, now = Date.now(), LIM = 30 * 86400000;
    const txt = (v, n) => String(v == null ? '' : v).trim().slice(0, n);
    const norm = t => txt(t, 40).toUpperCase().replace(/\s+/g, '');
    const op = String(b.op || 'list');
    if (op === 'list') {
      const all = await st.list({ prefix: 'h:' }), itens = [], velhos = [];
      for (const [k, v] of all) { if (Math.max(v.at || 0, v.et || 0) < now - LIM) velhos.push(k); else itens.push(v); }
      /* v182: encerrados (quem e quando) — o aparelho só apaga um OUTAGE se ele estiver aqui */
      const fim = await st.list({ prefix: 'x:' }), encerrados = [];
      for (const [k, v] of fim) { if ((v.fim || 0) < now - LIM) velhos.push(k); else encerrados.push(v); }
      for (let i = 0; i < velhos.length; i += 128) await st.delete(velhos.slice(i, i + 128));
      return jsonPlain({ itens, encerrados, at: now }, 200);
    }
    if (op === 'zerar') {   /* v341: só chega pela rota /portal, que confere o Desenvolvedor */
      const all = await st.list({ prefix: 'h:' });
      if (!all.size) return jsonPlain((await st.get('zg')) || { g: 0, n: 0 }, 200);   /* nada a tirar: devolve a última cópia (o portal sabe se já a contou) */
      for (const k of (await st.list({ prefix: 'z:' })).keys()) await st.delete(k);
      await st.put('zg', { g: now, n: all.size });
      for (const [k, v] of all) {
        await st.put('z:' + k.slice(2), v); await st.delete(k);
        await st.put('x:' + k.slice(2), { ticket: k.slice(2), fim: now, by: txt(b.by, 40), zerado: true });   /* com o registro, os aparelhos tiram e não reenviam */
      }
      return jsonPlain({ g: now, n: all.size }, 200);
    }
    if (op === 'desfazer') {
      if (((await st.get('zg')) || {}).g !== b.g) return jsonPlain({ ok: true }, 200);   /* cópia de outro zerar: não mexe */
      for (const [k, v] of await st.list({ prefix: 'z:' })) {
        const t = k.slice(2);
        if (!(await st.get('h:' + t))) { await st.put('h:' + t, v); await st.delete('x:' + t); }
        await st.delete(k);
      }
      return jsonPlain({ ok: true }, 200);
    }
    const ticket = norm(op === 'del' ? b.ticket : (b.item || {}).ticket);
    if (!/^[A-Z0-9/_.-]{1,40}$/.test(ticket)) return jsonPlain({ error: 'outage' }, 400);
    if (op === 'del') {
      await st.delete('h:' + ticket);
      await st.put('x:' + ticket, { ticket, fim: now, by: txt(b.by, 40) });   /* v182: registro do encerramento */
      return jsonPlain({ ok: true }, 200);
    }
    if (op !== 'set') return jsonPlain({ error: 'op' }, 400);
    const xz = await st.get('x:' + ticket), quando = Math.max(Number((b.item || {}).et) || 0, Number((b.item || {}).at) || 0);
    if (xz && xz.zerado && quando <= xz.fim) return jsonPlain({ ok: true, zerado: true }, 200);   /* v341: aparelho que estava sem internet não traz de volta o que foi zerado */
    await st.delete('x:' + ticket);   /* reinserido: deixa de constar como encerrado */
    const e = b.item || {}, cf = txt(e.cfOrigem, 12).toUpperCase();
    if (!/^[A-Z0-9]{2,12}$/.test(cf)) return jsonPlain({ error: 'cf' }, 400);
    const ant = await st.get('h:' + ticket);
    const extra = txt(e.extra, 20).toUpperCase().startsWith('INTERRUP') ? 'INTERRUPÇÃO' : 'PERFORMANCE';
    const item = {
      ticket, cfOrigem: cf, designacao: txt(e.designacao, 120), abertura: txt(e.abertura, 20), extra,
      by: ant ? ant.by : txt(b.by, 40), at: ant ? ant.at : now, et: ant ? now : undefined, ultBy: txt(b.by, 40)
    };
    await st.put('h:' + ticket, item);
    return jsonPlain({ ok: true, item }, 200);
  }
}


/* v135 — classificações de evento aceitas no mapa (igual a MAPA_CLASSES em backup/js/mapa-calor.js) */
const MAPA_CLASSES = ['ÁREA DE RISCO', 'CABO QUEIMADO', 'CAIXA BOMBA', 'CARGA ALTA', 'CURTO NA REDE', 'DAF', 'DANO PARCIAL', 'DESVIO DE FIBRA', 'FIBRA DESVIADA', 'FIBRA MAL ACOMODADA', 'FIBRA QUEBRADA NA CAIXA', 'FURTO DE RTO', 'LINHA DE PIPA', 'SABOTAGEM', 'SEM ENERGIA', 'TERCEIRA BANDOLADA', 'TROCA DE POSTE', 'VANDALISMO'];

/* ─────────────── Durable Object do Acompanhamento OTS (ots/) ───────────────
   Designações editáveis por todos da equipe; notas com autor e área.
   Cada pessoa entra com nome + senha pessoal. Conta nova fica pendente
   até o administrador aprovar (a 1ª conta criada vira administradora).
   Só o autor edita ou apaga a própria nota — conferido aqui no servidor. */
const OTS_FIELDS = { propriedade: 60, classif: 30, capacidade: 'n', ocupacao: 'n', prioridade: 4, criticidade: 20, mes: 7, regional: 20, uf: 4,
  numRal: 40, ralRef: 40, ral: 3, sgir: 120, origem: 60, responsavel: 60, justificativa: 600, area: 40, cfExec: 60, status: 200 };
const otsClean = (k, v) => {
  const t = OTS_FIELDS[k];
  if (t === 'n') { if (v === null || v === '') return null; const n = Number(v); return Number.isFinite(n) ? n : null; }
  return String(v == null ? '' : v).trim().slice(0, t);
};
const otsName = s => String(s || '').trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, ' ');
const randHex = n => [...crypto.getRandomValues(new Uint8Array(n))].map(b => b.toString(16).padStart(2, '0')).join('');
const OTS_ENC_URLS = [
  'https://sir-coprede.pages.dev/data/ots.enc.json',   /* v329: 1º o site (funciona com o repositório privado) */
  'https://raw.githubusercontent.com/srfelipehenrique-creator/sir-92387960d4/main/data/ots.enc.json',
];
/* ══ v141 — Lixeira no servidor (2 anos, por conta) ══════════════
   Um Durable Object (SQLite) por pessoa: os tickets que saíram da tela,
   com as notas, classificação e status de quando saíram. Cada aparelho
   envia o que entrou/saiu e baixa só o que mudou desde a última vez
   (coluna seq), para gastar pouco do plano grátis. */
const LIXO_TTL = 730 * 86400000;
const LIXO_ADD_DIA = 20000;   /* teto de itens recebidos por pessoa por dia (plano grátis: 100 mil escritas/dia no total) */
export class LixeiraStore {
  constructor(state, env) {
    this.state = state; this.sql = state.storage.sql;
    this.sql.exec(`CREATE TABLE IF NOT EXISTS lixo (id TEXT PRIMARY KEY, tk TEXT, at INTEGER, seq INTEGER, dado TEXT)`);
    this.sql.exec(`CREATE INDEX IF NOT EXISTS lixo_seq ON lixo(seq)`);
    this.sql.exec(`DROP INDEX IF EXISTS lixo_at`);
    this.sql.exec(`CREATE TABLE IF NOT EXISTS meta (k TEXT PRIMARY KEY, v INTEGER)`);
  }
  meta(k) { const r = this.sql.exec(`SELECT v FROM meta WHERE k = ?`, k).toArray()[0]; return r ? r.v : 0; }
  setMeta(k, v) { this.sql.exec(`INSERT INTO meta (k, v) VALUES (?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v`, k, v); }
  async fetch(request) {
    let b; try { b = await request.json(); } catch (e) { return jsonPlain({ error: 'json' }, 400); }
    const agora = Date.now(), dia = Math.floor(agora / 86400000);
    /* limpeza dos 2 anos: uma vez por dia */
    if (this.meta('limpo') !== dia) { this.sql.exec(`DELETE FROM lixo WHERE at < ?`, agora - LIXO_TTL); this.setMeta('limpo', dia); }
    if (b.op === 'add') {
      if (this.meta('dia') !== dia) { this.setMeta('dia', dia); this.setMeta('addDia', 0); }
      let feitos = this.meta('addDia');
      if (feitos >= LIXO_ADD_DIA) return jsonPlain({ error: 'limite', limite: true }, 429);
      const lst = Array.isArray(b.itens) ? b.itens.slice(0, 500) : [];
      /* seq só cresce (contador próprio): quem já baixou até N nunca perde item novo */
      let seq = this.meta('seq'), n = 0;
      for (const e of lst) {
        const id = String(e && e.id || '').slice(0, 160), tk = ['ral', 'rec', 'qual'].includes(e && e.tk) ? e.tk : '';
        const at = Math.min(agora, Number(e && e.at) || agora);
        if (!id || !tk || !e.item || at < agora - LIXO_TTL) continue;
        const dado = JSON.stringify({ item: e.item, st: e.st || null });
        if (dado.length > 8000) continue;
        /* já existe: fica a data mais antiga; notas/status só entram se ainda não havia */
        this.sql.exec(`INSERT INTO lixo (id, tk, at, seq, dado) VALUES (?, ?, ?, ?, ?)
          ON CONFLICT(id) DO UPDATE SET
            at = MIN(lixo.at, excluded.at),
            dado = CASE WHEN json_extract(lixo.dado, '$.st') IS NULL AND json_extract(excluded.dado, '$.st') IS NOT NULL THEN excluded.dado ELSE lixo.dado END,
            seq = excluded.seq
          WHERE excluded.at < lixo.at OR (json_extract(lixo.dado, '$.st') IS NULL AND json_extract(excluded.dado, '$.st') IS NOT NULL)`,
          id, tk, at, seq + 1, dado);
        seq++; n++;
      }
      this.setMeta('seq', seq); this.setMeta('addDia', feitos + n);
      return jsonPlain({ ok: true, gravados: n, seq });
    }
    if (b.op === 'del') {
      const ids = Array.isArray(b.ids) ? b.ids.slice(0, 1000) : [];
      for (const id of ids) this.sql.exec(`DELETE FROM lixo WHERE id = ?`, String(id).slice(0, 160));
      return jsonPlain({ ok: true });
    }
    if (b.op === 'list') {
      const desde = Math.max(0, Number(b.desde) || 0), lim = 500;
      const rows = this.sql.exec(`SELECT id, tk, at, seq, dado FROM lixo WHERE seq > ? ORDER BY seq LIMIT ?`, desde, lim).toArray();
      const itens = rows.map(r => { const d = JSON.parse(r.dado || '{}'); return { id: r.id, tk: r.tk, at: r.at, item: d.item, st: d.st || null }; });
      const ultimo = rows.length ? rows[rows.length - 1].seq : Math.max(desde, 0);
      return jsonPlain({ ok: true, itens, seq: ultimo, mais: rows.length === lim });
    }
    if (b.op === 'apagar-tudo') { this.sql.exec(`DELETE FROM lixo`); return jsonPlain({ ok: true }); }
    return jsonPlain({ error: 'op' }, 400);
  }
}

export class OtsStore {
  constructor(state, env) { this.state = state; this.env = env; this.seedTry = 0; }
  /* Carga inicial automática: se o servidor está sem designações, abre data/ots.enc.json
     (trancado com a chave pública do servidor; só ele abre) e importa. */
  async autoSeed() {
    const cur = await this.get('ots', {});
    if (Object.keys(cur).length || Date.now() - this.seedTry < 60000) return;
    this.seedTry = Date.now();
    try {
      const got = await fetchEncPkg(OTS_ENC_URLS);
      if (!got.ok) throw new Error('enc ' + (got.status || 'fetch'));
      const pkg = got.pkg;
      const kp = await getNodesKeypair(this.env);
      const priv = await crypto.subtle.importKey('jwk', kp.privateJwk, { name: 'ECDH', namedCurve: 'P-256' }, false, ['deriveBits']);
      const epk = await crypto.subtle.importKey('raw', unb64u(pkg.epk), { name: 'ECDH', namedCurve: 'P-256' }, false, []);
      const shared = new Uint8Array(await crypto.subtle.deriveBits({ name: 'ECDH', public: epk }, priv, 256));
      const aes = await crypto.subtle.importKey('raw', await hkdf(unb64u(pkg.salt), shared, enc.encode('SIR ots v1'), 32), 'AES-GCM', false, ['decrypt']);
      const d = JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64u(pkg.iv) }, aes, unb64u(pkg.ct))));
      await this.importData(d);
      await this.state.storage.put('seedInfo', { at: Date.now(), total: (d.ots || []).length });
    } catch (e) { await this.state.storage.put('seedErr', { at: Date.now(), msg: String(e && e.message || e) }); }
  }
  async importData(data) {
    const list = Array.isArray(data && data.ots) ? data.ots.slice(0, 2000) : [];
    if (!list.length) throw new Error('vazio');
    const cur = await this.get('ots', {}), out = {};
    for (const r of list) {
      const id = String(r.id || '').replace(/[^A-Za-z0-9-]/g, '').slice(0, 80);
      if (!id) continue;
      const o = { designacao: String(r.designacao || id).slice(0, 80), linha: Number(r.linha) || 0 };
      for (const k of Object.keys(OTS_FIELDS)) o[k] = otsClean(k, r[k]);
      o.legado = (Array.isArray(r.legado) ? r.legado : []).slice(0, 20).map(x => ({ autor: String(x.autor || '').slice(0, 60), area: String(x.area || '').slice(0, 40), texto: String(x.texto || '').slice(0, 4000) }));
      if (cur[id]) { o.hist = cur[id].hist; o.upd = cur[id].upd; }
      out[id] = o;
    }
    await this.state.storage.put('ots', out);
    const url = String((data.config || {}).filesUrl || '');
    await this.state.storage.put('config', { filesUrl: /^https:\/\//.test(url) ? url.slice(0, 600) : '' });
    await this.bump();
    return Object.keys(out).length;
  }
  async get(k, d) { const v = await this.state.storage.get(k); return v === undefined ? d : v; }
  async me(token) {
    if (!token) return null;
    const ses = await this.get('sessions', {});
    const s = ses[await sha256Hex(String(token))];
    if (!s) return null;
    const users = await this.get('users', {});
    return users[s.uid] ? { uid: s.uid, ...users[s.uid] } : null;
  }
  async bump() { const r = (await this.get('rev', 0)) + 1; await this.state.storage.put('rev', r); return r; }
  /* v330 — planilha enviada por um gestor pelo SIR (o roteador confere a sessão e o nível; a rota /ots pública não chega aqui) */
  async arquivoGestor(b) {
    const ots = await this.get('ots', {}), rev = await this.get('rev', 0), now = Date.now();
    if (b.op === 'desfazer') {
      const a = await this.get('ots_ant', null);
      if (!a || a.revDepois !== rev) return jsonPlain({ error: 'mudou' }, 409);
      await this.state.storage.put('ots', a.ots);
      return jsonPlain({ ok: true, rev: await this.bump() }, 200);
    }
    const novo = JSON.parse(JSON.stringify(ots)), por = new Map(Object.entries(novo).map(([id, o]) => [_chaveNome(o.designacao || id), o]));
    const res = { novos: 0, atualizados: 0, iguais: 0, retirados: 0, gestores: 0, exemplos: [] }, vistos = new Set();
    let linha = Math.max(0, ...Object.values(novo).map(o => Number(o.linha) || 0));
    for (const l of (Array.isArray(b.linhas) ? b.linhas : []).slice(0, 2000)) {
      const des = _limpo(l && l.designacao, 80), ch = _chaveNome(des); if (!ch || vistos.has(ch)) continue; vistos.add(ch);
      let o = por.get(ch); const criar = !o;
      if (criar) {
        const base = ch.replace(/ /g, '-').slice(0, 70); let id = base, i = 2; while (Object.prototype.hasOwnProperty.call(novo, id)) id = base + '-' + i++;
        o = novo[id] = { designacao: des, linha: ++linha, legado: [], hist: [] }; for (const k of Object.keys(OTS_FIELDS)) o[k] = OTS_FIELDS[k] === 'n' ? null : ''; o.ral = 'Não'; por.set(ch, o); res.novos++;
      }
      o.hist = Array.isArray(o.hist) ? o.hist : []; let n = 0;
      for (const k of Object.keys(OTS_FIELDS)) {
        if (l[k] === undefined || l[k] === null || String(l[k]).trim() === '') continue;   /* vazio não apaga */
        const nv = otsClean(k, OTS_FIELDS[k] === 'n' ? String(l[k]).replace(',', '.') : l[k]), ov = o[k] ?? (OTS_FIELDS[k] === 'n' ? null : '');
        if (nv === null || nv === ov) continue;
        if (!criar) { o.hist.push({ byName: b.by + ' (arquivo)', at: now, campo: k, de: String(ov ?? ''), para: String(nv) });
          if (!n && res.exemplos.length < 12) res.exemplos.push({ id: o.designacao, campo: k, de: String(ov ?? '').slice(0, 80), para: String(nv).slice(0, 80) }); }
        o[k] = nv; n++;
      }
      if (n || criar) { o.hist = o.hist.slice(-60); o.upd = { byName: b.by, at: now }; }
      if (!criar) { if (n) res.atualizados++; else res.iguais++; }
    }
    if (!vistos.size) return jsonPlain({ error: 'vazio' }, 400);
    res.fora = [...por.keys()].filter(k => !vistos.has(k)).length;
    if (b.op === 'importar') {
      await this.state.storage.put('ots', novo); const depois = await this.bump();
      await this.state.storage.put('ots_ant', { revDepois: depois, at: now, ots });
    }
    return jsonPlain({ ok: true, ...res, total: Object.keys(novo).length }, 200);
  }
  async fetch(request) {
    let b; try { b = await request.json(); } catch (e) { return jsonPlain({ error: 'json' }, 400); }
    const op = String(b.op || ''), now = Date.now();
    await this.autoSeed();
    if (new URL(request.url).pathname === '/arquivo') return this.arquivoGestor(b);
    if (op === 'diag') return jsonPlain({ ots: Object.keys(await this.get('ots', {})).length, usuarios: Object.keys(await this.get('users', {})).length, seed: await this.get('seedInfo', null), erro: await this.get('seedErr', null) }, 200);

    if (op === 'login') {
      const nome = String(b.nome || '').trim().replace(/\s+/g, ' ').slice(0, 60);
      const pin = String(b.pin || '');
      const area = String(b.area || '').trim().slice(0, 40);
      if (nome.length < 3) return jsonPlain({ error: 'nome' }, 400);
      if (pin.length < 6) return jsonPlain({ error: 'senha' }, 400);
      const users = await this.get('users', {});
      let uid = Object.keys(users).find(u => otsName(users[u].nome) === otsName(nome));
      if (uid) {
        const u = users[uid];
        if (u.lockUntil && u.lockUntil > now) return jsonPlain({ error: 'bloqueado', ate: u.lockUntil }, 429);
        if ((await sha256Hex(u.salt + ':' + pin)) !== u.pinHash) {
          u.fails = (u.fails || 0) + 1;
          if (u.fails >= 8) { u.lockUntil = now + 15 * 60000; u.fails = 0; }
          await this.state.storage.put('users', users);
          return jsonPlain({ error: 'senha_errada' }, 403);
        }
        u.fails = 0; delete u.lockUntil;
        if (area) u.area = area;
      } else {
        if (!area) return jsonPlain({ error: 'area' }, 400);
        if (Object.values(users).filter(u => u.aprovado === false).length >= 50) return jsonPlain({ error: 'fila' }, 429);
        uid = 'u' + randHex(6);
        const salt = randHex(12);
        users[uid] = { nome, area, salt, pinHash: await sha256Hex(salt + ':' + pin), at: now, aprovado: false };
        if (!Object.keys(users).some(x => x !== uid && users[x].admin)) { users[uid].admin = true; users[uid].aprovado = true; }
      }
      await this.state.storage.put('users', users);
      const token = randHex(24);
      const ses = await this.get('sessions', {});
      for (const [k, v] of Object.entries(ses)) if (now - v.at > 180 * 86400000) delete ses[k];
      ses[await sha256Hex(token)] = { uid, at: now };
      await this.state.storage.put('sessions', ses);
      await this.bump();
      return jsonPlain({ ok: true, token, me: { uid, nome: users[uid].nome, area: users[uid].area, admin: !!users[uid].admin, aprovado: users[uid].aprovado !== false } }, 200);
    }

    /* Esqueci a senha: com código de recuperação troca na hora; sem código vira pedido ao administrador */
    if (op === 'reset_request') {
      const nome = String(b.nome || '').trim().replace(/\s+/g, ' ').slice(0, 60);
      const pin = String(b.pin || '');
      const codigo = String(b.codigo || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
      if (pin.length < 6) return jsonPlain({ error: 'senha' }, 400);
      const users = await this.get('users', {});
      const uid = Object.keys(users).find(u => otsName(users[u].nome) === otsName(nome));
      if (!uid) return jsonPlain({ ok: true, pedido: true }, 200);   /* não revela se o nome existe */
      const u = users[uid];
      if (u.lockUntil && u.lockUntil > now) return jsonPlain({ error: 'bloqueado', ate: u.lockUntil }, 429);
      const salt = randHex(12), pinHash = await sha256Hex(salt + ':' + pin);
      if (codigo) {
        if (!u.recHash || (await sha256Hex(u.recSalt + ':' + codigo)) !== u.recHash) {
          u.fails = (u.fails || 0) + 1;
          if (u.fails >= 8) { u.lockUntil = now + 15 * 60000; u.fails = 0; }
          await this.state.storage.put('users', users);
          return jsonPlain({ error: 'codigo' }, 403);
        }
        u.salt = salt; u.pinHash = pinHash; u.fails = 0; delete u.lockUntil; delete u.recHash; delete u.recSalt; delete u.reset;
        const ses = await this.get('sessions', {});
        for (const [k, v] of Object.entries(ses)) if (v.uid === uid) delete ses[k];
        await this.state.storage.put('sessions', ses);
        await this.state.storage.put('users', users);
        return jsonPlain({ ok: true, redefinida: true }, 200);
      }
      u.reset = { salt, pinHash, at: now };
      await this.state.storage.put('users', users);
      await this.bump();
      return jsonPlain({ ok: true, pedido: true }, 200);
    }

    /* ── Acesso aberto (sem login), a pedido do dono: qualquer pessoa com o link lê e edita.
       Autoria das notas por aparelho: cada aparelho tem um segredo aleatório (dev);
       só o aparelho que escreveu a nota consegue editar ou apagar. ── */
    const autor = String(b.autor || '').trim().replace(/\s+/g, ' ').slice(0, 60);
    const devId = /^[a-f0-9]{32,64}$/.test(String(b.dev || '')) ? (await sha256Hex('dev:' + b.dev)).slice(0, 24) : '';
    if (op === 'pstate') {
      const rev = await this.get('rev', 0);
      if (b.since && Number(b.since) === rev) return jsonPlain({ rev, same: true }, 200);
      const users = await this.get('users', {}), names = {};
      for (const [k, u] of Object.entries(users)) names[k] = u.nome;
      return jsonPlain({ rev, ots: await this.get('ots', {}), notes: await this.get('notes', {}), names, config: await this.get('config', {}) }, 200);
    }
    if (op === 'pupdate' || op === 'pnote_add' || op === 'pnote_edit' || op === 'pnote_del') {
      if (!devId) return jsonPlain({ error: 'aparelho' }, 400);
      if (autor.length < 2 && op !== 'pnote_del') return jsonPlain({ error: 'nome' }, 400);
      if (op === 'pupdate') {
        const ots = await this.get('ots', {}); const o = ots[String(b.id || '')];
        if (!o) return jsonPlain({ error: 'id' }, 404);
        const ch = b.changes && typeof b.changes === 'object' ? b.changes : {};
        o.hist = Array.isArray(o.hist) ? o.hist : [];
        let n = 0;
        for (const [k, v] of Object.entries(ch)) {
          if (!(k in OTS_FIELDS)) continue;
          const nv = otsClean(k, v), ov = o[k] ?? (OTS_FIELDS[k] === 'n' ? null : '');
          if (nv === ov) continue;
          o.hist.push({ byName: autor, at: now, campo: k, de: String(ov ?? ''), para: String(nv ?? '') });
          o[k] = nv; n++;
        }
        if (!n) return jsonPlain({ ok: true, mudou: 0 }, 200);
        o.hist = o.hist.slice(-60); o.upd = { byName: autor, at: now };
        await this.state.storage.put('ots', ots);
        return jsonPlain({ ok: true, mudou: n, rev: await this.bump() }, 200);
      }
      const notes = await this.get('notes', {});
      const texto = String(b.texto || '').trim().slice(0, 4000);
      if (op === 'pnote_add') {
        const ots = await this.get('ots', {});
        if (!ots[String(b.ots || '')]) return jsonPlain({ error: 'id' }, 404);
        const area = String(b.area || '').trim().slice(0, 40);
        if (!texto) return jsonPlain({ error: 'texto' }, 400);
        if (!area) return jsonPlain({ error: 'area' }, 400);
        notes['n' + now.toString(36) + randHex(3)] = { ots: String(b.ots), dev: devId, autor, area, texto, at: now };
      } else {
        const n = notes[String(b.nid || '')];
        if (!n) return jsonPlain({ error: 'nota' }, 404);
        if (!n.dev || n.dev !== devId) return jsonPlain({ error: 'autor' }, 403);   /* só o aparelho que escreveu */
        if (op === 'pnote_edit') { if (!texto) return jsonPlain({ error: 'texto' }, 400); n.texto = texto; n.editedAt = now; n.autor = autor; }
        else delete notes[String(b.nid)];
      }
      await this.state.storage.put('notes', notes);
      return jsonPlain({ ok: true, rev: await this.bump() }, 200);
    }
    if (op === 'mydev') return jsonPlain({ dev: devId }, 200);

    const me = await this.me(b.token);
    if (!me) return jsonPlain({ error: 'sessao' }, 401);
    const meOut = { uid: me.uid, nome: me.nome, area: me.area, admin: !!me.admin, aprovado: me.aprovado !== false };
    if (op === 'logout') {
      const ses = await this.get('sessions', {}); delete ses[await sha256Hex(String(b.token))];
      await this.state.storage.put('sessions', ses); return jsonPlain({ ok: true }, 200);
    }
    /* Conta ainda não aprovada: não vê nem altera nada */
    if (!meOut.aprovado) return jsonPlain({ pendente: true, me: meOut }, 200);

    if (op === 'recovery_code') {
      const users = await this.get('users', {}); const u = users[me.uid];
      const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', r = crypto.getRandomValues(new Uint8Array(12));
      const code = [...r].map(x => A[x % A.length]).join('');
      u.recSalt = randHex(8); u.recHash = await sha256Hex(u.recSalt + ':' + code); u.recAt = now;
      await this.state.storage.put('users', users);
      return jsonPlain({ ok: true, codigo: code.match(/.{4}/g).join('-') }, 200);
    }

    if (op === 'reset_approve') {
      if (!me.admin) return jsonPlain({ error: 'admin' }, 403);
      const users = await this.get('users', {}); const u = users[String(b.uid || '')];
      if (!u || !u.reset) return jsonPlain({ error: 'id' }, 404);
      if (b.ok) {
        u.salt = u.reset.salt; u.pinHash = u.reset.pinHash; u.fails = 0; delete u.lockUntil;
        const ses = await this.get('sessions', {});
        for (const [k, v] of Object.entries(ses)) if (v.uid === String(b.uid)) delete ses[k];
        await this.state.storage.put('sessions', ses);
      }
      delete u.reset;
      await this.state.storage.put('users', users);
      return jsonPlain({ ok: true, rev: await this.bump() }, 200);
    }

    if (op === 'approve') {
      if (!me.admin) return jsonPlain({ error: 'admin' }, 403);
      const users = await this.get('users', {}); const u = users[String(b.uid || '')];
      if (!u || u.admin) return jsonPlain({ error: 'id' }, 404);
      if (b.ok) { u.aprovado = true; }
      else {
        delete users[String(b.uid)];
        const ses = await this.get('sessions', {});
        for (const [k, v] of Object.entries(ses)) if (v.uid === String(b.uid)) delete ses[k];
        await this.state.storage.put('sessions', ses);
      }
      await this.state.storage.put('users', users);
      return jsonPlain({ ok: true, rev: await this.bump() }, 200);
    }

    if (op === 'state') {
      const rev = await this.get('rev', 0);
      if (b.since && Number(b.since) === rev) return jsonPlain({ rev, same: true, me: meOut }, 200);
      const users = await this.get('users', {});
      const pub = {}, pend = [], resets = [];
      for (const [k, u] of Object.entries(users)) {
        if (u.aprovado === false) pend.push({ uid: k, nome: u.nome, area: u.area, at: u.at }); else pub[k] = { nome: u.nome, area: u.area };
        if (u.reset && u.aprovado !== false) resets.push({ uid: k, nome: u.nome, area: u.area, at: u.reset.at });
      }
      meOut.temCodigo = !!users[me.uid]?.recHash;
      return jsonPlain({ rev, me: meOut, users: pub, pendentes: me.admin ? pend : [], resets: me.admin ? resets : [], ots: await this.get('ots', {}), notes: await this.get('notes', {}), config: await this.get('config', {}) }, 200);
    }

    if (op === 'update') {
      const ots = await this.get('ots', {}); const o = ots[String(b.id || '')];
      if (!o) return jsonPlain({ error: 'id' }, 404);
      const ch = b.changes && typeof b.changes === 'object' ? b.changes : {};
      o.hist = Array.isArray(o.hist) ? o.hist : [];
      let n = 0;
      for (const [k, v] of Object.entries(ch)) {
        if (!(k in OTS_FIELDS)) continue;
        const nv = otsClean(k, v), ov = o[k] ?? (OTS_FIELDS[k] === 'n' ? null : '');
        if (nv === ov) continue;
        o.hist.push({ by: me.uid, at: now, campo: k, de: String(ov ?? ''), para: String(nv ?? '') });
        o[k] = nv; n++;
      }
      if (!n) return jsonPlain({ ok: true, mudou: 0 }, 200);
      o.hist = o.hist.slice(-60); o.upd = { by: me.uid, at: now };
      await this.state.storage.put('ots', ots);
      return jsonPlain({ ok: true, mudou: n, rev: await this.bump() }, 200);
    }

    if (op === 'note_add' || op === 'note_edit' || op === 'note_del') {
      const notes = await this.get('notes', {});
      const texto = String(b.texto || '').trim().slice(0, 4000);
      if (op === 'note_add') {
        const ots = await this.get('ots', {});
        if (!ots[String(b.ots || '')]) return jsonPlain({ error: 'id' }, 404);
        const area = String(b.area || me.area || '').trim().slice(0, 40);
        if (!texto) return jsonPlain({ error: 'texto' }, 400);
        if (!area) return jsonPlain({ error: 'area' }, 400);
        const nid = 'n' + now.toString(36) + randHex(3);
        notes[nid] = { ots: String(b.ots), uid: me.uid, area, texto, at: now };
        if (area !== me.area) { const users = await this.get('users', {}); users[me.uid].area = area; await this.state.storage.put('users', users); }
      } else {
        const n = notes[String(b.nid || '')];
        if (!n) return jsonPlain({ error: 'nota' }, 404);
        if (n.uid !== me.uid) return jsonPlain({ error: 'autor' }, 403);   /* só o autor */
        if (op === 'note_edit') { if (!texto) return jsonPlain({ error: 'texto' }, 400); n.texto = texto; n.editedAt = now; }
        else delete notes[String(b.nid)];
      }
      await this.state.storage.put('notes', notes);
      return jsonPlain({ ok: true, rev: await this.bump() }, 200);
    }

    if (op === 'import') {
      /* Admin sempre; qualquer conta aprovada só quando o servidor ainda está vazio (carga inicial) */
      const vazio = !Object.keys((await this.get('ots', {})) || {}).length;
      if (!me.admin && !vazio) return jsonPlain({ error: 'admin' }, 403);
      let total; try { total = await this.importData(b.data); } catch (e) { return jsonPlain({ error: 'vazio' }, 400); }
      return jsonPlain({ ok: true, total, rev: await this.get('rev', 0) }, 200);
    }
    return jsonPlain({ error: 'op' }, 400);
  }
}

/* v132 — Cadastro novo pendente: notificação para os aparelhos de quem pode aprovar
   (gestor imediato da área, Gestor Master, Gerência e Desenvolvedor).
   O aparelho fica ligado à conta quando se inscreve nas notificações com a sessão. */
async function avisarPendente(env, alvo) {
  const quem = new Set(await aprovadoresDe(env, alvo));
  if (!quem.size) return 0;
  const area = (alvo.areas || []).join(', ');
  const perfil = alvo.nivel && alvo.nivel !== 'apoio' ? ' · pede ' + nomeNivel(alvo.nivel) : '';   /* v149: ex.: "pede Cop Rede" */
  const payload = { title: 'Cadastro aguardando aprovação', body: `${alvo.nome}${area ? ' · área ' + area : ''}${perfil}\nAbra o SIR em Usuários e acessos › Pendentes`, data: { pendentes: true } };
  return _pushPara(env, quem, payload, null, true);
}

/* v149 — nota do Cop Rede: avisa os aparelhos das contas da área do CF, do Apoio técnico ao
   Gestor Master (inclusive com as notificações de ticket desligadas: é um recado da operação). */
/* v337: ticket do portal que nasceu sem área — o aviso vai para a área que a equipe escolheu depois */
async function idComArea(env, id) {
  const x = String(id || ''), p = x.split('::');
  if (p[2] !== 'SEM AREA') return x;
  try { const r = await env.NOTES.get(env.NOTES.idFromName('portal')).fetch('https://notes/portal', { method: 'POST', body: JSON.stringify({ op: 'cf', ticket: p[1] }) }); p[2] = (await r.json()).cf || ''; }
  catch (e) { p[2] = ''; }
  return p.join('::');
}
async function avisarNotaCopRede(env, autor, id, texto) {
  const p = id.split('::'), tk = p[0] === 'rec' ? 'REC' : 'RAL', ticket = p[1] || '', cf = p[2] || '';
  if (!cf) return 0;
  if (!(await umaVez(env, ['nota', autor.email, id, texto].join('|'), 60))) return 0;   /* v328: só o mesmo texto repetido não avisa de novo; o celular agrupa por ticket */
  const ativos = await usuariosAtivos(env);
  /* v251: Gestor/Gestor Master que desligou ou silenciou os avisos de nota não recebe */
  const quem = new Set((await equipeDaArea(env, cf)).filter(e => e !== autor.email && (ativos.get(e)?.nivel === 'apoio' || avisoLiberado(ativos.get(e), 'notas'))));
  const nome = autor.chamado || autor.nome || 'Cop Rede';
  const payload = { title: `Nota do Cop Rede · ${cf}`, body: `${tk} ${ticket} — ${nome}:\n${texto.slice(0, 180)}`, data: { cf, tk: tk.toLowerCase(), ticket, notaCr: true } };
  return avisoDeNota(env, quem, payload);
}

/* v253 — envia o mesmo aviso para os aparelhos de um conjunto de e-mails (com filtro opcional por inscrição) */
async function _pushPara(env, quem, payload, filtroSub, comAcompanhar) {
  if (!quem.size) return 0;
  const itens = (await lerSubs(env)).filter(([, r]) => r && r.email && quem.has(r.email) && (comAcompanhar || !r.soAcompanhar) && (!filtroSub || filtroSub(r)));
  return (await enviarLote(env, itens.map(([id, r]) => ({ id, sub: r.subscription, payload })))).ok;
}
/* v328: aviso de nota com registro do resultado (só números, sem o texto da nota) para o Desenvolvedor */
async function avisoDeNota(env, quem, payload) {
  const reg = { at: Date.now(), cf: payload.data.cf, ticket: payload.data.ticket, pessoas: quem.size, semAparelho: 0, aparelhos: 0, enviados: 0, erro: '' };
  try {
    /* v380: além da equipe/gestor, recebe qualquer aparelho que tenha a CF marcada em "Minhas Áreas" (com aviso de nota ligado) */
    const cf = payload.data.cf;
    const ativos = await usuariosAtivos(env);
    const itens = (await lerSubs(env)).filter(([, r]) => r && !r.soAcompanhar && (
      (r.email && quem.has(r.email)) ||
      (cf && r.enabled !== false && (r.areas || []).includes(cf) && (!r.email || avisoLiberado(ativos.get(r.email), 'notas')))
    ));
    reg.aparelhos = itens.length;
    reg.semAparelho = quem.size - new Set(itens.map(([, r]) => r.email).filter(e => quem.has(e))).size;
    reg.enviados = (await enviarLote(env, itens.map(([id, r]) => ({ id, sub: r.subscription, payload })))).ok;
  } catch (e) { reg.erro = String(e && e.message || e).slice(0, 120); }
  try { await hotPut(env, 'avisos_nota', [reg, ...((await hotGet(env, 'avisos_nota')) || [])].slice(0, 30)); } catch (e) {}
  return reg.enviados;
}
/* v253 — nota nova (de qualquer pessoa): avisa o Gestor e o Gestor Master da área do CF.
   A nota do Cop Rede já avisa a equipe toda (avisarNotaCopRede), então não repete aqui.
   lote: nota inserida em todos os tickets de um evento — um aviso só. */
async function avisarNotaGestor(env, autor, id, texto, lote) {
  const p = id.split('::'), tk = p[0] === 'rec' ? 'REC' : 'RAL', ticket = p[1] || '', cf = p[2] || '';
  if (!cf) return 0;
  if (!(await umaVez(env, ['nota', autor.email, id, texto].join('|'), 60))) return 0;
  const ativos = await usuariosAtivos(env);
  const quem = new Set();
  for (const [e, u] of ativos) {
    if (e === autor.email || !avisoLiberado(u, 'notas')) continue;
    const areas = (u.areas || []).map(String);
    if ((u.nivel === 'gestor' && areas.includes(cf)) || (u.nivel === 'gmaster' && (!areas.length || areas.includes(cf)))) quem.add(e);
  }
  const nome = autor.chamado || autor.nome || '';
  const payload = lote > 1
    ? { title: `Nota nova em ${lote} tickets · ${cf}`, body: `${nome}: ${texto.slice(0, 180)}`, data: { cf, tk: tk.toLowerCase(), ticket, notaNova: true } }
    : { title: `Nota nova · ${cf}`, body: `${tk} ${ticket} — ${nome}:\n${texto.slice(0, 180)}`, data: { cf, tk: tk.toLowerCase(), ticket, notaNova: true } };
  return avisoDeNota(env, quem, payload);
}
/* v253 — ticket passou para VALIDAR: avisa o Cop Rede que está monitorando o CF
   (áreas escolhidas no "Áreas do Dia", gravadas na inscrição do aparelho). */
async function avisarValidar(env, autor, id) {
  const p = id.split('::'), tk = p[0] === 'rec' ? 'REC' : 'RAL', ticket = p[1] || '', cf = p[2] || '';
  if (!cf) return 0;
  if (!(await umaVez(env, 'validar|' + id, 60))) return 0;
  const ativos = await usuariosAtivos(env);
  const quem = new Set([...ativos].filter(([e, u]) => u.nivel === 'coprede' && e !== (autor && autor.email) && avisoLiberado(u, 'validar')).map(([e]) => e));
  const nome = autor ? (autor.chamado || autor.nome || '') : '';
  const payload = { title: `Ticket para VALIDAR · ${cf}`, body: `${tk} ${ticket}${nome ? ' — marcado por ' + nome : ''}`, data: { cf, tk: tk.toLowerCase(), ticket, validar: true } };
  return _pushPara(env, quem, payload, rec => rec.enabled !== false && Array.isArray(rec.areas) && rec.areas.includes(cf));
}

/* v363 — classificação passou para EQUIPE ACIONADA: espera 5 s (se desfizerem nesse tempo, não avisa) e
   notifica o Gestor/Gestor Master da área e o Cop Rede que monitora o CF. soGestor: ticket que o Cop Rede não vê. */
const ESPERA_EQUIPE_MS = 5000;
/* v385: técnico acionado salvo → só o Gestor da área e o Cop Rede que monitora o CF (sem apoio, gestor master nem gerente) */
async function avisarAcionamento(env, autor, identity, lista) {
  const id = await idComArea(env, identity);
  const p = id.split('::'), tk = String(p[0] || 'ral').toLowerCase(), ticket = p[1] || '', cf = p[2] || '';
  if (!cf || !lista.length) return 0;
  if (!(await umaVez(env, 'acion|' + identity, 60))) return 0;
  const gestores = new Set(), cop = new Set();
  for (const [e, u] of await usuariosAtivos(env)) {
    if (e === autor.email || !avisoLiberado(u, 'equipe')) continue;
    const areas = (u.areas || []).map(String);
    if (u.nivel === 'gestor' && areas.includes(cf)) gestores.add(e);
    else if (u.nivel === 'coprede' && areas.includes(cf)) cop.add(e);
  }
  const extra = lista.length - 1;
  const payload = { title: `Equipe acionada · ${cf}`, body: `${tk.toUpperCase()} ${ticket}: ${lista[0].nome} acionado${extra ? ` + ${extra} de apoio` : ''}.`, data: { cf, tk, ticket, equipe: true } };
  return _pushPara(env, new Set([...gestores, ...cop]), payload,
    rec => gestores.has(rec.email) || cop.has(rec.email));
}

async function avisarEquipeAcionada(env, autor, idNota, soGestor) {
  await new Promise(ok => setTimeout(ok, ESPERA_EQUIPE_MS));
  const r = await env.NOTES.get(env.NOTES.idFromName('notes')).fetch('https://notes/notes', { method: 'POST', body: '{}' });
  const nota = ((await r.json()).notes || {})[idNota];
  if (!nota || nota.tag !== 'tratativa') return 0;
  const id = await idComArea(env, idNota);
  const p = id.split('::'), tk = String(p[0] || 'ral').toLowerCase(), ticket = p[1] || '', cf = p[2] || '';
  if (!cf) return 0;
  if (!(await umaVez(env, 'equipe|' + id, 60))) return 0;
  const gestores = new Set(), cop = new Set();
  for (const [e, u] of await usuariosAtivos(env)) {
    if (e === autor.email || !avisoLiberado(u, 'equipe')) continue;
    const areas = (u.areas || []).map(String);
    if ((u.nivel === 'gestor' && areas.includes(cf)) || (u.nivel === 'gmaster' && (!areas.length || areas.includes(cf)))) gestores.add(e);
    else if (u.nivel === 'coprede' && !soGestor) cop.add(e);
  }
  const payload = { title: `Equipe acionada · ${cf}`, body: `${tk.toUpperCase()} ${ticket} tem equipe acionada.`, data: { cf, tk, ticket, equipe: true } };
  return _pushPara(env, new Set([...gestores, ...cop]), payload,
    rec => gestores.has(rec.email) || (rec.enabled !== false && Array.isArray(rec.areas) && rec.areas.includes(cf)));
}

/* v145 — avisa a pessoa (no aparelho em que fez o cadastro) que o acesso foi aprovado ou recusado */
async function avisarDecisao(env, alvo, decisao) {
  const payload = decisao === 'autenticador'
    ? { title: 'Seu autenticador do SIR foi trocado', body: 'Os outros aparelhos foram desconectados. Não foi você? Fale com seu gestor agora.', data: { acesso: 'autenticador' } }
    : decisao === 'aprovado'
    ? { title: 'Seu acesso ao SIR foi aprovado', body: 'Entre com e-mail, senha e o código do autenticador.', data: { acesso: 'aprovado' } }
    : { title: 'Seu cadastro no SIR não foi aprovado', body: 'Fale com o seu gestor para saber o motivo.', data: { acesso: 'recusado' } };
  const itens = (await lerSubs(env)).filter(([, r]) => r && r.email === alvo.email);
  const n = (await enviarLote(env, itens.map(([id, r]) => ({ id, sub: r.subscription, payload })))).ok;
  if (decisao !== 'autenticador') for (const [id, r] of itens) if (r.soAcompanhar) await apagarSub(env, id);   /* inscrição só para esse aviso: sai depois dele */
  return n;
}

/* v253 — falta registrada na escala (do técnico ou do auxiliar): avisa o celular/PC dos gestores
   da área do técnico (Gestor e Gestor Master que têm a área do técnico). */
async function avisarFalta(env, autor, b) {
  const cf = String(b.cf || '').slice(0, 12), tipo = b.tipo === 'aux' ? 'aux' : 'tec';
  const nome = String(b.nome || '').replace(/\s+/g, ' ').trim().slice(0, 60);
  const dia = /^\d\d\/\d\d\/\d{4}$/.test(String(b.dia || '')) ? String(b.dia) : '';
  if (!cf || !nome || !dia) return { n: 0, erro: 'dados' };
  const tudo = autor.nivel === 'dev' || autor.nivel === 'gerencia';
  if (!tudo && !(autor.areas || []).map(String).includes(cf)) return { n: 0, erro: 'area' };
  /* no máximo 1 aviso por técnico, dia e tipo a cada 2 min (cliques repetidos viram um aviso só) */
  if (!(await umaVez(env, ['falta', cf, nome, dia, tipo].join('|'), 120))) return { n: 0, repetido: true };
  const gestores = await gestoresEscala(env);
  /* só gestores que têm a área do técnico (o gestor vinculado entra se também tiver a área) */
  const quem = new Set(gestores.filter(g => {
    if (g.email === autor.email) return false;
    const areas = (g.areas || []).map(String);
    return (g.nivel === 'gestor' && areas.includes(cf)) || (g.nivel === 'gmaster' && (!areas.length || areas.includes(cf)));
  }).map(g => g.email));
  if (!quem.size) return { n: 0 };
  const por = autor.chamado || autor.nome || '';
  const payload = tipo === 'aux'
    ? { title: `Falta do auxiliar · ${cf}`, body: `${nome} está como TÉCNICO SOLO em ${dia}.${por ? '\nRegistrado por ' + por : ''}`, data: { escala: true, cf } }
    : { title: `Falta do técnico · ${cf}`, body: `${nome} faltou em ${dia}.${por ? '\nRegistrado por ' + por : ''}`, data: { escala: true, cf } };
  return { n: await _pushPara(env, quem, payload) };
}

/* ─────────────────────────── API ─────────────────────────── */
/* v142: a chave compartilhada (acesso sem conta) deixa de valer em 03/12/2026 às 23:59 (Brasília).
   Depois disso só entra quem tem conta aprovada (e-mail + senha + autenticador). */
const FIM_CHAVE = Date.parse('2026-12-04T02:59:00Z');
async function chaveCompartilhada(env, key) {
  if (!key || !env.KEY_HASH || Date.now() >= FIM_CHAVE) return false;
  return (await sha256Hex(String(key).trim())) === env.KEY_HASH;
}
/* v320: histórico das RECs. Só número, causa, responsável, tempo e fechamento (sem contatos do cliente).
   Guarda por 45 dias, no máximo 700 RECs. */
const RX_HIST_REC = /^REC-\d{4,8}\/20\d\d$/;
const HIST_TTL_MS = 45 * 24 * 3600 * 1000, HIST_MAX = 700;
/* v322: quem está enviando e como foi a leitura. v '' = extensão anterior à 1.2; 'windows' = Coletor Windows */
async function guardarSituacaoHist(env, ext, por) {
  const n = x => Math.max(0, Math.min(9999, Math.floor(Number(x) || 0)));
  const e = ext && typeof ext === 'object' ? ext : null;
  const novo = {
    v: e ? String(e.v || '').replace(/[^\d.]/g, '').slice(0, 10) : /^extens[aã]o\s+sir/i.test(por) ? '' : 'windows',
    por, ok: n(e && e.ok), falhas: n(e && e.falhas), login: !!(e && e.login),
    diag: e && Array.isArray(e.diag) ? e.diag.slice(-24).map(l => String(l).slice(0, 180)) : []
  };
  const ant = await hotGet(env, 'hist_ext');
  /* o Coletor Windows não esconde a situação da extensão que está ligada ao mesmo tempo */
  if (novo.v === 'windows' && ant && ant.v !== 'windows' && Date.now() - ant.at < OWN_FRESH_MS) return;
  if (ant && Date.now() - ant.at < 5 * 60000 && ['v', 'por', 'ok', 'falhas', 'login'].every(k => ant[k] === novo[k])) return;
  await hotPut(env, 'hist_ext', { ...novo, at: Date.now() });
}
/* v369: versão da extensão que cada pessoa está usando, para o painel avisar só a dona de uma extensão antiga.
   '0' = anterior à 1.2 (não informava a versão). O Coletor Windows não entra. */
async function guardarVersaoColetor(env, dono, ext, por) {
  const v = ext && typeof ext === 'object' ? String(ext.v || '').replace(/[^\d.]/g, '').slice(0, 10) || '0' : /^extens[aã]o\s+sir/i.test(String(por || '')) ? '0' : '';
  if (!dono || !v) return;
  const agora = Date.now(), t = (await hotGet(env, 'col_vers')) || {}, ant = Object.prototype.hasOwnProperty.call(t, dono) ? t[dono] : null;
  if (ant && ant.v === v && agora - ant.at < 5 * 60000) return;
  const novo = Object.fromEntries(Object.entries(t).filter(([, x]) => x && agora - x.at < 7 * 86400000));
  novo[dono] = { v, at: agora };
  await hotPut(env, 'col_vers', novo);
}
const HIST_PED_MS = 30 * 60000;
async function pedirHistorico(env, rec) {
  const ped = (await hotGet(env, 'hist_ped')) || {}, agora = Date.now();
  if (ped[rec] && agora - ped[rec] < 10 * 60000) return;
  const vale = Object.entries({ ...ped, [rec]: agora }).filter(([, t]) => agora - t < HIST_PED_MS).sort((a, b) => b[1] - a[1]).slice(0, 20);
  await hotPut(env, 'hist_ped', Object.fromEntries(vale));
}
async function guardarHistoricoRec(env, hist) {
  if (!hist || typeof hist !== 'object' || Array.isArray(hist)) return 0;
  const txt = (v, n) => String(v == null ? '' : v).replace(/[\r\n\t]+/g, ' ').trim().slice(0, n);
  const agora = Date.now(), novos = {};
  for (const [k, x] of Object.entries(hist).slice(0, 200)) {
    if (!RX_HIST_REC.test(k) || !x || !Array.isArray(x.l)) continue;
    novos[k] = {
      d: txt(x.d, 60), at: Math.min(Number(x.at) || agora, agora),
      l: x.l.slice(0, 10).filter(r => r && RX_HIST_REC.test(r.n)).map(r => ({ n: r.n, c: txt(r.c, 80), r: txt(r.r, 12), t: txt(r.t, 12), f: txt(r.f, 16) }))
    };
  }
  const n = Object.keys(novos).length;
  if (!n) return 0;
  const tudo = { ...((await hotGet(env, 'hist_rec')) || {}), ...novos };
  const vale = Object.entries(tudo).filter(([, x]) => x && agora - x.at < HIST_TTL_MS).sort((a, b) => b[1].at - a[1].at).slice(0, HIST_MAX);
  await hotPut(env, 'hist_rec', Object.fromEntries(vale));
  const ped = (await hotGet(env, 'hist_ped')) || {};
  if (Object.keys(novos).some(k => ped[k])) { for (const k of Object.keys(novos)) delete ped[k]; await hotPut(env, 'hist_ped', ped); }
  return n;
}
/* v356: fechamento técnico (Lixeira: dentro ou fora do SLA) */
async function fechamentosOp(env, corpo) {
  const r = await env.NOTES.get(env.NOTES.idFromName('fechamentos')).fetch('https://notes/fechamentos', { method: 'POST', body: JSON.stringify(corpo) });
  if (!r.ok) throw new Error('fechamentos ' + r.status);
  return r.json();
}
/* v104: vale a chave compartilhada OU o token de uma sessão ativa (login com 2 fatores) */
async function authorized(env, key) {
  if (await chaveCompartilhada(env, key)) return true;
  return !!(await usuarioDaSessao(env, String(key || '').trim()));
}
/* Ações de administração: chave compartilhada ou sessão de um dos níveis indicados */
const NIVEIS_COLETOR = ['dev', 'gerencia', 'gmaster', 'gestor'];   /* v321 */
async function authorizedNivel(env, key, niveis) {
  if (await chaveCompartilhada(env, key)) return true;
  const u = await usuarioDaSessao(env, String(key || '').trim());
  return !!(u && niveis.includes(u.nivel));
}

const app = {
  async scheduled(event, env, ctx) {
    ctx.waitUntil(check(env).catch(async e => {
      console.log('check error', e && e.message);
      try { await hotPut(env, 'lasterr', { at: Date.now(), msg: String(e && e.message || e) }); } catch (err) {}
    }));
  },

  async fetch(req, env, ctx) {
    const url = new URL(req.url);
    const h = cors(env, req, url.pathname);
    const ua = req.headers.get('User-Agent') || '';
    if (BOT_UA_RE.test(ua)) return json({ error: 'bloqueado' }, 403, h);
    const origin = req.headers.get('Origin') || '';
    if (origin && !origemPermitida(env, origin, url.pathname)) return json({ error: 'origem' }, 403, h);
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: h });

    /* v104: contas, níveis de acesso e 2 fatores */
    if (url.pathname.startsWith('/auth/')) {
      /* v124: erro interno vira resposta legível (antes o navegador só mostrava "Failed to fetch") */
      try { return await rotasAuth(req, env, h, url, k => chaveCompartilhada(env, k), req.headers.get('CF-Connecting-IP') || '', u => { ctx.waitUntil(avisarPendente(env, u).catch(() => {})); },
        (u, decisao) => { ctx.waitUntil(avisarDecisao(env, u, decisao).catch(() => {})); }); }
      catch (e) {
        const msg = String(e && e.message || e).slice(0, 200);
        try { await hotPut(env, 'lasterr_auth', { at: Date.now(), rota: url.pathname, msg }); } catch (err) {}
        /* v275: o detalhe técnico fica só no registro interno (Desenvolvedor), não vai para o navegador */
        return new Response(JSON.stringify({ error: 'Falha no servidor de login. Tente de novo em instantes.' }), { status: 500, headers: { ...h, 'Content-Type': 'application/json' } });
      }
    }

    if (req.method === 'GET' && url.pathname === '/vapid') {
      const v = await getVapid(env);
      return json({ publicKey: v.publicKey }, 200, h);
    }
    /* v168: a página inicial aberta só diz que o servidor está no ar;
       a situação completa (coletor, erros, últimas notificações) exige login (POST / {key}) */
    if (req.method === 'GET' && url.pathname === '/') return json({ ok: true }, 200, h);
    if (req.method === 'POST' && url.pathname === '/') {
      let body; try { body = await req.json(); } catch (e) { return json({ error: 'json' }, 400, h); }
      if (!(await authorized(env, body.key))) return json({ error: 'chave' }, 403, h);
      /* v275: registros (erros, envios de notificação, nº de aparelhos) só para o Desenvolvedor */
      const ehDev = await authorizedNivel(env, body.key, ['dev']);
      const st = await hotGet(env, 'state');
      const le = ehDev ? await hotGet(env, 'lasterr') : null;
      const subs = ehDev ? (await lerSubs(env)).length : 0;
      const hb = await hotGet(env, 'data_hb');
      const tk = await hotGet(env, 'ingest_tok');
      const eu = ehDev ? 'dev' : ((await usuarioDaSessao(env, String(body.key || '').trim())) || {}).email;
      const cv = eu ? ((await hotGet(env, 'col_vers')) || {})[eu] : null;
      return json({ ok: true, meuColetor: cv && Date.now() - cv.at < OWN_FRESH_MS ? { v: cv.v } : null, coletorConfigurado: !!tk, ultimaMudanca: st ? new Date(st.at).toISOString() : null, ticketsConhecidos: st ? st.ids.length : 0,
                    fonte: st ? (st.src || 'espelho') : null, dadosGuardados: !!(st && st.dfp),
                    coletor: hb ? { ultimoEnvio: new Date(hb.at).toISOString(), ativo: Date.now() - hb.at < OWN_FRESH_MS, por: hb.by || '' } : null,
                    ...(ehDev ? { aparelhos: subs, ultimoErro: le ? { em: new Date(le.at).toISOString(), msg: le.msg } : null,
                    avisosNota: (await hotGet(env, 'avisos_nota')) || [],
                    envios: ((await hotGet(env, 'pushlog')) || []).map(x => ({ em: new Date(x.at).toISOString(), servico: x.host, status: x.status, motivo: x.reason, titulo: x.title })) } : {}) }, 200, h);
    }
    /* Diagnóstico: roda a verificação agora e devolve só contagens (sem dados de tickets) */
    /* v168: diagnóstico e reimportação dos nodes só para o Desenvolvedor (POST {key}) */
    if (url.pathname === '/diag' || url.pathname === '/nodes/refresh') {
      if (req.method !== 'POST') return json({ error: 'use POST com a chave' }, 405, h);
      let body; try { body = await req.json(); } catch (e) { return json({ error: 'json' }, 400, h); }
      if (!(await authorizedNivel(env, body.key, ['dev']))) return json({ error: 'chave' }, 403, h);
    }
    if (url.pathname === '/diag') {
      const t0 = Date.now();
      try { const r = await check(env); return json({ ok: true, ...r, ms: Date.now() - t0 }, 200, h); }
      catch (e) { return json({ ok: false, erro: String(e && e.message || e), ms: Date.now() - t0 }, 200, h); }
    }

    /* ── Dados de RAL/REC guardados neste servidor (protegidos pela chave) ──
       /data   {key, since?} → {at, src, ral, rec} (ou {same:true} se não mudou; {empty:true} se ainda não há cópia)
       /ingest {key, ral, rec, by} → recebe os CSVs do SEU coletor e passa a usá-los como fonte */
    /* Código do coletor: um segredo separado, que só serve para ENVIAR dados (/ingest).
       Assim a chave de acesso do SIR nunca precisa ficar na máquina que coleta.
       Só os hashes ficam guardados. */
    if (req.method === 'POST' && url.pathname === '/collector/token') {
      let body; try { body = await req.json(); } catch (e) { return json({ error: 'json' }, 400, h); }
      /* v321: de Gestor para cima. Cada gestor tem a própria lista (3 códigos), separada da do Desenvolvedor:
         os downloads deles nunca derrubam o coletor principal, e o código para de valer se a conta sair do nível. */
      const ehDev = await authorizedNivel(env, body.key, ['dev']);
      const quem = ehDev ? null : await usuarioDaSessao(env, String(body.key || '').trim());
      if (!ehDev && !(quem && NIVEIS_COLETOR.includes(quem.nivel))) return json({ error: 'chave' }, 403, h);
      const token = b64u(crypto.getRandomValues(new Uint8Array(24)));
      const novo = await sha256Hex(token);
      if (!ehDev) {   /* chave separada: o pedido de um gestor nunca regrava os códigos do Desenvolvedor */
        const gest = { ...((await hotGet(env, 'ingest_tok_gest')) || {}) };
        gest[quem.email] = [novo, ...(gest[quem.email] || [])].slice(0, 3);
        await hotPut(env, 'ingest_tok_gest', gest);
        return json({ ok: true, token }, 200, h);
      }
      /* Valem os 10 códigos mais recentes: baixar o coletor/extensão de novo não derruba o que já está rodando */
      const prev = await hotGet(env, 'ingest_tok');
      const hashes = [novo, ...((prev && (prev.hashes || (prev.hash ? [prev.hash] : []))) || [])].slice(0, 10);
      await hotPut(env, 'ingest_tok', { hashes, at: Date.now() });
      return json({ ok: true, token }, 200, h);
    }

    /* v370 — leitura das RAL/REC por um portal externo, de servidor para servidor.
       /externo/chave {key, op: ver|gerar|cancelar} → só o Desenvolvedor; a chave sai uma vez e só o hash fica guardado
       GET /externo/chamados (Authorization: Bearer <chave>) → chamados abertos, sem nenhuma gravação */
    if (req.method === 'POST' && url.pathname === '/externo/chave') {
      let body; try { body = await req.json(); } catch (e) { return json({ error: 'json' }, 400, h); }
      const dono = await usuarioDaSessao(env, String(body.key || '').trim());
      if (!dono || dono.nivel !== 'dev') return json({ error: 'permissao' }, 403, h);
      if (body.op === 'gerar') {
        const chave = 'SIREXT.' + b64u(crypto.getRandomValues(new Uint8Array(32)));
        const antes = await hotGet(env, 'ext_chave');
        await hotPut(env, 'ext_chave', { hash: await sha256Hex(chave), at: Date.now(), notas: !!(antes && antes.notas) });
        await hotPut(env, 'ext_uso', { at: 0 });
        await auditar(env, dono.email, 'gerou a chave do portal externo');
        return json({ ok: true, chave }, 200, h);
      }
      if (body.op === 'cancelar') { await hotPut(env, 'ext_chave', { hash: '', at: Date.now() }); await auditar(env, dono.email, 'cancelou a chave do portal externo'); return json({ ok: true, ativa: false }, 200, h); }
      const k = await hotGet(env, 'ext_chave'), uso = await hotGet(env, 'ext_uso');
      if (body.op === 'notas') {   /* v372: o Desenvolvedor escolhe se as últimas notas vão junto (começa desligado) */
        if (!k || !k.hash) return json({ error: 'sem chave' }, 400, h);
        k.notas = body.on === true; await hotPut(env, 'ext_chave', k);
        await auditar(env, dono.email, k.notas ? 'ligou as notas no portal externo' : 'desligou as notas no portal externo');
      }
      return json({ ok: true, notas: !!(k && k.notas), ativa: !!(k && k.hash), at: (k && k.at) || 0, uso: (uso && uso.at) || 0 }, 200, h);
    }
    if (url.pathname === '/externo/chamados') {
      if (req.method !== 'GET') return json({ error: 'use GET' }, 405, h);
      if (origin) return json({ error: 'chame pelo servidor, não pelo navegador' }, 403, h);
      const m = /^Bearer\s+(SIREXT\.[A-Za-z0-9_-]{40,60})$/.exec(req.headers.get('Authorization') || '');
      const k = m ? await hotGet(env, 'ext_chave') : null;
      if (!k || !k.hash || k.hash !== await sha256Hex(m[1])) return json({ error: 'chave' }, 401, h);
      const uso = await hotGet(env, 'ext_uso');
      if (!uso || Date.now() - uso.at > 5 * 60000) ctx.waitUntil(hotPut(env, 'ext_uso', { at: Date.now() }).catch(() => {}));
      const d = await hotGet(env, 'data');
      if (!d || !d.ral || !d.rec) return json({ error: 'sem dados' }, 503, h);
      /* v372: últimas notas de cada chamado, sem o nome de quem escreveu */
      const porTicket = new Map(), ch = (tk, t) => tk + '|' + String(t || '').toUpperCase().replace(/^(RAL|REC)[-\s]*/, '').replace(/\s+/g, '').replace(/^0+/, '');
      if (k.notas) {
        const r = await env.NOTES.get(env.NOTES.idFromName('notes')).fetch('https://notes/notes', { method: 'POST', body: '{}' });
        if (!r.ok) return json({ error: 'notas' }, 503, h);   /* o portal mantém o que já tem */
        for (const [id, n] of Object.entries((await r.json()).notes || {})) {
          const p = id.split('::'); if ((p[0] !== 'ral' && p[0] !== 'rec') || !/\d/.test(p[1]) || !(n.list || []).length) continue;   /* linha sem número (N/D): não dá para saber de qual chamado é */
          const c = ch(p[0], p[1]); porTicket.set(c, [...(porTicket.get(c) || []), ...n.list]);
        }
      }
      const notasDe = (tk, ticket) => ((/\d/.test(ticket || '') && porTicket.get(ch(tk, ticket))) || []).sort((a, b) => b.at - a.at).slice(0, 3).map(n => ({ texto: String(n.t || ''), em: new Date(n.at || 0).toISOString(), ...(n.et ? { editadaEm: new Date(n.et).toISOString() } : {}) }));
      const lista = (txt, isRal) => {
        const vistos = new Set();
        return parseCsv(txt, isRal).filter(t => { const id = idOf(t); if (vistos.has(id)) return false; vistos.add(id); return true; })
          .map(t => ({ ticket: t.ticket, area: t.cf, regiao: Object.keys(REGIONS).find(r => REGIONS[r][t.cf]) || '', designacao: t.designacao, [isRal ? 'tipo' : 'cliente']: t.extra, abertura: t.abertura, ...(k.notas ? { notas: notasDe(isRal ? 'ral' : 'rec', t.ticket) } : {}) }));
      };
      const ral = lista(d.ral, true), rec = lista(d.rec, false);
      const ultimas = k.notas ? [...ral, ...rec].flatMap(t => t.notas.map(n => ({ ticket: t.ticket, area: t.area, ...n }))).sort((a, b) => (a.em < b.em ? 1 : -1)).slice(0, 20) : null;
      /* a versão muda também quando uma nota entra, sai ou é editada */
      const versao = k.notas ? d.at + '.' + (await sha256Hex(JSON.stringify([...ral, ...rec].map(t => t.notas)))).slice(0, 12) : String(d.at);
      if (url.searchParams.get('versao') === versao) return json({ ok: true, mesma: true, versao }, 200, h);
      return json({ ok: true, versao, atualizadoEm: new Date(d.at).toISOString(), totais: { ral: ral.length, rec: rec.length }, ral, rec, ...(ultimas ? { ultimasNotas: ultimas } : {}) }, 200, h);
    }

    if (req.method === 'POST' && (url.pathname === '/data' || url.pathname === '/ingest')) {
      let body; try { body = await req.json(); } catch (e) { return json({ error: 'json' }, 400, h); }
      /* v104: ler (/data) = qualquer acesso válido; gravar (/ingest) = chave, sessão de Desenvolvedor ou código do coletor */
      let deGestor = false, donoCol = 'dev';
      let allowed = url.pathname === '/ingest' ? await authorizedNivel(env, body.key, ['dev']) : await authorized(env, body.key);
      if (!allowed && url.pathname === '/ingest' && typeof body.token === 'string' && body.token.length >= 20) {
        const tk = await hotGet(env, 'ingest_tok');
        const th = await sha256Hex(body.token);
        allowed = !!(tk && ((tk.hashes || []).includes(th) || tk.hash === th));
        if (!allowed) {
          const gest = (await hotGet(env, 'ingest_tok_gest')) || {};
          const dono = Object.keys(gest).find(e => gest[e].includes(th));
          const u = dono ? await contaAtiva(env, dono) : null;
          allowed = deGestor = !!(u && NIVEIS_COLETOR.includes(u.nivel));
          if (deGestor) donoCol = u.nivel === 'dev' ? 'dev' : u.email || dono;
        }
      }
      if (!allowed) return json({ error: 'chave' }, 403, h);

      if (url.pathname === '/data') {
        const d = await hotGet(env, 'data');
        if (!d || !d.ral || !d.rec) return json({ empty: true }, 200, h);
        if (body.since && Number(body.since) === d.at) return json({ same: true, at: d.at, src: d.src }, 200, h);
        return json({ at: d.at, src: d.src, ral: d.ral, rec: d.rec }, 200, h);
      }

      const ral = typeof body.ral === 'string' ? body.ral.replace(/^\uFEFF/, '') : '';
      const rec = typeof body.rec === 'string' ? body.rec.replace(/^\uFEFF/, '') : '';
      if (!ral || !rec || ral.length > 3e6 || rec.length > 3e6) return json({ error: 'tamanho' }, 400, h);
      /* Os dois arquivos precisam ter a coluna de CF (formato do SIR) */
      const hasCf = t => (t.split('\n').find(l => l.trim()) || '').toLowerCase().includes(CF_COL.toLowerCase());
      if (!hasCf(ral) || !hasCf(rec)) return json({ error: 'formato' }, 400, h);
/* ── Integração entre múltiplos coletores ativos (mescla por CF) ── */
function normCfCsv(s) {
  return String(s || '').replace(/^["'\s]+|["'\s]+$/g, '').replace(/\s*\/\s*/g, '/').replace(/\s+/g, ' ').trim().toUpperCase();
}
function parseCsvRowsRaw(text) {
  const lines = String(text || '').replace(/^\uFEFF/, '').split(/\r?\n/).filter(l => l.trim());
  if (!lines.length) return null;
  const clean = s => s.replace(/^["'\s]+|["'\s]+$/g, '').trim();
  let sep = null, headers = null, cfIdx = -1;
  for (const s of [';', ',']) {
    const h = lines[0].split(s).map(clean);
    const i = h.findIndex(x => x.toLowerCase() === CF_COL.toLowerCase());
    if (i !== -1) { sep = s; headers = h; cfIdx = i; break; }
  }
  if (!sep) return null;
  let numIdx = headers.findIndex(h => normalize(h).includes('NUM.RECUP'));
  if (numIdx === -1) numIdx = headers.findIndex(h => normalize(h).includes('NUM.RAL'));
  const byCf = new Map();
  for (let i = 1; i < lines.length; i++) {
    const cols = lines[i].split(sep);
    if (cols.length <= cfIdx) continue;
    const cf = normCfCsv(cols[cfIdx]);
    if (!cf) continue;
    if (!byCf.has(cf)) byCf.set(cf, []);
    byCf.get(cf).push({ line: lines[i], num: numIdx > -1 ? clean(cols[numIdx] || '').toUpperCase() : '' });
  }
  return { header: lines[0], sep, cfIdx, numIdx, byCf };
}
/* v276: o coletor do próprio dono do painel (Coletor Windows / extensão dele) tem prioridade.
   Extensões de outras pessoas chegam como "Extensão SIR (Nome)": elas só completam as CFs
   que o coletor do dono não trouxer, ou assumem quando ele para (sem envio há 25 min). */
const ehColetorDoDono = by => !/^extens[aã]o\s+sir/i.test(String(by || '').trim());
/* Cidade da CF ("RT/RJO /NO1/NET/FO" → "RJO"): a região que aquele login enxerga no SIR */
const cidadeCf = cf => (String(cf).split('/')[1] || '').trim();
function cidadesDoDono(feedsList) {
  const s = new Set();
  for (const f of feedsList) {
    if (!ehColetorDoDono(f.by)) continue;
    for (const field of ['ral', 'rec']) {
      const p = parseCsvRowsRaw(f[field]);
      if (p) for (const cf of p.byCf.keys()) s.add(cidadeCf(cf));
    }
  }
  return s;
}
function mergeCsvFeeds(feedsList, field) {
  /* aplica do menos importante para o mais importante: outros (mais antigo → mais novo), depois o do dono */
  const ordered = feedsList.slice().sort((a, b) =>
    (ehColetorDoDono(a.by) - ehColetorDoDono(b.by)) || ((b.g || 0) - (a.g || 0)) ||   /* v321: extensão de gestor não passa na frente da do Desenvolvedor */ ((a.at || 0) - (b.at || 0)));
  /* Na região que o coletor do dono enxerga (ex.: RJO), vale SÓ o que ele trouxe:
     CF sem linha no envio dele = sem chamado aberto, e não "falta dado" para completar com outro coletor.
     Os outros coletores só entram com regiões que o dono não vê (ex.: VTA / ES). */
  const doDono = cidadesDoDono(feedsList);
  for (const f of ordered) {
    if (ehColetorDoDono(f.by) || !doDono.size) continue;
    const p = parseCsvRowsRaw(f[field]);
    if (!p) continue;
    for (const cf of [...p.byCf.keys()]) if (doDono.has(cidadeCf(cf))) p.byCf.delete(cf);
    f._parsed = f._parsed || {}; f._parsed[field] = p;
  }
  let header = '';
  const mergedByCf = new Map();
  for (const f of ordered) {
    const parsed = (f._parsed && f._parsed[field]) || parseCsvRowsRaw(f[field]);
    if (!parsed) continue;
    header = parsed.header;
    for (const [cf, rows] of parsed.byCf.entries()) {
      mergedByCf.set(cf, rows);   /* quem vem depois na ordem (o dono por último) fica com a CF */
    }
  }
  if (!header) return ordered[ordered.length - 1][field];   /* sem cabeçalho legível: usa o envio de maior prioridade */
  const seen = new Set();
  const out = [header];
  for (const rows of mergedByCf.values()) {
    for (const r of rows) {
      if (r.num && r.num !== 'N/D' && r.num !== 'ND') {
        if (seen.has(r.num)) continue;
        seen.add(r.num);
      }
      out.push(r.line);
    }
  }
  return out.join('\n') + '\n';
}

      const now = Date.now();
      let byStr = String(body.by || 'Coletor').slice(0, 40);
      if (deGestor && ehColetorDoDono(byStr)) byStr = `Extensão SIR (${byStr})`.slice(0, 40);   /* só o coletor do Desenvolvedor é o principal */
      const hb = await hotGet(env, 'data_hb');
      /* envio de gestor só aparece como fonte se o do Desenvolvedor estiver parado há 25 min */
      const principalVivo = deGestor && hb && !hb.g && now - hb.at < OWN_FRESH_MS;
      if (!principalVivo && (!hb || now - hb.at > HB_EVERY_MS || hb.by !== byStr || !!hb.g !== deGestor))
        await hotPut(env, 'data_hb', { at: now, by: byStr, ...(deGestor ? { g: 1 } : {}) });

      /* Integração multi-coletor: mantém feeds ativos nos últimos 25 min e mescla por CF */
      let ralFinal = ral, recFinal = rec;
      try {
        const feeds = (await hotGet(env, 'ingest_feeds')) || {};
        feeds[deGestor ? byStr + ' ·g' : byStr] = { at: now, ral, rec, ...(deGestor ? { g: 1 } : {}) };
        for (const k of Object.keys(feeds)) {
          if (!feeds[k] || now - (feeds[k].at || 0) > OWN_FRESH_MS) delete feeds[k];
        }
        const entries = Object.entries(feeds).sort((a, b) => ((a[1].g || 0) - (b[1].g || 0)) || (b[1].at - a[1].at)).slice(0, 5);
        const pruned = Object.fromEntries(entries);
        if (entries.length > 1) {
          const list = entries.map(([k, v]) => ({ ...v, by: k }));
          ralFinal = mergeCsvFeeds(list, 'ral');
          recFinal = mergeCsvFeeds(list, 'rec');
        }
        await hotPut(env, 'ingest_feeds', pruned);
      } catch (e) {
        /* v321: sem a mescla, um envio de gestor não pode virar a base inteira */
        if (deGestor && ralFinal === ral) return json({ error: 'mescla' }, 503, h);
        /* do Desenvolvedor: fallback seguro, usa o envio atual */
      }

      let histOk = 0;
      try { await guardarVersaoColetor(env, donoCol, body.ext, body.by); } catch (e) { /* extra: não atrapalha RAL/REC */ }
      try {
        histOk = await guardarHistoricoRec(env, body.hist);
        if (!principalVivo) await guardarSituacaoHist(env, body.ext, byStr);
      } catch (e) { /* extra: não atrapalha RAL/REC */ }
      const r = await processData(env, ralFinal, recFinal, 'coletor');
      let pedidos = [];   /* v344: RECs cujo Histórico alguém abriu no painel e ainda não foi lido */
      try { const ped = (await hotGet(env, 'hist_ped')) || {}; pedidos = Object.keys(ped).filter(k => Date.now() - ped[k] < HIST_PED_MS); } catch (e) { /* extra */ }
      let fecOk = false, fecPedidos = [];   /* v356: só a extensão 1.5 ou mais nova lê o fechamento técnico */
      try {
        if (body.ext && Number((/^1\.(\d+)/.exec(String(body.ext.v || '')) || [])[1]) >= 5) {
          if (body.fec && typeof body.fec === 'object') { await fechamentosOp(env, { op: 'gravar', fec: body.fec }); fecOk = true; }
          if (body.fecLivre) fecPedidos = (await fechamentosOp(env, { op: 'pedir', max: String(body.ext.v) === '1.5.0' ? 6 : 10 })).itens || [];
        }
      } catch (e) { /* extra: não atrapalha RAL/REC */ }
      return json({ ok: !r.erro && !r.warn, ...r, histOk, pedidos, fecOk, fecPedidos }, r.erro ? 500 : 200, h);
    }

    /* v356 — fechamento técnico dos tickets da Lixeira; o que faltar entra na fila da extensão */
    if (req.method === 'POST' && url.pathname === '/fechamentos') {
      let body; try { body = await req.json(); } catch (e) { return json({ error: 'json' }, 400, h); }
      if (!(await authorized(env, body.key))) return json({ error: 'chave' }, 403, h);
      const r = await fechamentosOp(env, { op: 'ver', itens: body.itens });
      const s = await hotGet(env, 'hist_ext');
      return json({ ...r, ext: s ? { v: s.v, ativo: Date.now() - s.at < OWN_FRESH_MS } : null }, 200, h);
    }

    /* v371 — reincidência por designação, para qualquer pessoa com acesso ao painel.
       {key, chaves:['ral|DESIG'…]} → {m:{chave:[[número, ms]…]}} · {key, op:'semear', itens} → só o Desenvolvedor (aproveita a Lixeira dele) */
    if (req.method === 'POST' && url.pathname === '/reincidencia') {
      let body; try { body = await req.json(); } catch (e) { return json({ error: 'json' }, 400, h); }
      if (!(await authorized(env, body.key))) return json({ error: 'chave' }, 403, h);
      if (body.op === 'semear') {
        if (!(await authorizedNivel(env, body.key, ['dev']))) return json({ error: 'permissao' }, 403, h);
        const itens = (Array.isArray(body.itens) ? body.itens : []).slice(0, 8000).filter(Array.isArray).map(x => [String(x[0] || ''), String(x[1] || ''), Number(x[2]) || 0]);
        return json({ ok: true, novos: await reincGravar(env, itens) }, 200, h);
      }
      const t = (await hotGet(env, 'desig_hist')) || {}, m = {}, lim = Date.now() - REINC_MS;
      for (const k of (Array.isArray(body.chaves) ? body.chaves : []).slice(0, 1500)) {
        if (typeof k !== 'string' || !Object.prototype.hasOwnProperty.call(t, k)) continue;
        const l = Object.entries(t[k]).filter(([, at]) => at > lim);
        if (l.length) m[k] = l;
      }
      return json({ m }, 200, h);
    }

    /* v320 — últimas recuperações de uma REC (lidas na Ficha Técnica pela extensão) */
    if (req.method === 'POST' && url.pathname === '/historico') {
      let body; try { body = await req.json(); } catch (e) { return json({ error: 'json' }, 400, h); }
      const ehDev = await authorizedNivel(env, body.key, ['dev']);
      if (!ehDev && !(await authorized(env, body.key))) return json({ error: 'chave' }, 403, h);
      /* v325: várias REC de uma vez (reincidência e causa provável) */
      if (Array.isArray(body.recs)) {
        const t = (await hotGet(env, 'hist_rec')) || {}, hs = {};
        for (const k of body.recs.slice(0, 400)) if (typeof k === 'string' && RX_HIST_REC.test(k) && Object.prototype.hasOwnProperty.call(t, k)) hs[k] = t[k];
        return json({ hs }, 200, h);
      }
      const rec = String(body.rec || '');
      if (!RX_HIST_REC.test(rec)) return json({ error: 'rec' }, 400, h);
      const tudo = (await hotGet(env, 'hist_rec')) || {};
      if (Object.prototype.hasOwnProperty.call(tudo, rec)) return json({ h: tudo[rec] }, 200, h);
      ctx.waitUntil(pedirHistorico(env, rec).catch(() => {}));   /* v344: passa na frente na próxima leitura */
      const s = await hotGet(env, 'hist_ext');   /* v322: por que ainda não veio (diagnóstico só para o Desenvolvedor) */
      const ext = s ? { v: s.v, ok: s.ok, falhas: s.falhas, login: !!s.login, ativo: Date.now() - s.at < OWN_FRESH_MS, ...(ehDev ? { por: s.por, diag: s.diag } : {}) } : null;
      return json({ h: null, ext }, 200, h);
    }

    /* ── Base de nodes guardada no GitHub CRIPTOGRAFADA (data/nodes.enc.json) ──
       Só este servidor tem a chave privada para abrir. A pública (abaixo) serve só para trancar. */
    if (req.method === 'GET' && url.pathname === '/nodes/pubkey') {
      const kp = await getNodesKeypair(env);
      return json({ publicKey: kp.publicKey }, 200, h);
    }
    if (url.pathname === '/nodes/refresh') {
      try { const r = await importNodesFromGithub(env, true); return json({ ok: true, ...r }, 200, h); }
      catch (e) { return json({ ok: false, erro: String(e && e.message || e) }, 200, h); }
    }

    /* ── Endereços de Node (base protegida pela chave; nunca fica no GitHub público) ──
       /nodes     {key, since?} → {at, by, rows} (ou {same:true} se não mudou)
       /nodes/set {key, rows, by} → grava a base enviada pelo SIR (planilha .xlsx lida no aparelho) */
    if (req.method === 'POST' && (url.pathname === '/nodes' || url.pathname === '/nodes/set')) {
      let body; try { body = await req.json(); } catch (e) { return json({ error: 'json' }, 400, h); }
      if (!(await authorized(env, body.key))) return json({ error: 'chave' }, 403, h);
      if (url.pathname === '/nodes') {
        try { await importNodesFromGithub(env, false); } catch (e) { console.log('nodes import', e && e.message); }
        const meta = await env.SIR_KV.get('nodes_meta', 'json');
        if (!meta) return json({ at: 0, rows: [] }, 200, h);
        if (body.since && Number(body.since) === meta.at) return json({ same: true, at: meta.at }, 200, h);
        const rows = (await env.SIR_KV.get('nodes', 'json')) || [];
        return json({ at: meta.at, by: meta.by, count: rows.length, rows }, 200, h);
      }
      if (!(await authorizedNivel(env, body.key, ['dev', 'gerencia']))) return json({ error: 'permissao' }, 403, h);   /* v104 */
      const rows = Array.isArray(body.rows) ? body.rows : null;
      if (!rows || !rows.length || rows.length > 30000) return json({ error: 'linhas' }, 400, h);
      const clean = rows.filter(r => Array.isArray(r) && r[0]).map(r => r.slice(0, 9).map(c => String(c ?? '').slice(0, 200)));
      if (!clean.length) return json({ error: 'vazio' }, 400, h);
      const at = Date.now();
      await env.SIR_KV.put('nodes', JSON.stringify(clean));
      await env.SIR_KV.put('nodes_meta', JSON.stringify({ at, by: String(body.by || '').slice(0, 40), count: clean.length }));
      return json({ ok: true, at, count: clean.length }, 200, h);
    }

    /* ── Acompanhamento OTS → Durable Object próprio ── */
    /* v141 — lixeira no servidor: só com conta (cada pessoa tem a sua) */
    if (req.method === 'POST' && url.pathname === '/lixeira') {
      let body; try { body = await req.json(); } catch (e) { return json({ error: 'json' }, 400, h); }
      const dono = await usuarioDaSessao(env, String(body.key || '').trim());
      if (!dono) return json({ error: 'sessao' }, 401, h);
      if (!env.LIXEIRA) return json({ error: 'indisponivel' }, 503, h);
      const stub = env.LIXEIRA.get(env.LIXEIRA.idFromName('u:' + dono.email));
      const r = await stub.fetch('https://lixeira/', { method: 'POST', body: JSON.stringify({ op: body.op, itens: body.itens, ids: body.ids, desde: body.desde }) });
      return new Response(r.body, { status: r.status, headers: { 'Content-Type': 'application/json', ...h } });
    }

    if (req.method === 'POST' && url.pathname === '/ots') {
      let body; try { body = await req.json(); } catch (e) { return json({ error: 'json' }, 400, h); }
      /* Sem chave da equipe: o acesso é por conta pessoal aprovada pelo administrador */
      const stub = env.OTS.get(env.OTS.idFromName('ots'));
      const r = await stub.fetch('https://ots/', { method: 'POST', body: JSON.stringify(body) });
      return new Response(r.body, { status: r.status, headers: { 'Content-Type': 'application/json', ...h } });
    }

    /* ── v107: pessoas ativas agora (aviso a cada 2 min; nomes só para Desenvolvedor/Gerência/chave) ── */
    if (req.method === 'POST' && url.pathname === '/presenca') {
      let body; try { body = await req.json(); } catch (e) { return json({ error: 'json' }, 400, h); }
      if (!(await authorized(env, body.key))) return json({ error: 'chave' }, 403, h);
      const sess = await usuarioDaSessao(env, String(body.key || '').trim());
      /* v108: todos avisam; os números e a lista só voltam para quem entrou como Desenvolvedor */
      const ehDev = !!(sess && sess.nivel === 'dev');
      const pl = { dev: body.dev, ver: body.ver, nome: sess ? sess.nome : body.nome, nivel: sess ? sess.nivel : '', conta: sess ? sess.email : '', verNomes: ehDev && !!body.verNomes };
      const r = await env.NOTES.get(env.NOTES.idFromName('notes')).fetch('https://notes/presenca', { method: 'POST', body: JSON.stringify(pl) });
      if (!ehDev) return json({ ok: true }, 200, h);
      return new Response(r.body, { status: r.status, headers: { 'Content-Type': 'application/json', ...h } });
    }

    /* v346: estatísticas de uso — cada pessoa só soma o próprio uso; ler e excluir alguém da contagem, só o Desenvolvedor (com conta) */
    if (req.method === 'POST' && url.pathname === '/uso') {
      let body; try { body = await req.json(); } catch (e) { return json({ error: 'json' }, 400, h); }
      const s = await usuarioDaSessao(env, String(body.key || '').trim());
      if (!s) return json({ error: 'sessao' }, 401, h);
      if (body.op === 'somar') {
        if (!termosEmDia(s)) return json({ ok: true, fora: true }, 200, h);
        const { l, ...d } = body.d && typeof body.d === 'object' ? body.d : {};   /* login só o servidor conta */
        return json(await usoPedir(env, { op: 'somar', em: s.email, d }), 200, h);
      }
      if (s.nivel !== 'dev') return json({ error: 'nivel' }, 403, h);
      if (body.op === 'fora') {
        const em = String(body.em || ''), r = await usoPedir(env, { op: 'fora', em, sim: body.sim === true });
        await auditar(env, s.email, body.sim === true ? 'tirou da contagem de uso' : 'voltou a contar o uso', em);
        return json(r, 200, h);
      }
      if (body.op !== 'ler') return json({ error: 'op' }, 400, h);
      const [r, contas] = await Promise.all([usoPedir(env, { op: 'ler', sem: body.sem }), usuariosAtivos(env)]);
      const quem = em => { const u = contas.get(em); return { nome: u ? u.chamado || u.nome || '' : 'Conta removida', nivel: u ? u.nivel : '' }; };
      r.itens = r.itens.map(x => ({ ...x, ...quem(x.em) }));
      r.fora = r.fora.map(em => ({ em, ...quem(em) }));
      r.contas = contas.size; r.semAceite = [...contas.values()].filter(u => !termosEmDia(u)).length;
      return json(r, 200, h);
    }

    /* v329: quem recebe os avisos de nota, nas áreas de quem pergunta (Gestor para cima) */
    if (req.method === 'POST' && url.pathname === '/avisos/quem') {
      let body; try { body = await req.json(); } catch (e) { return json({ error: 'json' }, 400, h); }
      const s = await usuarioDaSessao(env, String(body.key || '').trim());
      if (!s) return json({ error: 'sessao' }, 401, h);
      if (!NIVEIS_COLETOR.includes(s.nivel)) return json({ error: 'nivel' }, 403, h);
      const todas = Object.values(REGIONS).flatMap(c => Object.keys(c)), minhas = (s.areas || []).map(String);
      const tudo = s.nivel === 'dev' || s.nivel === 'gerencia' || (s.nivel === 'gmaster' && !minhas.length);
      const areas = tudo ? todas : todas.filter(c => minhas.includes(c));
      const porEmail = new Map();
      for (const [, r] of await lerSubs(env)) if (r && r.email && !r.soAcompanhar) porEmail.set(r.email, (porEmail.get(r.email) || 0) + 1);
      const pessoas = [];
      for (const [e, u] of await usuariosAtivos(env)) {
        if (u.nivel !== 'gestor' && u.nivel !== 'gmaster') continue;
        const a = (u.areas || []).map(String), semArea = u.nivel === 'gestor' && !a.length;
        if (!tudo && !(a.some(x => areas.includes(x)) || (u.nivel === 'gmaster' && !a.length))) continue;
        const av = avisosDe(u), n = porEmail.get(e) || 0;
        const motivo = semArea ? 'semArea' : !av.notas ? 'desligado' : !n ? 'semAparelho' : av.silencioAte ? 'silenciado' : '';
        pessoas.push({ nome: u.chamado || u.nome || '', nivel: u.nivel, areas: tudo ? a : a.filter(x => areas.includes(x)), aparelhos: n, motivo, ...(motivo === 'silenciado' ? { ate: av.silencioAte } : {}) });
      }
      pessoas.sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
      return json({ areas, pessoas }, 200, h);
    }

    /* v324: alerta do local (só com conta; quem criou ou Gestor para cima altera) */
    if (req.method === 'POST' && url.pathname === '/locais') {
      let body; try { body = await req.json(); } catch (e) { return json({ error: 'json' }, 400, h); }
      const s = await usuarioDaSessao(env, String(body.key || '').trim());
      if (!s) return json({ error: 'sessao' }, 401, h);
      const _u = { nome: s.chamado || s.nome, em: (await sha256Hex('autor:' + s.email)).slice(0, 16), gestor: NIVEIS_COLETOR.includes(s.nivel) };
      const r = await env.NOTES.get(env.NOTES.idFromName('locais')).fetch('https://notes/locais', { method: 'POST', body: JSON.stringify({ op: body.op, d: body.d, t: body.t, _u }) });
      return new Response(r.body, { status: r.status, headers: { 'Content-Type': 'application/json', ...h } });
    }

    /* ── Notas compartilhadas → Durable Object (consistência imediata, uma operação por vez) ── */
    if (req.method === 'POST' && url.pathname === '/notes/status') {
      let body; try { body = await req.json(); } catch (e) { return json({ error: 'json' }, 400, h); }
      if (!(await authorized(env, body.key))) return json({ error: 'chave' }, 403, h);
      const r = await env.NOTES.get(env.NOTES.idFromName('notes')).fetch('https://notes/status');
      return new Response(r.body, { status: r.status, headers: { 'Content-Type': 'application/json', ...h } });
    }
    if (req.method === 'POST' && (url.pathname === '/notes' || url.pathname === '/note')) {
      let body; try { body = await req.json(); } catch (e) { return json({ error: 'json' }, 400, h); }
      if (!(await authorized(env, body.key))) return json({ error: 'chave' }, 403, h);
      delete body._admin; delete body._em; delete body._nomes; delete body._cr;
      /* v104: com login, o autor é sempre o nome da conta (ninguém escreve em nome de outro) */
      const sess = await usuarioDaSessao(env, String(body.key || '').trim());
      if (sess) {
        body.by = sess.chamado || sess.nome;   /* v105: notas, classificações (meta) e eventos (evset) sempre com o nome da conta; v146: como a pessoa quer ser chamada */
        body._em = (await sha256Hex('autor:' + sess.email)).slice(0, 16);         /* v146: autor conferido por um código do e-mail (o e-mail não vai para as notas) */
        body._nomes = [sess.nome, sess.chamado, ...(sess.nomesAnt || [])].filter(Boolean);   /* notas antigas, assinadas com nome anterior */
        const cf = (await idComArea(env, body.id)).split('::')[2] || '';
        if (sess.nivel === 'dev' || sess.nivel === 'gerencia' || ((sess.nivel === 'gestor' || sess.nivel === 'gmaster') && (sess.areas || []).includes(cf))) body._admin = true;
        if (sess.nivel === 'coprede') body._cr = true;   /* v149: nota do Cop Rede fica marcada (destaque no painel) */
      }
      const stub = env.NOTES.get(env.NOTES.idFromName('notes'));
      const r = await stub.fetch('https://notes' + url.pathname, { method: 'POST', body: JSON.stringify(body) });
      /* v149: nota nova do Cop Rede → aviso no celular/PC da equipe da área do CF (Apoio técnico ao Gestor Master) */
      if (sess && body._cr && body.op === 'add' && r.status === 200 && String(body.text || '').trim() && !body.semAviso)   /* v253: nota em lote avisa 1 vez */
        ctx.waitUntil(avisarNotaCopRede(env, sess, await idComArea(env, body.id), String(body.text).trim()).catch(() => {}));
      /* v251: nota nova de outra pessoa → Gestor/Gestor Master da área (nota em lote: só o 1º pedido avisa) */
      if (sess && !body._cr && body.op === 'add' && r.status === 200 && String(body.text || '').trim() && !body.semAviso)
        ctx.waitUntil(avisarNotaGestor(env, sess, await idComArea(env, body.id), String(body.text).trim(), Math.min(200, Number(body.lote) || 0)).catch(() => {}));
      /* v363: classificação mudou para EQUIPE ACIONADA → gestor da área e Cop Rede que monitora o CF (5 s depois) */
      if (sess && (body.op === 'meta' || !body.op) && body.tag === 'tratativa' && r.status === 200) {
        const txt = await r.text();
        let j = {}; try { j = JSON.parse(txt); } catch (e) {}
        if (j.ok && j.tagAntes !== 'tratativa') ctx.waitUntil(avisarEquipeAcionada(env, sess, String(body.id || '').slice(0, 300), !!body.semAviso).catch(() => {}));
        return new Response(txt, { status: r.status, headers: { 'Content-Type': 'application/json', ...h } });
      }
      /* v251: classificação mudou para VALIDAR → Cop Rede que monitora o CF */
      if (sess && (body.op === 'meta' || !body.op) && body.tag === 'validacao' && !body.semAviso && r.status === 200) {
        const txt = await r.text();
        let j = {}; try { j = JSON.parse(txt); } catch (e) {}
        if (j.ok && j.tagAntes !== 'validacao') ctx.waitUntil(avisarValidar(env, sess, await idComArea(env, body.id)).catch(() => {}));
        return new Response(txt, { status: r.status, headers: { 'Content-Type': 'application/json', ...h } });
      }
      return new Response(r.body, { status: r.status, headers: { 'Content-Type': 'application/json', ...h } });
    }

    /* ── Busca de endereço do mapa de calor (v73) ──
       1) CEP (AwesomeAPI, grátis, base IBGE com latitude/longitude), se houver um CEP no texto;
       2) TomTom (chave só aqui, segredo TOMTOM_KEY; grátis sem cartão), com limite diário
          GEO_LIMITE_DIA (padrão 600/dia ≈ 18.600/mês, dentro da cota grátis).
       Sem resultados aqui, o SIR usa o OpenStreetMap direto do navegador. */
    if (req.method === 'POST' && url.pathname === '/geocode') {
      let body; try { body = await req.json(); } catch (e) { return json({ error: 'json' }, 400, h); }
      if (!(await authorized(env, body.key))) return json({ error: 'chave' }, 403, h);
      const q = String(body.q || '').trim().slice(0, 200);
      if (q.length < 4) return json({ error: 'endereco' }, 400, h);
      const resultados = [], avisos = [];

      /* CEP: "20510-060", "20510060" ou "20.510-060" */
      const mCep = q.match(/\b(\d{2})\.?(\d{3})-?(\d{3})\b/);
      if (mCep) {
        try {
          const cep = mCep[1] + mCep[2] + mCep[3];
          const r = await fetch('https://cep.awesomeapi.com.br/json/' + cep, { headers: { 'Accept': 'application/json' } });
          if (r.ok) {
            const c = await r.json();
            const lat = Number(c.lat), lon = Number(c.lng);
            if (lat && lon) resultados.push({
              lat, lon, fonte: 'CEP', precisao: 'CEP',
              display_name: [[c.address_type, c.address_name].filter(Boolean).join(' ') || c.address, c.district, c.city && (c.city + (c.state ? ' - ' + c.state : '')), 'CEP ' + cep.replace(/(\d{5})(\d{3})/, '$1-$2')].filter(Boolean).join(', ')
            });
          }
        } catch (e) { avisos.push('cep'); }
      }

      /* TomTom: só se ainda houver algo além do CEP para buscar */
      const texto = mCep ? q.replace(mCep[0], ' ').replace(/\bcep\b[:\s]*/i, ' ').replace(/[\s,;-]+$/,'').trim() : q;
      if (env.TOMTOM_KEY && texto.length >= 4) {
        const LIM = Number(env.GEO_LIMITE_DIA) || 600;
        const dia = new Date(Date.now() - 3 * 3600000).toISOString().slice(0, 10);   /* dia de Brasília */
        const ck = 'geo:' + dia, usados = Number(await env.SIR_KV.get(ck)) || 0;
        if (usados >= LIM) avisos.push('limite');
        else {
          await env.SIR_KV.put(ck, String(usados + 1), { expirationTtl: 3 * 86400 });
          const t = new URL('https://api.tomtom.com/search/2/geocode/' + encodeURIComponent(q) + '.json');
          t.searchParams.set('key', env.TOMTOM_KEY);
          t.searchParams.set('countrySet', 'BR');
          t.searchParams.set('language', 'pt-BR');
          t.searchParams.set('limit', '6');
          t.searchParams.set('topLeft', '-17.85,-44.95');      /* preferência RJ + ES */
          t.searchParams.set('btmRight', '-23.45,-39.6');
          try {
            const r = await fetch(t.toString());
            const j = await r.json();
            const PREC = { 'Point Address': 'numero', 'Address Range': 'faixa', 'Street': 'rua', 'Cross Street': 'cruzamento' };
            (j.results || []).slice(0, 6).forEach(x => {
              if (!x.position) return;
              resultados.push({
                lat: x.position.lat, lon: x.position.lon, fonte: 'TomTom',
                display_name: (x.address && x.address.freeformAddress) || q,
                precisao: PREC[x.type] || 'aprox'
              });
            });
            if (j.errorText || j.error) avisos.push('tomtom');
          } catch (e) { avisos.push('tomtom'); }
        }
      } else if (!env.TOMTOM_KEY) avisos.push('semChave');

      /* Endereço com número (TomTom) primeiro; depois o CEP */
      const ordem = { numero: 0, faixa: 1, CEP: 2, rua: 3, cruzamento: 4, aprox: 5 };
      resultados.sort((a, b) => (ordem[a.precisao] ?? 9) - (ordem[b.precisao] ?? 9));
      return json({ resultados, avisos }, 200, h);
    }

    /* ── v157: Escala dos técnicos — Gestor para cima vê todas as áreas; edita só as suas
       (Gerência e Desenvolvedor editam todas). Só com conta (sem chave compartilhada). ── */
    /* v383: Acionamento — técnico de plantão acionado em cada ticket, igual para toda a equipe (uma chave por ticket) */
    if (req.method === 'POST' && url.pathname === '/acionamento') {
      let body; try { body = await req.json(); } catch (e) { return json({ error: 'json' }, 400, h); }
      if (!(await authorized(env, body.key))) return json({ error: 'chave' }, 403, h);
      if (body.op === 'todos') {
        const mapa = {};
        let c;
        do {
          const l = await env.SIR_KV.list({ prefix: 'acion:', cursor: c });
          await Promise.all(l.keys.map(async k => { const v = await env.SIR_KV.get(k.name, 'json'); if (Array.isArray(v) && v.length) mapa[k.name.slice(6)] = v; }));
          c = l.list_complete === false ? l.cursor : null;
        } while (c);
        return json({ ok: true, mapa }, 200, h);
      }
      if (body.op === 'set') {
        const identity = String(body.identity || '').slice(0, 300);
        if (!identity) return json({ error: 'identity' }, 400, h);
        const lista = (Array.isArray(body.lista) ? body.lista : []).slice(0, 10)
          .map(x => ({ id: String((x && x.id) || '').slice(0, 80), nome: String((x && x.nome) || '').slice(0, 120) }))
          .filter(x => x.id && x.nome);
        if (lista.length) await env.SIR_KV.put('acion:' + identity, JSON.stringify(lista));
        else await env.SIR_KV.delete('acion:' + identity);
        let note = null;
        if (lista.length) {
          /* classificação vira "equipe acionada" (se já estiver, mantém) e avisa gestor + Cop Rede da área */
          const stub = env.NOTES.get(env.NOTES.idFromName('notes'));
          const sessS = await usuarioDaSessao(env, String(body.key || '').trim());
          const atual = ((await (await stub.fetch('https://notes/notes', { method: 'POST', body: '{}' })).json()).notes || {})[identity];
          if (atual && atual.tag === 'tratativa') note = atual;
          else {
            const rm = await stub.fetch('https://notes/note', { method: 'POST', body: JSON.stringify({ id: identity, op: 'meta', tag: 'tratativa', by: sessS ? (sessS.chamado || sessS.nome) : '' }) });
            note = ((await rm.json().catch(() => ({}))).note) || null;
          }
          if (sessS) ctx.waitUntil(avisarAcionamento(env, sessS, identity, lista).catch(() => {}));
        }
        return json({ ok: true, note }, 200, h);
      }
      return json({ error: 'op' }, 400, h);
    }
    if (req.method === 'POST' && url.pathname === '/escala') {
      let body; try { body = await req.json(); } catch (e) { return json({ error: 'json' }, 400, h); }
      const sess = await usuarioDaSessao(env, String(body.key || '').trim());
      if (!sess) return json({ error: 'sessao' }, 401, h);
      /* v235: "Em campo agora" de UM CF, só o dia de hoje e só leitura — Apoio técnico e Cop Rede para cima.
         A escala completa (op get/ano e edições) continua restrita a Gestor para cima. */
      if (body.op === 'plantao') {   /* v371: só números para o resumo dos cards */
        if (!['apoio', 'coprede', 'gestor', 'gmaster', 'gerencia', 'dev'].includes(sess.nivel)) return json({ error: 'nivel' }, 403, h);
        const r = await env.NOTES.get(env.NOTES.idFromName('escala')).fetch('https://notes/escala', { method: 'POST', body: JSON.stringify({ op: 'plantao', mes: body.mes, dia: body.dia }) });
        return json(await r.json(), r.status, h);
      }
      if (body.op === 'hoje') {
        if (!['apoio', 'coprede', 'gestor', 'gmaster', 'gerencia', 'dev'].includes(sess.nivel)) return json({ error: 'nivel' }, 403, h);
        const [r, listaGestores] = await Promise.all([
          env.NOTES.get(env.NOTES.idFromName('escala')).fetch('https://notes/escala', { method: 'POST', body: JSON.stringify({ op: 'hoje', cf: body.cf, mes: body.mes, dia: body.dia }) }),
          gestoresEscala(env)
        ]);
        if (!r.ok) return new Response(r.body, { status: r.status, headers: { 'Content-Type': 'application/json', ...h } });
        const dados = await r.json();
        /* Nome do gestor resolvido aqui: o e-mail dos gestores não sai para estes níveis */
        const nomePorEmail = new Map((listaGestores || []).map(g => [String(g.email || '').toLowerCase(), g.nome]));
        for (const t of Object.values(dados.tec || {})) {
          const em = String(t.gestorEmail || '').toLowerCase();
          if (em && nomePorEmail.has(em)) t.gestor = nomePorEmail.get(em);
          delete t.gestorEmail;
        }
        dados.gestores = [];
        return json(dados, 200, h);
      }
      if (!['gestor', 'gmaster', 'gerencia', 'dev'].includes(sess.nivel)) return json({ error: 'nivel' }, 403, h);
      if (body.op === 'falta') {   /* v250: aviso de falta para os gestores da área */
        const r = await avisarFalta(env, sess, body);
        if (r.erro) return json({ error: r.erro }, r.erro === 'area' ? 403 : 400, h);
        return json({ ok: true, avisados: r.n, repetido: !!r.repetido }, 200, h);
      }
      const pl = { op: body.op, id: body.id, mes: body.mes, ano: body.ano, tec: body.tec, itens: body.itens, nome: body.nome, apagar: body.apagar,
        ids: body.ids, gestor: body.gestor, gestorEmail: body.gestorEmail, deGestor: body.deGestor, deGestorEmail: body.deGestorEmail, deSemGestor: body.deSemGestor, cf: body.cf,
        _u: { tudo: sess.nivel === 'dev' || sess.nivel === 'gerencia', areas: (sess.areas || []).map(String), nome: sess.chamado || sess.nome } };
      const querGestores = body.op === 'get' || body.op === 'ano';
      const [r, listaGestores] = await Promise.all([
        env.NOTES.get(env.NOTES.idFromName('escala')).fetch('https://notes/escala', { method: 'POST', body: JSON.stringify(pl) }),
        querGestores ? gestoresEscala(env) : Promise.resolve(null)
      ]);
      if (querGestores && r.ok) {
        try {
          const dados = await r.json();
          dados.gestores = listaGestores || [];
          return json(dados, r.status, h);
        } catch (e) { return new Response(r.body, { status: r.status, headers: { 'Content-Type': 'application/json', ...h } }); }
      }
      return new Response(r.body, { status: r.status, headers: { 'Content-Type': 'application/json', ...h } });
    }

    /* ── v203: Dashboards de Gestão (Tratamento OPS e BFM Fechamentos) — Gestor para cima ── */
    if (req.method === 'POST' && url.pathname === '/gestao-dados') {
      let body; try { body = await req.json(); } catch (e) { return json({ error: 'json' }, 400, h); }
      const sess = await usuarioDaSessao(env, String(body.key || '').trim());
      if (!sess) return json({ error: 'sessao' }, 401, h);
      if (!['gestor', 'gmaster', 'gerencia', 'dev'].includes(sess.nivel)) return json({ error: 'nivel' }, 403, h);
      if (body.op === 'base') {   /* v327 */
        if (body.modulo !== 'bfm' && body.modulo !== 'ops') return json({ error: 'modulo' }, 400, h);
        try { return json({ ok: true, data: await baseGestao(env, body.modulo) }, 200, h); }
        catch (e) { console.log('base gestao', e && e.message); return json({ error: 'base' }, 502, h); }
      }
      const pl = { op: body.op, modulo: body.modulo, data: body.data, rev: body.rev, by: sess.chamado || sess.nome || sess.email || '' };
      const r = await env.NOTES.get(env.NOTES.idFromName('gestao-dados')).fetch('https://notes/gestao-dados', { method: 'POST', body: JSON.stringify(pl) });
      return new Response(r.body, { status: r.status, headers: { 'Content-Type': 'application/json', ...h } });
    }

    /* v330: planilha do BFM ou do Fidere enviada pelo próprio gestor ("conferir" não grava nada) */
    if (req.method === 'POST' && url.pathname === '/gestao-importar') {
      let body; try { body = await req.json(); } catch (e) { return json({ error: 'json' }, 400, h); }
      const s = await usuarioDaSessao(env, String(body.key || '').trim());
      if (!s) return json({ error: 'sessao' }, 401, h);
      if (!NIVEIS_COLETOR.includes(s.nivel)) return json({ error: 'nivel' }, 403, h);
      if (!['conferir', 'importar', 'desfazer'].includes(body.op)) return json({ error: 'op' }, 400, h);
      const pl = { op: body.op, modo: body.modo === 'trocar' ? 'trocar' : 'somar', linhas: body.linhas, gestores: body.gestores, by: String(s.chamado || s.nome || '').slice(0, 60) };
      let r;
      if (body.destino === 'fidere') r = await env.OTS.get(env.OTS.idFromName('ots')).fetch('https://ots/arquivo', { method: 'POST', body: JSON.stringify(pl) });
      else if (body.destino === 'bfm') {
        const stub = env.NOTES.get(env.NOTES.idFromName('gestao-dados'));
        const manda = () => stub.fetch('https://notes/bfm-arquivo', { method: 'POST', body: JSON.stringify(pl) });
        r = await manda();
        if (r.status === 503) { try { pl.base = await baseGestao(env, 'bfm'); r = await manda(); } catch (e) {} }   /* ninguém salvou ainda: parte da planilha original */
      } else return json({ error: 'destino' }, 400, h);
      return new Response(r.body, { status: r.status, headers: { 'Content-Type': 'application/json', ...h } });
    }

    /* ── Mapa de calor (v71): endereços de eventos RAL/REC, 60 dias ── */
    if (req.method === 'POST' && url.pathname === '/mapa') {
      let body; try { body = await req.json(); } catch (e) { return json({ error: 'json' }, 400, h); }
      if (!(await authorized(env, body.key))) return json({ error: 'chave' }, 403, h);
      const r = await env.NOTES.get(env.NOTES.idFromName('mapa')).fetch('https://notes/mapa', { method: 'POST', body: JSON.stringify(body) });
      return new Response(r.body, { status: r.status, headers: { 'Content-Type': 'application/json', ...h } });
    }

    /* ── HFC compartilhado (v178): OUTAGEs inseridos à mão por qualquer pessoa ── */
    if (req.method === 'POST' && url.pathname === '/hfc') {
      let body; try { body = await req.json(); } catch (e) { return json({ error: 'json' }, 400, h); }
      if (!(await authorized(env, body.key))) return json({ error: 'chave' }, 403, h);
      if (['zerar', 'desfazer'].includes(String(body.op))) return json({ error: 'nivel' }, 403, h);   /* v341: só pela rota /portal */
      const r = await env.NOTES.get(env.NOTES.idFromName('hfc')).fetch('https://notes/hfc', { method: 'POST', body: JSON.stringify(body) });
      return new Response(r.body, { status: r.status, headers: { 'Content-Type': 'application/json', ...h } });
    }

    /* ── v337: FTTH e HFC do portal, compartilhados ── */
    if (req.method === 'POST' && url.pathname === '/portal') {
      let body; try { body = await req.json(); } catch (e) { return json({ error: 'json' }, 400, h); }
      const s = await usuarioDaSessao(env, String(body.key || '').trim());
      if (!s) return json({ error: 'sessao' }, 401, h);
      if (PORTAL_RESTRITO && !NIVEIS_COLETOR.includes(s.nivel)) return json({ error: 'nivel' }, 403, h);
      const op = String(body.op || 'list');
      if (!['list', 'csv', 'opcoes', 'limpar', 'set', 'del', 'area', 'zerar', 'desfazer'].includes(op)) return json({ error: 'op' }, 400, h);
      if (['csv', 'opcoes', 'limpar'].includes(op) ? !NIVEIS_COLETOR.includes(s.nivel) : (op === 'set' || op === 'del') && s.nivel === 'apoio') return json({ error: 'nivel' }, 403, h);
      delete body.key;
      if (op === 'zerar' || op === 'desfazer') {   /* v341: zerar FTTH ou HFC de todas as áreas, só o Desenvolvedor */
        if (s.nivel !== 'dev') return json({ error: 'nivel' }, 403, h);
        if (!['ftth', 'hfc'].includes(body.rede)) return json({ error: 'op' }, 400, h);
        const doc = (n, b) => env.NOTES.get(env.NOTES.idFromName(n)).fetch('https://notes/' + n, { method: 'POST', body: JSON.stringify({ op, rede: body.rede, by: s.chamado || s.nome, ...b }) });
        const sai = r => new Response(r.body, { status: r.status, headers: { 'Content-Type': 'application/json', ...h } });
        /* os HFC à mão vêm antes: se algo falhar no meio, repetir completa o que faltou */
        let hfc = null;
        if (op === 'desfazer') {
          const c = await doc('portal', { op: 'conferir' }); if (!c.ok) return sai(c);
          const g = (await c.json()).g;
          if (g && !(await doc('hfc', { g })).ok) return json({ error: 'servidor' }, 502, h);
        } else if (body.rede === 'hfc') {
          const x = await doc('hfc', {}); if (!x.ok) return json({ error: 'servidor' }, 502, h);
          hfc = await x.json();
        }
        const r = await doc('portal', { hfc });
        if (r.ok) ctx.waitUntil(auditar(env, s.email, (op === 'zerar' ? 'zerou ' : 'desfez o zerar ') + body.rede.toUpperCase(), 'todas as áreas'));
        return sai(r);
      }
      const r = await env.NOTES.get(env.NOTES.idFromName('portal')).fetch('https://notes/portal', { method: 'POST', body: JSON.stringify({ ...body, op, by: s.chamado || s.nome }) });
      return new Response(r.body, { status: r.status, headers: { 'Content-Type': 'application/json', ...h } });
    }

    if (req.method === 'POST' && ['/subscribe', '/unsubscribe', '/test'].includes(url.pathname)) {
      let body; try { body = await req.json(); } catch (e) { return json({ error: 'json' }, 400, h); }
      /* v145: quem está pendente pode se inscrever só para receber o aviso da aprovação */
      const pendente = (url.pathname === '/subscribe' || url.pathname === '/unsubscribe') && String(body.key || '').startsWith('acomp:')
        ? await acompanhamentoValido(env, body.key) : null;
      if (!pendente && !(await authorized(env, body.key))) return json({ error: 'chave' }, 403, h);
      const sub = body.subscription;
      if (!sub || typeof sub.endpoint !== 'string' || !/^https:\/\//.test(sub.endpoint) || sub.endpoint.length > 1500) return json({ error: 'inscricao' }, 400, h);
      const id = 'sub:' + (await sha256Hex(sub.endpoint)).slice(0, 32);

      if (url.pathname === '/unsubscribe') { await apagarSub(env, id); return json({ ok: true }, 200, h); }

      if (url.pathname === '/subscribe') {
        if (!sub.keys || !sub.keys.p256dh || !sub.keys.auth || String(sub.keys.p256dh).length > 200 || String(sub.keys.auth).length > 100) return json({ error: 'inscricao' }, 400, h);
        const exists = await env.SIR_KV.get(id);
        if (!exists && (await lerSubs(env)).length >= MAX_SUBS) return json({ error: 'limite' }, 429, h);
        const areas = pendente ? [] : Array.isArray(body.areas) ? body.areas.filter(a => typeof a === 'string' && a.length <= 6).slice(0, 40) : [];
        /* v132: inscrito com a sessão → guarda o e-mail da conta (avisos de cadastro pendente) */
        const dono = pendente || await usuarioDaSessao(env, String(body.key || '').trim());
        const prev = exists ? JSON.parse(exists) : null;
        /* inscrito pela chave antiga (principal): mantém a conta já ligada ao aparelho */
        const record = { subscription: { endpoint: sub.endpoint, keys: { p256dh: sub.keys.p256dh, auth: sub.keys.auth } }, areas, enabled: body.enabled !== false, device: String(body.device || '').slice(0, 60), email: dono ? dono.email : ((prev && prev.email) || ''), at: Date.now(), ...(pendente ? { soAcompanhar: true } : {}) };
        /* Só grava se algo mudou (o plano grátis tem limite de gravações por dia) */
        if (!prev || JSON.stringify(prev.areas) !== JSON.stringify(record.areas) || prev.enabled !== record.enabled || prev.subscription.keys.auth !== record.subscription.keys.auth || (prev.email || '') !== record.email)
          try { await env.SIR_KV.put(id, JSON.stringify(record)); } catch (e) { record.soIdx = 1; }   /* v328: KV no limite do dia: fica no índice e volta ao KV na próxima abertura */
        await lerSubs(env).catch(() => {});   /* garante que o índice existe */
        let noIdx = false;
        try { noIdx = (await _hotOp(env, { op: 'item', k: 'subs_idx', id, v: record })).ok; } catch (e) {}
        if (!noIdx) { if (record.soIdx) return json({ error: 'servidor' }, 503, h); }   /* não ficou em nenhum dos dois */
        return json({ ok: true, areas: areas.length }, 200, h);
      }

      if (url.pathname === '/test') {
        const rec = (await env.SIR_KV.get(id, 'json')) || ((await lerSubs(env)).find(([k]) => k === id) || [])[1];
        if (!rec) return json({ error: 'nao inscrito' }, 404, h);
        const v = await getVapid(env);
        const payload = { title: 'SIR · notificações ativas', body: 'Teste: as RAL/REC novas das suas áreas vão chegar assim, mesmo com o app fechado.', data: {} };
        /* Atraso opcional (até 15 s) para dar tempo de sair do app e ver a notificação chegar */
        const delay = Math.min(15, Math.max(0, Number(body.delay) || 0));
        if (delay && ctx) {
          ctx.waitUntil(new Promise(r => setTimeout(r, delay * 1000)).then(() => sendPush(env, v, rec.subscription, payload)).catch(() => {}));
          return json({ ok: true, agendado: delay }, 200, h);
        }
        const st = await sendPush(env, v, rec.subscription, payload);
        return json({ ok: st < 300, status: st }, 200, h);
      }
    }
    return json({ error: 'not found' }, 404, h);
  },
};

/* v252 — rede de segurança: qualquer erro interno volta como JSON legível e COM os cabeçalhos
   de permissão (antes o navegador só mostrava "CORS" e a tela dizia "não foi possível falar com o servidor"). */
export default {
  scheduled: (event, env, ctx) => app.scheduled(event, env, ctx),
  async fetch(req, env, ctx) {
    try { return await app.fetch(req, env, ctx); }
    catch (e) {
      const url = new URL(req.url), msg = String(e && e.message || e).slice(0, 200);
      try { ctx.waitUntil(hotPut(env, 'lasterr_req', { at: Date.now(), rota: url.pathname, msg }).catch(() => {})); } catch (err) {}
      return json({ error: 'servidor' }, 500, cors(env, req, url.pathname));   /* v275: sem detalhe interno na resposta */
    }
  },
};
