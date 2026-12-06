/* ══════════════════════════════════════════════════════════════
   Tema (v94): apenas Escuro (vermelho principal) e Claro suave
   - Preferência salva em localStorage 'sir_mode': 'dark' | 'light'
   - Compatibilidade: valores antigos ('sepia', 'lavanda') viram
     'light'; demais ('auto', 'chumbo', 'cyber', 'noturno'…) viram
     'dark', sem perder o acesso nem quebrar a versão principal.
   - Carregado no <head> (antes de desenhar a página) para não piscar.
   ══════════════════════════════════════════════════════════════ */
(function () {
  var KEY = 'sir_mode';
  var ORDER = ['dark', 'light', 'natal'];
  var LABEL = { dark: 'Escuro', light: 'Claro suave', natal: 'Natal' };
  var ICON  = { dark: 'moon', light: 'sun', natal: 'snowflake' };
  var LIGHT_LEGACY = { light: 1, sepia: 1, lavanda: 1 };

  function normalize(v) {
    if (v === 'natal') return 'natal';   /* v164: terceiro tema (base escura + data-skin) */
    return LIGHT_LEGACY[v] ? 'light' : 'dark';
  }
  function getPref() {
    try { return normalize(localStorage.getItem(KEY)); }
    catch (e) { return 'dark'; }
  }

  function updateButton() {
    var btn = document.getElementById('btn-theme-mode');
    if (!btn) return;
    var pref = getPref();
    if (btn.getAttribute('data-icon') !== ICON[pref]) {
      btn.setAttribute('data-icon', ICON[pref]);
      btn.innerHTML = '<i data-lucide="' + ICON[pref] + '"></i>';
      if (window.lucide) window.lucide.createIcons({ nodes: [btn.firstChild] });
    }
    var t = 'Tema: ' + LABEL[pref] + ' — toque para alternar';
    btn.title = t;
    btn.setAttribute('aria-label', t);
  }

  function apply() {
    var pref = getPref();
    var mode = pref === 'light' ? 'light' : 'dark';
    var root = document.documentElement;
    root.setAttribute('data-mode', mode);
    root.setAttribute('data-mode-pref', pref);
    if (pref === 'natal') root.setAttribute('data-skin', 'natal'); else root.removeAttribute('data-skin');
    root.style.colorScheme = mode;
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', pref === 'natal' ? '#08140F' : mode === 'light' ? '#ECE8E1' : '#141414');
    updateButton();
  }

  window.getThemeModePref = getPref;
  window.setThemeMode = function (mode, silent) {
    var next = normalize(mode);
    try { localStorage.setItem(KEY, next); } catch (e) {}
    apply();
    if (!silent && typeof window.showActionToast === 'function')
      window.showActionToast('Tema: ' + LABEL[next], 'success');
  };
  window.cycleThemeMode = function () {
    var next = ORDER[(ORDER.indexOf(getPref()) + 1) % ORDER.length];
    window.setThemeMode(next, false);
  };

  /* Outra aba/janela mudou o tema */
  window.addEventListener('storage', function (e) { if (e.key === KEY) apply(); });

  apply();
  document.addEventListener('DOMContentLoaded', updateButton);
  window.addEventListener('load', updateButton);
})();
