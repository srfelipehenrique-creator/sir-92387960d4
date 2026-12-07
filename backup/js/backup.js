/* ── Backup / Restore completo de dados do usuário ──
   v130: o arquivo sai cifrado com senha (AES-256-GCM, chave derivada por
   PBKDF2-SHA256 com 310 mil voltas e sal aleatório). A senha não é guardada
   em lugar nenhum. Arquivos antigos (sem senha) continuam sendo restaurados. */

const BACKUP_FORMATO = 'sir-backup-cifrado';
const BACKUP_ITER = 310000;
const _bkB64 = u8 => { let t = ''; for (let i = 0; i < u8.length; i += 0x8000) t += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(t); };
const _bkU8 = b64 => Uint8Array.from(atob(b64), c => c.charCodeAt(0));
async function _bkChave(senha, sal, iter) {
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(senha), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: sal, iterations: iter }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}
async function backupCifrar(obj, senha) {
  const sal = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
  const chave = await _bkChave(senha, sal, BACKUP_ITER);
  const dados = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, chave, new TextEncoder().encode(JSON.stringify(obj))));
  return { formato: BACKUP_FORMATO, v: 3, ts: Date.now(), cifra: 'AES-256-GCM', kdf: 'PBKDF2-SHA256', iter: BACKUP_ITER, sal: _bkB64(sal), iv: _bkB64(iv), dados: _bkB64(dados) };
}
async function backupDecifrar(pac, senha) {
  const iter = Math.min(2000000, Math.max(100000, Number(pac.iter) || BACKUP_ITER));
  const chave = await _bkChave(senha, _bkU8(pac.sal), iter);
  try {
    const txt = new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: _bkU8(pac.iv) }, chave, _bkU8(pac.dados)));
    return JSON.parse(txt);
  } catch (e) { throw new Error('Senha incorreta ou arquivo alterado'); }
}

const BACKUP_LS_KEYS = [
  'sir_minhas_areas',
  'sir_presets',
  'minha_central_scripts',
  'minhas_variacoes_bw',
  'usuario_nome_bw',
  'cop_rede_premium_data',
  'sir_sound_enabled',
  'sir_high_contrast',
  'sir_compact',
  'cop_checklist_templates',
  'cop_checklist_active',
  'sir_table_state_v5',
  'sir_inbox_state_v5',
  'sir_ticket_state_v5',
];

function openBackupModal() {
  document.getElementById('backup-modal').classList.add('active');
  renderBackupInfo();
  /* Reset file input */
  const inp = document.getElementById('backup-file-input');
  const lbl = document.getElementById('backup-file-label');
  const btn = document.getElementById('btn-import-backup');
  if (inp) inp.value = '';
  if (lbl) lbl.textContent = 'Nenhum arquivo selecionado';
  if (btn) btn.disabled = true;
}

function closeBackupModal() {
  document.getElementById('backup-modal').classList.remove('active');
}

async function exportBackup() {
  const modal = document.getElementById('backup-modal');
  const s1 = document.getElementById('backup-senha'), s2 = document.getElementById('backup-senha2');
  /* Chamado de fora da janela (Configurações, Minha conta): abre a janela para criar a senha */
  if (!modal || !modal.classList.contains('active') || !s1) {
    if (modal) { openBackupModal(); setTimeout(() => document.getElementById('backup-senha')?.focus(), 60); }
    showActionToast('Crie uma senha para proteger o arquivo de backup', 'info');
    return;
  }
  const senha = s1.value;
  if (senha.length < 8) { showActionToast('A senha do backup precisa ter pelo menos 8 caracteres', 'error'); s1.focus(); return; }
  if (senha !== (s2 ? s2.value : '')) { showActionToast('As senhas não são iguais', 'error'); s2 && s2.focus(); return; }

  const btn = document.getElementById('btn-export-backup');
  const origText = btn ? btn.textContent : '';
  if (btn) { btn.disabled = true; btn.textContent = 'Cifrando...'; }

  try {
    const backup = { version: 2, ts: Date.now(), localStorage: {}, historico: [] };
    BACKUP_LS_KEYS.forEach(k => {
      const v = localStorage.getItem(k);
      if (v !== null) backup.localStorage[k] = v;
    });
    backup.historico = await dbGetAllHistorico();

    const pacote = await backupCifrar(backup, senha);
    const blob = new Blob([JSON.stringify(pacote)], { type: 'application/json' });
    const a    = document.createElement('a');
    a.href     = URL.createObjectURL(blob);
    a.download = `sir-backup-${new Date().toLocaleDateString('pt-BR').replace(/\//g,'-')}.sirbak`;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { document.body.removeChild(a); URL.revokeObjectURL(a.href); }, 400);

    s1.value = ''; if (s2) s2.value = '';
    showActionToast('Backup protegido por senha exportado', 'success');
    renderBackupInfo();
  } catch(e) {
    showActionToast('Erro ao exportar backup', 'error');
    console.error(e);
  } finally {
    if (btn) { btn.disabled = false; btn.textContent = origText; }
  }
}

