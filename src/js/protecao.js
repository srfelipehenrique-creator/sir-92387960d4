/* ══════════════════════════════════════════════════════════════
   Dissuasão visual (v209) — NÃO é segurança: quem usa o navegador contorna isto. O controle de acesso fica no servidor.
   - Exibe aviso de propriedade intelectual e acesso monitorado no console.
   - Bloqueia atalhos de download/inspeção de código (F12, Ctrl+U, Ctrl+S,
     Ctrl+Shift+I/J/C) e clique direito estrutural para usuários não-dev.
   - Preserva 100% a cópia/colagem de texto, inputs, links, tabelas, modais,
     Ctrl+C/V/X/A e Ctrl+K sem impactar a operação nem a performance.
   ══════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  function ehDev() {
    try {
      if (typeof sirNivel === 'function') return sirNivel() === 'dev';
      var s = JSON.parse(localStorage.getItem('sir_sess_v1') || 'null');
      return !!(s && s.usuario && s.usuario.nivel === 'dev');
    } catch (e) { return false; }
  }

  try {
    console.log('%cSIR · Sistema Interno Restrito', 'color:#e50914;font-size:18px;font-weight:800;');
    console.log('%cUso exclusivo autorizado. Reprodução, raspagem automatizada ou cópia não autorizada são proibidas.', 'color:#94a3b8;font-size:12px;');
  } catch (e) {}

  document.addEventListener('keydown', function (e) {
    if (ehDev()) return;
    var k = (e.key || '').toUpperCase();
    var mod = e.ctrlKey || e.metaKey;
    var block = k === 'F12' ||
      (mod && !e.shiftKey && !e.altKey && (k === 'U' || k === 'S')) ||
      (mod && e.shiftKey && (k === 'I' || k === 'J' || k === 'C'));
    if (block) {
      e.preventDefault();
      e.stopPropagation();
    }
  }, true);

  document.addEventListener('contextmenu', function (e) {
    if (ehDev()) return;
    var sel = '';
    try { sel = (window.getSelection && window.getSelection().toString()) || ''; } catch (_) {}
    if (sel.trim()) return;
    var t = e.target;
    if (t && t.closest && t.closest('input, textarea, select, [contenteditable="true"], a, td, th, pre, code, .modal-body, .gd-table, .obs-input, .mp-pop')) {
      return;
    }
    e.preventDefault();
  });
})();
