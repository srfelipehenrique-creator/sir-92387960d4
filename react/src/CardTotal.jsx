// Parte 4 da migração: cartão de total do painel principal (Total RRE, Minhas áreas, regionais).
// Gera o MESMO HTML (classes e atributos) do componente antigo js/componentes/card-total.js,
// para todos os temas (inclusive o de Natal) e o layout Netflix continuarem valendo sem mudança de CSS.
// Diferenças de propósito:
//  - sem data-v2card/data-v2copy/data-v2toggle: os cliques são tratados aqui, e o código antigo
//    (que procura esses atributos) não mexe em nós que o React controla;
//  - o número usa key={valor}: outros scripts (contagem animada, HFC) trocam o texto direto no DOM,
//    então a cada valor novo o React cria um <span> novo em vez de reaproveitar um texto já trocado.

function Numero({ valor }) {
  return (
    <span key={valor} className="animate-num" data-val={valor}>
      {valor}
    </span>
  );
}

function BotaoValor({ tipo, classe, d, rotulo, aoAbrir, extra = {} }) {
  return (
    <button
      type="button"
      className={`v2-kpi-btn ${classe}`}
      aria-label={`${tipo} ${rotulo}: ${d.valor}`}
      onClick={() => aoAbrir()}
      {...extra}
    >
      <span className="v2-kpi-type">{tipo}</span>
      <Numero valor={d.valor} />
    </button>
  );
}

const IconeCopiar = () => (
  <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="9" y="9" width="13" height="13" rx="2" />
    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
  </svg>
);

export default function CardTotal({ c, acoes }) {
  const { rotulo, chave, destaque, expansivel, ral, rec, qual, hfc } = c;
  const aberto = !!(expansivel && c.aberto);
  const classes = ['v2-kpi'];
  if (destaque) classes.push('v2-kpi-accent');
  if (expansivel) classes.push('v2-exp');
  if (aberto) classes.push('v2-open');
  const zero = (v) => (v ? '' : ' v2-zero');

  return (
    <div className={classes.join(' ')} data-key={`kpi:${chave}`} data-sir-cf={chave}>
      {expansivel ? (
        <div className="v2-card-top">
          <button
            type="button"
            className="v2-kpi-lbl v2-kpi-toggle"
            aria-expanded={aberto}
            title={`Toque para ${aberto ? 'fechar' : 'ver'} o resumo por classificação`}
            onClick={() => acoes.alternar(chave)}
          >
            {rotulo}
            <i className="v2-chev" aria-hidden="true" />
          </button>
          <button
            type="button"
            className="v2-sum-copy"
            title="Copiar resumo para enviar por mensagem"
            aria-label="Copiar resumo"
            onClick={(e) => acoes.copiar(chave, e.currentTarget)}
          >
            <IconeCopiar />
          </button>
        </div>
      ) : (
        <div className="v2-kpi-lbl">{rotulo}</div>
      )}
      <div className="v2-kpi-vals">
        <BotaoValor tipo="RAL" classe={`v2-kpi-ral v2-t-${ral.sev}${zero(ral.valor)}`} d={ral} rotulo={rotulo}
          aoAbrir={() => acoes.abrir(chave, true, ral.titulo)} />
        <BotaoValor tipo="REC" classe={`v2-kpi-rec v2-t-${rec.sev}${zero(rec.valor)}`} d={rec} rotulo={rotulo}
          aoAbrir={() => acoes.abrir(chave, false, rec.titulo)} />
        <button
          type="button"
          className="v2-kpi-btn v2-kpi-qual"
          title="RALs de Qualidade"
          aria-label={`RAL de Qualidade ${rotulo}: ${qual.valor}`}
          onClick={() => acoes.abrir(qual.chave, true, qual.titulo)}
        >
          <span className="v2-kpi-type">QUAL</span>
          <Numero valor={qual.valor} />
        </button>
        {hfc && (
          <BotaoValor tipo="HFC" classe={`v2-kpi-hfc${zero(hfc.valor)}`} d={hfc} rotulo={rotulo}
            aoAbrir={() => acoes.abrir(hfc.chave, true, hfc.titulo)}
            extra={{ title: 'HFC', 'data-hfc-cf': chave }} />
        )}
      </div>
      {expansivel && (
        <div className="v2-sum" hidden={!aberto} dangerouslySetInnerHTML={{ __html: aberto ? acoes.resumo(chave) : '' }} />
      )}
    </div>
  );
}
