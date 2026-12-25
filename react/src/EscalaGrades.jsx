// Parte 10b da migração: as GRADES da Escala (js/escala.js) em React — mesmo HTML de antes.
//  - Mes: técnico × dia, agrupado por turno / área / gestor, com cobertura do dia no rodapé e o pincel
//  - Dia: resumo, "Em Campo Agora" (hoje), linha do tempo 00h–24h, folgas/ausências e sem marcação
//  - Semana (computador): agenda de segunda a domingo · SemanaGrade (celular): técnicos × 7 dias
//  - Ano: resumo por mês de cada técnico
// Os componentes leem o estado da escala por `x` (as mesmas funções de js/escala.js: horario, podeEditar,
// tecnicosVisiveis…), então a regra continua num lugar só. Os cliques seguem pela delegação (data-esc).
// A célula do mês usa HTML pronto (dangerouslySetInnerHTML), como antes, para o pincel continuar rápido.
import { ArrowLeftRight, AlertTriangle, UserX, UserMinus, MessageCircle, Phone, Users, UserPlus, CloudOff } from 'lucide-react';

const ic = (C, nome) => <C className={`lucide lucide-${nome}`} aria-hidden="true" />;
const fds = (w) => w === 0 || w === 6;

function Fav({ x, id, favSet }) {
  const on = favSet.has(id);
  return (
    <button type="button" className={`esc-fav-btn${on ? ' on' : ''}`} data-esc="fav-tec" data-id={id} aria-pressed={String(on)}
      title={on ? 'Desafixar técnico' : 'Fixar técnico'}>★</button>
  );
}

function BtnTrocar({ g, titulo }) {
  return (
    <button type="button" className="esc-grp-transf-btn" data-esc="transf-grupo" data-cf={g.cf} data-gkey={g.gKey} data-gnome={g.gNome}
      data-gemail={g.gEmail} title={titulo}>{ic(ArrowLeftRight, 'arrow-left-right')}Trocar gestor</button>
  );
}

export function Vazio({ x }) {
  const temAlgum = Object.values(x.E.tec).some((t) => t.ativo);
  const edita = x.areasEditaveis().length > 0;
  return (
    <div className="esc-vazio">
      {ic(Users, 'users')}
      <p>{temAlgum ? 'Nenhum técnico neste filtro.' : 'Ainda não há técnicos na escala.'}</p>
      {edita && !temAlgum ? <button type="button" className="esc-btn-novo" data-esc="novo">{ic(UserPlus, 'user-plus')}Cadastrar o primeiro técnico</button> : null}
    </div>
  );
}

export function Carregando() {
  return <div className="esc-vazio"><div className="esc-spin" aria-hidden="true" /><p>Carregando a escala…</p></div>;
}
export function Erro({ msg }) {
  return (
    <div className="esc-vazio esc-erro">{ic(CloudOff, 'cloud-off')}<p>{msg}</p>
      <button type="button" className="esc-hoje" data-esc="recarregar">Tentar de novo</button></div>
  );
}

/* ── Mês ── */
function CoberturaBarra({ x, cov, nOc, primeiroOc }) {
  const { E } = x;
  const fers = [...x.feriadosAno(E.ano).entries()].filter(([k]) => +k.split('-')[0] === E.mes).map(([k, n]) => `${k.split('-')[1]} ${n}`);
  return (
    <div className="esc-cov-bar" id="esc-cov-bar">
      {nOc ? <button type="button" className="esc-cov-pill is-oc" data-esc="ir-furo" data-d={primeiroOc} title="Ir ao primeiro dia com ocorrência"><i className="esc-oc-dot" aria-hidden="true" /><b>{nOc}</b> ocorrência(s) no mês</button> : null}
      {fers.length ? <span className="esc-cov-pill is-fer" title="Feriados nacionais">Feriado: {fers.join(' · ')}</span> : null}
      <span className="esc-cov-pill is-ok"><b>{cov.ok}</b> dia(s) completos</span>
      {cov.alerta ? <span className="esc-cov-pill is-alerta"><b>{cov.alerta}</b> com turno descoberto</span> : null}
      {cov.zero ? <span className="esc-cov-pill is-zero"><b>{cov.zero}</b> sem escala</span> : null}
      {cov.primeiroFuro > 0 ? <button type="button" className="esc-cov-jump" data-esc="ir-furo" data-d={cov.primeiroFuro} title={`Ir para o dia ${cov.primeiroFuro}`}>{ic(AlertTriangle, 'alert-triangle')}Ir ao dia {cov.primeiroFuro}</button> : null}
    </div>
  );
}

function CoberturaRodape({ x, cov, ehHoje, semana }) {
  const { E } = x;
  const media = Math.round(cov.dias.reduce((a, d) => a + d.total, 0) / Math.max(1, cov.dias.length));
  return (
    <tfoot><tr className="esc-cov-row">
      <th scope="row" className="esc-nome esc-cov-lbl"><span>Cobertura do dia</span><small>M / T / N</small></th>
      {cov.dias.map((d) => {
        const w = semana(d.d), outros = d.por.P + d.por.TR + d.por.BP;
        return (
          <td key={d.d} className={`esc-cov-cel is-${d.st}${fds(w) ? ' esc-fds' : ''}${x.feriado(E.ano, E.mes, d.d) ? ' esc-fer' : ''}${ehHoje(d.d) ? ' esc-hoje-col' : ''}`}
            data-cov-d={d.d} title={d.detalhe}>
            <b>{d.total}</b>
            {d.total ? (
              <span className="esc-cov-mini" aria-hidden="true">
                {d.por.M ? <i className="esc-c-M" style={{ flex: d.por.M }} /> : null}
                {d.por.T ? <i className="esc-c-T" style={{ flex: d.por.T }} /> : null}
                {d.por.N ? <i className="esc-c-N" style={{ flex: d.por.N }} /> : null}
                {outros ? <i className="esc-c-P" style={{ flex: outros }} /> : null}
              </span>
            ) : null}
          </td>
        );
      })}
      <td className="esc-tot esc-cov-avg" title="Média diária de técnicos trabalhando">~{media}<small className="esc-tot-h">/dia</small></td>
    </tr></tfoot>
  );
}

