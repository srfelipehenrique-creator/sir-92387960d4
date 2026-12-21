// Parte 7c da migração: o React é DONO das linhas da lista de tickets (#modal-tbody).
//
// 7c-1 (v286): o React cria, ordena e remove as linhas, os separadores ("Anteriores", "Aguardando",
//   "Normalizados"), os cabeçalhos/rodapés de EVENTO/VIDE e a linha "Demais tickets". A ordem vem do modelo
//   (js/lista-modelo.js). Cada linha de ticket nasce uma vez, com o mesmo HTML de células de antes.
// 7c-5 (v290): destaque da seleção de evento (vis.sel); editor de nota e barra Associar em EdicaoTicket.jsx.
// 7c-4 (v289): decorações das células (notas, classificação, lixeira) aplicadas pelo React quando a revisão sobe.
// 7c-3 (v288): SLA (relógio de 30 s) e brilho de SLA da linha também como estado (slaHtml, slaBrilho).
// 7c-2 (v287): o que APARECE também é estado do React (prop `vis`): busca por texto, "Filtrar status",
//   aviso de lista vazia, cabeçalhos de evento (escondidos + contagem de visíveis) e as pilhas VIDE.
//   O React aplica as MESMAS marcações de antes (classe tag-hidden, style.display, atributo hidden, classes
//   vide-oculto / vide-head-oculto, bloco .vide-pilha) por efeito, mexendo só no que é dele — assim as classes
//   que outros módulos põem na linha (eventos, etiquetas, SLA…) continuam lá.
import { memo, useLayoutEffect, useRef } from 'react';

const VAZIO = new Set();
const SEM_PILHAS = new Map();

/* liga/desliga uma marcação na linha sem tocar nas outras classes */
const BRILHOS = ['sla-glow-ok', 'sla-glow-warn', 'sla-glow-lost'];
/* 7c-3 (v288): SLA da linha — texto da célula .sla-col e brilho da linha (só quando mudam) */
function aplicarSla(tr, slaHtml, slaBrilho) {
  if (!tr) return;
  if (slaHtml != null) {
    const cel = tr.querySelector('td.sla-col');
    if (cel && cel.dataset.sirSla !== slaHtml) {
      cel.innerHTML = slaHtml; cel.dataset.sirSla = slaHtml;
      /* 7c-4: a célula do SLA também leva a pílula da classificação e a data da lixeira — repõe */
      decorar(tr, ['etiqueta', 'lixeira']);
    }
  }
  if (slaBrilho != null) BRILHOS.forEach(c => tr.classList.toggle(c, c === slaBrilho));
}

/* 7c-4 (v289): decorações das células (notas da equipe, classificação, lixeira) — o desenho de cada uma está
   em window.SirDecor[nome](tr) (o código de sempre, em shared-notes.js, ticket-tags.js, lixeira.js); o QUANDO
   desenhar é do React: cada módulo só sobe a revisão (decor[nome]) da linha e o efeito aplica */
function decorar(tr, nomes) {
  const D = window.SirDecor || {};
  for (const n of nomes) { if (typeof D[n] === 'function') { try { D[n](tr); } catch (e) { window._sirIgnora?.(e, 'Tbody:' + n); } } }
}

function aplicar(tr, { tagOculta, textoOculto, videOculto, pilha }) {
  if (!tr) return;
  tr.classList.toggle('tag-hidden', !!tagOculta);
  tr.style.display = textoOculto ? 'none' : '';
  tr.classList.toggle('vide-oculto', !!videOculto);
  /* pilha VIDE: bloco dentro da 4ª célula (designação) do principal, como em vide-stack.js */
  const atual = tr.querySelector(':scope > td > .vide-pilha');
  if (atual && atual.dataset.sirHtml === (pilha || '')) return;
  if (atual) atual.remove();
  if (!pilha) return;
  const host = tr.querySelector('td:nth-child(4)') || tr.querySelector('td.obs-cell');
  if (!host) return;
  const div = document.createElement('div');
  div.className = 'vide-pilha';
  div.innerHTML = pilha;
  div.dataset.sirHtml = pilha;
  host.appendChild(div);
}

const LinhaTicket = memo(function LinhaTicket({ d, tagOculta, textoOculto, videOculto, pilha, pilhaRev, slaHtml, slaBrilho, decor, sel }) {
  const ref = useRef(null);
  /* 7c-5 (v290): destaque da seleção de EVENTO/VIDE ('c' escolhido, 'p' principal, 'o' já está em outro evento) */
  useLayoutEffect(() => {
    const tr = ref.current; if (!tr) return;
    tr.classList.toggle('ev-chosen', sel.includes('c'));
    tr.classList.toggle('ev-sel-principal', sel.includes('p'));
    tr.classList.toggle('ev-in-other', sel.includes('o'));
  }, [sel]);
  const feitos = useRef({});
  useLayoutEffect(() => {
    if (!decor) return;
    const mudou = Object.keys(decor).filter(n => feitos.current[n] !== decor[n]);
    mudou.forEach(n => { feitos.current[n] = decor[n]; });
    decorar(ref.current, mudou);
  }, [decor]);
  useLayoutEffect(() => { aplicarSla(ref.current, slaHtml, slaBrilho); }, [slaHtml, slaBrilho]);
  /* pilhaRev: a cada remontagem de pilhas a linha do principal confere de novo se o bloco ainda está lá */
  useLayoutEffect(() => { aplicar(ref.current, { tagOculta, textoOculto, videOculto, pilha }); },
    [tagOculta, textoOculto, videOculto, pilha, pilhaRev]);
  return (
    <tr
      ref={ref}
      className={d.classe}
      data-ticket={d.ticket}
      data-identity={d.identity}
      data-uid={d.uid}
      data-ral-mae={d.ralMae}
      data-event-color="none"
      data-obs-status="none"
      data-abertura={d.abertura}
      data-sla-h={d.slaH || undefined}
      data-extra={d.extra}
      dangerouslySetInnerHTML={{ __html: d.celulas }}
    />
  );
}, (a, b) => a.d === b.d && a.tagOculta === b.tagOculta && a.textoOculto === b.textoOculto
  && a.videOculto === b.videOculto && a.pilha === b.pilha && a.pilhaRev === b.pilhaRev
  && a.slaHtml === b.slaHtml && a.slaBrilho === b.slaBrilho && a.decor === b.decor && a.sel === b.sel);

