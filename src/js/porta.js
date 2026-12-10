/* v176 — Saiu do <head> do index.html (código escrito na página impede a CSP sem unsafe-inline).
   Carregado de forma síncrona no <head>: roda antes de a página aparecer. */
/* v209: Domain Lock + Anti-Framing contra cópias em domínios não autorizados. */
(function () {
  var host = (location.hostname || '').toLowerCase();
  var permitido = location.protocol === 'file:' ||
    host === 'srfelipehenrique-creator.github.io' ||
    host === 'sir-coprede.pages.dev' ||
    /^[a-z0-9-]+\.sir-coprede\.pages\.dev$/.test(host) ||
    host === 'localhost' ||
    host === '127.0.0.1';
  var iframeExterno = false;
  if (window.top !== window.self) {
    try { iframeExterno = window.top.location.origin !== location.origin; }
    catch (e) { iframeExterno = true; }
  }
  if (!permitido || iframeExterno) {
    try { if (typeof window.stop === 'function') window.stop(); } catch (e) {}
    document.documentElement.innerHTML =
      '<head><meta charset="UTF-8"><title>SIR · Origem não autorizada</title></head>' +
      '<body style="margin:0;min-height:100vh;display:grid;place-items:center;background:#0b0f17;color:#e2e8f0;font-family:system-ui,sans-serif;text-align:center;padding:24px">' +
      '<div><h1 style="margin:0 0 8px;font-size:20px">SIR · Origem não autorizada</h1>' +
      '<p style="margin:0;color:#94a3b8;font-size:14px">Este sistema só pode ser executado no endereço oficial autorizado.</p></div></body>';
    throw new Error('SIR_ORIGIN_BLOCKED');
  }
})();
/* v144: ícone verde na versão backup (mesmo código nas duas; decide pelo endereço) */
(function () { if (!/\/backup\//.test(location.pathname)) return;
  var novo = { icon: 'icon-backup.svg', 'apple-touch-icon': 'apple-touch-icon-backup.png', manifest: 'manifest-backup.json' };
  document.querySelectorAll('link[rel="icon"],link[rel="apple-touch-icon"],link[rel="manifest"]').forEach(function (l) {
    var h = l.getAttribute('href'), base = /^https?:/.test(h) ? 'assets/' : h.replace(/[^\/]*$/, '');
    l.href = base + novo[l.rel]; if (l.rel === 'icon') l.type = 'image/svg+xml';
  }); })();
/* Porta de entrada (v130): só entra com sessão válida (e-mail + senha + código do autenticador).
     A chave antiga (sir_auth_v1) não abre mais o painel (o valor fica no aparelho porque a principal ainda o usa). Sem sessão → tela de login. */
  (function () {
    var s = null;
    try { s = JSON.parse(localStorage.getItem('sir_sess_v1') || 'null'); } catch (e) { s = null; }   /* sessão ilegível = sem sessão */
    if (!(s && s.token && s.expira > Date.now())) location.replace('pages/login.html');
  })();
