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

/* ── Partes internas da lista (áreas, barra, tabela e gaveta). Recriadas a cada desenho pela `key`;
   sir-visao.js liga os cliques logo depois, como antes. ── */
export function SvAreas({ st, listaTipo, minhasCount, dpCount, novasCount, rotaCount, grupos }) {
  const Btn = ({ area, cls = '', nm, ct }) => <button type="button" className={`sv-area-btn ${cls}${st.area === area ? 'ativo' : ''}`} data-area={area}><span className="nm">{nm}</span><span className="ct">{ct}</span></button>;
  return (
    <>
      <div>
        <Btn area="*" nm={`Todas (${st.tipo})`} ct={listaTipo} />
        <Btn area="MINHAS" nm="Minhas áreas" ct={minhasCount} />
        <Btn area="DP" cls="dp " nm="Triagem DP" ct={dpCount} />
        <Btn area="NOVAS" nm="Novas entradas" ct={novasCount} />
        <Btn area="ROTA" cls="rota " nm="Rota de Ação" ct={rotaCount} />
      </div>
      {grupos.map((g) => (
        <div key={g.cod}>
          <button type="button" className={`sv-grp-hd ${st.area === g.cod ? 'ativo' : ''}`} data-area={g.cod}><span>{g.nome}</span><span>{g.n}</span></button>
          <div className="sv-cfs-grid">
            {g.regioes.map((r) => (
              <button key={r.cod} type="button" className={`sv-cf-chip ${r.n === 0 ? 'zero' : ''} ${st.area === r.cod ? 'ativo' : ''}`} data-area={r.cod} title={`${r.nome}${r.venc ? ' · SLA vencido' : ''}`}>
                <span>{r.cod}</span><b>{r.n}</b>{r.venc ? <i className="dot-sla" aria-hidden="true" /> : null}
              </button>
            ))}
          </div>
        </div>
      ))}
    </>
  );
}

export function SvSubbar({ st, areaLabel, n, vencidos, nQual }) {
  return (
    <>
      <b>{areaLabel}</b>
      <span>· {n} ticket(s){vencidos ? <> · <strong style={{ color: 'var(--sv-critico)' }}>{vencidos} SLA vencido</strong></> : null}</span>
      <span style={{ flex: 1 }} />
      {st.tipo === 'RAL' ? <label><input type="checkbox" id="sv-chk-qual" defaultChecked={!!st.ocultarQual} /> Ocultar qualidade ({nQual})</label> : null}
      <button type="button" className="sv-btn-sm" id="sv-btn-copy-desigs" title="Copiar designações visíveis">Copiar desig.</button>
    </>
  );
}

