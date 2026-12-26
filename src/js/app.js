/* Initialization — all other modules are loaded as globals via <script> tags */

/* v388: uma só recarga por atualização (a versão nova chega por dois caminhos e antes recarregava 2 vezes, tocando o vídeo 2 vezes) */
function _sirRecarregar() {
  try {
    if (Date.now() - Number(sessionStorage.getItem('sir_recarga') || 0) < 30000) return;
    sessionStorage.setItem('sir_recarga', String(Date.now()));
  } catch (e) { window._sirIgnora?.(e, 'app:recarga'); }
  location.reload();
}

/* Register Service Worker (only works on http/https, silently ignored on file://) */
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  const _hadSW = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' })
    .then(reg => reg.update())
    .catch(e => console.warn('SW:', e));
  /* v101: sem recarregar sozinho. Antes, quando um service worker assumia a página
     (versão nova, ou a backup tomando o lugar do da principal, que cobre /backup/ também),
     a página era recarregada logo depois de abrir. Os arquivos do app já vêm da rede
     primeiro (sw.js), então a página aberta já está na versão nova: só avisa. */
  /* v179: com os arquivos vindo do cache (v177), a página aberta pode estar na versão anterior.
     Quando a versão nova assume: recarrega já se ninguém estiver digitando nem com janela aberta;
     senão, recarrega na próxima vez que a aba voltar a ficar visível. */
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!_hadSW || window.__sirSwAviso) return;
    window.__sirSwAviso = true;
    const ocupado = () => !!document.querySelector('.modal-overlay.active') ||
      ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement && document.activeElement.tagName) ||
      (document.activeElement && document.activeElement.isContentEditable);
    if (!ocupado()) { _sirRecarregar(); return; }
    if (typeof showActionToast === 'function') showActionToast('Versão nova do SIR disponível — atualiza ao voltar para esta aba', 'success');
    document.addEventListener('visibilitychange', () => { if (!document.hidden) _sirRecarregar(); }, { once: true });
  });

  /* v181: painel aberto o dia todo também se atualiza. A cada 5 min (aba visível) confere
     data/versao.json; se a versão publicada for outra, pede ao service worker para se atualizar
     e recarrega quando ninguém estiver digitando nem com janela aberta. */
  const _sirOcupado = () => !!document.querySelector('.modal-overlay.active') ||
    ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement && document.activeElement.tagName) ||
    (document.activeElement && document.activeElement.isContentEditable);
  let _sirVerPend = false;
  async function _sirConferirVersao() {
    if (document.hidden || typeof SIR_APP_VERSION !== 'string') return;
    try {
      const r = await fetch('data/versao.json?_=' + Date.now(), { cache: 'no-store' });
      if (!r.ok) return;
      const v = (await r.json()).v;
      if (!v || v === SIR_APP_VERSION) return;
      if (!_sirVerPend) {
        _sirVerPend = true;
        try { const reg = await navigator.serviceWorker.getRegistration(); if (reg) await reg.update(); } catch (e) { window._sirIgnora?.(e, 'app:versao'); }
      }
      if (!_sirOcupado()) _sirRecarregar();
    } catch (e) { window._sirIgnora?.(e, 'app:versao'); }
  }
  setInterval(_sirConferirVersao, 5 * 60000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) setTimeout(_sirConferirVersao, 1500); });
}

function applySettings() {
  /* v249: redesenha na hora com os dados já recebidos (sem esperar a rede) */
  saveSettings(() => { resetForReload(); if (!reprocessarLocal(getUserSavedAreas())) loadAll(getUserSavedAreas()); });
}

/* Keyboard shortcuts */
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    closeModal(); closeSettings(); closeScripts(); closeTorpedos();
    closeMascaras(); closeHistorico();
    closeBackupModal(); closeSiglas(); closePersonalizacao();
    if (typeof closeQualidade === 'function') closeQualidade();
  }
});

