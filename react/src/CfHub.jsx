// Parte 12a da migração: CF Hub (js/cf-hub.js) — números do topo, Em Campo Agora e colunas de tickets em React,
// com o mesmo HTML de antes. Os dados e as regras continuam em cf-hub.js; os cliques seguem pela delegação (data-cfh).
// O miolo de cada cartão de ticket vem pronto de lá (_ticketCardHTML), porque usa os mesmos desenhos da lista
// principal (número do ticket, designação, notas e SLA).
import { memo } from 'react';
import { UserX, MessageCircle, Phone, Copy, ExternalLink, Columns4, BarChart3, FileSpreadsheet } from 'lucide-react';
import { BarCard } from './BfmDash.jsx';

const ic = (C, nome) => <C className={`lucide lucide-${nome}`} aria-hidden="true" />;

function Kpis(p) {
  const clsRal = p.slaRal.lost ? ' is-crit' : p.ralsReais >= 10 ? ' is-crit' : p.ralsReais >= 6 ? ' is-warn' : ' is-ok';
  const clsRec = p.slaRec.lost ? ' is-crit' : p.recs >= 10 ? ' is-crit' : p.recs >= 6 ? ' is-warn' : ' is-info';
  const K = ({ cls, alvo, lbl, val, sub }) => (
    <button type="button" className={`cfh-kpi${cls}`} data-cfh="jump" data-target={alvo}>
      <span className="cfh-kpi-lbl">{lbl}</span><strong className="cfh-kpi-val">{val}</strong><span className="cfh-kpi-sub">{sub}</span>
    </button>
  );
  return (
    <div className="cfh-kpis">
      <K cls={clsRal} alvo="cfh-col-ral" lbl="RAL" val={p.ralsReais} sub={p.txtRal + (p.rals > p.ralsReais ? ` · +${p.rals - p.ralsReais} assoc.` : '')} />
      <K cls={clsRec} alvo="cfh-col-rec" lbl="REC" val={p.recs} sub={p.txtRec} />
      <K cls=" is-qual" alvo="cfh-col-qual" lbl="Qualidade" val={p.quals} sub={p.quals ? 'RALs de qualidade abertas' : 'Sem qualidade aberta'} />
      <K cls=" is-hfc" alvo="cfh-col-hfc" lbl="HFC" val={p.hfcs} sub={p.hfcs ? 'OUTAGE(s) em tela' : 'Sem HFC em tela'} />
      <K cls=" is-campo" alvo="cfh-plantao-slot" lbl="Em campo agora"
        val={p.podeCampo ? (p.carregando ? '…' : `${p.emCampo}/${p.nPlantao}`) : '—'}
        sub={p.podeCampo ? (p.carregando ? 'Carregando escala…' : `${p.nPlantao} técnico(s) escalados hoje`) : 'Entre com sua conta'} />
      <K cls=" is-mapa" alvo="cfh-mapa-slot" lbl="Mapa de Calor" val={p.nMapa} sub={p.reinc ? `${p.reinc} ponto(s) reincidente(s)` : `${p.nLocais} local(is) no período`} />
    </div>
  );
}

