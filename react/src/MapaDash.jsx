// Parte 9 (2º passo) da migração: painel de Gestão "Mapa de Calor" (js/mapa-calor-dash.js) em React.
// Cinco áreas desenhadas pelo React, com o mesmo HTML de antes (classes, data-*, textos):
//   filtros (#mc-filters-slot) · indicadores (#mc-kpis-slot) · pontos reincidentes (#mc-hotspots-slot)
//   · gráficos (#mc-charts-slot: evolução diária + 3 cartões de barras) · tabela (#mc-table-slot).
// Os cliques seguem pela delegação do próprio painel (data-mc-*, data-filter-*), como antes.
// Ícones: lucide-react (antes <i data-lucide> trocado depois pelo lucide.createIcons, que mexeria em nós do React).
// O mapa (Leaflet) continua imperativo.
import { LocateFixed, MapPin, Pencil, Trash2, Plus, Download, FileDown } from 'lucide-react';

const ic = (C, nome) => <C className={`lucide lucide-${nome}`} aria-hidden="true" />;

/* ── cartão de barras (antes SirGestaoDash.renderBarCard) ── */
export function CartaoBarras({ title, hint, items, filterKey, activeVal, maxItems, totalRef, cores }) {
  const list = (items || []).slice(0, maxItems || 10);
  const maxCount = list.reduce((m, x) => Math.max(m, x.count), 1);
  const tot = totalRef || list.reduce((s, x) => s + x.count, 0) || 1;
  return (
    <section className="gd-card">
      <div className="gd-card-head">
        <h3 className="gd-card-title">{title}</h3>
        {hint ? <span className="gd-card-hint">{hint}</span> : null}
      </div>
      <div className="gd-bar-list">
        {list.length ? list.map((it, i) => {
          const pctW = Math.max(3, Math.round((it.count / maxCount) * 100));
          const pctT = ((it.count / tot) * 100).toFixed(1).replace('.0', '');
          return (
            <button key={it.key} type="button" className={`gd-bar-item${activeVal && activeVal === it.key ? ' is-selected' : ''}`}
              data-filter-key={filterKey} data-filter-val={it.key}>
              <div className="gd-bar-top">
                <span className="gd-bar-name" title={it.key}>{it.key}</span>
                <span className="gd-bar-num">{it.count} <span className="gd-muted">({pctT}%)</span></span>
              </div>
              <div className="gd-bar-track"><div className="gd-bar-fill" style={{ width: `${pctW}%`, '--bar-c': cores[i] }} /></div>
            </button>
          );
        }) : <div className="gd-muted" style={{ fontSize: '0.78rem', padding: '12px 4px' }}>Sem dados para os filtros atuais.</div>}
      </div>
    </section>
  );
}

