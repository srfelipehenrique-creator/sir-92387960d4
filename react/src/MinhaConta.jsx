// Parte 13b da migração: janela "Minha conta" (js/minha-conta.js) em React — mesmo HTML de antes.
// Os dados e as ações (salvar nome, avisos, sessões, autenticador, excluir) continuam em minha-conta.js;
// os botões chamam as mesmas funções de lá. Os da seção Avisos e Autenticador seguem pela delegação (data-*).
const W = (nome, ...a) => () => { if (typeof window[nome] === 'function') window[nome](...a); };

function Linha({ rot, children }) { return <div className="md-row"><dt>{rot}</dt><dd>{children}</dd></div>; }

function Chamado({ c }) {
  return (
    <fieldset key={c.modo + '|' + c.atual + '|' + c.apelido} className="md-chamado" id="md-chamado">
      <legend className="md-lbl">Como quer ser chamado (aparece nas notas, eventos e cabeçalho)</legend>
      {c.opc.map(([k, rot, val]) => (
        <label key={k} className="md-opt"><input type="radio" name="md-chamado" value={k} defaultChecked={k === c.atual} /><span><b>{val}</b><small>{rot}</small></span></label>
      ))}
      <label className="md-opt md-opt-apelido"><input type="radio" name="md-chamado" value="apelido" defaultChecked={c.modo === 'apelido'} />
        <span><input id="md-apelido" className="md-inp" type="text" maxLength={30} placeholder="Apelido" aria-label="Apelido" defaultValue={c.apelido} /><small>Apelido</small></span></label>
      <div className="md-inline"><button type="button" className="md-btn md-pri" onClick={W('salvarComoChamado')}>Salvar como quero ser chamado</button></div>
      <p className="md-nota">Vale para as próximas notas. Você continua podendo editar e excluir as notas que já escreveu com outro nome.</p>
    </fieldset>
  );
}

function Avisos({ gestor, cr, a, quando }) {
  const Chk = ({ k, rot, dica }) => (
    <label className="md-aviso"><input key={String(a[k])} type="checkbox" defaultChecked={!!a[k]} data-aviso={k} /><span><b>{rot}</b><small>{dica}</small></span></label>
  );
  return (
    <section className="md-sec">
      <h3 className="md-h">Avisos</h3>
      {gestor ? <Chk k="notas" rot="Nota nova nas minhas áreas" dica="Quando alguém insere uma nota em ticket da sua área" /> : null}
      {cr ? <Chk k="validar" rot="Ticket marcado VALIDAR" dica="Quando um ticket das áreas que você monitora passa para VALIDAR" /> : null}
      <Chk k="equipe" rot="Equipe acionada" dica="Quando um ticket da sua área, ou de área que você monitora, passa para EQUIPE ACIONADA" />
      {a.silencioAte ? (
        <>
          <p className="md-nota" role="status">🔕 Silenciado até {quando(a.silencioAte)}</p>
          <div className="md-inline"><button type="button" className="md-btn md-pri" data-silenciar="0">Retomar avisos agora</button></div>
        </>
      ) : (
        <>
          <p className="md-nota">Silenciar por um tempo:</p>
          <div className="md-inline">
            <button type="button" className="md-btn" data-silenciar="1">1 h</button>
            <button type="button" className="md-btn" data-silenciar="4">4 h</button>
            <button type="button" className="md-btn" data-silenciar="8">8 h</button>
            <button type="button" className="md-btn" data-silenciar="amanha">Até amanhã 07:00</button>
          </div>
        </>
      )}
      <p className="md-nota">Vale para todos os seus aparelhos. As notificações de RAL/REC novas continuam como estão neste aparelho.</p>
    </section>
  );
}

