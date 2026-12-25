/* ══════════════════════════════════════════════════════════════
   Meu coletor — de onde vêm os dados do painel
   - Abre pelo aviso de "dados parados", por Configurações → Dados
     ou tocando em "Fonte: …" no rodapé.
   - No topo, em uma frase: o painel está recebendo dados ou não.
   - Em um computador Windows: 3 passos para ligar o coletor
     (baixar → abrir → digitar o login do SIR). A própria janela
     avisa quando o primeiro envio chega.
   - No celular: só mostra a situação (o coletor roda no computador).
   ══════════════════════════════════════════════════════════════ */

function _colUrl() { return typeof _pushUrl === 'function' ? _pushUrl() : ''; }
function _colKey() { return typeof _pushKey === 'function' ? _pushKey() : ''; }
const _colIsWindows = /Windows/i.test(navigator.userAgent || '');
const _colIsMobile = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || '');
let _colWaiting = 0, _colTimer = null, _colWasActive = false, _colPrevFocus = null;
let _colDevStatus = null, _colDevPoll = null, _colDevLastFetch = 0, _colDevPopPrevFocus = null;

function _colEsc(s) { return String(s || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]); }

/* v321: o coletor Windows (que tem prioridade no servidor) continua só com o Desenvolvedor;
   Gestor, Gestor Master e Gerência baixam a extensão, com o próprio login do SIR */
const _colEhDev = () => typeof sirPode === 'function' && sirPode('tecnico');

function _colClassifySource(coletor) {
  if (!coletor || !coletor.ativo) {
    return {
      kind: 'off',
      code: 'OFF',
      title: 'Coletor parado',
      desc: 'Nenhum coletor está enviando dados agora.',
      who: coletor && coletor.por ? String(coletor.por) : '',
      isOther: false
    };
  }
  const por = String(coletor.por || '').trim();
  if (/^extens[aã]o\s+sir/i.test(por)) {
    const m = por.match(/\(([^)]+)\)/);
    const nome = m && m[1] ? m[1].trim() : '';
    return {
      kind: 'other',
      code: 'EXT',
      title: 'Outra pessoa alimentando a base',
      desc: nome ? `Alimentado por ${nome} via Extensão SIR.` : 'Outra pessoa está alimentando via Extensão SIR.',
      who: por,
      isOther: true
    };
  }
  return {
    kind: 'own',
    code: 'COL',
    title: _colEhDev() ? 'Seu coletor alimentando a base' : 'Coletor principal alimentando a base',
    desc: _colEhDev() ? 'Alimentado pelo seu coletor local.' : 'Alimentado pelo coletor principal do painel.',
    who: por || 'Coletor Windows',
    isOther: false
  };
}

