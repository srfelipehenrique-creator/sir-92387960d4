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
- [x] 7. Janela de tickets e linhas da lista (`modal.js`) — concluída na v290 (só na BACKUP). Feito na v282 (só na BACKUP): os menus flutuantes
       "Classificar ticket" e "Definir Status" em `react/src/MenusTicket.jsx`.
       FALTA — as linhas. Uns 10 módulos mexem direto nelas no DOM (events.js, ticket-tags.js, shared-notes.js,
       vide-stack.js, lixeira.js, whatsapp-copy.js, persistence.js, mapa-calor.js, pdf-cf.js, applyPinnedSort):
       reordenam, escondem, inserem cabeçalhos de evento e trocam células. O React não pode desenhar as linhas enquanto
       eles movem os nós. Plano:
       7b. Modelo da lista: uma lista de tickets em memória (ordem, grupos de evento, filtros, vide, cor/status/notas)
           que esses módulos passam a ALTERAR em vez de mexer no DOM (um módulo por vez, ainda desenhando à moda antiga).
           [x] 7b-1 (v283, só na BACKUP): `js/lista-modelo.js` (SirLista) — ordem e separadores (novos, anteriores,
               aguardando, normalizados) como dados; applyPinnedSort usa o modelo. `SirLista.linhasDe(tk, chave)`
               monta as linhas só dos dados. Conferido contra o código antigo: 1.500 + 2.000 listas aleatórias, 0 diferenças.
           [x] 7b-2 (v284, só na BACKUP): filtros no modelo — SirLista.passaTexto/contagemTexto (busca) e
               passaEtiqueta/vazioPorEtiqueta ("Filtrar status ▾", com eventos 'ev:'). filterModalTable,
               applyTagFilter (ticket-tags.js) e o filtro de eventos (events.js) usam o modelo.
               Conferido: 1.500 listas aleatórias, backup (modelo) × principal (antigo), 0 diferenças.
           [x] 7b-3 (v285): grupos de evento/VIDE (SirLista.agrupar → events.js) e pilhas VIDE (SirLista.pilhasVide →
               vide-stack.js). Conferido: 800 listas aleatórias com eventos, VIDE, principal e filtros, 0 diferenças.
           [x] 7b-4 (v285): estado salvo no aparelho (SirLista.estadoParaSalvar → persistence.js) e "Copiar todos" do
               WhatsApp (SirLista.itensDasLinhas → whatsapp-copy.js). Conferido: 400 listas, 0 diferenças.
               Notas (getTicketNotes) e lixeira (trashEntry) já liam do estado em memória; só desenham na célula.
       7c. O React desenha o <tbody> inteiro a partir do modelo (ordem + grupos + filtros + pilhas VIDE), e cada módulo
           que hoje MEXE no DOM das linhas passa a pedir um novo desenho em vez de mexer. Passos (cada um conferido
           contra a principal, como na 7b):
           [x] 7c-1 (v286, só na BACKUP): `react/src/Tbody.jsx` — o React é DONO das linhas de #modal-tbody: cria,
               ordena e remove linhas, separadores, cabeçalhos/rodapés de evento e "Demais tickets". Cada linha é
               criada uma vez (memo congelado, data-uid único) com as células de buildRowHTML; openModal,
               applyPinnedSort e layoutEventGroups só montam a lista de entradas (`_tbR.entradas`) e pedem o desenho.
               Os outros módulos seguem decorando classes e o interior das células (o React não desfaz).
               Só modal.js e events.js criavam/removiam/moviam linhas — os dois passam pelo React.
               Conferido com o React no controle: roteiro de 12 passos, 800 listas com eventos/VIDE, 1.500 com
               filtros e 300 com estado salvo/cópia, backup × principal, 0 diferenças e sem erros.
           [x] 7c-2 (v287, só na BACKUP): o que aparece é estado do React (prop `vis` do Tbody): busca, "Filtrar status",
               aviso "Nenhum ticket com as classificações", cabeçalhos de evento (escondidos + contagem) e pilhas VIDE.
               O React aplica as mesmas marcações de antes (tag-hidden, display, hidden, vide-oculto, .vide-pilha)
               por efeito, sem apagar as classes dos outros módulos.
               Também (sugestões da revisão da 7c-1): o caminho antigo nunca zera uma lista do React (_tbProtegido)
               e o foco do teclado é mantido quando um evento reorganiza a lista.
               Conferido: roteiro de 12 ações, 800 listas com eventos/VIDE, 1.500 com filtros, 300 com estado/cópia,
               iguais à principal. ÚNICA diferença (de propósito, é correção): com "Filtrar status" num EVENTO,
               o código antigo montava as pilhas VIDE antes de aplicar o filtro de evento e mostrava as associadas
               soltas; na backup a pilha aparece igual à da lista sem filtro.
           [x] 7c-3 (v288, só na BACKUP): SLA da célula (relógio de 30 s, updateSlaCells) e brilho de SLA da linha
               (vide-stack brilhoLinhas) como estado do React (vis.slaHtml / vis.slaBrilho), aplicados só quando mudam.
               Conferido: 400 listas com SLA ok/perto/perdido, sem abertura, prazo próprio (HFC) e VIDE — 0 diferenças.
           [x] 7c-4 (v289, só na BACKUP): decorações das células passam pelo React — notas da equipe (renderNotesCell),
               classificação (renderTicketTag / renderAllTicketTags) e lixeira (trashDecorate) só sobem a revisão da linha
               (`_tbDecorar`, vis.decor); o efeito da linha no Tbody chama `window.SirDecor[nome](tr)` (o desenho de sempre).
               Ao reescrever a célula do SLA, a pílula da classificação e a data da lixeira são repostas (antes sumiam a
               cada 30 s até o próximo redesenho — correção). Botões do mapa ficam dentro da célula de notas.
               Conferido: 300 listas com notas/classificação/SLA iguais à principal (fora a classe 'pressable', que
               depende do quadro de animação nas duas).
           [x] 7c-5 (v290, só na BACKUP): `react/src/EdicaoTicket.jsx` — EditorNota (nova nota / editar: contador,
               Ctrl+Enter, Esc, responsável) no lugar de _snOpenInput, e BarraEvento ("Associar": criar evento em 2 passos
               ou VIDE com principal) no lugar do innerHTML de _evRenderBar; destaque da seleção (ev-chosen,
               ev-sel-principal, ev-in-other) é estado do Tbody (vis.sel). Conferido: roteiro de nota/evento/VIDE igual à
               principal + suítes anteriores sem diferença.
       ⇒ PARTE 7 CONCLUÍDA na backup (7a menus, 7b modelo, 7c React dono da lista).
