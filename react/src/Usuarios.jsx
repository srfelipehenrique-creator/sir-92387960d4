// Parte 13d da migração: "Usuários e acessos" (js/usuarios.js) em React (v349: em tabela).
// As permissões, as confirmações e as chamadas ao servidor continuam em usuarios.js (delegação por data-act);
// cada desenho recria o conteúdo da aba (como o innerHTML fazia), para nada de um desenho antigo sobrar.
import { useState } from 'react';

// v349: visual de tabela. `ui` (objeto de usuarios.js) guarda busca, filtros e página enquanto a janela
// está aberta: o corpo é recriado a cada desenho e, sem isso, a pessoa perderia onde estava.
const useUi = (ui, k, ini) => {
  const [v, set] = useState(ui[k] === undefined ? ini : ui[k]);
  return [v, (n) => { ui[k] = n; set(n); }];
};
const limpo = (t) => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const iniciais = (n) => { const p = String(n || '?').trim().split(/\s+/); return ((p[0] || '?')[0] + (p.length > 1 ? p[p.length - 1][0] : '')).toUpperCase(); };
const Avatar = ({ nome, nivel }) => <span className={`us-av nivel-${nivel || ''}`} aria-hidden="true">{iniciais(nome)}</span>;
const Pessoa = ({ u }) => <div className="us-pessoa"><Avatar nome={u.nome} nivel={u.nivel} /><span className="us-quem"><b>{u.nome}</b><span className="us-mail">{u.email}</span></span></div>;
const Busca = ({ valor, aoMudar, dica }) => <label className="us-filtro-busca"><span className="sr-only">Buscar</span><input className="mpe-input" type="search" placeholder={dica} autoComplete="off" value={valor} onChange={(e) => aoMudar(e.target.value)} /></label>;
const Vazio = ({ children }) => <div className="us-vazio">{children}</div>;
function Paginas({ pag, total, por, ir }) {
  const n = Math.ceil(total / por);
  if (n < 2) return <div className="us-pag"><span>{total} {total === 1 ? 'item' : 'itens'}</span></div>;
  return (
    <nav className="us-pag" aria-label="Páginas">
      <span aria-live="polite">{pag * por + 1}–{Math.min(total, (pag + 1) * por)} de {total}</span><span className="mpe-esp" />
      <button type="button" className="mpe-btn" disabled={!pag} onClick={() => ir(pag - 1)}>Anterior</button>
      <button type="button" className="mpe-btn" disabled={pag >= n - 1} onClick={() => ir(pag + 1)}>Próxima</button>
    </nav>
  );
}

export function AbasUsuarios({ abas, atual }) {
  return abas.map(([k, t]) => <button key={k} type="button" role="tab" data-aba={k} aria-selected={String(atual === k)}>{t}</button>);
}

function SelNivel({ x, atual, ...attrs }) {
  return <select className="mpe-input us-sel" defaultValue={atual} {...attrs}>{x.niveisPermitidos.map((n) => <option key={n} value={n}>{x.NIVEIS[n]}</option>)}</select>;
}
function Areas({ x, marcadas, nome }) {
  const grupos = {};
  x.areasDisponiveis.forEach((a) => { (grupos[a.rn] = grupos[a.rn] || []).push(a); });
  return (
    <div className="us-areas" data-areas={nome}>
      {Object.entries(grupos).map(([rn, lst]) => (
        <div key={rn} className="us-areas-grupo" role="group" aria-label={rn}>
          <span className="us-areas-rn">{rn}</span>
          {lst.map((a) => <label key={a.cf} className="us-area"><input type="checkbox" value={a.cf} defaultChecked={(marcadas || []).includes(a.cf)} />{a.cf}</label>)}
        </div>
      ))}
    </div>
  );
}
const Esp = () => <span className="mpe-esp" />;

function Pendentes({ x, pend }) {
  if (!pend.length) return <Vazio>Nenhum cadastro aguardando aprovação.</Vazio>;
  return pend.map((u) => (
    <div key={u.email} className="us-item" data-email={u.email}>
      <div className="us-linha"><Pessoa u={u} /><span className="us-quando">pediu em {x.quando(u.criado)} · área de origem {(u.areas || []).join(', ') || '—'}</span></div>
      {u.podeAprovar ? (
        <>
          <div className="us-linha us-form"><label>Nível <SelNivel x={x} atual={u.nivel} data-campo="nivel" /></label></div>
          <div className="us-rot">Áreas</div><Areas x={x} marcadas={u.areas} nome="pend" />
          <div className="mpe-acoes"><Esp /><button type="button" className="mpe-btn mpe-del" data-act="recusar">Recusar</button><button type="button" className="mpe-btn mpe-btn-pri" data-act="aprovar">Aprovar</button></div>
        </>
      ) : <div className="mpe-dica">Área de origem: {(u.areas || []).join(', ') || '—'} · qualquer gestor (ou acima) pode aprovar</div>}
    </div>
  ));
}

