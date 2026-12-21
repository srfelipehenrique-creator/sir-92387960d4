// Parte 13e da migração: Visão SIR (js/sir-visao.js) — tela de acesso e área de trabalho em React, mesmo HTML.
// Cada desenho recria a tela (como o innerHTML fazia, pela `key`), e sir-visao.js liga os eventos e
// preenche as partes internas (áreas, tabela, gaveta) logo depois, como antes.
const Voltar = ({ txt }) => (
  <button type="button" className="sv-btn-back" id="sv-back-main">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M19 12H5" /><path d="m12 19-7-7 7-7" /></svg>
    {txt}
  </button>
);
const Redes = ({ rede, rot, titulos }) => (
  <div className="sv-net-switch" role="group" aria-label={rot}>
    {['rede1', 'rede2'].map((r, i) => (
      <button key={r} type="button" data-rede={r} aria-pressed={String(rede === r)} className={rede === r ? 'ativo' : ''} title={titulos ? titulos[i] : undefined}>REDE {i + 1}</button>
    ))}
  </div>
);

export function SirLogin({ st, rede, savedUser, https }) {
  return (
    <>
      <div className="sv-topbar">
        <Voltar txt="Voltar ao dashboard principal" />
        <Redes rede={st.rede} rot="Selecionar rede SIR" />
        <div className="sv-top-spacer" />
      </div>
      <div className="sv-login-wrap">
        <form className="sv-login-card" id="sv-login-form" autoComplete="on">
          <div className="sv-login-head">
            <div className="sv-login-logo" aria-hidden="true">SIR</div>
            <div>
              <h2>Acesso ao SIR · {rede.nome}</h2>
              <p>Entre com seu login e senha normais do SIR para abrir o visual novo e o Painel Geral.</p>
            </div>
          </div>
          <div className="sv-login-net-box">
            <div className="sv-login-net-row">
              <strong style={{ fontSize: '12px' }}>Endereço selecionado ({rede.nome})</strong>
              <Redes rede={st.rede} rot="Alternar rede no login" />
            </div>
            <div className="sv-login-url">{rede.url}</div>
          </div>
          <div id="sv-login-err" className="sv-login-err" role="alert" hidden />
          <div className="sv-field">
            <label htmlFor="sv-inp-user">Usuário do SIR</label>
            <input type="text" id="sv-inp-user" name="username" autoComplete="username" placeholder="Ex.: T123456 ou seu login Claro" defaultValue={savedUser} required />
          </div>
          <div className="sv-field">
            <label htmlFor="sv-inp-pass">Senha do SIR</label>
            <input type="password" id="sv-inp-pass" name="password" autoComplete="current-password" placeholder="Digite sua senha do SIR" required />
          </div>
          <label className="sv-login-check">
            <input type="checkbox" id="sv-chk-lembrar" defaultChecked={!!savedUser} />
            <span>Lembrar meu usuário neste navegador (a senha nunca é salva)</span>
          </label>
          <div className="sv-login-actions">
            <button type="submit" className="sv-btn-login">Entrar e abrir Visual Novo do SIR</button>
            <div className="sv-login-sec-row">
              <button type="button" className="sv-btn-sm" id="sv-open-native-pre">Abrir link {rede.nome} na intranet</button>
              <button type="button" className="sv-btn-sm" id="sv-cancel-login">Voltar ao painel</button>
            </div>
          </div>
          <div className="sv-login-hint">
            {https
              ? <><b>Modo nuvem (HTTPS):</b> os dados ao vivo vêm do seu coletor/servidor na nuvem e funcionam em qualquer PC ou celular. Quando estiver na intranet da Claro, clique em <b>Portal SIR Nativo</b> ou <b>Abrir link na intranet</b> para autenticar também na janela direta do SIR.</>
              : <><b>Modo local/intranet (HTTP):</b> após o login você pode alternar entre o <b>Visual Novo (Auto Embratel)</b>, o <b>Painel Geral</b> e o <b>Portal SIR Nativo embutido</b>.</>}
          </div>
        </form>
      </div>
    </>
  );
}

