/* ══════════════════════════════════════════════════════════════
   v104 — Sessão e níveis de acesso no painel
   - A porta de entrada (index.html) manda para pages/login.html quem não
     tem sessão válida. Aqui: confere a sessão no servidor a cada 10 min,
     marca o nível na página (html[data-papel]) e esconde o que o nível
     não pode usar. Quem decide de verdade é o servidor.
   - O token da sessão passa a ser a "chave" das rotas do servidor
     (dados, notas, endereços…), com o nível de quem entrou.
   - Menu: nome e nível de quem entrou, "Usuários" (Gestor para cima) e "Sair".
   ══════════════════════════════════════════════════════════════ */

const LS_SESS = 'sir_sess_v1';
const SIR_NIVEIS = { dev: 'Desenvolvedor', gerencia: 'Gerência', gmaster: 'Gestor Master', gestor: 'Gestor', coprede: 'Cop Rede', apoio: 'Apoio técnico' };

function sirSessao() {
  try { const s = JSON.parse(localStorage.getItem(LS_SESS) || 'null'); return s && s.token && s.expira > Date.now() ? s : null; } catch (e) { return null; }
}
function sirUsuario() { const s = sirSessao(); return s ? s.usuario : null; }
/* v146 — "Como quer ser chamado". Fica na conta, no servidor (usuario.chamado; vazio =
   nome completo), e vale em todos os aparelhos. No aparelho fica só qual opção foi
   marcada (sir_chamado_v1) e os nomes já usados, para a pessoa continuar dona das notas antigas. */
const LS_CHAMADO = 'sir_chamado_v1';
function sirChamadoPref() {
  const u = sirUsuario();
  try { const p = JSON.parse(localStorage.getItem(LS_CHAMADO) || 'null'); return p && u && p.email === u.email ? p : null; } catch (e) { return null; }
}
function sirNomeOpcoes(nomeCompleto) {
  const partes = String(nomeCompleto || '').trim().split(/\s+/).filter(Boolean);
  const op = { completo: partes.join(' ') };
  op.primeiro = partes[0] || '';
  op['primeiro-ultimo'] = partes.length > 1 ? partes[0] + ' ' + partes[partes.length - 1] : op.primeiro;
  return op;
}
function _sirChamadoPendente() {
  try { const u = sirUsuario(); const f = JSON.parse(localStorage.getItem('sir_conta_fila_v1') || '[]') || []; const p = u && [...f].reverse().find(x => x.rota === 'eu-alterar' && x.email === u.email && x.corpo && 'chamado' in x.corpo); return p ? p.corpo.chamado : null; } catch (e) { return null; }
}
function sirNomeExibicao() {
  const u = sirUsuario(); if (!u) return '';
  return u.chamado || u.nome || '';
}
function sirMeusNomes() {
  const u = sirUsuario(), p = sirChamadoPref();
  return [...new Set([sirNomeExibicao(), u && u.nome, u && u.chamado, ...(u && Array.isArray(u.nomesAnt) ? u.nomesAnt : []), ...(p && Array.isArray(p.hist) ? p.hist : [])])].filter(Boolean);
}
/* Grava a escolha: devolve o nome que vai aparecer */
function sirSalvarChamado(modo, apelido) {
  const s = sirSessao(); if (!s || !s.usuario) return '';
  const u = s.usuario, ant = sirChamadoPref() || {};
  apelido = String(apelido || '').trim().replace(/\s+/g, ' ').slice(0, 30);
  const nome = modo === 'apelido' ? apelido : (sirNomeOpcoes(u.nome)[modo] || u.nome);
  const chamado = nome === u.nome ? '' : nome;
  const hist = [...new Set([...(ant.hist || []), sirNomeExibicao()].filter(Boolean))].slice(-10);
  try { localStorage.setItem(LS_CHAMADO, JSON.stringify({ email: u.email, modo, apelido: modo === 'apelido' ? apelido : (ant.apelido || ''), hist })); } catch (e) { window._sirIgnora?.(e, 'sessao:53'); }
  u.chamado = chamado;
  try { localStorage.setItem(LS_SESS, JSON.stringify(s)); localStorage.setItem('sir_user_name', sirNomeExibicao()); } catch (e) { window._sirIgnora?.(e, 'sessao:55'); }
  return sirNomeExibicao();
}

function sirNivel() { const u = sirUsuario(); return u ? u.nivel : ''; }
/* v158 — Prévia do desenvolvedor: novidades em teste aparecem só para o nível Desenvolvedor.
   Para liberar a todos, troque SIR_PREVIA_DEV para false. A classe body.sir-previa liga o CSS das novidades. */