function Plantao({ cf, pode, carregando, pl, erro, podeEscala, aux }) {
  if (!pode || carregando) {
    return (
      <div className="cfh-card cfh-plantao-card">
        <div className="esc-live-head">
          <div className="esc-live-title"><span className="esc-live-dot" aria-hidden="true" />EM CAMPO AGORA · {cf}</div>
          <span className="esc-live-sub">{pode ? 'Carregando escala do dia…' : 'Disponível para Apoio técnico, Cop Rede e Gestores'}</span>
        </div>
        {pode
          ? <div className="cfh-loading-row">Buscando técnicos escalados no CF {cf}…</div>
          : <p className="cfh-empty-msg">Entre com a sua conta (Apoio técnico, Cop Rede ou Gestor) para ver quem está em campo agora neste CF.</p>}
      </div>
    );
  }
  const { list, n, emCampo, agora } = pl, { pad2 } = aux;
  const Solo = () => <span className="esc-solo-chip" title="Falta do auxiliar neste dia">{ic(UserX, 'user-x')}Técnico solo</span>;
  const Card = ({ v }) => {
    const { t, cel, h, st, fav, fora, emp } = v, tp = aux.TIPO_ESC[cel.c], ax = cel.ax || t.aux;
    const solo = String(cel.ax || '').trim().toUpperCase() === 'TÉCNICO SOLO', wa = aux.waUrl(t.tel), gn = t.cf === cf ? '' : aux.gestorNomeEscala(t);   /* v371: o gestor da área fica no título */
    return (
      <article className={`esc-live-card esc-c-${cel.c}${fav ? ' is-fav' : ''}${fora || st.k === 'ausente' ? ' cfh-fora' : ''}`}>
        <div className="esc-live-top">
          <span className="esc-avatar" aria-hidden="true">{aux.iniciais(t.nome)}</span>
          <span className={`esc-live-st ${st.cls}`}>{st.k === 'campo' ? <i /> : null}{st.txt}</span>
          <button type="button" className={`esc-fav-btn${fav ? ' on' : ''}`} data-cfh="fav-tec" data-id={t.id} aria-pressed={String(!!fav)}
            aria-label={`${fav ? 'Desafixar' : 'Fixar'} técnico ${t.nome}`} title={fav ? 'Desafixar técnico' : 'Fixar técnico'}><span aria-hidden="true">★</span></button>
        </div>
        <div className="esc-live-mid">
          <b title={t.nome}>{t.nome}</b>
          <span className="esc-live-meta"><em>{t.cf}</em>{gn ? ` · ${gn}` : ''} · {tp.nome}</span>
          <small>{h && h.hi && h.hf ? `${h.hi}–${h.hf} (${aux.fmtH(h.min)})` : tp.nome}{ax && !solo ? ` · ↳ ${ax}` : ''}</small>
          {emp ? <span className="esc-emp-tag">↗ {emp}</span> : null}
        </div>
        {wa ? (
          <div className="esc-live-acts">
            {solo ? <Solo /> : null}
            <a className="esc-wa-btn" href={wa} target="_blank" rel="noopener noreferrer" title={`Abrir conversa no WhatsApp com ${t.nome}`}>{ic(MessageCircle, 'message-circle')}WhatsApp</a>
            <button type="button" className="esc-tel-btn" data-cfh="copiar-tel" data-tel={t.tel} data-nome={t.nome} title={`Copiar telefone: ${t.tel}`} aria-label={`Copiar telefone de ${t.nome}`}>{ic(Phone, 'phone')}</button>
          </div>
        ) : <div className="esc-live-acts cfh-no-tel">{solo ? <Solo /> : null}<span>Sem telefone cadastrado</span></div>}
      </article>
    );
  };
  return (
    <div className="cfh-card cfh-plantao-card">
      <div className="esc-live-sec">
        <div className="esc-live-head cfh-live-head">
          <div className="esc-live-title"><span className="esc-live-dot" aria-hidden="true" />EM CAMPO AGORA <b>{emCampo}/{n}</b></div>
          <div className="cfh-live-right">
            <span className="esc-live-sub">Atualizado às {pad2(agora.getHours())}:{pad2(agora.getMinutes())} · ★ fixados aparecem primeiro</span>
            {list.length ? <button type="button" className="cfh-btn-mini" data-cfh="copiar-escala" title="Copiar plantonistas do CF para WhatsApp">{ic(Copy, 'copy')}<span>Copiar escala</span></button> : null}
            {podeEscala ? <button type="button" className="cfh-btn-mini" data-cfh="open-escala" title="Gerenciar escala completa">{ic(ExternalLink, 'external-link')}<span>Abrir Escala</span></button> : null}
          </div>
        </div>
        {list.length ? (
          <div className="esc-live-stage">
            <button type="button" className="esc-live-nav prev" data-cfh="live-nav" data-dir="-1" aria-label="Anterior">‹</button>
            <div className="esc-live-track">{list.map((v) => <Card key={v.t.id} v={v} />)}</div>
            <button type="button" className="esc-live-nav next" data-cfh="live-nav" data-dir="1" aria-label="Próximo">›</button>
          </div>
        ) : (
          <p className="cfh-empty-msg">{erro ? 'Não foi possível carregar a escala agora. Clique em Atualizar para tentar novamente.'
            : `Nenhum técnico escalado para trabalhar hoje (${pad2(agora.getDate())}/${pad2(agora.getMonth() + 1)}) no CF ${cf}.`}</p>
        )}
      </div>
    </div>
  );
}