function _colModal() {
  let ov = document.getElementById('coletor-modal');
  if (ov) return ov;
  ov = document.createElement('div');
  ov.className = 'modal-overlay';
  ov.id = 'coletor-modal';
  ov.addEventListener('click', closeColetor);
  const extensaoBox = `
        <div class="col-ext-box" id="col-ext-box">
          <div class="col-ext-head">
            <div>
              <div class="col-step-t">Extensão do Navegador (Chrome / Edge)</div>
              <div class="col-step-d">Quer que outra pessoa atualize o painel no seu lugar? Envie esta extensão: ela entra apenas com o <b>próprio login e senha do SIR</b> (sem digitar chave de acesso).</div>
            </div>
            <span class="col-ext-badge">Só login do SIR</span>
          </div>
          <div class="col-actions">
            <button type="button" class="col-btn col-btn-ext" id="col-ext-zip">Baixar Extensão (.zip)</button>
          </div>
          <ol class="col-ext-steps">
            <li>Envie o <b>.zip</b> baixado para a pessoa extrair em uma pasta fixa.</li>
            <li>No Chrome (<code>chrome://extensions</code>) ou Edge (<code>edge://extensions</code>), ative <b>Modo do desenvolvedor</b> e clique em <b>Carregar sem compactação</b>.</li>
            <li>Ela abre a extensão, digita apenas o próprio login do SIR (ou usa sessão já aberta) e clica em <b>Ligar Coletor</b>.</li>
          </ol>
          <div class="col-note" id="col-ext-note" aria-live="polite"></div>
        </div>`;
  const passos = `
        <div class="col-intro">Para o painel receber dados, um <b>computador com Windows na rede da Claro (cabo da intranet ou VPN)</b> precisa ficar com o coletor aberto. Ele lê as RAL e REC do SIR com o seu login e envia para o painel a cada 2 minutos. Com ele ligado, o painel funciona no computador e no celular, em qualquer rede.</div>
        <div class="col-step" id="col-step-1">
          <div class="col-num">1</div>
          <div class="col-step-bd">
            <div class="col-step-t">Baixe o coletor</div>
            <div class="col-actions">
              <button type="button" class="col-btn col-btn-primary" id="col-win">Baixar coletor</button>
            </div>
            <div class="col-step-d">Se o navegador avisar que o arquivo pode ser perigoso, escolha <b>Manter</b>. <a href="#" class="col-alt" id="col-win-zip">Não deixou baixar? Tente em .zip</a></div>
            <div class="col-note" id="col-note" aria-live="polite"></div>
          </div>
        </div>
        <div class="col-step" id="col-step-2">
          <div class="col-num">2</div>
          <div class="col-step-bd">
            <div class="col-step-t">Abra o arquivo baixado</div>
            <div class="col-step-d">Na pasta <b>Downloads</b>, dê <b>dois cliques</b> em <b>Coletor SIR</b>. Se aparecer a tela azul “O Windows protegeu o computador”, clique em <b>Mais informações</b> e depois em <b>Executar assim mesmo</b>.</div>
          </div>
        </div>
        <div class="col-step" id="col-step-3">
          <div class="col-num">3</div>
          <div class="col-step-bd">
            <div class="col-step-t">Digite o seu login do SIR</div>
            <div class="col-step-d">Na janela preta que abriu, digite o <b>usuário</b>, aperte Enter, digite a <b>senha</b> (ela não aparece na tela) e aperte Enter. <b>Deixe a janela aberta</b> — pode minimizar.</div>
          </div>
        </div>
        <div class="col-wait" id="col-wait" aria-live="polite" hidden></div>
        <div class="col-after"><b>Nos próximos dias:</b> com o computador na rede da Claro (cabo ou VPN), dê dois cliques no ícone <b>Coletor SIR</b> que foi criado na Área de Trabalho. Não precisa baixar nem digitar o login de novo. Com a janela fechada ou o computador desligado, o painel para de atualizar.</div>`;
  const desktopOutro = `
        <div class="col-intro">Você pode ligar o coletor pelo computador Windows da rede da Claro ou usar a extensão do navegador abaixo (Chrome / Edge).</div>
        <div class="col-wait" id="col-wait" aria-live="polite" hidden></div>`;
  const celular = `
        <div class="col-intro">O coletor é ligado em um <b>computador na rede da Claro (cabo da intranet ou VPN)</b> — pelo coletor Windows ou pela extensão do Chrome/Edge. Abra este painel no computador em <b>Configurações → Dados → Meu coletor</b>. Depois disso, o celular recebe os dados sozinho, em qualquer rede.</div>`;
  const comWindows = _colIsWindows && _colEhDev();
  const corpoDesk = comWindows ? (passos + extensaoBox) : (desktopOutro + extensaoBox);
  if (typeof SIR_RECURSOS !== 'undefined' && SIR_RECURSOS && window.SirReact && typeof window.SirReact.montarColetor === 'function')
    window.SirReact.montarColetor(ov, { celular: !!_colIsMobile, windows: comWindows });   /* v309 (parte 13g) */
  else ov.innerHTML = `
    <div class="modal-content coletor-modal-content" role="dialog" aria-modal="true" aria-labelledby="col-modal-title">
      <div class="modal-header">
        <div class="modal-title" id="col-modal-title">Meu coletor</div>
        <div class="modal-tools"><button type="button" class="modal-close-btn" id="col-close-btn" aria-label="Fechar">&times;</button></div>
      </div>
      <div class="coletor-body">
        <div class="col-status" id="col-status">Consultando…</div>
        ${_colIsMobile ? celular : corpoDesk}
      </div>
    </div>`;
  document.body.appendChild(ov);
  if (!_colEhDev()) {   /* textos para quem baixa a extensão para o próprio uso (a janela é desenhada uma vez só) */
    const txt = (sel, h) => { const e = ov.querySelector(sel); if (e) e.innerHTML = h; };
    if (!_colIsMobile) txt('.col-intro', 'Com a extensão ligada em um computador na <b>rede da Claro (cabo da intranet ou VPN)</b>, o painel recebe as RAL, as REC e o histórico das REC pelo seu login do SIR.');
    txt('.col-ext-head .col-step-d', 'Baixe e instale no seu Chrome ou Edge. Ela usa só o <b>seu login do SIR</b>. O arquivo é <b>pessoal</b>: não repasse para outras pessoas.');
    txt('.col-ext-steps li:nth-child(1)', 'Extraia o <b>.zip</b> em uma pasta fixa. Já tem a extensão? Extraia por cima e clique em recarregar na página de extensões.');
    txt('.col-ext-steps li:nth-child(3)', 'Abra a extensão, digite o seu login do SIR (ou use a sessão já aberta) e clique em <b>Ligar Coletor</b>.');
  }
  ov.querySelector('.coletor-modal-content')?.addEventListener('click', e => e.stopPropagation());
  ov.querySelector('#col-close-btn')?.addEventListener('click', closeColetor);
  ov.querySelector('#col-ext-zip')?.addEventListener('click', () => _colExtensaoZip());
  ov.querySelector('#col-win')?.addEventListener('click', () => _colWindows(false));
  ov.querySelector('#col-win-zip')?.addEventListener('click', e => { e.preventDefault(); _colWindows(true); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && ov.classList.contains('active')) closeColetor(); });
  return ov;
}
function _colNote(t, err, id = 'col-note') { const n = document.getElementById(id); if (n) { n.textContent = t || ''; n.classList.toggle('err', !!err); } }
function _colStepDone(n) { document.getElementById('col-step-' + n)?.classList.add('done'); }
function _colFmt(ms) { return new Date(ms).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }).replace(',', ' às'); }