export function Mes({ x }) {
  const { E, TIPO, TIPOS } = x;
  const lista = x.tecnicosVisiveis();
  const nd = x.diasNoMes(E.ano, E.mes);
  const ehHoje = (d) => E.ano === x.hoje.getFullYear() && E.mes === x.hoje.getMonth() && d === x.hoje.getDate();
  const semana = (d) => new Date(E.ano, E.mes, d).getDay();
  const ocDia = {};
  lista.forEach((t) => { const row = E.dias[t.id] || {}; for (let d = 1; d <= nd; d++) { const o = x.ocorrencia(row[d]); if (o) (ocDia[d] = ocDia[d] || []).push(`${t.nome} (${o})`); } });
  if (!lista.length) return <Vazio x={x} />;
  const TURNO_LABEL = { M: 'Manhã', T: 'Tarde', N: 'Noite', P: 'Plantão', '': 'Sem turno' };
  const grupos = new Map();
  if (E.agrupar === 'cf') {
    x.porCf(lista).forEach((ts, cf) => grupos.set(cf, { key: cf, tipo: 'cf', cf, titulo: `${cf} · ${x.nomeCf(cf)}`, ts }));
  } else if (E.agrupar === 'gestor') {
    x.porGestorCf(lista).forEach((g) => grupos.set(g.key, { key: g.key, tipo: 'gestor', cf: g.cf, gKey: g.gKey, gNome: g.gNome, gEmail: g.gEmail,
      titulo: `${g.gNome} · ${g.cf}`, subtitulo: x.nomeCf(g.cf), ts: g.ts }));
  } else {
    (E.ordem === 'tm' ? ['T', 'M', 'N', 'P', ''] : ['M', 'T', 'N', 'P', '']).forEach((k) => grupos.set(k, { key: k, tipo: 'turno', titulo: TURNO_LABEL[k], ts: [] }));
    lista.forEach((t) => { const k = x.getTurnoTec(t.id); (grupos.get(k) || grupos.get('')).ts.push(t); });
  }
  const favSet = new Set(x.escFavLoad());
  // uma célula entra no Tab (a última usada ou a primeira editável); as outras pelas setas
  const ult = E.ultCel && lista.find((t) => t.id === E.ultCel[0] && x.podeEditar(t.cf)) && E.ultCel[1] >= 1 && E.ultCel[1] <= nd ? E.ultCel : null;
  let tabFeito = false;
  const tabDe = (id, d, ed) => {
    if (!ed || tabFeito) return -1;
    if (ult ? (ult[0] === id && ult[1] === d) : true) { tabFeito = true; return 0; }
    return -1;
  };
  const linhas = [];
  grupos.forEach((grp) => {
    const ts = x.ordenarPorTurno(grp.ts);
    if (!ts.length) return;
    linhas.push(
      <tr key={'g:' + grp.key} className="esc-grupo esc-grupo-turno"><th colSpan={nd + 2} scope="rowgroup">
        <span className={`esc-grupo-rot${grp.tipo === 'turno' && grp.key ? ` esc-grupo-${grp.key}` : ''}`}>
          {grp.tipo === 'turno' && grp.key ? <b className={`esc-badge-turno-hd esc-c-${grp.key}`}>{grp.key}</b> : null}
          <b>{grp.titulo}</b>{grp.subtitulo ? <> <small>{grp.subtitulo}</small></> : null} <span>{ts.length} técnico{ts.length > 1 ? 's' : ''}</span>
          {grp.tipo === 'gestor' && x.podeEditar(grp.cf) ? <BtnTrocar g={grp} titulo="Transferir esta equipe para outro gestor (férias/substituição)" /> : null}
        </span>
      </th></tr>,
    );
    ts.forEach((t) => {
      const ed = x.podeEditar(t.cf), row = E.dias[t.id] || {}, gn = x.gestorLinha(t), turno = x.getTurnoTec(t.id);
      let trab = 0, minTot = 0;
      const tds = [];
      for (let d = 1; d <= nd; d++) {
        const cel = row[d], tp = cel && TIPO[cel.c], w = semana(d);
        if (tp && tp.trab) trab++;
        const hr = x.horario(cel, t), jn = cel && cel.j ? x.justNome(cel.j) : '';
        if (hr) minTot += hr.min;
        const rot2 = tp ? `${d}: ${tp.nome}${hr ? ` ${hr.hi}–${hr.hf} (${x.fmtH(hr.min)})` : ''}${jn ? ` · ${jn}` : ''}${cel.ax ? (x.ehSolo(cel.ax) ? ' · técnico solo (falta do auxiliar)' : ` · auxiliar ${cel.ax}`) : ''}${cel.ob ? ` · ${cel.ob}` : ''}${x.ocorrencia(cel) ? ' · OCORRÊNCIA' : ''}` : `${d}: sem marcação`;
        const oc = x.ocorrencia(cel);
        const html = `${tp ? tp.curto : ''}${cel && cel.ax ? '<i class="esc-ax" aria-hidden="true"></i>' : ''}${jn ? '<i class="esc-jm" aria-hidden="true"></i>' : ''}${tp && tp.trab && x.empCel(cel) ? '<i class="esc-emp" aria-hidden="true">↗</i>' : ''}${x.ausCel(cel) ? '<i class="esc-at" aria-hidden="true">◷</i>' : ''}${hr && hr.proprio ? '<i class="esc-hm" aria-hidden="true"></i>' : ''}${oc ? '<i class="esc-oc" aria-hidden="true"></i>' : ''}`;
        tds.push(
          <td key={d} className={`esc-cel${fds(w) ? ' esc-fds' : ''}${x.feriado(E.ano, E.mes, d) ? ' esc-fer' : ''}${oc ? ' esc-tem-oc' : ''}${x.empDia(cel) ? ' esc-tem-emp' : ''}${ehHoje(d) ? ' esc-hoje-col' : ''}${tp ? ' esc-c-' + tp.c : ''}${ed ? ' esc-ed' : ''}`}
            data-id={t.id} data-d={d} title={rot2} tabIndex={tabDe(t.id, d, ed)} {...(ed ? { role: 'button', 'aria-label': `${t.nome}, dia ${rot2}` } : { 'aria-label': `${t.nome}, dia ${rot2} (somente leitura)` })}
            dangerouslySetInnerHTML={{ __html: html }} />,
        );
      }
      const sub = [];
      if (E.agrupar !== 'cf' && E.agrupar !== 'gestor') sub.push(<em key="cf">{t.cf}</em>);
      if (E.agrupar !== 'gestor' && gn) sub.push(<span key="g" className="esc-tec-gestor">{gn}</span>);
      if (t.hi && t.hf) sub.push(<span key="h" className="esc-tec-hor" title="Horário fixo">{t.hi}–{t.hf}</span>);
      sub.push(t.aux ? '↳ ' + t.aux : <i key="a">sem auxiliar</i>);
      linhas.push(
        <tr key={'t:' + t.id}>
          <th scope="row" className="esc-nome">
            <div className="esc-nome-row">
              <Fav id={t.id} favSet={favSet} />
              <button type="button" className={`esc-badge-turno${turno ? ' esc-c-' + turno : ''}`} data-esc="set-turno" data-id={t.id} disabled={!ed}
                title={ed ? 'Clique para definir turno (M/T/N/P)' : 'Turno do técnico'}>{turno || '+'}</button>
              <button type="button" className="esc-tec" data-esc="tec" data-id={t.id} title={ed ? 'Editar técnico' : 'Ver técnico'}>
                <span className="esc-tec-n">{t.nome}</span>
                <span className="esc-tec-a">{sub.map((el, i) => (i ? [' · ', el] : el))}</span>
              </button>
            </div>
          </th>
          {tds}
          <td className="esc-tot">{trab}<small className="esc-tot-h">{x.fmtH(minTot)}</small></td>
        </tr>,
      );
    });
  });
  const cov = x.resumoCoberturaMes(lista, nd);
  const diasOc = Object.keys(ocDia).map(Number).sort((a, b) => a - b);
  const nOc = diasOc.reduce((acc, d) => acc + ocDia[d].length, 0);
  return (
    <>
      <CoberturaBarra x={x} cov={cov} nOc={nOc} primeiroOc={diasOc[0] || 0} />
      <div className={`esc-tabela-wrap${E.pincel ? ' esc-pintando' : ''}`}>
        <table className="esc-tabela" aria-label={`Escala de ${x.MESES[E.mes]} ${E.ano}`}>
          <thead><tr>
            <th className="esc-th-nome" scope="col">Técnico / auxiliar</th>
            {Array.from({ length: nd }, (_, i) => i + 1).map((d) => {
              const w = semana(d), fer = x.feriado(E.ano, E.mes, d), oc = ocDia[d];
              const tit = `${x.SEM_LONGO[w]}${fer ? ' · feriado: ' + fer : ''}${oc ? ` · ${oc.length} ocorrência(s): ${oc.join(', ')}` : ''}`;
              return (
                <th key={d} scope="col" className={`esc-th-d${fds(w) ? ' esc-fds' : ''}${fer ? ' esc-fer' : ''}${ehHoje(d) ? ' esc-hoje-col' : ''}`} title={tit}>
                  <span aria-hidden="true">{x.SEM[w]}</span>{d}{oc ? <b className="esc-oc-hd" aria-hidden="true">{oc.length}</b> : null}
                  <span className="sr-only"> {tit}{ehHoje(d) ? ' (hoje)' : ''}</span>
                </th>
              );
            })}
            <th scope="col" className="esc-th-tot" title="Dias de trabalho e horas trabalhadas no mês">Dias<small>horas</small></th>
          </tr></thead>
          <tbody>{linhas}</tbody>
          <CoberturaRodape x={x} cov={cov} ehHoje={ehHoje} semana={semana} />
        </table>
      </div>
    </>
  );
}