const SIR_PREVIA_DEV = true;
function sirPrevia() { return !SIR_PREVIA_DEV || sirNivel() === 'dev'; }
function sirPreviaAplicar() { if (document.body) document.body.classList.toggle('sir-previa', sirPrevia()); }
document.addEventListener('DOMContentLoaded', sirPreviaAplicar);
window.addEventListener('storage', e => { if (!e.key || e.key === LS_SESS) sirPreviaAplicar(); });
/* v165 — A versão backup (endereço …/backup/) abre só para o nível Desenvolvedor.
   Os demais voltam para a versão principal, com a mesma sessão (mesmo site). */
function sirGuardaBackup() {
  if (!/\/backup(\/|$)/.test(location.pathname)) return;
  if (!sirSessao() || sirNivel() === 'dev') return;   /* sem sessão: o fluxo normal manda para o login */
  location.replace(location.pathname.replace(/\/backup(\/.*)?$/, '/'));
}
sirGuardaBackup();
function sirPode(acao) {
  const n = sirNivel();
  const regras = {
    inserirManual: ['dev', 'gerencia', 'gmaster', 'gestor'],
    usuarios:      ['dev'],                 /* v349: Usuários e acessos só para o Desenvolvedor (antes: Gestor para cima) */
    quemRecebe:    ['dev', 'gerencia', 'gmaster', 'gestor'],
    tecnico:       ['dev'],                 /* coletor, servidor, chaves, versões */
    coletor:       ['dev', 'gerencia', 'gmaster', 'gestor'],   /* v321: Meu coletor (extensão) */
    editarNotaOutro: ['dev', 'gerencia'],
    telefones:     ['dev', 'gerencia', 'gmaster', 'gestor'],
    relatorioPdf:  ['dev', 'gerencia', 'gmaster', 'gestor'],
  };
  return !!(regras[acao] && regras[acao].includes(n));
}

/* v171: computador compartilhado — sai e apaga tudo o que o SIR guardou neste navegador
   (preferências, notas locais, scripts, históricos, torpedos, cópia dos tickets e cache offline).
   Vale para a principal e a backup, que dividem o mesmo armazenamento. */
/* Avisa o servidor que a sessão acabou (usado por sair e sair-limpar) */
function sirAvisarSaidaServidor(s) {
  if (!s || typeof SIR_PUSH_URL !== 'string') return Promise.resolve();
  return fetch(SIR_PUSH_URL.replace(/\/+$/, '') + '/auth/sair', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token: s.token }), keepalive: true });
}

async function sirSairLimpar() {
  if (!confirm('Sair e apagar TODOS os dados do SIR guardados neste aparelho?\n\nScripts, históricos, torpedos, máscaras, preferências e a cópia dos tickets serão apagados daqui (vale também para a versão principal). O que fica no servidor (conta, notas compartilhadas, lixeira) não muda.\n\nSe quiser guardar algo, exporte o backup antes.')) return;
  const s = sirSessao();
  try { await sirAvisarSaidaServidor(s); } catch (e) { window._sirIgnora?.(e, 'sessao:94'); }
  try { const reg = await navigator.serviceWorker?.getRegistration(); const sub = reg && await reg.pushManager.getSubscription(); if (sub) await sub.unsubscribe(); } catch (e) { window._sirIgnora?.(e, 'sessao:96'); }
  try { localStorage.clear(); } catch (e) { window._sirIgnora?.(e, 'sessao:97'); }
  try { sessionStorage.clear(); } catch (e) { window._sirIgnora?.(e, 'sessao:98'); }
  try { if (typeof DB_NAME === 'string') indexedDB.deleteDatabase(DB_NAME); } catch (e) { window._sirIgnora?.(e, 'sessao:99'); }
  try { if (window.caches) for (const k of await caches.keys()) if (/^sir-/.test(k)) await caches.delete(k); } catch (e) { window._sirIgnora?.(e, 'sessao:100'); }
  location.replace('pages/login.html?sair=1&motivo=limpo');
}

function sirSair(motivo) {
  const s = sirSessao();
  sirAvisarSaidaServidor(s).catch(e => window._sirIgnora?.(e, 'sessao:107'));
  try { localStorage.removeItem(LS_SESS); localStorage.removeItem('sir_auth_v1'); localStorage.removeItem('sir_conta_fila_v1'); localStorage.removeItem('sir_tela_v1'); localStorage.removeItem('sir_tela_v1_bk'); } catch (e) { window._sirIgnora?.(e, 'sessao:109'); }   /* Sair também tira o acesso pela chave */
  location.replace('pages/login.html?sair=1' + (motivo ? '&motivo=' + encodeURIComponent(motivo) : ''));
}

