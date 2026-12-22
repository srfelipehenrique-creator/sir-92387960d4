/* ══════════════════════════════════════════════════════════════
   Áreas do dia — COP REDE (v243; v321: usa a janela "Minhas Áreas")
   - O campo "Monitoramento do Dia" saiu do menu: gravava a mesma lista
     de "Minhas Áreas", que já atualiza o painel e as notificações.
   - Continua: a cada novo login (ou novo dia) do perfil COP REDE, abre
     "Minhas Áreas" para conferir as áreas do dia; ao aplicar, pede a
     permissão de notificação se ela ainda não foi dada.
   ══════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  const LS_CONFIRMED = 'sir_coprede_dia_conf_v1';
  const ehCopRede = () => typeof sirNivel === 'function' && sirNivel() === 'coprede';

  function hojeIso() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }
  function sessToken() {
    try { const s = typeof sirSessao === 'function' ? sirSessao() : null; return (s && s.token) ? String(s.token) : ''; }
    catch (e) { window._sirIgnora?.(e, 'coprede:tok'); return ''; }
  }
  function jaConfirmouHoje() {
    try {
      const raw = JSON.parse(localStorage.getItem(LS_CONFIRMED) || 'null'), tok = sessToken();
      return !!raw && raw.dia === hojeIso() && !(tok && raw.tok !== tok);
    } catch (e) { return false; }
  }
  function marcarConfirmado() {
    try { localStorage.setItem(LS_CONFIRMED, JSON.stringify({ dia: hojeIso(), tok: sessToken(), at: Date.now() })); }
    catch (e) { window._sirIgnora?.(e, 'coprede:save'); }
  }

  document.addEventListener('DOMContentLoaded', () => {
    if (!ehCopRede()) return;
    if (typeof saveSettings === 'function') {
      const _salvar = saveSettings;
      saveSettings = function () {   /* eslint-disable-line no-global-assign */
        const r = _salvar.apply(this, arguments);
        if (getUserSavedAreas().length) {
          marcarConfirmado();
          if (typeof Notification !== 'undefined' && Notification.permission === 'default')
            Promise.resolve(Notification.requestPermission())
              .then(p => { if (p === 'granted' && typeof syncPushSubscription === 'function') return syncPushSubscription({ interactive: true, test: true }); })
              .catch(e => window._sirIgnora?.(e, 'coprede:push'));
        }
        return r;
      };
    }
    if (!jaConfirmouHoje()) setTimeout(() => {
      openSettings();
      if (typeof showActionToast === 'function') showActionToast('Confira as áreas que você vai monitorar hoje e toque em Aplicar', 'info');
    }, 900);
  });
})();