/* Situação em uma frase + espera pelo primeiro envio depois de baixar */
async function _colRefreshStatus() {
  const el = document.getElementById('col-status');
  let s = null;
  try { s = await fetch(_colUrl() + '/', { method: 'POST', cache: 'no-store', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ key: _colKey() }) }).then(r => r.json()); } catch (e) { window._sirIgnora?.(e, 'coletor-ui:81'); }
  if (s) _colUpdateDevPill(s);
  if (!el) return;
  const wait = document.getElementById('col-wait');
  if (!s) {
    el.className = 'col-status bad';
    el.innerHTML = '<b>Sem resposta do servidor do painel.</b><span>Confira a internet deste aparelho e tente de novo.</span>';
    return;
  }
  const cls = _colClassifySource(s.coletor);
  const ativo = cls.kind !== 'off';
  const porTxt = cls.who ? ` · por ${_colEsc(cls.who)}` : '';
  if (ativo) {
    el.className = 'col-status ok';
    const titulo = cls.isOther
      ? '✅ Outra pessoa está alimentando o painel.'
      : '✅ Coletor ligado — o painel está recebendo dados.';
    el.innerHTML = `<b>${titulo}</b><span>Último envio: ${_colFmt(Date.parse(s.coletor.ultimoEnvio))}${porTxt}.</span>`;
    [1, 2, 3].forEach(_colStepDone);
    if (wait) { wait.hidden = !_colWaiting; wait.className = 'col-wait ok'; wait.textContent = '✅ Pronto! O primeiro envio chegou. Pode fechar esta janela do painel — mantenha apenas o coletor ou o navegador com a extensão ligado.'; }
    if (!_colWasActive && typeof loadNow === 'function') loadNow();   /* acabou de ligar: atualiza o painel na hora */
    _colWaiting = 0;
  } else {
    const ult = s.ultimaMudanca ? Date.parse(s.ultimaMudanca) : 0;
    el.className = 'col-status bad';
    el.innerHTML = `<b>⛔ Coletor desligado — o painel não está sendo atualizado.</b><span>${ult ? 'Os dados na tela são de ' + _colFmt(ult) + '.' : ''}${s.coletor ? ' Último envio do coletor: ' + _colFmt(Date.parse(s.coletor.ultimoEnvio)) + '.' : ''}</span>`;
    if (wait) {
      const esperando = _colWaiting && Date.now() - _colWaiting < 20 * 60000;
      wait.hidden = !esperando; wait.className = 'col-wait';
      wait.textContent = '⏳ Aguardando o primeiro envio do coletor… Esta mensagem muda sozinha quando ele chegar (leva até 1 minuto depois do login).';
    }
  }
  _colWasActive = ativo;
}

/* ── Coletor para Windows: arquivo .cmd pronto (o código do coletor já vai dentro) ── */
async function _colToken() {
  const r = await fetch(_colUrl() + '/collector/token', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ key: _colKey() }) });
  if (r.status === 403) throw new Error('chave');
  const j = await r.json();
  if (!j.token) throw new Error('resposta');
  return j.token;
}
async function _colWindows(zip) {
  const btn = document.getElementById('col-win');
  if (!_colUrl() || !_colKey()) { _colNote('Este aparelho ainda não tem a chave de acesso salva. Entre de novo pela tela de bloqueio e tente outra vez.', true); return; }
  btn.disabled = true; _colNote('Preparando o coletor…');
  try {
    const tpl = await fetch('coletor/coletor-windows.ps1?v=' + Date.now(), { cache: 'no-store' }).then(r => { if (!r.ok) throw new Error('modelo'); return r.text(); });
    const token = await _colToken();
    const ps = tpl.replace("'__SIR_URL__'", "'" + _colUrl() + "'").replace("'__SIR_TOKEN__'", "'" + token + "'");
    /* Arquivo "duplo": as primeiras linhas são para o Windows (cmd) e chamam o PowerShell,
       que lê o resto deste mesmo arquivo. Nada para instalar. */
    const head = [
      '<# :',
      '@echo off',
      'title Coletor SIR',
      'set "SIR_SELF=%~f0"',
      'powershell -NoProfile -ExecutionPolicy Bypass -Command "iex ([IO.File]::ReadAllText($env:SIR_SELF, [Text.Encoding]::UTF8))"',
      'echo.',
      'echo O coletor parou. Feche esta janela ou aperte uma tecla.',
      'pause >nul',
      'exit /b',
      '#>',
      ''
    ].join('\r\n');
    const body = head + ps.replace(/\r?\n/g, '\r\n');
    const bytes = new TextEncoder().encode(body);
    let blob, name;
    if (zip) {
      if (typeof JSZip === 'undefined' && window.SirLazy) await window.SirLazy.loadJs('assets/vendor/jszip-3.10.1.min.js');
      if (typeof JSZip !== 'undefined') {
        const z = new JSZip(); z.file('Coletor SIR.cmd', bytes);
        blob = await z.generateAsync({ type: 'blob' }); name = 'Coletor SIR.zip';
      } else {
        blob = new Blob([bytes], { type: 'application/octet-stream' }); name = 'Coletor SIR.cmd';
      }
    } else { blob = new Blob([bytes], { type: 'application/octet-stream' }); name = 'Coletor SIR.cmd'; }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    _colNote(zip ? 'Baixado. Abra o .zip, arraste o "Coletor SIR.cmd" para a Área de Trabalho e siga para o passo 2.' : 'Baixado (pasta Downloads). Agora siga para o passo 2.');
    _colWaiting = Date.now(); _colStepDone(1);
    _colRefreshStatus();
  } catch (e) {
    _colNote(e.message === 'chave' ? 'A chave de acesso deste aparelho não foi aceita.' : 'Não consegui preparar o coletor. Tente de novo em instantes.', true);
  }
  btn.disabled = false;
}

const _COL_EXT_TEXT_FILES = [
  'manifest.json', 'config.json', 'parser.js', 'background.js',
  'popup.html', 'popup.css', 'popup.js', 'LEIA-ME.txt'
];
const _COL_EXT_BIN_FILES = ['icons/icon16.png', 'icons/icon48.png', 'icons/icon128.png'];

