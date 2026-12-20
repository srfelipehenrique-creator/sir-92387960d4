#!/usr/bin/env node
// v262: o SIR roda SÓ em https://sir-coprede.pages.dev (Principal) e …/backup/ (Backup),
// publicados pelo workflow "Publicar SIR (Cloudflare Pages)" a partir de src/.
// O endereço antigo do GitHub Pages (raiz e backup/ deste repositório) agora só ENCAMINHA para lá:
//   - index.html e 404.html redirecionam mantendo o caminho (ex.: …/backup/ → pages.dev/backup/)
//   - sw.js "desliga" o service worker antigo, apaga os caches e leva as abas abertas ao endereço novo
//   - data/ continua na raiz porque o Worker lê nodes.enc.json e ots.enc.json pelo raw.githubusercontent.com
// Uso: node scripts/gerar.mjs   → refaz os pacotes em src/ e o encaminhamento na raiz e em backup/.
import { cpSync, readdirSync, rmSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..');
const FONTE = join(RAIZ, 'src');
// Itens que existem só na raiz e nunca são gerados (valem para as duas versões).
// .gitignore e qualquer outro arquivo de configuração começado por "." também ficam (antes o .gitignore era apagado).
const SO_RAIZ = new Set(['.git', '.github', '.claude', '.nojekyll', '.gitignore', 'AGENTS.md', 'CLAUDE.md',
  'docs', 'worker', 'scripts', 'src', 'backup', 'react']);

// v255: junta os estilos e os scripts do painel em 2 arquivos (css/pacote.css e js/pacote.js).
// Abrir o painel pedia ~100 arquivos ao GitHub Pages; com o cache do servidor vencido (10 min),
// cada um ia até a origem e a primeira abertura levava vários segundos. A lista fica em scripts/pacote.json.
// Os arquivos separados continuam em src/ para editar; o pacote é refeito a cada geração.
{
  const lista = JSON.parse(readFileSync(join(RAIZ, 'scripts', 'pacote.json'), 'utf8'));
  const juntar = (arqs, coment) => arqs.map(a => {
    const p = join(FONTE, a);
    if (!existsSync(p)) throw new Error('pacote: arquivo não existe: ' + a);
    return coment(a) + '\n' + readFileSync(p, 'utf8').replace(/\s*$/, '\n');
  }).join('');
  const aviso = '/* GERADO por scripts/gerar.mjs — não edite aqui; edite os arquivos de origem listados em scripts/pacote.json */\n';
  writeFileSync(join(FONTE, 'css', 'pacote.css'), aviso + juntar(lista.css, a => `/* ── ${a} ── */`));
  writeFileSync(join(FONTE, 'js', 'pacote.js'), aviso + juntar(lista.js, a => `;/* ── ${a} ── */`));
  execFileSync(process.execPath, ['--check', join(FONTE, 'js', 'pacote.js')], { stdio: 'pipe' });
  console.log(`✓ pacote: ${lista.css.length} estilos → css/pacote.css · ${lista.js.length} scripts → js/pacote.js`);
}
const NOVO = 'https://sir-coprede.pages.dev';
const BASE_ANTIGA = '/sir-92387960d4';
const MANTER_RAIZ = new Set([...SO_RAIZ, 'data', 'node_modules', 'dist']);

const redirecionar = `<!DOCTYPE html>
<html lang="pt-BR"><head><meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow">
<title>SIR · Novo endereço</title>
<script>
(function () {
  var base = '${BASE_ANTIGA}';
  var p = location.pathname;
  if (p.indexOf(base) === 0) p = p.slice(base.length);
  p = p.replace(/\\/index\\.html$/, '/').replace(/\\.html$/, '') || '/';
  location.replace('${NOVO}' + p + location.search + location.hash);
})();
</script>
<meta http-equiv="refresh" content="2;url=${NOVO}/">
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#0b0f17;color:#e2e8f0;font-family:system-ui,sans-serif;text-align:center;padding:24px}a{color:#60a5fa}</style>
</head><body><div><h1 style="font-size:20px;margin:0 0 8px">O SIR mudou de endereço</h1>
<p style="margin:0;color:#94a3b8">Abrindo <a href="${NOVO}/">${NOVO.replace('https://', '')}</a>… Salve o novo endereço nos favoritos.</p></div></body></html>
`;

const swDesligar = `/* v262: o SIR saiu do GitHub Pages. Este service worker substitui o antigo, apaga os caches
   deste endereço, se desinstala e leva as abas abertas para ${NOVO} */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    try { const ks = await caches.keys(); await Promise.all(ks.map(k => caches.delete(k))); } catch (err) { /* segue */ }
    try { await self.registration.unregister(); } catch (err) { /* segue */ }
    const abas = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const c of abas) {
      try {
        const u = new URL(c.url);
        let p = u.pathname.replace(/^${BASE_ANTIGA.replace('/', '\\/')}/, '').replace(/\\/index\\.html$/, '/').replace(/\\.html$/, '') || '/';
        c.navigate('${NOVO}' + p + u.search + u.hash);
      } catch (err) { /* segue */ }
    }
  })());
});
self.addEventListener('fetch', () => { /* sem cache: tudo vai direto para a rede */ });
`;

function limpar(dir, manter) {
  mkdirSync(dir, { recursive: true });
  for (const nome of readdirSync(dir)) {
    if (manter.has(nome) || (nome.startsWith('.') && dir === RAIZ)) continue;
    rmSync(join(dir, nome), { recursive: true, force: true });
  }
}

// Raiz (endereço antigo da Principal no GitHub Pages)
limpar(RAIZ, MANTER_RAIZ);
rmSync(join(RAIZ, 'data'), { recursive: true, force: true });
cpSync(join(FONTE, 'data'), join(RAIZ, 'data'), { recursive: true });
// Backup antiga no GitHub Pages
limpar(join(RAIZ, 'backup'), new Set());
for (const dir of [RAIZ, join(RAIZ, 'backup')]) {
  writeFileSync(join(dir, 'index.html'), redirecionar);
  writeFileSync(join(dir, '404.html'), redirecionar);
  writeFileSync(join(dir, 'sw.js'), swDesligar);
}
execFileSync(process.execPath, ['--check', join(RAIZ, 'sw.js')], { stdio: 'pipe' });
console.log('✓ GitHub Pages (raiz e backup/) agora encaminha para ' + NOVO + ' — o app é publicado só pelo Cloudflare Pages');
