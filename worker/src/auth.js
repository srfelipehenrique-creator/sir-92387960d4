/* ══════════════════════════════════════════════════════════════
   SIR — Contas, níveis de acesso e 2 fatores (v104 · v130)
   Níveis: dev (Desenvolvedor) > gerencia > gmaster (Gestor Master, v130) > gestor > coprede (Cop Rede, v149) > apoio (padrão).
   v149: Cop Rede responde ao Gestor em diante; escreve notas em todos os cards de todas as áreas
   (destacadas) e cada nota avisa a área do CF, do Apoio técnico ao Gestor Master.
   v130: cadastro com UMA área de origem e aceite dos termos; aprovação a partir
   do gestor imediato da área; suspensão/banimento pelo superior imediato
   (ou acima); reativação só por Gestor Master, Gerência ou Desenvolvedor.
   - Senha: PBKDF2-SHA256 (100 mil voltas, sal por usuário).
   - 2º fator: código de 6 dígitos do Google/Microsoft Authenticator (TOTP, 30 s).
   - Entrada por convite (link de uso único, 48 h) ou cadastro pendente
     de aprovação. Todo cadastro entra como "apoio" (ou "coprede", se pedir),
     exceto e-mails pré-autorizados — esses entram direto (v149), e do Gestor
     para cima qualquer um pode pré-autorizar, até o nível logo abaixo do seu.
   - O 1º Desenvolvedor se cadastra com a chave de acesso atual do SIR
     (só enquanto não existir nenhum Desenvolvedor).
   - Sessão: 12 h. O token da sessão também vale como chave nas rotas atuais.
   v214: troca de aparelho do autenticador (códigos de recuperação e liberação pelo gestor).
   KV: user:<email> · r2fa:<hash> · inv:<hash> · pre:<email> · sess:<hash> · tent:<email> · audit · auth:dev
   ══════════════════════════════════════════════════════════════ */

import { usoPedir } from './uso.js';   /* v346 */

const enc = new TextEncoder();
const RANK = { apoio: 1, coprede: 2, gestor: 3, gmaster: 4, gerencia: 5, dev: 6 };
const NOME_NIVEL = { apoio: 'Apoio técnico', coprede: 'Cop Rede', gestor: 'Gestor', gmaster: 'Gestor Master', gerencia: 'Gerência', dev: 'Desenvolvedor' };
const NIVEL_ABAIXO = { dev: 'gerencia', gerencia: 'gmaster', gmaster: 'gestor', gestor: 'coprede' };
/* v130: versão dos Termos de Uso e Privacidade (pages/termos.html). Mudou o texto → aumentar aqui. */
const TERMOS_VERSAO = '2026-12-23';   /* v346: estatísticas de uso entraram nos termos */
const TERMOS_ANTERIOR = '2026-12-03.2';   /* telas ainda em cache: cadastra, e o novo aceite é pedido no 1º acesso */
/* 'bloqueado' (até a v129) passa a valer como 'suspenso' */
const statusDe = u => (u && u.status === 'bloqueado') ? 'suspenso' : (u ? u.status : '');
/* v253 — avisos de nota nova (Gestor para cima) e de ticket em VALIDAR (Cop Rede):
   cada pessoa pode desligar cada um ou silenciar tudo até uma hora. */
export const avisosDe = u => {
  const a = (u && u.avisos) || {};
  return { notas: a.notas !== 'off', validar: a.validar !== 'off', equipe: a.equipe !== 'off', silencioAte: a.silencioAte > Date.now() ? a.silencioAte : 0 };
};
/* tipo: 'notas' | 'validar' | 'equipe' (v363: equipe acionada) */
export const avisoLiberado = (u, tipo) => { const a = avisosDe(u); return !!a[tipo] && !a.silencioAte; };
/* v346: só conta o uso de quem aceitou a versão atual dos termos */
export const termosEmDia = u => !!(u && u.termos && u.termos.v === TERMOS_VERSAO);
export async function usuariosAtivos(env) {
  const m = new Map();
  for (const u of await listarUsuarios(env)) if (statusDe(u) === 'ativo' && u.totpAtivo) m.set(u.email, u);
  return m;
}
const SESS_TTL = 12 * 3600;            /* segundos — Apoio técnico / Cop Rede */
const SESS_TTL_GESTOR = 96 * 3600;     /* v250: Gestor para cima fica conectado até 96 h */
const sessTtlDe = u => (u && (RANK[u.nivel] || 0) >= RANK.gestor) ? SESS_TTL_GESTOR : SESS_TTL;
const INV_TTL = 48 * 3600;
const MAX_TENT = 5, BLOQ_S = 15 * 60;  /* 5 erros → 15 min parado */
const SAL_FALSO = '00112233445566778899aabbccddeeff';
const MAX_TENT_IP = 50;                /* v105: 50 erros do mesmo IP (qualquer e-mail) → 15 min parado; alto porque a rede da empresa pode sair por um IP só */
const MAX_IPS = 2;                     /* v105: Apoio técnico / Cop Rede — até 2 aparelhos/redes ao mesmo tempo */
const MAX_IPS_GESTOR = 4;              /* v227: Gestor para cima — até 4 aparelhos/redes ao mesmo tempo */
const maxRedesDe = u => (u && (RANK[u.nivel] || 0) >= RANK.gestor) ? MAX_IPS_GESTOR : MAX_IPS;

const hex = buf => [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
async function sha256Hex(s) { return hex(await crypto.subtle.digest('SHA-256', enc.encode(s))); }
const rand = n => crypto.getRandomValues(new Uint8Array(n));
const b64u = u8 => btoa(String.fromCharCode(...u8)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const normEmail = e => String(e || '').trim().toLowerCase();
/* v142: só e-mails da Claro ou do Gmail */
const DOMINIOS = ['claro.com.br', 'gmail.com', 'gmail.com.br'];
const emailOk = e => /^[^\s@]{1,64}@[^\s@]{1,190}\.[a-z]{2,}$/i.test(e) && DOMINIOS.includes(e.split('@').pop());
const ERRO_DOMINIO = 'Use um e-mail @claro.com.br ou @gmail.com';
const areasOk = a => (Array.isArray(a) ? a : []).map(x => String(x).toUpperCase().trim()).filter(x => /^[A-Z0-9]{2,5}$/.test(x)).slice(0, 40);
const now = () => Date.now();

/* ── Senha ── */
async function pbkdf2(senha, salHex) {
  const key = await crypto.subtle.importKey('raw', enc.encode(senha), 'PBKDF2', false, ['deriveBits']);
  const sal = Uint8Array.from(salHex.match(/../g).map(h => parseInt(h, 16)));
  return hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: sal, iterations: 100000 }, key, 256));
}
function igual(a, b) {   /* comparação em tempo constante */
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  let r = 0; for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}

/* ── TOTP (RFC 6238) ── */
const B32 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
function b32enc(u8) { let bits = 0, v = 0, o = ''; for (const b of u8) { v = (v << 8) | b; bits += 8; while (bits >= 5) { o += B32[(v >>> (bits - 5)) & 31]; bits -= 5; } } if (bits) o += B32[(v << (5 - bits)) & 31]; return o; }
function b32dec(s) { let bits = 0, v = 0; const o = []; for (const c of s.replace(/=+$/, '').toUpperCase()) { const i = B32.indexOf(c); if (i < 0) continue; v = (v << 5) | i; bits += 5; if (bits >= 8) { o.push((v >>> (bits - 8)) & 255); bits -= 8; } } return new Uint8Array(o); }
async function totpCodigo(segredo, passo) {
  const key = await crypto.subtle.importKey('raw', b32dec(segredo), { name: 'HMAC', hash: 'SHA-1' }, false, ['sign']);
  const msg = new ArrayBuffer(8); new DataView(msg).setUint32(4, passo);
  const h = new Uint8Array(await crypto.subtle.sign('HMAC', key, msg));
  const o = h[19] & 15;
  const n = ((h[o] & 127) << 24 | h[o + 1] << 16 | h[o + 2] << 8 | h[o + 3]) % 1000000;
  return String(n).padStart(6, '0');
}
/* Aceita o código atual e o vizinho (±30 s); não deixa o mesmo passo ser usado 2 vezes */
async function totpOk(u, codigo) {
  codigo = String(codigo || '').replace(/\D/g, '');
  if (codigo.length !== 6 || !u.totp) return false;
  const p = Math.floor(now() / 30000);
  for (const d of [0, -1, 1]) {
    if (u.totpUlt && p + d <= u.totpUlt) continue;
    if (igual(await totpCodigo(u.totp, p + d), codigo)) { u.totpUlt = p + d; return true; }
  }
  return false;
}


/* ══ v124 — Dados de login fora do KV ════════════════════════════
   O KV grátis aceita só 1.000 gravações/dia; quando acabava, ninguém
   conseguia entrar. Contas, sessões, convites e tentativas agora ficam no
   Durable Object 'auth' (SQLite). Mesma interface do KV; o que ainda não
   existe lá é lido do KV antigo (migração automática, sem perder contas). */