/* v326: também usada pelo passo a passo (outro botão e outra linha de aviso). Devolve true se baixou */
async function _colExtensaoZip(btnId = 'col-ext-zip', nota = 'col-ext-note') {
  const btn = document.getElementById(btnId);
  let baixou = false;
  if (!_colUrl() || !_colKey()) {
    _colNote('Este aparelho não tem sessão ativa. Entre novamente no painel e tente de novo.', true, nota);
    return;
  }
  btn.disabled = true;
  _colNote('Gerando extensão personalizada…', false, nota);
  try {
    if (typeof JSZip === 'undefined' && window.SirLazy) {
      await window.SirLazy.loadJs('assets/vendor/jszip-3.10.1.min.js');
    }
    if (typeof JSZip === 'undefined') {
      _colNote('Não foi possível carregar o compactador ZIP. Tente novamente.', true, nota);
      btn.disabled = false;
      return;
    }
    const token = await _colToken();
    const v = '?v=' + Date.now();
    const textEntries = await Promise.all(_COL_EXT_TEXT_FILES.map(async rel => {
      const r = await fetch('coletor/extensao/' + rel + v, { cache: 'no-store' });
      if (!r.ok) throw new Error('arquivo:' + rel);
      let txt = await r.text();
      if (rel === 'config.json') {
        txt = txt.replace('"__SIR_URL__"', JSON.stringify(_colUrl())).replace('"__SIR_TOKEN__"', JSON.stringify(token));
      }
      return [rel, txt];
    }));
    const binEntries = await Promise.all(_COL_EXT_BIN_FILES.map(async rel => {
      const r = await fetch('coletor/extensao/' + rel + v, { cache: 'no-store' });
      if (!r.ok) throw new Error('arquivo:' + rel);
      return [rel, await r.arrayBuffer()];
    }));

    const z = new JSZip();
    const root = z.folder('Coletor-SIR-Extensao');
    for (const [rel, txt] of textEntries) root.file(rel, txt);
    for (const [rel, buf] of binEntries) root.file(rel, buf);

    const blob = await z.generateAsync({ type: 'blob' });
    /* v331: no celular, abre o compartilhar do aparelho (mandar para o próprio e-mail); se ele não aceitar .zip, baixa */
    if (_colIsMobile && navigator.canShare) {
      const f = new File([blob], 'Extensao-Coletor-SIR.zip', { type: 'application/zip' });
      if (navigator.canShare({ files: [f] })) {
        try { await navigator.share({ files: [f] }); _colNote('Pronto. Abra o arquivo no seu computador.', false, nota); btn.disabled = false; return true; }
        catch (e) { if (e.name === 'AbortError') { _colNote('Envio cancelado.', false, nota); btn.disabled = false; return false; } }
      }
    }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'Extensao-Coletor-SIR.zip';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);

    _colNote('Extensão baixada (Extensao-Coletor-SIR.zip). Extraia a pasta e carregue em chrome://extensions ou edge://extensions.', false, nota);
    _colWaiting = Date.now(); baixou = true;
    _colRefreshStatus();
  } catch (e) {
    _colNote(e.message === 'chave' ? 'Sua sessão não foi aceita pelo servidor.' : 'Não consegui montar o pacote da extensão. Tente novamente.', true, nota);
  }
  btn.disabled = false;
  return baixou;
}

function openColetor() {
  _colPrevFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  const ov = _colModal(); ov.classList.add('active');
  if (typeof dismissToast === 'function') { try { dismissToast(); } catch (e) { window._sirIgnora?.(e, 'coletor-ui:162'); } }
  _colRefreshStatus();
  clearInterval(_colTimer);
  _colTimer = setInterval(_colRefreshStatus, 10000);
  (ov.querySelector('#col-win') || ov.querySelector('#col-ext-zip') || ov.querySelector('#col-close-btn'))?.focus();
}
function closeColetor() {
  document.getElementById('coletor-modal')?.classList.remove('active');
  clearInterval(_colTimer); _colTimer = null;
  if (_colPrevFocus && document.contains(_colPrevFocus)) _colPrevFocus.focus();
  _colPrevFocus = null;
}

/* O texto "Fonte: …" do rodapé abre esta janela */
document.addEventListener('click', e => { if (e.target.closest && e.target.closest('#data-source')) openColetor(); });
/* v68: também abre pelo teclado (Enter ou Espaço), como um botão */
document.addEventListener('keydown', e => {
  if ((e.key === 'Enter' || e.key === ' ') && e.target.closest && e.target.closest('#data-source')) { e.preventDefault(); openColetor(); }
});