// cartão: o miolo só é reescrito quando muda (o formulário de nota aberto continua com o texto digitado)
const CartaoTicket = memo(function CartaoTicket({ c }) {
  return (
    <article className={c.cls} data-tk-card={c.iden} data-tk-kind={c.kind} data-ticket={c.ticket}
      style={c.tagBg ? { '--cfh-tag': c.tagBg } : undefined} dangerouslySetInnerHTML={{ __html: c.inner }} />
  );
}, (a, b) => a.c.cls === b.c.cls && a.c.tagBg === b.c.tagBg && a.c.inner === b.c.inner && a.c.ticket === b.c.ticket);

function Tickets({ cf, tags, f, cols }) {
  return (
    <div className="cfh-card cfh-tickets-wrap">
      <div className="cfh-sec-head">
        <div>
          <h2 className="cfh-sec-title">{ic(Columns4, 'columns-4')}<span>Tickets em Aberto por Categoria · CF {cf}</span></h2>
          <p className="cfh-sec-sub">RAL, REC, Qualidade e HFC lado a lado com SLA ao vivo, notas da equipe e ações rápidas.</p>
        </div>
        <div className="cfh-tk-filters">
          <input type="search" id="cfh-tk-q" className="cfh-input" defaultValue={f.q} placeholder="Buscar ticket, designação ou nota…" aria-label={`Buscar tickets do CF ${cf}`} />
          <select key={f.tag || ''} id="cfh-tk-tag" className="cfh-select" aria-label="Filtrar por classificação" defaultValue={f.tag || ''}>
            <option value="">Todas classificações</option>
            {tags.map((tg) => <option key={tg.key} value={tg.key}>{tg.label}</option>)}
            <option value="__none__">Sem classificação</option>
          </select>
          <button type="button" className={`mc-fbtn mc-fbtn--warn${f.critOnly ? ' is-on' : ''}`} data-cfh="tk-crit" aria-pressed={String(!!f.critOnly)}>⚠ SLA &lt; 1h / Estourado</button>
        </div>
      </div>
      <div className="cfh-mob-col-tabs" role="group" aria-label="Alternar coluna no celular">
        <button type="button" className={`mc-fbtn${f.mobileTab === 'all' ? ' is-on' : ''}`} data-cfh="mob-tab" data-kind="all" aria-pressed={String(f.mobileTab === 'all')}>Todas</button>
        {cols.map((c) => (
          <button key={c.kind} type="button" className={`mc-fbtn${f.mobileTab === c.kind ? ' is-on' : ''}`} data-cfh="mob-tab" data-kind={c.kind} aria-pressed={String(f.mobileTab === c.kind)}>{c.lbl} ({c.realCount})</button>
        ))}
      </div>
      <div className="cfh-cols">
        {cols.map((c) => (
          <div key={c.kind} className={`cfh-col ${c.cls}${f.mobileTab !== 'all' && f.mobileTab !== c.kind ? ' is-mob-hidden' : ''}`} id={`cfh-col-${c.kind}`}>
            <header className="cfh-col-head">
              <div className="cfh-col-title-wrap">
                <h3>{c.lbl}</h3>
                <span className="cfh-col-count">{c.realCount}</span>
                {c.lostCount ? <span className="cfh-col-lost" title={`${c.lostCount} com SLA estourado`}>{c.lostCount} estourado</span> : null}
              </div>
              <div className="cfh-col-acts">
                {c.kind === 'hfc' ? <button type="button" className="cfh-btn-mini" data-cfh="new-hfc" title="Inserir OUTAGE HFC">+ HFC</button> : null}
                {c.kind === 'rec' && c.cards.length ? <button type="button" className="cfh-btn-mini" data-cfh="critel-rec" title="Testar no Critel todas as RECs desta coluna">TESTAR REC’S</button> : null}
                <button type="button" className="cfh-btn-mini" data-cfh="open-col" data-kind={c.kind} title={`Abrir lista completa de ${c.lbl}`}>Lista</button>
              </div>
            </header>
            <div className="cfh-col-list">
              {c.cards.length ? c.cards.map((k) => <CartaoTicket key={k.iden} c={k} />)
                : <div className="cfh-col-empty">{c.nRaw ? 'Nenhum ticket corresponde ao filtro.' : `Sem ${c.lbl} no CF ${cf}.`}</div>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function CfHubParte({ parte, ...p }) {
  if (parte === 'kpis') return <Kpis {...p} />;
  if (parte === 'plantao') return <Plantao {...p} />;
  if (parte === 'tickets') return <Tickets {...p} />;
  return <CfHubParte2 parte={parte} {...p} />;
}

/* ── Parte 12b: mapa (controles e gráficos ao lado; o mapa Leaflet continua em cf-hub.js) e relatório ── */

const grade = (padL, W, padR, padT, plotH, passo, stroke) => Array.from({ length: 5 }, (_, k) => {
  const gy = padT + (plotH * k) / 4;
  return [
    <line key={'l' + k} x1={padL} y1={gy.toFixed(1)} x2={W - padR} y2={gy.toFixed(1)} stroke={stroke} strokeDasharray={k === 4 ? '' : '3 4'} />,
    <text key={'t' + k} x={padL - 5} y={(gy + 4).toFixed(1)} textAnchor="end" fill="var(--text-muted)" fontSize="11">{passo * (4 - k)}</text>,
  ];
});
const Seg = ({ rot, itens, atual, acao, cls = 'mc-fbtn', on = 'is-on' }) => (
  <div className="mc-seg-group" role="group" aria-label={rot}>
    {itens.map(([v, l]) => <button key={v} type="button" className={`${cls}${atual === v ? ' ' + on : ''}`} data-cfh={acao} data-v={v} aria-pressed={String(atual === v)}>{l}</button>)}
  </div>
);

function MapaDiario({ list, cf, diaSel, risco, energ }) {
  const byDay = new Map();
  list.forEach((v) => {
    const cur = byDay.get(v.dia) || { dia: v.dia, ms: v.dt, total: 0, crit: 0 };
    cur.total++; if (v.classe === risco || v.classe === energ) cur.crit++; cur.ms = Math.min(cur.ms, v.dt || cur.ms); byDay.set(v.dia, cur);
  });
  const days = Array.from(byDay.values()).sort((a, b) => a.ms - b.ms).slice(-14);
  if (!days.length) return <div className="gd-card"><div className="gd-card-head"><h3 className="gd-card-title">Evolução Diária no Mapa</h3></div><div className="gd-muted cfh-chart-empty">Sem eventos georreferenciados neste recorte.</div></div>;
  const W = 460, H = 186, padL = 30, padR = 10, padT = 20, padB = 34;
  const passo = Math.max(1, Math.ceil(Math.max(1, ...days.map((d) => d.total)) / 4)), maxV = passo * 4;
  const slotW = (W - padL - padR) / days.length, barW = Math.min(28, Math.max(10, slotW * 0.62)), plotH = H - padT - padB, step = Math.max(1, Math.ceil(days.length / 7));
  return (
    <div className="gd-card">
      <div className="gd-card-head"><h3 className="gd-card-title">Evolução Diária no Mapa</h3><span className="gd-card-hint"><i className="cfh-dot-ev" aria-hidden="true" />Eventos · <i className="cfh-dot-ral" aria-hidden="true" />Risco/Energia · Clique p/ filtrar</span></div>
      <div className="gd-svg-wrap"><svg className="gd-svg cfh-svg" viewBox={`0 0 ${W} ${H}`} role="group" aria-label={`Evolução diária de eventos no mapa do CF ${cf}`}>
        {grade(padL, W, padR, padT, plotH, passo, 'var(--line-strong, rgba(148,163,184,0.3))')}
        {days.map((d, i) => {
          const slotX = padL + i * slotW, x = slotX + (slotW - barW) / 2;
          const hDraw = d.total ? Math.max(3, (d.total / maxV) * plotH) : 0, y = padT + plotH - hDraw, hc = d.crit ? Math.max(3, (d.crit / maxV) * plotH) : 0;
          const sel = diaSel === d.dia, lbl = d.dia === '(Sem data)' ? 'S/data' : d.dia.slice(0, 5);
          return (
            <g key={d.dia} className="gd-svg-pt" data-cfh-dia={d.dia} role="button" tabIndex={0} aria-label={`${d.dia}: ${d.total} evento(s)`}>
              <title>{`${d.dia}: ${d.total} evento(s)${d.crit ? ` (${d.crit} Risco/Energia)` : ''}`}</title>
              <rect x={slotX.toFixed(1)} y={padT} width={slotW.toFixed(1)} height={plotH} fill="transparent" />
              {hDraw ? <rect x={x.toFixed(1)} y={y.toFixed(1)} width={barW.toFixed(1)} height={hDraw.toFixed(1)} rx="4" fill={sel ? 'var(--accent, #e50914)' : '#f97316'} fillOpacity={sel ? '1' : '0.84'} stroke={sel ? 'var(--text-main)' : 'none'} strokeWidth="1.5" /> : null}
              {hc ? <rect x={x.toFixed(1)} y={(padT + plotH - hc).toFixed(1)} width={barW.toFixed(1)} height={hc.toFixed(1)} rx="3" fill="var(--v2-crit, #ef4444)" /> : null}
              <text x={(x + barW / 2).toFixed(1)} y={Math.max(12, y - 4).toFixed(1)} textAnchor="middle" fill="currentColor" fontSize="11" fontWeight="700">{d.total}</text>
              {i % step === 0 || i === days.length - 1 ? <text x={(x + barW / 2).toFixed(1)} y={H - 10} textAnchor="middle" fill="var(--text-muted)" fontSize="11">{lbl}</text> : null}
            </g>
          );
        })}
      </svg></div>
    </div>
  );
}

function MapaCtrls({ f, limpar, completo }) {
  return (
    <>
      <Seg rot="Período do mapa" itens={[['1', 'Hoje'], ['7', '7d'], ['15', '15d'], ['30', '30d'], ['60', '60d'], ['0', 'Todos']]} atual={f.periodo} acao="mp-per" />
      <Seg rot="Tipo no mapa" itens={[['', 'Todos'], ['ral', 'RAL'], ['rec', 'REC'], ['hfc', 'HFC'], ['qual', 'Qualidade']]} atual={f.tk} acao="mp-tk" />
      <Seg rot="Camada" itens={[['ambos', 'Ambos'], ['pinos', 'Pinos'], ['calor', 'Mancha']]} atual={f.camada} acao="mp-camada" />
      {limpar ? <button type="button" className="cfh-btn-mini" data-cfh="mp-clear">Limpar filtros</button> : null}
      {completo ? <button type="button" className="cfh-btn-mini" data-cfh="open-mapa-dash" title="Abrir dashboard completo do Mapa de Calor">Mapa Completo</button> : null}
    </>
  );
}

function MapaLado({ list, cf, f, risco, energ, cls, tipo, hotspots, rank, resumoDe, G }) {
  return (
    <div className="cfh-mapa-charts">
      <MapaDiario list={list} cf={cf} diaSel={f.dia} risco={risco} energ={energ} />
      {cls && G ? <BarCard {...cls} items={G.countBy(list, cls.itemDe)} /> : null}
      {tipo && G ? <BarCard {...tipo} items={G.countBy(list, tipo.itemDe)} /> : null}
      <div className="gd-card mc-hotspots-card">
        <div className="gd-card-head">
          <h3 className="gd-card-title">{hotspots ? 'Pontos Reincidentes (≤ 40 m)' : 'Locais Recentes no Mapa'}</h3>
          <span className="gd-card-hint">{hotspots ? `${hotspots} foco(s)` : 'Clique para centralizar'}</span>
        </div>
        <div className="mc-hotspots-list cfh-hotspots-list">
          {rank.length ? rank.slice(0, 10).map((gr) => {
            const fst = gr.itens[0], end = fst.end || fst.achado || `${gr.lat.toFixed(4)}, ${gr.lon.toFixed(4)}`;
            return (
              <button key={fst.id + '|' + gr.lat + '|' + gr.lon} type="button" className="mc-hotspot-item" data-cfh="focus-ev" data-lat={gr.lat} data-lon={gr.lon} data-evid={fst.id}>
                <div className="mc-hotspot-rank">{gr.itens.length}</div>
                <div className="cfh-hot-txt">
                  <div className="cfh-hot-end" title={end}>{end}</div>
                  <div className="cfh-hot-sub">{resumoDe(gr.itens)}{fst.classe ? ' · ' + fst.classe : ''}</div>
                </div>
              </button>
            );
          }) : <div className="cfh-empty-msg">Nenhum evento geolocalizado nesta área no período selecionado.</div>}
        </div>
      </div>
    </div>
  );
}

function RelAberturas({ rel, cf, DIA_MS }) {
  const d0 = new Date(rel.desde); d0.setHours(0, 0, 0, 0);
  const nd = Math.max(1, Math.min(31, Math.round((rel.ate - d0.getTime()) / DIA_MS) + 1));
  const dias = Array.from({ length: nd }, (_, i) => d0.getTime() + i * DIA_MS);
  const vr = dias.map((d) => rel.ralAb.porDia[d] || 0), vc = dias.map((d) => rel.recAb.porDia[d] || 0);
  const passo = Math.max(1, Math.ceil(Math.max(1, ...vr, ...vc) / 4)), max = passo * 4;
  const W = 500, H = 205, padL = 32, padR = 12, padT = 18, padB = 36, plotW = W - padL - padR, plotH = H - padT - padB;
  const bw = plotW / dias.length, bar = Math.min(16, Math.max(4, bw / 2.6)), stepLbl = Math.max(1, Math.ceil(dias.length / 8));
  return (
    <div className="gd-card cfh-rel-card">
      <div className="gd-card-head">
        <h3 className="gd-card-title">Aberturas por Dia ({rel.lbl})</h3>
        <span className="gd-card-hint"><i className="cfh-dot-ral" aria-hidden="true" />{rel.ralAb.total} RAL · <i className="cfh-dot-rec" aria-hidden="true" />{rel.recAb.total} REC</span>
      </div>
      <div className="gd-svg-wrap"><svg className="gd-svg cfh-svg" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Aberturas por dia no CF ${cf}`}>
        {grade(padL, W, padR, padT, plotH, passo, 'var(--line-strong, rgba(148,163,184,.28))')}
        {dias.map((d, i) => {
          const x0 = padL + bw * i + bw / 2, hr = (vr[i] / max) * plotH, hc = (vc[i] / max) * plotH;
          const dt = new Date(d).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
          return [
            <g key={'g' + d}><title>{`${dt}: ${vr[i]} RAL · ${vc[i]} REC`}</title>
              {vr[i] ? <rect x={(x0 - bar - 1).toFixed(1)} y={(padT + plotH - hr).toFixed(1)} width={bar.toFixed(1)} height={hr.toFixed(1)} rx="2.5" fill="#ef4444" /> : null}
              {vc[i] ? <rect x={(x0 + 1).toFixed(1)} y={(padT + plotH - hc).toFixed(1)} width={bar.toFixed(1)} height={hc.toFixed(1)} rx="2.5" fill="#3b82f6" /> : null}
            </g>,
            i % stepLbl === 0 || i === dias.length - 1 ? <text key={'t' + d} x={x0.toFixed(1)} y={H - 12} textAnchor="middle" fill="var(--text-muted)" fontSize="11">{dt}</text> : null,
          ];
        })}
      </svg></div>
    </div>
  );
}

function RelSla({ rel }) {
  return (
    <div className="gd-card cfh-rel-card">
      <div className="gd-card-head"><h3 className="gd-card-title">Fechados no Prazo vs Fora do Prazo</h3><span className="gd-card-hint">RAL 6h · REC 4h · HFC</span></div>
      <div className="cfh-sla-rows">
        {rel.sla.map((l) => {
          const tot = l.dentro + l.fora, pOk = tot ? (l.dentro / tot) * 100 : 0, wOk = l.dentro ? Math.max(2, pOk) : 0, wNo = l.fora ? Math.max(2, 100 - wOk) : 0;
          return (
            <div key={l.nome} className="cfh-sla-row">
              <div className="cfh-sla-head"><strong>{l.nome}</strong><span>{tot ? `${l.dentro} no prazo (${tot ? Math.round(pOk) : 0}%) · ${l.fora} fora` : 'Sem fechamentos registrados no período'}</span></div>
              <div className="cfh-sla-bar" role="img" aria-label={`${l.nome}: ${l.dentro} no prazo e ${l.fora} fora`}>
                {tot ? <>{wOk ? <span className="is-ok" style={{ width: `${wOk.toFixed(2)}%` }} /> : null}{wNo ? <span className="is-fora" style={{ width: `${wNo.toFixed(2)}%` }} /> : null}</> : <span className="is-zero" />}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function RelComparativo({ rel }) {
  const items = rel.comp;
  if (!items.length) return null;
  const passo = Math.max(1, Math.ceil(Math.max(1, ...items.map((v) => Math.max(v.ral, v.rec))) / 4)), max = passo * 4;
  const W = 500, H = 205, padL = 32, padR = 10, padT = 22, padB = 34, plotW = W - padL - padR, plotH = H - padT - padB;
  const slotW = plotW / items.length, bw = Math.min(18, Math.max(5, slotW * 0.34));
  return (
    <div className="gd-card cfh-rel-card">
      <div className="gd-card-head">
        <h3 className="gd-card-title">Comparativo · {rel.reg || 'Região'}</h3>
        <span className="gd-card-hint"><i className="cfh-dot-ral" aria-hidden="true" />RAL · <i className="cfh-dot-rec" aria-hidden="true" />REC · Clique p/ trocar</span>
      </div>
      <div className="gd-svg-wrap"><svg className="gd-svg cfh-svg" viewBox={`0 0 ${W} ${H}`} role="group" aria-label={`Comparativo RAL e REC na região ${rel.reg || ''}`}>
        {grade(padL, W, padR, padT, plotH, passo, 'var(--line-strong, rgba(148,163,184,.28))')}
        {items.map((v, i) => {
          const slotX = padL + slotW * i, cx = slotX + slotW * 0.5, hi = v.isAtual;
          const hr = v.ral ? Math.max(2, (v.ral / max) * plotH) : 0, hc = v.rec ? Math.max(2, (v.rec / max) * plotH) : 0;
          return (
            <g key={v.cf} className={`cfh-comp-grp${hi ? ' is-atual' : ''}`} data-cfh="switch-cf" data-cf={v.cf} role="button" tabIndex={0} aria-label={`${v.cf}: ${v.ral} RAL e ${v.rec} REC`}>
              <title>{`${v.cf}: ${v.ral} RAL · ${v.rec} REC (clique para abrir ${v.cf})`}</title>
              <rect x={slotX.toFixed(1)} y={padT - 8} width={slotW.toFixed(1)} height={plotH + 34} fill="transparent" />
              {hi ? <rect x={(cx - slotW * 0.45).toFixed(1)} y={padT - 8} width={(slotW * 0.9).toFixed(1)} height={plotH + 14} rx="6" fill="color-mix(in srgb, var(--accent, #e50914) 18%, transparent)" stroke="color-mix(in srgb, var(--accent, #e50914) 55%, transparent)" strokeWidth="1" /> : null}
              {hr ? <rect x={(cx - bw - 1).toFixed(1)} y={(padT + plotH - hr).toFixed(1)} width={bw.toFixed(1)} height={hr.toFixed(1)} rx="2.5" fill="#ef4444" fillOpacity={hi ? '1' : '0.72'} /> : null}
              {hc ? <rect x={(cx + 1).toFixed(1)} y={(padT + plotH - hc).toFixed(1)} width={bw.toFixed(1)} height={hc.toFixed(1)} rx="2.5" fill="#3b82f6" fillOpacity={hi ? '1' : '0.72'} /> : null}
              <text x={cx.toFixed(1)} y={H - 11} textAnchor="middle" fill={hi ? 'var(--text-main)' : 'var(--text-muted)'} fontWeight={hi ? '800' : '600'} fontSize="11">{v.cf}</text>
            </g>
          );
        })}
      </svg></div>
    </div>
  );
}

function Relatorio({ cf, periodo, gerencial, tl, rel, miniHtml, DIA_MS, pad2 }) {
  return (
    <div className="cfh-card">
      <div className="cfh-sec-head">
        <div>
          <h2 className="cfh-sec-title">{ic(BarChart3, 'bar-chart-3')}<span>Gráficos de Acompanhamento e Relatório · CF {cf}</span></h2>
          <p className="cfh-sec-sub">Linha do tempo horária, volume diário, desempenho de SLA, comparativo regional e tendência 24h.</p>
        </div>
        <div className="cfh-rel-ctrls">
          <Seg rot="Período do relatório" itens={[['dia', 'Hoje'], ['sem', '7 dias'], ['mes', '30 dias']]} atual={periodo} acao="rel-per" />
          {gerencial ? <button type="button" className="cfh-btn-mini" data-cfh="open-relatorios">{ic(FileSpreadsheet, 'file-spreadsheet')}<span>Relatórios Gerenciais</span></button> : null}
        </div>
      </div>
      {tl ? <LinhaTempoCf {...tl} cf={cf} pad2={pad2} /> : null}
      <div className="cfh-rel-grid">
        <RelAberturas rel={rel} cf={cf} DIA_MS={DIA_MS} />
        <RelSla rel={rel} />
        <RelComparativo rel={rel} />
        {miniHtml != null ? (
          <div className="gd-card cfh-rel-card cfh-rel-mini">
            <div className="gd-card-head"><h3 className="gd-card-title">Curva de Aberturas nas Últimas 24h</h3><span className="gd-card-hint">Média móvel 3h · mesma escala do painel</span></div>
            <div className="cfh-mini-wrap" dangerouslySetInnerHTML={{ __html: miniHtml }} />
          </div>
        ) : null}
      </div>
    </div>
  );
}

// a linha do tempo usa o mesmo SVG da tela principal (_tlSVG, timeline.js); a dica (.tl-tip) é mexida por cf-hub.js
function LinhaTempoCf({ cf, tk, win, d, ph, pv, needScroll, graficoHtml, pad2 }) {
  const pct = (v) => (d.total ? Math.round((v / d.total) * 100) : 0), T = tk.toUpperCase();
  const B = ({ grp, v, l }) => <button type="button" className={(grp === 'tl-tk' ? tk : win) === v ? 'on' : ''} data-cfh={grp} data-v={v} aria-pressed={String((grp === 'tl-tk' ? tk : win) === v)}>{l}</button>;
  return (
    <section className="v2-timeline cfh-timeline" data-cfh-tl={cf}>
      <div className="tl-head">
        <div className="tl-title-wrap">
          <span className="tl-dot" />
          <div>
            <div className="tl-title">Linha do Tempo · {T} · {cf}</div>
            <div className="tl-sub">Volume por hora de abertura (00h–23:59) · <i className="tl-key tl-key-le" />≤ 24h <i className="tl-key tl-key-gt" />&gt; 24h</div>
          </div>
        </div>
        <div className="tl-ctrls">
          <div className="tl-seg" role="group" aria-label="Tipo na Linha do Tempo"><B grp="tl-tk" v="ral" l="RAL" /><B grp="tl-tk" v="rec" l="REC" /></div>
          <div className="tl-seg" role="group" aria-label="Janela de tempo na Linha do Tempo"><B grp="tl-win" v="all" l="Todas" /><B grp="tl-win" v="le" l="≤ 24h" /><B grp="tl-win" v="gt" l="> 24h" /></div>
          <span className="tl-pill"><b>{d.total}</b> {tk === 'ral' ? 'RALs de falha' : 'RECs'}</span>
        </div>
      </div>
      <div className="tl-body">
        <div className="tl-cards">
          <div className={`tl-card tl-le${win === 'gt' ? ' dim' : ''}`}><div className="tl-card-top"><span>Dentro de 24h (≤ 24h)</span><b>{d.le} <small>({pct(d.le)}%)</small></b></div><div className="tl-track"><i style={{ width: `${pct(d.le)}%` }} /></div></div>
          <div className={`tl-card tl-gt${win === 'le' ? ' dim' : ''}`}><div className="tl-card-top"><span>Mais de 24h (&gt; 24h)</span><b>{d.gt} <small>({pct(d.gt)}%)</small></b></div><div className="tl-track"><i style={{ width: `${pct(d.gt)}%` }} /></div></div>
          <div className="tl-card tl-peak"><div className="tl-card-top"><span>Hora de pico</span></div><b className="tl-peak-v">{ph < 0 ? '—' : <>{pad2(ph)}h <small>{pv} {pv > 1 ? T + 's' : T}</small></>}</b></div>
        </div>
        <div className={`tl-chart cfh-tl-chart${needScroll ? ' tl-scroll' : ''}`} dangerouslySetInnerHTML={{ __html: graficoHtml }} />
        {d.semData ? <div className="tl-note">{d.semData} {T} sem data de abertura não entra{d.semData > 1 ? 'm' : ''} no gráfico.</div> : null}
      </div>
    </section>
  );
}

export function CfHubParte2({ parte, ...p }) {
  if (parte === 'mapa-ctrls') return <MapaCtrls {...p} />;
  if (parte === 'mapa-lado') return <MapaLado {...p} />;
  if (parte === 'relatorio') return <Relatorio {...p} />;
  return null;
}
