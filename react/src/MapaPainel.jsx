// Parte 9 (1º passo) da migração: o card "Mapa de calor" do painel principal (js/mapa-calor.js).
// O React desenha o cabeçalho (contagem, + Evento, Recolher, tela cheia), os filtros (período, camada, CF,
// classificação, limpar) e o rodapé (legenda, escala, resumo). O MAPA em si (Leaflet, dentro de .mp-map)
// continua imperativo, como toda biblioteca de mapa: o React não toca nesse elemento.
// Mesmas classes, textos e atributos de antes (_mpPainelHTML), então o CSS e os temas não mudam.

/* + Evento e Recolher: o clique é tratado pelo próprio card (delegação em js/mapa-calor.js), como antes */
export function CabecalhoMapa({ qtd, fechado, cheia, aoTelaCheia }) {
  const tituloCheia = cheia ? 'Fechar tela cheia' : 'Ver em tela cheia';
  return (
    <>
      <div className="mp-tit"><span className="mp-dot" aria-hidden="true" />Mapa de calor <small className="mp-qtd">{qtd}</small></div>
      <div className="mp-head-btns">
        <button type="button" className="mp-novo" title="Inserir um evento direto no mapa, sem vincular a um ticket" aria-label="Inserir evento no mapa"><span aria-hidden="true">＋</span> Evento</button>
        <button type="button" className="v2-charts-toggle mp-toggle" aria-expanded={String(!fechado)} aria-controls="mp-corpo"
          title="Recolher ou expandir o Mapa de calor">{fechado ? '▸ Expandir' : '▾ Recolher'}</button>
        <button type="button" className="mp-ico" title={cheia ? 'Fechar tela cheia' : 'Ver em tela cheia'}
          aria-label={cheia ? tituloCheia : 'Ver mapa em tela cheia'} onClick={aoTelaCheia}>{cheia ? '✕' : '⤢'}</button>
      </div>
    </>
  );
}

function Seletor({ titulo, chave, valor, filtro, aoMudar, children }) {
  return (
    <label className="mp-sel-wrap" title={titulo}><span className="sr-only">{titulo}</span>
      <select className={`mp-sel${filtro ? ' mp-sel-filtro' : ''}${filtro && valor ? ' on' : ''}`} data-mp-sel={chave} value={valor}
        onChange={(e) => aoMudar(chave, e.target.value)}>
        {children}
      </select>
    </label>
  );
}

export function FiltrosMapa({ periodo, camada, cf, classe, regioes, nomes, classes, aoMudar, aoLimpar }) {
  return (
    <>
      <Seletor titulo="Período" chave="mapaPeriodo" valor={periodo} aoMudar={aoMudar}>
        <option value="1">Hoje</option><option value="7">7 d</option><option value="30">30 d</option><option value="60">60 d</option>
      </Seletor>
      <Seletor titulo="O que mostrar no mapa" chave="mapaCamada" valor={camada} aoMudar={aoMudar}>
        <option value="ambos">Ambos</option><option value="pinos">Pinos</option><option value="calor">Mancha</option>
      </Seletor>
      <Seletor titulo="Filtrar por CF" chave="mapaCF" valor={cf} filtro aoMudar={aoMudar}>
        <option value="">CFs</option>
        {regioes.map(([rn, cfs]) => (
          <optgroup key={rn} label={rn}>
            {cfs.map((c) => <option key={c} value={c}>{`${c}${nomes[c] ? ' · ' + nomes[c] : ''}`}</option>)}
          </optgroup>
        ))}
      </Seletor>
      <Seletor titulo="Filtrar por classificação" chave="mapaClasse" valor={classe} filtro aoMudar={aoMudar}>
        <option value="">Tipos</option>
        {classes.map((c) => <option key={c} value={c}>{c}</option>)}
        <option value="-">Sem classificação</option>
      </Seletor>
      <button type="button" className="mp-limpar" hidden={!(cf || classe)} title="Limpar filtros de CF e classificação"
        aria-label="Limpar filtros de CF e classificação" onClick={aoLimpar}>✕</button>
    </>
  );
}

export function RodapeMapa({ camada, maxCalor, info }) {
  return (
    <>
      <span className="mp-leg" hidden={camada === 'calor'}>
        <i className="mp-pin mp-pin-ral" />RAL <i className="mp-pin mp-pin-rec" />REC <i className="mp-pin mp-pin-hfc" />HFC{' '}
        <i className="mp-pin mp-pin-qual" />Qualidade <i className="mp-pin mp-pin-avul" />Avulso <i className="mp-pin mp-pin-mix" />Vários{' '}
        <i className="mp-leg-risco" aria-hidden="true">⚠</i>Área de risco <i className="mp-leg-energia" aria-hidden="true">⚡</i>Sem energia
      </span>
      <span className="mp-escala" title="Cor do calor pela quantidade de eventos no mesmo local" hidden={camada === 'pinos'}>1<i />{`${maxCalor}+`}</span>
      <span className="mp-info">{info}</span>
    </>
  );
}