const restrito = (u) => u.status === 'banido' || u.status === 'suspenso' || u.status === 'bloqueado';
const podeAlgo = (u) => u.podeGerir || u.podeRestringir || u.podeReativar || u.podeReset2fa || u.podeZerarCadastro;
const Situacao = ({ u }) => (u.status === 'banido' ? <span className="us-tag-ban">Banido</span> : restrito(u) ? <span className="us-tag-bloq">Suspenso</span>
  : (u.ipsAtivos || []).length ? <span className="us-st us-st-on">Conectado</span> : <span className="us-st">Ativo</span>);

function PainelAlterar({ x, u }) {
  return (
    <div className="us-item us-gerir" data-email={u.email}>
      <div className="us-meta">{(u.ipsAtivos || []).length ? 'Conectado em ' + u.ipsAtivos.join(', ') : 'Sem conexão ativa'}{u.aprovadoPor ? ' · aprovado por ' + u.aprovadoPor : ''}</div>
      {u.restricao ? <div className="us-meta">{u.restricao.tipo === 'banido' ? 'Banido' : 'Suspenso'} por {u.restricao.por} em {x.quando(u.restricao.at)}{u.restricao.motivo ? ' · motivo: ' + u.restricao.motivo : ''}</div> : null}
      {u.podeGerir ? <div className="mpe-acoes"><button type="button" className="mpe-btn" data-act="ir-gerenciar">Alterar nível e áreas</button><Esp /></div> : null}
      {u.podeRestringir && !restrito(u) ? (
        <>
          <label className="us-rot">Motivo (fica no registro)<input className="mpe-input us-motivo" data-campo="motivo" maxLength={200} autoComplete="off" /></label>
          <div className="mpe-acoes"><button type="button" className="mpe-btn mpe-del" data-act="suspender">Suspender</button><button type="button" className="mpe-btn mpe-del" data-act="banir">Banir</button><Esp /></div>
        </>
      ) : null}
      {u.podeRestringir && u.status === 'suspenso' ? <div className="mpe-acoes"><button type="button" className="mpe-btn mpe-del" data-act="banir">Banir</button><Esp /></div> : null}
      {u.podeReativar ? <div className="mpe-acoes"><Esp /><button type="button" className="mpe-btn mpe-btn-pri" data-act="reativar">Reativar acesso</button></div>
        : restrito(u) ? <div className="mpe-dica">Reativar depende do Gestor Master, da Gerência ou do Desenvolvedor.</div> : null}
      {u.podeReset2fa ? (
        <>
          <div className="mpe-dica">Perdeu o celular do autenticador e não tem códigos de recuperação? Confirme a identidade da pessoa (pessoalmente ou por ligação) antes de liberar.</div>
          <div className="mpe-acoes"><button type="button" className="mpe-btn" data-act="reset-2fa">Liberar troca do autenticador</button><Esp /></div>
          <div className="us-r2fa" aria-live="polite" />
        </>
      ) : null}
      {u.podeZerarCadastro ? (
        <>
          <div className="mpe-dica">Esqueceu a senha e perdeu o autenticador? Zerar o cadastro apaga o acesso antigo (sem banir), limpa bloqueios e gera um link de recadastro mantendo o mesmo nível e áreas.</div>
          <div className="mpe-acoes"><button type="button" className="mpe-btn mpe-del" data-act="zerar-cadastro">Zerar cadastro (refazer acesso)</button><Esp /></div>
        </>
      ) : null}
      {podeAlgo(u) ? null : <div className="us-meta">Você não pode alterar este acesso.</div>}
    </div>
  );
}

