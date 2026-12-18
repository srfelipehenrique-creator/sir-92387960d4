/* ══════════════════════════════════════════════════════════════
   Build protegido de produção (Cloudflare Pages)
   - Copia src/ para dist/ (Principal) e dist/backup/ (Backup)
   - Minifica JS e CSS próprios via esbuild (remove comentários e
     reduz legibilidade mantendo escopo global e compatibilidade 100%)
   - Valida sintaxe de todos os JS gerados com node --check
   - Gera dist/_headers com X-Robots-Tag noai/noindex e segurança HTTP
   ══════════════════════════════════════════════════════════════ */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const RAIZ = path.resolve(__dirname, '..');
const SRC = path.join(RAIZ, 'src');
const DIST = path.join(RAIZ, 'dist');
const NO_MINIFY = process.argv.includes('--no-minify');

let esbuild = null;
if (!NO_MINIFY) {
  try {
    const mod = await import('esbuild');
    esbuild = mod.default || mod;
  } catch (e) {
    console.error('Erro: pacote "esbuild" não encontrado. Instale com "npm install --no-save esbuild" ou use "--no-minify".');
    process.exit(1);
  }
}

function walk(dir) {
  let out = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) out = out.concat(walk(full));
    else out.push(full);
  }
  return out;
}

fs.rmSync(DIST, { recursive: true, force: true });
fs.mkdirSync(DIST, { recursive: true });
fs.cpSync(SRC, DIST, { recursive: true });
fs.cpSync(SRC, path.join(DIST, 'backup'), { recursive: true });

const isVendor = rel => rel.replace(/\\/g, '/').includes('assets/vendor/');
const allFiles = walk(DIST);

let jsCount = 0, cssCount = 0, savedBytes = 0;

if (esbuild) {
  for (const file of allFiles) {
    const rel = path.relative(DIST, file).replace(/\\/g, '/');
    if (isVendor(rel)) continue;
    if (rel.endsWith('.js')) {
      const raw = fs.readFileSync(file, 'utf8');
      const res = esbuild.transformSync(raw, {
        loader: 'js',
        minify: true,
        keepNames: false,
        legalComments: 'none',
        target: 'es2022',
      });
      fs.writeFileSync(file, res.code, 'utf8');
      jsCount++;
      savedBytes += Math.max(0, raw.length - res.code.length);
    } else if (rel.endsWith('.css')) {
      const raw = fs.readFileSync(file, 'utf8');
      const res = esbuild.transformSync(raw, {
        loader: 'css',
        minify: true,
        legalComments: 'none',
      });
      fs.writeFileSync(file, res.code, 'utf8');
      cssCount++;
      savedBytes += Math.max(0, raw.length - res.code.length);
    }
  }
}

/* Cabeçalhos HTTP de segurança e bloqueio de IAs/buscadores para Cloudflare Pages */
const headersTxt = `/*
  X-Robots-Tag: noindex, nofollow, noarchive, nosnippet, noimageindex, noai, noimageai
  X-Frame-Options: SAMEORIGIN
  Content-Security-Policy: frame-ancestors 'self'
  X-Content-Type-Options: nosniff
  Referrer-Policy: no-referrer
  Permissions-Policy: geolocation=(self), camera=(), microphone=(), payment=(), usb=(), interest-cohort=()
  Strict-Transport-Security: max-age=31536000; includeSubDomains
  Cross-Origin-Opener-Policy: same-origin-allow-popups

# v273 (só BACKUP por enquanto): o navegador guarda os estáticos que quase não mudam
# (ícones, imagens, bibliotecas próprias) e o arquivo grande de siglas, sem perguntar
# ao servidor a cada abertura. JS/CSS do painel continuam conferidos a cada versão.
/backup/assets/*
  Cache-Control: public, max-age=604800, stale-while-revalidate=86400
/backup/data/siglas.json
  Cache-Control: public, max-age=86400, stale-while-revalidate=604800
`;
fs.writeFileSync(path.join(DIST, '_headers'), headersTxt, 'utf8');

/* Validação de sintaxe e ausência de colisões globais em dist/ */
let checked = 0;
for (const file of allFiles) {
  const rel = path.relative(DIST, file).replace(/\\/g, '/');
  if (!rel.endsWith('.js') || isVendor(rel)) continue;
  const code = fs.readFileSync(file, 'utf8');
  if (/^(?:"use strict";)?var\s+[A-Za-z_$][\w$]*\s*=\s*Object\.defineProperty\b/.test(code)) {
    throw new Error(`Helper global de esbuild detectado em ${rel}`);
  }
  execFileSync(process.execPath, ['--check', file], { stdio: 'inherit' });
  checked++;
}

