// Parte 11 da migração: painel BFM · Fechamentos (js/bfm-dash.js) em React — mesmo HTML de antes.
// Os dados e as regras (filtros, ordem, metas) continuam em bfm-dash.js e chegam em `x`;
// os cliques seguem pela delegação de lá (data-bfm-*, data-filter-*).
import { Pencil, Copy, Trash2, Plus, Download, Filter } from 'lucide-react';

const ic = (C, nome) => <C className={`lucide lucide-${nome}`} aria-hidden="true" />;
const OP = { fontSize: '0.85rem', opacity: '.6' };

// select de filtro não controlado: `key` com o valor faz o React recriá-lo quando o filtro muda por fora
function Sel({ id, k, val, children, ...p }) {
  return <select key={val} id={id} className="gd-select" data-filter-sel={k} defaultValue={val} {...p}>{children}</select>;
}

export function BarCard({ title, hint, items, filterKey, activeVal, maxItems, totalRef, colorFn }) {
  const list = (items || []).slice(0, maxItems || 10);
  const maxCount = list.reduce((m, it) => Math.max(m, it.count), 1);
  const tot = totalRef || list.reduce((s, it) => s + it.count, 0) || 1;
  return (
    <section className="gd-card">
      <div className="gd-card-head">
        <h3 className="gd-card-title">{title}</h3>
        {hint ? <span className="gd-card-hint">{hint}</span> : null}
      </div>
      <div className="gd-bar-list">
        {list.length ? list.map((it) => {
          const pctW = Math.max(3, Math.round((it.count / maxCount) * 100));
          const pctT = ((it.count / tot) * 100).toFixed(1).replace('.0', '');
          const col = colorFn ? colorFn(it.key, it) : 'var(--gd-accent)';
          return (
            <button key={it.key} type="button" className={`gd-bar-item${activeVal && activeVal === it.key ? ' is-selected' : ''}`} data-filter-key={filterKey} data-filter-val={it.key}>
              <div className="gd-bar-top">
                <span className="gd-bar-name" title={it.key}>{it.key}</span>
                <span className="gd-bar-num">{it.count} <span className="gd-muted">({pctT}%)</span></span>
              </div>
              <div className="gd-bar-track"><div className="gd-bar-fill" style={{ width: `${pctW}%`, '--bar-c': col }} /></div>
            </button>
          );
        }) : <div className="gd-muted" style={{ fontSize: '0.78rem', padding: '12px 4px' }}>Sem dados para os filtros atuais.</div>}
      </div>
    </section>
  );
}

function GraficoDiario({ x, rows }) {
  const { S } = x;
  const byDay = new Map();
  rows.forEach((r) => {
    const d = x.diaStr(r), prev = byDay.get(d) || { day: d, total: 0, crit: 0 };
    prev.total++; if (r.CAIXA_CRITICA === 'SIM') prev.crit++; byDay.set(d, prev);
  });
  const days = Array.from(byDay.values()).sort((a, b) => (x.parseBrDt(a.day) || 0) - (x.parseBrDt(b.day) || 0));
  if (!days.length) {
    return <section className="gd-card"><div className="gd-card-head"><h3 className="gd-card-title">Evolução Diária</h3></div><div className="gd-muted" style={{ fontSize: '0.78rem', padding: '18px 4px' }}>Sem datas nos filtros atuais.</div></section>;
  }
  const W = 520, H = 205, padL = 28, padR = 14, padT = 18, padB = 34;
  const maxV = Math.max(1, ...days.map((d) => d.total));
  const slotW = (W - padL - padR) / days.length, barW = Math.min(34, Math.max(14, slotW * 0.62)), plotH = H - padT - padB;
  return (
    <section className="gd-card">
      <div className="gd-card-head">
        <h3 className="gd-card-title">Evolução Diária de Fechamentos</h3>
        <span className="gd-card-hint">Clique no dia para filtrar · vermelho = caixa crítica</span>
      </div>
      <div className="gd-svg-wrap">
        <svg className="gd-svg" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Volume diário de fechamentos">
          <line x1={padL} y1={padT + plotH} x2={W - padR} y2={padT + plotH} stroke="rgba(148,163,184,0.3)" />
          {days.map((d, i) => {
            const bx = padL + i * slotW + (slotW - barW) / 2, h = (d.total / maxV) * plotH, y = padT + plotH - h, hCrit = (d.crit / maxV) * plotH;
            const sel = S.filters.dia === d.day;
            return (
              <g key={d.day} className="gd-svg-pt" data-filter-key="dia" data-filter-val={d.day}>
                <title>{`${d.day}: ${d.total} fechamentos (${d.crit} críticas)`}</title>
                <rect x={bx.toFixed(1)} y={y.toFixed(1)} width={barW.toFixed(1)} height={Math.max(2, h).toFixed(1)} rx="5"
                  fill={sel ? '#38bdf8' : '#14b8a6'} fillOpacity={sel ? '1' : '0.82'} stroke={sel ? '#fff' : 'none'} strokeWidth="1.5" />
                {d.crit ? <rect x={bx.toFixed(1)} y={(padT + plotH - hCrit).toFixed(1)} width={barW.toFixed(1)} height={Math.max(2, hCrit).toFixed(1)} rx="3" fill="#ef4444" fillOpacity="0.9" /> : null}
                <text x={(bx + barW / 2).toFixed(1)} y={Math.max(11, y - 4).toFixed(1)} textAnchor="middle" fill="currentColor" fontSize="10" fontWeight="700">{d.total}</text>
                <text x={(bx + barW / 2).toFixed(1)} y={H - 12} textAnchor="middle" fill="currentColor" opacity="0.72" fontSize="9.5">{d.day.slice(0, 5)}</text>
              </g>
            );
          })}
        </svg>
      </div>
    </section>
  );
}

