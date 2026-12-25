/* ══════════════════════════════════════════════════════════════
   v123 — Nome do usuário no cabeçalho + "Meus dados" (LGPD)
   - Visualizar: nome, e-mail, nível, áreas, redes e o que está guardado
     neste aparelho.
   - Alterar: nome exibido (vale na hora, sem internet; o servidor é
     avisado quando houver conexão).
   - Excluir: apagar os dados deste aparelho e/ou pedir a exclusão da conta.
   Offline first: tudo que precisa do servidor fica numa fila no aparelho
   e é enviado sozinho quando a conexão volta.
   v130 — "Minha conta": mostra tudo o que o servidor guarda sobre a pessoa
   (sem senha nem segredo do autenticador), baixa uma cópia, revoga acessos
   (sessões em outros aparelhos, notificações, chave antiga) e pede o aceite
   dos Termos de Uso e Privacidade quando a versão muda.
   ══════════════════════════════════════════════════════════════ */

const SIR_TERMOS_VERSAO = '2026-12-23';   /* igual a TERMOS_VERSAO no servidor (worker/src/auth.js) */
const _mc = { srv: null, erro: '', carregando: false };

async function _mcApi(rota, corpo = {}) {
  const s = typeof sirSessao === 'function' ? sirSessao() : null;
  if (!s || typeof SIR_PUSH_URL !== 'string') throw new Error('Entre com sua conta');
  const r = await fetch(SIR_PUSH_URL.replace(/\/+$/, '') + '/auth/' + rota, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...corpo, token: s.token }) });
  let j = {}; try { j = await r.json(); } catch (e) { window._sirIgnora?.(e, 'minha-conta:23'); }
  if (r.status === 401) { if (typeof sirSair === 'function') sirSair('expirou'); throw new Error('Sessão encerrada'); }
  if (!r.ok) throw new Error(j.error === 'rota' ? 'Servidor ainda não atualizado' : (j.error || 'Falha ' + r.status));
  return j;
}

const LS_CONTA_FILA = 'sir_conta_fila_v1';

function _mcUser() { return typeof sirUsuario === 'function' ? sirUsuario() : null; }
function _mcNome() {
  const u = _mcUser();
  let n = '';
  try { n = localStorage.getItem('sir_user_name') || ''; } catch (e) { window._sirIgnora?.(e, 'minha-conta:35'); }
  return n || (u && u.nome) || '';
}
const _mcToast = (t, tipo = 'success') => typeof showActionToast === 'function' && showActionToast(t, tipo);
const _mcEsc = s => (typeof escapeHtml === 'function' ? escapeHtml(s) : String(s ?? ''));

/* ── Cabeçalho ── */
function renderHdrUser() {
  const bar = document.querySelector('header .app-bar');
  if (!bar) return;
  let b = document.getElementById('hdr-user');
  if (!b) {
    b = document.createElement('button');
    b.type = 'button'; b.id = 'hdr-user'; b.className = 'hdr-user';
    b.addEventListener('click', abrirMeusDados);
    bar.appendChild(b);
  }
  const u = _mcUser(), nome = _mcNome();
  const nivel = u && typeof SIR_NIVEIS !== 'undefined' ? (SIR_NIVEIS[u.nivel] || '') : '';
  const ini = (nome || '?').trim().split(/\s+/).slice(0, 2).map(p => p[0] || '').join('').toUpperCase() || '?';
  b.innerHTML = `<span class="hdr-user-av" aria-hidden="true">${_mcEsc(ini)}</span>
    <span class="hdr-user-txt"><span class="hdr-user-nome">${_mcEsc(nome || 'Definir nome')}</span>${nivel ? `<span class="hdr-user-nivel">${_mcEsc(nivel)}</span>` : ''}</span>`;
  b.title = 'Minha conta — ver, baixar, alterar ou excluir meus dados';
  b.setAttribute('aria-label', `Minha conta de ${nome || 'usuário sem nome'}`);
}

