/* ══════════════════════════════════════════════════════════════
   Popup UI da Extensão Coletor SIR
   ══════════════════════════════════════════════════════════════ */

const $ = id => document.getElementById(id);

let currentMode = 'login';
let lastState = null;

function fmtHora(ms) {
  if (!ms) return '';
  return new Date(ms).toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  });
}

function setMode(mode) {
  currentMode = mode === 'sessao' ? 'sessao' : 'login';
  $('mode-login').classList.toggle('active', currentMode === 'login');
  $('mode-sessao').classList.toggle('active', currentMode === 'sessao');
  $('mode-login').setAttribute('aria-pressed', currentMode === 'login' ? 'true' : 'false');
  $('mode-sessao').setAttribute('aria-pressed', currentMode === 'sessao' ? 'true' : 'false');
  $('creds-wrap').hidden = currentMode !== 'login';
  $('sessao-wrap').hidden = currentMode !== 'sessao';
}

function renderState(res) {
  if (!res || !res.state) return;
  const st = res.state;
  lastState = st;

  $('config-warn').hidden = !!res.configOk;

  const errBox = $('error-box');
  if (st.erroFriendly) {
    errBox.hidden = false;
    errBox.textContent = st.erroFriendly;
  } else {
    errBox.hidden = true;
    errBox.textContent = '';
  }

  const pill = $('status-pill');
  pill.className = 'status-pill';
  if (st.rodando) {
    pill.textContent = 'Coletando…';
    pill.classList.add('run');
  } else if (st.ativo && st.ultimoStatus === 'error') {
    pill.textContent = 'Com erro';
    pill.classList.add('err');
  } else if (st.ativo) {
    pill.textContent = 'Ligado · 60s';
    pill.classList.add('ok');
  } else if (st.ultimoStatus === 'error') {
    pill.textContent = 'Pausado';
    pill.classList.add('err');
  } else {
    pill.textContent = 'Desligado';
  }

  $('kpi-ral').textContent = st.ultimoEnvio ? String(st.ralCount || 0) : '—';
  $('kpi-qual').textContent = st.ultimoEnvio ? String(st.qualCount || 0) : '—';
  $('kpi-rec').textContent = st.ultimoEnvio ? String(st.recCount || 0) : '—';
  $('kpi-ass').textContent = st.ultimoEnvio ? String(st.assocCount || 0) : '—';

  const sigBar = $('signal-bar');
  const sigTitle = $('signal-title');
  const sigSub = $('signal-sub');
  const redeTxt = st.redeAtual && st.redeAtual.nome ? st.redeAtual.nome : 'SIR';
  sigBar.className = 'signal-bar';
  if (st.rodando) {
    sigBar.classList.add('sig-run');
    sigTitle.textContent = 'Coletando e enviando dados…';
    sigSub.textContent = 'Lendo RAL e REC da intranet neste momento.';
  } else if (!st.ativo) {
    sigBar.classList.add('sig-off');
    sigTitle.textContent = st.ultimoStatus === 'error' ? 'Extensão pausada com erro' : 'Extensão desligada';
    sigSub.textContent = st.ultimoStatus === 'error'
      ? 'Corrija o problema acima e clique em Ligar Coletor.'
      : 'Clique em Ligar Coletor para começar a alimentar o painel.';
  } else if (st.ultimoStatus === 'error') {
    sigBar.classList.add('sig-err');
    sigTitle.textContent = 'Não está conseguindo enviar agora';
    sigSub.textContent = 'Tentando novamente automaticamente em 60 segundos.';
  } else if (st.ultimoStatus === 'ok' && st.ultimoEnvio) {
    sigBar.classList.add('sig-ok');
    sigTitle.textContent = 'Funcionando — painel sendo alimentado';
    sigSub.textContent = `Último envio às ${fmtHora(st.ultimoEnvio)} · ${redeTxt} · próximo em 60s`;
  } else {
    sigBar.classList.add('sig-run');
    sigTitle.textContent = 'Ligada — aguardando primeira resposta';
    sigSub.textContent = 'Conectando ao SIR para enviar ao painel.';
  }

  const meta = $('sync-meta');
  if (st.ultimoEnvio) {
    const rede = st.redeAtual && st.redeAtual.nome ? ` · ${st.redeAtual.nome}` : '';
    const novos = st.novos > 0 ? ` · ${st.novos} novo(s)` : '';
    meta.textContent = `Último envio: ${fmtHora(st.ultimoEnvio)}${rede}${novos}`;
  } else {
    meta.textContent = 'Aguardando primeira coleta.';
  }

  if (document.activeElement !== $('inp-user') && st.usuario && !$('inp-user').value) {
    $('inp-user').value = st.usuario;
  }
  if (document.activeElement !== $('inp-apelido') && st.apelido && !$('inp-apelido').value) {
    $('inp-apelido').value = st.apelido;
  }
  $('chk-lembrar').checked = st.lembrar !== false;
  $('pass-hint').hidden = !st.temSenha;
  if (st.redePref) $('sel-rede').value = st.redePref;

  const btnToggle = $('btn-toggle');
  btnToggle.disabled = !!st.rodando || !res.configOk;
  btnToggle.textContent = st.ativo ? 'Desligar Coletor' : 'Ligar Coletor';
  btnToggle.classList.toggle('stop', !!st.ativo);

  $('btn-sync').disabled = !!st.rodando || !res.configOk;

  $('diag-pre').textContent = (st.trilha && st.trilha.length)
    ? st.trilha.join('\n')
    : 'Nenhum evento registrado ainda.';
}