function Equipe({ x, d, recad, ui }) {
  const { NIVEIS, quando } = x;
  const [q, setQ] = useUi(ui, 'eqQ', '');
  const [nv, setNv] = useUi(ui, 'eqN', '');
  const [aberto, setAberto] = useUi(ui, 'eqA', '');
  const todos = d.usuarios.filter((u) => u.status !== 'pendente').sort((a, b) => x.ORDEM.indexOf(b.nivel) - x.ORDEM.indexOf(a.nivel) || a.nome.localeCompare(b.nome));
  const lista = todos.filter((u) => (!nv || (nv === 'restrito' ? restrito(u) : nv === 'on' ? (u.ipsAtivos || []).length && !restrito(u) : u.nivel === nv)) && (!q || limpo(`${u.nome} ${u.email} ${(u.areas || []).join(' ')}`).includes(limpo(q).trim())));
  return (
    <>
      {recad ? (
        <div className="us-item us-recad" data-email={recad.email}>
          <div className="mpe-dica">Cadastro de <b>{recad.email}</b> zerado ({NIVEIS[recad.nivel] || recad.nivel}). Envie este link de recadastro (vale até {quando(recad.validade)}, uso único):</div>
          <div className="us-link"><input className="mpe-input" readOnly defaultValue={recad.link} aria-label="Link de recadastro" /><button type="button" className="mpe-btn mpe-btn-pri" data-act="copiar-recad">Copiar link</button><button type="button" className="mpe-btn" data-act="fechar-recad">Fechar</button></div>
        </div>
      ) : null}
      <div className="us-filtros us-filtros-r">
        <Busca valor={q} aoMudar={setQ} dica="Buscar nome, e-mail ou área" />
        <label><span className="sr-only">Mostrar</span><select className="mpe-input us-sel" value={nv} onChange={(e) => setNv(e.target.value)}><option value="">Todos ({todos.length})</option><option value="on">Conectados</option><option value="restrito">Suspensos e banidos</option>{x.ORDEM.slice().reverse().filter((n) => todos.some((u) => u.nivel === n)).map((n) => <option key={n} value={n}>{NIVEIS[n]}</option>)}</select></label>
      </div>
      {lista.length ? (
        <table className="us-tab us-tab-eq">
          <thead><tr><th scope="col">Pessoa</th><th scope="col">Nível</th><th scope="col">Áreas</th><th scope="col">Último acesso</th><th scope="col">Situação</th><th scope="col"><span className="sr-only">Ações</span></th></tr></thead>
          {lista.map((u) => {
            const on = aberto === u.email, areas = (u.areas || []).join(', ') || (x.semAreas(u.nivel) ? 'Todas' : '—');
            return (
              <tbody key={u.email} className={`${on ? 'us-on' : ''}${restrito(u) ? ' us-restrito' : ''}`}>
                <tr>
                  <td className="us-c-p"><Pessoa u={u} /></td>
                  <td data-rot="Nível"><span className={`menu-conta-nivel nivel-${u.nivel}`}>{NIVEIS[u.nivel] || u.nivel}</span></td>
                  <td data-rot="Áreas" className="us-c-areas" title={areas}>{areas}</td>
                  <td data-rot="Último acesso" className="us-c-q">{quando(u.ultimoAcesso)}</td>
                  <td data-rot="Situação"><Situacao u={u} /></td>
                  <td className="us-c-ac"><button type="button" className="mpe-btn us-abre" aria-expanded={on} aria-label={`${podeAlgo(u) ? 'Alterar' : 'Ver detalhes de'} ${u.nome}`} onClick={() => setAberto(on ? '' : u.email)}>{on ? 'Fechar' : podeAlgo(u) ? 'Alterar' : 'Detalhes'}</button></td>
                </tr>
                {on ? <tr className="us-det"><td colSpan={6}><PainelAlterar x={x} u={u} /></td></tr> : null}
              </tbody>
            );
          })}
        </table>
      ) : <Vazio>{todos.length ? 'Ninguém encontrado com esse filtro.' : 'Ninguém por aqui ainda.'}</Vazio>}
    </>
  );
}

