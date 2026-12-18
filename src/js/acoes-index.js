/* v273: busca com espera (debounce) — na BACKUP filtra 180 ms depois da última tecla; na Principal continua na hora */
const _sirDebT = {};
function _sirDeb(id, fn) {
  if (!/\/backup\//.test(location.pathname)) { fn(); return; }
  clearTimeout(_sirDebT[id]); _sirDebT[id] = setTimeout(fn, 180);
}
/* v176 — Ações dos botões do index.html (antes eram onclick="..." escritos na página).
   GERADO na migração: cada número corresponde ao atributo data-acao-<evento>="N" no index.html.
   Para um botão novo no index.html: acrescente aqui a próxima ação e use data-acao-click="N".
   Ligadas por js/acoes.js. Mantém o mesmo comportamento: `this` = o elemento, `event` = o evento. */
const SIR_ACOES_INDEX = {
  1: function (event) { openAppMenu(); },   /* click */
  2: function (event) { loadNow(); },   /* click */
  3: function (event) { toggleNotifications(); },   /* click */
  4: function (event) { cycleThemeMode(); },   /* click */
  5: function (event) { closeAppMenu(); },   /* click */
  6: function (event) { closeAppMenu(); },   /* click */
  7: function (event) { openSettings(); },   /* click */
  8: function (event) { openTrash(); },   /* click */
  9: function (event) { toggleSirSubmenu(this); },   /* click */
  10: function (event) { openSirVisao('rede1'); },   /* click */
  11: function (event) { openSirVisao('rede2'); },   /* click */
  12: function (event) { closeAppMenu(); openPersonalizacao(); },   /* click */
  13: function (event) { dismissToast(); },   /* click */
  14: function (event) { toggleInboxBody(true); },   /* click */
  15: function (event) { if(event.key==='Enter'||event.key===' '){event.preventDefault();toggleInboxBody(true);}; },   /* keydown */
  16: function (event) { setInboxView('cards'); },   /* click */
  17: function (event) { setInboxView('list'); },   /* click */
  18: function (event) { acknowledgeAllInboxItems(); },   /* click */
  19: function (event) { openPersonalizacao(); },   /* click */
  20: function (event) { triggerPWAInstall(); },   /* click */
  21: function (event) { closeTorpedos(); },   /* click */
  22: function (event) { event.stopPropagation(); },   /* click */
  23: function (event) { pinModule('torpedo-modal'); },   /* click */
  24: function (event) { closeTorpedos(); },   /* click */
  25: function (event) { criarNovoTorpedo(); },   /* click */
  26: function (event) { salvarDadosTorpedo(); },   /* input */
  27: function (event) { calcSlaPanel(); },   /* input */
  28: function (event) { calcSlaPanel(); },   /* input */
  29: function (event) { calcSlaPanel(); },   /* input */
  30: function (event) { calcSlaPanel(); },   /* input */
  31: function (event) { aplicarSlaAoTorpedo(); },   /* click */
  32: function (event) { toggleSlaCalc(); },   /* click */
  33: function (event) { copiarTorpedo(); },   /* click */
  34: function (event) { encerrarTorpedo(); },   /* click */
  35: function (event) { closeMascaras(); },   /* click */
  36: function (event) { event.stopPropagation(); },   /* click */
  37: function (event) { pinModule('mascaras-modal'); },   /* click */
  38: function (event) { closeMascaras(); },   /* click */
  39: function (event) { salvarNomeMascara(); atualizarPreviewMascara(); },   /* input */
  40: function (event) { copiarMascaraVazia(); },   /* click */
  41: function (event) { adicionarMascaraVariacao(); },   /* click */
  42: function (event) { copiarMascaraCustom(); },   /* click */
  43: function (event) { limparMascaraCustom(); },   /* click */
  44: function (event) { closeScripts(); },   /* click */
  45: function (event) { event.stopPropagation(); },   /* click */
  46: function (event) { pinModule('scripts-modal'); },   /* click */
  47: function (event) { closeScripts(); },   /* click */
  48: function (event) { saveScript(); },   /* click */
  49: function (event) { cancelEditScript(); },   /* click */
  50: function (event) { _sirDeb('scripts', renderScriptsGrid); },   /* input — v273: espera a pessoa parar de digitar (BACKUP) */
  51: function (event) { closeHistorico(); },   /* click */
  52: function (event) { event.stopPropagation(); },   /* click */
  53: function (event) { exportarHistoricos(); },   /* click */
  54: function (event) { pinModule('historico-modal'); },   /* click */
  55: function (event) { closeHistorico(); },   /* click */
  56: function (event) { salvarHistorico(); },   /* click */
  57: function (event) { _sirDeb('hist', renderHistoricoList); },   /* input */
  58: function (event) { closeModal(); },   /* click */
  59: function (event) { event.stopPropagation(); },   /* click */
  60: function (event) { copyDesignations(); },   /* click */
  61: function (event) { copySelectedWA(this); },   /* click */
  62: function (event) { copyAllWA(this); },   /* click */
  63: function (event) { exportModalCSV(); },   /* click */
  64: function (event) { closeModal(); },   /* click */
  65: function (event) { _sirDeb('modal', filterModalTable); },   /* input */
  66: function (event) { sortModalTable('tag'); },   /* click */
  67: function (event) { sortModalTable('abertura'); },   /* click */
  68: function (event) { sortModalTable('extra'); },   /* click */
  69: function (event) { closeSettings(); },   /* click */
  70: function (event) { event.stopPropagation(); },   /* click */
  71: function (event) { closeSettings(); },   /* click */
  72: function (event) { deselectAll(); },   /* click */
  73: function (event) { startSavePreset(); },   /* click */
  74: function (event) { applySettings(); },   /* click */
  75: function (event) { switchTimerMode('cronometro'); },   /* click */
  76: function (event) { switchTimerMode('temporizador'); },   /* click */
  77: function (event) { toggleTimerFloat(); },   /* click */
  78: function (event) { timerStartPause(); },   /* click */
  79: function (event) { timerReset(); },   /* click */
  80: function (event) { adjustCountdown(60); },   /* click */
  81: function (event) { adjustCountdown(-60); },   /* click */
  82: function (event) { adjustCountdown(1); },   /* click */
  83: function (event) { adjustCountdown(-1); },   /* click */
  84: function (event) { timerCdStartPause(); },   /* click */
  85: function (event) { timerCdReset(); },   /* click */
  86: function (event) { closeSiglas(); },   /* click */
  87: function (event) { event.stopPropagation(); },   /* click */
  88: function (event) { pinModule('siglas-modal'); },   /* click */
  89: function (event) { closeSiglas(); },   /* click */
  90: function (event) { closeBackupModal(); },   /* click */
  91: function (event) { event.stopPropagation(); },   /* click */
  92: function (event) { closeBackupModal(); },   /* click */
  93: function (event) { exportBackup(); },   /* click */
  94: function (event) { handleBackupFileSelect(); },   /* change */
  95: function (event) { importBackup(); },   /* click */
  96: function (event) { cancelPersonalizacao(); },   /* click */
  97: function (event) { event.stopPropagation(); },   /* click */
  98: function (event) { cancelPersonalizacao(); },   /* click */
  99: function (event) { toggleCfgSection(this); },   /* click */
  100: function (event) { setDensity('normal'); },   /* click */
  101: function (event) { setDensity('compact'); },   /* click */
  102: function (event) { setViewMode('cards'); },   /* click */
  103: function (event) { setViewMode('bars'); },   /* click */
  104: function (event) { setViewMode('bubbles'); },   /* click */
  105: function (event) { setViewMode('heatmap'); },   /* click */
  106: function (event) { toggleCfgSection(this); },   /* click */
  107: function (event) { toggleCfgSection(this); },   /* click */
  108: function (event) { toggleCfgSection(this); },   /* click */
  109: function (event) { toggleSound(); syncCfgToggles(); },   /* click */
  110: function (event) { toggleContrast(); syncCfgToggles(); },   /* click */
  111: function (event) { toggleCfgSection(this); },   /* click */
  112: function (event) { triggerPWAInstall(); },   /* click */
  113: function (event) { toggleCfgSection(this); },   /* click */
  114: function (event) { cancelPersonalizacao(); openColetor(); },   /* click */
  115: function (event) { exportBackup(); },   /* click */
  116: function (event) { openBackupModal(); },   /* click */
  117: function (event) { cancelPersonalizacao(); },   /* click */
  118: function (event) { savePersonalizacao(); },   /* click */
  119: function (event) { closeQualidade(); },   /* click */
  120: function (event) { event.stopPropagation(); },   /* click */
  121: function (event) { closeQualidade(); },   /* click */
};
