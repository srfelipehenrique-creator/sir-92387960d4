/* v176 — Saiu do <head> do index.html (código escrito na página impede a CSP sem unsafe-inline).
   Carregado de forma síncrona no <head>: roda antes de a página aparecer. */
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