function Gerenciar({ x, d, eu, busca, fNivel, fArea }) {
  const { NIVEIS } = x;
  const ordem = x.ORDEM.slice().reverse();
  const lista = d.usuarios.filter((u) => u.status !== 'pendente');
  const areasEmUso = [...new Set(lista.flatMap((u) => u.areas || []))].sort();
  const grupos = ordem.map((n) => [n, lista.filter((u) => u.nivel === n).sort((a, b) => a.nome.localeCompare(b.nome))]).filter(([, l]) => l.length);
  const Item = ({ u }) => (
    <div className={`us-item us-g-item${u.status !== 'ativo' ? ' us-bloq' : ''}`} data-email={u.email} data-busca={`${u.nome} ${u.email} ${(u.areas || []).join(' ')}`.toLowerCase()} data-nivel={u.nivel} data-areas-lista={(u.areas || []).join(',')}>
      <div className="us-linha"><Pessoa u={u} />{u.status !== 'ativo' ? <span className="us-tag-bloq">{u.status === 'banido' ? 'Banido' : 'Suspenso'}</span> : null}</div>
      {u.podeGerir ? (
        <div className="us-g-form">
          <label className="us-g-nivel">Nível <SelNivel x={x} atual={u.nivel} data-campo="nivel" /></label>
          <details className="us-g-areas" hidden={x.semAreas(u.nivel)}><summary>Áreas: {(u.areas || []).join(', ') || 'nenhuma'}</summary><Areas x={x} marcadas={u.areas} nome="g" /></details>
          <label className="us-g-nivel us-g-origem" hidden={!['gestor', 'gmaster'].includes(u.nivel)}>Área de origem <select className="mpe-input us-sel" data-campo="origem" defaultValue={u.areaOrigem || ''}><option value="">Sem área de origem</option>{x.areasDisponiveis.map((a) => <option key={a.cf} value={a.cf}>{a.cf}{a.nome ? ` · ${a.nome}` : ''}</option>)}</select></label>
          <button type="button" className="mpe-btn mpe-btn-pri us-g-salvar" data-act="salvar">Salvar</button>
        </div>
      ) : <div className="us-linha us-meta">{NIVEIS[u.nivel] || u.nivel} · áreas {(u.areas || []).join(', ') || (x.semAreas(u.nivel) ? 'todas' : '—')}{u.email === eu.email ? ' · você' : ' · acima do seu nível'}</div>}
    </div>
  );
  return (
    <>
      <div className="us-filtros">
        <label className="us-filtro-busca"><span className="sr-only">Buscar</span><input id="us-g-busca" className="mpe-input" type="search" placeholder="Buscar nome, e-mail ou área" autoComplete="off" defaultValue={busca} /></label>
        <label><span className="sr-only">Nível</span><select id="us-g-nivel" className="mpe-input us-sel" defaultValue={fNivel}><option value="">Todos os níveis</option>{ordem.map((n) => <option key={n} value={n}>{NIVEIS[n]}</option>)}</select></label>
        <label><span className="sr-only">Área</span><select id="us-g-area" className="mpe-input us-sel" defaultValue={fArea}><option value="">Todas as áreas</option>{areasEmUso.map((a) => <option key={a} value={a}>{a}</option>)}</select></label>
      </div>
      <div className="mpe-dica">Hierarquia: Desenvolvedor › Gerência › Gestor Master › Gestor › Cop Rede › Apoio técnico. Você só altera quem está abaixo do seu nível{eu.nivel === 'gmaster' && (eu.areas || []).length ? ', nas suas áreas' : ''}. Gerência e Desenvolvedor veem todas as áreas.</div>
      {grupos.map(([n, l]) => (
        <section key={n} className="us-g-grupo" data-grupo={n}>
          <h4 className="us-g-tit"><span className={`menu-conta-nivel nivel-${n}`}>{NIVEIS[n]}</span><span className="us-g-n">{l.length}</span></h4>
          {l.map((u) => <Item key={u.email} u={u} />)}
        </section>
      ))}
      <div className="mpe-dica" id="us-g-vazio" hidden>Ninguém encontrado com esses filtros.</div>
    </>
  );
}

function Convidar({ x, eu }) {
  return (
    <div className="us-item">
      <div className="mpe-dica">O convite é um link de uso único, válido por 48 h. Quem abrir já entra com o nível e as áreas escolhidos aqui (sem precisar de aprovação), depois de ativar o autenticador.</div>
      <div className="mt-grid"><label className="mt-campo"><span>Nível</span><SelNivel x={x} atual="apoio" id="us-conv-nivel" /></label>
        <label className="mt-campo"><span>E-mail (opcional — trava o convite neste e-mail)</span><input id="us-conv-email" className="mpe-input" type="email" autoComplete="off" /></label></div>
      <div className="us-rot">Áreas</div><Areas x={x} marcadas={eu.nivel === 'gestor' ? eu.areas : []} nome="conv" />
      <div className="mpe-acoes"><Esp /><button type="button" className="mpe-btn mpe-btn-pri" data-act="convidar">Gerar link de convite</button></div>
      <div id="us-conv-link" />
    </div>
  );
}