/* ── Dia ── */
export function Dia({ x, agora }) {
  const { E, TIPO, TIPOS } = x;
  const lista = x.tecnicosVisiveis();
  if (!lista.length) return <Vazio x={x} />;
  const trab = [], aus = [], sem = [];
  lista.forEach((t) => {
    const cel = x.celEm(t.id, E.ano, E.mes, E.dia), tp = cel && TIPO[cel.c];
    if (!tp) sem.push(t); else if (tp.trab) trab.push({ t, cel, h: x.horario(cel, t) }); else aus.push({ t, cel });
  });
  trab.sort((a, b) => (x.min(a.h.hi) ?? 0) - (x.min(b.h.hi) ?? 0) || a.t.nome.localeCompare(b.t.nome, 'pt-BR'));
  const ehHoje = E.ano === x.hoje.getFullYear() && E.mes === x.hoje.getMonth() && E.dia === x.hoje.getDate();
  const ag = new Date(agora), agoraMin = ag.getHours() * 60 + ag.getMinutes();
  const favSet = new Set(x.escFavLoad());
  const aoVivo = ehHoje
    ? trab.map((v) => ({ ...v, st: x.statusAoVivo(v.h, agoraMin, x.ausCel(v.cel)), fav: favSet.has(v.t.id) }))
      .sort((a, b) => a.st.prio - b.st.prio || (b.fav - a.fav) || ((x.min(a.h.hi) ?? 0) - (x.min(b.h.hi) ?? 0)) || a.t.nome.localeCompare(b.t.nome, 'pt-BR'))
    : [];
  const emCampo = aoVivo.filter((v) => v.st.k === 'campo').length;
  const pct = (m) => (m / 1440 * 100).toFixed(3) + '%';
  const edAttrs = (t, a, m, d) => ({ 'data-esc': 'dia-ed', 'data-id': t.id, 'data-a': a, 'data-m': m, 'data-d': d });

  const LiveCard = ({ v }) => {
    const { t, cel, h, st, fav } = v;
    const ed = x.podeEditar(t.cf), tp = TIPO[cel.c], ax = cel.ax || t.aux, wa = x.waUrl(t.tel), gn = x.gestorLinha(t);
    return (
      <div className={`esc-live-card esc-c-${cel.c}${fav ? ' is-fav' : ''}${st.k === 'ausente' ? ' cfh-fora' : ''}`} {...(ed ? { role: 'button', tabIndex: 0, ...edAttrs(t, E.ano, E.mes, E.dia) } : {})}>
        <div className="esc-live-top">
          <span className="esc-avatar" aria-hidden="true">{x.iniciais(t.nome)}</span>
          <span className={`esc-live-st ${st.cls}`}>{st.k === 'campo' ? <i /> : null}{st.txt}</span>
          <Fav id={t.id} favSet={favSet} />
        </div>
        <div className="esc-live-mid">
          <b title={t.nome}>{t.nome}</b>
          <span className="esc-live-meta"><em>{t.cf}</em>{gn ? ` · ${gn}` : ''} · {tp.nome}</span>
          <small>{h ? `${h.hi}–${h.hf}` : ''}{ax && !x.ehSolo(ax) ? ` · ↳ ${ax}` : ''}</small>
        </div>
        {wa || x.ehSolo(ax) ? (
          <div className="esc-live-acts">
            {x.ehSolo(ax) ? <span className="esc-solo-chip" title="Falta do auxiliar neste dia">{ic(UserX, 'user-x')}Técnico solo</span> : null}
            {wa ? (
              <>
                <a className="esc-wa-btn" href={wa} target="_blank" rel="noopener noreferrer" title={`Abrir conversa no WhatsApp com ${t.nome}`}>{ic(MessageCircle, 'message-circle')}WhatsApp</a>
                <button type="button" className="esc-tel-btn" data-esc="copiar-tel" data-tel={t.tel} data-nome={t.nome} title={`Copiar telefone: ${t.tel}`}>{ic(Phone, 'phone')}</button>
              </>
            ) : null}
          </div>
        ) : null}
      </div>
    );
  };

  const Barra = ({ v }) => {
    const { t, cel, h } = v;
    const a = x.min(h.hi), b = x.min(h.hf), vira = b <= a, fim = vira ? 1440 : b;
    const al = h.ai && h.af ? [x.min(h.ai), x.min(h.af)] : null;
    const alv = al && al[0] >= a && al[1] <= fim && al[1] > al[0];
    const ed = x.podeEditar(t.cf), jn = x.rotCel(cel), ax = cel.ax || t.aux, gn = x.gestorLinha(t), tp = TIPO[cel.c], emp = x.empRot(cel), ausTxt = x.ausRot(cel);
    let aus = x.ausCel(cel);
    if (aus && vira && x.min(aus.ini) < b) aus = null;   /* madrugada do dia seguinte: fora desta linha, segue no texto */
    const ai = aus ? Math.max(a, x.min(aus.ini)) : 0, af = aus ? Math.min(fim, x.min(aus.fim) <= x.min(aus.ini) ? 1440 : x.min(aus.fim)) : 0;
    const curta = (fim - a) < 200;
    const txt = <span className="esc-tl-txt" aria-hidden="true">{`${h.hi}–${h.hf}${vira ? '⁺¹' : ''}`}</span>;
    const desc = `${t.nome}: ${tp.nome}, ${h.hi} às ${h.hf}${vira ? ' do dia seguinte' : ''}${al ? `, almoço ${h.ai}–${h.af}` : ''}${emp ? ', ' + emp : ''}${ausTxt ? ', ' + ausTxt : ''}${jn ? ', ' + jn : ''}${ax ? (x.ehSolo(ax) ? ', técnico solo' : ', auxiliar ' + ax) : ''}`;
    const Tag = ed ? 'button' : 'div';
    return (
      <div className="esc-tl-linha" role="listitem">
        <div className="esc-tl-quem">
          <div className="esc-tl-quem-top"><Fav id={t.id} favSet={favSet} /><b>{t.nome}</b></div>
          <small>
            <span className="esc-cf">{t.cf}</span>{E.agrupar !== 'gestor' && gn ? ' · ' + gn : ''}
            {x.ehSolo(ax) ? <> · <b className="esc-solo-txt">Técnico solo</b></> : <>{ax ? ' ↳ ' + ax : ''}{cel.ax ? <> <em>(troca)</em></> : null}</>}
          </small>
          {emp ? <span className="esc-emp-tag">↗ {emp}</span> : null}
          {ausTxt ? <span className="esc-aus-tag">◷ {ausTxt}</span> : null}
        </div>
        <div className="esc-tl-trilha">
          <Tag {...(ed ? { type: 'button', ...edAttrs(t, E.ano, E.mes, E.dia) } : {})} className={`esc-tl-barra esc-c-${cel.c}${vira ? ' esc-tl-vira' : ''}`}
            style={{ left: pct(a), width: pct(fim - a) }} title={desc} aria-label={`${desc}${ed ? '. Editar' : ''}`}>
            {alv ? <i className="esc-tl-almoco" style={{ left: `${((al[0] - a) / (fim - a) * 100).toFixed(2)}%`, width: `${((al[1] - al[0]) / (fim - a) * 100).toFixed(2)}%` }} aria-hidden="true" /> : null}
            {af > ai ? <i className="esc-tl-aus" style={{ left: `${((ai - a) / (fim - a) * 100).toFixed(2)}%`, width: `${((af - ai) / (fim - a) * 100).toFixed(2)}%` }} aria-hidden="true" /> : null}
            {curta ? null : txt}
          </Tag>
          {curta ? <span className="esc-tl-fora" style={{ right: `calc(100% - ${pct(a)} + 6px)` }} aria-hidden="true">{jn ? <span className="esc-tl-just esc-tl-just-in">{jn}</span> : null}{txt}</span> : null}
          {jn && !curta ? (fim <= 1250
            ? <span className="esc-tl-just" style={{ left: `calc(${pct(fim)} + 6px)` }} aria-hidden="true">{jn}</span>
            : <span className="esc-tl-just" style={{ right: `calc(100% - ${pct(a)} + 6px)` }} aria-hidden="true">{jn}</span>) : null}
        </div>
      </div>
    );
  };

  const linhas = [];
  if (E.agrupar === 'turno') {
    TIPOS.filter((tp) => tp.trab).forEach((tp) => {
      const itens = trab.filter((v) => v.cel.c === tp.c);
      if (!itens.length) return;
      linhas.push(<div key={'g' + tp.c} className="esc-tl-grupo"><span className="esc-grupo-rot"><b className={`esc-badge-turno-hd esc-c-${tp.c}`}>{tp.curto}</b><b>{tp.nome}</b> <span>{itens.length} técnico{itens.length > 1 ? 's' : ''}</span></span></div>);
      itens.forEach((v) => linhas.push(<Barra key={'b' + v.t.id} v={v} />));
    });
  } else if (E.agrupar === 'gestor') {
    x.porGestorCf(trab.map((v) => v.t)).forEach((g) => {
      linhas.push(
        <div key={'g' + g.key} className="esc-tl-grupo"><span className="esc-grupo-rot"><b>{g.gNome} · {g.cf}</b> {x.nomeCf(g.cf)} <span>{g.ts.length}</span>
          {x.podeEditar(g.cf) ? <BtnTrocar g={g} titulo="Transferir esta equipe para outro gestor (férias)" /> : null}</span></div>,
      );
      g.ts.forEach((t) => linhas.push(<Barra key={'b' + t.id} v={trab.find((v) => v.t === t)} />));
    });
  } else {
    x.porCf(trab.map((v) => v.t)).forEach((ts, cf) => {
      linhas.push(<div key={'g' + cf} className="esc-tl-grupo"><span className="esc-grupo-rot"><b>{cf}</b> {x.nomeCf(cf)}</span></div>);
      ts.forEach((t) => linhas.push(<Barra key={'b' + t.id} v={trab.find((v) => v.t === t)} />));
    });
  }
  const eixo = [];
  for (let h = 0; h <= 24; h += 2) eixo.push(<span key={h} style={{ left: pct(h * 60) }}>{x.pad(h)}h</span>);
  return (
    <>
      <div className="esc-dia-resumo">
        {ehHoje ? <div className="esc-kpi-live"><b><i />{emCampo}</b><span>em campo agora</span></div> : null}
        <div><b>{trab.length}</b><span>trabalhando</span></div>
        <div><b>{aus.length}</b><span>folga / ausentes</span></div>
        <div><b>{sem.length}</b><span>sem marcação</span></div>
      </div>
      {ehHoje && aoVivo.length ? (
        <section className="esc-live-sec" aria-label="Em Campo Agora">
          <div className="esc-live-head">
            <div className="esc-live-title"><span className="esc-live-dot" aria-hidden="true" />Em Campo Agora<b>{emCampo}/{aoVivo.filter((v) => v.st.k !== 'ausente').length}</b></div>
            <span className="esc-live-sub">Atualizado às {x.pad(ag.getHours())}:{x.pad(ag.getMinutes())} · ★ fixados aparecem primeiro</span>
          </div>
          <div className="esc-live-stage">
            <button type="button" className="esc-live-nav prev" data-esc="live-nav" data-dir="-1" aria-label="Anterior">‹</button>
            <div className="esc-live-track">{aoVivo.map((v) => <LiveCard key={v.t.id} v={v} />)}</div>
            <button type="button" className="esc-live-nav next" data-esc="live-nav" data-dir="1" aria-label="Próximo">›</button>
          </div>
        </section>
      ) : null}
      {trab.length ? (
        <section className="esc-tl" aria-label="Linha do tempo do dia">
          <div className="esc-tl-cab"><div className="esc-tl-quem" /><div className="esc-tl-eixo" aria-hidden="true">{eixo}</div></div>
          <div className="esc-tl-corpo" role="list">
            {ehHoje ? <i className="esc-tl-agora" style={{ '--agora': (agoraMin / 1440).toFixed(4) }} title={`Agora ${x.pad(ag.getHours())}:${x.pad(ag.getMinutes())}`} aria-hidden="true" /> : null}
            {linhas}
          </div>
        </section>
      ) : <p className="esc-nada">Ninguém escalado para trabalhar neste dia.</p>}
      {aus.length ? (
        <>
          <h4 className="esc-sub">Folgas e ausências</h4>
          <div className="esc-aus-lista">{aus.map(({ t, cel }) => {
            const ed = x.podeEditar(t.cf), jn = x.rotCel(cel), Tag = ed ? 'button' : 'span';
            return (
              <Tag key={t.id} {...(ed ? { type: 'button', ...edAttrs(t, E.ano, E.mes, E.dia) } : {})} className={`esc-aus esc-c-${cel.c}`}>
                <i aria-hidden="true">{TIPO[cel.c].curto}</i><b>{t.nome}</b><small>{t.cf} · {TIPO[cel.c].nome}{jn ? ' · ' + jn : ''}</small>
              </Tag>
            );
          })}</div>
        </>
      ) : null}
      {sem.length ? (
        <>
          <h4 className="esc-sub">Sem marcação</h4>
          <p className="esc-sem">{sem.map((t) => <span key={t.id}>{t.nome} <small>{t.cf}</small></span>)}</p>
        </>
      ) : null}
    </>
  );
}

