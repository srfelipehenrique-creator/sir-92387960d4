#!/usr/bin/env node
// Gera a principal (raiz) e a backup/ a partir da pasta src/ (fonte única).
// Uso: node scripts/gerar.mjs   → atualiza raiz e backup/ e confere se ficaram iguais à src/.
import { cpSync, readdirSync, rmSync, existsSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..');
const FONTE = join(RAIZ, 'src');
const SAIDAS = [RAIZ, join(RAIZ, 'backup')];
// Itens que existem só na raiz e nunca são gerados (valem para as duas versões).
// .gitignore e qualquer outro arquivo de configuração começado por "." também ficam (antes o .gitignore era apagado).
const SO_RAIZ = new Set(['.git', '.github', '.claude', '.nojekyll', '.gitignore', 'AGENTS.md', 'CLAUDE.md',
  'docs', 'worker', 'scripts', 'src', 'backup']);
const soRaiz = nome => SO_RAIZ.has(nome) || (nome.startsWith('.') && !itens.includes(nome));
const itens = readdirSync(FONTE);

for (const destino of SAIDAS) {
  mkdirSync(destino, { recursive: true });
  // Remove o que saiu da fonte (só itens do app; nunca os de SO_RAIZ).
  for (const nome of readdirSync(destino)) {
    if (soRaiz(nome) || itens.includes(nome)) continue;
    rmSync(join(destino, nome), { recursive: true, force: true });
  }
  for (const nome of itens) {
    const alvo = join(destino, nome);
    rmSync(alvo, { recursive: true, force: true });
    cpSync(join(FONTE, nome), alvo, { recursive: true });
  }
}

// Confere: cada saída tem de ser igual à fonte nos itens do app.
const ex = ['--exclude', 'backup', '--exclude', 'src', '--exclude', '.git', '--exclude', '.github',
  '--exclude', 'worker', '--exclude', 'docs', '--exclude', 'scripts', '--exclude', '.claude',
  '--exclude', 'CLAUDE.md', '--exclude', 'AGENTS.md', '--exclude', '.nojekyll', '--exclude', '.gitignore'];
for (const [nome, destino] of [['principal', RAIZ], ['backup', join(RAIZ, 'backup')]]) {
  const saida = execFileSync('diff', ['-rq', ...ex, destino, FONTE], { encoding: 'utf8' }).trim();
  console.log(saida ? `DIFERENÇA em ${nome}:\n${saida}` : `✓ ${nome} igual à src/`);
}
