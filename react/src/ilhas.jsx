// Ponto de entrada das ilhas React do SIR.
// Gera src/js/react-ilhas.js (script normal, sem módulos) com: node scripts/build-react.mjs
// O resto do SIR continua em JavaScript puro e chama:
//   SirReact.montarCartoes(elemento, [{ tipo, titulo, valor, vencidos, sub, classeNum, aoClicar }])
//   SirReact.montarTotais(elemento, cartoes, acoes)   (parte 4: faixa de totais do painel principal)
//   SirReact.montarTiles(elemento, cards, acoes)      (parte 5: cards de CF de um grupo)
//   SirReact.montarBarraTickets(el, props) / montarRodapeTickets(el, props)   (parte 6: lista de tickets)
//   SirReact.montarMenuClassificar(el, props) / montarMenuStatus(el, props)  (parte 7: menus das linhas)
//   SirReact.montarTbody(tbody, { entradas, linhas, geracao })               (parte 7c: linhas da lista)
//   SirReact.montarEditorNota(el, props) / montarBarraEvento(el, props)         (parte 7c-5: edições)
//   SirReact.montarGrafico(el, props) / montarLinhaTempo(el, props)            (parte 8: gráficos)
//   SirReact.montarMapaPainel({ cabecalho, filtros, rodape }, props)          (parte 9: card do mapa de calor)
//   SirReact.montarDashMapa(parte, el, props)   parte: filtros|kpis|hotspots|graficos|tabela (parte 9: Gestão)
//   SirReact.montarEscala({ barra, paleta, conteudo }, props)                  (parte 10: Escala)
//   SirReact.desmontar(elemento)
import { createRoot } from 'react-dom/client';
import { flushSync } from 'react-dom';
import StatsCard from './StatsCard.jsx';
import CardTotal from './CardTotal.jsx';
import CardCF from './CardCF.jsx';
import { BarraTickets, RodapeTickets } from './TicketsBarra.jsx';
import { MenuClassificar, MenuStatus } from './MenusTicket.jsx';
import Tbody from './Tbody.jsx';
import { EditorNota, BarraEvento } from './EdicaoTicket.jsx';
import { GraficoAreas, LinhaTempo } from './Graficos.jsx';
import { CabecalhoMapa, FiltrosMapa, RodapeMapa } from './MapaPainel.jsx';
import { FiltrosDash, KpisDash, HotspotsDash, GraficosDash, TabelaDash } from './MapaDash.jsx';
import { EscalaBarra, EscalaPaleta } from './EscalaBarra.jsx';
import { EscalaConteudo, FormDia } from './EscalaGrades.jsx';
import { JanelaEscala } from './EscalaJanelas.jsx';
import { AbasBfm, CorpoBfm } from './BfmDash.jsx';
import { CfHubParte } from './CfHub.jsx';
import { AtalhosApoio, FileirasApoio } from './ApoioTecnico.jsx';
import { MinhaConta } from './MinhaConta.jsx';
import { JanelaEndereco } from './MapaEndereco.jsx';
import { AbasUsuarios, CorpoUsuarios } from './Usuarios.jsx';
import { JanelaColetor } from './Coletor.jsx';
import { useSirDados, useSirPreferencia } from './estado.js';
import { SirLogin, SirWorkspace, SvAreas, SvSubbar, SvTabela, SvGaveta, SvEmail, SvTecs, SvPlantao } from './SirVisao.jsx';
import { Fragment } from 'react';
import CSS from './estilos.css';

const raizes = new WeakMap();

function injetarEstilos() {
  if (document.getElementById('sir-react-estilos')) return;
  const s = document.createElement('style');
  s.id = 'sir-react-estilos';
  s.textContent = CSS;
  document.head.appendChild(s);
}

function GradeCartoes({ cartoes }) {
  return (
    <div className="sr-grade">
      {cartoes.map((c) => (
        <StatsCard key={c.tipo} {...c} />
      ))}
    </div>
  );
}