const _kvStub = env => env.NOTES.get(env.NOTES.idFromName('auth'));
async function _kvDo(env, body) {
  const r = await _kvStub(env).fetch('https://notes/kv', { method: 'POST', body: JSON.stringify(body) });
  if (!r.ok) throw new Error('auth-store ' + r.status);
  return r.json();
}
const _kvCache = new WeakMap();
function KV(env) {
  if (_kvCache.has(env)) return _kvCache.get(env);
  const api = {
    async get(k, type) {
      const j = await _kvDo(env, { op: 'get', k });
      let v;
      if (j.found) { if (j.del) return null; v = j.s; }
      else v = await env.SIR_KV.get(k);
      if (v === null || v === undefined) return null;
      return type === 'json' ? JSON.parse(v) : v;
    },
    async put(k, v, opts) { await _kvDo(env, { op: 'put', k, s: String(v), ttl: (opts && opts.expirationTtl) || 0 }); },
    async delete(k) { await _kvDo(env, { op: 'del', k }); },
    async list(o) {
      const prefix = (o && o.prefix) || '';
      const j = await _kvDo(env, { op: 'list', prefix });
      const nomes = new Set(j.keys), dels = new Set(j.dels);
      let c;
      do {
        const r = await env.SIR_KV.list({ prefix, cursor: c });
        for (const x of r.keys) if (!dels.has(x.name)) nomes.add(x.name);
        c = r.list_complete ? null : r.cursor;
      } while (c);
      return { keys: [...nomes].map(name => ({ name })), list_complete: true };
    }
  };
  _kvCache.set(env, api);
  return api;
}

/* ── Armazenamento ── */
const getU = async (env, e) => { const u = await KV(env).get('user:' + e, 'json'); if (u && u.status === 'bloqueado') u.status = 'suspenso'; return u; };
const putU = (env, u) => KV(env).put('user:' + u.email, JSON.stringify(u));
async function listarUsuarios(env) {
  /* v252: uma chamada só ao armazenamento (antes era 1 por conta: com a equipe crescendo passou
     do limite de 50 subpedidos do plano grátis e login/escala davam erro 500) */
  let j = { items: {} };
  for (let i = 0; i < 5; i++) { j = await _kvDo(env, { op: 'listv', prefix: 'user:' }); if (!j.pend) break; }
  const out = [];
  for (const s of Object.values(j.items || {})) {
    let u; try { u = JSON.parse(s); } catch (e) { continue; }
    if (u) { if (u.status === 'bloqueado') u.status = 'suspenso'; out.push(u); }
  }
  return out;
}
export async function auditar(env, quem, acao, alvo, extra) {
  try {
    const log = (await KV(env).get('audit', 'json')) || [];
    log.unshift({ at: now(), quem, acao, alvo: alvo || '', extra: extra || '' });
    await KV(env).put('audit', JSON.stringify(log.slice(0, 500)));
  } catch (e) {}
}
/* v371: área de origem do Gestor e do Gestor Master, definida só pela Gerência ou pelo Desenvolvedor (rota 'alterar').
   Sem definição, quem cuida de uma área só tem essa como origem */
const areaOrigemDe = u => !['gestor', 'gmaster'].includes(u.nivel) ? '' : u.areaOrigem || ((u.areas || []).length === 1 ? u.areas[0] : '');
const publico = u => ({ areaOrigem: areaOrigemDe(u), email: u.email, nome: u.nome, chamado: u.chamado || '', nomesAnt: u.nomesAnt || [], nivel: u.nivel, nomeNivel: NOME_NIVEL[u.nivel], areas: u.areas || [],
  status: statusDe(u), criado: u.criado, aprovadoPor: u.aprovadoPor || '', ultimoAcesso: u.ultimoAcesso || 0, totpAtivo: !!u.totpAtivo,
  ipsAtivos: ipsAtivos(u).map(mascaraIp), maxRedes: maxRedesDe(u), restricao: u.restricao || null, termos: u.termos || null,
  codigosRecup: (u.recup || []).length, totpTrocado: u.totpTrocado || 0, restrito2fa: restrito2fa(u) ? u.restrito2fa + RESTRITO_MS : 0,
  termosAtualizar: !u.termos || u.termos.v !== TERMOS_VERSAO,
  apoioFavs: Array.isArray(u.apoioFavs) ? u.apoioFavs : null,
  escalaFavs: Array.isArray(u.escalaFavs) ? u.escalaFavs : null,
  avisos: avisosDe(u) });

/* ── Sessão ── */
/* Cria a sessão e mantém a pessoa em até MAX_IPS (ou MAX_IPS_GESTOR de Gestor para cima) redes:
   ao exceder, as sessões do IP usado há mais tempo são encerradas. Devolve { token, encerrados } */
async function criarSessao(env, u, ipReq) {
  const token = 'S1.' + b64u(rand(32)), hTok = await sha256Hex(token), ip = ipReq || '?';
  const lim = now() - sessTtlDe(u) * 1000;
  let ses = (u.sessoes || []).filter(s => s.at > lim);
  const ips = [...new Set(ses.map(s => s.ip))].filter(x => x !== ip);
  const maxIps = maxRedesDe(u);
  const encerrados = [];
  while (ips.length >= maxIps) {
    /* IP com o acesso mais antigo */
    const ultimo = x => Math.max(...ses.filter(s => s.ip === x).map(s => s.at));
    ips.sort((a, b) => ultimo(a) - ultimo(b));
    const sai = ips.shift();
    for (const s of ses.filter(s => s.ip === sai)) await KV(env).delete('sess:' + s.h);
    ses = ses.filter(s => s.ip !== sai);
    encerrados.push(sai);
  }
  ses.push({ h: hTok, ip, at: now() });
  /* guarda as 12 mais novas; as que saem da lista são encerradas também */
  for (const s of ses.slice(0, Math.max(0, ses.length - 12))) await KV(env).delete('sess:' + s.h);
  u.sessoes = ses.slice(-12);
  await KV(env).put('sess:' + hTok, JSON.stringify({ email: u.email, ip, at: now() }), { expirationTtl: sessTtlDe(u) });
  await putU(env, u);
  if (encerrados.length) await auditar(env, u.email, `sessão encerrada (limite de ${maxIps} aparelhos/redes)`, u.email, encerrados.map(mascaraIp).join(', '));
  return { token, encerrados: encerrados.length };
}
const mascaraIp = ip => String(ip).includes(':') ? String(ip).split(':').slice(0, 3).join(':') + ':…' : String(ip).replace(/\.\d+$/, '.x');
const ipsAtivos = u => [...new Set((u.sessoes || []).filter(s => s.at > now() - sessTtlDe(u) * 1000).map(s => s.ip))];
export async function usuarioDaSessao(env, token) {
  if (typeof token !== 'string' || !token.startsWith('S1.')) return null;
  const s = await KV(env).get('sess:' + await sha256Hex(token), 'json');
  if (!s) return null;
  const u = await getU(env, s.email);
  return u && u.status === 'ativo' ? u : null;
}

/* v321: conta ativa pelo e-mail (confere quem baixou a extensão a cada envio) */
export async function contaAtiva(env, email) {
  const u = await getU(env, email);
  return u && u.status === 'ativo' ? u : null;
}

/* ── Regras da tabela de permissões (v130) ──
   - Desenvolvedor e Gerência veem todos.
   - Gestor Master vê Gestores e Apoio das áreas dele (sem áreas = todas).
   - Gestor vê o Apoio das áreas dele.
   - Cada nível só dá (convite, aprovação, promoção) até o nível logo abaixo do seu
     (o Desenvolvedor dá qualquer nível). */