/* ── filtros ── */
function Segmento({ rotulo, aria, itens, atual, attr }) {
  return (
    <div className="mc-seg-group" role="group" aria-label={aria}>
      <span className="mc-seg-lbl">{rotulo}</span>
      {itens.map(([v, lbl]) => (
        <button key={v} type="button" className={`mc-fbtn${atual === v ? ' is-on' : ''}`} aria-pressed={String(atual === v)} {...{ [attr]: v }}>{lbl}</button>
      ))}
    </div>
  );
}
function Campo({ id, rotulo, chave, valor, children }) {
  return (
    <div className="gd-field-mini">
      <label htmlFor={id}>{rotulo}</label>
      {/* não controlado (a troca é tratada pela delegação do painel, change em [data-mc-sel]);
          key com o valor: se o filtro mudar por outro caminho (chip, limpar), o campo nasce de novo com ele */}
      <select key={valor} id={id} className="gd-select" data-mc-sel={chave} defaultValue={valor}>{children}</select>
    </div>
  );
}
export function FiltrosDash({ f, periodos, tipos, camadas, regioes, cfs, classes, autores, chips }) {
  return (
    <>
      <div className="mc-quick-bar">
        <Segmento rotulo="Período" aria="Filtro de período" itens={periodos} atual={f.periodo} attr="data-mc-per" />
        <Segmento rotulo="Tipo" aria="Filtro por tipo" itens={tipos} atual={f.tk} attr="data-mc-tk" />
        <Segmento rotulo="Camada" aria="Camadas do mapa" itens={camadas} atual={f.camada} attr="data-mc-camada" />
        <div className="mc-seg-group" role="group" aria-label="Atalhos críticos">
          <button type="button" className={`mc-fbtn mc-fbtn--warn${f.soRisco ? ' is-on' : ''}`} aria-pressed={String(!!f.soRisco)} data-mc-toggle="soRisco">⚠ Área de Risco</button>
          <button type="button" className={`mc-fbtn mc-fbtn--warn${f.soEnergia ? ' is-on' : ''}`} aria-pressed={String(!!f.soEnergia)} data-mc-toggle="soEnergia">⚡ Sem Energia</button>
          <button type="button" className={`mc-fbtn mc-fbtn--bad${f.soReinc ? ' is-on' : ''}`} aria-pressed={String(!!f.soReinc)} data-mc-toggle="soReinc">🔁 Reincidentes (≥2)</button>
        </div>
      </div>
      <div className="gd-filter-grid">
        <Campo id="mc-flt-regiao" rotulo="Região" chave="regiao" valor={f.regiao || ''}>
          <option value="">Todas regiões</option>
          {regioes.map((rn) => <option key={rn} value={rn}>{rn}</option>)}
        </Campo>
        <Campo id="mc-flt-cf" rotulo="CF" chave="cf" valor={f.cf || ''}>
          <option value="">Todos os CFs</option>
          {cfs.grupos
            ? cfs.grupos.map(([rn, lista]) => (
              <optgroup key={rn} label={rn}>{lista.map(([cf, nome]) => <option key={cf} value={cf}>{nome}</option>)}</optgroup>))
            : cfs.soltos.map((cf) => <option key={cf} value={cf}>{cf}</option>)}
        </Campo>
        <Campo id="mc-flt-classe" rotulo="Classificação" chave="classe" valor={f.classe || ''}>
          <option value="">Todas</option>
          {classes.map((c) => <option key={c} value={c}>{c}</option>)}
          <option value="-">Sem classificação</option>
        </Campo>
        <Campo id="mc-flt-autor" rotulo="Marcado por" chave="autor" valor={f.autor || ''}>
          <option value="">Todos</option>
          {autores.map((a) => <option key={a} value={a}>{a}</option>)}
        </Campo>
      </div>
      {chips.length ? (
        <div className="gd-active-chips">
          {chips.map(([k, lbl, val]) => (
            <button key={k} type="button" className="gd-chip" data-mc-clear-key={k}>{lbl}: <strong>{val}</strong> ✕</button>
          ))}
          <button type="button" className="gd-chip gd-chip-clear" data-mc-act="clear-filters">Limpar filtros</button>
        </div>
      ) : null}
    </>
  );
}

/* ── indicadores ── */
function Kpi({ cor, rotulo, valor, sub, como = 'button', extra = {}, classe = '', estiloVal }) {
  const Tag = como;
  return (
    <Tag {...(como === 'button' ? { type: 'button' } : {})} className={`gd-kpi${classe}`}
      style={como === 'button' ? { '--kpi-color': cor } : { '--kpi-color': cor, cursor: 'default' }} {...extra}>
      <div className="gd-kpi-lbl">{rotulo}</div>
      <div className="gd-kpi-val" style={estiloVal}>{valor}</div>
      <div className="gd-kpi-sub">{sub}</div>
    </Tag>
  );
}
export function KpisDash({ k }) {
  return (
    <section className="gd-kpis">
      <Kpi cor="#f97316" rotulo="Eventos no Recorte" extra={{ 'data-mc-act': 'clear-filters' }}
        valor={<>{k.n} <span style={{ fontSize: '0.85rem', opacity: 0.6 }}>/ {k.total}</span></>} sub={k.resumo} />
      <Kpi cor="#ef4444" rotulo="Locais Reincidentes" classe={k.soReinc ? ' is-filtered' : ''} extra={{ 'data-mc-toggle': 'soReinc' }}
        valor={k.focos} sub={k.focos ? `Maior foco: ${k.maiorFoco} eventos` : 'Nenhum ponto ≥ 2 eventos'} />
      <Kpi cor="#facc15" rotulo="Área de Risco" classe={k.soRisco ? ' is-filtered' : ''} extra={{ 'data-mc-toggle': 'soRisco' }}
        valor={k.nRisco} sub="Alerta crítico no mapa" />
      <Kpi cor="#f59e0b" rotulo="Sem Energia" classe={k.soEnergia ? ' is-filtered' : ''} extra={{ 'data-mc-toggle': 'soEnergia' }}
        valor={k.nEnerg} sub="Ocorrências de energia" />
      <Kpi como="div" cor="#38bdf8" rotulo="CFs Impactados" valor={k.cfs}
        sub={k.topCf ? `Líder: CF ${k.topCf.key} (${k.topCf.count})` : 'Sem CF associado'} />
      <Kpi cor="#14b8a6" rotulo="Classificação Líder" classe={k.topClasse && k.classe === k.topClasse.key ? ' is-filtered' : ''}
        extra={k.topClasse ? { 'data-filter-key': 'classe', 'data-filter-val': k.topClasse.key } : { disabled: true }}
        estiloVal={{ fontSize: '1.05rem', lineHeight: 1.25 }} valor={k.topClasse ? k.topClasse.key : '—'}
        sub={k.topClasse ? `${k.topClasse.count} ocorrência(s)` : 'Sem classificação'} />
    </section>
  );
}

