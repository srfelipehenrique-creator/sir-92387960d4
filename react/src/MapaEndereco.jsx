// Parte 13c da migração: janela "Endereço do evento" do mapa de calor (js/mapa-calor.js) em React.
// O React desenha a janela uma vez (mesmo HTML de antes); depois mapa-calor.js preenche os campos,
// mostra os resultados da busca e a prévia com o pino (Leaflet), como sempre fez.
const W = (nome, ...a) => (e) => { if (e && e.preventDefault && nome === '_mpBuscar') e.preventDefault(); if (typeof window[nome] === 'function') window[nome](...a); };

export function JanelaEndereco({ regioes, classes }) {
  return (
    <div className="modal-content mpe-box" role="dialog" aria-modal="true" aria-labelledby="mpe-tit">
      <div className="modal-header">
        <div><div className="modal-title"><span aria-hidden="true">📍</span> Endereço do evento · <span className="mpe-tit" id="mpe-tit" /></div><div className="mpe-sub" /></div>
        <button className="modal-close-btn" onClick={W('fecharEnderecoEvento')} aria-label="Fechar">×</button>
      </div>
      <div className="mpe-body">
        <div className="mpe-avul" hidden>
          <label className="mpe-classe-lbl" htmlFor="mpe-avul-desc">Descrição do evento *</label>
          <input type="text" id="mpe-avul-desc" className="mpe-input" maxLength={120} placeholder="Ex.: Poste caído na Av. Brasil" autoComplete="off" />
          <label className="mpe-classe-lbl" htmlFor="mpe-avul-cf">CF (opcional)</label>
          <select id="mpe-avul-cf" className="mpe-input" defaultValue="">
            <option value="">— Sem CF —</option>
            {regioes.map(([rn, cfs]) => <optgroup key={rn} label={rn}>{cfs.map((cf) => <option key={cf} value={cf}>{cf}</option>)}</optgroup>)}
          </select>
        </div>
        <form className="mpe-busca" onSubmit={W('_mpBuscar')}>
          <input type="search" id="mpe-q" className="mpe-input" placeholder="Endereço do evento ou CEP" autoComplete="off" aria-label="Endereço do evento" />
          <button type="submit" className="mpe-btn mpe-btn-pri">Buscar</button>
        </form>
        <div className="mpe-cid">
          <select id="mpe-uf" className="mpe-input mpe-uf" aria-label="Estado" defaultValue="RJ" onChange={W('_mpCidadeUF')}>
            <option value="RJ">RJ</option><option value="ES">ES</option>
          </select>
          <input type="text" id="mpe-cidade" className="mpe-input" list="mpe-cidades" placeholder="Cidade (opcional, ajuda a acertar)" autoComplete="off" aria-label="Cidade" onInput={W('_mpCidadeSug')} />
          <datalist id="mpe-cidades" />
        </div>
        <label className="mpe-classe-lbl" htmlFor="mpe-classe">Classificação do evento</label>
        <select id="mpe-classe" className="mpe-input mpe-classe" defaultValue="">
          <option value="">— Sem classificação —</option>
          {classes.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <div className="mpe-res" aria-live="polite" />
        <div className="mpe-prev" hidden><div className="mpe-prev-map" /><div className="mpe-prev-txt" /></div>
        <div className="mpe-quem" />
        <div className="mpe-acoes">
          <button type="button" className="mpe-btn mpe-del" onClick={W('_mpExcluirAtual')}>Remover do mapa</button>
          <span className="mpe-esp" />
          <button type="button" className="mpe-btn" onClick={W('fecharEnderecoEvento')}>Cancelar</button>
          <button type="button" className="mpe-btn mpe-btn-pri mpe-salvar" onClick={W('_mpSalvarAtual')} disabled>Salvar no mapa</button>
        </div>
      </div>
    </div>
  );
}