const sobrepoe = (a, b) => (a || []).some(x => (b || []).includes(x));
const vêTodos = u => u.nivel === 'dev' || u.nivel === 'gerencia';
const acima = (quem, alvo) => quem.nivel === 'dev' || RANK[quem.nivel] > RANK[alvo.nivel];
/* Mesma área (Gestor/Gestor Master); Gestor Master sem áreas cuida de todas */
const naArea = (quem, alvo) => vêTodos(quem) || (quem.nivel === 'gmaster' && !(quem.areas || []).length) || sobrepoe(alvo.areas, quem.areas);
function podeVer(quem, alvo) {
  if (alvo.email === quem.email || vêTodos(quem)) return true;
  if (statusDe(alvo) === 'pendente' && RANK[quem.nivel] >= RANK.gestor) return true;   /* v145: pendentes para todo gestor */
  if (quem.nivel === 'gmaster' || quem.nivel === 'gestor') return RANK[alvo.nivel] < RANK[quem.nivel] && naArea(quem, alvo);
  return false;
}
function nivelMax(quem) { return quem.nivel === 'dev' ? 'dev' : (NIVEL_ABAIXO[quem.nivel] || null); }
function podeDarNivel(quem, nivel) { const m = nivelMax(quem); return !!m && !!RANK[nivel] && RANK[nivel] <= RANK[m]; }
/* Promover / rebaixar / trocar áreas: Gerência para cima, sobre quem está abaixo */
function podeGerir(quem, alvo) {
  if (alvo.email === quem.email || RANK[quem.nivel] < RANK.gerencia) return false;
  return acima(quem, alvo) && podeVer(quem, alvo);
}
/* Suspender / banir: o superior imediato (ou qualquer nível acima, na mesma área) */
function podeRestringir(quem, alvo) {
  if (alvo.email === quem.email || statusDe(alvo) === 'pendente') return false;
  return acima(quem, alvo) && podeVer(quem, alvo);
}
/* Reativar quem foi suspenso ou banido: só Gestor Master, Gerência ou Desenvolvedor acima da pessoa */
function podeReativar(quem, alvo) {
  if (!['suspenso', 'banido'].includes(statusDe(alvo))) return false;
  return RANK[quem.nivel] >= RANK.gmaster && podeRestringir(quem, alvo);
}
/* Aprovar cadastro (v145): qualquer Gestor para cima, de qualquer área, até o nível logo abaixo do seu */
function podeAprovar(quem, alvo) {
  if (statusDe(alvo) !== 'pendente' || alvo.email === quem.email) return false;
  return RANK[quem.nivel] >= RANK.gestor && RANK[alvo.nivel] <= RANK[nivelMax(quem)];
}
/* Áreas que alguém pode dar: Gestor e Gestor Master (com áreas), só as deles */
const areasPermitidas = (quem, areas) => (vêTodos(quem) || (quem.nivel === 'gmaster' && !(quem.areas || []).length)) ? areas : areas.filter(a => (quem.areas || []).includes(a));
/* Troca só as áreas que quem altera enxerga; as outras áreas da pessoa ficam como estão */
function mesclarAreas(quem, atuais, novas) {
  const permitidas = areasPermitidas(quem, novas);
  if (areasPermitidas(quem, ['*']).length) return permitidas;   /* vê todas as áreas */
  const fora = (atuais || []).filter(a => !(quem.areas || []).includes(a));
  return [...new Set([...fora, ...permitidas])];
}
async function encerrarSessoes(env, u, manterHash) {
  for (const x of u.sessoes || []) { if (x.h !== manterHash) { try { await KV(env).delete('sess:' + x.h); } catch (e) {} } }
  u.sessoes = (u.sessoes || []).filter(x => x.h === manterHash);
}

/* ══ v214 — Troca de aparelho do autenticador ══════════════════════
   - Com o aparelho antigo: logado, confirma senha + código atual, lê o QR novo e
     confirma um código do aparelho novo. O antigo deixa de valer na mesma hora.
   - Sem o aparelho antigo: código de recuperação (8, uso único, gerados na conta)
     ou código de troca liberado por Gestor Master, Gerência ou Desenvolvedor
     (uso único, 30 min). Depois da troca pelo gestor, 24 h sem ações de administração.
   - Toda troca encerra as outras sessões, fica no registro e avisa a pessoa. */
const TROCA_TTL = 10 * 60000;           /* QR novo vale 10 min para ser confirmado */
const R2FA_TTL = 30 * 60;               /* código de troca do gestor: 30 min */
const RESTRITO_MS = 24 * 3600000;       /* 24 h sem administração após troca liberada pelo gestor */
const N_RECUP = 8;
const _b32Grupo = (tam, g) => b32enc(rand(10)).slice(0, tam).replace(new RegExp(`(.{${g}})(?=.)`, 'g'), '$1-');
const _normCod = c => String(c || '').toUpperCase().replace(/[^A-Z2-7]/g, '');
const hashCod = async c => sha256Hex('cod2fa:' + _normCod(c));
const otpauthDe = (email, s) => `otpauth://totp/SIR:${encodeURIComponent(email)}?secret=${s}&issuer=SIR&digits=6&period=30`;
async function novosCodigosRecup(u) {
  const cods = Array.from({ length: N_RECUP }, () => _b32Grupo(10, 5));
  u.recup = await Promise.all(cods.map(hashCod));
  u.recupAt = now();
  return cods;
}
/* Gestor Master, Gerência ou Desenvolvedor acima da pessoa, com conta ativa */
function podeResetar2fa(quem, alvo) {
  return statusDe(alvo) === 'ativo' && !!alvo.totpAtivo && RANK[quem.nivel] >= RANK.gmaster && podeRestringir(quem, alvo);
}
/* v229 — Gerência ou Desenvolvedor acima da pessoa (não banida) pode zerar o cadastro para recadastro */
function podeZerarCadastro(quem, alvo) {
  return !!alvo && alvo.email !== quem.email && statusDe(alvo) !== 'banido'
    && RANK[quem.nivel] >= RANK.gerencia && acima(quem, alvo);
}
const restrito2fa = u => !!u.restrito2fa && now() - u.restrito2fa < RESTRITO_MS;
/* Aplica o autenticador novo: segredo trocado, códigos antigos sem valor, outras sessões encerradas */
async function aplicarTroca(env, u, manterHash, ult) {
  u.totp = u.totpNovo.s; u.totpUlt = ult || 0;   /* o código usado na confirmação não vale de novo */ u.totpNovo = null; u.totpTrocado = now();
  await encerrarSessoes(env, u, manterHash || null);
}

/* ── Respostas ── */
function resp(h) { return (obj, st = 200) => new Response(JSON.stringify(obj), { status: st, headers: { ...h, 'Content-Type': 'application/json' } }); }

async function _conta(env, k, ok) {
  if (ok) { await KV(env).delete(k); return; }
  const t = (await KV(env).get(k, 'json')) || { n: 0 };
  t.n++; t.at = now();
  await KV(env).put(k, JSON.stringify(t), { expirationTtl: BLOQ_S });
}
async function tentativa(env, email, ok, ip) {
  try {   /* v124: contador nunca derruba o login */
    await _conta(env, 'tent:' + email, ok);
    if (ip && !ok) await _conta(env, 'tentip:' + ip, false);   /* o contador do IP só zera sozinho (15 min) */
  } catch (e) {}
}
async function bloqueado(env, email, ip) {
  const t = await KV(env).get('tent:' + email, 'json');
  if (t && t.n >= MAX_TENT) return true;
  if (!ip) return false;
  const ti = await KV(env).get('tentip:' + ip, 'json');
  return !!(ti && ti.n >= MAX_TENT_IP);
}

/* v130 — Suspender / banir (superior imediato ou acima) · Reativar (Gestor Master, Gerência ou Desenvolvedor) */
async function rotaSituacao(env, J, eu, b) {
    const alvo = await getU(env, normEmail(b.email));
    let acao = String(b.acao || '');
    if (acao === 'bloquear') acao = 'suspender';            /* telas antigas */
    if (acao === 'desbloquear') acao = 'reativar';
    if (!alvo || !['suspender', 'banir', 'reativar'].includes(acao)) return J({ error: 'permissao' }, 403);
    if (acao === 'reativar' ? !podeReativar(eu, alvo) : !podeRestringir(eu, alvo)) return J({ error: 'permissao' }, 403);
    if (acao === 'suspender' && statusDe(alvo) === 'banido') return J({ error: 'Esta pessoa já está banida' }, 400);
    if (alvo.nivel === 'dev' && acao !== 'reativar') {
      const devs = (await listarUsuarios(env)).filter(u => u.nivel === 'dev' && u.status === 'ativo' && u.email !== alvo.email);
      if (!devs.length) return J({ error: 'Precisa ficar pelo menos um Desenvolvedor' }, 400);
    }
    const motivo = String(b.motivo || '').trim().replace(/\s+/g, ' ').slice(0, 200);
    if (acao === 'reativar') { alvo.status = 'ativo'; alvo.restricao = null; }
    else {
      alvo.status = acao === 'banir' ? 'banido' : 'suspenso';
      alvo.restricao = { tipo: alvo.status, por: eu.email, at: now(), motivo };
      await encerrarSessoes(env, alvo, null);
    }
    await putU(env, alvo);
    await auditar(env, eu.email, acao === 'reativar' ? 'reativou' : acao === 'banir' ? 'baniu' : 'suspendeu', alvo.email, motivo);
    return J({ ok: true });
  }

/* ══════════════════════ Rotas /auth/* ══════════════════════ */
/* v132 — e-mails de quem pode aprovar um cadastro pendente (gestor imediato da área e acima) */
/* v149 — e-mails de quem recebe o aviso da nota do Cop Rede: contas ativas da área do CF,
   do Apoio técnico ao Gestor Master (Gestor Master sem áreas cuida de todas) */
export async function equipeDaArea(env, cf) {
  const alvoNiv = ['apoio', 'gestor', 'gmaster'];
  return (await listarUsuarios(env)).filter(u => statusDe(u) === 'ativo' && u.totpAtivo && alvoNiv.includes(u.nivel)
    && ((u.areas || []).includes(cf) || (u.nivel === 'gmaster' && !(u.areas || []).length))).map(u => u.email);
}
/* v230 — Gestores ativos (Gestor para cima) disponíveis para vínculo de técnicos na Escala */
export async function gestoresEscala(env) {
  return (await listarUsuarios(env))
    .filter(u => statusDe(u) === 'ativo' && u.totpAtivo && (RANK[u.nivel] || 0) >= RANK.gestor)
    .map(u => ({
      email: u.email,
      nome: u.chamado || u.nome || u.email,
      nivel: u.nivel,
      nomeNivel: NOME_NIVEL[u.nivel] || u.nivel,
      areas: Array.isArray(u.areas) ? u.areas : []
    }))
    .sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
}
export const nomeNivel = n => NOME_NIVEL[n] || '';
/* v149 — entrada direta só até Gestor: não há confirmação de posse do e-mail, então
   Gestor Master, Gerência e Desenvolvedor reservados continuam passando por Pendentes */