/* Confere no servidor se a sessão continua valendo (bloqueio, troca de nível, saída) */
async function sirConferirSessao() {
  const s = sirSessao();
  if (!s) return sirSair('expirou');   /* v130: entrada só com conta */
  if (!navigator.onLine || typeof SIR_PUSH_URL !== 'string') return;
  try {
    const r = await fetch(SIR_PUSH_URL.replace(/\/+$/, '') + '/auth/eu', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token: s.token }) });
    if (r.status === 401) return sirSair('expirou');
    if (r.ok) {
      const j = await r.json();
      if (typeof j.pendentes === 'number') sirAvisoPendentes(j.pendentes);   /* v132 */
      if (j.usuario) {
        const mudou = j.usuario.nivel !== s.usuario.nivel;
        s.usuario = j.usuario;
        const nPend = _sirNomePendente(); if (nPend) s.usuario.nome = nPend;   /* v123: nome alterado ainda não chegou ao servidor */
        const cPend = _sirChamadoPendente(); if (cPend !== null) s.usuario.chamado = cPend;   /* v146 */
        try { localStorage.setItem(LS_SESS, JSON.stringify(s)); localStorage.setItem('sir_user_name', sirNomeExibicao()); } catch (e) { window._sirIgnora?.(e, 'sessao:129'); }
        sirAplicarNivel();
        sirGuardaBackup();
        if (typeof _mcConferirTermos === 'function') _mcConferirTermos();   /* v130 */
        if (mudou && typeof showActionToast === 'function') showActionToast(`Seu nível de acesso agora é ${SIR_NIVEIS[j.usuario.nivel]}`, 'info');
      }
    }
  } catch (e) { window._sirIgnora?.(e, 'sessao:136'); }
}

/* v123: nome alterado em "Meus dados" que ainda está na fila para o servidor */
function _sirNomePendente() {
  try { const u = sirUsuario(); const f = JSON.parse(localStorage.getItem('sir_conta_fila_v1') || '[]') || []; const p = u && f.find(x => x.rota === 'eu-alterar' && x.email === u.email); return p && p.corpo ? p.corpo.nome : ''; } catch (e) { return ''; }
}

/* ── v132: aviso de cadastros aguardando aprovação (Gestor para cima) ──
   O servidor conta só os cadastros que ESTA pessoa pode aprovar. Aparece uma
   faixa fixa até a pessoa abrir os Pendentes ou fechar; volta se chegar um novo. */
let _sirPend = 0;
function sirAvisoPendentes(n) {
  if (!sirPode('usuarios')) n = 0;   /* v349: quem não abre a janela não recebe a faixa */
  const antes = _sirPend;
  _sirPend = Math.max(0, n | 0);
  if (antes !== _sirPend) _sirMenuConta();
  let visto = 0; try { visto = +(sessionStorage.getItem('sir_pend_visto') || 0); } catch (e) { window._sirIgnora?.(e, 'sessao:152'); }
  if (_sirPend <= visto) { if (!_sirPend) try { sessionStorage.removeItem('sir_pend_visto'); } catch (e) { window._sirIgnora?.(e, 'sessao:153'); } document.getElementById('pend-aviso')?.remove(); return; }
  let el = document.getElementById('pend-aviso');
  if (!el) {
    el = document.createElement('div');
    el.id = 'pend-aviso'; el.className = 'pend-aviso'; el.setAttribute('role', 'status');
    document.body.appendChild(el);
    el.addEventListener('click', e => {
      const a = e.target.closest('[data-pend]'); if (!a) return;
      try { sessionStorage.setItem('sir_pend_visto', String(_sirPend)); } catch (err) { window._sirIgnora?.(err, 'sessao:161'); }
      el.remove();
      if (a.dataset.pend === 'ver' && typeof abrirUsuarios === 'function') abrirUsuarios('pend');
    });
  }
  el.innerHTML = `<i data-lucide="user-plus" aria-hidden="true"></i>
    <span><b>${_sirPend}</b> ${_sirPend === 1 ? 'cadastro aguardando' : 'cadastros aguardando'} sua aprovação</span>
    <button type="button" class="pend-ver" data-pend="ver">Ver</button>
    <button type="button" class="pend-x" data-pend="x" aria-label="Fechar aviso">&times;</button>`;
  if (typeof lucide !== 'undefined') lucide.createIcons({ nodes: Array.from(el.querySelectorAll('[data-lucide]')) });
}