function PreAutorizados({ x, d, eu }) {
  return (
    <>
      <div className="us-item">
        <div className="mpe-dica">E-mails pré-autorizados como Apoio técnico, Cop Rede ou Gestor entram direto, já com o nível e as áreas reservados aqui, assim que a pessoa se cadastra e ativa o autenticador (não passam por Pendentes). Quem já estava em Pendentes com um e-mail desta lista é liberado na hora. Gestor Master, Gerência e Desenvolvedor reservados ainda passam por Pendentes, por segurança.</div>
        <div className="mt-grid"><label className="mt-campo"><span>E-mail</span><input id="us-pre-email" className="mpe-input" type="email" autoComplete="off" /></label>
          <label className="mt-campo"><span>Nível</span><SelNivel x={x} atual={eu.nivel === 'gestor' ? 'apoio' : 'gestor'} id="us-pre-nivel" /></label></div>
        <div className="us-rot">Áreas</div><Areas x={x} marcadas={eu.nivel === 'gestor' ? eu.areas : []} nome="pre" />
        <div className="mpe-acoes"><Esp /><button type="button" className="mpe-btn mpe-btn-pri" data-act="pre">Pré-autorizar</button></div>
      </div>
      {(d.preAutorizados || []).length ? (
        <table className="us-tab us-tab-pre">
          <thead><tr><th scope="col">E-mail</th><th scope="col">Nível</th><th scope="col">Áreas</th><th scope="col">Quem liberou</th><th scope="col"><span className="sr-only">Ações</span></th></tr></thead>
          <tbody>{d.preAutorizados.map((p) => (
            <tr key={p.email} data-email={p.email}>
              <td className="us-c-p"><b>{p.email}</b></td><td data-rot="Nível"><span className={`menu-conta-nivel nivel-${p.nivel}`}>{x.NIVEIS[p.nivel]}</span></td>
              <td data-rot="Áreas" className="us-c-areas">{(p.areas || []).join(', ') || '—'}</td><td data-rot="Quem liberou">{p.por}</td>
              <td className="us-c-ac"><button type="button" className="mpe-btn mpe-del" data-act="remover-pre" aria-label={`Remover ${p.email}`}>Remover</button></td>
            </tr>))}</tbody>
        </table>
      ) : <Vazio>Nenhum e-mail pré-autorizado.</Vazio>}
    </>
  );
}