export function SvTabela({ st, vazio, cols, linhas, nomeRede }) {
  if (vazio) {
    return (
      <div className="sv-vazio">
        <b>{st.area === 'DP' ? 'DP de REC/RAL Zerado!' : 'Nenhum ticket nesta visão'}</b>
        <span>{st.area === 'DP' ? 'Sem pendências em Triagem DP no momento.' : 'Ajuste o filtro ou aguarde a próxima atualização do coletor.'}</span>
      </div>
    );
  }
  return (
    <table className="sv-table">
      <thead><tr>
        {cols.map((c) => {
          if (!c.sortable) return <th key={c.id} scope="col" style={{ padding: '9px 10px' }}><span className="sv-sr-only">{c.rot}</span></th>;
          const act = st.sortCol === c.id;
          return (
            <th key={c.id} scope="col" aria-sort={act ? (st.sortDir === 1 ? 'ascending' : 'descending') : 'none'} className={act ? 'ord-ativa' : ''}>
              <button type="button" className="sv-th-btn" data-sort={c.id}>{c.rot}{act ? (st.sortDir === 1 ? ' ↑' : ' ↓') : ''}</button>
            </th>
          );
        })}
      </tr></thead>
      <tbody>
        {linhas.map((l) => (
          <tr key={l.chave} tabIndex={0} data-chave={l.chave} data-tipo={l.tipo} className={l.cls} aria-selected={String(l.sel)}>
            <td><span className="sv-dot-cor" style={l.corBg ? { background: l.corBg, borderColor: l.corBg } : undefined} title={l.corLabel} /><span className="sv-sr-only">{l.corLabel}</span></td>
            <td><span className={`sv-cf-pill ${l.cod === 'DP' ? 'dp' : ''}`} title={l.cfRaw}>{l.cf}</span></td>
            <td>
              {l.misto ? <span className={`sv-tipo-tag ${l.tipo}`}>{l.tipo}</span> : null}
              <a className="sv-tk-link" href={l.urlTk} target="_blank" rel="noopener" title={`Abrir ticket na ${nomeRede}`}>{l.num}</a>
              {l.ralMae ? <span className="sv-mae-badge" title="Ticket mãe associado no SIR">Mãe: {l.ralMae}</span> : null}
            </td>
            <td title={l.desig}>{l.urlCritel ? <a className="sv-desig-link" href={l.urlCritel} target="_blank" rel="noopener" title="Verificar no Critel">{l.desig}</a> : l.desig}</td>
            <td title={l.ex}>{l.ex}</td>
            <td style={{ fontFamily: 'var(--sv-mono)', fontSize: '11.5px', color: 'var(--sv-apagado)' }}>{l.abertura || '—'}</td>
            <td><span className={`sv-sla ${l.niv != null ? 'n' + l.niv : ''}`}>{l.slaTxt}</span></td>
            <td title={l.sd}><span className={`sv-st ${l.st}`}>{l.sr}</span></td>
            <td style={{ color: 'var(--sv-apagado)', fontSize: '11.5px' }}>{l.tec || '—'}</td>
            <td dangerouslySetInnerHTML={{ __html: l.assHtml }} />
          </tr>
        ))}
      </tbody>
    </table>
  );
}

const ROT_SEC = { fontSize: '11px', fontWeight: 800, letterSpacing: '.05em', textTransform: 'uppercase', color: 'var(--sv-apagado)', marginBottom: '6px' };
export function SvGaveta({ it, urlTk, urlCritel, nomeRede, slaTxt, niv, an }) {
  return (
    <>
      <div className="sv-gv-hd">
        <div><span className={`sv-tipo-tag ${it.tipo}`}>{it.tipo}</span><h3 style={{ display: 'inline' }}>{it.num}</h3></div>
        <button type="button" className="sv-btn-sm" id="sv-gv-close" aria-label="Fechar detalhe do ticket">✕</button>
      </div>
      <div className="sv-gv-bd">
        <div className="sv-gv-acoes">
          <a className="sv-btn-sm prim" href={urlTk} target="_blank" rel="noopener">Abrir no SIR ({nomeRede})</a>
          {urlCritel ? <a className="sv-btn-sm" href={urlCritel} target="_blank" rel="noopener">Critel</a> : null}
          <button type="button" className="sv-btn-sm" id="sv-gv-copy">Copiar nº</button>
          <button type="button" className="sv-btn-sm" id="sv-gv-email">E-mail</button>
          <button type="button" className="sv-btn-sm" id="sv-gv-torpedo">Torpedo</button>
        </div>
        <dl className="sv-gv-dl">
          <dt>CF</dt><dd><span className={`sv-cf-pill ${it.cod === 'DP' ? 'dp' : ''}`}>{it.cf}</span> <small style={{ color: 'var(--sv-apagado)' }}>{it.cfRaw}</small></dd>
          {it.ralMae ? <><dt>Ticket mãe</dt><dd><span className="sv-mae-badge" style={{ marginLeft: 0 }}>{it.ralMae}</span></dd></> : null}
          <dt>Designação</dt><dd style={{ fontFamily: 'var(--sv-mono)' }}>{it.desig}</dd>
          <dt>{it.tipo === 'RAL' ? 'Tipo RAL' : 'Cliente'}</dt><dd>{it.ex}</dd>
          <dt>Abertura</dt><dd style={{ fontFamily: 'var(--sv-mono)' }}>{it.abertura || '—'}</dd>
          <dt>SLA</dt><dd><span className={`sv-sla ${niv != null ? 'n' + niv : ''}`}>{slaTxt}</span></dd>
          <dt>Técnico</dt><dd>{it.tec || 'Sem técnico'}</dd>
          <dt>Status</dt><dd><span className={`sv-st ${it.st}`}>{it.sr}</span></dd>
        </dl>
        <div>
          <div style={ROT_SEC}>Análise rápida (máscara local)</div>
          <div className="sv-analise-box">
            <label htmlFor="sv-an-prob">Problema<input type="text" id="sv-an-prob" defaultValue={an.problema} placeholder="Ex.: Rompimento FO / Sem energia" /></label>
            <label htmlFor="sv-an-alarme">Alarme / Critel<input type="text" id="sv-an-alarme" defaultValue={an.alarme} placeholder="Ex.: LOS na porta / Queda total" /></label>
            <label htmlFor="sv-an-acao">Ação tomada<textarea id="sv-an-acao" rows={2} placeholder="Equipe acionada, acesso solicitado..." defaultValue={an.acao} /></label>
            <label htmlFor="sv-an-prev">Previsão<input type="text" id="sv-an-prev" defaultValue={an.previsao} placeholder="Ex.: 18:00" /></label>
            <div style={{ display: 'flex', gap: '6px', marginTop: '4px' }}>
              <button type="button" className="sv-btn-sm prim" id="sv-an-save">Salvar</button>
              <button type="button" className="sv-btn-sm" id="sv-an-copy">Copiar máscara</button>
            </div>
          </div>
        </div>
        {it.tipo === 'RAL' ? (
          <div>
            <div style={ROT_SEC}>Associações ({it.assN})</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              {(it.assoc && it.assoc.length)
                ? it.assoc.map((a, i) => <div key={i} style={{ font: '11.5px var(--sv-mono)', padding: '4px 6px', borderRadius: '6px', background: 'var(--sv-bg)' }}>{a.ticket} · {a.cliente || a.designacao || ''}</div>)
                : <span style={{ color: 'var(--sv-fraco)', fontSize: '12px' }}>Nenhuma associação listada</span>}
            </div>
          </div>
        ) : null}
      </div>
    </>
  );
}

