// Parte 13d da migração: "Usuários e acessos" (js/usuarios.js) em React — mesmo HTML de antes.
// As permissões, as confirmações e as chamadas ao servidor continuam em usuarios.js (delegação por data-act);
// cada desenho recria o conteúdo da aba (como o innerHTML fazia), para nada de um desenho antigo sobrar.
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
  if (!pend.length) return <div className="mpe-dica">Nenhum cadastro aguardando aprovação.</div>;
  return pend.map((u) => (
    <div key={u.email} className="us-item" data-email={u.email}>
      <div className="us-linha"><b>{u.nome}</b><span className="us-mail">{u.email}</span><span className="us-quando">pediu em {x.quando(u.criado)} · área de origem {(u.areas || []).join(', ') || '—'}</span></div>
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

function Equipe({ x, d, recad }) {
  const { NIVEIS, quando } = x;
  const lista = d.usuarios.filter((u) => u.status !== 'pendente').sort((a, b) => x.ORDEM.indexOf(b.nivel) - x.ORDEM.indexOf(a.nivel) || a.nome.localeCompare(b.nome));
  const restrito = (u) => u.status === 'banido' || u.status === 'suspenso' || u.status === 'bloqueado';
  return (
    <>
      {recad ? (
        <div className="us-item us-recad" data-email={recad.email}>
          <div className="mpe-dica">Cadastro de <b>{recad.email}</b> zerado ({NIVEIS[recad.nivel] || recad.nivel}). Envie este link de recadastro (vale até {quando(recad.validade)}, uso único):</div>
          <div className="us-link"><input className="mpe-input" readOnly defaultValue={recad.link} aria-label="Link de recadastro" /><button type="button" className="mpe-btn mpe-btn-pri" data-act="copiar-recad">Copiar link</button><button type="button" className="mpe-btn" data-act="fechar-recad">Fechar</button></div>
        </div>
      ) : null}
      {lista.length ? lista.map((u) => (
        <div key={u.email} className={`us-item${restrito(u) ? ' us-bloq' : ''}`} data-email={u.email}>
          <div className="us-linha"><b>{u.nome}</b><span className={`menu-conta-nivel nivel-${u.nivel}`}>{NIVEIS[u.nivel] || u.nivel}</span>
            {u.status === 'banido' ? <span className="us-tag-ban">Banido</span> : (u.status === 'suspenso' || u.status === 'bloqueado') ? <span className="us-tag-bloq">Suspenso</span> : null}
            <span className="us-mail">{u.email}</span></div>
          <div className="us-linha us-meta">Áreas: {(u.areas || []).join(', ') || (u.nivel === 'dev' || u.nivel === 'gerencia' ? 'todas' : '—')} · último acesso {quando(u.ultimoAcesso)}{(u.ipsAtivos || []).length ? ' · conectado em ' + u.ipsAtivos.join(', ') : ''}{u.aprovadoPor ? ' · aprovado por ' + u.aprovadoPor : ''}</div>
          {u.restricao ? <div className="us-linha us-meta">{u.restricao.tipo === 'banido' ? 'Banido' : 'Suspenso'} por {u.restricao.por} em {quando(u.restricao.at)}{u.restricao.motivo ? ' · motivo: ' + u.restricao.motivo : ''}</div> : null}
          {u.podeGerir || u.podeRestringir || u.podeReativar || u.podeReset2fa || u.podeZerarCadastro ? (
            <details className="us-gerir"><summary>Alterar</summary>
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
            </details>
          ) : null}
        </div>
      )) : <div className="mpe-dica">Ninguém por aqui ainda.</div>}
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
      <div className="us-linha"><b>{u.nome}</b>{u.status !== 'ativo' ? <span className="us-tag-bloq">{u.status === 'banido' ? 'Banido' : 'Suspenso'}</span> : null}<span className="us-mail">{u.email}</span></div>
      {u.podeGerir ? (
        <div className="us-g-form">
          <label className="us-g-nivel">Nível <SelNivel x={x} atual={u.nivel} data-campo="nivel" /></label>
          <details className="us-g-areas" hidden={x.semAreas(u.nivel)}><summary>Áreas: {(u.areas || []).join(', ') || 'nenhuma'}</summary><Areas x={x} marcadas={u.areas} nome="g" /></details>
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
      {(d.preAutorizados || []).map((p) => (
        <div key={p.email} className="us-item" data-email={p.email}><div className="us-linha"><b>{p.email}</b><span className={`menu-conta-nivel nivel-${p.nivel}`}>{x.NIVEIS[p.nivel]}</span>
          <span className="us-meta">{(p.areas || []).join(', ')} · por {p.por}</span><Esp /><button type="button" className="mpe-btn mpe-del" data-act="remover-pre">Remover</button></div></div>
      ))}
    </>
  );
}

function Registro({ x, d }) {
  if (!(d.registro || []).length) return <div className="mpe-dica">Sem registros ainda.</div>;
  return (
    <table className="us-reg"><thead><tr><th>Quando</th><th>Quem</th><th>Ação</th><th>Alvo</th></tr></thead>
      <tbody>{d.registro.map((r, i) => <tr key={i}><td>{x.quando(r.at)}</td><td>{r.quem}</td><td>{r.acao}{r.extra ? ' · ' + r.extra : ''}</td><td>{r.alvo}</td></tr>)}</tbody></table>
  );
}

export function CorpoUsuarios(p) {
  const { x, aba, carregando, erro, d, ehGerencia } = p;
  if (carregando) return <div className="mpe-dica">Carregando…</div>;
  if (!d) return <><div className="mt-aviso">{erro || 'Não foi possível carregar'}</div><button type="button" className="mpe-btn" data-act="recarregar">Tentar de novo</button></>;
  if (aba === 'pend') return <Pendentes x={x} pend={p.pend} />;
  if (aba === 'equipe') return <Equipe x={x} d={d} recad={p.recad} />;
  if (aba === 'gerenciar' && ehGerencia) return <Gerenciar x={x} d={d} eu={p.eu} busca={p.busca} fNivel={p.fNivel} fArea={p.fArea} />;
  if (aba === 'convidar') return <Convidar x={x} eu={p.eu} />;
  if (aba === 'pre' && ehGerencia) return <PreAutorizados x={x} d={d} eu={p.eu} />;
  if (aba === 'registro' && ehGerencia) return <Registro x={x} d={d} />;
  return null;
}