/* v171 — Conferência do arquivo antes de restaurar:
   1º clique lê e confere o arquivo e mostra o que vai ser trocado; 2º clique (Confirmar) grava. */
const BK_MAX_BYTES = 20 * 1024 * 1024;
const BK_ROTULO = {
  sir_minhas_areas: 'Minhas áreas', sir_presets: 'Seleções rápidas', minha_central_scripts: 'Textos prontos',
  minhas_variacoes_bw: 'Máscaras', usuario_nome_bw: 'Nome nas máscaras', cop_rede_premium_data: 'Torpedos',
  sir_sound_enabled: 'Alerta sonoro', sir_high_contrast: 'Alto contraste', sir_compact: 'Densidade',
  cop_checklist_templates: 'Checklists (modelos)', cop_checklist_active: 'Checklists (em uso)',
  sir_table_state_v5: 'Estado das tabelas', sir_inbox_state_v5: 'Novas entradas', sir_ticket_state_v5: 'Classificação e notas dos tickets',
};
let _bkPendente = null;

function _bkConferir(backup) {
  const erros = [], ok = {};
  if (!backup || typeof backup !== 'object' || Array.isArray(backup)) throw new Error('Arquivo inválido');
  if (!backup.version || !Number.isFinite(+backup.ts) || +backup.ts < Date.parse('2024-01-01') || +backup.ts > Date.now() + 86400000)
    throw new Error('Arquivo inválido (sem versão ou data)');
  const ls = backup.localStorage;
  if (ls != null && (typeof ls !== 'object' || Array.isArray(ls))) throw new Error('Arquivo inválido (dados)');
  for (const [k, v] of Object.entries(ls || {})) {
    if (!BACKUP_LS_KEYS.includes(k)) { erros.push(`ignorado: ${k}`); continue; }
    if (typeof v !== 'string' || v.length > 5 * 1024 * 1024) { erros.push(`ignorado: ${BK_ROTULO[k] || k} (formato)`); continue; }
    /* valores que o painel guarda como JSON precisam continuar sendo JSON válido */
    if (/^[\[{]/.test(v.trim())) { try { JSON.parse(v); } catch (e) { erros.push(`ignorado: ${BK_ROTULO[k] || k} (corrompido)`); continue; } }
    ok[k] = v;
  }
  let hist = [];
  if (backup.historico != null) {
    if (!Array.isArray(backup.historico)) throw new Error('Arquivo inválido (históricos)');
    hist = backup.historico.filter(h => h && typeof h === 'object' && !Array.isArray(h))
      .map(h => ({ designacao: String(h.designacao ?? '').slice(0, 300), observacao: String(h.observacao ?? '').slice(0, 1000),
                   texto: String(h.texto ?? '').slice(0, 50000), ts: Number.isFinite(+h.ts) ? +h.ts : Date.now() }))
      .slice(0, 5000);
    if (hist.length < backup.historico.length) erros.push(`${backup.historico.length - hist.length} histórico(s) ignorado(s)`);
  }
  if (!Object.keys(ok).length && !hist.length) throw new Error('O arquivo não tem nada para restaurar');
  return { ts: +backup.ts, ok, hist, erros };
}

function _bkResumoHTML(c) {
  const e = typeof escapeHtml === 'function' ? escapeHtml : String;
  const itens = Object.keys(c.ok).map(k => `<li>${e(BK_ROTULO[k] || k)}${localStorage.getItem(k) !== null ? ' <small>(substitui o atual)</small>' : ''}</li>`);
  if (c.hist.length) itens.push(`<li>Históricos: ${c.hist.length} <small>(substitui os ${'atuais'})</small></li>`);
  return `<div class="bk-resumo" role="status"><b>Backup de ${e(new Date(c.ts).toLocaleString('pt-BR'))} — vai trocar:</b><ul>${itens.join('')}</ul>${
    c.erros.length ? `<p class="backup-warn">${c.erros.slice(0, 6).map(e).join('<br>')}${c.erros.length > 6 ? '<br>…' : ''}</p>` : ''}</div>`;
}

async function importBackup() {
  const fileInput = document.getElementById('backup-file-input');
  const file = fileInput.files[0];
  if (!file) return;

  const btn = document.getElementById('btn-import-backup');
  btn.disabled = true;

  try {
    /* 2º clique: grava o que já foi conferido */
    if (_bkPendente && _bkPendente.file === file) {
      const c = _bkPendente.c; _bkPendente = null;
      btn.textContent = 'Restaurando...';
      for (const [k, v] of Object.entries(c.ok)) localStorage.setItem(k, v);
      if (c.hist.length) {
        await dbClearHistorico();
        for (const h of c.hist) await dbSaveHistorico(h);
      }
      showActionToast(`Backup de ${new Date(c.ts).toLocaleString('pt-BR')} restaurado! Recarregando...`, 'success');
      setTimeout(() => location.reload(), 1800);
      return;
    }

    /* 1º clique: confere o arquivo */
    if (file.size > BK_MAX_BYTES) throw new Error('Arquivo grande demais (máx. 20 MB)');
    btn.textContent = 'Conferindo...';
    let backup;
    try { backup = JSON.parse(await file.text()); } catch (e) { throw new Error('O arquivo não é um backup do SIR'); }

    if (backup && backup.formato === BACKUP_FORMATO) {
      const inp = document.getElementById('backup-senha-imp');
      const senha = inp ? inp.value : '';
      if (!senha) { inp && inp.focus(); throw new Error('Digite a senha do backup'); }
      backup = await backupDecifrar(backup, senha);
      if (inp) inp.value = '';
    }

    const c = _bkConferir(backup);
    _bkPendente = { file, c };
    let box = document.getElementById('bk-resumo');
    if (!box) { box = document.createElement('div'); box.id = 'bk-resumo'; btn.insertAdjacentElement('beforebegin', box); }
    box.innerHTML = _bkResumoHTML(c);
    btn.textContent = '✓ Confirmar restauração';
    btn.disabled = false;
  } catch(e) {
    _bkPendente = null;
    showActionToast('Erro ao restaurar: ' + e.message, 'error');
    btn.disabled = false; btn.textContent = '↺ Restaurar Backup';
  }
}

function handleBackupFileSelect() {
  const fileInput = document.getElementById('backup-file-input');
  const btn       = document.getElementById('btn-import-backup');
  const label     = document.getElementById('backup-file-label');
  const file      = fileInput.files[0];
  if (!file) return;
  label.textContent = file.name;
  _bkPendente = null;
  const box = document.getElementById('bk-resumo'); if (box) box.remove();
  btn.textContent = '↺ Restaurar Backup';
  btn.disabled = false;
}

function renderBackupInfo() {
  const el = document.getElementById('backup-info');
  if (!el) return;

  const totalLS = BACKUP_LS_KEYS.filter(k => localStorage.getItem(k) !== null).length;
  const scripts = JSON.parse(localStorage.getItem('minha_central_scripts') || '[]').length;
  const areas   = JSON.parse(localStorage.getItem('sir_minhas_areas') || '[]').length;
  const presets = JSON.parse(localStorage.getItem('sir_presets') || '[]').length;

  dbGetAllHistorico().then(hist => {
    el.innerHTML = `
      <div class="backup-stat"><span>Áreas salvas</span><strong>${areas}</strong></div>
      <div class="backup-stat"><span>Predefinições</span><strong>${presets}</strong></div>
      <div class="backup-stat"><span>Textos prontos</span><strong>${scripts}</strong></div>
      <div class="backup-stat"><span>Históricos</span><strong>${hist.length}</strong></div>
      <div class="backup-stat"><span>Chaves de dados</span><strong>${totalLS} / ${BACKUP_LS_KEYS.length}</strong></div>
    `;
  });
}
