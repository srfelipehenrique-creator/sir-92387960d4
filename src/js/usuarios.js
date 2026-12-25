/* ══════════════════════════════════════════════════════════════
   v104 · v130 — Usuários e acessos (Gestor para cima)
   Abas: Pendentes · Equipe · Convidar · Pré-autorizados (Gerência/Dev) · Registro
   Tudo passa pelo servidor (/auth/*), que confere o que cada nível pode fazer:
   - Gestor: aprova Apoio da área dele, convida Apoio, suspende/bane o Apoio da área.
   - Gestor Master (v130): aprova/convida/promove até Gestor nas áreas dele,
     suspende/bane e reativa Gestores e Apoio.
   - Gerência: até Gestor Master, em todas as áreas; pré-autoriza e-mails.
   - Desenvolvedor: tudo, em qualquer nível.
   Reativar quem foi suspenso ou banido: só Gestor Master, Gerência ou Desenvolvedor.
   v131 — aba "Gerenciar": hierarquia completa (agrupada por nível), com busca e
   filtros, para trocar o nível e as áreas de cada pessoa (Gestor Master para cima;
   o servidor confere tudo de novo).
   ══════════════════════════════════════════════════════════════ */

const _us = { aba: 'pend', dados: null, carregando: false, busca: '', fNivel: '', fArea: '', recadastro: null, ui: {}, mexeu: false };
const _US_NIVEIS = ['apoio', 'coprede', 'gestor', 'gmaster', 'gerencia', 'dev'];

function _usTodasAreas() {
  const out = [];
  if (typeof REGIONS !== 'undefined') for (const [rn, cfs] of Object.entries(REGIONS)) for (const cf of Object.keys(cfs)) out.push({ cf, rn, nome: ((typeof CF_NAMES !== 'undefined' && CF_NAMES[cf]) || '').replace(/ - RJ$/, '') });
  return out;
}
function _usAreasDisponiveis() {
  const eu = sirUsuario();
  const todas = _usTodasAreas();
  return eu && (eu.nivel === 'gestor' || (eu.nivel === 'gmaster' && (eu.areas || []).length)) ? todas.filter(a => (eu.areas || []).includes(a.cf)) : todas;
}
function _usNiveisPermitidos() {
  const max = _us.dados ? _us.dados.nivelMax : null;
  return max ? _US_NIVEIS.slice(0, _US_NIVEIS.indexOf(max) + 1) : [];
}
function _usQuando(ms) { return ms ? new Date(ms).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: '2-digit', hour: '2-digit', minute: '2-digit' }).replace(',', '') : '—'; }

async function _usApi(rota, corpo) {
  const s = sirSessao();
  if (!s) { sirSair('expirou'); throw new Error('sessão'); }
  const r = await fetch(SIR_PUSH_URL.replace(/\/+$/, '') + '/auth/' + rota, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token: s.token, ...corpo }) });
  let j = {}; try { j = await r.json(); } catch (e) { window._sirIgnora?.(e, 'usuarios:39'); }
  if (r.status === 401) { sirSair('expirou'); throw new Error('sessão'); }
  if (!r.ok) throw new Error(j.error === 'permissao' ? 'Seu nível de acesso não permite esta ação' : (j.error || 'Falha ' + r.status));
  return j;
}
const _usToast = (t, ok = true) => typeof showActionToast === 'function' && showActionToast(t, ok ? 'success' : 'error');

async function abrirUsuarios(aba) {
  if (!sirPode('usuarios')) { _usToast('Usuários e acessos está disponível só para o Desenvolvedor', false); return; }
  _us.busca = ''; _us.fNivel = ''; _us.fArea = ''; _us.ui = {}; _us.mexeu = false;
  if (aba === 'pend') { _us.aba = 'pend'; try { sessionStorage.setItem('sir_pend_visto', String(typeof _sirPend === 'number' ? _sirPend : 0)); } catch (e) { window._sirIgnora?.(e, 'usuarios:49'); } document.getElementById('pend-aviso')?.remove(); }
  if (aba === 'gerenciar' && _usGerencia()) _us.aba = 'gerenciar';
  const ov = _usJanela();
  ov.classList.add('active');
  await _usCarregar(true);
}
function fecharUsuarios() { document.getElementById('usuarios-modal')?.classList.remove('active'); }

/* v349: ao reabrir, mostra na hora a lista já lida e atualiza por trás. Se a pessoa já começou a mexer
   na tela, os dados novos ficam guardados e entram na próxima troca de aba (não apaga o que ela digitou). */