const preDireto = pre => !!pre && RANK[pre.nivel] <= RANK.gestor;
/* Pré-autorização que esta pessoa enxerga/remove: a dela, ou de nível que ela pode dar nas áreas dela */
const vêPre = (eu, p) => vêTodos(eu) || p.por === eu.email || (podeDarNivel(eu, p.nivel)
  && ((eu.nivel === 'gmaster' && !(eu.areas || []).length) || sobrepoe(p.areas, eu.areas)));
/* v149 — cadastro pendente cujo e-mail está pré-autorizado: libera com o nível e as áreas reservados */
async function liberarPre(env, u) {
  const pre = await KV(env).get('pre:' + u.email, 'json');
  if (!pre || !RANK[pre.nivel] || !preDireto(pre)) return false;
  u.nivel = pre.nivel; if (pre.areas && pre.areas.length) u.areas = pre.areas;
  u.status = 'ativo'; u.origem = 'pre-autorizado'; u.aprovadoPor = pre.por || '';
  await auditar(env, pre.por || '', 'liberou (pré-autorizado)', u.email, NOME_NIVEL[u.nivel]);
  return true;
}
export async function aprovadoresDe(env, alvo) {
  return (await listarUsuarios(env)).filter(u => u.status === 'ativo' && u.totpAtivo && podeAprovar(u, alvo)).map(u => u.email);
}
/* Quantos cadastros esperam a aprovação desta pessoa */
async function contarPendentes(env, eu) {
  if (RANK[eu.nivel] < RANK.gestor) return 0;
  return (await listarUsuarios(env)).filter(u => u.totpAtivo && podeAprovar(eu, u)).length;
}

/* v145 — "Acompanhar meu cadastro": código entregue a quem está pendente (depois de senha + autenticador).
   Serve para consultar a resposta e para receber a notificação quando aprovarem. */
export async function acompanhamentoValido(env, chave) {
  const m = /^acomp:([^:]+):(.+)$/.exec(String(chave || ''));
  if (!m) return null;
  const u = await getU(env, normEmail(m[1]));
  if (!u || !u.acompanhar || !igual(await sha256Hex(m[2]), u.acompanhar)) return null;
  return u;
}
async function novoAcompanhamento(env, u) {
  const t = b64u(rand(18)); u.acompanhar = await sha256Hex(t); await putU(env, u);
  return 'acomp:' + u.email + ':' + t;
}