/* ── Botão discreto no rodapé (v321: de Gestor para cima) ── */
function _colDevCanSee() {
  return typeof sirPode === 'function' && sirPode('coletor');
}
function _colAgeFmt(iso) {
  const ms = iso ? Date.parse(iso) : 0;
  if (!ms) return '';
  const mins = Math.max(0, Math.round((Date.now() - ms) / 60000));
  const rel = mins < 1 ? 'agora' : mins === 1 ? 'há 1 min' : `há ${mins} min`;
  return `${rel} (${_colFmt(ms)})`;
}
function _colEnsureDevPill() {
  if (!_colDevCanSee()) return null;
  let btn = document.getElementById('dev-feed-pill');
  if (btn) return btn;
  const footer = document.querySelector('.page-footer');
  if (!footer) return null;
  btn = document.createElement('button');
  btn.type = 'button';
  btn.id = 'dev-feed-pill';
  btn.className = 'dev-feed-pill is-idle';
  btn.setAttribute('aria-haspopup', 'dialog');
  btn.setAttribute('aria-expanded', 'false');
  btn.setAttribute('aria-label', 'Sinal de alimentação da base');
  btn.title = 'Consultando sinal da extensão / coletor…';
  btn.innerHTML = '<span class="dfp-dot" aria-hidden="true"></span><span class="dfp-code">···</span>';
  const brand = footer.querySelector('.footer-brand');
  if (brand && brand.nextSibling) footer.insertBefore(btn, brand.nextSibling);
  else if (brand) footer.appendChild(btn);
  else footer.insertBefore(btn, footer.firstChild);
  btn.addEventListener('click', e => { e.stopPropagation(); _colToggleDevPop(); });
  return btn;
}
function _colEnsureDevPop() {
  let pop = document.getElementById('dev-feed-pop');
  if (pop) return pop;
  pop = document.createElement('div');
  pop.id = 'dev-feed-pop';
  pop.className = 'dev-feed-pop';
  pop.setAttribute('role', 'dialog');
  pop.setAttribute('aria-label', 'Sinal de alimentação da base');
  pop.hidden = true;
  pop.innerHTML = `
    <div class="dfp-pop-head">
      <span class="dfp-pop-tag" id="dfp-pop-tag">Consultando</span>
      <button type="button" class="dfp-pop-x" id="dfp-pop-close" aria-label="Fechar">&times;</button>
    </div>
    <div class="dfp-pop-title" id="dfp-pop-title">Verificando envio de dados…</div>
    <div class="dfp-pop-desc" id="dfp-pop-desc"></div>
    <div class="dfp-pop-meta" id="dfp-pop-meta"></div>
    <div class="dfp-pop-acts">
      <button type="button" class="dfp-pop-btn" id="dfp-refresh">Atualizar</button>
      <button type="button" class="dfp-pop-btn dfp-pop-main" id="dfp-open-col">Meu coletor</button>
    </div>`;
  document.body.appendChild(pop);
  pop.addEventListener('click', e => e.stopPropagation());
  pop.querySelector('#dfp-pop-close')?.addEventListener('click', _colCloseDevPop);
  pop.querySelector('#dfp-refresh')?.addEventListener('click', () => _colPollDevFeed(true));
  pop.querySelector('#dfp-open-col')?.addEventListener('click', () => { _colCloseDevPop(); openColetor(); });
  return pop;
}
function _colRenderDevPop(pop, s) {
  if (!pop) return;
  const col = s && s.coletor;
  const cls = _colClassifySource(col);
  const tag = pop.querySelector('#dfp-pop-tag');
  const title = pop.querySelector('#dfp-pop-title');
  const desc = pop.querySelector('#dfp-pop-desc');
  const meta = pop.querySelector('#dfp-pop-meta');
  if (tag) {
    tag.className = 'dfp-pop-tag is-' + cls.kind;
    tag.textContent = cls.kind === 'other' ? 'Alimentação externa' : cls.kind === 'own' ? 'Coletor próprio' : 'Sem envio';
  }
  if (title) title.textContent = cls.title;
  if (desc) desc.textContent = cls.desc;
  if (meta) {
    if (!s) meta.textContent = 'Sem resposta do servidor agora.';
    else if (col && col.ultimoEnvio) {
      meta.textContent = `Último envio: ${_colAgeFmt(col.ultimoEnvio)}${cls.who ? ' · ' + cls.who : ''}`;
    } else {
      meta.textContent = 'Nenhum envio registrado recentemente.';
    }
  }
}
/* v323: avisa quem pode ligar um coletor (Gestor para cima), uma vez por parada, que o último coletor parou.
   O servidor considera parado depois de 25 min sem envio. */
const COL_LS_PARADA = 'sir_col_parada_v1';
function _colAvisarParada(s) {
  if (!_colDevCanSee()) return;
  const col = s && s.coletor, em = col && col.ultimoEnvio ? Date.parse(col.ultimoEnvio) : 0;
  if (!em) return;
  let avisado = 0;
  try { avisado = Number(localStorage.getItem(COL_LS_PARADA)) || 0; } catch (e) { window._sirIgnora?.(e, 'coletor-ui:parada'); }
  if (col.ativo || avisado === em || typeof _ntShowCard !== 'function') return;
  try { localStorage.setItem(COL_LS_PARADA, String(em)); } catch (e) { window._sirIgnora?.(e, 'coletor-ui:parada'); }
  _ntShowCard(`
    <div class="nt-head"><span class="nt-badge nt-ral">Coletor parado</span>
      <button class="nt-close" type="button" aria-label="Fechar">×</button></div>
    <div class="nt-desig">Nenhum coletor está enviando dados. Último envio: ${_colEsc(_colFmt(em))}${col.por ? ', por ' + _colEsc(col.por) : ''}.</div>
    <div class="nt-actions"><button type="button" class="nt-btn nt-primary" data-act="coletor">Ligar o meu coletor</button></div>`, card => {
    card._left = 2e9;   /* fica na tela até a pessoa fechar */
    card.querySelector('.nt-progress')?.remove();
    card.querySelector('[data-act="coletor"]').addEventListener('click', () => { _ntRemove(card); abrirGuiaColetor(); });
  });
}
/* v369: a extensão DESTA pessoa está ligada e é mais antiga que a do painel → aviso temporário (uma vez por dia)
   o convite por 1 minuto no rodapé e o do menu, até ela enviar com a versão nova */