/* Simula a carga sequencial dos <script> de index.html no mesmo escopo global
   para impedir qualquer SyntaxError / colisão de identificadores em produção */
const indexHtml = fs.readFileSync(path.join(DIST, 'index.html'), 'utf8');
const scriptSrcs = [...indexHtml.matchAll(/<script[^>]+src="([^"]+)"/g)]
  .map(m => m[1])
  .filter(s => !isVendor(s) && !/^https?:/.test(s));
const dummyEl = () => ({
  style: {}, dataset: {}, innerHTML: '', textContent: '', value: '',
  classList: { add(){}, remove(){}, toggle(){ return false; }, contains(){ return false; } },
  setAttribute(){}, getAttribute(){ return ''; }, removeAttribute(){},
  addEventListener(){}, removeEventListener(){},
  appendChild(c){ return c; }, insertBefore(c){ return c; }, insertAdjacentElement(){}, remove(){},
  querySelector(){ return null; }, querySelectorAll(){ return []; }, closest(){ return null; },
  getContext(){ return null; }, focus(){}, blur(){}, click(){}
});
const simCtx = vm.createContext({
  console, Date, Math, JSON, Object, Array, Map, Set, Promise, RegExp, Error, TypeError, Number, String, Boolean,
  parseInt, parseFloat, isNaN, isFinite, encodeURIComponent, decodeURIComponent, atob, btoa, escape, unescape,
  URL, URLSearchParams, AbortController,
  CustomEvent: class CustomEvent { constructor(t, o){ this.type = t; this.detail = o && o.detail; } },
  Event: class Event { constructor(t){ this.type = t; } },
  KeyboardEvent: class KeyboardEvent { constructor(t){ this.type = t; } },
  MutationObserver: class { observe(){} disconnect(){} },
  ResizeObserver: class { observe(){} disconnect(){} },
  IntersectionObserver: class { observe(){} disconnect(){} },
  matchMedia: () => ({ matches: false, addEventListener(){}, removeEventListener(){} }),
  localStorage: { getItem(){ return null; }, setItem(){}, removeItem(){}, clear(){}, key(){ return null; }, length: 0 },
  sessionStorage: { getItem(){ return null; }, setItem(){}, removeItem(){}, clear(){} },
  indexedDB: { open(){ return {}; } },
  navigator: { userAgent: 'sir-build-check', onLine: true, serviceWorker: { register(){ return Promise.resolve({ update(){} }); }, addEventListener(){} } },
  location: { protocol: 'https:', hostname: 'sir-coprede.pages.dev', pathname: '/', href: 'https://sir-coprede.pages.dev/', search: '', origin: 'https://sir-coprede.pages.dev', reload(){} },
  history: { replaceState(){}, pushState(){} },
  document: {
    hidden: false, activeElement: null,
    documentElement: dummyEl(), body: dummyEl(), head: dummyEl(),
    addEventListener(){}, removeEventListener(){},
    getElementById(){ return dummyEl(); }, querySelector(){ return dummyEl(); }, querySelectorAll(){ return []; }, createElement(){ return dummyEl(); }
  },
  addEventListener(){}, removeEventListener(){}, dispatchEvent(){},
  setTimeout(){ return 0; }, clearTimeout(){}, setInterval(){ return 0; }, clearInterval(){},
  requestAnimationFrame(){ return 0; }, cancelAnimationFrame(){},
  CSS: { escape: s => String(s) }, fetch: () => Promise.reject(new Error('offline-sim'))
});
simCtx.window = simCtx; simCtx.self = simCtx; simCtx.globalThis = simCtx;
for (const rel of scriptSrcs) {
  const code = fs.readFileSync(path.join(DIST, rel), 'utf8').replace(/^\uFEFF/, '');
  try {
    vm.runInContext(code, simCtx, { filename: rel });
  } catch (err) {
    if (err && err.name === 'SyntaxError') {
      throw new Error(`Colisão/sintaxe global ao carregar ${rel}: ${err.message}`);
    }
  }
}

console.log(`✓ dist/ gerado (${jsCount} JS minificados, ${cssCount} CSS minificados, ${(savedBytes / 1024).toFixed(1)} KB economizados)`);
console.log(`✓ node --check aprovado em ${checked} arquivos JS e ${scriptSrcs.length} scripts validados em escopo global`);