function montarCartoes(el, cartoes) {
  if (!el) return;
  injetarEstilos();
  let raiz = raizes.get(el);
  if (!raiz) {
    raiz = createRoot(el);
    raizes.set(el, raiz);
  }
  raiz.render(<GradeCartoes cartoes={Array.isArray(cartoes) ? cartoes : []} />);
}

function FaixaTotais({ cartoes, acoes }) {
  return cartoes.map((c) => <CardTotal key={c.chave} c={c} acoes={acoes} />);
}

function raizDe(el) {
  let raiz = raizes.get(el);
  if (!raiz) {
    el.textContent = '';   /* o elemento pode vir com os cartões antigos dentro (troca do HTML antigo pelo React) */
    raiz = createRoot(el);
    raizes.set(el, raiz);
  }
  return raiz;
}

function montarTotais(el, cartoes, acoes) {
  if (!el) return;
  const raiz = raizDe(el);
  /* desenha na hora (sem esperar o agendador do React): a faixa nunca fica vazia nem por um quadro */
  flushSync(() => raiz.render(<FaixaTotais cartoes={Array.isArray(cartoes) ? cartoes : []} acoes={acoes} />));
}

function montarTiles(el, cards, acoes) {
  if (!el) return;
  const raiz = raizDe(el);
  const lista = Array.isArray(cards) ? cards : [];
  flushSync(() => raiz.render(lista.map((c) => <CardCF key={c.cf} c={c} acoes={acoes} />)));
}

function montarBarraTickets(el, props) {
  if (!el) return;
  const raiz = raizDe(el);
  flushSync(() => raiz.render(<BarraTickets {...props} />));
}

function montarRodapeTickets(el, props) {
  if (!el) return;
  const raiz = raizDe(el);
  flushSync(() => raiz.render(<RodapeTickets {...props} />));
}

function montarMenuClassificar(el, props) {
  if (!el) return;
  const raiz = raizDe(el);
  flushSync(() => raiz.render(<MenuClassificar {...props} />));
}

function montarMenuStatus(el, props) {
  if (!el) return;
  const raiz = raizDe(el);
  flushSync(() => raiz.render(<MenuStatus {...props} />));
}

function montarTbody(el, props) {
  if (!el) return;
  const raiz = raizDe(el);
  flushSync(() => raiz.render(<Tbody {...props} />));
}

function montarEditorNota(el, props) {
  if (!el) return;
  const raiz = raizDe(el);
  flushSync(() => raiz.render(<EditorNota {...props} />));
}

function montarBarraEvento(el, props) {
  if (!el) return;
  const raiz = raizDe(el);
  flushSync(() => raiz.render(<BarraEvento {...props} />));
}

function montarGrafico(el, props) {
  if (!el) return;
  const raiz = raizDe(el);
  flushSync(() => raiz.render(<GraficoAreas {...props} />));
}

/* chave: muda quando a Linha do Tempo deve ANIMAR de novo (nós novos = a animação de entrada roda) */
function montarLinhaTempo(el, props) {
  if (!el) return;
  const raiz = raizDe(el);
  flushSync(() => raiz.render(<Fragment key={props.chave}><LinhaTempo {...props} /></Fragment>));
}

function montarMapaPainel(els, p) {
  if (!els) return;
  flushSync(() => {
    if (els.cabecalho) raizDe(els.cabecalho).render(<CabecalhoMapa {...p.cabecalho} />);
    if (els.filtros) raizDe(els.filtros).render(<FiltrosMapa {...p.filtros} />);
    if (els.rodape) raizDe(els.rodape).render(<RodapeMapa {...p.rodape} />);
  });
}

const PARTES_DASH_MAPA = { filtros: FiltrosDash, kpis: KpisDash, hotspots: HotspotsDash, graficos: GraficosDash, tabela: TabelaDash };
function montarDashMapa(parte, el, props) {
  const C = PARTES_DASH_MAPA[parte];
  if (!el || !C) return;
  const raiz = raizDe(el);
  flushSync(() => raiz.render(<C {...props} />));
}