const COL_LS_VERSAO = 'sir_col_versao_v1';
let _colVersaoNova = '', _colConviteVisto = false;
window._sirColVelho = false;
const _colMaisAntiga = (a, b) => {
  const x = String(a).split('.').map(Number), y = String(b).split('.').map(Number);
  for (let i = 0; i < Math.max(x.length, y.length); i++) { const d = (x[i] || 0) - (y[i] || 0); if (d) return d < 0; }
  return false;
};
async function _colLerVersaoNova() {
  if (_colVersaoNova) return _colVersaoNova;
  try {
    const j = await fetch('coletor/extensao/manifest.json?v=' + Date.now(), { cache: 'no-store' }).then(r => r.json());
    if (/^[\d.]+$/.test(j.version)) _colVersaoNova = j.version;
  } catch (e) { window._sirIgnora?.(e, 'coletor-ui:versao'); }
  return _colVersaoNova;
}
async function _colConferirVersao(s) {
  if (!s || !_colDevCanSee()) return;
  const minha = s.meuColetor && s.meuColetor.v, nova = minha ? await _colLerVersaoNova() : '';
  if (minha && !nova) return;   /* não deu para comparar agora */
  const velho = !!minha && _colMaisAntiga(minha, nova);
  if (velho !== window._sirColVelho) {
    window._sirColVelho = velho;
    if (typeof renderToolbarButtons === 'function') renderToolbarButtons();
  }
  let b = document.getElementById('col-atualize');
  if (!velho) { b?.remove(); return; }
  if (!b && !_colConviteVisto) {   /* v371: fica 1 minuto no rodapé, uma vez a cada abertura do painel */
    _colConviteVisto = true;
    b = document.createElement('button');
    setTimeout(() => document.getElementById('col-atualize')?.remove(), 60000);
    b.type = 'button'; b.id = 'col-atualize'; b.className = 'col-atualize'; b.textContent = 'Atualize seu coletor aqui';
    b.addEventListener('click', () => abrirGuiaColetor('atualizar'));
    (document.getElementById('dev-feed-pill') || document.querySelector('.page-footer .footer-brand'))?.after(b);
  }
  const marca = nova + '|' + new Date().toDateString();
  let visto = '';
  try { visto = localStorage.getItem(COL_LS_VERSAO) || ''; } catch (e) { window._sirIgnora?.(e, 'coletor-ui:versao'); }
  if (visto === marca || document.hidden || document.getElementById('guia-coletor')?.classList.contains('active') || typeof _ntShowCard !== 'function') return;
  try { localStorage.setItem(COL_LS_VERSAO, marca); } catch (e) { window._sirIgnora?.(e, 'coletor-ui:versao'); }
  _ntShowCard(`
    <div class="nt-head"><span class="nt-badge nt-rec">Coletor desatualizado</span>
      <button class="nt-close" type="button" aria-label="Fechar aviso">×</button></div>
    <div class="nt-desig">Seu coletor está ${minha === '0' ? 'em uma versão antiga' : 'na versão ' + _colEsc(minha)}. Baixe a ${_colEsc(nova)} em 3 passos.</div>
    <div class="nt-actions"><button type="button" class="nt-btn nt-primary" data-act="atualizar">Atualizar agora</button></div>`, card => {
    card.querySelector('[data-act="atualizar"]').addEventListener('click', () => { _ntRemove(card); abrirGuiaColetor('atualizar'); });
  }, 20000);
}
function _colUpdateDevPill(s) {
  _colDevStatus = s || null;
  _colAvisarParada(s);
  _colConferirVersao(s);
  document.dispatchEvent(new CustomEvent('sir-coletor-status'));   /* v324: o destaque confere se os dados são recentes */
  const btn = _colEnsureDevPill();
  if (!btn) return;
  const col = s && s.coletor;
  const cls = _colClassifySource(col);
  btn.className = 'dev-feed-pill is-' + cls.kind;
  const code = btn.querySelector('.dfp-code');
  if (code) code.textContent = cls.code;
  const age = col && col.ultimoEnvio ? _colAgeFmt(col.ultimoEnvio) : '';
  const tip = cls.title + (cls.who ? ' · ' + cls.who : '') + (age ? ' · ' + age : '');
  btn.title = tip;
  btn.setAttribute('aria-label', tip);
  const pop = document.getElementById('dev-feed-pop');
  if (pop && !pop.hidden) _colRenderDevPop(pop, s);
}
function _colCloseDevPop() {
  const pop = document.getElementById('dev-feed-pop');
  const btn = document.getElementById('dev-feed-pill');
  if (pop) pop.hidden = true;
  if (btn) btn.setAttribute('aria-expanded', 'false');
  if (_colDevPopPrevFocus && document.contains(_colDevPopPrevFocus)) _colDevPopPrevFocus.focus();
  _colDevPopPrevFocus = null;
}
function _colToggleDevPop() {
  const pop = _colEnsureDevPop();
  const btn = document.getElementById('dev-feed-pill');
  if (!pop.hidden) { _colCloseDevPop(); return; }
  _colDevPopPrevFocus = document.activeElement instanceof HTMLElement ? document.activeElement : btn;
  _colRenderDevPop(pop, _colDevStatus);
  pop.hidden = false;
  if (btn) btn.setAttribute('aria-expanded', 'true');
  _colPollDevFeed(true);
  pop.querySelector('#dfp-pop-close')?.focus();
}
async function _colPollDevFeed(force = false) {
  if (!_colDevCanSee() || !_colUrl() || !_colKey()) return;
  if (!force && document.hidden) return;
  if (!force && Date.now() - _colDevLastFetch < 50000) return;
  _colDevLastFetch = Date.now();
  const refBtn = document.getElementById('dfp-refresh');
  if (refBtn) refBtn.disabled = true;
  try {
    const s = await fetch(_colUrl() + '/', {
      method: 'POST',
      cache: 'no-store',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ key: _colKey() })
    }).then(r => (r.ok ? r.json() : null));
    if (s) _colUpdateDevPill(s);
  } catch (e) {
    window._sirIgnora?.(e, 'coletor-ui:dev-poll');
  } finally {
    if (refBtn) refBtn.disabled = false;
  }
}
document.addEventListener('click', e => {
  const pop = document.getElementById('dev-feed-pop');
  if (pop && !pop.hidden && !e.target.closest('#dev-feed-pop') && !e.target.closest('#dev-feed-pill')) _colCloseDevPop();
});
document.addEventListener('keydown', e => {
  const pop = document.getElementById('dev-feed-pop');
  if (e.key === 'Escape' && pop && !pop.hidden) _colCloseDevPop();
});
document.addEventListener('DOMContentLoaded', () => {
  if (!_colDevCanSee()) return;
  _colEnsureDevPill();
  setTimeout(() => _colPollDevFeed(true), 1200);
  clearInterval(_colDevPoll);
  _colDevPoll = setInterval(() => _colPollDevFeed(false), 60000);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && Date.now() - _colDevLastFetch > 60000) _colPollDevFeed(true);
  });
});