async function sendMsg(payload) {
  return chrome.runtime.sendMessage(payload);
}

async function refresh() {
  try {
    const res = await sendMsg({ type: 'GET_STATE' });
    if (res && res.state) setMode(res.state.modo);
    renderState(res);
  } catch (e) {
    $('error-box').hidden = false;
    $('error-box').textContent = 'Não foi possível comunicar com o segundo plano da extensão. Recarregue a janela.';
  }
}

$('mode-login').addEventListener('click', () => setMode('login'));
$('mode-sessao').addEventListener('click', () => setMode('sessao'));

$('btn-eye').addEventListener('click', () => {
  const inp = $('inp-pass');
  inp.type = inp.type === 'password' ? 'text' : 'password';
});

$('btn-toggle').addEventListener('click', async () => {
  const btn = $('btn-toggle');
  if (lastState && lastState.ativo) {
    btn.disabled = true;
    try {
      const res = await sendMsg({ type: 'STOP' });
      if (res && res.state) renderState({ ok: res.ok, configOk: true, state: res.state });
      else await refresh();
    } catch (e) {
      $('error-box').hidden = false;
      $('error-box').textContent = 'Não foi possível desligar o coletor agora. Tente novamente.';
    } finally {
      btn.disabled = false;
    }
    return;
  }
  btn.disabled = true;
  btn.textContent = 'Conectando…';
  try {
    const res = await sendMsg({
      type: 'START',
      modo: currentMode,
      usuario: $('inp-user').value.trim(),
      apelido: $('inp-apelido').value.trim(),
      senha: $('inp-pass').value,
      lembrar: $('chk-lembrar').checked,
      redePref: $('sel-rede').value
    });
    $('inp-pass').value = '';
    if (res && res.error && (!res.state || !res.state.erroFriendly)) {
      $('error-box').hidden = false;
      $('error-box').textContent = res.error;
    }
  } catch (e) {
    $('error-box').hidden = false;
    $('error-box').textContent = 'Tempo limite de resposta da extensão. O coletor pode continuar tentando em segundo plano.';
  } finally {
    btn.disabled = false;
    await refresh();
  }
});

$('btn-sync').addEventListener('click', async () => {
  const btn = $('btn-sync');
  btn.disabled = true;
  btn.textContent = 'Enviando…';
  try {
    await sendMsg({ type: 'SYNC_NOW' });
  } catch (e) {
    $('error-box').hidden = false;
    $('error-box').textContent = 'Não foi possível concluir a coleta imediata. Confira o Diagnóstico.';
  } finally {
    btn.disabled = false;
    btn.textContent = 'Atualizar agora';
    await refresh();
  }
});

$('btn-clear').addEventListener('click', async () => {
  $('inp-user').value = '';
  $('inp-apelido').value = '';
  $('inp-pass').value = '';
  try {
    await sendMsg({ type: 'CLEAR_CREDS' });
  } catch (e) {
    $('error-box').hidden = false;
    $('error-box').textContent = 'Não foi possível limpar os dados salvos.';
  } finally {
    await refresh();
  }
});

$('btn-diag-toggle').addEventListener('click', () => {
  const box = $('diag-box');
  box.hidden = !box.hidden;
  $('btn-diag-toggle').setAttribute('aria-expanded', box.hidden ? 'false' : 'true');
});

$('btn-copy-diag').addEventListener('click', async () => {
  const txt = $('diag-pre').textContent || '';
  if (!txt) return;
  try {
    await navigator.clipboard.writeText(txt);
    $('btn-copy-diag').textContent = 'Copiado!';
    setTimeout(() => { $('btn-copy-diag').textContent = 'Copiar'; }, 1500);
  } catch (e) {
    /* área de transferência indisponível */
  }
});

chrome.storage.onChanged.addListener((changes, area) => {
  if (area === 'local' && changes.sir_ext_state) refresh();
});

refresh();