function sirAplicarNivel() {
  const u = sirUsuario();
  document.documentElement.dataset.papel = u ? u.nivel : '';
  _sirMenuConta();
  if (typeof renderHdrUser === 'function') renderHdrUser();
  document.dispatchEvent(new CustomEvent('sir-nivel-aplicado', { detail: { nivel: u ? u.nivel : '' } }));
}

function _sirIniciais(nome) {
  const p = String(nome || '').trim().split(/\s+/).filter(Boolean);
  return ((p[0]?.[0] || '') + (p.length > 1 ? p[p.length - 1][0] || '' : '')).toUpperCase() || '?';
}

function _sirMenuConta() {
  const body = document.querySelector('#app-menu .app-menu-body');
  if (!body) return;
  let box = document.getElementById('menu-conta');
  if (!box) {
    box = document.createElement('div');
    box.id = 'menu-conta'; box.className = 'menu-conta';
    body.appendChild(box);
  }
  const perfil = document.getElementById('menu-perfil');
  const rodape = document.getElementById('menu-rodape');
  const u = sirUsuario();
  if (!u) {
    if (perfil) { perfil.hidden = true; perfil.innerHTML = ''; }
    box.innerHTML = `<div class="menu-conta-id"><span class="menu-conta-nome">Acesso pela chave antiga</span>
      <span class="menu-conta-ips">Por um tempo. Crie sua conta (convite ou cadastro) para entrar com e-mail, senha e autenticador.</span></div>`;
    if (rodape) {
      rodape.innerHTML = `<button type="button" class="menu-foot-btn menu-foot-login" onclick="location.href='pages/login.html'"><i data-lucide="log-in"></i><span>Entrar com conta</span></button>`;
      if (typeof lucide !== 'undefined') lucide.createIcons({ nodes: Array.from(rodape.querySelectorAll('[data-lucide]')) });
    }
    return;
  }
  const nomeExib = sirNomeExibicao() || u.nome || '';
  const maxR = (u && u.maxRedes) || (sirPode('relatorioPdf') ? 4 : 2);
  if (perfil) {
    perfil.hidden = false;
    perfil.innerHTML = `
      <span class="menu-perfil-av" aria-hidden="true">${escapeHtml(_sirIniciais(nomeExib))}</span>
      <div class="menu-perfil-info" title="${escapeHtml(u.email)}">
        <span class="menu-perfil-nome">${escapeHtml(nomeExib)}</span>
        <div class="menu-perfil-meta">
          <span class="menu-conta-nivel nivel-${escapeHtml(u.nivel)}">${escapeHtml(SIR_NIVEIS[u.nivel] || u.nivel)}</span>
          ${Array.isArray(u.ipsAtivos) ? `<span class="menu-conta-ips" title="Você pode ficar conectado em até ${maxR} aparelhos/redes ao mesmo tempo">${u.ipsAtivos.length || 1}/${maxR} redes</span>` : ''}
        </div>
      </div>`;
  }
  const ehDev = typeof sirNivel === 'function' && sirNivel() === 'dev' && typeof abrirErros === 'function';
  /* Preserva #btn-offline-feed caso já tenha sido movido para dentro do Avançado */
  const offBtn = document.getElementById('btn-offline-feed');
  if (offBtn && box.contains(offBtn)) body.appendChild(offBtn);
  box.innerHTML = `
    ${sirPode('usuarios') ? `<button type="button" class="menu-layout-opt" onclick="closeAppMenu(); abrirUsuarios(_sirPend ? 'pend' : '');"><i data-lucide="users"></i><span>Usuários e acessos</span>${_sirPend ? `<b class="menu-pend" aria-label="${_sirPend} cadastro(s) aguardando aprovação">${_sirPend}</b>` : ''}</button>` : ''}
    <button type="button" class="menu-layout-opt" onclick="closeAppMenu(); abrirMeusDados();"><i data-lucide="user-cog"></i><span>Minha conta</span></button>
    <div class="menu-avancado-wrap">
      <button type="button" class="menu-layout-opt menu-avancado-toggle" id="btn-menu-avancado"
              data-menu-keep-open="true" aria-expanded="false" aria-controls="menu-avancado-sub"
              onclick="typeof toggleAvancadoSubmenu === 'function' && toggleAvancadoSubmenu(this)">
        <i data-lucide="sliders-horizontal"></i><span>Avançado</span><i data-lucide="chevron-down" class="menu-avancado-chev"></i>
      </button>
      <div class="menu-avancado-sub" id="menu-avancado-sub" hidden>
        ${ehDev ? `<button type="button" class="menu-layout-opt menu-avancado-item" onclick="closeAppMenu(); abrirErros();"><i data-lucide="bug"></i><span>Erros deste aparelho</span></button>
        <button type="button" class="menu-layout-opt menu-avancado-item" onclick="closeAppMenu(); abrirAcessoExterno();"><i data-lucide="key-round"></i><span>Acesso para outro portal</span></button>` : ''}
        <button type="button" class="menu-layout-opt menu-avancado-item menu-item-perigo" onclick="sirSairLimpar()" title="Para computador compartilhado: sai e apaga tudo o que o SIR guardou neste aparelho"><i data-lucide="eraser"></i><span>Sair e apagar dados deste aparelho</span></button>
      </div>
    </div>`;
  if (typeof _moverOfflineParaAvancado === 'function') _moverOfflineParaAvancado();
  if (rodape) {
    rodape.innerHTML = `<button type="button" class="menu-foot-btn" onclick="sirSair()"><i data-lucide="log-out"></i><span>Sair</span></button>`;
    if (typeof lucide !== 'undefined') lucide.createIcons({ nodes: Array.from(rodape.querySelectorAll('[data-lucide]')) });
  }
  if (typeof lucide !== 'undefined') lucide.createIcons({ nodes: Array.from(box.querySelectorAll('[data-lucide]')) });
}