document.addEventListener('DOMContentLoaded', () => {
  /* Script/historico keyboard shortcuts */
  const nomeInput  = document.getElementById('scripts-nome');
  const textoInput = document.getElementById('scripts-texto');
  if (nomeInput)  nomeInput.addEventListener('keydown',  e => { if (e.key === 'Enter') { e.preventDefault(); textoInput?.focus(); } });
  if (textoInput) textoInput.addEventListener('keydown', e => { if (e.key === 'Enter' && e.shiftKey) { e.preventDefault(); saveScript(); } });

  const histDesig = document.getElementById('hist-designacao');
  const histObs   = document.getElementById('hist-observacao');
  const histTexto = document.getElementById('hist-texto');
  if (histDesig) histDesig.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); histObs?.focus(); } });
  if (histObs)   histObs.addEventListener('keydown',   e => { if (e.key === 'Enter') { e.preventDefault(); histTexto?.focus(); } });
  if (histTexto) histTexto.addEventListener('keydown', e => { if (e.key === 'Enter' && e.shiftKey) { e.preventDefault(); salvarHistorico(); } });

  const mCustom = document.getElementById('m_customText');
  const mNewVar = document.getElementById('m_newVariation');
  if (mCustom) mCustom.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); copiarMascaraCustom(); } });
  if (mNewVar) mNewVar.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); adicionarMascaraVariacao(); } });

  document.addEventListener('keydown', e => {
    if (e.key !== 'Enter' || !e.target.hasAttribute('contenteditable')) return;
    if (!document.getElementById('torpedo-notepad')?.contains(e.target)) return;
    e.preventDefault();
    const campos = Array.from(document.querySelectorAll('#torpedo-notepad [contenteditable="true"]'));
    const idx = campos.indexOf(e.target);
    if (idx > -1 && idx < campos.length - 1) campos[idx + 1].focus();
    else e.target.blur();
  });

  /* PWA shortcut: ?refresh=1 forces immediate refresh */
  if (new URLSearchParams(location.search).get('refresh') === '1') {
    history.replaceState(null, '', location.pathname);
    setTimeout(() => loadNow(getUserSavedAreas()), 1200);
  }

  /* Boot sequence */
  carregarCacheTorpedo();
  iniciarTimerTorpedo();
  initTheme();
  initPreferences();
  renderToolbarButtons();
  cleanupStorage();
  loadTicketStates();
  initTimerDrag();

  /* Dispara carga principal imediatamente (antes da hidratação de ícones SVG) para pintar snapshot/dados sem atraso */
  loadAll(getUserSavedAreas());

  if (typeof lucide !== 'undefined') {
    const _runIcons = () => {
      try {
        const vis = document.querySelectorAll('header [data-lucide], .page-footer [data-lucide], .app-menu-btn [data-lucide]');
        if (vis.length) lucide.createIcons({ nodes: Array.from(vis) });
        const rest = () => {
          try {
            const rem = document.querySelectorAll('[data-lucide]');
            if (rem.length) lucide.createIcons({ nodes: Array.from(rem) });
          } catch (e) { window._sirIgnora?.(e, 'app:lucide-idle'); }
        };
        if (typeof requestIdleCallback === 'function') requestIdleCallback(rest, { timeout: 1200 });
        else setTimeout(rest, 500);
      } catch (e) { window._sirIgnora?.(e, 'app:lucide'); }
    };
    if (typeof requestAnimationFrame === 'function') requestAnimationFrame(_runIcons);
    else _runIcons();
  }

  /* Inicializa sistema de módulos fixados (wraps de open/close + estado dos botões) */
  if (typeof initPinnedSystem === 'function') initPinnedSystem();

  setTimeout(dismissToast, 5000);

  Promise.resolve().then(() => initHistorico()).catch(e => console.warn('histórico indisponível', e)).finally(() => {
    try { if (typeof restorePinnedModules === 'function') restorePinnedModules(); } catch (e) { console.warn(e); }
  });
});