export function SirWorkspace({ st, rede, redes, nRal, nRec, https }) {
  const ico = (id, tit, rot, txt, extra = {}) => <button type="button" className="sv-ico-btn" id={id} title={tit} aria-label={rot} {...extra}><span aria-hidden="true">{txt}</span></button>;
  return (
    <>
      <div className="sv-topbar">
        <Voltar txt={<span>Dashboard principal</span>} />
        <button type="button" className="sv-btn-sm sv-mob-areas-btn" id="sv-mob-areas" aria-expanded={String(!!st.mobLat)} aria-controls="sv-lateral" aria-label="Áreas e filtros"><span aria-hidden="true">☰</span> Áreas</button>
        <Redes rede={st.rede} rot="Alternar rede SIR" titulos={[redes.rede1.url, redes.rede2.url]} />
        <div className="sv-view-tabs" role="tablist" aria-label="Modo de exibição SIR">
          <button type="button" role="tab" aria-selected={String(st.tab === 'lista')} className={`sv-tab-btn ${st.tab === 'lista' ? 'ativo' : ''}`} data-tab="lista">Lista SIR (Visual Novo)</button>
          <button type="button" role="tab" aria-selected={String(st.tab === 'portal')} className={`sv-tab-btn ${st.tab === 'portal' ? 'ativo' : ''}`} data-tab="portal">Portal {rede.nome}</button>
        </div>
        <button type="button" className="sv-tab-btn destaque" id="sv-open-pg">Painel Geral (2º Dashboard)</button>
        <div className="sv-top-spacer" />
        <span className="sv-user-chip" title={`Sessão ativa na ${rede.nome}`}><i aria-hidden="true" />{st.usuario}</span>
        <button type="button" className="sv-btn-sm" id="sv-logout" title="Sair e trocar login do SIR">Sair</button>
      </div>

      <div className="sv-shell" id="sv-shell-lista" hidden={st.tab !== 'lista'}>
        <aside className={`sv-lateral ${st.rail ? 'recolhida' : ''} ${st.mobLat ? 'mob-aberta' : ''}`} id="sv-lateral" aria-label="Navegação da lista SIR">
          <div className="sv-vivo">
            <button type="button" className="sv-anel" id="sv-btn-refresh" title="Atualizar REC e RAL agora" aria-label="Atualizar REC e RAL agora">
              <svg className="ring" viewBox="0 0 40 40" aria-hidden="true">
                <circle className="trilho" cx="20" cy="20" r="17" />
                <circle className="prog" id="sv-anel-prog" cx="20" cy="20" r="17" strokeDashoffset="0" />
              </svg>
              <span aria-hidden="true">↻</span>
            </button>
            <div className="sv-vivo-txt sv-hide-rail"><b>Ao vivo</b><span id="sv-vivo-sub">Sincronizado</span></div>
          </div>
          <button type="button" className="sv-btn-sm sv-hide-rail" id="sv-btn-plantao" style={{ justifyContent: 'space-between' }}>
            <span><span aria-hidden="true">📋 </span>Plantão &amp; DP</span><kbd style={{ fontSize: '11px', opacity: '.75' }}>P</kbd>
          </button>
          <div className="sv-busca sv-hide-rail" title="Busca em todas as áreas, REC e RAL (atalho: /)">
            <span aria-hidden="true">🔍</span>
            <input type="search" id="sv-busca-inp" aria-label="Buscar ticket, designação, cliente, CF ou status" placeholder="Buscar ticket, desig…" defaultValue={st.busca} autoComplete="off" spellCheck="false" />
          </div>
          <div className="sv-seg" role="tablist" aria-label="Tipo de lista">
            <button type="button" role="tab" aria-selected={String(st.tipo === 'RAL')} data-tipo="RAL" className={st.tipo === 'RAL' ? 'ativo' : ''}>RAL <span className="n" id="sv-cnt-ral">{nRal}</span></button>
            <button type="button" role="tab" aria-selected={String(st.tipo === 'REC')} data-tipo="REC" className={st.tipo === 'REC' ? 'ativo' : ''}>REC <span className="n" id="sv-cnt-rec">{nRec}</span></button>
          </div>
          <nav className="sv-areas sv-hide-rail" id="sv-areas-nav" aria-label="Áreas" />
          <div className="sv-lat-foot">
            {ico('sv-btn-voz', 'Anúncio por voz', 'Anúncio por voz', st.voz ? '🔊' : '🔇', { 'aria-pressed': st.voz ? 'true' : 'false' })}
            {ico('sv-btn-email', 'E-mail de liberação de acesso', 'E-mail de liberação', '✉')}
            {ico('sv-btn-critel-all', 'Verificar designações no Critel', 'Abrir Critel', '📈')}
            {ico('sv-btn-rail', st.rail ? 'Expandir barra lateral' : 'Recolher barra lateral', st.rail ? 'Expandir barra lateral' : 'Recolher barra lateral', st.rail ? '»' : '«',
              { 'aria-expanded': String(!st.rail), style: { marginLeft: 'auto' } })}
          </div>
        </aside>
        <main className="sv-main">
          <div className="sv-grade-wrap">
            <div className="sv-subbar" id="sv-subbar" />
            <div className="sv-table-scroll" id="sv-table-scroll" />
          </div>
          <aside className="sv-gaveta" id="sv-gaveta" hidden={!st.selChave} aria-label="Detalhe do ticket" />
        </main>
      </div>

      <div className="sv-portal-wrap" id="sv-portal-wrap" hidden={st.tab !== 'portal'}>
        <div className="sv-portal-banner">
          <span><b>{rede.nome}</b> · <code>{rede.url}</code></span>
          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
            <button type="button" className="sv-btn-sm prim" id="sv-portal-open-win">Abrir {rede.nome} em janela externa</button>
            <button type="button" className="sv-btn-sm" data-tab="lista">Voltar para Lista Visual Novo</button>
          </div>
        </div>
        {https ? (
          <div className="sv-portal-https-card">
            <h3>Conexão direta com a intranet ({rede.nome})</h3>
            <p>Este painel está hospedado em <b>HTTPS na nuvem</b>. Por política de segurança do navegador (Mixed Content), páginas internas <code>http://10.x.x.x</code> não podem ser embutidas dentro de um iframe HTTPS.</p>
            <p>Para operar com as duas telas juntas na rede da Claro:</p>
            <p>1. Use o <b>Visual Novo</b> e o <b>Painel Geral</b> aqui dentro (alimentados em tempo real pelo seu Coletor Windows <code>w8</code> com suporte à REDE 1 e REDE 2).</p>
            <p>2. Clique abaixo para abrir o portal nativo <code>{rede.url}</code> em uma janela dedicada da intranet.</p>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '4px' }}>
              <button type="button" className="sv-btn-sm prim" id="sv-portal-open-win2">Abrir {rede.nome} ({rede.host})</button>
              <button type="button" className="sv-btn-sm" id="sv-portal-open-pg2">Ir para o Painel Geral (2º Dashboard)</button>
            </div>
          </div>
        ) : <iframe className="sv-portal-iframe" src={rede.url} title={`Portal SIR ${rede.nome}`} />}
      </div>

      <div className="sv-submodal-bg" id="sv-submodal-bg" hidden />
    </>
  );
}