// Tipo da ação, pelo texto que o servidor grava (worker/src/auth.js, auditar)
const TIPOS_REG = [
  ['entrada', 'Entradas', /^entrou/],
  ['restricao', 'Bloqueios e remoções', /^(suspendeu|baniu|recusou|zerou|removeu|excluiu)/],
  ['seguranca', 'Senha e autenticador', /autenticador|senha|c[oó]digos|sess/],
  ['liberacao', 'Cadastros e liberações', /^(cadastro|aprovou|reativou|liberou|convidou|pr[eé]-autorizou)/],
  ['alteracao', 'Alterações', /./],
];
const tipoReg = (a) => TIPOS_REG.find(([, , r]) => r.test(String(a || '').toLowerCase())) || TIPOS_REG[4];
const REG_POR = 25;
function Registro({ x, d, ui }) {
  const [q, setQ0] = useUi(ui, 'rgQ', '');
  const [tp, setTp0] = useUi(ui, 'rgT', '');
  const [pag, setPag] = useUi(ui, 'rgP', 0);
  const setQ = (v) => { setQ0(v); setPag(0); }, setTp = (v) => { setTp0(v); setPag(0); };
  const nomes = new Map(d.usuarios.map((u) => [u.email, u]));
  const nome = (e) => (nomes.get(e) || {}).nome || e || '—';
  const todos = d.registro || [];
  if (!todos.length) return <Vazio>Sem registros ainda.</Vazio>;
  const busca = limpo(q).trim();
  const achados = todos.filter((r) => !busca || limpo(`${r.quem} ${nome(r.quem)} ${r.acao} ${r.extra} ${r.alvo} ${nome(r.alvo)}`).includes(busca));
  const lista = tp ? achados.filter((r) => tipoReg(r.acao)[0] === tp) : achados;
  const p = Math.min(pag, Math.max(0, Math.ceil(lista.length / REG_POR) - 1));
  const dia = (ms) => { const t = new Date(ms), h = new Date(), o = new Date(h.getFullYear(), h.getMonth(), h.getDate() - 1); return t.toDateString() === h.toDateString() ? 'Hoje' : t.toDateString() === o.toDateString() ? 'Ontem' : t.toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: 'long' }); };
  const dias = [];
  lista.slice(p * REG_POR, (p + 1) * REG_POR).forEach((r) => { const k = dia(r.at); if (!dias.length || dias[dias.length - 1][0] !== k) dias.push([k, []]); dias[dias.length - 1][1].push(r); });
  const ir = (n) => { setPag(n); const c = document.querySelector('#usuarios-modal .us-corpo'); if (c) c.scrollTop = 0; };
  const Quem = ({ e }) => (e ? <button type="button" className="us-nome" title={`${e} — ver só os registros desta pessoa`} onClick={() => setQ(e)}>{nome(e)}</button> : '—');
  return (
    <>
      <div className="us-filtros us-filtros-r">
        <Busca valor={q} aoMudar={setQ} dica="Buscar pessoa ou ação" />
        <label><span className="sr-only">Tipo de ação</span><select className="mpe-input us-sel" value={tp} onChange={(e) => setTp(e.target.value)}><option value="">Todas as ações ({achados.length})</option>{TIPOS_REG.map(([k, t]) => <option key={k} value={k}>{t} ({achados.filter((r) => tipoReg(r.acao)[0] === k).length})</option>)}</select></label>
      </div>
      {lista.length ? (
        <table className="us-tab us-tab-reg">
          <thead><tr><th scope="col">Hora</th><th scope="col">Quem fez</th><th scope="col">Ação</th><th scope="col">Em quem</th></tr></thead>
          {dias.map(([k, l]) => (
            <tbody key={k}>
              <tr className="us-dia"><th scope="rowgroup" colSpan={4}>{k}</th></tr>
              {l.map((r, i) => (
                <tr key={`${r.at}-${i}`}>
                  <td className="us-c-q"><time dateTime={new Date(r.at).toISOString()} title={x.quando(r.at)}>{new Date(r.at).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</time></td>
                  <td className="us-c-quem"><Quem e={r.quem} /></td>
                  <td className="us-c-acao"><span className={`us-ac us-ac-${tipoReg(r.acao)[0]}`}>{r.acao}</span>{r.extra ? <span className="us-extra">{r.extra}</span> : null}</td>
                  <td className="us-c-alvo">{r.alvo && r.alvo !== r.quem ? <Quem e={r.alvo} /> : <span className="us-meta">A própria pessoa</span>}</td>
                </tr>
              ))}
            </tbody>
          ))}
        </table>
      ) : <Vazio>Nada encontrado. <button type="button" className="mpe-btn" onClick={() => { setTp0(''); setQ(''); }}>Limpar filtros</button></Vazio>}
      {lista.length ? <Paginas pag={p} total={lista.length} por={REG_POR} ir={ir} /> : null}
    </>
  );
}

export function EsqueletoUsuarios() {
  return (
    <div className="us-esq" role="status"><span className="sr-only">Carregando usuários…</span>
      {[0, 1, 2, 3, 4, 5, 6].map((i) => <div key={i} className="us-esq-l" aria-hidden="true"><i className="sk" /><span><i className="sk" /><i className="sk" /></span><i className="sk" /><i className="sk" /></div>)}
    </div>
  );
}

export function CorpoUsuarios(p) {
  const { x, aba, carregando, erro, d, ehGerencia } = p;
  if (carregando && !d) return <EsqueletoUsuarios />;   /* com dados na mão, a tabela fica na tela enquanto atualiza */
  if (!d) return <><div className="mt-aviso">{erro || 'Não foi possível carregar'}</div><button type="button" className="mpe-btn" data-act="recarregar">Tentar de novo</button></>;
  if (aba === 'pend') return <Pendentes x={x} pend={p.pend} />;
  if (aba === 'equipe') return <Equipe x={x} d={d} recad={p.recad} ui={p.ui} />;
  if (aba === 'gerenciar' && ehGerencia) return <Gerenciar x={x} d={d} eu={p.eu} busca={p.busca} fNivel={p.fNivel} fArea={p.fArea} />;
  if (aba === 'convidar') return <Convidar x={x} eu={p.eu} />;
  if (aba === 'pre' && ehGerencia) return <PreAutorizados x={x} d={d} eu={p.eu} />;
  if (aba === 'registro' && ehGerencia) return <Registro x={x} d={d} ui={p.ui} />;
  return null;
}