function montarEscala(els, p) {
  if (!els) return;
  flushSync(() => {
    if (els.barra) raizDe(els.barra).render(<EscalaBarra {...p.barra} />);
    if (els.paleta) raizDe(els.paleta).render(<EscalaPaleta {...p.paleta} />);
    if (els.conteudo) raizDe(els.conteudo).render(<EscalaConteudo {...p.conteudo} />);
    if (els.dia) raizDe(els.dia).render(<FormDia {...p.dia} />);   /* parte 10c-1: janela do dia */
    if (els.janela) raizDe(els.janela).render(<JanelaEscala {...p.janela} />);   /* parte 10c: técnico, equipes, preencher, importar */
  });
}

// parte 11: painel BFM (abas e corpo com a janela de edição)
function montarBfm(els, p) {
  if (!els) return;
  flushSync(() => {
    if (els.abas) raizDe(els.abas).render(<AbasBfm {...p} />);
    if (els.corpo) raizDe(els.corpo).render(<CorpoBfm {...p} />);
  });
}

// parte 12: CF Hub (cada parte num espaço próprio: kpis, plantao, tickets)
function montarCfHub(el, p) {
  if (!el) return;
  flushSync(() => { raizDe(el).render(<CfHubParte {...p} />); });
}

// parte 13a: Apoio técnico (atalhos e fileiras de cartões)
function montarApoio(els, p) {
  if (!els) return;
  flushSync(() => {
    if (els.atalhos) raizDe(els.atalhos).render(<AtalhosApoio {...p} />);
    if (els.fileiras) raizDe(els.fileiras).render(<FileirasApoio {...p} />);
  });
}

// parte 13b: janela Minha conta
function montarMinhaConta(el, p) {
  if (!el) return;
  flushSync(() => { raizDe(el).render(<MinhaConta {...p} />); });
}

// parte 13c: janela de endereço do evento (desenhada uma vez; mapa-calor.js mexe nos campos depois)
function montarJanelaEndereco(el, p) {
  if (!el) return;
  flushSync(() => { raizDe(el).render(<JanelaEndereco {...p} />); });
}

// parte 13d: Usuários e acessos (o corpo é recriado a cada desenho, como antes, pela `key`)
function montarUsuarios(els, p) {
  if (!els) return;
  flushSync(() => {
    if (els.abas) raizDe(els.abas).render(<AbasUsuarios abas={p.abas} atual={p.aba} />);
    if (els.corpo) raizDe(els.corpo).render(<CorpoUsuarios key={p.rev} {...p} />);
  });
}

// parte 13e: Visão SIR (tela recriada a cada desenho pela `key`, como o innerHTML fazia)
function montarSirVisao(el, p) {
  if (!el) return;
  const T = { login: SirLogin, workspace: SirWorkspace, areas: SvAreas, subbar: SvSubbar, tabela: SvTabela, gaveta: SvGaveta, email: SvEmail, tecs: SvTecs, plantao: SvPlantao }[p.tela];
  if (!T) return;
  flushSync(() => { raizDe(el).render(<T key={p.rev} {...p} />); });
}

// parte 13g: janela Meu coletor (desenhada uma vez)
function montarColetor(el, p) {
  if (!el) return;
  flushSync(() => { raizDe(el).render(<JanelaColetor {...p} />); });
}

function desmontar(el) {
  const raiz = raizes.get(el);
  if (raiz) {
    raiz.unmount();
    raizes.delete(el);
  }
}

window.SirReact = {
  versao: 20, useSirDados, useSirPreferencia, montarColetor, montarSirVisao, montarUsuarios, montarJanelaEndereco, montarMinhaConta, montarApoio, montarCfHub, montarBfm, montarCartoes, montarTotais, montarTiles, montarBarraTickets, montarRodapeTickets,
  montarMenuClassificar, montarMenuStatus, montarTbody, montarEditorNota, montarBarraEvento,
  montarGrafico, montarLinhaTempo, montarMapaPainel, montarDashMapa, montarEscala, desmontar,
};