/* ── Janelas de e-mail de liberação e de plantão (recriadas a cada desenho; sir-visao.js liga os cliques) ── */
const CAMPO_HORA = { height: '36px', padding: '0 8px', borderRadius: '8px', background: 'var(--sv-bg)', border: '1px solid var(--sv-borda)', color: 'var(--sv-txt)' };

export function SvEmail({ tipo, it, equipes }) {
  const Campo = ({ id, rot, full, val, ph }) => (
    <div className={`sv-field${full ? ' full' : ''}`}><label htmlFor={id}>{rot}</label><input id={id} type="text" defaultValue={val || ''} placeholder={ph} /></div>
  );
  return (
    <div className="sv-submodal" role="dialog" aria-modal="true" aria-label="E-mail de liberação de acesso">
      <div className="sv-submodal-hd">
        <h3>E-mail de liberação de acesso</h3>
        <button type="button" className="sv-btn-sm" id="sv-em-close" aria-label="Fechar janela de e-mail">✕</button>
      </div>
      <div className="sv-submodal-bd">
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
          <div className="sv-net-switch" role="group" aria-label="Tipo de chamado">
            {['REC', 'RAL'].map((t) => <button key={t} type="button" data-em-tp={t} aria-pressed={String(tipo === t)} className={tipo === t ? 'ativo' : ''}>{t}</button>)}
          </div>
          <span style={{ flex: 1 }} />
          <button type="button" className="sv-btn-sm prim" id="sv-em-outlook">Abrir no Outlook Web</button>
          <button type="button" className="sv-btn-sm" id="sv-em-copy">Copiar texto</button>
        </div>
        <div className="sv-em-grid">
          <Campo id="sv-em-para" rot="Para (destinatários)" full ph="email1@cliente.com; email2@cliente.com" />
          <Campo id="sv-em-tk" rot="Número do chamado" val={it ? it.num : ''} ph="REC-123456/2026" />
          <Campo id="sv-em-desig" rot="Designação do Circuito" val={it ? it.desig : ''} ph="RJO/IP/25555" />
          <Campo id="sv-em-end" rot="Endereço cadastrado" full ph="Endereço completo da unidade" />
          <Campo id="sv-em-razao" rot="Razão Social" full val={it && it.tipo === 'REC' ? it.ex : ''} ph="CLARO SA" />
        </div>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px', gap: '8px', flexWrap: 'wrap' }}>
            <strong style={{ fontSize: '12px' }}>Dados da equipe de fibra (salvos apenas neste aparelho)</strong>
            <div style={{ display: 'flex', gap: '6px' }}>
              <button type="button" className="sv-btn-sm" id="sv-em-add-tec">+ Técnico</button>
              <button type="button" className="sv-btn-sm" id="sv-em-save-eq">Salvar equipe</button>
            </div>
          </div>
          <div id="sv-em-tecs" style={{ display: 'flex', flexDirection: 'column', gap: '6px' }} />
          {equipes.length ? (
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginTop: '8px' }}>
              <span style={{ fontSize: '11.5px', color: 'var(--sv-apagado)', alignSelf: 'center' }}>Equipes salvas:</span>
              {equipes.map((eq, idx) => <button key={idx} type="button" className="sv-btn-sm" data-eq-idx={idx}>{eq.nome}</button>)}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

export function SvTecs({ tecnicos }) {
  return tecnicos.map((t, idx) => (
    <div key={idx} className="sv-tec-row">
      <input type="text" data-ti={idx} data-tf="nome" defaultValue={t.nome} placeholder="Nome do técnico" aria-label={`Nome do técnico ${idx + 1}`} />
      <input type="text" data-ti={idx} data-tf="cpf" defaultValue={t.cpf} placeholder="CPF" aria-label={`CPF do técnico ${idx + 1}`} style={{ fontFamily: 'var(--sv-mono)' }} />
      <input type="text" data-ti={idx} data-tf="rg" defaultValue={t.rg} placeholder="RG" aria-label={`RG do técnico ${idx + 1}`} style={{ fontFamily: 'var(--sv-mono)' }} />
      <button type="button" className="sv-btn-sm" data-del-ti={idx} aria-label={`Remover técnico ${idx + 1}`}>✕</button>
    </div>
  ));
}

export function SvPlantao({ pl }) {
  return (
    <div className="sv-submodal" role="dialog" aria-modal="true" aria-label="Plantão do dia">
      <div className="sv-submodal-hd">
        <h3>Plantão do dia · Horários de DP &amp; Checklist</h3>
        <button type="button" className="sv-btn-sm" id="sv-pl-close" aria-label="Fechar janela de plantão">✕</button>
      </div>
      <div className="sv-submodal-bd">
        <div>
          <strong style={{ fontSize: '12.5px' }}>Janelas de DP de hoje</strong>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginTop: '6px' }}>
            {pl.dp.map((j, i) => (
              <div key={i} style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
                <input type="time" data-dpi={i} data-dpf="ini" defaultValue={j.ini} aria-label={`Início da janela de DP ${i + 1}`} style={CAMPO_HORA} />
                <span>até</span>
                <input type="time" data-dpi={i} data-dpf="fim" defaultValue={j.fim} aria-label={`Fim da janela de DP ${i + 1}`} style={CAMPO_HORA} />
                <button type="button" className="sv-btn-sm" data-dp-del={i} aria-label={`Remover janela de DP ${i + 1}`}>✕</button>
              </div>
            ))}
          </div>
          <button type="button" className="sv-btn-sm" id="sv-pl-add-dp" style={{ marginTop: '8px' }}>+ Adicionar horário DP</button>
        </div>
        <div>
          <strong style={{ fontSize: '12.5px' }}>Checklist do plantão</strong>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginTop: '6px' }}>
            {pl.checks.map((c, i) => (
              <label key={i} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', cursor: 'pointer' }}>
                <input type="checkbox" data-chk={i} defaultChecked={!!c.ok} style={{ accentColor: 'var(--sv-acento)', width: '18px', height: '18px' }} />
                <span style={c.ok ? { textDecoration: 'line-through', opacity: '.65' } : undefined}>{c.txt}</span>
              </label>
            ))}
          </div>
        </div>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
          <button type="button" className="sv-btn-sm prim" id="sv-pl-save">Salvar plantão</button>
        </div>
      </div>
    </div>
  );
}