/* O token da sessão vale como chave nas rotas do servidor */
if (typeof _pushKey === 'function') {
  const _chaveAntiga = _pushKey;
  _pushKey = function () { const s = sirSessao(); return s ? s.token : _chaveAntiga(); };   /* eslint-disable-line no-global-assign */
}
/* Desenvolvedor e Gerência podem editar/excluir nota de outra pessoa (o servidor confere) */
if (typeof canManageNote === 'function') {
  const _cmn = canManageNote;
  canManageNote = function (n) { return sirPode('editarNotaOutro') || _cmn(n); };   /* eslint-disable-line no-global-assign */
}

document.addEventListener('DOMContentLoaded', () => {
  const u = sirUsuario();
  if (u && !_sirNomePendente()) { try { localStorage.setItem('sir_user_name', sirNomeExibicao()); } catch (e) { window._sirIgnora?.(e, 'sessao:224'); } }
  sirAplicarNivel();
  /* v105: entrou de um 3º IP e a sessão mais antiga foi encerrada */
  try {
    if (sessionStorage.getItem('sir_aviso_ip')) {
      sessionStorage.removeItem('sir_aviso_ip');
      const maxR = (u && u.maxRedes) || (sirPode('relatorioPdf') ? 4 : 2);
      setTimeout(() => typeof showActionToast === 'function' && showActionToast(`Você pode ficar conectado em até ${maxR} aparelhos/redes ao mesmo tempo: a sessão mais antiga foi encerrada.`, 'info'), 1500);
    }
    /* v214: autenticador trocado pelo gestor → códigos de recuperação antigos sem valor */
    if (sessionStorage.getItem('sir_aviso_recup')) {
      sessionStorage.removeItem('sir_aviso_recup');
      setTimeout(() => typeof showActionToast === 'function' && showActionToast('Autenticador trocado. Gere novos códigos de recuperação em Minha conta → Autenticador.', 'info'), 2500);
    }
  } catch (e) { window._sirIgnora?.(e, 'sessao:232'); }
  /* v321: Meu coletor de Gestor para cima; servidor e chaves seguem só com o Desenvolvedor */
  if (typeof openColetor === 'function') {
    const _oc = openColetor;
    openColetor = function () { if (!sirPode('coletor')) { if (typeof showActionToast === 'function') showActionToast('O coletor fica disponível de Gestor para cima', 'error'); return; } return _oc.apply(this, arguments); };   /* eslint-disable-line no-global-assign */
  }
  sirConferirSessao();
  /* v132: quem aprova cadastros confere a cada 5 min (os demais, a cada 10) */
  setInterval(() => { if (!document.hidden) sirConferirSessao(); }, (sirPode('usuarios') ? 5 : 10) * 60000);   /* v176: pausa com a aba oculta */
  let _sirUltConf = Date.now();
  document.addEventListener('visibilitychange', () => { if (!document.hidden && Date.now() - _sirUltConf > 60000) { _sirUltConf = Date.now(); sirConferirSessao(); } });
  /* Sessão vence (12 h para Apoio/Cop Rede, 96 h de Gestor para cima): volta para o login */
  const s = sirSessao();
  if (s) setTimeout(() => sirSair('expirou'), Math.max(0, s.expira - Date.now()) + 1000);
});