async function _usCarregar(abrindo) {
  const eu = (sirUsuario() || {}).email || '';
  if (_us.dono !== eu) { _us.dados = null; _us.dono = eu; }   /* outra conta neste aparelho: não mostra a lista da anterior */
  const tinha = !!_us.dados;   /* sem lista anterior, a tela é só o esqueleto: sempre redesenha */
  const seq = _us.seq = (_us.seq || 0) + 1;
  _us.carregando = true; _us.erro = ''; _usRender();
  let falha = '', novos = null;
  try { novos = await _usApi('usuarios', {}); } catch (e) { falha = e.message; }
  if (seq !== _us.seq) return;
  _us.carregando = false;
  if (novos) _us.dados = novos;
  else if (_us.dados && falha !== 'sessão') _usToast('Não consegui atualizar a lista. Mostrando a última leitura.', false);
  else { _us.dados = null; _us.erro = falha; }
  if (abrindo && tinha && _us.mexeu && _us.dados) { _usOcupado(); return; }
  _usRender();
}
function _usOcupado() { document.querySelector('#usuarios-modal .us-box')?.classList.toggle('us-atualizando', !!(_us.carregando && _us.dados)); }
const _usEsqueleto = () => `<div class="us-esq" role="status"><span class="sr-only">Carregando usuários…</span>${'<div class="us-esq-l" aria-hidden="true"><i class="sk"></i><span><i class="sk"></i><i class="sk"></i></span><i class="sk"></i><i class="sk"></i></div>'.repeat(7)}</div>`;

function _usJanela() {
  let ov = document.getElementById('usuarios-modal');
  if (ov) return ov;
  ov = document.createElement('div');
  ov.className = 'modal-overlay mpe-overlay'; ov.id = 'usuarios-modal';
  ov.innerHTML = `<div class="modal-content mpe-box us-box" role="dialog" aria-modal="true" aria-labelledby="us-tit" onclick="event.stopPropagation()">
    <div class="modal-header">
      <div><div class="modal-title" id="us-tit">Usuários e acessos</div><div class="mpe-sub" id="us-sub"></div></div>
      <button class="modal-close-btn" onclick="fecharUsuarios()" aria-label="Fechar">&times;</button>
    </div>
    <div class="us-abas" role="tablist" aria-label="Seções"></div>
    <div class="mpe-body us-corpo" aria-live="polite"></div>
  </div>`;
  ov.addEventListener('click', fecharUsuarios);
  ov.addEventListener('keydown', e => { if (e.key === 'Escape') fecharUsuarios(); });
  ov.querySelector('.us-abas').addEventListener('click', e => { const b = e.target.closest('[data-aba]'); if (b) { _us.aba = b.dataset.aba; _us.mexeu = false; _usRender(); ov.querySelector('.us-corpo').scrollTop = 0; } });
  ['input', 'click'].forEach(t => ov.querySelector('.us-corpo').addEventListener(t, () => { _us.mexeu = true; }, true));
  ov.querySelector('.us-corpo').addEventListener('click', _usAcao);
  /* v131: filtros da aba Gerenciar (sem redesenhar, para não perder o foco) e marca de "alterado" */
  ov.querySelector('.us-corpo').addEventListener('input', e => {
    if (e.target.closest('.us-filtros-r')) return;   /* filtros que o React já trata */
    if (e.target.closest('.us-filtros')) {
      if (e.target.id === 'us-g-busca') _us.busca = e.target.value;
      if (e.target.id === 'us-g-nivel') _us.fNivel = e.target.value;
      if (e.target.id === 'us-g-area') _us.fArea = e.target.value;
      _usFiltrar(); return;
    }
    const item = e.target.closest('.us-g-item');
    if (item) {
      item.classList.add('us-alterado');
      const sel = item.querySelector('[data-campo="nivel"]');
      if (sel) { item.querySelector('.us-g-areas').hidden = _usSemAreas(sel.value); item.querySelector('.us-g-origem').hidden = !['gestor', 'gmaster'].includes(sel.value); }
    }
  });
  document.body.appendChild(ov);
  return ov;
}

function _usSelNivel(atual, attrs = '') {
  return `<select class="mpe-input us-sel" ${attrs}>${_usNiveisPermitidos().map(n => `<option value="${n}"${n === atual ? ' selected' : ''}>${SIR_NIVEIS[n]}</option>`).join('')}</select>`;
}
function _usChipsAreas(marcadas, nome) {
  const disp = _usAreasDisponiveis();
  /* v131: agrupadas por região */
  const grupos = {};
  disp.forEach(a => { (grupos[a.rn] = grupos[a.rn] || []).push(a); });
  return `<div class="us-areas" data-areas="${nome}">${Object.entries(grupos).map(([rn, lst]) =>
    `<div class="us-areas-grupo" role="group" aria-label="${escapeHtml(rn)}"><span class="us-areas-rn">${escapeHtml(rn)}</span>${lst.map(a =>
      `<label class="us-area"><input type="checkbox" value="${a.cf}"${(marcadas || []).includes(a.cf) ? ' checked' : ''}>${a.cf}</label>`).join('')}</div>`).join('')}</div>`;
}
/* Quem enxerga Gerenciar, Pré-autorizados e Registro: Gerência para cima */
const _usGerencia = () => ['gerencia', 'dev'].includes((sirUsuario() || {}).nivel);
const _usSemAreas = n => n === 'gerencia' || n === 'dev';
const _usAreasMarcadas = el => [...el.querySelectorAll('input:checked')].map(i => i.value);

