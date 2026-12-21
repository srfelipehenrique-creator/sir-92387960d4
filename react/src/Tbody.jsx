// Parte 7c da migração: o React passa a ser DONO das linhas da lista de tickets (#modal-tbody):
// ele cria, ordena e remove as linhas, os separadores ("Anteriores", "Aguardando", "Normalizados"),
// os cabeçalhos/rodapés de EVENTO/VIDE e a linha "Demais tickets". A ordem vem do modelo (js/lista-modelo.js).
//
// Cada linha de ticket é criada UMA vez (memo que nunca redesenha) com o mesmo HTML de células de antes.
// Depois disso, os outros módulos (notas da equipe, etiquetas, SLA, VIDE, lixeira, filtros, seleção de evento)
// continuam mexendo só em classes e DENTRO das células, e o React não desfaz isso: ele só move a linha inteira
// quando a ordem muda. (Passar essas decorações para o React são os próximos passos — ver docs/migracao-react.md.)
import { memo } from 'react';

const congelado = () => true;   /* props iguais "para sempre": o React nunca reescreve a linha */

const LinhaTicket = memo(function LinhaTicket({ d }) {
  return (
    <tr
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
}, congelado);

const LinhaHTML = memo(function LinhaHTML({ classe, ev, cor, html }) {
  return (
    <tr
      className={classe}
      data-ev={ev || undefined}
      style={cor ? { '--evc': cor } : undefined}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}, congelado);

export default function Tbody({ entradas, linhas, geracao }) {
  return entradas.map((e) => {
    const k = `${geracao}:`;
    switch (e.tipo) {
      case 'linha': {
        const d = linhas.get(e.id);
        return d ? <LinhaTicket key={k + 't:' + e.id} d={d} /> : null;
      }
      case 'sep':
        return <LinhaHTML key={k + 's:' + e.classe} classe={'separator-row ' + e.classe} html={`<td colspan="10">${e.html}</td>`} />;
      case 'evHead':
        /* a chave inclui a quantidade: muda o número de tickets, o cabeçalho é recriado */
        return <LinhaHTML key={k + 'h:' + e.evId + ':' + e.n} classe="ev-row ev-head" ev={e.evId} cor={e.cor} html={e.html} />;
      case 'evFoot':
        return <LinhaHTML key={k + 'f:' + e.evId} classe="ev-row ev-foot" ev={e.evId} cor={e.cor} html='<td colspan="10"></td>' />;
      case 'evRest':
        return <LinhaHTML key={k + 'r'} classe="ev-row ev-rest" html='<td colspan="10">Demais tickets — fora dos eventos</td>' />;
      case 'vazio':
        return <LinhaHTML key={k + 'vazio'} classe="" html={`<td colspan="10"><div class="empty-state">${e.html}</div></td>`} />;
      default:
        return null;
    }
  });
}