function Autenticador({ m, quando }) {
  const Cod = ({ id }) => <input id={id} className="md-inp md-cod" inputMode="numeric" maxLength={6} autoComplete="one-time-code" placeholder="000000" />;
  const Canc = ({ txt = 'Cancelar', pri }) => <button type="button" className={`md-btn${pri ? ' md-pri' : ''}`} data-md2fa="_mc2Cancelar">{txt}</button>;
  let corpo;
  if (m.etapa === 'conferir') corpo = (
    <>
      <p className="md-nota">Para trocar, confirme sua senha e um código do app <b>atual</b>.</p>
      <label className="md-lbl" htmlFor="md-2fa-senha">Senha</label>
      <input id="md-2fa-senha" className="md-inp" type="password" autoComplete="current-password" maxLength={200} />
      <label className="md-lbl" htmlFor="md-2fa-cod">Código do app atual</label>
      <div className="md-inline"><Cod id="md-2fa-cod" /><button type="button" className="md-btn md-pri" data-md2fa="trocarAutenticadorPasso1">Continuar</button><Canc /></div>
    </>
  );
  else if (m.etapa === 'qr') corpo = (
    <>
      <p className="md-nota">No celular <b>novo</b>, abra o Google ou Microsoft Authenticator, toque em <b>+</b> e leia o QR (ou digite a chave). Vale por 10 minutos.</p>
      <div className="md-qr" id="md-2fa-qr" role="img" aria-label="Código QR para o app autenticador" />
      <p className="md-nota md-chave">{m.segredo.replace(/(.{4})/g, '$1 ').trim()}</p>
      <label className="md-lbl" htmlFor="md-2fa-novo">Código que aparece no celular novo</label>
      <div className="md-inline"><Cod id="md-2fa-novo" /><button type="button" className="md-btn md-pri" data-md2fa="trocarAutenticadorPasso2">Confirmar troca</button><Canc /></div>
    </>
  );
  else if (m.etapa === 'gerar') corpo = (
    <>
      <p className="md-nota">Gerar códigos novos invalida os anteriores. Confirme com um código do app.</p>
      <label className="md-lbl" htmlFor="md-2fa-gcod">Código do app</label>
      <div className="md-inline"><Cod id="md-2fa-gcod" /><button type="button" className="md-btn md-pri" data-md2fa="gerarCodigosRecupPasso">Gerar</button><Canc /></div>
    </>
  );
  else if (m.codigos) corpo = (
    <>
      <p className="md-nota"><b>Guarde agora</b> — eles não aparecem de novo. Cada um vale uma vez.</p>
      <ol className="md-codigos">{m.codigos.map((c, i) => <li key={i}>{c}</li>)}</ol>
      <div className="md-inline"><button type="button" className="md-btn" data-md2fa="copiarCodigosRecup">Copiar</button><Canc txt="Já guardei" pri /></div>
    </>
  );
  else corpo = (
    <>
      <p className="md-nota">Trocou de celular? Cadastre o autenticador no aparelho novo com o antigo ainda em mãos. Sem o antigo, use um código de recuperação na tela de entrada.</p>
      <div className="md-inline">
        <button type="button" className="md-btn md-pri" data-md2fa="_mc2Ir" data-arg="conferir">Trocar o aparelho do autenticador</button>
        <button type="button" className="md-btn" data-md2fa="_mc2Ir" data-arg="gerar">{m.n ? 'Gerar novos códigos de recuperação' : 'Gerar códigos de recuperação'}</button>
      </div>
    </>
  );
  return (
    <section className="md-sec" id="md-2fa">
      <h3 className="md-h">Autenticador</h3>
      <dl className="md-dl">
        <div className="md-row"><dt>Códigos de recuperação</dt><dd>{m.n === null ? '—' : m.n ? `${m.n} disponíveis` : <><b>nenhum</b> — gere agora</>}</dd></div>
        {m.totpTrocado ? <div className="md-row"><dt>Última troca</dt><dd>{quando(m.totpTrocado)}</dd></div> : null}
        {m.restrito2fa ? <div className="md-row"><dt>Administração</dt><dd>bloqueada até {quando(m.restrito2fa)} (troca liberada pelo gestor)</dd></div> : null}
      </dl>
      {m.msg ? <p className="md-nota md-2fa-msg" role="alert">{m.msg}</p> : null}
      {corpo}
    </section>
  );
}