function Fechamentos({ x }) {
  const { S, G } = x, f = S.filters, all = S.fechamentos, rows = x.filtered(), gMap = x.gestorMap();
  const metaTotal = S.gestores.reduce((s, g) => s + (Number(g.meta) || 0), 0);
  const comAreaCount = all.filter((r) => { const a = x.areaDoGestor(r.GESTOR, gMap); return a && a !== 'Sem área'; }).length;
  const pctMetaComArea = metaTotal ? ((comAreaCount / metaTotal) * 100).toFixed(1) : '0.0';
  const pctMetaGeral = metaTotal ? ((all.length / metaTotal) * 100).toFixed(1) : '0.0';
  const critCount = rows.filter((r) => r.CAIXA_CRITICA === 'SIM').length;
  const durs = rows.map(x.duracaoMin).filter((v) => v !== null);
  const avgDur = durs.length ? Math.round(durs.reduce((s, v) => s + v, 0) / durs.length) : null;
  const activeTecs = new Set(rows.map((r) => r.NOME_TECNICO).filter(Boolean)).size;
  const opts = (key) => G.uniqueVals(all, key);
  const gestOpts = Array.from(new Set([...S.gestores.map((g) => g.gestor), ...opts('GESTOR')])).filter(Boolean).sort((a, b) => a.localeCompare(b, 'pt-BR'));
  const diasOpts = Array.from(new Set(all.map(x.diaStr))).sort((a, b) => (x.parseBrDt(a) || 0) - (x.parseBrDt(b) || 0));
  const chips = [['q', 'Busca'], ['areaBfm', 'Área BFM'], ['gestor', 'Gestor'], ['servico', 'Serviço'], ['seg', 'Segmento'], ['tipoCaixa', 'Tipo Caixa'],
    ['cidade', 'Cidade'], ['critica', 'Caixa Crítica'], ['dia', 'Data'], ['projeto', 'Projeto'], ['descCrit', 'Criticidade']].filter(([k]) => f[k]);
  const totalPages = Math.max(1, Math.ceil(rows.length / S.pageSize));
  if (S.page > totalPages) S.page = totalPages;
  const start = (S.page - 1) * S.pageSize, slice = rows.slice(start, start + S.pageSize);
  const Th = ({ k, lbl }) => <th data-sort-key={k} className={S.sort.key === k ? 'is-sorted' : ''}>{lbl}{S.sort.key === k ? (S.sort.dir === 'asc' ? ' ↑' : ' ↓') : ''}</th>;
  const comCrit = rows.filter((r) => r.DESCRICAO_CRITICIDADE);
  const corArea = (k) => (k === 'Interior' ? '#14b8a6' : k === 'Capital' ? '#38bdf8' : k === 'Madrugada' ? '#818cf8' : k === 'FTTH' ? '#10b981' : '#64748b');
  return (
    <>
      <section className="gd-filter-panel">
        <div className="gd-filter-grid">
          <div className="gd-field-mini gd-field-search">
            <label htmlFor="bfm-q">Pesquisa livre</label>
            <input id="bfm-q" className="gd-input" type="search" placeholder="ID, OS WF, TAG, técnico, endereço, projeto, obs…" defaultValue={f.q} />
          </div>
          <div className="gd-field-mini">
            <label htmlFor="bfm-flt-area">Área BFM</label>
            <Sel id="bfm-flt-area" k="areaBfm" val={f.areaBfm}><option value="">Todas</option>{x.AREAS_BFM.map((a) => <option key={a} value={a}>{a}</option>)}</Sel>
          </div>
          {[['gestor', 'Gestor', gestOpts], ['servico', 'Serviço', opts('SERVICO')], ['seg', 'Segmento', opts('AREA')], ['tipoCaixa', 'Tipo Caixa', opts('TIPO_CAIXA')],
            ['cidade', 'Cidade', opts('CIDADE')], ['dia', 'Data Término', diasOpts], ['projeto', 'Projeto', opts('NOME_PROJETO')]].map(([k, lbl, items]) => (
            <div key={k} className="gd-field-mini">
              <label htmlFor={`bfm-flt-${k}`}>{lbl}</label>
              <Sel id={`bfm-flt-${k}`} k={k} val={f[k]}><option value="">Todos</option>{items.map((v) => <option key={v} value={v}>{v}</option>)}</Sel>
            </div>
          ))}
          <div className="gd-field-mini">
            <label htmlFor="bfm-flt-critica">Caixa Crítica</label>
            <Sel id="bfm-flt-critica" k="critica" val={f.critica}><option value="">Todas</option><option value="SIM">SIM (Críticas)</option><option value="NÃO">NÃO (Normais)</option></Sel>
          </div>
        </div>
        {chips.length ? (
          <div className="gd-active-chips">
            {chips.map(([k, lbl]) => <button key={k} type="button" className="gd-chip" data-clear-filter={k}>{lbl}: <strong>{f[k]}</strong> ✕</button>)}
            <button type="button" className="gd-chip gd-chip-clear" data-bfm-act="clear-filters">Limpar tudo</button>
          </div>
        ) : null}
      </section>

      <section className="gd-kpis">
        <button type="button" className="gd-kpi" style={{ '--kpi-color': '#14b8a6' }} data-bfm-act="clear-filters">
          <div className="gd-kpi-lbl">Fechamentos</div>
          <div className="gd-kpi-val">{rows.length} <span style={OP}>/ {all.length}</span></div>
          <div className="gd-kpi-sub">{pctMetaGeral}% da meta geral ({metaTotal})</div>
        </button>
        <button type="button" className="gd-kpi" style={{ '--kpi-color': '#38bdf8' }} data-bfm-act="tab-gestores">
          <div className="gd-kpi-lbl">Realizamos (c/ Área)</div>
          <div className="gd-kpi-val">{comAreaCount} <span style={OP}>({pctMetaComArea}%)</span></div>
          <div className="gd-kpi-sub">Meta BFM: {metaTotal} · ver Gestores</div>
        </button>
        <button type="button" className={`gd-kpi${f.critica === 'SIM' ? ' is-filtered' : ''}`} style={{ '--kpi-color': '#ef4444' }} data-filter-key="critica" data-filter-val="SIM">
          <div className="gd-kpi-lbl">Caixas Críticas</div>
          <div className="gd-kpi-val">{critCount}</div>
          <div className="gd-kpi-sub">{((critCount / (rows.length || 1)) * 100).toFixed(1)}% do recorte</div>
        </button>
        <div className="gd-kpi" style={{ '--kpi-color': '#f59e0b', cursor: 'default' }}>
          <div className="gd-kpi-lbl">Duração Média</div>
          <div className="gd-kpi-val">{x.fmtDur(avgDur)}</div>
          <div className="gd-kpi-sub">Entre início e término ({durs.length} reg.)</div>
        </div>
        <button type="button" className="gd-kpi" style={{ '--kpi-color': '#818cf8' }} data-bfm-act="tab-tecnicos">
          <div className="gd-kpi-lbl">Técnicos no Recorte</div>
          <div className="gd-kpi-val">{activeTecs} <span style={OP}>/ {S.tecnicos.length}</span></div>
          <div className="gd-kpi-sub">Ver produtividade por técnico</div>
        </button>
      </section>

      <section className="gd-charts-grid">
        <GraficoDiario x={x} rows={rows} />
        <BarCard title="Por Área BFM (Gestor)" hint="Capital / Interior / Madrugada / FTTH" items={G.countBy(rows, (r) => x.areaDoGestor(r.GESTOR, gMap))} filterKey="areaBfm" activeVal={f.areaBfm} totalRef={rows.length} colorFn={corArea} />
        <BarCard title="Por Serviço" hint="Clique para filtrar" items={G.countBy(rows, (r) => r.SERVICO)} filterKey="servico" activeVal={f.servico} totalRef={rows.length} colorFn={() => '#38bdf8'} />
        <BarCard title="Segmento & Tipo de Caixa" hint="Rede + Tipo de Caixa" items={G.countBy(rows, (r) => r.TIPO_CAIXA || '(Vazio)')} filterKey="tipoCaixa" activeVal={f.tipoCaixa} totalRef={rows.length} colorFn={() => '#f59e0b'} />
        <BarCard title="Ranking de Gestores (Recorte)" hint="Top 8 no filtro atual" items={G.countBy(rows, (r) => r.GESTOR || '(Sem gestor)')} filterKey="gestor" activeVal={f.gestor} totalRef={rows.length} maxItems={8} colorFn={() => '#10b981'} />
        <BarCard title="Criticidades Reportadas" hint="Motivos em Caixas Críticas" items={G.countBy(comCrit, (r) => r.DESCRICAO_CRITICIDADE)} filterKey="descCrit" activeVal={f.descCrit} totalRef={Math.max(1, comCrit.length)} maxItems={8} colorFn={() => '#ef4444'} />
      </section>

      <section className="gd-table-card">
        <div className="gd-table-toolbar">
          <div className="gd-table-info">Exibindo <strong>{rows.length}</strong> fechamentos (pág. {S.page}/{totalPages}) · Duplo clique para editar todos os 31 campos</div>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <button type="button" className="gd-btn gd-btn--primary" data-bfm-act="new-fech">{ic(Plus, 'plus')}Novo Fechamento</button>
            <button type="button" className="gd-btn" data-bfm-act="csv-fech">{ic(Download, 'download')}Exportar CSV</button>
          </div>
        </div>
        <div className="gd-table-scroll">
          <table className="gd-table">
            <thead><tr>
              <Th k="ID_DADOS" lbl="ID / OS WF" /><Th k="SERVICO" lbl="Serviço / Caixa" /><Th k="GESTOR" lbl="Gestor / Área" /><Th k="NOME_TECNICO" lbl="Técnico" />
              <Th k="CIDADE" lbl="Localização" /><Th k="TAG" lbl="TAG / POP" /><Th k="NOME_PROJETO" lbl="Projeto / Obs" /><Th k="CAIXA_CRITICA" lbl="Criticidade" />
              <Th k="DT_TERMINO" lbl="Término / SLA" /><th>Ações</th>
            </tr></thead>
            <tbody>
              {slice.length ? slice.map((r) => {
                const crit = r.CAIXA_CRITICA === 'SIM', dur = x.duracaoMin(r), coords = String(r.LATLONG || '').trim();
                const mapUrl = coords ? `https://maps.google.com/?q=${encodeURIComponent(coords)}` : '';
                const id = String(r.ID_DADOS ?? '');
                return (
                  <tr key={id} data-edit-fech={id} title="Duplo clique ou editar para alterar qualquer campo">
                    <td className="gd-mono"><strong>{id}</strong>{r.OS_WF ? <div className="gd-muted">WF {r.OS_WF}</div> : null}</td>
                    <td><span className="gd-pill gd-pill--info">{r.SERVICO}</span><div className="gd-muted" style={{ marginTop: '3px' }}>{r.AREA} · {r.TIPO_CAIXA || '-'}</div></td>
                    <td><div style={{ fontWeight: 700 }}>{r.GESTOR || '—'}</div><div className="gd-muted">{x.areaDoGestor(r.GESTOR, gMap)}</div></td>
                    <td><div>{r.NOME_TECNICO || '—'}</div><div className="gd-muted">{r.USR_TECNICO}{r.TELEFONE ? ' · ' + r.TELEFONE : ''}</div></td>
                    <td><div className="gd-ellipsis" title={r.ENDERECO}>{r.CIDADE} · {r.BAIRRO}</div><div className="gd-muted gd-ellipsis" title={r.ENDERECO}>{r.ENDERECO}</div></td>
                    <td className="gd-mono">{r.TAG || '—'}{r.POP_ORIGEM ? <div className="gd-muted">POP {r.POP_ORIGEM}</div> : null}</td>
                    <td>
                      <div className="gd-ellipsis" title={r.NOME_PROJETO}>{r.NOME_PROJETO || '—'}</div>
                      {(r.OBSERVACAO || r.OBSERVACAO2) ? <div className="gd-muted gd-ellipsis" title={r.OBSERVACAO + ' ' + r.OBSERVACAO2}>{r.OBSERVACAO || r.OBSERVACAO2}</div> : null}
                    </td>
                    <td>
                      {crit ? <span className="gd-pill gd-pill--bad">CRÍTICA</span> : <span className="gd-pill gd-pill--ok">NORMAL</span>}
                      {r.DESCRICAO_CRITICIDADE ? <div className="gd-muted gd-ellipsis" title={r.DESCRICAO_CRITICIDADE}>{r.DESCRICAO_CRITICIDADE}</div> : null}
                    </td>
                    <td className="gd-mono">
                      <div>{r.DT_TERMINO || r.DT_INICIO}</div>
                      <div className="gd-muted">{x.fmtDur(dur)}{mapUrl ? <> · <a href={mapUrl} target="_blank" rel="noopener" style={{ color: 'var(--gd-accent)' }}>Mapa</a></> : null}</div>
                    </td>
                    <td><div className="gd-row-actions">
                      <button type="button" className="gd-icon-btn" data-fech-edit={id} title="Editar">{ic(Pencil, 'pencil')}</button>
                      <button type="button" className="gd-icon-btn" data-fech-dup={id} title="Duplicar">{ic(Copy, 'copy')}</button>
                      <button type="button" className="gd-icon-btn gd-icon-btn--del" data-fech-del={id} title="Excluir">{ic(Trash2, 'trash-2')}</button>
                    </div></td>
                  </tr>
                );
              }) : <tr><td colSpan={10} style={{ textAlign: 'center', padding: '28px' }} className="gd-muted">Nenhum fechamento encontrado com os filtros aplicados.</td></tr>}
            </tbody>
          </table>
        </div>
        <div className="gd-pager">
          <span>Mostrando {rows.length ? start + 1 : 0}–{Math.min(start + S.pageSize, rows.length)} de {rows.length}</span>
          <div className="gd-pager-btns">
            <button type="button" className="gd-btn" data-bfm-page={S.page - 1} disabled={S.page <= 1}>Anterior</button>
            <button type="button" className="gd-btn" data-bfm-page={S.page + 1} disabled={S.page >= totalPages}>Próxima</button>
          </div>
        </div>
      </section>
    </>
  );
}