/* ── Semana (computador): agenda ── */
export function Semana({ x }) {
  const { E, TIPO } = x;
  const lista = x.tecnicosVisiveis();
  if (!lista.length) return <Vazio x={x} />;
  return (
    <div className="esc-agenda">
      {x.diasSemanaVista().map((dt) => {
        const a = dt.getFullYear(), m = dt.getMonth(), d = dt.getDate();
        const ehHoje = a === x.hoje.getFullYear() && m === x.hoje.getMonth() && d === x.hoje.getDate();
        const trab = [], aus = [];
        lista.forEach((t) => {
          const cel = x.celEm(t.id, a, m, d), tp = cel && TIPO[cel.c];
          if (!tp) return;
          (tp.trab ? trab : aus).push({ t, cel, h: x.horario(cel, t) });
        });
        trab.sort((p, q) => (x.min(p.h.hi) ?? 0) - (x.min(q.h.hi) ?? 0) || p.t.nome.localeCompare(q.t.nome, 'pt-BR'));
        const Card = ({ v }) => {
          const { t, cel, h } = v;
          const ed = x.podeEditar(t.cf), jn = x.rotCel(cel), tp = TIPO[cel.c], ax = cel.ax || t.aux, Tag = ed ? 'button' : 'div';
          return (
            <Tag {...(ed ? { type: 'button', 'data-esc': 'dia-ed', 'data-id': t.id, 'data-a': a, 'data-m': m, 'data-d': d } : {})} className={`esc-ag-item esc-c-${cel.c}${h ? '' : ' esc-ag-aus'}`}>
              <span className="esc-ag-hora">{h ? `${h.hi}–${h.hf}` : tp.nome}</span>
              <b>{t.nome}</b>
              <small>{t.cf}{h && ax ? (x.ehSolo(ax) ? ' · técnico solo' : ' ↳ ' + ax) : ''}</small>
              {x.empRot(cel) ? <span className="esc-emp-tag">↗ {x.empRot(cel)}</span> : null}
              {x.ausRot(cel) ? <span className="esc-aus-tag">◷ {x.ausRot(cel)}</span> : null}
              {jn ? <span className="esc-ag-just">{jn}</span> : null}
            </Tag>
          );
        };
        return (
          <section key={`${a}-${m}-${d}`} className={`esc-ag-col${ehHoje ? ' esc-ag-hoje' : ''}${fds(dt.getDay()) ? ' esc-fds' : ''}`} aria-label={`${x.SEM_LONGO[dt.getDay()]} ${d}`}>
            <header>
              <button type="button" className="esc-ag-dia" data-esc="irdia" data-a={a} data-m={m} data-d={d} title="Abrir o dia"><span>{x.SEM_LONGO[dt.getDay()].slice(0, 3)}</span><b>{d}</b>{d === 1 ? <span>{x.MESES[m].slice(0, 3)}</span> : null}</button>
              <small>{trab.length} trab.</small>
            </header>
            <div className="esc-ag-lista">
              {trab.length ? trab.map((v) => <Card key={v.t.id} v={v} />) : <p className="esc-nada">—</p>}
              {aus.length ? <><div className="esc-ag-sep">Folga / ausência</div>{aus.map((v) => <Card key={v.t.id} v={v} />)}</> : null}
            </div>
          </section>
        );
      })}
    </div>
  );
}