/* Linhas de apoio (separador, cabeçalho/rodapé de evento, "Demais", avisos): HTML fixo + marcações por efeito */
const LinhaHTML = memo(function LinhaHTML({ classe, ev, cor, html, oculta, modoOculta, contagem, videOculto }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const tr = ref.current; if (!tr) return;
    if (modoOculta === 'display') tr.style.display = oculta ? 'none' : '';
    else if (modoOculta === 'hidden') tr.hidden = !!oculta;
    if (contagem != null) {
      const c = tr.querySelector('.ev-count');
      if (c) c.textContent = `${contagem} ticket${contagem === 1 ? '' : 's'}`;
    }
    if (ev) tr.classList.toggle('vide-head-oculto', !!videOculto);
  }, [html, oculta, modoOculta, contagem, videOculto, ev]);   /* html: se o React reescrever a linha, reaplica */
  return (
    <tr
      ref={ref}
      className={classe}
      data-ev={ev || undefined}
      style={cor ? { '--evc': cor } : undefined}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}, (a, b) => a.html === b.html && a.oculta === b.oculta && a.modoOculta === b.modoOculta
  && a.contagem === b.contagem && a.videOculto === b.videOculto);

export default function Tbody({ entradas, linhas, geracao, vis = {} }) {
  const tagOc = vis.tagOculto || VAZIO, txtOc = vis.textoOculto || VAZIO;
  const videOc = vis.videOcultas || VAZIO, pilhas = vis.pilhas || SEM_PILHAS;
  const headOc = vis.headOculto || VAZIO, headVide = vis.headVide || VAZIO, contagens = vis.contagens || SEM_PILHAS;
  const slaHtml = vis.slaHtml || SEM_PILHAS, slaBrilho = vis.slaBrilho || SEM_PILHAS, decor = vis.decor || SEM_PILHAS;
  const k = `${geracao}:`;
  const out = entradas.map((e) => {
    switch (e.tipo) {
      case 'linha': {
        const d = linhas.get(e.id);
        return d ? (
          <LinhaTicket key={k + 't:' + e.id} d={d} tagOculta={tagOc.has(e.id)} textoOculto={txtOc.has(e.id)}
            videOculto={videOc.has(e.id)} pilha={pilhas.get(e.id) || ''} pilhaRev={pilhas.has(e.id) ? vis.pilhaRev : 0}
            slaHtml={slaHtml.has(e.id) ? slaHtml.get(e.id) : null} slaBrilho={slaBrilho.has(e.id) ? slaBrilho.get(e.id) : null}
            decor={decor.get(e.id) || null} sel={(vis.sel && vis.sel.get(e.id)) || ''} />
        ) : null;
      }
      case 'sep':
        return <LinhaHTML key={k + 's:' + e.classe} classe={'separator-row ' + e.classe} html={`<td colspan="10">${e.html}</td>`}
          oculta={!!vis.busca} modoOculta="display" />;
      case 'evHead':
        return <LinhaHTML key={k + 'h:' + e.evId} classe="ev-row ev-head" ev={e.evId} cor={e.cor} html={e.html}
          oculta={headOc.has(e.evId)} modoOculta="hidden" contagem={contagens.has(e.evId) ? contagens.get(e.evId) : null}
          videOculto={headVide.has(e.evId)} />;
      case 'evFoot':
        return <LinhaHTML key={k + 'f:' + e.evId} classe="ev-row ev-foot" ev={e.evId} cor={e.cor} html='<td colspan="10"></td>'
          oculta={headOc.has(e.evId)} modoOculta="hidden" videOculto={headVide.has(e.evId)} />;
      case 'evRest':
        return <LinhaHTML key={k + 'r'} classe="ev-row ev-rest" html='<td colspan="10">Demais tickets — fora dos eventos</td>'
          oculta={!!vis.restoOculto} modoOculta="hidden" />;
      case 'vazio':
        return <LinhaHTML key={k + 'vazio'} classe="" html={`<td colspan="10"><div class="empty-state">${e.html}</div></td>`} />;
      default:
        return null;
    }
  });
  if (vis.tfVazio) {
    out.push(<LinhaHTML key={k + 'tf'} classe="tf-empty-row" html='<td colspan="10">Nenhum ticket com as classificações selecionadas.</td>' />);
  }
  return out;
}