/* ── Fila de pedidos ao servidor (offline first) ── */
function _mcFila() { try { return JSON.parse(localStorage.getItem(LS_CONTA_FILA) || '[]') || []; } catch (e) { return []; } }
function _mcFilaSalvar(f) { try { f.length ? localStorage.setItem(LS_CONTA_FILA, JSON.stringify(f)) : localStorage.removeItem(LS_CONTA_FILA); } catch (e) { window._sirIgnora?.(e, 'minha-conta:63'); } }
function _mcEnfileirar(rota, corpo) {
  const u = _mcUser(); if (!u) return;
  const fila = _mcFila(), mesmo = x => x.rota === rota && x.email === u.email;
  const ant = rota === 'eu-alterar' ? fila.find(mesmo) : null;   /* v146: nome e "como ser chamado" no mesmo pedido */
  const f = fila.filter(x => !mesmo(x));   /* vale só o pedido mais recente de cada tipo */
  f.push({ rota, corpo: ant ? { ...ant.corpo, ...corpo } : corpo, email: u.email, at: Date.now() });
  _mcFilaSalvar(f);
  _mcEnviarFila();
}
let _mcEnviando = false;
async function _mcEnviarFila() {
  const s = typeof sirSessao === 'function' ? sirSessao() : null;
  if (_mcEnviando || !s || !s.usuario || !navigator.onLine || typeof SIR_PUSH_URL !== 'string') return;
  _mcEnviando = true;
  const base = SIR_PUSH_URL.replace(/\/+$/, '');
  const feitos = [];
  try {
    /* só pedidos da conta que está conectada agora */
    for (const p of _mcFila().filter(x => x.email === s.usuario.email)) {
      try {
        const r = await fetch(`${base}/auth/${p.rota}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...p.corpo, token: s.token }) });
        if (r.status === 401) break;
        if (!r.ok) continue;   /* servidor ainda não aceita (ex.: rota não publicada) → tenta de novo depois */
        feitos.push(p.at + p.rota);
        if (p.rota === 'eu-excluir') { _mcFilaSalvar([]); _mcToast('Conta excluída no servidor'); setTimeout(() => typeof sirSair === 'function' && sirSair(), 1200); return; }
      } catch (e) { window._sirIgnora?.(e, 'minha-conta:89'); }
    }
    /* relê a fila: o que foi pedido durante o envio não se perde */
    _mcFilaSalvar(_mcFila().filter(x => !feitos.includes(x.at + x.rota)));
  } finally { _mcEnviando = false; }
}

/* ── Janela "Meus dados" ── */
function _mcGuardados() {
  const out = [];
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (!/^sir_/.test(k)) continue;
      out.push({ k, b: (localStorage.getItem(k) || '').length });
    }
  } catch (e) { window._sirIgnora?.(e, 'minha-conta:105'); }
  return out.sort((a, b) => b.b - a.b);
}
const _mcKB = b => b > 1024 ? (b / 1024).toFixed(1).replace('.', ',') + ' KB' : b + ' B';

function abrirMeusDados() {
  let ov = document.getElementById('meus-dados-modal');
  if (!ov) {
    ov = document.createElement('div');
    ov.className = 'modal-overlay'; ov.id = 'meus-dados-modal';
    ov.addEventListener('click', e => { if (e.target === ov) fecharMeusDados(); });   /* v303: só fora da caixa */
    ov.addEventListener('keydown', e => { if (e.key === 'Escape') fecharMeusDados(); });
    document.body.appendChild(ov);
  }
  _mcRender();
  ov.classList.add('active');
  setTimeout(() => ov.querySelector('.modal-close-btn')?.focus(), 50);
  if (_mcUser() && navigator.onLine) _mcCarregarServidor();
}

async function _mcCarregarServidor() {
  _mc.carregando = true; _mc.erro = '';
  try { _mc.srv = (await _mcApi('eu-dados')).dados; }
  catch (e) { _mc.erro = e.message; }
  _mc.carregando = false;
  if (document.getElementById('meus-dados-modal')?.classList.contains('active')) _mcRender();
}

function _mcRender() {
  const ov = document.getElementById('meus-dados-modal'); if (!ov) return;
  const u = _mcUser(), nome = _mcNome(), loc = _mcGuardados(), fila = _mcFila(), srv = _mc.srv;
  const totalB = loc.reduce((a, x) => a + x.b, 0);
  const quando = ms => ms ? new Date(ms).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }).replace(',', '') : '—';
  const linha = (rot, val) => `<div class="md-row"><dt>${rot}</dt><dd>${val}</dd></div>`;
  const nivelTxt = u ? ((typeof SIR_NIVEIS !== 'undefined' && SIR_NIVEIS[u.nivel]) || u.nivel || '—') : '';
  const sessoes = srv ? srv.sessoes || [] : [];
  const outras = sessoes.filter(x => !x.esta).length;
  const temPush = typeof pushActive === 'function' && pushActive();
  let chaveAntiga = false; try { chaveAntiga = localStorage.getItem('sir_auth_v1') === 'granted'; } catch (e) { window._sirIgnora?.(e, 'minha-conta:143'); }
  if (typeof SIR_RECURSOS !== 'undefined' && SIR_RECURSOS && window.SirReact && typeof window.SirReact.montarMinhaConta === 'function') {
    _mcRenderReact(ov, { u, nome, loc, totalB, fila: fila.length, srv, quando, carregando: _mc.carregando, erro: _mc.erro, nivelTxt, sessoes, outras, chaveAntiga,
      notif: !!(temPush || (typeof notifyEnabled === 'function' && notifyEnabled())) });
    return;
  }
  if (typeof SIR_RECURSOS !== 'undefined' && SIR_RECURSOS && window.SirLazy && !_mcRender._pedido) {
    _mcRender._pedido = true;
    window.SirLazy.loadJs('js/react-ilhas.js').then(() => { if (ov.classList.contains('active')) _mcRender(); }).catch(() => { _mcRender._pedido = false; });
  }
  ov.innerHTML = `<div class="modal-content md-box" role="dialog" aria-modal="true" aria-labelledby="md-tit" onclick="event.stopPropagation()">
    <div class="modal-header">
      <div class="modal-title" id="md-tit">Minha conta</div>
      <button class="modal-close-btn" onclick="fecharMeusDados()" aria-label="Fechar">&times;</button>
    </div>
    <div class="md-body">
      <section class="md-sec">
        <h3 class="md-h">Meus dados</h3>
        <dl class="md-dl">
          ${linha('Nome', _mcEsc(nome || '—'))}
          ${u ? linha('E-mail', _mcEsc(u.email || '—')) : ''}
          ${u ? linha('Nível', _mcEsc(nivelTxt)) : ''}
          ${u && Array.isArray(u.areas) && u.areas.length ? linha(u.areas.length > 1 ? 'Áreas' : 'Área', _mcEsc(u.areas.join(', '))) : ''}
          ${u && u.aprovadoPor ? linha('Aprovado por', _mcEsc(u.aprovadoPor)) : ''}
          ${u ? linha('Conta criada', quando(u.criado)) : ''}
          ${srv && srv.termosAceitos ? linha('Termos aceitos', `versão ${_mcEsc(srv.termosAceitos.v)} em ${quando(srv.termosAceitos.at)}`) : ''}
          ${linha('Neste aparelho', `${loc.length} itens · ${_mcKB(totalB)}`)}
        </dl>
        ${srv ? `<details class="md-det"><summary>O que o servidor guarda sobre mim</summary>
          <ul class="md-lista">${(srv.guardadoNoServidor || []).map(t => `<li>${_mcEsc(t)}</li>`).join('')}</ul>
          <p class="md-nota">A senha e o segredo do autenticador nunca saem do servidor — nem o Desenvolvedor consegue vê-los.</p></details>`
          : `<p class="md-nota" role="status">${_mc.carregando ? 'Buscando os dados no servidor…' : _mc.erro ? 'Servidor: ' + _mcEsc(_mc.erro) : u ? 'Sem conexão — os dados do servidor aparecem quando a internet voltar.' : ''}</p>`}
        <details class="md-det"><summary>Ver o que está guardado neste aparelho</summary>
          <ul class="md-lista">${loc.map(x => `<li><code>${_mcEsc(x.k)}</code><span>${_mcKB(x.b)}</span></li>`).join('') || '<li>Nada guardado</li>'}</ul>
        </details>
        <div class="md-inline">
          ${u ? '<button type="button" class="md-btn" onclick="baixarMeusDados()">Baixar meus dados</button>' : ''}
          ${typeof exportBackup === 'function' ? '<button type="button" class="md-btn" onclick="exportBackup()">Backup das preferências (com senha)</button>' : ''}
        </div>
        <p class="md-nota"><a href="pages/termos.html" target="_blank" rel="noopener">Termos de Uso e Privacidade</a></p>
      </section>

      <section class="md-sec">
        <h3 class="md-h">Alterar</h3>
        ${u ? _mcChamadoHTML(u) : ''}
        <label class="md-lbl" for="md-nome">${u ? 'Nome completo (cadastro)' : 'Nome exibido (notas, eventos e cabeçalho)'}</label>
        <div class="md-inline">
          <input id="md-nome" class="md-inp" type="text" maxlength="60" autocomplete="name" value="${_mcEsc(u ? u.nome : nome)}">
          <button type="button" class="md-btn md-pri" onclick="salvarMeuNome()">Salvar</button>
        </div>
        <p class="md-nota">E-mail, nível e área são alterados pelo seu gestor imediato ou acima.</p>
        ${u && sirPode('usuarios') && typeof abrirUsuarios === 'function' ? '<button type="button" class="md-btn" onclick="fecharMeusDados(); abrirUsuarios(\'gerenciar\')">Gerenciar usuários (níveis e áreas)</button>' : ''}
      </section>

      <section class="md-sec">
        <h3 class="md-h">Acessos</h3>
        ${u ? `<p class="md-nota">${srv ? `Sessões abertas: ${sessoes.length || 1} (${outras} em outros aparelhos)` : ''}</p>
        ${sessoes.length ? `<ul class="md-lista">${sessoes.map(x => `<li><span>${x.esta ? '<b>Este aparelho</b>' : 'Outro aparelho'} · rede ${_mcEsc(x.rede)}</span><span>${quando(x.inicio)}</span></li>`).join('')}</ul>` : ''}
        <div class="md-inline">
          <button type="button" class="md-btn" onclick="revogarSessoes(false)"${srv && !outras ? ' disabled' : ''}>Encerrar outros aparelhos</button>
          <button type="button" class="md-btn md-del" onclick="revogarSessoes(true)">Sair de todos os aparelhos</button>
        </div>` : ''}
        <div class="md-inline">
          <button type="button" class="md-btn" onclick="revogarNotificacoes()"${temPush || (typeof notifyEnabled === 'function' && notifyEnabled()) ? '' : ' disabled'}>Desligar notificações neste aparelho</button>
          ${chaveAntiga ? '<button type="button" class="md-btn" onclick="revogarChaveAntiga()">Remover a chave antiga deste aparelho</button>' : ''}
        </div>
        <p class="md-nota">Permissões do navegador (notificações, área de transferência) podem ser retiradas também no cadeado ao lado do endereço do site.</p>
      </section>

      ${u ? _mcAvisosHTML(u, quando) : ''}

      ${u ? _mcAutenticadorHTML(u, quando) : ''}

      <section class="md-sec md-perigo">
        <h3 class="md-h">Excluir</h3>
        <button type="button" class="md-btn md-del" onclick="apagarDadosAparelho()">Apagar dados deste aparelho</button>
        ${u ? '<button type="button" class="md-btn md-del" onclick="excluirMinhaConta()">Excluir minha conta</button>' : ''}
        <p class="md-nota">Apagar os dados do aparelho remove notas locais, preferências e cópias offline e encerra o acesso neste aparelho. Excluir a conta apaga do servidor seu nome, e-mail, área, senha cifrada e autenticador.</p>
      </section>
      ${fila.length ? `<p class="md-nota md-fila" role="status">${fila.length} pedido(s) aguardando envio ao servidor.</p>` : ''}
    </div>
  </div>`;
  ov.querySelector('#md-nome')?.addEventListener('keydown', e => { if (e.key === 'Enter') salvarMeuNome(); });
  if (typeof _mc2Ligar === 'function') _mc2Ligar();
  const fs = ov.querySelector('#md-chamado');
  if (fs) {
    const apl = fs.querySelector('#md-apelido');
    fs.addEventListener('change', e => { if (e.target.value === 'apelido') apl.focus(); });
    apl.addEventListener('focus', () => { fs.querySelector('input[value="apelido"]').checked = true; });   /* digitar o apelido já marca a opção */
    apl.addEventListener('keydown', e => { if (e.key === 'Enter') salvarComoChamado(); });
  }
}

/* v303 (parte 13b da migração React): a janela desenhada pelo React, com os mesmos dados e ações */
function _mcRenderReact(ov, d) {
  const u = d.u;
  let chamado = null;
  if (u && typeof sirNomeOpcoes === 'function') {   /* mesma regra de _mcChamadoHTML */
    const op = sirNomeOpcoes(u.nome), p = (typeof sirChamadoPref === 'function' && sirChamadoPref()) || {};
    const atualNome = u.chamado || u.nome;
    const modo = Object.keys(op).find(k => op[k] === atualNome) ? (p.modo && op[p.modo] === atualNome ? p.modo : Object.keys(op).find(k => op[k] === atualNome)) : 'apelido';
    if (modo === 'apelido' && !p.apelido) p.apelido = atualNome;
    const opc = [['primeiro', 'Primeiro nome', op.primeiro], ['primeiro-ultimo', 'Primeiro e último nome', op['primeiro-ultimo']], ['completo', 'Nome completo', op.completo]]
      .filter((x, i, a) => x[2] && a.findIndex(y => y[2] === x[2]) === i);
    const atual = modo === 'apelido' ? '' : (opc.find(x => x[2] === (op[modo] || op.completo)) || opc[opc.length - 1] || [])[0];
    chamado = { opc, atual: atual || '', modo, apelido: p.apelido || '' };
  }
  let avisos = null;
  if (u) {
    const gestor = ['gestor', 'gmaster', 'gerencia', 'dev'].includes(u.nivel), cr = u.nivel === 'coprede' || u.nivel === 'dev';
    if (gestor || cr) avisos = { gestor, cr, a: _mcAvisos(u) };
  }
  const mc2 = u ? { n: typeof u.codigosRecup === 'number' ? u.codigosRecup : null, msg: _mc2.msg, etapa: _mc2.etapa, segredo: _mc2.segredo || '',
    codigos: _mc2.codigos, totpTrocado: u.totpTrocado, restrito2fa: u.restrito2fa } : null;
  window.SirReact.montarMinhaConta(ov, { ...d, kb: _mcKB, chamado, avisos, mc2, nomeCampo: u ? (u.nome || '') : (d.nome || ''),
    temBackup: typeof exportBackup === 'function',
    gerenciar: !!(u && sirPode('usuarios') && typeof abrirUsuarios === 'function') });
  /* os mesmos atalhos de teclado de antes, ligados uma vez por elemento */
  const nomeEl = ov.querySelector('#md-nome');
  if (nomeEl && !nomeEl._mcLigado) { nomeEl._mcLigado = true; nomeEl.addEventListener('keydown', e => { if (e.key === 'Enter') salvarMeuNome(); }); }
  if (typeof _mc2Ligar === 'function') _mc2Ligar();
  const fs = ov.querySelector('#md-chamado');
  if (fs && !fs._mcLigado) {
    fs._mcLigado = true;
    const apl = fs.querySelector('#md-apelido');
    fs.addEventListener('change', e => { if (e.target.value === 'apelido') apl.focus(); });
    apl.addEventListener('focus', () => { fs.querySelector('input[value="apelido"]').checked = true; });
    apl.addEventListener('keydown', e => { if (e.key === 'Enter') salvarComoChamado(); });
  }
}

/* v253 — Avisos: nota nova na área (Gestor para cima) e ticket em VALIDAR (Cop Rede).
   Cada um pode ser desligado; "Silenciar" pausa todos até a hora escolhida. */
function _mcAvisos(u) {
  const a = (u && u.avisos) || {};
  return { notas: a.notas !== false, validar: a.validar !== false, equipe: a.equipe !== false, silencioAte: a.silencioAte > Date.now() ? a.silencioAte : 0 };
}
function _mcAvisosHTML(u, quando) {
  const gestor = ['gestor', 'gmaster', 'gerencia', 'dev'].includes(u.nivel), cr = u.nivel === 'coprede' || u.nivel === 'dev';
  if (!gestor && !cr) return '';
  const a = _mcAvisos(u);
  const chk = (k, rot, dica) => `<label class="md-aviso"><input type="checkbox" ${a[k] ? 'checked' : ''} data-aviso="${k}">
      <span><b>${rot}</b><small>${dica}</small></span></label>`;
  return `<section class="md-sec">
    <h3 class="md-h">Avisos</h3>
    ${gestor ? chk('notas', 'Nota nova nas minhas áreas', 'Quando alguém insere uma nota em ticket da sua área') : ''}
    ${cr ? chk('validar', 'Ticket marcado VALIDAR', 'Quando um ticket das áreas que você monitora passa para VALIDAR') : ''}
    ${chk('equipe', 'Equipe acionada', 'Quando um ticket da sua área, ou de área que você monitora, passa para EQUIPE ACIONADA')}
    ${a.silencioAte
      ? `<p class="md-nota" role="status">🔕 Silenciado até ${quando(a.silencioAte)}</p>
         <div class="md-inline"><button type="button" class="md-btn md-pri" data-silenciar="0">Retomar avisos agora</button></div>`
      : `<p class="md-nota">Silenciar por um tempo:</p>
         <div class="md-inline">
           <button type="button" class="md-btn" data-silenciar="1">1 h</button>
           <button type="button" class="md-btn" data-silenciar="4">4 h</button>
           <button type="button" class="md-btn" data-silenciar="8">8 h</button>
           <button type="button" class="md-btn" data-silenciar="amanha">Até amanhã 07:00</button>
         </div>`}
    <p class="md-nota">Vale para todos os seus aparelhos. As notificações de RAL/REC novas continuam como estão neste aparelho.</p>
  </section>`;
}
async function salvarAvisos(mud) {
  const u = _mcUser(); if (!u) return;
  const atual = _mcAvisos(u), novo = { ...atual, ...mud };
  try {
    const j = await _mcApi('eu-avisos', { avisos: novo });
    if (j.usuario) _mcSalvarUsuario(j.usuario);
    else _mcSalvarUsuario({ ...u, avisos: j.avisos || novo });
    if (typeof showActionToast === 'function') showActionToast(novo.silencioAte ? 'Avisos silenciados' : 'Avisos atualizados', 'success');
  } catch (e) {
    if (typeof showActionToast === 'function') showActionToast('Não consegui salvar: ' + e.message, 'error');
  }
  _mcRender();
}
/* cliques da seção Avisos (sem onclick embutido) */
document.addEventListener('change', e => {
  const c = e.target.closest && e.target.closest('#meus-dados-modal [data-aviso]');
  if (c) salvarAvisos({ [c.dataset.aviso]: c.checked });
});
document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('#meus-dados-modal [data-silenciar]');
  if (!b) return;
  const v = b.dataset.silenciar;
  if (v === '0') salvarAvisos({ silencioAte: 0 }); else silenciarAvisos(v === 'amanha' ? 'amanha' : Number(v));
});
function silenciarAvisos(h) {
  let ate;
  if (h === 'amanha') { const d = new Date(); d.setDate(d.getDate() + 1); d.setHours(7, 0, 0, 0); ate = d.getTime(); }
  else ate = Date.now() + h * 3600000;
  salvarAvisos({ silencioAte: ate });
}

/* v146 — "Como quer ser chamado" */
function _mcChamadoHTML(u) {
  if (typeof sirNomeOpcoes !== 'function') return '';
  const op = sirNomeOpcoes(u.nome), p = (typeof sirChamadoPref === 'function' && sirChamadoPref()) || {};
  const atualNome = u.chamado || u.nome;   /* o servidor manda; a opção marcada sai do nome atual */
  const modo = Object.keys(op).find(k => op[k] === atualNome) ? (p.modo && op[p.modo] === atualNome ? p.modo : Object.keys(op).find(k => op[k] === atualNome)) : 'apelido';
  if (modo === 'apelido' && !p.apelido) p.apelido = atualNome;
  const opc = [['primeiro', 'Primeiro nome', op.primeiro], ['primeiro-ultimo', 'Primeiro e último nome', op['primeiro-ultimo']], ['completo', 'Nome completo', op.completo]]
    .filter((x, i, a) => x[2] && a.findIndex(y => y[2] === x[2]) === i);   /* nome de 1 ou 2 palavras: sem opções repetidas */
  const atual = modo === 'apelido' ? '' : (opc.find(x => x[2] === (op[modo] || op.completo)) || opc[opc.length - 1] || [])[0];
  const marcado = k => k === atual ? ' checked' : '';
  return `<fieldset class="md-chamado" id="md-chamado">
    <legend class="md-lbl">Como quer ser chamado (aparece nas notas, eventos e cabeçalho)</legend>
    ${opc.map(([k, rot, val]) => `<label class="md-opt"><input type="radio" name="md-chamado" value="${k}"${marcado(k)}><span><b>${_mcEsc(val)}</b><small>${rot}</small></span></label>`).join('')}
    <label class="md-opt md-opt-apelido"><input type="radio" name="md-chamado" value="apelido"${modo === 'apelido' ? ' checked' : ''}><span><input id="md-apelido" class="md-inp" type="text" maxlength="30" placeholder="Apelido" aria-label="Apelido" value="${_mcEsc(p.apelido || '')}"><small>Apelido</small></span></label>
    <div class="md-inline"><button type="button" class="md-btn md-pri" onclick="salvarComoChamado()">Salvar como quero ser chamado</button></div>
    <p class="md-nota">Vale para as próximas notas. Você continua podendo editar e excluir as notas que já escreveu com outro nome.</p>
  </fieldset>`;
}
function salvarComoChamado() {
  const m = document.querySelector('#md-chamado input[name="md-chamado"]:checked');
  if (!m || typeof sirSalvarChamado !== 'function') return;
  const apelido = (document.getElementById('md-apelido')?.value || '').trim();
  if (m.value === 'apelido' && apelido.length < 2) { _mcToast('Informe um apelido com pelo menos 2 letras', 'error'); return; }
  const nome = sirSalvarChamado(m.value, apelido);
  const u = _mcUser();
  if (u) _mcEnfileirar('eu-alterar', { chamado: u.chamado || '' });   /* vai para o servidor: vale em todos os aparelhos e para a equipe */
  renderHdrUser();
  if (typeof sirAplicarNivel === 'function') sirAplicarNivel();
  if (typeof _snRefreshOpenModal === 'function') _snRefreshOpenModal();
  _mcToast(`Pronto: você aparece como ${nome}`);
  _mcRender();
}

/* ── v130: baixar meus dados (portabilidade) — sem token de sessão ── */
async function baixarMeusDados() {
  try {
    const srv = navigator.onLine ? (await _mcApi('eu-dados')).dados : _mc.srv;
    const loc = {};
    _mcGuardados().forEach(x => { if (!/sess|auth|key|token|chave/i.test(x.k)) { try { loc[x.k] = localStorage.getItem(x.k); } catch (e) { window._sirIgnora?.(e, 'minha-conta:261'); } } });
    const out = { geradoEm: new Date().toISOString(), servidor: srv || 'sem conexão no momento', aparelho: loc };
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(out, null, 2)], { type: 'application/json' }));
    a.download = `sir-meus-dados-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a); a.click();
    setTimeout(() => { a.remove(); URL.revokeObjectURL(a.href); }, 400);
    _mcToast('Cópia dos seus dados baixada');
  } catch (e) { _mcToast(e.message, 'error'); }
}

/* ── v130: revogar acessos ── */
async function revogarSessoes(todas) {
  if (todas && !confirm('Sair de todos os aparelhos, inclusive deste? Você vai precisar entrar de novo com senha e autenticador.')) return;
  try {
    const j = await _mcApi('eu-revogar', { todas: !!todas });
    if (todas) { _mcToast('Todas as sessões foram encerradas'); setTimeout(() => typeof sirSair === 'function' && sirSair(), 900); return; }
    const s = sirSessao(); if (s && j.usuario) { s.usuario = j.usuario; try { localStorage.setItem('sir_sess_v1', JSON.stringify(s)); } catch (e) { window._sirIgnora?.(e, 'minha-conta:278'); } }
    _mcToast('Sessões dos outros aparelhos encerradas');
    _mcCarregarServidor();
  } catch (e) { _mcToast(e.message, 'error'); }
}
async function revogarNotificacoes() {
  try { localStorage.setItem('sir_notify', 'off'); } catch (e) { window._sirIgnora?.(e, 'minha-conta:284'); }
  try {
    if ('serviceWorker' in navigator) {
      const reg = await navigator.serviceWorker.ready;
      const sub = reg.pushManager && await reg.pushManager.getSubscription();
      if (sub) {
        try { if (typeof _pushPost === 'function') await _pushPost('/unsubscribe', { key: typeof _pushKey === 'function' ? _pushKey() : '', subscription: sub.toJSON() }); } catch (e) { window._sirIgnora?.(e, 'minha-conta:290'); }
        await sub.unsubscribe();
      }
    }
  } catch (e) { window._sirIgnora?.(e, 'minha-conta:294'); }
  try { if (typeof LS_PUSH_OK !== 'undefined') localStorage.setItem(LS_PUSH_OK, '0'); } catch (e) { window._sirIgnora?.(e, 'minha-conta:295'); }
  if (typeof _ntUpdateButton === 'function') _ntUpdateButton();
  _mcToast('Notificações desligadas neste aparelho');
  _mcRender();
}
function revogarChaveAntiga() {
  if (!confirm('Remover a chave antiga deste aparelho? A versão principal do SIR vai pedir login com conta.')) return;
  try { localStorage.removeItem('sir_auth_v1'); } catch (e) { window._sirIgnora?.(e, 'minha-conta:302'); }
  _mcToast('Chave antiga removida deste aparelho');
  _mcRender();
}

/* ── v130: aceite dos termos (quem entrou antes deles, ou quando o texto muda) ── */
function _mcConferirTermos() {
  const u = _mcUser();
  if (!u || !u.termosAtualizar || document.getElementById('termos-modal')) return;
  const ov = document.createElement('div');
  ov.className = 'modal-overlay active'; ov.id = 'termos-modal';
  ov.innerHTML = `<div class="modal-content md-box" role="dialog" aria-modal="true" aria-labelledby="tm-tit">
    <div class="modal-header"><div class="modal-title" id="tm-tit">Termos de Uso e Privacidade</div></div>
    <div class="md-body"><section class="md-sec">
      <p>O SIR guarda só o necessário para você entrar e ver os dados da sua área: nome, e-mail, nível, área, senha cifrada e o autenticador. Ninguém vê sua senha ou o segredo do autenticador. Você pode ver, baixar e apagar seus dados em <b>Minha conta</b>.</p>
      <p><b>O que mudou:</b> o painel passa a contar o seu uso por semana: acessos, horários, tempo de uso, tema e telas abertas. Só o Desenvolvedor vê, para melhorar o painel. O conteúdo que você consulta não é registrado. Se não quiser ser contado, peça a ele.</p>
      <p class="md-nota"><a href="pages/termos.html" target="_blank" rel="noopener">Ler os termos completos</a></p>
      <div class="md-inline"><button type="button" class="md-btn" id="tm-sair">Não aceito (sair)</button>
        <button type="button" class="md-btn md-pri" id="tm-ok">Li e aceito</button></div>
    </section></div></div>`;
  document.body.appendChild(ov);
  ov.querySelector('#tm-sair').onclick = () => typeof sirSair === 'function' && sirSair();
  ov.querySelector('#tm-ok').onclick = async e => {
    e.target.disabled = true;
    try {
      const j = await _mcApi('eu-termos', { termos: SIR_TERMOS_VERSAO });
      const s = sirSessao(); if (s && j.usuario) { s.usuario = j.usuario; try { localStorage.setItem('sir_sess_v1', JSON.stringify(s)); } catch (err) { window._sirIgnora?.(err, 'minha-conta:327'); } }
      ov.remove(); _mcToast('Termos aceitos');
    } catch (err) { e.target.disabled = false; _mcToast(err.message, 'error'); }
  };
  setTimeout(() => ov.querySelector('#tm-ok')?.focus(), 50);
}

function fecharMeusDados() { document.getElementById('meus-dados-modal')?.classList.remove('active'); }

function salvarMeuNome() {
  const v = (document.getElementById('md-nome')?.value || '').trim().replace(/\s+/g, ' ').slice(0, 60);
  if (v.length < 2) { _mcToast('Informe um nome com pelo menos 2 letras', 'error'); return; }
  try { localStorage.setItem('sir_user_name', v); } catch (e) { window._sirIgnora?.(e, 'minha-conta:339'); }
  const s = typeof sirSessao === 'function' ? sirSessao() : null;
  if (s && s.usuario) {
    s.usuario.nome = v;
    try { localStorage.setItem('sir_sess_v1', JSON.stringify(s)); } catch (e) { window._sirIgnora?.(e, 'minha-conta:343'); }
    try { if (typeof sirNomeExibicao === 'function') localStorage.setItem('sir_user_name', sirNomeExibicao()); } catch (e) { window._sirIgnora?.(e, 'minha-conta:344'); }
    _mcEnfileirar('eu-alterar', { nome: v });
  }
  renderHdrUser();
  if (typeof sirAplicarNivel === 'function') sirAplicarNivel();
  _mcToast(navigator.onLine ? 'Nome atualizado' : 'Nome atualizado — o servidor recebe quando a conexão voltar');
  fecharMeusDados();
}

function apagarDadosAparelho() {
  if (!confirm('Apagar TODOS os dados do SIR guardados neste aparelho (notas locais, preferências, cópias offline)?\n\nIsso não pode ser desfeito. Dica: use "Baixar cópia dos meus dados" antes.')) return;
  try {
    const ks = []; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (/^sir_/.test(k)) ks.push(k); }
    ks.forEach(k => localStorage.removeItem(k));
  } catch (e) { window._sirIgnora?.(e, 'minha-conta:358'); }
  try { indexedDB.databases && indexedDB.databases().then(dbs => dbs.forEach(d => /sir/i.test(d.name || '') && indexedDB.deleteDatabase(d.name))); } catch (e) { window._sirIgnora?.(e, 'minha-conta:359'); }
  location.replace('pages/login.html?sair=1');
}

function excluirMinhaConta() {
  const u = _mcUser(); if (!u) return;
  const conf = prompt(`Para excluir sua conta (${u.email}), digite EXCLUIR.\n\nSeu acesso, sessões e autenticador serão removidos do servidor.`);
  if ((conf || '').trim().toUpperCase() !== 'EXCLUIR') { _mcToast('Exclusão cancelada', 'info'); return; }
  _mcEnfileirar('eu-excluir', {});
  _mcToast(navigator.onLine ? 'Pedido de exclusão enviado' : 'Sem conexão — o pedido de exclusão será enviado quando a conexão voltar', 'info');
  fecharMeusDados();
}

window.addEventListener('online', _mcEnviarFila);
document.addEventListener('DOMContentLoaded', () => {
  renderHdrUser();
  setTimeout(_mcEnviarFila, 4000);
  setTimeout(_mcConferirTermos, 1200);
});
/* a sessão é conferida no servidor a cada 10 min: se os termos mudarem, pede o aceite */
window.addEventListener('storage', e => { if (e.key === 'sir_sess_v1') setTimeout(_mcConferirTermos, 300); });
/* Nome mudou em outra aba/versão (principal ↔ backup) */
window.addEventListener('storage', e => { if (e.key === 'sir_user_name' || e.key === 'sir_sess_v1') renderHdrUser(); });


/* ══ v214 — Autenticador: trocar de aparelho e códigos de recuperação ══
   Trocar: senha + código do app atual → QR novo → código do app NOVO.
   O antigo deixa de valer na hora e os outros aparelhos são desconectados. */
const _mc2 = { etapa: '', otpauth: '', segredo: '', codigos: null, msg: '' };
function _mcAutenticadorHTML(u, quando) {
  const n = typeof u.codigosRecup === 'number' ? u.codigosRecup : null;
  const msg = _mc2.msg ? `<p class="md-nota md-2fa-msg" role="alert">${_mcEsc(_mc2.msg)}</p>` : '';
  let corpo = '';
  if (_mc2.etapa === 'conferir') corpo = `
    <p class="md-nota">Para trocar, confirme sua senha e um código do app <b>atual</b>.</p>
    <label class="md-lbl" for="md-2fa-senha">Senha</label>
    <input id="md-2fa-senha" class="md-inp" type="password" autocomplete="current-password" maxlength="200">
    <label class="md-lbl" for="md-2fa-cod">Código do app atual</label>
    <div class="md-inline"><input id="md-2fa-cod" class="md-inp md-cod" inputmode="numeric" maxlength="6" autocomplete="one-time-code" placeholder="000000">
      <button type="button" class="md-btn md-pri" data-md2fa="trocarAutenticadorPasso1">Continuar</button>
      <button type="button" class="md-btn" data-md2fa="_mc2Cancelar">Cancelar</button></div>`;
  else if (_mc2.etapa === 'qr') corpo = `
    <p class="md-nota">No celular <b>novo</b>, abra o Google ou Microsoft Authenticator, toque em <b>+</b> e leia o QR (ou digite a chave). Vale por 10 minutos.</p>
    <div class="md-qr" id="md-2fa-qr" role="img" aria-label="Código QR para o app autenticador"></div>
    <p class="md-nota md-chave">${_mcEsc(_mc2.segredo.replace(/(.{4})/g, '$1 ').trim())}</p>
    <label class="md-lbl" for="md-2fa-novo">Código que aparece no celular novo</label>
    <div class="md-inline"><input id="md-2fa-novo" class="md-inp md-cod" inputmode="numeric" maxlength="6" autocomplete="one-time-code" placeholder="000000">
      <button type="button" class="md-btn md-pri" data-md2fa="trocarAutenticadorPasso2">Confirmar troca</button>
      <button type="button" class="md-btn" data-md2fa="_mc2Cancelar">Cancelar</button></div>`;
  else if (_mc2.etapa === 'gerar') corpo = `
    <p class="md-nota">Gerar códigos novos invalida os anteriores. Confirme com um código do app.</p>
    <label class="md-lbl" for="md-2fa-gcod">Código do app</label>
    <div class="md-inline"><input id="md-2fa-gcod" class="md-inp md-cod" inputmode="numeric" maxlength="6" autocomplete="one-time-code" placeholder="000000">
      <button type="button" class="md-btn md-pri" data-md2fa="gerarCodigosRecupPasso">Gerar</button>
      <button type="button" class="md-btn" data-md2fa="_mc2Cancelar">Cancelar</button></div>`;
  else if (_mc2.codigos) corpo = `
    <p class="md-nota"><b>Guarde agora</b> — eles não aparecem de novo. Cada um vale uma vez.</p>
    <ol class="md-codigos">${_mc2.codigos.map(c => `<li>${_mcEsc(c)}</li>`).join('')}</ol>
    <div class="md-inline"><button type="button" class="md-btn" data-md2fa="copiarCodigosRecup">Copiar</button>
      <button type="button" class="md-btn md-pri" data-md2fa="_mc2Cancelar">Já guardei</button></div>`;
  else corpo = `
    <p class="md-nota">Trocou de celular? Cadastre o autenticador no aparelho novo com o antigo ainda em mãos. Sem o antigo, use um código de recuperação na tela de entrada.</p>
    <div class="md-inline">
      <button type="button" class="md-btn md-pri" data-md2fa="_mc2Ir" data-arg="conferir">Trocar o aparelho do autenticador</button>
      <button type="button" class="md-btn" data-md2fa="_mc2Ir" data-arg="gerar">${n ? 'Gerar novos códigos de recuperação' : 'Gerar códigos de recuperação'}</button>
    </div>`;
  return `<section class="md-sec" id="md-2fa">
        <h3 class="md-h">Autenticador</h3>
        <dl class="md-dl">
          <div class="md-row"><dt>Códigos de recuperação</dt><dd>${n === null ? '—' : n ? `${n} disponíveis` : '<b>nenhum</b> — gere agora'}</dd></div>
          ${u.totpTrocado ? `<div class="md-row"><dt>Última troca</dt><dd>${quando(u.totpTrocado)}</dd></div>` : ''}
          ${u.restrito2fa ? `<div class="md-row"><dt>Administração</dt><dd>bloqueada até ${quando(u.restrito2fa)} (troca liberada pelo gestor)</dd></div>` : ''}
        </dl>${msg}${corpo}
      </section>`;
}
/* Botões da seção: um ouvinte só (sem onclick no HTML) */
const _MC2_ACOES = { trocarAutenticadorPasso1: () => trocarAutenticadorPasso1(), trocarAutenticadorPasso2: () => trocarAutenticadorPasso2(),
  gerarCodigosRecupPasso: () => gerarCodigosRecupPasso(), copiarCodigosRecup: () => copiarCodigosRecup(),
  _mc2Cancelar: () => _mc2Cancelar(), _mc2Ir: a => _mc2Ir(a) };
function _mc2Ligar() {
  const sec = document.getElementById('md-2fa');
  if (!sec || sec._ligado) return;
  sec._ligado = true;
  sec.addEventListener('click', e => { const b = e.target.closest('[data-md2fa]'); if (b && _MC2_ACOES[b.dataset.md2fa]) _MC2_ACOES[b.dataset.md2fa](b.dataset.arg); });
}
function _mc2Atualizar(foco) {
  _mcRender();
  const sec = document.getElementById('md-2fa');
  if (_mc2.etapa === 'qr') _mcQR(_mc2.otpauth);
  const el = foco && document.getElementById(foco);
  if (el) el.focus(); else sec?.querySelector('button')?.focus();
  sec?.scrollIntoView({ block: 'nearest' });
}
function _mc2Ir(etapa) { _mc2.etapa = etapa; _mc2.msg = ''; _mc2.codigos = null; _mc2Atualizar(etapa === 'conferir' ? 'md-2fa-senha' : 'md-2fa-gcod'); }
function _mc2Cancelar() { Object.assign(_mc2, { etapa: '', otpauth: '', segredo: '', codigos: null, msg: '' }); _mc2Atualizar(); }
function _mcSalvarUsuario(usuario) {
  const s = typeof sirSessao === 'function' ? sirSessao() : null;
  if (s && usuario) { s.usuario = usuario; try { localStorage.setItem('sir_sess_v1', JSON.stringify(s)); } catch (e) { window._sirIgnora?.(e, 'minha-conta:2fa'); } }
}
/* Biblioteca do QR só quando precisa (não pesa o painel) */
function _mcQR(otpauth) {
  const desenhar = () => {
    const box = document.getElementById('md-2fa-qr'); if (!box) return;
    try { const q = qrcode(0, 'M'); q.addData(otpauth); q.make(); box.innerHTML = q.createSvgTag({ cellSize: 4, margin: 0, scalable: true }); }
    catch (e) { box.textContent = 'QR indisponível — use a chave abaixo'; }
  };
  if (typeof qrcode === 'function') return desenhar();
  const sc = document.createElement('script'); sc.src = 'js/qrcode.js'; sc.onload = desenhar;
  sc.onerror = () => { const box = document.getElementById('md-2fa-qr'); if (box) box.textContent = 'QR indisponível — use a chave abaixo'; };
  document.head.appendChild(sc);
}
async function trocarAutenticadorPasso1() {
  const senha = document.getElementById('md-2fa-senha')?.value || '', codigo = document.getElementById('md-2fa-cod')?.value || '';
  if (!senha || !/^\d{6}$/.test(codigo.trim())) { _mc2.msg = 'Informe a senha e o código de 6 dígitos do app atual.'; return _mc2Atualizar('md-2fa-senha'); }
  try {
    const j = await _mcApi('eu-2fa-trocar', { senha, codigo: codigo.trim() });
    Object.assign(_mc2, { etapa: 'qr', otpauth: j.otpauth, segredo: j.segredo, msg: '' });
    _mc2Atualizar('md-2fa-novo');
  } catch (e) { _mc2.msg = e.message; _mc2Atualizar('md-2fa-senha'); }
}
async function trocarAutenticadorPasso2() {
  const codigo = (document.getElementById('md-2fa-novo')?.value || '').trim();
  if (!/^\d{6}$/.test(codigo)) { _mc2.msg = 'Digite o código de 6 dígitos do celular novo.'; return _mc2Atualizar('md-2fa-novo'); }
  try {
    const j = await _mcApi('eu-2fa-confirmar', { codigo });
    _mcSalvarUsuario(j.usuario);
    Object.assign(_mc2, { etapa: '', otpauth: '', segredo: '', msg: '' });
    _mcToast('Autenticador trocado. Os outros aparelhos foram desconectados.');
    _mc2Atualizar(); _mcCarregarServidor();
  } catch (e) {
    _mc2.msg = e.message;
    if (/venceu/.test(e.message)) _mc2.etapa = 'conferir';
    _mc2Atualizar(_mc2.etapa === 'qr' ? 'md-2fa-novo' : 'md-2fa-senha');
  }
}
async function gerarCodigosRecupPasso() {
  const codigo = (document.getElementById('md-2fa-gcod')?.value || '').trim();
  if (!/^\d{6}$/.test(codigo)) { _mc2.msg = 'Digite o código de 6 dígitos do app.'; return _mc2Atualizar('md-2fa-gcod'); }
  try {
    const j = await _mcApi('eu-2fa-codigos', { codigo });
    _mcSalvarUsuario(j.usuario);
    Object.assign(_mc2, { etapa: '', codigos: j.codigos, msg: '' });
    _mc2Atualizar();
  } catch (e) { _mc2.msg = e.message; _mc2Atualizar('md-2fa-gcod'); }
}
async function copiarCodigosRecup() {
  if (!_mc2.codigos) return;
  try { await navigator.clipboard.writeText('SIR — códigos de recuperação do autenticador\n' + _mc2.codigos.join('\n')); _mcToast('Códigos copiados — guarde num lugar seguro'); }
  catch (e) { _mcToast('Selecione a lista e copie', 'error'); }
}