- [x] 8. Gráficos (v291, só na BACKUP): `react/src/Graficos.jsx` — "RAL/REC por área" de cada grupo (colunas 3D;
       barras deitadas no celular) e Linha do Tempo (por hora, ≤/> 24h, pico, "agora", eixo fixo no celular) em JSX,
       com o mesmo SVG. charts-v2.js e timeline.js só preparam os dados e chamam o React; cliques, balão, rolagem e
       animação seguem iguais. Mini-gráfico de 24h dos cards já é desenhado dentro do CardCF (parte 5).
       Conferido: 600 + 600 casos aleatórios com SVG idêntico ao antigo e o painel montado igual à principal.
- [x] 9. Mapa de calor (v292–v293, só na BACKUP):
       - card do painel principal (`react/src/MapaPainel.jsx`): cabeçalho, filtros e rodapé; o mapa Leaflet segue
         imperativo dentro de .mp-map. Correções: "limpar" não apaga mais Período/Camada da tela; rótulo da tela cheia.
       - painel de Gestão "Mapa de Calor" (`react/src/MapaDash.jsx`): filtros, indicadores, pontos reincidentes,
         gráficos (evolução diária + 3 cartões de barras) e tabela; ícones via lucide-react.
       Conferido: 11 ações no card e 16 no painel de Gestão, iguais à principal.
       Fica para a parte 13: a janela "Inserir evento / endereço" (_mpJanela) e o relatório em PDF.