function _usRender() {
  const ov = document.getElementById('usuarios-modal');
  if (!ov) return;
  _usOcupado();
  const eu = sirUsuario() || {};
  const d = _us.dados;
  const vêTudo = eu.nivel === 'dev' || eu.nivel === 'gerencia';
  ov.querySelector('#us-sub').textContent = `Você: ${eu.nome || ''} · ${SIR_NIVEIS[eu.nivel] || ''}${(eu.nivel === 'gestor' || eu.nivel === 'gmaster') && (eu.areas || []).length ? ' · áreas ' + eu.areas.join(', ') : ''}`;
  const pend = d ? d.usuarios.filter(u => u.status === 'pendente') : [];
  const ehGerencia = _usGerencia();
  if (['gerenciar', 'pre', 'registro'].includes(_us.aba) && !ehGerencia) _us.aba = 'pend';
  const abas = [['pend', `Pendentes${pend.length ? ' (' + pend.length + ')' : ''}`], ['equipe', vêTudo ? 'Todos' : 'Minha equipe'],
    ...(ehGerencia ? [['gerenciar', 'Gerenciar']] : []), ['convidar', 'Convidar'],
    ...(ehGerencia ? [['pre', 'Pré-autorizados'], ['registro', 'Registro']] : [])];   /* Gerenciar, Pré-autorizados e Registro: Gerência para cima */
  if (typeof SIR_RECURSOS !== 'undefined' && SIR_RECURSOS && window.SirReact && typeof window.SirReact.montarUsuarios === 'function') {
    /* v305 (parte 13d da migração React): abas e conteúdo pelo React; as ações continuam em _usAcao */
    window.SirReact.montarUsuarios({ abas: ov.querySelector('.us-abas'), corpo: ov.querySelector('.us-corpo') }, {
      rev: (_usRender._rev = (_usRender._rev || 0) + 1), abas, aba: _us.aba, carregando: _us.carregando, erro: _us.erro, d, pend, eu, ehGerencia,
      recad: _us.recadastro, ui: _us.ui, busca: _us.busca, fNivel: _us.fNivel, fArea: _us.fArea,
      x: { NIVEIS: SIR_NIVEIS, ORDEM: _US_NIVEIS, quando: _usQuando, semAreas: _usSemAreas, niveisPermitidos: _usNiveisPermitidos(), areasDisponiveis: _usAreasDisponiveis() } });
    if (_us.aba === 'gerenciar' && ehGerencia && d) _usFiltrar();
    return;
  }
  if (typeof SIR_RECURSOS !== 'undefined' && SIR_RECURSOS && window.SirLazy && !_usRender._pedido) {
    _usRender._pedido = true;
    window.SirLazy.loadJs('js/react-ilhas.js').then(() => { if (document.getElementById('usuarios-modal')?.classList.contains('active')) _usRender(); }).catch(() => { _usRender._falhou = true; _usRender(); });
  }
  ov.querySelector('.us-abas').innerHTML = abas.map(([k, t]) => `<button type="button" role="tab" data-aba="${k}" aria-selected="${_us.aba === k}">${t}</button>`).join('');
  const c = ov.querySelector('.us-corpo');
  if ((_us.carregando && !d) || (_usRender._pedido && !_usRender._falhou)) { c.innerHTML = _usEsqueleto(); return; }   /* o desenho simples abaixo só aparece se o React não carregar */
  if (!d) { c.innerHTML = `<div class="mt-aviso">${escapeHtml(_us.erro || 'Não foi possível carregar')}</div><button type="button" class="mpe-btn" data-act="recarregar">Tentar de novo</button>`; return; }

  if (_us.aba === 'pend') {
    c.innerHTML = pend.length ? pend.map(u => `<div class="us-item" data-email="${escapeHtml(u.email)}">
        <div class="us-linha"><b>${escapeHtml(u.nome)}</b><span class="us-mail">${escapeHtml(u.email)}</span><span class="us-quando">pediu em ${_usQuando(u.criado)} · área de origem ${escapeHtml((u.areas || []).join(', ') || '—')}</span></div>
        ${u.podeAprovar ? `<div class="us-linha us-form">
          <label>Nível ${_usSelNivel(u.nivel, 'data-campo="nivel"')}</label>
        </div>
        <div class="us-rot">Áreas</div>${_usChipsAreas(u.areas, 'pend')}
        <div class="mpe-acoes"><span class="mpe-esp"></span>
          <button type="button" class="mpe-btn mpe-del" data-act="recusar">Recusar</button>
          <button type="button" class="mpe-btn mpe-btn-pri" data-act="aprovar">Aprovar</button></div>`
        : `<div class="mpe-dica">Área de origem: ${escapeHtml((u.areas || []).join(', ') || '—')} · qualquer gestor (ou acima) pode aprovar</div>`}
      </div>`).join('') : '<div class="mpe-dica">Nenhum cadastro aguardando aprovação.</div>';
    return;
  }
  if (_us.aba === 'equipe') {
    const lista = d.usuarios.filter(u => u.status !== 'pendente').sort((a, b) => _US_NIVEIS.indexOf(b.nivel) - _US_NIVEIS.indexOf(a.nivel) || a.nome.localeCompare(b.nome));
    const tag = u => u.status === 'banido' ? '<span class="us-tag-ban">Banido</span>' : (u.status === 'suspenso' || u.status === 'bloqueado') ? '<span class="us-tag-bloq">Suspenso</span>' : '';
    const restrito = u => u.status === 'banido' || u.status === 'suspenso' || u.status === 'bloqueado';
    const recad = _us.recadastro ? `<div class="us-item us-recad" data-email="${escapeHtml(_us.recadastro.email)}">
        <div class="mpe-dica">Cadastro de <b>${escapeHtml(_us.recadastro.email)}</b> zerado (${escapeHtml(SIR_NIVEIS[_us.recadastro.nivel] || _us.recadastro.nivel)}). Envie este link de recadastro (vale até ${_usQuando(_us.recadastro.validade)}, uso único):</div>
        <div class="us-link"><input class="mpe-input" readonly value="${escapeHtml(_us.recadastro.link)}" aria-label="Link de recadastro"><button type="button" class="mpe-btn mpe-btn-pri" data-act="copiar-recad">Copiar link</button><button type="button" class="mpe-btn" data-act="fechar-recad">Fechar</button></div>
      </div>` : '';
    c.innerHTML = recad + (lista.map(u => `<div class="us-item${restrito(u) ? ' us-bloq' : ''}" data-email="${escapeHtml(u.email)}">
        <div class="us-linha"><b>${escapeHtml(u.nome)}</b><span class="menu-conta-nivel nivel-${escapeHtml(u.nivel)}">${SIR_NIVEIS[u.nivel] || escapeHtml(u.nivel)}</span>${tag(u)}
          <span class="us-mail">${escapeHtml(u.email)}</span></div>
        <div class="us-linha us-meta">Áreas: ${escapeHtml((u.areas || []).join(', ') || (u.nivel === 'dev' || u.nivel === 'gerencia' ? 'todas' : '—'))} · último acesso ${_usQuando(u.ultimoAcesso)}${(u.ipsAtivos || []).length ? ' · conectado em ' + escapeHtml(u.ipsAtivos.join(', ')) : ''}${u.aprovadoPor ? ' · aprovado por ' + escapeHtml(u.aprovadoPor) : ''}</div>
        ${u.restricao ? `<div class="us-linha us-meta">${u.restricao.tipo === 'banido' ? 'Banido' : 'Suspenso'} por ${escapeHtml(u.restricao.por)} em ${_usQuando(u.restricao.at)}${u.restricao.motivo ? ' · motivo: ' + escapeHtml(u.restricao.motivo) : ''}</div>` : ''}
        ${u.podeGerir || u.podeRestringir || u.podeReativar || u.podeReset2fa || u.podeZerarCadastro ? `<details class="us-gerir"><summary>Alterar</summary>
          ${u.podeGerir ? `<div class="mpe-acoes"><button type="button" class="mpe-btn" data-act="ir-gerenciar">Alterar nível e áreas</button><span class="mpe-esp"></span></div>` : ''}
          ${u.podeRestringir && !restrito(u) ? `<label class="us-rot">Motivo (fica no registro)<input class="mpe-input us-motivo" data-campo="motivo" maxlength="200" autocomplete="off"></label>
          <div class="mpe-acoes"><button type="button" class="mpe-btn mpe-del" data-act="suspender">Suspender</button>
            <button type="button" class="mpe-btn mpe-del" data-act="banir">Banir</button><span class="mpe-esp"></span></div>` : ''}
          ${u.podeRestringir && u.status === 'suspenso' ? `<div class="mpe-acoes"><button type="button" class="mpe-btn mpe-del" data-act="banir">Banir</button><span class="mpe-esp"></span></div>` : ''}
          ${u.podeReativar ? `<div class="mpe-acoes"><span class="mpe-esp"></span><button type="button" class="mpe-btn mpe-btn-pri" data-act="reativar">Reativar acesso</button></div>`
            : restrito(u) ? '<div class="mpe-dica">Reativar depende do Gestor Master, da Gerência ou do Desenvolvedor.</div>' : ''}
          ${u.podeReset2fa ? `<div class="mpe-dica">Perdeu o celular do autenticador e não tem códigos de recuperação? Confirme a identidade da pessoa (pessoalmente ou por ligação) antes de liberar.</div>
          <div class="mpe-acoes"><button type="button" class="mpe-btn" data-act="reset-2fa">Liberar troca do autenticador</button><span class="mpe-esp"></span></div>
          <div class="us-r2fa" aria-live="polite"></div>` : ''}
          ${u.podeZerarCadastro ? `<div class="mpe-dica">Esqueceu a senha e perdeu o autenticador? Zerar o cadastro apaga o acesso antigo (sem banir), limpa bloqueios e gera um link de recadastro mantendo o mesmo nível e áreas.</div>
          <div class="mpe-acoes"><button type="button" class="mpe-btn mpe-del" data-act="zerar-cadastro">Zerar cadastro (refazer acesso)</button><span class="mpe-esp"></span></div>` : ''}
        </details>` : ''}
      </div>`).join('') || '<div class="mpe-dica">Ninguém por aqui ainda.</div>');
    return;
  }
  if (_us.aba === 'gerenciar' && ehGerencia) {
    const ordem = _US_NIVEIS.slice().reverse();
    const lista = d.usuarios.filter(u => u.status !== 'pendente');
    const areasEmUso = [...new Set(lista.flatMap(u => u.areas || []))].sort();
    const grupos = ordem.map(n => [n, lista.filter(u => u.nivel === n).sort((a, b) => a.nome.localeCompare(b.nome))]).filter(([, l]) => l.length);
    const item = u => {
      const busca = `${u.nome} ${u.email} ${(u.areas || []).join(' ')}`.toLowerCase();
      return `<div class="us-item us-g-item${u.status !== 'ativo' ? ' us-bloq' : ''}" data-email="${escapeHtml(u.email)}" data-busca="${escapeHtml(busca)}" data-nivel="${escapeHtml(u.nivel)}" data-areas-lista="${escapeHtml((u.areas || []).join(','))}">
        <div class="us-linha"><b>${escapeHtml(u.nome)}</b>${u.status !== 'ativo' ? `<span class="us-tag-bloq">${u.status === 'banido' ? 'Banido' : 'Suspenso'}</span>` : ''}<span class="us-mail">${escapeHtml(u.email)}</span></div>
        ${u.podeGerir ? `<div class="us-g-form">
            <label class="us-g-nivel">Nível ${_usSelNivel(u.nivel, 'data-campo="nivel"')}</label>
            <details class="us-g-areas"${_usSemAreas(u.nivel) ? ' hidden' : ''}><summary>Áreas: ${escapeHtml((u.areas || []).join(', ') || 'nenhuma')}</summary>${_usChipsAreas(u.areas, 'g')}</details>
            <label class="us-g-nivel us-g-origem"${['gestor', 'gmaster'].includes(u.nivel) ? '' : ' hidden'}>Área de origem <select class="mpe-input us-sel" data-campo="origem"><option value="">Sem área de origem</option>${_usTodasAreas().map(a => `<option value="${a.cf}"${a.cf === u.areaOrigem ? ' selected' : ''}>${a.cf}${a.nome ? ' · ' + escapeHtml(a.nome) : ''}</option>`).join('')}</select></label>
            <button type="button" class="mpe-btn mpe-btn-pri us-g-salvar" data-act="salvar">Salvar</button>
          </div>`
        : `<div class="us-linha us-meta">${escapeHtml(SIR_NIVEIS[u.nivel] || u.nivel)} · áreas ${escapeHtml((u.areas || []).join(', ') || (_usSemAreas(u.nivel) ? 'todas' : '—'))}${u.email === eu.email ? ' · você' : ' · acima do seu nível'}</div>`}
      </div>`;
    };
    c.innerHTML = `<div class="us-filtros">
        <label class="us-filtro-busca"><span class="sr-only">Buscar</span><input id="us-g-busca" class="mpe-input" type="search" placeholder="Buscar nome, e-mail ou área" autocomplete="off" value="${escapeHtml(_us.busca)}"></label>
        <label><span class="sr-only">Nível</span><select id="us-g-nivel" class="mpe-input us-sel"><option value="">Todos os níveis</option>${ordem.map(n => `<option value="${n}"${_us.fNivel === n ? ' selected' : ''}>${SIR_NIVEIS[n]}</option>`).join('')}</select></label>
        <label><span class="sr-only">Área</span><select id="us-g-area" class="mpe-input us-sel"><option value="">Todas as áreas</option>${areasEmUso.map(a => `<option value="${escapeHtml(a)}"${_us.fArea === a ? ' selected' : ''}>${escapeHtml(a)}</option>`).join('')}</select></label>
      </div>
      <div class="mpe-dica">Hierarquia: Desenvolvedor › Gerência › Gestor Master › Gestor › Cop Rede › Apoio técnico. Você só altera quem está abaixo do seu nível${eu.nivel === 'gmaster' && (eu.areas || []).length ? ', nas suas áreas' : ''}. Gerência e Desenvolvedor veem todas as áreas.</div>
      ${grupos.map(([n, l]) => `<section class="us-g-grupo" data-grupo="${n}"><h4 class="us-g-tit"><span class="menu-conta-nivel nivel-${n}">${SIR_NIVEIS[n]}</span><span class="us-g-n">${l.length}</span></h4>${l.map(item).join('')}</section>`).join('')}
      <div class="mpe-dica" id="us-g-vazio" hidden>Ninguém encontrado com esses filtros.</div>`;
    _usFiltrar();
    return;
  }
  if (_us.aba === 'convidar') {
    c.innerHTML = `<div class="us-item">
      <div class="mpe-dica">O convite é um link de uso único, válido por 48 h. Quem abrir já entra com o nível e as áreas escolhidos aqui (sem precisar de aprovação), depois de ativar o autenticador.</div>
      <div class="mt-grid"><label class="mt-campo"><span>Nível</span>${_usSelNivel('apoio', 'id="us-conv-nivel"')}</label>
        <label class="mt-campo"><span>E-mail (opcional — trava o convite neste e-mail)</span><input id="us-conv-email" class="mpe-input" type="email" autocomplete="off"></label></div>
      <div class="us-rot">Áreas</div>${_usChipsAreas(eu.nivel === 'gestor' ? eu.areas : [], 'conv')}
      <div class="mpe-acoes"><span class="mpe-esp"></span><button type="button" class="mpe-btn mpe-btn-pri" data-act="convidar">Gerar link de convite</button></div>
      <div id="us-conv-link"></div></div>`;
    return;
  }
  if (_us.aba === 'pre' && ehGerencia) {
    c.innerHTML = `<div class="us-item">
      <div class="mpe-dica">E-mails pré-autorizados como Apoio técnico, Cop Rede ou Gestor entram direto, já com o nível e as áreas reservados aqui, assim que a pessoa se cadastra e ativa o autenticador (não passam por Pendentes). Quem já estava em Pendentes com um e-mail desta lista é liberado na hora. Gestor Master, Gerência e Desenvolvedor reservados ainda passam por Pendentes, por segurança.</div>
      <div class="mt-grid"><label class="mt-campo"><span>E-mail</span><input id="us-pre-email" class="mpe-input" type="email" autocomplete="off"></label>
        <label class="mt-campo"><span>Nível</span>${_usSelNivel(eu.nivel === 'gestor' ? 'apoio' : 'gestor', 'id="us-pre-nivel"')}</label></div>
      <div class="us-rot">Áreas</div>${_usChipsAreas(eu.nivel === 'gestor' ? eu.areas : [], 'pre')}
      <div class="mpe-acoes"><span class="mpe-esp"></span><button type="button" class="mpe-btn mpe-btn-pri" data-act="pre">Pré-autorizar</button></div></div>
      ${(d.preAutorizados || []).map(p => `<div class="us-item" data-email="${escapeHtml(p.email)}"><div class="us-linha"><b>${escapeHtml(p.email)}</b><span class="menu-conta-nivel nivel-${p.nivel}">${SIR_NIVEIS[p.nivel]}</span>
        <span class="us-meta">${escapeHtml((p.areas || []).join(', '))} · por ${escapeHtml(p.por)}</span><span class="mpe-esp"></span><button type="button" class="mpe-btn mpe-del" data-act="remover-pre">Remover</button></div></div>`).join('')}`;
    return;
  }
  if (_us.aba === 'registro' && ehGerencia) {
    c.innerHTML = (d.registro || []).length ? `<table class="us-reg"><thead><tr><th>Quando</th><th>Quem</th><th>Ação</th><th>Alvo</th></tr></thead><tbody>${d.registro.map(r => `<tr><td>${_usQuando(r.at)}</td><td>${escapeHtml(r.quem)}</td><td>${escapeHtml(r.acao)}${r.extra ? ' · ' + escapeHtml(r.extra) : ''}</td><td>${escapeHtml(r.alvo)}</td></tr>`).join('')}</tbody></table>` : '<div class="mpe-dica">Sem registros ainda.</div>';
  }
}

