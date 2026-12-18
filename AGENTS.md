# SIR Dashboard — regras de trabalho

## Endereço único: Cloudflare Pages (desde a v262)

| Versão | Endereço | De onde vem |
|---|---|---|
| **Principal** (usada no dia a dia) | `https://sir-coprede.pages.dev/` | `src/` → build `scripts/build-protegido.mjs` → `dist/` |
| **Backup** (testes) | `https://sir-coprede.pages.dev/backup/` | mesma `src/` → `dist/backup/` |
| **Fonte** (onde se edita) | — | `src/` |

O endereço antigo do GitHub Pages (`…github.io/sir-92387960d4/` e `/backup/`) só ENCAMINHA para o Cloudflare:
a raiz e `backup/` do repositório têm apenas `index.html`/`404.html` (redirecionam mantendo o caminho) e um `sw.js`
que desinstala o service worker antigo. `data/` continua na raiz porque o Worker lê `nodes.enc.json` e `ots.enc.json`
pelo raw.githubusercontent.com.

1. **Toda alteração no dashboard é feita SÓ dentro de `src/`.** Não editar a raiz nem `backup/`: são geradas.
2. Depois de editar: rodar `node scripts/gerar.mjs` (refaz `css/pacote.css` e `js/pacote.js` em `src/` e o encaminhamento)
   e `node scripts/verificar.mjs` (confere a `src/`). Para testar o build: `node scripts/build-protegido.mjs`.
3. Quando o usuário disser **"publique na principal"** (ou "publique"): rodar os dois comandos acima, commitar e enviar
   ao ramo `main` — o workflow "Publicar SIR (Cloudflare Pages)" publica Principal e Backup juntas.
4. Ficam fora da geração (existem só na raiz e servem às duas versões):
   `worker/` (servidor de notificações/nodes no Cloudflare), `.github/` (publicações automáticas),
   `docs/`, `scripts/`, `CLAUDE.md`, `AGENTS.md`, `.nojekyll`.
   Mudança nesses itens afeta as duas versões — avisar o usuário antes.
5. O código é o mesmo nas duas versões. A backup se identifica sozinha pelo endereço (`/backup/`):
   selo "BACKUP" no rodapé, título da aba com "BACKUP ·" e caches próprios do service worker
   (`sir-backup-vNN`). Não criar diferenças manuais entre as duas.
6. A cada mudança: aumentar a versão em `js/layout-v2.js` (`SIR_APP_VERSION`) e no `sw.js` (`CACHE_NAME`),
   sempre com o mesmo número.
7. As duas versões estão no mesmo endereço de site, então compartilham as preferências salvas no aparelho
   (localStorage) e a chave de acesso. Mudanças no formato de dados salvos precisam continuar lendo o formato antigo.
7. **Pacote (desde a v255):** o `index.html` carrega `css/pacote.css` e `js/pacote.js`, gerados pelo `scripts/gerar.mjs`
   juntando os arquivos listados em `scripts/pacote.json` (na mesma ordem). Edite os arquivos de origem, nunca o pacote.
   Arquivo novo do painel: incluir em `scripts/pacote.json` (não no `index.html`). Sem rodar o `gerar.mjs`, a mudança não aparece.

## Outras regras do usuário
- Não publicar na principal sem o pedido "publique na principal" (ou "publique").
- Se o usuário não aprovar uma versão, oferecer voltar para até 5 versões anteriores (a imediatamente anterior primeiro).
- Padrão de design e direção de arte: especialista em **Nano Banana** (sempre utilizando o modelo mais atual da família Nano Banana para ativos/imagens) aliado às referências dos **melhores sistemas e estúdios de design do mundo** (Apple HIG, Linear, Stripe, Vercel, Pixar, Disney e Ubisoft HUD craft), mantendo contraste AA/AAA, hierarquia limpa e responsividade.

## Revisão automática por agentes (desde a v78)
Depois de cada alteração em `src/` e ANTES de enviar ao GitHub, rodar os agentes de revisão **sem esperar o usuário pedir**.
As definições ficam em `.claude/agents/`. Rodar em paralelo os que se aplicam:

| Quando | Agente | Skills que ele usa |
|---|---|---|
| Qualquer mudança de tela (layout, cor, texto, animação) | `sir-visual` | frontend-design, design:design-critique, design:design-system, design:ux-copy |
| Mudança em gráfico, cartão de números, mapa de calor | `sir-graficos` | dataviz |
| Qualquer mudança de tela | `sir-acessibilidade` | design:accessibility-review |
| Toda mudança de código (sempre) | `sir-codigo` | engineering:code-review, engineering:debug, engineering:testing-strategy |
| Pedido "publique na principal" / "publique" | `sir-publicacao` | engineering:deploy-checklist |

**Economia (pedido do usuário, desde a v86):** o esforço da revisão acompanha o tamanho da mudança.
- Mudança pequena (texto, cor, 1–2 arquivos, poucas linhas): sem agentes — só `node --check` e, se for visual, uma captura.
- Mudança média: UM agente só (`sir-codigo`, ou `sir-visual` se for só tela), pedindo resposta curta.
- Mudança grande (vários arquivos, recurso novo) ou "publique": os agentes que se aplicam, em paralelo.
- Agentes rodam em modelo mais barato (haiku; sonnet para código e publicação) com esforço baixo.
- Nunca comprar créditos nem fazer qualquer pagamento.

Como agir com o resultado:
- Itens **[corrigir agora]**: corrigir na hora e rodar de novo só o agente que apontou.
- Itens **[sugestão]**: não aplicar sozinho; listar em 1–3 linhas no fim da resposta para o usuário escolher.
- Na resposta ao usuário, dizer em uma linha que a revisão passou (ou o que foi corrigido), sem detalhar o processo.
- Ferramenta sem agentes (ex.: Antigravity): seguir o "Checklist" de cada arquivo em `.claude/agents/` como roteiro de revisão.