/* ── v326: "Ligar o meu coletor" — passo a passo numa janela pequena (v331: no menu, de Gestor para cima) ── */
let _guia = 0, _guiaAntes = null, _guiaGer = 0, _guiaT = 0, _guiaFoco = null, _guiaBaixou = false, _guiaModo = '', _guiaVer = '';
const _guiaEdge = /Edg\//.test(navigator.userAgent || '');
const _guiaPagina = _guiaEdge ? 'edge://extensions' : 'chrome://extensions';
/* v331: primeiro a pessoa diz se é a primeira vez ou se já tem; quem já tem faz só 3 passos */
const _guiaBaixar = () => _colIsMobile
  ? `<p>O coletor funciona em um <b>computador na rede da Claro</b>. Daqui você já baixa o arquivo e manda para o seu computador.</p><button type="button" class="guia-acao" id="guia-baixar">Baixar o coletor${_guiaVer}</button><p class="guia-nota" id="guia-nota" role="status"></p><button type="button" class="guia-acao" id="guia-link">Copiar o endereço do painel</button><p class="guia-dica">O arquivo é pessoal. Não envie para outra pessoa.</p>`
  : `<p>Use um computador na <b>rede da Claro</b> (cabo ou VPN), com Chrome ou Edge.</p><button type="button" class="guia-acao" id="guia-baixar">Baixar o coletor${_guiaVer}</button><p class="guia-nota" id="guia-nota" role="status"></p><p class="guia-dica">O arquivo é pessoal. Não envie para outra pessoa.</p>`;
