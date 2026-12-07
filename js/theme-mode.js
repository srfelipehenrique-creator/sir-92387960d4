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
  var NATAL_DE = new Date(2026, 11, 24, 0, 1, 0);   /* v165: Natal só a partir de 24/12/2026 00:01 (hora do aparelho) */
  var KEY_AUTO = 'sir_natal_auto';                  /* ano em que o Natal já virou tema padrão */
  var LABEL = { dark: 'Escuro', light: 'Claro suave', natal: 'Natal' };
  var ICON  = { dark: 'moon', light: 'sun', natal: 'snowflake' };
  var LIGHT_LEGACY = { light: 1, sepia: 1, lavanda: 1 };

  function ehDev() {
    try { var s = JSON.parse(localStorage.getItem('sir_sess_v1') || 'null'); return !!(s && s.usuario && s.usuario.nivel === 'dev'); }
    catch (e) { return false; }
  }
  /* Antes da data, só o Desenvolvedor vê o Natal (para testar); os demais veem 2 temas */
  function natalLiberado() { return Date.now() >= NATAL_DE.getTime() || ehDev(); }
  function ordem() { return natalLiberado() ? ['dark', 'light', 'natal'] : ['dark', 'light']; }
  /* Na data, o Natal vira o tema padrão uma vez por ano; depois vale a escolha da pessoa */
  function natalPadrao() {
    if (Date.now() < NATAL_DE.getTime()) return;
    var ano = String(NATAL_DE.getFullYear());
    try {
      if (localStorage.getItem(KEY_AUTO) === ano) return;
      localStorage.setItem(KEY_AUTO, ano);
      localStorage.setItem(KEY, 'natal');
    } catch (e) { window._sirIgnora?.(e, 'theme-mode:32'); }
  }

  function normalize(v) {
    if (v === 'natal') return natalLiberado() ? 'natal' : 'dark';   /* v164/v165: terceiro tema (base escura + data-skin) */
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
  window.sirNatalLiberado = natalLiberado;
  window.setThemeMode = function (mode, silent) {
    var next = normalize(mode);
    try { localStorage.setItem(KEY, next); } catch (e) { window._sirIgnora?.(e, 'theme-mode:75'); }
    apply();
    if (!silent && typeof window.showActionToast === 'function')
      window.showActionToast('Tema: ' + LABEL[next], 'success');
  };
  window.cycleThemeMode = function () {
    var o = ordem(); var next = o[(o.indexOf(getPref()) + 1) % o.length];
    window.setThemeMode(next, false);
  };

  /* Outra aba/janela mudou o tema */
  window.addEventListener('storage', function (e) { if (e.key === KEY) apply(); });

  natalPadrao();
  apply();
  /* Aba aberta na virada: passa a valer às 00:01 sem precisar recarregar */
  function virada() { natalPadrao(); apply(); if (typeof window.renderThemePicker === 'function') window.renderThemePicker(); }
  var falta = NATAL_DE.getTime() - Date.now();
  if (falta > 0 && falta < 2147483000) setTimeout(virada, falta + 500);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) virada(); });
  document.addEventListener('DOMContentLoaded', updateButton);
  window.addEventListener('load', updateButton);
})();
