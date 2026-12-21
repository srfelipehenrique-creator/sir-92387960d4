// Parte 6 da migração: controles da lista de tickets (antes criados à mão em js/tickets-ui.js).
//  - BarraTickets: botão Cards/Lista e botão de opções (ordenar, filtrar status, CSV), ao lado da busca
//  - RodapeTickets: "N tickets encontrados" (toque: volta ao topo)
// Mantém os mesmos ids e classes (#btn-tk-view, #btn-tk-opts, #tk-foot), então o CSS e os temas não mudam.
// As linhas da lista continuam em js/modal.js (parte 7).

export function BarraTickets({ vista, opcoesAbertas, aoTrocarVista, aoOpcoes }) {
  const cards = vista !== 'list';
  const tituloVista = cards ? 'Exibindo em cards — toque para ver em lista' : 'Exibindo em lista — toque para ver em cards';
  const tituloOpc = 'Opções: ordenar, filtrar status e exportar CSV';
  return (
    <>
      <button
        type="button"
        id="btn-tk-opts"
        className="btn-tk-opts"
        title={tituloOpc}
        aria-label={tituloOpc}
        aria-expanded={String(!!opcoesAbertas)}
        onClick={() => aoOpcoes(!opcoesAbertas)}
      />
      <button
        type="button"
        id="btn-tk-view"
        className="btn-tk-view"
        data-view-now={cards ? 'cards' : 'list'}
        title={tituloVista}
        aria-label={tituloVista}
        onClick={aoTrocarVista}
      />
    </>
  );
}

export function RodapeTickets({ n, aoTopo }) {
  const txt = n === 0 ? 'Nenhum ticket encontrado' : `${n} ticket${n === 1 ? '' : 's'} encontrado${n === 1 ? '' : 's'}`;
  return (
    <button type="button" id="tk-foot" className="tk-foot" title="Voltar ao início da lista" onClick={aoTopo}>
      <span id="tk-foot-txt">{n == null ? '' : txt}</span>
    </button>
  );
}