const GUIA_ATUALIZAR = [
  { t: 'Baixe a versão nova', h: _guiaBaixar },
  { t: 'Troque os arquivos', h: () => `<p>Extraia o <b>.zip</b> no <b>mesmo lugar da pasta antiga</b> e confirme a troca dos arquivos.</p><p class="guia-dica">A pasta se chama Coletor-SIR-Extensao. Não lembra onde ela está? Em ${_guiaPagina}, abra <b>Detalhes</b> do Coletor SIR.</p>` },
  { t: 'Recarregue', h: () => `<p>Copie o endereço, cole na barra do navegador e aperte Enter.</p><button type="button" class="guia-acao guia-end" id="guia-copiar"><span>${_guiaPagina}</span><b>Copiar</b></button><p>No quadro <b>Coletor SIR</b>, clique em recarregar ↻. Depois abra o coletor e confira se ele está ligado.</p><p class="guia-espera" id="guia-espera" role="status">Aguardando o próximo envio…</p>` },
];
const _guiaPassos = () => (_guiaModo === 'atualizar' ? GUIA_ATUALIZAR : GUIA_PASSOS);
const GUIA_PASSOS = [
  { t: 'Baixe o coletor', h: _guiaBaixar },
  { t: 'Extraia a pasta', h: () => `<p>Abra <b>Downloads</b>, clique com o botão direito em <b>Extensao-Coletor-SIR</b> e escolha <b>Extrair tudo</b>.</p><p class="guia-dica">Guarde a pasta em Documentos. Se ela for apagada, o coletor para.</p>` },
  { t: 'Abra as extensões', h: () => `<p>Copie o endereço, cole na barra do navegador e aperte Enter.</p><button type="button" class="guia-acao guia-end" id="guia-copiar"><span>${_guiaPagina}</span><b>Copiar</b></button><p>Depois ligue <b>Modo do desenvolvedor</b>, nessa mesma página.</p>` },
  { t: 'Instale', h: () => `<p>Clique em <b>Carregar sem compactação</b> e escolha a pasta <b>Coletor-SIR-Extensao</b>.</p><p class="guia-dica">Já tinha o coletor? Extraia por cima da pasta antiga e clique em recarregar ↻.</p>` },
  { t: 'Ligue', h: () => `<p>Clique no ícone de quebra-cabeça do navegador e abra <b>Coletor SIR</b>. Entre com o <b>seu login do SIR</b> e clique em <b>Ligar Coletor</b>.</p><p class="guia-espera" id="guia-espera" role="status">Aguardando o primeiro envio…</p><p class="guia-dica">Deixe o navegador aberto. Se fechar, o painel para de atualizar.</p>` },
];
function _guiaDesenhar() {
  const ov = document.getElementById('guia-coletor'); if (!ov) return;
  if (!_guiaModo) {   /* tela inicial */
    ov.querySelector('.guia-corpo').innerHTML = '<h3 tabindex="-1" id="guia-tit">Você já tem o coletor?</h3><button type="button" class="guia-acao" data-guia-modo="novo">É a minha primeira vez</button><button type="button" class="guia-acao" data-guia-modo="atualizar">Já tenho, quero atualizar</button><p class="guia-dica">O coletor manda para o painel as RAL, as REC e o histórico, com o seu login do SIR.</p>';
    ov.querySelector('.guia-pe').hidden = true; ov.querySelector('.guia-barra span').style.width = '0';
    ov.querySelectorAll('[data-guia-modo]').forEach(b => b.addEventListener('click', () => { _guiaModo = b.dataset.guiaModo; _guia = 0; _guiaDesenhar(); ov.querySelector('#guia-tit').focus(); }));
    return;
  }
  ov.querySelector('.guia-pe').hidden = false;
  const PASSOS = _guiaPassos(), n = PASSOS.length, p = PASSOS[_guia], fim = _guia === n - 1;
  ov.querySelector('.guia-corpo').innerHTML = `<p class="guia-n">Passo ${_guia + 1} de ${n}</p><h3 tabindex="-1" id="guia-tit">${p.t}</h3>${p.h()}`;
  ov.querySelector('#guia-vai').textContent = fim ? 'Concluir' : 'Próximo';
  ov.querySelector('.guia-barra span').style.width = (_guia + 1) / n * 100 + '%';
  const copiar = (sel, txt) => ov.querySelector(sel)?.addEventListener('click', async () => { const ok = await _waWrite(txt); showActionToast(ok ? 'Copiado' : `Não consegui copiar. Digite: ${txt}`, ok ? 'success' : 'error'); });
  copiar('#guia-copiar', _guiaPagina); copiar('#guia-link', location.origin + location.pathname);
  ov.querySelector('#guia-baixar')?.addEventListener('click', async () => {
    if (await _colExtensaoZip('guia-baixar', 'guia-nota')) { _guiaBaixou = true; _colNote('Baixado. Toque em Próximo.', false, 'guia-nota'); }
  });
  if (_guiaBaixou && !_guia) _colNote('Baixado. Toque em Próximo.', false, 'guia-nota');
  if (fim) _guiaConferir();
}
/* último passo: confere a cada 10 s se chegou um envio novo desde que a janela abriu */
async function _guiaConferir() {
  clearTimeout(_guiaT);
  const ger = ++_guiaGer, ov = document.getElementById('guia-coletor');
  if (!ov || !ov.classList.contains('active') || !_guiaModo || _guia !== _guiaPassos().length - 1) return;
  await _colPollDevFeed(true);
  if (ger !== _guiaGer || !ov.classList.contains('active')) return;   /* mudou de passo ou fechou durante a consulta */
  const c = _colDevStatus && _colDevStatus.coletor, el = document.getElementById('guia-espera');
  if (el && c && c.ativo && c.ultimoEnvio !== _guiaAntes) {
    el.className = 'guia-espera ok'; el.textContent = `Funcionou! O painel está recebendo dados${c.por ? ' de ' + c.por : ''}.`;
    if (typeof loadNow === 'function') loadNow();
    return;
  }
  _guiaT = setTimeout(_guiaConferir, 10000);
}
function _guiaFechar() {
  clearTimeout(_guiaT); _guiaGer++; document.getElementById('guia-coletor')?.classList.remove('active');
  if (_guiaFoco && document.contains(_guiaFoco)) _guiaFoco.focus(); _guiaFoco = null;
}
function abrirGuiaColetor(modo) {
  if (!_colDevCanSee()) return;
  let ov = document.getElementById('guia-coletor');
  if (!ov) {
    ov = document.createElement('div'); ov.id = 'guia-coletor'; ov.className = 'modal-overlay';
    ov.innerHTML = `<div class="modal-content guia-janela" role="dialog" aria-modal="true" aria-labelledby="guia-nome">
      <div class="guia-topo"><b id="guia-nome">Coletor SIR</b><button type="button" class="modal-close-btn" id="guia-x" aria-label="Fechar">&times;</button></div>
      <div class="guia-barra" aria-hidden="true"><span></span></div><div class="guia-corpo"></div>
      <div class="guia-pe"><button type="button" id="guia-volta">Voltar</button><button type="button" id="guia-vai">Próximo</button></div></div>`;
    document.body.appendChild(ov);
    ov.addEventListener('click', e => { if (e.target === ov) _guiaFechar(); });
    ov.querySelector('#guia-x').addEventListener('click', _guiaFechar);
    const ir = d => { _guia += d; _guiaDesenhar(); ov.querySelector('#guia-tit').focus(); };
    ov.querySelector('#guia-volta').addEventListener('click', () => { if (_guia) ir(-1); else { _guiaModo = ''; ir(0); } });
    ov.querySelector('#guia-vai').addEventListener('click', () => { if (_guia === _guiaPassos().length - 1) _guiaFechar(); else ir(1); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && ov.classList.contains('active')) _guiaFechar(); });
  }
  _guiaFoco = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  if (typeof closeAppMenu === 'function') closeAppMenu();
  if (_colVersaoNova) _guiaVer = ` (versão ${_colVersaoNova})`; else _colLerVersaoNova().then(v => { if (v) _guiaVer = ` (versão ${v})`; });
  _guiaModo = modo === 'atualizar' || window._sirColVelho ? 'atualizar' : ''; _guia = 0; _guiaAntes = (_colDevStatus && _colDevStatus.coletor && _colDevStatus.coletor.ultimoEnvio) || null; _guiaBaixou = false;
  ov.classList.add('active'); _guiaDesenhar(); ov.querySelector('#guia-tit').focus();
}
