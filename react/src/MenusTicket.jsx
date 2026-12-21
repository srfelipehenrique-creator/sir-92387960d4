// Parte 7 (primeiro passo) da migração: os dois menus flutuantes das linhas da lista de tickets.
//  - MenuClassificar: "Classificar ticket" (antes montado à mão em js/ticket-tags.js → showTagPicker)
//  - MenuStatus: "Definir Status" (antes em js/modal.js → showObsPicker)
// O React desenha só o conteúdo, com as mesmas classes e data-key de antes. A caixa do menu
// (#tag-picker-popup / #obs-picker-popup), a posição, o fechar com Esc/clique fora e o que acontece
// ao escolher continuam no código antigo: ele lê o data-key do botão clicado.
// As LINHAS da lista seguem no código antigo: uns 10 módulos (eventos, etiquetas, notas, vide, lixeira…)
// reordenam e escondem linhas direto no DOM, e precisam virar estado React juntos (ver docs/migracao-react.md).

export function MenuClassificar({ tags, atual }) {
  return (
    <>
      <div className="tag-picker-head">Classificar ticket</div>
      {tags.map((t) => (
        <button
          key={t.key}
          type="button"
          className={`tag-opt${t.key === atual ? ' active' : ''}`}
          data-key={t.key}
          style={{ background: t.bg, color: t.fg }}
        >
          {t.label}
        </button>
      ))}
      <button type="button" className={`tag-opt tag-clear${atual === 'none' ? ' active' : ''}`} data-key="none">
        Sem classificação
      </button>
    </>
  );
}

export function MenuStatus({ status, atual }) {
  return (
    <>
      <div className="obs-picker-header">Definir Status</div>
      {status.map((s) => (
        <button key={s.key} className={`obs-picker-option${atual === s.key ? ' active' : ''}`} data-key={s.key}>
          <span className="obs-picker-dot" style={{ background: s.color }} />
          {s.label}
        </button>
      ))}
      <div className="obs-picker-sep" />
      <button className="obs-picker-clear" data-key="none">× Remover status</button>
    </>
  );
}