- [x] 10. Escala (`escala.js`, 2.500 linhas). Desde a v296 os recursos da backup valem também na principal (`SIR_RECURSOS`).
       [x] 10a (v294, só na BACKUP): barra de cima e paleta do pincel em `react/src/EscalaBarra.jsx` (navegação, visões,
           filtros, pílulas, agrupar/ordem, seletores, busca, exportar/importar/pintar/equipes/novo). Conferido: 16 ações
           + busca e troca de área iguais à principal. (A paleta aparece só com a escala carregada — sem servidor no teste.)
       [x] 10b (v295) grades em `react/src/EscalaGrades.jsx`: mês (com o pincel pintando células), semana, semana-grade do celular, ano e a linha do tempo do dia.
       [x] 10c (v297–v298) janelas em `EscalaGrades.jsx` (dia) e `react/src/EscalaJanelas.jsx`: técnico, equipes (transferência), dia, preencher mês, importar.
- [x] 11. BFM (`bfm-dash.js`) — v299: abas, as 3 visões e a janela de edição em `react/src/BfmDash.jsx`.
- [x] 12. CF Hub (`cf-hub.js`). 12a (v300): números do topo, Em Campo Agora e colunas de tickets em `react/src/CfHub.jsx`. 12b (v301): controles e gráficos do mapa (o mapa Leaflet segue em cf-hub.js) e o relatório.
- [x] 13. Apoio técnico, Minha conta e telas restantes. 13a (v302): Apoio técnico em `react/src/ApoioTecnico.jsx`. 13b (v303): Minha conta em `react/src/MinhaConta.jsx`. 13c (v304): janela de endereço do evento do mapa em `react/src/MapaEndereco.jsx` (o relatório em PDF é desenhado pelo jsPDF, sem tela para migrar). 13d (v305): Usuários e acessos em `react/src/Usuarios.jsx`. 13e (v306): Visão SIR — tela de acesso e área de trabalho em `react/src/SirVisao.jsx` 13f (v307): áreas, barra, tabela e gaveta da Visão SIR. v308: janelas de e-mail e plantão da Visão SIR. 13g (v309): janela Meu coletor em `react/src/Coletor.jsx`; os pedaços pequenos (menu da conta, predefinições, áreas do Cop Rede, HUD) ficam para a limpeza da parte 15.
- [x] 14. Estado e dados num lugar só (`store.js`, `state.js`, `data-loader.js`) com hooks React.
       v310: `src/js/estado.js` (SirEstado) junta os dados do SIR (modalData/appState), o aviso de dados novos
       (o data-loader chama SirEstado.avisar, que também dispara sir:data-ready) e as preferências (SirStore).
       Painel Geral e Visão SIR já assinam por SirEstado.assinar. Hooks em `react/src/estado.js`:
       useSirDados() e useSirPreferencia(nome) (expostos em SirReact), para os componentes que forem
       ficando independentes. Os demais ouvintes de sir:data-ready seguem funcionando (o evento continua).
- [x] 15. Limpeza final: tirar o código antigo que não é mais usado e revisar temas (incluindo o de Natal, sem mudar o visual dele).
       v311: o usuário escolheu MANTER o desenho antigo como reserva (se o react-ilhas.js não baixar, a tela continua funcionando).
       Liguei na principal os recursos que ainda checavam o endereço /backup/ (tela de carregamento nova, camada de rede,
       espera na busca, esqueleto dos módulos, lista de tickets no celular, espera na busca de equipes) e corrigi os
       comentários "só na BACKUP". Tema de Natal conferido por captura: React e desenho antigo iguais.
       Ficam no endereço /backup/ só a identificação: selo, título, ícone verde, caches e a chave da última tela.
