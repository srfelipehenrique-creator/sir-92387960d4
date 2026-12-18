#!/usr/bin/env node
/* ══════════════════════════════════════════════════════════════
   Verificação do SIR Dashboard antes de publicar (v176)
   Uso:  node scripts/verificar.mjs            → confere a backup/ (gerada a partir de src/)
         node scripts/verificar.mjs --raiz     → confere a principal (raiz)
   Sai com código 1 se houver ERRO; AVISO não bloqueia.
   Sem dependências: só Node 18+.
   ══════════════════════════════════════════════════════════════ */
import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join, relative, dirname } from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const RAIZ_REPO = join(dirname(fileURLToPath(import.meta.url)), '..');
/* v262: confere a fonte (src/) — a raiz e a backup/ do repositório só encaminham para o Cloudflare Pages */
const ALVO = join(RAIZ_REPO, 'src');
const erros = [], avisos = [];
const erro = m => erros.push(m), aviso = m => avisos.push(m);
const ler = p => readFileSync(join(ALVO, p), 'utf8');

/* Hosts externos permitidos para <script src> (o resto deve ficar em assets/vendor) */
const HOSTS_SCRIPT_OK = ['cdn.sheetjs.com', 'cdn.jsdelivr.net'];
/* Teto de handlers inline (onclick=...). Só pode diminuir: ao migrar, baixe este número. */
const TETO_INLINE = 128;   /* v176: index.html migrado (era 246) */

function arquivos(dir, filtro, fora = []) {
  const out = [];
  for (const n of readdirSync(dir)) {
    const p = join(dir, n), rel = relative(ALVO, p);
    if (fora.some(f => rel === f || rel.startsWith(f + '/'))) continue;
    const st = statSync(p);
    if (st.isDirectory()) out.push(...arquivos(p, filtro, fora));
    else if (filtro(n)) out.push(rel);
  }
  return out;
}
const FORA = ['backup', 'src', 'assets/vendor', 'worker', 'node_modules', '.git', 'docs', 'scripts', 'ots', 'teste-2fa'];

/* 1. Sintaxe de todos os .js (inclui coletor/extensao/*.js quando existir) */
const extDir = join(ALVO, 'coletor', 'extensao');
const extJss = existsSync(extDir) ? arquivos(extDir, n => n.endsWith('.js')) : [];
const jss = arquivos(join(ALVO, 'js'), n => n.endsWith('.js')).concat(existsSync(join(ALVO, 'sw.js')) ? ['sw.js'] : [], extJss);
for (const f of jss) {
  try { execFileSync(process.execPath, ['--check', join(ALVO, f)], { stdio: 'pipe' }); }
  catch (e) { erro(`Sintaxe: ${f}\n    ${String(e.stderr || e.message).split('\n').slice(0, 4).join('\n    ')}`); }
}

/* 2. Versão igual em layout-v2.js e sw.js */
try {
  const v = (ler('js/layout-v2.js').match(/SIR_APP_VERSION\s*=\s*'v(\d+)'/) || [])[1];
  const c = (ler('sw.js').match(/CACHE_NAME\s*=\s*CACHE_PREFIX\s*\+\s*'(\d+)'/) || [])[1];
  if (!v || !c) erro('Versão: não achei SIR_APP_VERSION ou CACHE_NAME');
  else if (v !== c) erro(`Versão diferente: layout-v2.js v${v} × sw.js ${c}`);
  /* v181: data/versao.json avisa os painéis abertos que há versão nova */
  try { const j = JSON.parse(ler('data/versao.json')); if (j.v !== 'v' + v) erro(`data/versao.json (${j.v}) diferente de v${v}`); }
  catch (e) { erro('data/versao.json ausente ou inválido'); }
} catch (e) { erro('Versão: ' + e.message); }

/* 3. Tudo o que o service worker guarda existe */
try {
  const sw = ler('sw.js');
  const bloco = (sw.match(/SHELL_ASSETS\s*=\s*\[([\s\S]*?)\];/) || [])[1] || '';
  for (const [, a] of bloco.matchAll(/'([^']+)'/g)) {
    if (/^https?:/.test(a)) { aviso(`Service worker guarda endereço externo: ${a}`); continue; }
    if (a === './') continue;
    if (!existsSync(join(ALVO, a))) erro(`Service worker aponta para arquivo que não existe: ${a}`);
  }
} catch (e) { erro('Service worker: ' + e.message); }

