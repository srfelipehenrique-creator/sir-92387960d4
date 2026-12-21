# Migração do SIR para React (aos poucos)

Decisão (20/12/2026): o SIR passa para React em partes pequenas ("ilhas"), uma por dia.
O resto continua em JavaScript puro até chegar a vez dele. Nada vai para a principal sem o pedido "publique".

## Como funciona
- Código React: `react/src/` (JSX). Dependências: `react/package.json` (React 18, lucide-react).
- Build: `cd react && npm install` (uma vez) e depois `node scripts/build-react.mjs`.
  Gera `src/js/react-ilhas.js` (script comum que cria `window.SirReact`), que é commitado.
- O JavaScript puro do SIR chama `SirReact.montarCartoes(elemento, dados)` e `SirReact.desmontar(elemento)`.
- Teste isolado: `src/tools/react-teste.html` (na backup: `/backup/tools/react-teste.html`).
- Cada parte é feita num ramo `react-parte-N` e só entra no `main` quando o usuário aprovar.

## Partes (marcar [x] quando concluída)
- [x] 1. Estrutura React + build com esbuild + cartão `StatsCard` + página de teste.
- [x] 2. Painel Geral (v278, por enquanto só na BACKUP): trocar os 4 cartões (RAL, REC, Em DP, Novas) pelo `StatsCard`, com os dados reais
       e os mesmos cliques de hoje; carregar `react-ilhas.js` só quando o Painel Geral abrir.
- [x] 3. Pacote React menor (v279): de ~85 KB para ~48 KB comprimido. O efeito de subir 5 px passou para CSS
       (o framer-motion pesava 65 KB só para isso; volta só se uma parte precisar de animação complexa).
       Na backup, o react-ilhas.js baixa junto com o Painel Geral (e no aquecimento por intenção).
- [x] 4. Cartões de totais (v280, só na BACKUP): `react/src/CardTotal.jsx` desenha o mesmo HTML de
       `componentes/card-total.js` (temas intactos), com HFC, resumo de Minhas áreas e botão de copiar.
       A faixa usa `data-morph-keep` para o morph.js não apagar o que o React desenha.
       Também: `react-ilhas.js` guardado na instalação do service worker da backup (offline).
- [x] 5. Cards de CF e células (v281, só na BACKUP): `react/src/CardCF.jsx` (RAL/REC/QUAL/HFC + mini-gráfico 24h),
       montado dentro de `.v2-tiles` de cada grupo (`data-morph-keep`). O cabeçalho do grupo e os gráficos do grupo
       seguem no código antigo até a parte 8.
- [x] 6. Controles da lista de tickets (v281, só na BACKUP): `react/src/TicketsBarra.jsx` — botões Opções e
       Cards/Lista e o rodapé com a contagem (mesmos ids). As LINHAS da lista vivem em `modal.js` e vão na parte 7.
- [ ] 7. Janela de tickets e as linhas da lista (`modal.js`: linhas, notas, cores, ordenação, filtro, SLA) e demais modais.
       É a parte mais delicada do dia a dia: fazer em 2 passos (7a: desenho das linhas; 7b: edição de notas/cores).
- [ ] 8. Gráficos (`charts-v2.js`, `mini-grafico.js`, `timeline.js`).
- [ ] 9. Mapa de calor (`mapa-calor.js`, `mapa-calor-dash.js`).
- [ ] 10. Escala (`escala.js`).
- [ ] 11. BFM (`bfm-dash.js`).
- [ ] 12. CF Hub (`cf-hub.js`).
- [ ] 13. Apoio técnico, Minha conta e telas restantes.
- [ ] 14. Estado e dados num lugar só (`store.js`, `state.js`, `data-loader.js`) com hooks React.
- [ ] 15. Limpeza final: tirar o código antigo que não é mais usado e revisar temas (incluindo o de Natal, sem mudar o visual dele).