function _usFiltrar() {
  const c = document.querySelector('#usuarios-modal .us-corpo'); if (!c) return;
  const q = (_us.busca || '').trim().toLowerCase();
  const nv = (c.querySelector('#us-g-nivel') || {}).value || '', ar = (c.querySelector('#us-g-area') || {}).value || '';
  let vis = 0;
  c.querySelectorAll('.us-g-grupo').forEach(g => {
    let n = 0;
    g.querySelectorAll('.us-g-item').forEach(it => {
      const ok = (!q || it.dataset.busca.includes(q)) && (!nv || it.dataset.nivel === nv) && (!ar || _usSemAreas(it.dataset.nivel) || it.dataset.areasLista.split(',').includes(ar));
      it.hidden = !ok; if (ok) n++;
    });
    g.hidden = !n; vis += n;
    const cont = g.querySelector('.us-g-n'); if (cont) cont.textContent = n;
  });
  const v = c.querySelector('#us-g-vazio'); if (v) v.hidden = !!vis;
}

async function _usAcao(e) {
  const b = e.target.closest('[data-act]');
  if (!b) return;
  const act = b.dataset.act, item = b.closest('[data-email]'), email = item ? item.dataset.email : '';
  const box = b.closest('.us-item');
  const nivel = () => (box.querySelector('[data-campo="nivel"]') || {}).value;
  const areas = () => _usAreasMarcadas(box.querySelector('[data-areas]') || document.createElement('div'));
  b.disabled = true;
  try {
    if (act === 'recarregar') return await _usCarregar();
    if (act === 'aprovar') { await _usApi('aprovar', { email, nivel: nivel(), areas: areas() }); _usToast('Acesso aprovado'); }
    else if (act === 'recusar') { if (!confirm(`Recusar o cadastro de ${email}?`)) return; await _usApi('recusar', { email }); _usToast('Cadastro recusado'); }
    else if (act === 'ir-gerenciar') { _us.aba = 'gerenciar'; _us.busca = email; _usRender(); document.getElementById('us-g-busca')?.focus(); return; }
    else if (act === 'salvar') {
      const u = (_us.dados.usuarios || []).find(x => x.email === email) || {};
      const nv = nivel(); let org = ['gestor', 'gmaster'].includes(nv) ? (box.querySelector('[data-campo="origem"]') || {}).value : undefined;
      const ars = _usSemAreas(nv) ? [] : areas();
      if (org && (ars.length || nv === 'gestor') && !ars.includes(org)) {
        if (org === u.areaOrigem) org = '';   /* tirou a área antiga sem escolher outra origem: não traz a antiga de volta */
        else ars.unshift(org);
      }
      if (!_usSemAreas(nv) && !ars.length && !confirm(`${u.nome || email} vai ficar sem nenhuma área e não verá chamados. Continuar?`)) return;
      if (nv !== u.nivel && !confirm(`Mudar ${u.nome || email} de ${SIR_NIVEIS[u.nivel] || u.nivel} para ${SIR_NIVEIS[nv] || nv}?`)) return;
      await _usApi('alterar', { email, nivel: nv, areas: ars, areaOrigem: org });
      _usToast(`${u.nome || 'Usuário'}: ${SIR_NIVEIS[nv] || nv}${ars.length ? ' · ' + ars.join(', ') : ''}${org ? ' · origem ' + org : ''}`);
    }
    else if (act === 'suspender' || act === 'banir' || act === 'reativar') {
      const txt = { suspender: `Suspender o acesso de ${email}? A pessoa sai na hora e só volta se um Gestor Master, a Gerência ou o Desenvolvedor reativar.`,
        banir: `BANIR ${email}? O acesso é encerrado e o e-mail não pode se cadastrar de novo. Só um Gestor Master, a Gerência ou o Desenvolvedor pode reativar.`,
        reativar: `Reativar o acesso de ${email}?` }[act];
      if (!confirm(txt)) return;
      const motivo = ((box.querySelector('[data-campo="motivo"]') || {}).value || '').trim();
      await _usApi('situacao', { email, acao: act, motivo });
      _usToast({ suspender: 'Acesso suspenso', banir: 'Acesso banido', reativar: 'Acesso reativado' }[act]);
    }
    else if (act === 'reset-2fa') {   /* v214: código de troca de uso único (30 min) */
      if (!confirm(`Liberar a troca do autenticador de ${email}?\n\nSó faça isso depois de confirmar que é a própria pessoa. Ela vai precisar da senha dela e do código que vai aparecer aqui. Por 24 h depois da troca ela fica sem ações de administração, e os códigos de recuperação antigos dela deixam de valer.`)) return;
      const codigo = (prompt('Para liberar, digite o código de 6 dígitos do SEU app autenticador:') || '').replace(/\D/g, '');
      if (codigo.length !== 6) { _usToast('Liberação cancelada: informe o código de 6 dígitos', false); return; }
      const motivo = ((box.querySelector('[data-campo="motivo"]') || {}).value || '').trim();
      const j = await _usApi('reset-2fa', { email, motivo, codigo });
      box.querySelector('.us-r2fa').innerHTML = `<div class="us-link"><input class="mpe-input" readonly value="${escapeHtml(j.codigo)}" aria-label="Código de troca do autenticador"><button type="button" class="mpe-btn mpe-btn-pri" data-act="copiar-r2fa">Copiar</button></div>
        <div class="mpe-dica">Entregue só à própria pessoa. Na tela de entrada ela usa "Troquei ou perdi o celular do autenticador". Vale até ${_usQuando(j.validade)}, uma vez só.</div>`;
      _usToast('Troca liberada — código gerado');
      return;
    }
    else if (act === 'copiar-r2fa') {
      const inp = box.querySelector('.us-r2fa input');
      try { await navigator.clipboard.writeText(inp.value); _usToast('Código copiado'); } catch (err) { inp.select(); }
      return;
    }
    else if (act === 'zerar-cadastro') {   /* v229: apaga conta antiga sem banir + gera link de recadastro */
      const u = (_us.dados && _us.dados.usuarios || []).find(x => x.email === email) || {};
      const nivLbl = SIR_NIVEIS[u.nivel] || u.nivel || '';
      if (!confirm(`Zerar o cadastro de ${u.nome || email} (${email})?\n\nA conta atual será removida (sem banir), sessões e bloqueios serão limpos, e você receberá um link de uso único (48 h) para a pessoa refazer senha e autenticador mantendo o nível (${nivLbl}) e áreas.`)) return;
      const codigo = (prompt('Para zerar o cadastro, digite o código de 6 dígitos do SEU app autenticador:') || '').replace(/\D/g, '');
      if (codigo.length !== 6) { _usToast('Ação cancelada: informe o código de 6 dígitos', false); return; }
      const motivo = ((box.querySelector('[data-campo="motivo"]') || {}).value || '').trim();
      const j = await _usApi('zerar-cadastro', { email, motivo, codigo });
      const link = new URL('pages/login.html?convite=' + encodeURIComponent(j.convite), location.href).href;
      _us.recadastro = { email, link, validade: j.validade, nivel: j.nivel };
      _usToast('Cadastro zerado — envie o link de recadastro');
    }
    else if (act === 'copiar-recad') {
      const inp = box.querySelector('input');
      try { await navigator.clipboard.writeText(inp.value); _usToast('Link de recadastro copiado'); } catch (err) { inp.select(); }
      return;
    }
    else if (act === 'fechar-recad') {
      _us.recadastro = null;
      _usRender();
      return;
    }
    else if (act === 'convidar') {
      const j = await _usApi('convidar', { nivel: document.getElementById('us-conv-nivel').value, email: document.getElementById('us-conv-email').value.trim() || undefined, areas: areas() });
      const link = new URL('pages/login.html?convite=' + encodeURIComponent(j.codigo), location.href).href;
      document.getElementById('us-conv-link').innerHTML = `<div class="us-link"><input class="mpe-input" readonly value="${escapeHtml(link)}" aria-label="Link do convite"><button type="button" class="mpe-btn mpe-btn-pri" data-act="copiar-link">Copiar</button></div>
        <div class="mpe-dica">Vale até ${_usQuando(j.validade)} e só pode ser usado uma vez.</div>`;
      return;
    }
    else if (act === 'copiar-link') {
      const inp = box.querySelector('.us-link input');
      try { await navigator.clipboard.writeText(inp.value); _usToast('Link copiado — envie para a pessoa'); } catch (err) { inp.select(); }
      return;
    }
    else if (act === 'pre') { await _usApi('pre-autorizar', { email: document.getElementById('us-pre-email').value.trim(), nivel: document.getElementById('us-pre-nivel').value, areas: areas() }); _usToast('E-mail pré-autorizado'); }
    else if (act === 'remover-pre') { await _usApi('remover-pre', { email }); _usToast('Pré-autorização removida'); }
    await _usCarregar();
    if ((act === 'aprovar' || act === 'recusar') && _us.dados && typeof sirAvisoPendentes === 'function') sirAvisoPendentes(_us.dados.usuarios.filter(u => u.podeAprovar).length);
  } catch (err) { if (err.message !== 'sessão') _usToast(err.message, false); }
  finally { b.disabled = false; }
}