/* 4. Páginas: scripts existem, externos só permitidos, CSP presente, handlers inline */
const htmls = arquivos(ALVO, n => n.endsWith('.html'), FORA);
let inline = 0;
for (const h of htmls) {
  const s = ler(h), base = dirname(join(ALVO, h));
  for (const [, src] of s.matchAll(/<script[^>]+src="([^"]+)"/g)) {
    if (/^https?:\/\//.test(src)) {
      const host = new URL(src).host;
      if (!HOSTS_SCRIPT_OK.includes(host)) erro(`${h}: script externo não permitido (${host}) — copie para assets/vendor`);
      continue;
    }
    if (!existsSync(join(base, src.split('?')[0]))) erro(`${h}: script não encontrado: ${src}`);
  }
  if (['index.html', 'pages/login.html', 'pages/lock.html', 'pages/termos.html'].includes(h) && !/http-equiv="Content-Security-Policy"/.test(s))
    erro(`${h}: sem política de segurança (CSP)`);
  inline += (s.match(/\son[a-z]+\s*=\s*"/g) || []).length;
}
for (const f of jss.filter(f => !/pacote\.js$/.test(f))) inline += (ler(f).match(/\son[a-z]+\s*=\s*\\?["']/g) || []).length;
if (inline > TETO_INLINE) erro(`Handlers inline (onclick=...) aumentaram: ${inline} > ${TETO_INLINE}. Use addEventListener / data-acao.`);
else aviso(`Handlers inline restantes: ${inline} (teto ${TETO_INLINE}) — meta: 0 para tirar 'unsafe-inline' da CSP`);

/* 5. Segredos esquecidos */
const SEGREDOS = [
  [/-----BEGIN [A-Z ]*PRIVATE KEY-----/, 'chave privada'],
  [/\bghp_[A-Za-z0-9]{30,}|\bgithub_pat_[A-Za-z0-9_]{30,}/, 'token do GitHub'],
  [/\bAKIA[0-9A-Z]{16}\b/, 'chave da AWS'],
  [/\bAIza[0-9A-Za-z_-]{35}\b/, 'chave do Google'],
  [/\bsk-[A-Za-z0-9]{20,}/, 'chave de API (sk-)'],
  [/\bxox[bpa]-[A-Za-z0-9-]{10,}/, 'token do Slack'],
  [/(senha|password|secret|api_?key|token)\s*[:=]\s*['"][A-Za-z0-9+/=_-]{16,}['"]/i, 'senha/segredo em texto'],
];
for (const f of jss.filter(f => !/pacote\.js$/.test(f)).concat(htmls)) {   /* v255: pacote.js repete os arquivos de origem */
  const s = ler(f);
  for (const [rx, nome] of SEGREDOS) if (rx.test(s)) erro(`${f}: possível ${nome} no código`);
}

/* 6. Erro esquecido de depuração */
for (const f of jss.filter(f => !/pacote\.js$/.test(f))) {
  const s = ler(f);
  if (/\bdebugger\s*;/.test(s)) erro(`${f}: 'debugger;' esquecido`);
  if (/catch\s*(\(\s*\w*\s*\))?\s*\{\s*\}/.test(s) && !/worker\.js$/.test(f) && f !== 'sw.js') aviso(`${f}: catch vazio — use window._sirIgnora?.(e, 'onde')`);
}

/* Resultado */
const nome = 'fonte (src/)';
console.log(`\nVerificação do SIR — ${nome}: ${jss.length} scripts, ${htmls.length} páginas`);
for (const a of avisos) console.log('  AVISO  ' + a);
for (const e of erros) console.log('  ERRO   ' + e);
console.log(erros.length ? `\n✗ ${erros.length} erro(s)\n` : '\n✓ Nenhum erro\n');
process.exit(erros.length ? 1 : 0);