export function MinhaConta(p) {
  const { u, srv, quando, kb } = p;
  return (
    <div className="modal-content md-box" role="dialog" aria-modal="true" aria-labelledby="md-tit">
      <div className="modal-header">
        <div className="modal-title" id="md-tit">Minha conta</div>
        <button className="modal-close-btn" onClick={W('fecharMeusDados')} aria-label="Fechar">×</button>
      </div>
      <div className="md-body">
        <section className="md-sec">
          <h3 className="md-h">Meus dados</h3>
          <dl className="md-dl">
            <Linha rot="Nome">{p.nome || '—'}</Linha>
            {u ? <Linha rot="E-mail">{u.email || '—'}</Linha> : null}
            {u ? <Linha rot="Nível">{p.nivelTxt}</Linha> : null}
            {u && Array.isArray(u.areas) && u.areas.length ? <Linha rot={u.areas.length > 1 ? 'Áreas' : 'Área'}>{u.areas.join(', ')}</Linha> : null}
            {u && u.aprovadoPor ? <Linha rot="Aprovado por">{u.aprovadoPor}</Linha> : null}
            {u ? <Linha rot="Conta criada">{quando(u.criado)}</Linha> : null}
            {srv && srv.termosAceitos ? <Linha rot="Termos aceitos">{`versão ${srv.termosAceitos.v} em ${quando(srv.termosAceitos.at)}`}</Linha> : null}
            <Linha rot="Neste aparelho">{`${p.loc.length} itens · ${kb(p.totalB)}`}</Linha>
          </dl>
          {srv ? (
            <details className="md-det"><summary>O que o servidor guarda sobre mim</summary>
              <ul className="md-lista">{(srv.guardadoNoServidor || []).map((t, i) => <li key={i}>{t}</li>)}</ul>
              <p className="md-nota">A senha e o segredo do autenticador nunca saem do servidor — nem o Desenvolvedor consegue vê-los.</p></details>
          ) : (
            <p className="md-nota" role="status">{p.carregando ? 'Buscando os dados no servidor…' : p.erro ? 'Servidor: ' + p.erro : u ? 'Sem conexão — os dados do servidor aparecem quando a internet voltar.' : ''}</p>
          )}
          <details className="md-det"><summary>Ver o que está guardado neste aparelho</summary>
            <ul className="md-lista">{p.loc.length ? p.loc.map((x) => <li key={x.k}><code>{x.k}</code><span>{kb(x.b)}</span></li>) : <li>Nada guardado</li>}</ul>
          </details>
          <div className="md-inline">
            {u ? <button type="button" className="md-btn" onClick={W('baixarMeusDados')}>Baixar meus dados</button> : null}
            {p.temBackup ? <button type="button" className="md-btn" onClick={W('exportBackup')}>Backup das preferências (com senha)</button> : null}
          </div>
          <p className="md-nota"><a href="pages/termos.html" target="_blank" rel="noopener">Termos de Uso e Privacidade</a></p>
        </section>

        <section className="md-sec">
          <h3 className="md-h">Alterar</h3>
          {u && p.chamado ? <Chamado c={p.chamado} /> : null}
          <label className="md-lbl" htmlFor="md-nome">{u ? 'Nome completo (cadastro)' : 'Nome exibido (notas, eventos e cabeçalho)'}</label>
          <div className="md-inline">
            <input key={p.nomeCampo} id="md-nome" className="md-inp" type="text" maxLength={60} autoComplete="name" defaultValue={p.nomeCampo} />
            <button type="button" className="md-btn md-pri" onClick={W('salvarMeuNome')}>Salvar</button>
          </div>
          <p className="md-nota">E-mail, nível e área são alterados pelo seu gestor imediato ou acima.</p>
          {p.gerenciar ? <button type="button" className="md-btn" onClick={() => { W('fecharMeusDados')(); W('abrirUsuarios', 'gerenciar')(); }}>Gerenciar usuários (níveis e áreas)</button> : null}
        </section>

        <section className="md-sec">
          <h3 className="md-h">Acessos</h3>
          {u ? (
            <>
              <p className="md-nota">{srv ? `Sessões abertas: ${p.sessoes.length || 1} (${p.outras} em outros aparelhos)` : ''}</p>
              {p.sessoes.length ? <ul className="md-lista">{p.sessoes.map((x, i) => <li key={i}><span>{x.esta ? <b>Este aparelho</b> : 'Outro aparelho'} · rede {x.rede}</span><span>{quando(x.inicio)}</span></li>)}</ul> : null}
              <div className="md-inline">
                <button type="button" className="md-btn" onClick={W('revogarSessoes', false)} disabled={!!(srv && !p.outras)}>Encerrar outros aparelhos</button>
                <button type="button" className="md-btn md-del" onClick={W('revogarSessoes', true)}>Sair de todos os aparelhos</button>
              </div>
            </>
          ) : null}
          <div className="md-inline">
            <button type="button" className="md-btn" onClick={W('revogarNotificacoes')} disabled={!p.notif}>Desligar notificações neste aparelho</button>
            {p.chaveAntiga ? <button type="button" className="md-btn" onClick={W('revogarChaveAntiga')}>Remover a chave antiga deste aparelho</button> : null}
          </div>
          <p className="md-nota">Permissões do navegador (notificações, área de transferência) podem ser retiradas também no cadeado ao lado do endereço do site.</p>
        </section>

        {u && p.avisos ? <Avisos {...p.avisos} quando={quando} /> : null}
        {u && p.mc2 ? <Autenticador m={p.mc2} quando={quando} /> : null}

        <section className="md-sec md-perigo">
          <h3 className="md-h">Excluir</h3>
          <button type="button" className="md-btn md-del" onClick={W('apagarDadosAparelho')}>Apagar dados deste aparelho</button>
          {u ? <button type="button" className="md-btn md-del" onClick={W('excluirMinhaConta')}>Excluir minha conta</button> : null}
          <p className="md-nota">Apagar os dados do aparelho remove notas locais, preferências e cópias offline e encerra o acesso neste aparelho. Excluir a conta apaga do servidor seu nome, e-mail, área, senha cifrada e autenticador.</p>
        </section>
        {p.fila ? <p className="md-nota md-fila" role="status">{p.fila} pedido(s) aguardando envio ao servidor.</p> : null}
      </div>
    </div>
  );
}