/* ── Semana (celular): técnicos × 7 dias ── */
export function SemanaGrade({ x }) {
  const { TIPO } = x;
  const lista = x.ordenarPorTurno(x.tecnicosVisiveis());
  if (!lista.length) return <Vazio x={x} />;
  const dias = x.diasSemanaVista();
  const ehH = (dt) => dt.getFullYear() === x.hoje.getFullYear() && dt.getMonth() === x.hoje.getMonth() && dt.getDate() === x.hoje.getDate();
  return (
    <div className="esc-tabela-wrap esc-sem-grade">
      <table className="esc-tabela" aria-label="Escala da semana">
        <thead><tr>
          <th className="esc-th-nome" scope="col">Técnico</th>
          {dias.map((dt) => {
            const w = dt.getDay(), fer = x.feriado(dt.getFullYear(), dt.getMonth(), dt.getDate());
            return (
              <th key={dt.getTime()} scope="col" className={`esc-th-d esc-th-sem${fds(w) ? ' esc-fds' : ''}${fer ? ' esc-fer' : ''}${ehH(dt) ? ' esc-hoje-col' : ''}`}
                title={x.SEM_LONGO[w] + (fer ? ' · feriado: ' + fer : '')}><span>{x.SEM_LONGO[w].slice(0, 3)}</span>{dt.getDate()}{dt.getDate() === 1 ? '/' + x.pad(dt.getMonth() + 1) : ''}</th>
            );
          })}
        </tr></thead>
        <tbody>
          {lista.map((t) => {
            const ed = x.podeEditar(t.cf), c = x.getTurnoTec(t.id);
            return (
              <tr key={t.id}>
                <th scope="row" className="esc-nome">
                  <button type="button" className="esc-tec" data-esc="tec" data-id={t.id}>
                    <span className="esc-tec-n">{c ? <b className={`esc-badge-turno-hd esc-c-${c}`}>{c}</b> : null}{t.nome}</span>
                    <span className="esc-tec-a">{t.cf}{t.aux ? ' ↳ ' + t.aux : ''}</span>
                  </button>
                </th>
                {dias.map((dt) => {
                  const a = dt.getFullYear(), m = dt.getMonth(), d = dt.getDate(), w = dt.getDay();
                  const cel = x.celEm(t.id, a, m, d), tp = cel && TIPO[cel.c], hr = tp ? x.horario(cel, t) : null;
                  const txt = tp ? <><b>{tp.curto}</b><small>{hr ? `${hr.hi}–${hr.hf}` : tp.nome}</small>{x.empDia(cel) ? <span className="esc-emp-tag">↗ {x.nomeArea(x.empDia(cel).para)}</span> : null}{x.ausCel(cel) ? <span className="esc-aus-tag">◷ {x.ausCel(cel).ini}–{x.ausCel(cel).fim}</span> : null}</> : <small>—</small>;
                  const rot = `${t.nome}, ${x.SEM_LONGO[w]} ${d}: ${tp ? tp.nome + (hr ? ` ${hr.hi} às ${hr.hf}` : '') + (x.empDia(cel) ? ', ' + x.empRot(cel) : '') + (x.ausRot(cel) ? ', ' + x.ausRot(cel) : '') : 'sem marcação'}`;
                  const cls = `esc-sc${fds(w) ? ' esc-fds' : ''}${ehH(dt) ? ' esc-hoje-col' : ''}${tp ? ' esc-c-' + tp.c : ''}`;
                  return (
                    <td key={dt.getTime()} className={cls}>
                      {ed
                        ? <button type="button" className="esc-sc-btn" data-esc="dia-ed" data-id={t.id} data-a={a} data-m={m} data-d={d} aria-label={rot}>{txt}</button>
                        : <span className="esc-sc-btn" aria-label={rot}>{txt}</span>}
                    </td>
                  );
                })}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

/* ── Ano ── */
export function Ano({ x }) {
  const { E, TIPO } = x;
  const lista = x.tecnicosVisiveis();
  if (!lista.length) return <Vazio x={x} />;
  const grupos = E.agrupar === 'gestor'
    ? x.porGestorCf(lista).map((g) => ({ k: g.key, titulo: `${g.gNome} · ${g.cf}`, sub: x.nomeCf(g.cf), ts: g.ts }))
    : [...x.porCf(lista).entries()].map(([cf, ts]) => ({ k: cf, titulo: cf, sub: x.nomeCf(cf), ts }));
  return (
    <div className="esc-tabela-wrap">
      <table className="esc-tabela esc-tabela-ano" aria-label={`Resumo do ano ${E.ano}`}>
        <thead><tr>
          <th className="esc-th-nome" scope="col">Técnico</th>
          {x.MESES.map((m, i) => <th key={i} scope="col"><button type="button" className="esc-mes-link" data-esc="irmes" data-m={i}>{m.slice(0, 3)}</button></th>)}
          <th scope="col">Ano</th>
        </tr></thead>
        <tbody>
          {grupos.map((grp) => [
            <tr key={'g:' + grp.k} className="esc-grupo"><th colSpan={14} scope="rowgroup"><span className="esc-grupo-rot"><b>{grp.titulo}</b> {grp.sub}</span></th></tr>,
            ...x.ordenarPorTurno(grp.ts).map((t) => {
              let totT = 0, totF = 0, totFE = 0;
              const cels = x.MESES.map((_, i) => {
                const row = (E.meses[x.chaveMes(E.ano, i)] || {})[t.id] || {};
                let tr = 0, f = 0, fe = 0, a = 0;
                Object.values(row).forEach((cel) => { const tp = TIPO[cel.c]; if (!tp) return; if (tp.trab) tr++; else if (cel.c === 'FE') fe++; else if (cel.c === 'A') a++; else f++; });
                totT += tr; totF += f; totFE += fe;
                const nd = x.diasNoMes(E.ano, i), w = (v) => (v / nd * 100).toFixed(1) + '%';
                const tit = `${x.MESES[i]}: ${tr} trabalho, ${f} folga, ${fe} férias, ${a} atestado`;
                return (
                  <td key={i} className="esc-ano-cel" title={tit}>
                    {tr + f + fe + a ? (
                      <>
                        <span className="esc-barra-mes" aria-hidden="true"><i className="esc-bt" style={{ width: w(tr) }} /><i className="esc-bf" style={{ width: w(f) }} /><i className="esc-bfe" style={{ width: w(fe) }} /><i className="esc-ba" style={{ width: w(a) }} /></span>
                        <small>{tr} trab. · {f} folga{fe ? ` · ${fe} férias` : ''}</small>
                      </>
                    ) : <small className="esc-ano-vazio">—</small>}
                    <span className="sr-only">{tit}</span>
                  </td>
                );
              });
              const gn = x.gestorLinha(t);
              return (
                <tr key={'t:' + t.id}>
                  <th scope="row" className="esc-nome"><button type="button" className="esc-tec" data-esc="tec" data-id={t.id}>
                    <span className="esc-tec-n">{t.nome}</span>
                    <span className="esc-tec-a">{E.agrupar !== 'gestor' && gn ? gn + (t.aux ? ' · ' : '') : ''}{t.aux ? '↳ ' + t.aux : ''}</span>
                  </button></th>
                  {cels}
                  <td className="esc-tot"><b>{totT}</b> trab.<br /><small>{totF} F · {totFE} FÉ</small></td>
                </tr>
              );
            }),
          ])}
        </tbody>
      </table>
    </div>
  );
}

export function EscalaConteudo({ x, agora, celular }) {
  const { E } = x;
  if (E.carregando) return <Carregando />;
  if (E.erro) return <Erro msg={E.erro} />;
  if (E.vista === 'ano') return <Ano x={x} />;
  if (E.vista === 'dia') return <Dia x={x} agora={agora} />;
  if (E.vista === 'semana') return celular ? <SemanaGrade x={x} /> : <Semana x={x} />;
  return <Mes x={x} />;
}

/* v368: um botão que abre a lista de áreas (igual a botaoEmp em js/escala.js, que salva) */
function BotaoEmp({ x, t, cel }) {
  const emp = x.empCel(cel), g = x.destinosEmp(t.cf);
  return (
    <details className={`esc-emp-box${emp ? ' on' : ''}`}>
      <summary>{ic(ArrowLeftRight, 'arrow-left-right')}{emp ? `Emprestado: ${x.nomeArea(emp.para)}` : 'Emprestar'}</summary>
      <div className="esc-emp-menu" role="group" aria-label="Emprestar para qual área">
        {emp ? <button type="button" className="esc-emp-volta" data-a="emp:">Devolver para {x.nomeArea(t.cf)}</button> : null}
        {[...g.perto, ...g.outras].map((c) => <button key={c.c} type="button" data-a={`emp:${c.c}`} aria-pressed={!!emp && emp.para === c.c}>{c.nome}</button>)}
      </div>
    </details>
  );
}

/* ── Parte 10c-1: janela do dia (editorDia). Só o formulário; a lógica (salvar, faltas, nova
   classificação, foco) continua em js/escala.js, que liga os eventos depois de desenhado. ── */
export function FormDia({ x, t, a, m, d, cel }) {
  const { TIPOS } = x;
  const w = new Date(a, m, d).getDay(), nd = x.diasNoMes(a, m);
  const hv = (f) => (cel && cel[f]) || '';
  const ate = [<option key={d} value={d}>Só neste dia</option>];
  for (let y = d + 1; y <= nd; y++) ate.push(<option key={y} value={y}>Até o dia {y} ({x.SEM_LONGO[new Date(a, m, y).getDay()].slice(0, 3)})</option>);
  return (
    <form className="esc-dlg esc-dlg-dia" noValidate role="dialog" aria-modal="true" aria-labelledby="esc-dlg-t">
      <div className="esc-dia-cab"><h3 id="esc-dlg-t">{t.nome} <small>{x.SEM_LONGO[w]}, {d} de {x.MESES[m].toLowerCase()} de {a}</small></h3><BotaoEmp x={x} t={t} cel={cel} /></div>
      <div className="esc-opcoes" role="radiogroup" aria-label="Tipo do dia">
        {TIPOS.filter((tp) => !tp.antigo || (cel && cel.c === tp.c)).map((tp) => (
          <label key={tp.c} className={`esc-chip esc-c-${tp.c}`}><input type="radio" name="c" value={tp.c} defaultChecked={!!cel && cel.c === tp.c && !x.ausCel(cel)} /><b aria-hidden="true">{tp.curto}</b>{tp.nome}</label>
        ))}
        <label className="esc-chip esc-c-AT"><input type="radio" name="c" value="AT" defaultChecked={!!x.ausCel(cel)} /><b aria-hidden="true">◷</b>Ausência temporária</label>
        <label className="esc-chip esc-c-X"><input type="radio" name="c" value="" defaultChecked={!cel} /><b aria-hidden="true">—</b>Sem marcação</label>
      </div>
      <fieldset className="esc-fs esc-aus-campos" hidden><legend>Ausência temporária</legend>
        <div className="esc-aus-lin">
          <label className="esc-campo"><span>A partir de</span><input type="time" name="ausIni" /></label>
          <div className="esc-campo"><span id="esc-aus-l">Duração</span><div className="esc-aus-passo" role="group" aria-labelledby="esc-aus-l">
            <button type="button" data-aus="-1" aria-label="Diminuir 1 hora">−</button><output id="esc-aus-h" aria-live="polite">1 hora</output><button type="button" data-aus="1" aria-label="Aumentar 1 hora">+</button></div></div>
        </div>
        <p className="esc-dica" id="esc-aus-txt" aria-live="polite" />
      </fieldset>
      <fieldset className="esc-fs esc-horas"><legend>Horário</legend>
        <div className="esc-4col">
          {[['hi', 'Início'], ['ai', 'Almoço de'], ['af', 'Almoço até'], ['hf', 'Fim']].map(([k, r]) => (
            <label key={k} className="esc-campo"><span>{r}</span><input type="time" name={k} defaultValue={hv(k)} /></label>
          ))}
        </div>
        <div className="esc-fs-rod">
          <p className="esc-dica" id="esc-horas-txt" aria-live="polite" />
          <button type="button" className="esc-mini-clear" data-a="limpar-dia-hor" hidden>Voltar ao {t.hi && t.hf ? 'horário fixo' : 'padrão do turno'}</button>
        </div>
      </fieldset>
      <div className="esc-2col">
        <label className="esc-campo"><span>Justificativa</span>
          <select name="j" defaultValue={(cel && cel.j) || ''}>
            <option value="">Nenhuma</option>
            {x.justLista().map((j) => <option key={j.k} value={j.k}>{j.nome}</option>)}
            <option value="__nova">+ Nova classificação…</option>
          </select></label>
        <label className="esc-campo"><span>Repetir até</span><select name="ate" defaultValue={d}>{ate}</select></label>
      </div>
      <div className="esc-nova-just" hidden>
        <label className="esc-campo"><span>Nome da nova classificação</span><input name="jnova" maxLength={40} autoComplete="off" placeholder="Ex.: Licença, Curso externo…" /></label>
        <button type="button" data-a="addjust">Adicionar</button>
      </div>
      <label className="esc-campo"><span>Observação</span><input name="ob" maxLength={140} defaultValue={x.obCel(cel)} autoComplete="off" placeholder="Opcional" /></label>
      <label className="esc-campo esc-campo-ax"><span>Auxiliar neste dia</span>
        <input name="ax" defaultValue={hv('ax')} placeholder={t.aux ? 'Vazio = ' + t.aux : 'Vazio = sem auxiliar'} maxLength={60} autoComplete="off" /></label>
      <fieldset className="esc-fs esc-falta"><legend>Notificar falta neste dia</legend>
        <div className="esc-falta-btns">
          <button type="button" className="esc-falta-btn" data-a="falta-tec" title="Marca o dia como ausência injustificada (ANJ)">{ic(UserX, 'user-x')}Falta do técnico</button>
          <button type="button" className="esc-falta-btn" data-a="falta-aux" title="O técnico trabalha sem auxiliar neste dia">{ic(UserMinus, 'user-minus')}Falta do auxiliar</button>
        </div>
        <p className="esc-dica">Registra o dia e avisa no celular os gestores da área. Falta do auxiliar: o cartão do técnico mostra "Técnico solo".</p>
      </fieldset>
      <div className="esc-dlg-acoes"><span className="esc-pal-esp" />
        <button type="button" data-a="cancelar">Cancelar</button><button type="submit" className="esc-ok">Salvar</button></div>
    </form>
  );
}
