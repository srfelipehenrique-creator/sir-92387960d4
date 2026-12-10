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
        keepNames: true,
        legalComments: 'none',
        target: 'es2020',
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
  X-Frame-Options: DENY
  X-Content-Type-Options: nosniff
  Referrer-Policy: no-referrer
  Permissions-Policy: geolocation=(self), camera=(), microphone=(), interest-cohort=()
`;
fs.writeFileSync(path.join(DIST, '_headers'), headersTxt, 'utf8');

/* Validação de sintaxe em todos os JS minificados/copiados */
let checked = 0;
for (const file of allFiles) {
  const rel = path.relative(DIST, file).replace(/\\/g, '/');
  if (!rel.endsWith('.js') || isVendor(rel)) continue;
  execFileSync(process.execPath, ['--check', file], { stdio: 'inherit' });
  checked++;
}

console.log(`✓ dist/ gerado (${jsCount} JS minificados, ${cssCount} CSS minificados, ${(savedBytes / 1024).toFixed(1)} KB economizados)`);
console.log(`✓ node --check aprovado em ${checked} arquivos JS de dist/ e dist/_headers criado`);
