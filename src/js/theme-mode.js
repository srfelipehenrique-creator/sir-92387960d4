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
  /* v315: a partir de 26/12/2026 00:01 (Brasília) o tema Virada (prata 2026 → ouro 2027) vira o
     principal para TODOS; o Natal sai da lista (fica guardado). Antes disso, Virada só para o Desenvolvedor. */
  var VIRADA_DE = Date.parse('2026-12-26T00:01:00-03:00');
  var KEY_AUTO_VIRADA = 'sir_virada_auto';
  function viradaPublica() { return Date.now() >= VIRADA_DE; }
  var LABEL = { dark: 'Escuro', light: 'Claro suave', natal: 'Natal', reveillon: 'Virada 2026→2027', claro: 'Claro Telecom' };
  var ICON  = { dark: 'moon', light: 'sun', natal: 'snowflake', reveillon: 'sparkles', claro: 'radio-tower' };
  var LIGHT_LEGACY = { light: 1, sepia: 1, lavanda: 1 };

  function ehDev() {
    try { var s = JSON.parse(localStorage.getItem('sir_sess_v1') || 'null'); return !!(s && s.usuario && s.usuario.nivel === 'dev'); }
    catch (e) { return false; }
  }
  /* Tema Natalino liberado como padrão para todos; demais temas seguem ativos */
  function natalLiberado() { return !viradaPublica(); }
  function reveillonLiberado() { return ehDev() || viradaPublica(); }
  /* v265: 4º tema "Claro Telecom" — por enquanto só na versão backup (testes) */
  function claroLiberado() { return /\/backup(\/|$)/.test(location.pathname); }
  /* v326 (só BACKUP até o usuário liberar): o tema Claro usa o visual de vidro prata da Virada, sem contagem, taças ou fogos */
  function claroVidro() { return /\/backup(\/|$)/.test(location.pathname); }
  if (claroVidro()) LABEL.light = 'Claro';
  function ordem() {
    var o = viradaPublica() ? ['reveillon', 'dark', 'light']
          : reveillonLiberado() ? ['natal', 'reveillon', 'dark', 'light'] : ['natal', 'dark', 'light'];
    if (claroLiberado()) o.push('claro');
    return o;
  }
  function padraoAtual() { return viradaPublica() ? 'reveillon' : 'natal'; }
  function natalPadrao() {
    if (viradaPublica()) {                          /* v315: uma vez por aparelho, a Virada vira o tema escolhido */
      try {
        if (localStorage.getItem(KEY_AUTO_VIRADA) === '2026-on') return;
        localStorage.setItem(KEY_AUTO_VIRADA, '2026-on');
        localStorage.setItem(KEY, 'reveillon');
      } catch (e) { window._sirIgnora?.(e, 'theme-mode:virada'); }
      return;
    }
    var marcador = '2026-on';
    try {
      if (localStorage.getItem(KEY_AUTO) === marcador) return;
      localStorage.setItem(KEY_AUTO, marcador);
      localStorage.setItem(KEY, 'natal');
    } catch (e) { window._sirIgnora?.(e, 'theme-mode:32'); }
  }

  function normalize(v) {
    if (v === 'reveillon' && reveillonLiberado()) return 'reveillon';
    if (v === 'claro' && claroLiberado()) return 'claro';
    if (v === 'natal' && natalLiberado()) return 'natal';
    if (!v || v === 'natal' || v === 'reveillon') return padraoAtual();
    return LIGHT_LEGACY[v] ? 'light' : 'dark';
  }
  function getPref() {
    try { return normalize(localStorage.getItem(KEY)); }
    catch (e) { return padraoAtual(); }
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
    var mode = (pref === 'light' || (pref === 'reveillon' && reveillonLiberado())) ? 'light' : 'dark';  /* v312: Virada = vidro claro */
    var root = document.documentElement;
    root.setAttribute('data-mode', mode);
    root.setAttribute('data-mode-pref', pref);
    if (pref === 'natal') root.setAttribute('data-skin', 'natal');
    else if (pref === 'reveillon' && reveillonLiberado()) root.setAttribute('data-skin', 'reveillon');
    else if (pref === 'claro') root.setAttribute('data-skin', 'claro');
    else if (pref === 'light' && claroVidro()) { root.setAttribute('data-rev-fase', 'prata'); root.setAttribute('data-skin', 'reveillon'); }
    else root.removeAttribute('data-skin');
    if (root.getAttribute('data-skin') !== 'reveillon') root.removeAttribute('data-rev-fase');
    root.style.colorScheme = mode;
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', pref === 'claro' ? '#0A0A0A' : pref === 'reveillon' ? '#E3C677' : pref === 'natal' ? '#08140F' : mode === 'light' ? (claroVidro() ? '#D3D7DD' : '#ECE8E1') : '#141414');
    updateButton();
  }

  window.sirClaroVidro = claroVidro;
  window.getThemeModePref = getPref;
  window.sirNatalLiberado = natalLiberado;
  window.sirReveillonLiberado = reveillonLiberado;
  window.sirClaroLiberado = claroLiberado;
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
  var faltaV = VIRADA_DE - Date.now();
  if (faltaV > 0 && faltaV < 2147483000) setTimeout(virada, faltaV + 500);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) virada(); });
  document.addEventListener('DOMContentLoaded', updateButton);
  window.addEventListener('load', updateButton);
})();
