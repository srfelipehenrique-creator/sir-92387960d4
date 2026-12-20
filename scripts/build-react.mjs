#!/usr/bin/env node
// Migração do SIR para React, aos poucos (desde a parte 1).
// Compila react/src/ilhas.jsx em src/js/react-ilhas.js: um script comum (IIFE, minificado),
// que cria window.SirReact. O arquivo gerado é commitado, então o build de publicação não muda.
// Uso: cd react && npm install   (uma vez)   →   node scripts/build-react.mjs
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(join(RAIZ, 'react', 'package.json'));
const esbuild = require('esbuild');
const saida = join(RAIZ, 'src', 'js', 'react-ilhas.js');

await esbuild.build({
  entryPoints: [join(RAIZ, 'react', 'src', 'ilhas.jsx')],
  outfile: saida,
  bundle: true,
  format: 'iife',
  minify: true,
  target: ['es2019', 'safari14'],
  jsx: 'automatic',
  loader: { '.css': 'text' },
  define: { 'process.env.NODE_ENV': '"production"' },
  banner: { js: '/* GERADO por scripts/build-react.mjs a partir de react/src — não edite aqui */' },
  legalComments: 'none',
  absWorkingDir: join(RAIZ, 'react'),
  nodePaths: [join(RAIZ, 'react', 'node_modules')],
});
execFileSync(process.execPath, ['--check', saida], { stdio: 'inherit' });
console.log('✓ react: src/js/react-ilhas.js gerado');
