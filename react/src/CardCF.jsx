// Parte 5 da migração: card de CF do painel principal (ex.: "MTN · Metropolitana Norte") com as células
// RAL / REC / QUAL / HFC e o mini-gráfico de 24h. Gera o MESMO HTML de js/componentes/card-cf.js +
// celula.js (+ os acréscimos de hfc.js e mini-grafico.js), então os temas não mudam.
// Mantém data-v2card / data-cf / data-cf-hub / data-v2copy: os cliques nesses atributos são tratados pelo
// código antigo (layout-v2.js), que só lê o card e não mexe na estrutura que o React controla.
import { Numero, IconeCopiar } from './comum.jsx';

const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;

function Celula({ tipo, cf, d, aoAbrir }) {
  const isRal = tipo === 'ral';
  const T = isRal ? 'RAL' : 'REC';
  const extra = d.delta > 0 ? `, mais ${d.delta} desde a última atualização` : '';
  return (
    <button
      className={`v2-cell v2-cell-${tipo} v2-${d.sev}`}
      title={`${T} ${cf}`}
      aria-label={`${T} ${cf}: ${plural(d.valor, 'ticket', 'tickets')}${extra}`}
      onClick={aoAbrir}
    >
      <span className="v2-cell-lbl">{T}</span>
      <Numero valor={d.valor} classe="v2-cell-val animate-num" />
      {d.delta > 0 && <span className="v2-delta" title="Aumento desde a última atualização">+{d.delta}</span>}
    </button>
  );
}

/* O mini-gráfico vem pronto (SVG) de mini-grafico.js: aqui só entra como HTML dentro do .mini-box.
   key = o próprio HTML: quando o gráfico muda, o React troca o nó inteiro. */
function MiniGrafico({ html }) {
  const m = /^\s*<div class="([^"]*)">([\s\S]*)<\/div>\s*$/.exec(html || '');
  if (!m) return null;
  return <div key={html} className={m[1]} dangerouslySetInnerHTML={{ __html: m[2] }} />;
}

export default function CardCF({ c, acoes }) {
  const { cf, nome, minha, ral, rec, qual, hfc, ftth, mini } = c;
  /* v353: resumo por classificação ao clicar no card (fora do título e dos números) */
  const aberto = !!(c.expande && c.aberto);
  /* v335: com o FTTH, a Qualidade vai para o fim, na largura toda */
  const botaoQual = (
    <button
      className={`v2-cell v2-qual${qual.valor ? '' : ' v2-zero'}`}
      title={`RAL de Qualidade ${cf}`}
      aria-label={`RAL de Qualidade ${cf}: ${plural(qual.valor, 'ticket', 'tickets')}`}
      onClick={() => acoes.abrir(qual.chave, true, qual.titulo)}
    >
      <span className="v2-cell-lbl">{ftth ? 'QUALIDADE' : 'QUAL'}</span>
      <Numero valor={qual.valor} classe="v2-cell-val animate-num" />
    </button>
  );
  return (
    <div className={`v2-tile v2-exp${minha ? ' v2-mine' : ''}${aberto ? ' v2-open' : ''}`} data-v2card="" data-cf-expande={c.expande ? '' : undefined} data-cf={cf} data-key={`cf:${cf}`}>
      <div className="v2-card-top">
        <button type="button" className="v2-tile-head" data-cf-hub={cf} title={`Abrir painel completo do CF ${cf}`}>
          <span className="v2-tile-cf">{cf}</span>
          <span className="v2-tile-name">{nome}</span>
          <i className="v2-chev v2-chev-hub" aria-hidden="true" />
        </button>
        <button type="button" className="v2-sum-copy" data-v2copy="" title="Copiar resumo para enviar por mensagem" aria-label="Copiar resumo">
          <IconeCopiar />
        </button>
      </div>
      {mini && <MiniGrafico key={mini} html={mini} />}
      <div className={`v2-tile-cells${ftth ? ' v2-cells-ftth' : ''}`}>
        <Celula tipo="ral" cf={cf} d={ral} aoAbrir={() => acoes.abrir(cf, true, ral.titulo)} />
        <Celula tipo="rec" cf={cf} d={rec} aoAbrir={() => acoes.abrir(cf, false, rec.titulo)} />
        {!ftth && botaoQual}
        {hfc && (
          <button
            className={`v2-cell v2-hfc${hfc.valor ? '' : ' v2-zero'}`}
            data-hfc-cf={cf}
            title={`HFC ${cf}`}
            aria-label={`HFC ${cf}: ${plural(hfc.valor, 'OUTAGE', 'OUTAGEs')}`}
            onClick={() => acoes.abrir(hfc.chave, true, hfc.titulo)}
          >
            <span className="v2-cell-lbl">HFC</span>
            <Numero valor={hfc.valor} classe="v2-cell-val animate-num" />
          </button>
        )}
        {ftth && (
          <button
            type="button"
            className={`v2-cell v2-ftth${ftth.valor ? '' : ' v2-zero'}`}
            data-ftth-cf={cf}
            title={`FTTH ${cf}`}
            aria-label={`FTTH ${cf}: ${ftth.valor == null ? 'sem dados, escolher o CSV' : plural(ftth.valor, 'incidente', 'incidentes')}`}
            onClick={() => acoes.abrirFtth(cf)}
          >
            <span className="v2-cell-lbl">FTTH</span>
            {ftth.valor == null ? <span className="v2-cell-val">—</span> : <Numero valor={ftth.valor} classe="v2-cell-val animate-num" />}
          </button>
        )}
        {ftth && botaoQual}
      </div>
      {c.expande && (
        <button type="button" className="v2-tile-mais" data-v2resumo="" aria-expanded={aberto} aria-label={`Resumo por classificação de ${cf}`}>
          Resumo<i className="v2-mais-seta" aria-hidden="true" />
        </button>
      )}
      <div className="v2-sum" hidden={!aberto} dangerouslySetInnerHTML={{ __html: aberto ? c.resumo : '' }} />
    </div>
  );
}
