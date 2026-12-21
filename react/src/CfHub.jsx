// Parte 12a da migração: CF Hub (js/cf-hub.js) — números do topo, Em Campo Agora e colunas de tickets em React,
// com o mesmo HTML de antes. Os dados e as regras continuam em cf-hub.js; os cliques seguem pela delegação (data-cfh).
// O miolo de cada cartão de ticket vem pronto de lá (_ticketCardHTML), porque usa os mesmos desenhos da lista
// principal (número do ticket, designação, notas e SLA).
import { memo } from 'react';
import { UserX, MessageCircle, Phone, Copy, ExternalLink, Columns4 } from 'lucide-react';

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
  const { list, emCampo, agora } = pl, { pad2 } = aux;
  const Solo = () => <span className="esc-solo-chip" title="Falta do auxiliar neste dia">{ic(UserX, 'user-x')}Técnico solo</span>;
  const Card = ({ v }) => {
    const { t, cel, h, st, fav } = v, tp = aux.TIPO_ESC[cel.c], ax = cel.ax || t.aux;
    const solo = String(cel.ax || '').trim().toUpperCase() === 'TÉCNICO SOLO', wa = aux.waUrl(t.tel), gn = aux.gestorNomeEscala(t);
    return (
      <article className={`esc-live-card esc-c-${cel.c}${fav ? ' is-fav' : ''}`}>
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
          <div className="esc-live-title"><span className="esc-live-dot" aria-hidden="true" />EM CAMPO AGORA <b>{emCampo}/{list.length}</b></div>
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
  return null;
}