function Gestores({ x }) {
  const { S } = x;
  const countByGest = new Map(), critByGest = new Map();
  S.fechamentos.forEach((r) => {
    const k = String(r.GESTOR || '').trim();
    countByGest.set(k, (countByGest.get(k) || 0) + 1);
    if (r.CAIXA_CRITICA === 'SIM') critByGest.set(k, (critByGest.get(k) || 0) + 1);
  });
  const q = S.gestQ.trim().toLowerCase();
  const gests = S.gestores.filter((g) => !q || g.gestor.toLowerCase().includes(q) || (g.area || '').toLowerCase().includes(q));
  return (
    <>
      <section className="gd-kpis">
        {x.AREAS_BFM.map((area) => {
          const gs = S.gestores.filter((g) => (g.area || 'Sem área') === area);
          const qtd = gs.reduce((s, g) => s + (countByGest.get(g.gestor) || 0), 0), meta = gs.reduce((s, g) => s + (Number(g.meta) || 0), 0);
          return (
            <div key={area} className="gd-kpi" style={{ '--kpi-color': area === 'Sem área' ? '#94a3b8' : '#14b8a6', cursor: 'default' }}>
              <div className="gd-kpi-lbl">{area} ({gs.length} gestores)</div>
              <div className="gd-kpi-val">{qtd} <span style={OP}>/ {meta}</span></div>
              <div className="gd-kpi-sub">{meta ? ((qtd / meta) * 100).toFixed(1) + '% da meta' : 'Sem meta definida'}</div>
            </div>
          );
        })}
      </section>
      <section className="gd-table-card">
        <div className="gd-table-toolbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap', flex: 1 }}>
            <input id="bfm-gest-q" className="gd-input" style={{ maxWidth: '280px' }} type="search" placeholder="Filtrar gestor ou área…" defaultValue={S.gestQ} />
            <span className="gd-table-info"><strong>{gests.length}</strong> gestores · Totais calculados ao vivo a partir dos Fechamentos</span>
          </div>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <button type="button" className="gd-btn gd-btn--primary" data-bfm-act="new-gest">{ic(Plus, 'plus')}Novo Gestor</button>
            <button type="button" className="gd-btn" data-bfm-act="csv-gest">{ic(Download, 'download')}Exportar CSV</button>
          </div>
        </div>
        <div className="gd-table-scroll">
          <table className="gd-table">
            <thead><tr><th>Gestor</th><th>Área BFM</th><th>Qtd Realizada</th><th>Meta</th><th>% Atingimento</th><th>Críticas</th><th>Ações</th></tr></thead>
            <tbody>
              {gests.map((g) => {
                const qtd = countByGest.get(g.gestor) || 0, crit = critByGest.get(g.gestor) || 0, meta = Number(g.meta) || 0, pct = meta ? Math.round((qtd / meta) * 100) : 0;
                return (
                  <tr key={g.id} data-dbl-gest={g.id} title="Duplo clique para editar">
                    <td style={{ fontWeight: 700 }}>{g.gestor}</td>
                    <td><span className={`gd-pill gd-pill--${g.area === 'Sem área' ? 'muted' : 'info'}`}>{g.area || 'Sem área'}</span></td>
                    <td className="gd-num">{qtd}</td>
                    <td className="gd-num">{meta}</td>
                    <td style={{ minWidth: '140px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <div className="gd-bar-track" style={{ flex: 1 }}><div className="gd-bar-fill" style={{ width: `${Math.min(100, pct)}%` }} /></div>
                        <span className="gd-mono">{meta ? pct + '%' : '—'}</span>
                      </div>
                    </td>
                    <td>{crit ? <span className="gd-pill gd-pill--bad">{crit}</span> : <span className="gd-muted">0</span>}</td>
                    <td><div className="gd-row-actions">
                      <button type="button" className="gd-icon-btn" data-gest-filter={g.gestor} title="Ver fechamentos deste gestor">{ic(Filter, 'filter')}</button>
                      <button type="button" className="gd-icon-btn" data-gest-edit={g.id} title="Editar">{ic(Pencil, 'pencil')}</button>
                      <button type="button" className="gd-icon-btn gd-icon-btn--del" data-gest-del={g.id} title="Excluir">{ic(Trash2, 'trash-2')}</button>
                    </div></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}

function Tecnicos({ x }) {
  const { S } = x;
  const stats = new Map();
  S.fechamentos.forEach((r) => {
    const nome = String(r.NOME_TECNICO || '').trim(); if (!nome) return;
    const cur = stats.get(nome) || { qtd: 0, crit: 0, servs: new Set(), gestores: new Set() };
    cur.qtd++; if (r.CAIXA_CRITICA === 'SIM') cur.crit++; if (r.SERVICO) cur.servs.add(r.SERVICO); if (r.GESTOR) cur.gestores.add(r.GESTOR);
    stats.set(nome, cur);
  });
  const regNames = new Set(S.tecnicos.map((t) => t.nome));
  const merged = S.tecnicos.map((t) => ({ id: t.id, nome: t.nome, cadastrado: true, ...(stats.get(t.nome) || { qtd: 0, crit: 0, servs: new Set(), gestores: new Set() }) }));
  stats.forEach((st, nome) => { if (!regNames.has(nome)) merged.push({ id: '', nome, cadastrado: false, ...st }); });
  const comProd = merged.filter((t) => t.qtd > 0).length, semProd = merged.filter((t) => t.qtd === 0).length;
  const q = S.tecQ.trim().toLowerCase();
  const list = merged.filter((t) => !(S.tecFilter === 'com' && t.qtd === 0) && !(S.tecFilter === 'sem' && t.qtd > 0) && !(q && !t.nome.toLowerCase().includes(q)))
    .sort((a, b) => b.qtd - a.qtd || a.nome.localeCompare(b.nome, 'pt-BR'));
  const Kpi = ({ f, cor, lbl, val, sub }) => (
    <button type="button" className={`gd-kpi${S.tecFilter === f ? ' is-filtered' : ''}`} style={{ '--kpi-color': cor }} data-tec-flt={f}>
      <div className="gd-kpi-lbl">{lbl}</div><div className="gd-kpi-val">{val}</div><div className="gd-kpi-sub">{sub}</div>
    </button>
  );
  return (
    <>
      <section className="gd-kpis">
        <Kpi f="todos" cor="#38bdf8" lbl="Total Técnicos" val={merged.length} sub={`${S.tecnicos.length} na aba Técnico`} />
        <Kpi f="com" cor="#10b981" lbl="Com Produção" val={comProd} sub="Ao menos 1 fechamento" />
        <Kpi f="sem" cor="#f59e0b" lbl="Sem Produção (0)" val={semProd} sub="Oportunidade de balanceamento" />
      </section>
      <section className="gd-table-card">
        <div className="gd-table-toolbar">
          <input id="bfm-tec-q" className="gd-input" style={{ maxWidth: '300px' }} type="search" placeholder="Buscar técnico por nome…" defaultValue={S.tecQ} />
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <button type="button" className="gd-btn gd-btn--primary" data-bfm-act="new-tec">{ic(Plus, 'plus')}Novo Técnico</button>
            <button type="button" className="gd-btn" data-bfm-act="csv-tec">{ic(Download, 'download')}Exportar CSV</button>
          </div>
        </div>
        <div className="gd-table-scroll">
          <table className="gd-table">
            <thead><tr><th>Técnico</th><th>Qtd Fechamentos</th><th>Críticas</th><th>Serviços</th><th>Gestores</th><th>Ações</th></tr></thead>
            <tbody>
              {list.map((t) => (
                <tr key={t.nome + '|' + t.id}>
                  <td style={{ fontWeight: 700 }}>{t.nome} {!t.cadastrado ? <span className="gd-pill gd-pill--warn">Fora da lista base</span> : null}</td>
                  <td className="gd-num">{t.qtd}</td>
                  <td>{t.crit ? <span className="gd-pill gd-pill--bad">{t.crit}</span> : <span className="gd-muted">0</span>}</td>
                  <td className="gd-muted">{Array.from(t.servs).join(', ') || '—'}</td>
                  <td className="gd-muted gd-ellipsis">{Array.from(t.gestores).join(', ') || '—'}</td>
                  <td><div className="gd-row-actions">
                    {t.id ? (
                      <>
                        <button type="button" className="gd-icon-btn" data-tec-edit={t.id} title="Editar">{ic(Pencil, 'pencil')}</button>
                        <button type="button" className="gd-icon-btn gd-icon-btn--del" data-tec-del={t.id} title="Excluir">{ic(Trash2, 'trash-2')}</button>
                      </>
                    ) : <button type="button" className="gd-btn" data-tec-add={t.nome}>+ Cadastrar</button>}
                  </div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}

function Modal({ x }) {
  const { S, G } = x, m = S.modal;
  let title = '', campos = null;
  if (m.kind === 'fech') {
    const row = m.isNew ? (m._novo || (m._novo = { ID_DADOS: String(Date.now()).slice(-6), UF: 'RJ', EMPRESA: 'CLARO', CLUSTER: 'RRE', CAIXA_CRITICA: 'NÃO' }))
      : (S.fechamentos.find((r) => String(r.ID_DADOS) === String(m.id)) || {});
    title = m.isNew ? 'Novo Fechamento — BFM' : 'Editar Fechamento #' + (row.ID_DADOS ?? '');
    campos = x.FECH_FIELDS.map((f) => {
      const val = row[f.key] ?? '', listId = f.list ? `bfm-dl-${f.key}` : '';
      let dl = f.list ? G.uniqueVals(S.fechamentos, f.key) : [];
      if (f.key === 'GESTOR') dl = Array.from(new Set([...dl, ...S.gestores.map((g) => g.gestor)])).sort();
      if (f.key === 'NOME_TECNICO') dl = Array.from(new Set([...dl, ...S.tecnicos.map((t) => t.nome)])).sort();
      return (
        <div key={f.key} className={`gd-modal-field${f.full ? ' is-full' : ''}`}>
          <label htmlFor={`bfm-f-${f.key}`}>{f.label}{f.required ? ' *' : ''}</label>
          {f.type === 'textarea'
            ? <textarea className="gd-textarea" id={`bfm-f-${f.key}`} name={f.key} defaultValue={val} />
            : <input className="gd-input" id={`bfm-f-${f.key}`} name={f.key} type="text" required={!!f.required} list={listId || undefined} placeholder={f.placeholder || undefined} defaultValue={val} />}
          {f.list ? <datalist id={listId}>{dl.map((v) => <option key={v} value={v} />)}</datalist> : null}
        </div>
      );
    });
  } else if (m.kind === 'gest') {
    const row = m.isNew ? { gestor: '', area: 'Capital', meta: 0 } : (S.gestores.find((g) => g.id === m.id) || {});
    title = m.isNew ? 'Novo Gestor — BFM' : 'Editar Gestor';
    campos = (
      <>
        <div className="gd-modal-field is-full"><label htmlFor="bfm-g-nome">Nome do Gestor *</label><input id="bfm-g-nome" name="gestor" className="gd-input" required defaultValue={row.gestor ?? ''} /></div>
        <div className="gd-modal-field"><label htmlFor="bfm-g-area">Área BFM</label>
          <select id="bfm-g-area" name="area" className="gd-select" defaultValue={row.area || 'Sem área'}>{x.AREAS_BFM.map((a) => <option key={a} value={a}>{a}</option>)}</select></div>
        <div className="gd-modal-field"><label htmlFor="bfm-g-meta">Meta</label><input id="bfm-g-meta" name="meta" type="number" min="0" step="1" className="gd-input" defaultValue={String(row.meta ?? 0)} /></div>
      </>
    );
  } else if (m.kind === 'tec') {
    const row = m.isNew ? { nome: '' } : (S.tecnicos.find((t) => t.id === m.id) || {});
    title = m.isNew ? 'Novo Técnico — BFM' : 'Editar Técnico';
    campos = <div className="gd-modal-field is-full"><label htmlFor="bfm-t-nome">Nome Completo do Técnico *</label><input id="bfm-t-nome" name="nome" className="gd-input" required defaultValue={row.nome ?? ''} /></div>;
  }
  return (
    <div className="gd-modal-overlay" id="bfm-modal-overlay">
      <form className="gd-modal" id="bfm-crud-form">
        <div className="gd-modal-head"><h3>{title}</h3><button type="button" className="gd-icon-btn" data-bfm-act="close-modal" aria-label="Fechar">✕</button></div>
        <div className="gd-modal-body">{campos}</div>
        <div className="gd-modal-foot">
          <div>{!m.isNew ? <button type="button" className="gd-btn gd-btn--danger" data-bfm-act="delete-modal">Excluir</button> : null}</div>
          <div className="gd-modal-foot-right">
            <button type="button" className="gd-btn" data-bfm-act="close-modal">Cancelar</button>
            <button type="submit" className="gd-btn gd-btn--primary">{m.isNew ? 'Inserir' : 'Salvar Alterações'}</button>
          </div>
        </div>
      </form>
    </div>
  );
}

export function AbasBfm({ x }) {
  const { S } = x;
  return [['fechamentos', 'Visão & Fechamentos', S.fechamentos.length], ['gestores', 'Gestores & Metas', S.gestores.length], ['tecnicos', 'Técnicos', S.tecnicos.length]]
    .map(([id, lbl, cnt]) => (
      <button key={id} type="button" className={`gd-tab${S.tab === id ? ' is-active' : ''}`} data-bfm-tab={id}><span>{lbl}</span><span className="gd-tab-count">{cnt}</span></button>
    ));
}

export function CorpoBfm({ x }) {
  const { S } = x, m = S.modal;
  return (
    <>
      {S.tab === 'fechamentos' ? <Fechamentos x={x} /> : S.tab === 'gestores' ? <Gestores x={x} /> : <Tecnicos x={x} />}
      {m ? <Modal key={`${m.kind}|${m.isNew ? 'novo' : m.id}`} x={x} /> : null}
    </>
  );
}