export async function rotasAuth(req, env, h, url, chaveValida, ip, aoPendente, aoDecidir) {
  const J = resp(h);
  ip = String(ip || '').slice(0, 64);
  if (req.method !== 'POST') return J({ error: 'metodo' }, 405);
  let b; try { b = await req.json(); } catch (e) { return J({ error: 'json' }, 400); }
  const rota = url.pathname.slice('/auth/'.length);

  /* ── Cadastro (passo 1): cria a conta e devolve o segredo do autenticador ── */
  if (rota === 'cadastro') {
    /* v275: proteção contra robôs — no máximo 6 cadastros começados por IP a cada hora */
    if (ip) {
      const kc = 'cadip:' + ip, c = (await KV(env).get(kc, 'json')) || { n: 0 };
      if (c.n >= 6) return J({ error: 'Muitos cadastros a partir desta rede. Tente de novo em 1 hora.' }, 429);
      c.n++; await KV(env).put(kc, JSON.stringify(c), { expirationTtl: 3600 });
    }
    const email = normEmail(b.email), nome = String(b.nome || '').trim().slice(0, 60), senha = String(b.senha || '');
    if (!emailOk(email)) return J({ error: ERRO_DOMINIO }, 400);
    if (nome.length < 3) return J({ error: 'Informe seu nome' }, 400);
    if (senha.length < 10) return J({ error: 'A senha precisa ter pelo menos 10 caracteres' }, 400);
    if (senha.length > 200) return J({ error: 'Senha longa demais' }, 400);
    const ja = await getU(env, email);
    if (ja && ja.totpAtivo) return J({ error: 'Não foi possível concluir o cadastro com este e-mail. Se você já tem acesso, use a aba Entrar.' }, 409);
    /* Cadastro começado e não terminado: só quem começou (com o código do passo 1) refaz antes de 30 min */
    if (ja && !ja.totpAtivo && now() - (ja.criado || 0) < 30 * 60000 && !(b.regToken && ja.regToken && igual(await sha256Hex(String(b.regToken)), ja.regToken)))
      return J({ error: 'Já há um cadastro em andamento com este e-mail. Tente de novo em 30 minutos.' }, 409);

    /* v130: termos aceitos (obrigatório) e UMA área de origem */
    /* Tela antiga (principal até o próximo "publique"): manda 'areas' e nada de termos →
       fica só a 1ª área e o aceite é pedido no 1º login da versão nova */
    const telaAntiga = b.termos === undefined && b.area === undefined && Array.isArray(b.areas);
    if (!telaAntiga && b.termos !== TERMOS_VERSAO && b.termos !== TERMOS_ANTERIOR) return J({ error: 'Leia e aceite os Termos de Uso e Privacidade para continuar' }, 400);
    const areasPedidas = areasOk(b.area ? [b.area] : b.areas).slice(0, telaAntiga ? 1 : 40);
    if (areasPedidas.length > 1) return J({ error: 'Escolha só uma área de origem' }, 400);
    /* v149: quem é do COP REDE pede esse perfil no cadastro; entra pendente e um Gestor (ou acima) aprova */
    let nivel = b.perfil === 'coprede' ? 'coprede' : 'apoio', status = 'pendente', areas = areasPedidas, origem = 'cadastro', por = '';
    /* Convite */
    if (b.convite) {
      const k = 'inv:' + await sha256Hex(String(b.convite));
      const inv = await KV(env).get(k, 'json');
      if (!inv) return J({ error: 'Convite inválido ou vencido' }, 400);
      if (inv.email && inv.email !== email) return J({ error: 'Este convite foi feito para outro e-mail' }, 400);
      nivel = inv.nivel; areas = inv.areas.length ? inv.areas : areas; status = 'ativo'; origem = 'convite'; por = inv.por;
      await KV(env).delete(k);   /* uso único */
    } else {
      const pre = await KV(env).get('pre:' + email, 'json');
      /* Pré-autorizado: o nível reservado já vem marcado, mas a entrada ainda passa por aprovação
         (ninguém consegue tomar o lugar de outra pessoa só sabendo o e-mail dela) */
      /* v149: pré-autorizado entra direto (sem passar por Pendentes), a pedido do Desenvolvedor */
      if (pre) { nivel = pre.nivel; if (pre.areas && pre.areas.length) areas = pre.areas; origem = 'pre-autorizado'; por = pre.por; if (preDireto(pre)) status = 'ativo'; }
    }
    /* Refazendo um cadastro que não terminou: mantém o que convite/pré-autorização já deram */
    if (ja && !ja.totpAtivo && ja.status === 'ativo' && origem === 'cadastro') { nivel = ja.nivel; status = ja.status; areas = ja.areas; origem = ja.origem; por = ja.aprovadoPor || ''; }
    /* v142: o cadastro do 1º Desenvolvedor pela chave foi retirado (o Desenvolvedor já tem conta) */
    if (origem === 'cadastro' && status === 'pendente' && areas.length !== 1) return J({ error: 'Escolha a sua área de origem' }, 400);
    const sal = hex(rand(16)), regToken = b64u(rand(18));
    /* Só o necessário para o painel funcionar: nome, e-mail, nível, área, senha cifrada, 2º fator e o aceite dos termos */
    const u = { email, nome, nivel, areas, status, origem, aprovadoPor: status === 'ativo' ? por : '', termos: telaAntiga ? null : { v: b.termos, at: now() },
      sal, senha: await pbkdf2(senha, sal), totp: b32enc(rand(20)), totpAtivo: false, criado: now(), regToken: await sha256Hex(regToken) };
    if (ja && ja.areaOrigem) u.areaOrigem = ja.areaOrigem;
    await putU(env, u);
    return J({ ok: true, regToken, segredo: u.totp, otpauth: `otpauth://totp/SIR:${encodeURIComponent(email)}?secret=${u.totp}&issuer=SIR&digits=6&period=30` });
  }

  /* ── Cadastro (passo 2): confirma o 1º código do autenticador ── */
  if (rota === 'confirmar') {
    const email = normEmail(b.email);
    if (await bloqueado(env, email, ip)) return J({ error: 'Muitas tentativas. Aguarde 15 minutos.' }, 429);
    const u = await getU(env, email);
    const hs = await pbkdf2(String(b.senha || ''), u ? u.sal : SAL_FALSO);
    if (!u || u.totpAtivo || !igual(hs, u.senha)) { await tentativa(env, email, false, ip); return J({ error: 'Dados não conferem' }, 403); }
    if (!(await totpOk(u, b.codigo))) { await tentativa(env, email, false, ip); return J({ error: 'Código incorreto. Confira o horário do celular e tente o código novo.' }, 403); }
    u.totpAtivo = true;
    const codigos = await novosCodigosRecup(u);   /* v214: códigos de recuperação (troca de aparelho) */
    if (u.status === 'pendente') await liberarPre(env, u);   /* v149: pré-autorizado depois de começar o cadastro */
    await putU(env, u); await tentativa(env, email, true, ip);
    if (u.origem === 'pre-autorizado' || u.origem === 'convite') await KV(env).delete('pre:' + email);   /* usada: sai da lista */
    if (u.origem === 'primeiro-dev') await KV(env).put('auth:dev', email);
    await auditar(env, email, 'cadastro', email, `${u.origem} · ${NOME_NIVEL[u.nivel]} · ${u.status}`);
    if (u.status !== 'ativo') {
      /* v132: avisa quem pode aprovar (notificação no celular/PC) — falha aqui não atrapalha o cadastro */
      if (typeof aoPendente === 'function') { try { await aoPendente(u); } catch (e) {} }
      return J({ ok: true, pendente: true, codigos, ...(u.status === 'pendente' ? { acompanhar: await novoAcompanhamento(env, u) } : {}) });
    }
    u.ultimoAcesso = now();
    const ss = await criarSessao(env, u, ip);
    return J({ ok: true, token: ss.token, encerrados: ss.encerrados, usuario: publico(u), expira: now() + sessTtlDe(u) * 1000, codigos });
  }

  /* ── Entrar ── */
  /* v124 — Esqueci a senha: e-mail + código do app autenticador + senha nova.
     Encerra todas as sessões abertas da conta. Mesmo limite de tentativas do login. */
  if (rota === 'recuperar') {
    const email = normEmail(b.email), nova = String(b.novaSenha || '');
    if (await bloqueado(env, email, ip)) return J({ error: 'Muitas tentativas. Aguarde 15 minutos.' }, 429);
    if (nova.length < 10) return J({ error: 'A senha nova precisa ter pelo menos 10 caracteres' }, 400);
    if (nova.length > 200) return J({ error: 'Senha longa demais' }, 400);
    const u = await getU(env, email);
    if (!u || !u.totpAtivo || !(await totpOk(u, b.codigo))) { await tentativa(env, email, false, ip); return J({ error: 'E-mail ou código do autenticador não conferem' }, 403); }
    if (u.status === 'suspenso' || u.status === 'banido') return J({ error: u.status === 'banido' ? 'Acesso banido. Fale com seu gestor.' : 'Acesso suspenso. Fale com seu gestor.' }, 403);
    u.sal = hex(rand(16));
    u.senha = await pbkdf2(nova, u.sal);
    for (const x of u.sessoes || []) { try { await KV(env).delete('sess:' + x.h); } catch (e) {} }
    u.sessoes = [];
    await putU(env, u);
    await tentativa(env, email, true, ip);
    await auditar(env, email, 'redefiniu a senha (autenticador)', email);
    return J({ ok: true });
  }

  if (rota === 'entrar') {
    const email = normEmail(b.email);
    if (await bloqueado(env, email, ip)) return J({ error: 'Muitas tentativas. Aguarde 15 minutos.' }, 429);
    if (String(b.senha || '').length > 200) return J({ error: 'E-mail ou senha incorretos' }, 403);
    const u = await getU(env, email);
    const hs = await pbkdf2(String(b.senha || ''), u ? u.sal : SAL_FALSO);   /* mesmo tempo com ou sem conta */
    const senhaOk = !!u && igual(hs, u.senha);
    if (!senhaOk) { await tentativa(env, email, false, ip); return J({ error: 'E-mail ou senha incorretos' }, 403); }
    if (!u.totpAtivo) return J({ error: 'Cadastro incompleto: refaça o cadastro para ativar o autenticador.' }, 403);
    if (!(await totpOk(u, b.codigo))) { await tentativa(env, email, false, ip); return J({ error: 'Código do autenticador incorreto' }, 403); }
    await tentativa(env, email, true, ip);
    await putU(env, u);   /* guarda o último código usado */
    if (u.status === 'pendente' && await liberarPre(env, u)) { await putU(env, u); await KV(env).delete('pre:' + email); }   /* v149 */
    if (u.status === 'pendente') return J({ ok: true, pendente: true, acompanhar: await novoAcompanhamento(env, u) });
    if (u.status !== 'ativo') return J({ error: u.status === 'banido' ? 'Acesso banido. Fale com seu gestor.' : 'Acesso suspenso. Fale com seu gestor.' }, 403);
    u.ultimoAcesso = now();
    await auditar(env, email, 'entrou', email);
    if (termosEmDia(u)) { try { await usoPedir(env, { op: 'somar', em: email, d: { l: 1 } }); } catch (e) {} }   /* v346: a estatística nunca impede o login */
    const ss = await criarSessao(env, u, ip);
    return J({ ok: true, token: ss.token, encerrados: ss.encerrados, usuario: publico(u), expira: now() + sessTtlDe(u) * 1000 });
  }

  /* v145 — situação do cadastro (pendente / aprovado / recusado) pelo código de acompanhamento */
  if (rota === 'meu-cadastro') {
    /* o código é conferido em todos os casos; sem código válido a resposta é sempre a mesma
       (não revela se o e-mail existe), e erros contam no limite de tentativas */
    const chave = String(b.acompanhar || '');
    const m = /^acomp:([^:]+):(.+)$/.exec(chave);
    const generico = () => J({ ok: true, situacao: 'desconhecido' });
    if (!m) return generico();
    const email = normEmail(m[1]);
    if (await bloqueado(env, email, ip)) return J({ error: 'Muitas tentativas. Aguarde 15 minutos.' }, 429);
    const h = await sha256Hex(m[2]);
    const u = await getU(env, email);
    if (u && u.status === 'pendente' && u.acompanhar && igual(h, u.acompanhar)) return J({ ok: true, situacao: 'pendente' });
    if (u && u.status === 'ativo' && u.acompanharDecidido && igual(h, u.acompanharDecidido)) return J({ ok: true, situacao: 'aprovado' });
    const rec = await KV(env).get('recusado:' + email, 'json');
    if (rec && rec.h && igual(h, rec.h) && now() - rec.at < 30 * 86400000) return J({ ok: true, situacao: 'recusado' });
    await tentativa(env, email, false, ip);
    return generico();
  }

  /* v214 — Perdi o aparelho do autenticador (passo 1): e-mail + senha + código de recuperação
     ou código de troca liberado pelo gestor → QR novo (ainda não vale). Nada é gasto aqui. */
  if (rota === 'trocar-2fa-sem') {
    const email = normEmail(b.email), cod = _normCod(b.codigoTroca);
    if (await bloqueado(env, email, ip)) return J({ error: 'Muitas tentativas. Aguarde 15 minutos.' }, 429);
    if (String(b.senha || '').length > 200) return J({ error: 'Dados não conferem' }, 403);
    const u = await getU(env, email);
    const hs = await pbkdf2(String(b.senha || ''), u ? u.sal : SAL_FALSO);
    const falha = async () => { await tentativa(env, email, false, ip); return J({ error: 'E-mail, senha ou código não conferem' }, 403); };
    if (!u || !igual(hs, u.senha) || !u.totpAtivo || cod.length < 10) return falha();
    const h = await hashCod(cod);
    let via = '';
    if ((u.recup || []).some(x => igual(x, h))) via = 'recuperacao';
    else { const r = await KV(env).get('r2fa:' + h, 'json'); if (r && r.email === email && u.reset2fa && igual(u.reset2fa, h)) via = 'gestor'; }
    if (!via) return falha();
    if (statusDe(u) !== 'ativo') return J({ error: u.status === 'banido' ? 'Acesso banido. Fale com seu gestor.' : u.status === 'pendente' ? 'Cadastro ainda pendente de aprovação.' : 'Acesso suspenso. Fale com seu gestor.' }, 403);
    const tok = b64u(rand(18));
    u.totpNovo = { s: b32enc(rand(20)), at: now(), tok: await sha256Hex(tok), via, cod: h };
    await putU(env, u);
    return J({ ok: true, trocaTok: tok, segredo: u.totpNovo.s, otpauth: otpauthDe(email, u.totpNovo.s), via });
  }
  /* Passo 2: confirma o código do aparelho novo; o código usado é gasto e a pessoa entra */
  if (rota === 'trocar-2fa-sem-confirmar') {
    const email = normEmail(b.email);
    if (await bloqueado(env, email, ip)) return J({ error: 'Muitas tentativas. Aguarde 15 minutos.' }, 429);
    const u = await getU(env, email);
    const n = u && u.totpNovo;
    if (!n || !['recuperacao', 'gestor'].includes(n.via) || now() - n.at > TROCA_TTL || !igual(await sha256Hex(String(b.trocaTok || '')), n.tok)) { await tentativa(env, email, false, ip); return J({ error: 'A troca venceu. Comece de novo.' }, 403); }
    const novo = { totp: n.s };
    if (!(await totpOk(novo, b.codigo))) { await tentativa(env, email, false, ip); return J({ error: 'Código incorreto. Use o código do app no aparelho NOVO.' }, 403); }
    /* gasta o código (confere de novo: pode ter sido usado em outra aba) */
    if (n.via === 'recuperacao') {
      if (!(u.recup || []).some(x => igual(x, n.cod))) return J({ error: 'Este código de recuperação já foi usado' }, 403);
      u.recup = u.recup.filter(x => !igual(x, n.cod));
    } else {
      if (!u.reset2fa || !igual(u.reset2fa, n.cod) || !(await KV(env).get('r2fa:' + n.cod))) return J({ error: 'O código de troca venceu. Peça outro ao seu gestor.' }, 403);
      await KV(env).delete('r2fa:' + n.cod); u.reset2fa = null; u.restrito2fa = now();
      u.recup = [];   /* o aparelho perdido pode ter os códigos guardados: deixam de valer */
    }
    if (statusDe(u) !== 'ativo') return J({ error: 'Acesso suspenso. Fale com seu gestor.' }, 403);
    const via = n.via;
    await aplicarTroca(env, u, null, novo.totpUlt);
    await tentativa(env, email, true, ip);
    u.ultimoAcesso = now();
    await auditar(env, email, via === 'gestor' ? 'trocou o autenticador (liberado pelo gestor)' : 'trocou o autenticador (código de recuperação)', email, `restam ${(u.recup || []).length} códigos`);
    if (typeof aoDecidir === 'function') { try { await aoDecidir(u, 'autenticador'); } catch (e) {} }
    const ss = await criarSessao(env, u, ip);
    return J({ ok: true, token: ss.token, encerrados: ss.encerrados, usuario: publico(u), expira: now() + sessTtlDe(u) * 1000, restamCodigos: (u.recup || []).length, restrito: via === 'gestor' });
  }

  /* v214 — quem ainda está pendente (sem acesso a Minha conta) gera códigos novos:
     e-mail + senha + código do app. Os anteriores deixam de valer. */
  if (rota === 'codigos-pendente') {
    const email = normEmail(b.email);
    if (await bloqueado(env, email, ip)) return J({ error: 'Muitas tentativas. Aguarde 15 minutos.' }, 429);
    if (String(b.senha || '').length > 200) return J({ error: 'Dados não conferem' }, 403);
    const u = await getU(env, email);
    const hs = await pbkdf2(String(b.senha || ''), u ? u.sal : SAL_FALSO);
    if (!u || !igual(hs, u.senha) || !u.totpAtivo || !(await totpOk(u, b.codigo))) { await tentativa(env, email, false, ip); return J({ error: 'E-mail, senha ou código não conferem' }, 403); }
    await tentativa(env, email, true, ip);
    if (statusDe(u) !== 'pendente') { await putU(env, u); return J({ error: 'Seu acesso já está liberado: gere os códigos em Minha conta → Autenticador.' }, 409); }
    const codigos = await novosCodigosRecup(u);
    await putU(env, u);
    await auditar(env, email, 'gerou códigos de recuperação (pendente)', email);
    return J({ ok: true, codigos });
  }

  /* Daqui para baixo: precisa de sessão */
  const eu = await usuarioDaSessao(env, b.token);
  if (!eu) return J({ error: 'sessao' }, 401);

  /* v214 — 24 h depois de uma troca liberada pelo gestor: sem ações de administração */
  if (restrito2fa(eu) && ['aprovar', 'recusar', 'alterar', 'situacao', 'convidar', 'pre-autorizar', 'remover-pre', 'reset-2fa', 'zerar-cadastro'].includes(rota))
    return J({ error: 'Por segurança, ações de administração ficam bloqueadas por 24 h depois que o autenticador é trocado com ajuda do gestor. Liberado em ' + new Date(eu.restrito2fa + RESTRITO_MS).toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' }) + '.' }, 403);

  /* v214 — Trocar o autenticador com o aparelho antigo em mãos (passo 1): senha + código atual → QR novo */
  if (rota === 'eu-2fa-trocar') {
    if (await bloqueado(env, eu.email, ip)) return J({ error: 'Muitas tentativas. Aguarde 15 minutos.' }, 429);
    const hs = await pbkdf2(String(b.senha || '').slice(0, 200), eu.sal);
    if (!igual(hs, eu.senha) || !(await totpOk(eu, b.codigo))) { await tentativa(env, eu.email, false, ip); return J({ error: 'Senha ou código do autenticador atual não conferem' }, 403); }
    await tentativa(env, eu.email, true, ip);
    eu.totpNovo = { s: b32enc(rand(20)), at: now(), via: 'logado' };
    await putU(env, eu);
    return J({ ok: true, segredo: eu.totpNovo.s, otpauth: otpauthDe(eu.email, eu.totpNovo.s) });
  }
  /* Passo 2: código do aparelho novo → troca feita; outras sessões encerradas */
  if (rota === 'eu-2fa-confirmar') {
    if (await bloqueado(env, eu.email, ip)) return J({ error: 'Muitas tentativas. Aguarde 15 minutos.' }, 429);
    const n = eu.totpNovo;
    if (!n || n.via !== 'logado' || now() - n.at > TROCA_TTL) return J({ error: 'A troca venceu (10 min). Comece de novo.' }, 403);
    const novo = { totp: n.s };
    if (!(await totpOk(novo, b.codigo))) { await tentativa(env, eu.email, false, ip); return J({ error: 'Código incorreto. Use o código do app no aparelho NOVO.' }, 403); }
    await tentativa(env, eu.email, true, ip);
    await aplicarTroca(env, eu, await sha256Hex(b.token), novo.totpUlt);
    await putU(env, eu);
    await auditar(env, eu.email, 'trocou o autenticador (aparelho antigo)', eu.email);
    if (typeof aoDecidir === 'function') { try { await aoDecidir(eu, 'autenticador'); } catch (e) {} }
    return J({ ok: true, usuario: publico(eu) });
  }
  /* Códigos de recuperação: gerar de novo invalida os anteriores (pede o código atual) */
  if (rota === 'eu-2fa-codigos') {
    if (await bloqueado(env, eu.email, ip)) return J({ error: 'Muitas tentativas. Aguarde 15 minutos.' }, 429);
    if (!(await totpOk(eu, b.codigo))) { await tentativa(env, eu.email, false, ip); return J({ error: 'Código do autenticador incorreto' }, 403); }
    await tentativa(env, eu.email, true, ip);
    const codigos = await novosCodigosRecup(eu);
    await putU(env, eu);
    await auditar(env, eu.email, 'gerou códigos de recuperação', eu.email);
    return J({ ok: true, codigos, usuario: publico(eu) });
  }
  /* Gestor Master, Gerência ou Desenvolvedor libera a troca para quem perdeu o aparelho */
  if (rota === 'reset-2fa') {
    const alvo = await getU(env, normEmail(b.email));
    if (!alvo || !podeResetar2fa(eu, alvo)) return J({ error: 'permissao' }, 403);
    /* sessão roubada não basta: quem libera confirma com o próprio autenticador */
    if (await bloqueado(env, eu.email, ip)) return J({ error: 'Muitas tentativas. Aguarde 15 minutos.' }, 429);
    if (!(await totpOk(eu, b.codigo))) { await tentativa(env, eu.email, false, ip); return J({ error: 'Código do seu autenticador incorreto' }, 403); }
    await tentativa(env, eu.email, true, ip);
    if (alvo.reset2fa) await KV(env).delete('r2fa:' + alvo.reset2fa);   /* só 1 código valendo */
    const codigo = _b32Grupo(12, 4);
    const h = await hashCod(codigo);
    await KV(env).put('r2fa:' + h, JSON.stringify({ email: alvo.email, por: eu.email, at: now() }), { expirationTtl: R2FA_TTL });
    alvo.reset2fa = h; await putU(env, alvo);
    const motivo = String(b.motivo || '').trim().replace(/\s+/g, ' ').slice(0, 200);
    await auditar(env, eu.email, 'liberou troca do autenticador', alvo.email, motivo);
    return J({ ok: true, codigo, validade: now() + R2FA_TTL * 1000 });
  }

  /* v229 — Gerência ou Desenvolvedor zera o cadastro antigo (sem banir) e gera link de recadastro */
  if (rota === 'zerar-cadastro') {
    const alvo = await getU(env, normEmail(b.email));
    if (!alvo || !podeZerarCadastro(eu, alvo)) return J({ error: 'permissao' }, 403);
    if (alvo.nivel === 'dev') {
      const devs = (await listarUsuarios(env)).filter(u => u.nivel === 'dev' && u.status === 'ativo' && u.email !== alvo.email);
      if (!devs.length) return J({ error: 'Precisa ficar pelo menos um Desenvolvedor' }, 400);
    }
    if (await bloqueado(env, eu.email, ip)) return J({ error: 'Muitas tentativas. Aguarde 15 minutos.' }, 429);
    if (!(await totpOk(eu, b.codigo))) { await tentativa(env, eu.email, false, ip); return J({ error: 'Código do seu autenticador incorreto' }, 403); }
    await tentativa(env, eu.email, true, ip);

    await encerrarSessoes(env, alvo, null);
    if (alvo.reset2fa) await KV(env).delete('r2fa:' + alvo.reset2fa);
    await KV(env).delete('tent:' + alvo.email);
    await KV(env).delete('recusado:' + alvo.email);
    await KV(env).delete('user:' + alvo.email);

    const convite = b64u(rand(18));
    const areasAlvo = Array.isArray(alvo.areas) ? alvo.areas : [];
    await KV(env).put('inv:' + await sha256Hex(convite), JSON.stringify({
      nivel: alvo.nivel, areas: areasAlvo, email: alvo.email, por: eu.email, at: now()
    }), { expirationTtl: INV_TTL });
    if (RANK[alvo.nivel] <= RANK.gestor) {
      await KV(env).put('pre:' + alvo.email, JSON.stringify({
        nivel: alvo.nivel, areas: areasAlvo, por: eu.email, at: now()
      }));
    }
    const motivo = String(b.motivo || '').trim().replace(/\s+/g, ' ').slice(0, 200);
    await auditar(env, eu.email, 'zerou o cadastro (recadastro liberado)', alvo.email, [NOME_NIVEL[alvo.nivel], motivo].filter(Boolean).join(' · '));
    return J({ ok: true, convite, validade: now() + INV_TTL * 1000, nivel: alvo.nivel, areas: areasAlvo });
  }

  if (rota === 'eu') return J({ ok: true, usuario: publico(eu), pendentes: await contarPendentes(env, eu) });

  if (rota === 'sair') {
    const hTok = await sha256Hex(b.token);
    await KV(env).delete('sess:' + hTok);
    eu.sessoes = (eu.sessoes || []).filter(x => x.h !== hTok); await putU(env, eu);
    return J({ ok: true });
  }

  /* v123 — "Meus dados" (LGPD): a própria pessoa altera o nome ou exclui a conta */
  if (rota === 'eu-alterar') {
    /* v146: "como quer ser chamado" (vazio = nome completo). Nomes anteriores ficam guardados
       para a pessoa continuar dona das notas que escreveu antes da troca. */
    const ant = [eu.nome, eu.chamado].filter(Boolean);
    if ('chamado' in b) {
      const ch = String(b.chamado || '').trim().replace(/\s+/g, ' ').slice(0, 30);
      if (ch && ch.length < 2) return J({ error: 'Informe pelo menos 2 letras' }, 400);
      eu.chamado = ch;
    }
    if ('nome' in b) {
      const nome = String(b.nome || '').trim().replace(/\s+/g, ' ').slice(0, 60);
      if (nome.length < 2) return J({ error: 'Informe seu nome' }, 400);
      eu.nome = nome;
    }
    eu.nomesAnt = [...new Set([...(eu.nomesAnt || []), ...ant])].filter(x => x !== eu.nome && x !== eu.chamado).slice(-10);
    await putU(env, eu);
    await auditar(env, eu.email, 'chamado' in b && !('nome' in b) ? 'alterou como quer ser chamado' : 'alterou o próprio nome', eu.email);
    return J({ ok: true, usuario: publico(eu) });
  }
  if (rota === 'eu-apoio-favs') {
    const raw = Array.isArray(b.favs) ? b.favs : null;
    if (!raw) return J({ error: 'favs' }, 400);
    const seen = new Set();
    const clean = raw
      .map(x => String(x || '').trim())
      .filter(x => /^[a-z0-9_-]{1,48}$/i.test(x) && !seen.has(x) && seen.add(x))
      .slice(0, 60);
    if (JSON.stringify(eu.apoioFavs || null) !== JSON.stringify(clean)) {
      eu.apoioFavs = clean;
      await putU(env, eu);
    }
    return J({ ok: true, apoioFavs: eu.apoioFavs });
  }
  if (rota === 'eu-avisos') {   /* v251 */
    const a = b.avisos || {};
    const ate = Number(a.silencioAte) || 0;
    const novo = {
      notas: a.notas === false ? 'off' : 'on',
      validar: a.validar === false ? 'off' : 'on',
      equipe: (typeof a.equipe === 'boolean' ? a.equipe : avisosDe(eu).equipe) ? 'on' : 'off',   /* v363: tela antiga não manda este campo → mantém */
      silencioAte: ate > now() ? Math.min(ate, now() + 7 * 86400000) : 0,
    };
    if (JSON.stringify(eu.avisos || null) !== JSON.stringify(novo)) { eu.avisos = novo; await putU(env, eu); }
    return J({ ok: true, avisos: avisosDe(eu), usuario: publico(eu) });
  }
  if (rota === 'eu-escala-favs') {
    const raw = Array.isArray(b.favs) ? b.favs : null;
    if (!raw) return J({ error: 'favs' }, 400);
    const seen = new Set();
    const clean = raw
      .map(x => String(x || '').trim())
      .filter(x => /^[a-z0-9_-]{1,48}$/i.test(x) && !seen.has(x) && seen.add(x))
      .slice(0, 120);
    if (JSON.stringify(eu.escalaFavs || null) !== JSON.stringify(clean)) {
      eu.escalaFavs = clean;
      await putU(env, eu);
    }
    return J({ ok: true, escalaFavs: eu.escalaFavs });
  }
  if (rota === 'eu-excluir') {
    if (eu.nivel === 'dev') {
      const devs = (await listarUsuarios(env)).filter(u => u.nivel === 'dev' && u.status === 'ativo');
      if (devs.length <= 1) return J({ error: 'Precisa ficar pelo menos um Desenvolvedor' }, 400);
    }
    for (const x of eu.sessoes || []) await KV(env).delete('sess:' + x.h);
    /* v141: a lixeira da pessoa sai junto */
    try { if (env.LIXEIRA) await env.LIXEIRA.get(env.LIXEIRA.idFromName('u:' + eu.email)).fetch('https://lixeira/', { method: 'POST', body: JSON.stringify({ op: 'apagar-tudo' }) }); } catch (e) {}
    try { await usoPedir(env, { op: 'apagar', em: eu.email, conta: true }); } catch (e) {}   /* v346 */
    await KV(env).delete('user:' + eu.email);
    await auditar(env, eu.email, 'excluiu a própria conta', eu.email);
    return J({ ok: true });
  }

  /* v130 — Minha conta (LGPD): tudo o que o servidor guarda sobre a pessoa, sem segredos
     (a senha cifrada e o segredo do autenticador nunca saem do servidor, nem para o Desenvolvedor) */
  if (rota === 'eu-dados') {
    const hTok = await sha256Hex(b.token);
    const reg = ((await KV(env).get('audit', 'json')) || []).filter(a => a.quem === eu.email || a.alvo === eu.email).slice(0, 100);
    let uso = null; try { uso = await usoPedir(env, { op: 'meu', em: eu.email }); } catch (e) {}   /* v346 */
    const soma = o => Object.values(o || {}).reduce((a, n) => a + n, 0), ult = uso && uso.semanas && uso.semanas[uso.semanas.length - 1];
    return J({ ok: true, dados: {
      uso: uso && uso.semanas || [], usoNaoContado: !!(uso && uso.fora),
      conta: publico(eu), origemCadastro: eu.origem || '', termosAceitos: eu.termos || null, termosVersaoAtual: TERMOS_VERSAO,
      sessoes: (eu.sessoes || []).filter(s => s.at > now() - sessTtlDe(eu) * 1000).map(s => ({ id: s.h.slice(0, 12), rede: mascaraIp(s.ip), inicio: s.at, esta: s.h === hTok })),
      registro: reg,
      guardadoNoServidor: ['nome', 'e-mail', 'nível de acesso', 'área de origem', 'situação da conta', 'quem aprovou',
        'senha (só cifrada, irreversível)', 'segredo do autenticador (só no servidor)', 'códigos de recuperação do autenticador (só cifrados)', 'sessões abertas (rede/IP parcial e horário, por até 12 h)',
        'último acesso', 'aceite dos termos (versão e data)', 'registro de ações de acesso (últimas 500 da equipe)',
        'sua lixeira: tickets que saíram da tela, com as notas e o status de quando saíram (2 anos)',
        uso && uso.fora ? 'uso do painel: não é contado para você' : 'uso do painel por semana (acessos, tempo, tema e telas abertas), por 12 semanas'
          + (ult ? `. Semana de ${ult.semana.split('-').reverse().slice(0, 2).join('/')}: ${soma(ult.a)} acesso(s) e ${Math.round(soma(ult.s) / 60)} min de uso` : '')]
    } });
  }
  if (rota === 'eu-termos') {   /* aceita a versão atual dos termos (quem entrou antes deles existirem) */
    /* v346: tela antiga em cache manda a versão anterior → grava essa mesma; o novo aceite é pedido depois de atualizar */
    if (b.termos !== TERMOS_VERSAO && b.termos !== TERMOS_ANTERIOR) return J({ error: 'versao' }, 400);
    eu.termos = { v: b.termos, at: now() }; await putU(env, eu);
    await auditar(env, eu.email, 'aceitou os termos', eu.email, b.termos);
    return J({ ok: true, usuario: publico(eu) });
  }
  /* Revogar acessos: encerra as sessões de outros aparelhos (ou todas) */
  if (rota === 'eu-revogar') {
    const hTok = await sha256Hex(b.token);
    const todas = b.todas === true;
    await encerrarSessoes(env, eu, todas ? null : hTok);
    await putU(env, eu);
    await auditar(env, eu.email, todas ? 'encerrou todas as sessões' : 'encerrou as sessões de outros aparelhos', eu.email);
    return J({ ok: true, usuario: publico(eu) });
  }

  if (rota === 'usuarios') {
    if (RANK[eu.nivel] < RANK.gestor) return J({ error: 'permissao' }, 403);
    /* v149: quem já estava em Pendentes e tem o e-mail pré-autorizado é liberado na hora */
    for (const u of await listarUsuarios(env)) if (u.totpAtivo && statusDe(u) === 'pendente' && await liberarPre(env, u)) { await putU(env, u); await KV(env).delete('pre:' + u.email); if (typeof aoDecidir === 'function') { try { await aoDecidir(u, 'aprovado', eu); } catch (e) {} } }
    const todos = (await listarUsuarios(env)).filter(u => u.totpAtivo && podeVer(eu, u));
    const lista = todos.map(u => ({ ...publico(u), podeGerir: podeGerir(eu, u), podeAprovar: podeAprovar(eu, u),
      podeRestringir: podeRestringir(eu, u), podeReativar: podeReativar(eu, u), podeReset2fa: podeResetar2fa(eu, u),
      podeZerarCadastro: podeZerarCadastro(eu, u) }));
    const pre = [];
    if (vêTodos(eu)) { const r = await KV(env).list({ prefix: 'pre:' }); for (const k of r.keys) { const p = await KV(env).get(k.name, 'json'); if (p && vêPre(eu, p)) pre.push({ email: k.name.slice(4), ...p }); } }   /* v202: Gerência para cima */
    const audit = vêTodos(eu) ? ((await KV(env).get('audit', 'json')) || []).slice(0, 200) : [];
    return J({ ok: true, usuarios: lista, preAutorizados: pre, registro: audit, nivelMax: nivelMax(eu) });
  }

  if (rota === 'aprovar' || rota === 'recusar') {
    const alvo = await getU(env, normEmail(b.email));
    if (!alvo || !podeAprovar(eu, alvo)) return J({ error: 'permissao' }, 403);
    if (rota === 'recusar') {
      await KV(env).delete('user:' + alvo.email); await auditar(env, eu.email, 'recusou', alvo.email);
      /* v145: guarda só a resposta (sem dados pessoais além do e-mail) para a pessoa saber, por 30 dias */
      await KV(env).put('recusado:' + alvo.email, JSON.stringify({ at: now(), h: alvo.acompanhar || '' }), { expirationTtl: 30 * 86400 });
      if (typeof aoDecidir === 'function') { try { await aoDecidir(alvo, 'recusado', eu); } catch (e) {} }
      return J({ ok: true });
    }
    const nivel = b.nivel && podeDarNivel(eu, b.nivel) ? b.nivel : alvo.nivel;
    if (!podeDarNivel(eu, nivel)) return J({ error: 'permissao' }, 403);
    alvo.nivel = nivel; alvo.status = 'ativo'; alvo.aprovadoPor = eu.email;
    /* v145: gestor de outra área aprova mantendo a área de origem pedida */
    const escolhidas = Array.isArray(b.areas) ? areasPermitidas(eu, areasOk(b.areas)) : [];
    alvo.areas = escolhidas.length ? escolhidas : (alvo.areas || []);
    if (alvo.acompanhar) { alvo.acompanharDecidido = alvo.acompanhar; alvo.acompanhar = null; }
    await putU(env, alvo);
    await auditar(env, eu.email, 'aprovou', alvo.email, NOME_NIVEL[nivel]);
    if (typeof aoDecidir === 'function') { try { await aoDecidir(alvo, 'aprovado', eu); } catch (e) {} }
    return J({ ok: true });
  }

  /* Tela antiga ("Bloquear/Desbloquear" via 'alterar' com status) → mesma regra da rota 'situacao' */
  if (rota === 'alterar' && (b.status === 'bloqueado' || b.status === 'ativo') && b.nivel === undefined && !Array.isArray(b.areas)) {
    b.acao = b.status === 'bloqueado' ? 'suspender' : 'reativar';
    return rotaSituacao(env, J, eu, b);
  }
  if (rota === 'alterar') {   /* nível e áreas (Gestor Master para cima) */
    const alvo = await getU(env, normEmail(b.email));
    if (!alvo || !podeGerir(eu, alvo)) return J({ error: 'permissao' }, 403);
    if (b.nivel !== undefined) {
      if (!podeDarNivel(eu, b.nivel)) return J({ error: 'permissao' }, 403);
      if (alvo.nivel === 'dev' && b.nivel !== 'dev') {
        const devs = (await listarUsuarios(env)).filter(u => u.nivel === 'dev' && u.status === 'ativo');
        if (devs.length <= 1) return J({ error: 'Precisa ficar pelo menos um Desenvolvedor' }, 400);
      }
      alvo.nivel = b.nivel;
    }
    if (Array.isArray(b.areas)) alvo.areas = mesclarAreas(eu, alvo.areas, areasOk(b.areas));
    if (typeof b.areaOrigem === 'string') alvo.areaOrigem = areasOk([b.areaOrigem])[0] || '';
    /* a origem faz parte das áreas da pessoa (Gestor Master sem áreas cuida de todas: continua assim) */
    if (['gestor', 'gmaster'].includes(alvo.nivel) && alvo.areaOrigem && !(alvo.areas || []).includes(alvo.areaOrigem) && !(alvo.nivel === 'gmaster' && !(alvo.areas || []).length)) alvo.areas = [alvo.areaOrigem, ...(alvo.areas || [])];
    await putU(env, alvo);
    await auditar(env, eu.email, 'alterou', alvo.email, [b.nivel && NOME_NIVEL[b.nivel], Array.isArray(b.areas) && 'áreas', typeof b.areaOrigem === 'string' && 'origem ' + (alvo.areaOrigem || '—')].filter(Boolean).join(' · '));
    return J({ ok: true });
  }

  /* v130 — Suspender / banir (superior imediato ou acima) · Reativar (Gestor Master, Gerência ou Desenvolvedor) */
  if (rota === 'situacao') return rotaSituacao(env, J, eu, b);

  if (rota === 'convidar') {
    const nivel = b.nivel || 'apoio';
    if (!podeDarNivel(eu, nivel)) return J({ error: 'permissao' }, 403);
    const email = b.email ? normEmail(b.email) : '';
    if (email && !emailOk(email)) return J({ error: ERRO_DOMINIO }, 400);
    const areas = areasPermitidas(eu, areasOk(b.areas));
    if ((eu.nivel === 'gestor' || (eu.nivel === 'gmaster' && (eu.areas || []).length)) && !areas.length) return J({ error: 'Escolha pelo menos uma das suas áreas' }, 400);
    const codigo = b64u(rand(18));
    await KV(env).put('inv:' + await sha256Hex(codigo), JSON.stringify({ nivel, areas, email, por: eu.email, at: now() }), { expirationTtl: INV_TTL });
    await auditar(env, eu.email, 'convidou', email || '(link)', NOME_NIVEL[nivel]);
    return J({ ok: true, codigo, validade: now() + INV_TTL * 1000 });
  }

  if (rota === 'pre-autorizar' || rota === 'remover-pre') {
    if (RANK[eu.nivel] < RANK.gerencia) return J({ error: 'permissao' }, 403);   /* v202: Gerência para cima */
    const email = normEmail(b.email);
    if (rota !== 'remover-pre' && !emailOk(email)) return J({ error: ERRO_DOMINIO }, 400);
    if (rota === 'remover-pre') {
      const p = await KV(env).get('pre:' + email, 'json');
      if (p && !vêPre(eu, p)) return J({ error: 'permissao' }, 403);
      await KV(env).delete('pre:' + email); await auditar(env, eu.email, 'removeu pré-autorização', email); return J({ ok: true }); }
    if (!podeDarNivel(eu, b.nivel)) return J({ error: 'permissao' }, 403);
    const areasPre = areasPermitidas(eu, areasOk(b.areas));
    if ((eu.nivel === 'gestor' || (eu.nivel === 'gmaster' && (eu.areas || []).length)) && !areasPre.length) return J({ error: 'Escolha pelo menos uma das suas áreas' }, 400);
    await KV(env).put('pre:' + email, JSON.stringify({ nivel: b.nivel, areas: areasPre, por: eu.email, at: now() }));
    await auditar(env, eu.email, 'pré-autorizou', email, NOME_NIVEL[b.nivel]);
    return J({ ok: true });
  }

  return J({ error: 'rota' }, 404);
}
