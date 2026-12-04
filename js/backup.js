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

async function importBackup() {
  const fileInput = document.getElementById('backup-file-input');
  const file = fileInput.files[0];
  if (!file) return;

  const btn = document.getElementById('btn-import-backup');
  const origText = btn.textContent;
  btn.disabled = true; btn.textContent = 'Restaurando...';

  try {
    if (file.size > 50 * 1024 * 1024) throw new Error('Arquivo grande demais');
    const text = await file.text();
    let backup = JSON.parse(text);

    if (backup && backup.formato === BACKUP_FORMATO) {
      const inp = document.getElementById('backup-senha-imp');
      const senha = inp ? inp.value : '';
      if (!senha) { inp && inp.focus(); throw new Error('Digite a senha do backup'); }
      backup = await backupDecifrar(backup, senha);
      if (inp) inp.value = '';
    }

    if (!backup || !backup.version || !backup.ts) throw new Error('Arquivo inválido');

    /* Restaura só as chaves conhecidas do backup (um arquivo alterado não grava outras coisas no aparelho) */
    if (backup.localStorage && typeof backup.localStorage === 'object') {
      Object.entries(backup.localStorage).forEach(([k, v]) => { if (BACKUP_LS_KEYS.includes(k) && typeof v === 'string') localStorage.setItem(k, v); });
    }

    /* Restore historico → IndexedDB */
    if (Array.isArray(backup.historico) && backup.historico.length) {
      await dbClearHistorico();
      for (const h of backup.historico) {
        const { id: _id, ...data } = h;
        await dbSaveHistorico(data);
      }
    }

    const dt = new Date(backup.ts).toLocaleString('pt-BR');
    showActionToast(`Backup de ${dt} restaurado! Recarregando...`, 'success');
    setTimeout(() => location.reload(), 1800);
  } catch(e) {
    showActionToast('Erro ao restaurar: ' + e.message, 'error');
    btn.disabled = false; btn.textContent = origText;
  }
}

function handleBackupFileSelect() {
  const fileInput = document.getElementById('backup-file-input');
  const btn       = document.getElementById('btn-import-backup');
  const label     = document.getElementById('backup-file-label');
  const file      = fileInput.files[0];
  if (!file) return;
  label.textContent = file.name;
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