/* ── pontos reincidentes ── */
export function HotspotsDash({ temFocos, nFocos, itens }) {
  return (
    <section className="gd-card mc-hotspots-card">
      <div className="gd-card-head">
        <h3 className="gd-card-title">{temFocos ? 'Pontos Reincidentes (≤ 40 m)' : 'Locais Recentes no Mapa'}</h3>
        <span className="gd-card-hint">{temFocos ? `${nFocos} foco(s) ≥ 2` : 'Clique para focar no mapa'}</span>
      </div>
      <div className="mc-hotspots-list">
        {itens.length ? itens.map((h) => (
          <button key={h.id + ':' + h.lat + ':' + h.lon} type="button" className="mc-hotspot-item" data-mc-focus-lat={h.lat} data-mc-focus-lon={h.lon} data-mc-focus-id={h.id}>
            <div className="mc-hotspot-rank">{h.n}</div>
            <div style={{ minWidth: 0, flex: 1 }}>
              <div style={{ fontWeight: 700, fontSize: '0.78rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={h.end}>{h.end}</div>
              <div className="gd-muted" style={{ fontSize: '0.7rem', marginTop: '2px' }}>{h.linha}</div>
            </div>
          </button>
        )) : <div className="gd-muted" style={{ fontSize: '0.78rem', padding: '12px 4px' }}>Nenhum local encontrado com os filtros atuais.</div>}
      </div>
    </section>
  );
}

/* ── evolução diária (antes renderDailySvg) ── */
function EvolucaoDiaria({ dias, diaSel }) {
  if (!dias.length) {
    return (
      <section className="gd-card"><div className="gd-card-head"><h3 className="gd-card-title">Evolução Diária</h3></div>
        <div className="gd-muted" style={{ fontSize: '0.78rem', padding: '20px 4px' }}>Sem eventos no recorte atual.</div></section>
    );
  }
  const W = 520, H = 205, padL = 26, padR = 12, padT = 18, padB = 34;
  const maxV = Math.max(1, ...dias.map((d) => d.total));
  const slotW = (W - padL - padR) / dias.length;
  const barW = Math.min(32, Math.max(12, slotW * 0.62));
  const plotH = H - padT - padB;
  const step = Math.max(1, Math.ceil(dias.length / 9));
  return (
    <section className="gd-card">
      <div className="gd-card-head">
        <h3 className="gd-card-title">Evolução Diária</h3>
        <span className="gd-card-hint">Clique na barra para filtrar o dia · vermelho = Risco/Sem Energia</span>
      </div>
      <div className="gd-svg-wrap">
        <svg className="gd-svg" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Evolução diária dos eventos do mapa de calor">
          <line x1={padL} y1={padT + plotH} x2={W - padR} y2={padT + plotH} stroke="rgba(148,163,184,0.3)" />
          {dias.map((d, i) => {
            const x = padL + i * slotW + (slotW - barW) / 2;
            const h = (d.total / maxV) * plotH, y = padT + plotH - h, hc = (d.crit / maxV) * plotH;
            const sel = diaSel === d.dia, showLbl = i % step === 0 || i === dias.length - 1;
            return (
              <g key={d.dia} className="gd-svg-pt" data-mc-dia={d.dia}>
                <title>{`${d.dia}: ${d.total} evento(s)${d.crit ? ` (${d.crit} Risco/Energia)` : ''}`}</title>
                <rect x={x.toFixed(1)} y={y.toFixed(1)} width={barW.toFixed(1)} height={Math.max(2, h).toFixed(1)} rx="4"
                  fill={sel ? '#38bdf8' : '#f97316'} fillOpacity={sel ? '1' : '0.84'} stroke={sel ? '#fff' : 'none'} strokeWidth="1.5" />
                {d.crit ? <rect x={x.toFixed(1)} y={(padT + plotH - hc).toFixed(1)} width={barW.toFixed(1)} height={Math.max(2, hc).toFixed(1)} rx="3" fill="#ef4444" fillOpacity="0.95" /> : null}
                <text x={(x + barW / 2).toFixed(1)} y={Math.max(11, y - 4).toFixed(1)} textAnchor="middle" fill="currentColor" fontSize="9.5" fontWeight="700">{d.total}</text>
                {showLbl ? <text x={(x + barW / 2).toFixed(1)} y={H - 12} textAnchor="middle" fill="currentColor" opacity="0.72" fontSize="9">{d.dia.slice(0, 5)}</text> : null}
              </g>
            );
          })}
        </svg>
      </div>
    </section>
  );
}
export function GraficosDash({ dias, diaSel, cartoes }) {
  return (
    <section className="gd-charts-grid">
      <EvolucaoDiaria dias={dias} diaSel={diaSel} />
      {cartoes.map((c) => <CartaoBarras key={c.title} {...c} />)}
    </section>
  );
}

/* ── tabela ── */
export function TabelaDash({ linhas, total, pagina, paginas, inicio, ordem, tamanho }) {
  const th = (k, lbl) => (
    <th data-sort-key={k} className={ordem.key === k ? 'is-sorted' : ''}>{lbl}{ordem.key === k ? (ordem.dir === 'asc' ? ' ↑' : ' ↓') : ''}</th>
  );
  return (
    <section className="gd-table-card">
      <div className="gd-table-toolbar">
        <div className="gd-table-info">Exibindo <strong>{total}</strong> eventos do mapa de calor (pág. {pagina}/{paginas})</div>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <button type="button" className="gd-btn gd-btn--primary" data-mc-act="new">{ic(Plus, 'plus')}Novo Evento</button>
          <button type="button" className="gd-btn" data-mc-act="csv">{ic(Download, 'download')}Exportar CSV</button>
          <button type="button" className="gd-btn" data-mc-act="pdf">{ic(FileDown, 'file-down')}Relatório PDF</button>
        </div>
      </div>
      <div className="gd-table-scroll">
        <table className="gd-table">
          <thead><tr>
            {th('tk', 'Tipo')}{th('ticket', 'Ticket / Descrição')}{th('cf', 'CF / Região')}{th('classe', 'Classificação')}
            {th('end', 'Endereço')}{th('dt', 'Data')}{th('by', 'Marcado por')}<th>Ações</th>
          </tr></thead>
          <tbody>
            {linhas.length ? linhas.map((x) => (
              <tr key={x.id}>
                <td><span className={`gd-pill gd-pill--${x.tom}`}>{x.tipoNome}</span></td>
                <td>
                  <div style={{ fontWeight: 700 }}>{x.ticket || '—'}</div>
                  {x.desig ? <div className="gd-muted gd-ellipsis" title={x.desig}>{x.desig}</div> : null}
                </td>
                <td>
                  <div>{x.cf ? 'CF ' + x.cf : '—'}</div>
                  {x.regiao ? <div className="gd-muted">{x.regiao}</div> : null}
                </td>
                <td>{x.classe ? <span className={`gd-pill gd-pill--${x.tomClasse}`}>{x.classe}</span> : <span className="gd-muted">—</span>}</td>
                <td>
                  <div className="gd-ellipsis" title={x.end || ''}>{x.end || '—'}</div>
                  <div className="gd-muted gd-mono">{x.coords}</div>
                </td>
                <td className="gd-mono">{x.data}</td>
                <td>{x.by || '—'}</td>
                <td>
                  <div className="gd-row-actions">
                    <button type="button" className="gd-icon-btn" data-mc-focus-lat={x.lat} data-mc-focus-lon={x.lon} data-mc-focus-id={x.id} title="Focar no mapa">{ic(LocateFixed, 'locate-fixed')}</button>
                    <a className="gd-icon-btn" href={x.mapUrl} target="_blank" rel="noopener" title="Abrir no Google Maps">{ic(MapPin, 'map-pin')}</a>
                    <button type="button" className="gd-icon-btn" data-mc-edit={x.id} title="Editar no mapa">{ic(Pencil, 'pencil')}</button>
                    <button type="button" className="gd-icon-btn gd-icon-btn--del" data-mc-del={x.id} title="Remover do mapa">{ic(Trash2, 'trash-2')}</button>
                  </div>
                </td>
              </tr>
            )) : (
              <tr><td colSpan={8} style={{ textAlign: 'center', padding: '28px' }} className="gd-muted">Nenhum evento coletado corresponde aos filtros atuais.</td></tr>
            )}
          </tbody>
        </table>
      </div>
      <div className="gd-pager">
        <span>Mostrando {total ? inicio + 1 : 0}–{Math.min(inicio + tamanho, total)} de {total}</span>
        <div className="gd-pager-btns">
          <button type="button" className="gd-btn" data-mc-page={pagina - 1} disabled={pagina <= 1}>Anterior</button>
          <button type="button" className="gd-btn" data-mc-page={pagina + 1} disabled={pagina >= paginas}>Próxima</button>
        </div>
      </div>
    </section>
  );
}
