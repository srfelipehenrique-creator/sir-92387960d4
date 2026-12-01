/* ══════════════════════════════════════════════════════════════
   v123 — Nome do usuário no cabeçalho + "Meus dados" (LGPD)
   - Visualizar: nome, e-mail, nível, áreas, redes e o que está guardado
     neste aparelho.
   - Alterar: nome exibido (vale na hora, sem internet; o servidor é
     avisado quando houver conexão).
   - Excluir: apagar os dados deste aparelho e/ou pedir a exclusão da conta.
   Offline first: tudo que precisa do servidor fica numa fila no aparelho
   e é enviado sozinho quando a conexão volta.
   ══════════════════════════════════════════════════════════════ */

const LS_CONTA_FILA = 'sir_conta_fila_v1';

function _mcUser() { return typeof sirUsuario === 'function' ? sirUsuario() : null; }
function _mcNome() {
  const u = _mcUser();
  let n = '';
  try { n = localStorage.getItem('sir_user_name') || ''; } catch (e) {}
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
  b.title = 'Meus dados — ver, alterar ou excluir';
  b.setAttribute('aria-label', `Meus dados de ${nome || 'usuário sem nome'}`);
}

/* ── Fila de pedidos ao servidor (offline first) ── */
function _mcFila() { try { return JSON.parse(localStorage.getItem(LS_CONTA_FILA) || '[]') || []; } catch (e) { return []; } }
function _mcFilaSalvar(f) { try { f.length ? localStorage.setItem(LS_CONTA_FILA, JSON.stringify(f)) : localStorage.removeItem(LS_CONTA_FILA); } catch (e) {} }
function _mcEnfileirar(rota, corpo) {
  const u = _mcUser(); if (!u) return;
  const f = _mcFila().filter(x => !(x.rota === rota && x.email === u.email));   /* vale só o pedido mais recente de cada tipo */
  f.push({ rota, corpo, email: u.email, at: Date.now() });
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
      } catch (e) {}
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
  } catch (e) {}
  return out.sort((a, b) => b.b - a.b);
}
const _mcKB = b => b > 1024 ? (b / 1024).toFixed(1).replace('.', ',') + ' KB' : b + ' B';

function abrirMeusDados() {
  let ov = document.getElementById('meus-dados-modal');
  if (!ov) {
    ov = document.createElement('div');
    ov.className = 'modal-overlay'; ov.id = 'meus-dados-modal';
    ov.addEventListener('click', fecharMeusDados);
    ov.addEventListener('keydown', e => { if (e.key === 'Escape') fecharMeusDados(); });
    document.body.appendChild(ov);
  }
  const u = _mcUser(), nome = _mcNome(), loc = _mcGuardados(), fila = _mcFila();
  const totalB = loc.reduce((a, x) => a + x.b, 0);
  const linha = (rot, val) => `<div class="md-row"><dt>${rot}</dt><dd>${val}</dd></div>`;
  ov.innerHTML = `<div class="modal-content md-box" role="dialog" aria-modal="true" aria-labelledby="md-tit" onclick="event.stopPropagation()">
    <div class="modal-header">
      <div class="modal-title" id="md-tit">Meus dados</div>
      <button class="modal-close-btn" onclick="fecharMeusDados()" aria-label="Fechar">&times;</button>
    </div>
    <div class="md-body">
      <section class="md-sec">
        <h3 class="md-h">Visualizar</h3>
        <dl class="md-dl">
          ${linha('Nome', _mcEsc(nome || '—'))}
          ${u ? linha('E-mail', _mcEsc(u.email || '—')) : ''}
          ${u ? linha('Nível', _mcEsc((typeof SIR_NIVEIS !== 'undefined' && SIR_NIVEIS[u.nivel]) || u.nivel || '—')) : linha('Acesso', 'Chave antiga (sem conta)')}
          ${u && Array.isArray(u.areas) && u.areas.length ? linha('Áreas', _mcEsc(u.areas.join(', '))) : ''}
          ${u && Array.isArray(u.ipsAtivos) ? linha('Redes', `${u.ipsAtivos.length || 1} de 2`) : ''}
          ${linha('Neste aparelho', `${loc.length} itens · ${_mcKB(totalB)}`)}
        </dl>
        <details class="md-det"><summary>Ver o que está guardado neste aparelho</summary>
          <ul class="md-lista">${loc.map(x => `<li><code>${_mcEsc(x.k)}</code><span>${_mcKB(x.b)}</span></li>`).join('') || '<li>Nada guardado</li>'}</ul>
        </details>
        ${typeof exportBackup === 'function' ? '<button type="button" class="md-btn" onclick="exportBackup()">Baixar cópia dos meus dados</button>' : ''}
      </section>

      <section class="md-sec">
        <h3 class="md-h">Alterar</h3>
        <label class="md-lbl" for="md-nome">Nome exibido (notas, eventos e cabeçalho)</label>
        <div class="md-inline">
          <input id="md-nome" class="md-inp" type="text" maxlength="60" autocomplete="name" value="${_mcEsc(nome)}">
          <button type="button" class="md-btn md-pri" onclick="salvarMeuNome()">Salvar</button>
        </div>
        <p class="md-nota">${u ? 'E-mail, nível e áreas são alterados por um Gestor ou acima.' : 'Entre com sua conta para guardar o nome também no servidor.'}</p>
      </section>

      <section class="md-sec md-perigo">
        <h3 class="md-h">Excluir</h3>
        <button type="button" class="md-btn md-del" onclick="apagarDadosAparelho()">Apagar dados deste aparelho</button>
        ${u ? '<button type="button" class="md-btn md-del" onclick="excluirMinhaConta()">Excluir minha conta</button>' : ''}
        <p class="md-nota">Apagar os dados do aparelho remove notas locais, preferências e cópias offline e encerra o acesso neste aparelho.</p>
      </section>
      ${fila.length ? `<p class="md-nota md-fila" role="status">${fila.length} pedido(s) aguardando envio ao servidor.</p>` : ''}
    </div>
  </div>`;
  ov.classList.add('active');
  setTimeout(() => ov.querySelector('#md-nome')?.focus(), 50);
  ov.querySelector('#md-nome')?.addEventListener('keydown', e => { if (e.key === 'Enter') salvarMeuNome(); });
}
function fecharMeusDados() { document.getElementById('meus-dados-modal')?.classList.remove('active'); }

function salvarMeuNome() {
  const v = (document.getElementById('md-nome')?.value || '').trim().replace(/\s+/g, ' ').slice(0, 60);
  if (v.length < 2) { _mcToast('Informe um nome com pelo menos 2 letras', 'error'); return; }
  try { localStorage.setItem('sir_user_name', v); } catch (e) {}
  const s = typeof sirSessao === 'function' ? sirSessao() : null;
  if (s && s.usuario) {
    s.usuario.nome = v;
    try { localStorage.setItem('sir_sess_v1', JSON.stringify(s)); } catch (e) {}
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
  } catch (e) {}
  try { indexedDB.databases && indexedDB.databases().then(dbs => dbs.forEach(d => /sir/i.test(d.name || '') && indexedDB.deleteDatabase(d.name))); } catch (e) {}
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
});
/* Nome mudou em outra aba/versão (principal ↔ backup) */
window.addEventListener('storage', e => { if (e.key === 'sir_user_name' || e.key === 'sir_sess_v1') renderHdrUser(); });
