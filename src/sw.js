/* v70: a versão backup (pasta /backup/) usa caches próprios ('sir-backup-…'),
   e cada versão só apaga os caches antigos dela mesma */
const CACHE_PREFIX = /\/backup\//.test(self.location.pathname) ? 'sir-backup-v' : 'sir-v';
const CACHE_NAME = CACHE_PREFIX + '252';
/* v144: notificações da backup com o ícone verde */
const SW_ICONE = /\/backup\//.test(self.registration ? self.registration.scope : self.location.pathname) ? 'assets/icon-192-backup.png' : 'assets/icon-192.png';
const SHELL_ASSETS = [
  './',
  'index.html',
  'pages/lock.html',
  'assets/manifest.json',
  'assets/icon-192.png',
  'assets/icon-512.png',
  'assets/apple-touch-icon.png',
  'css/layout-v2.css',
  'css/mobile.css',
  'css/tickets-ui.css',
  'css/theme-light.css',
  'css/theme-neon.css',
  'css/ajustes.css',
  'css/temas.css',
  'css/tickets-compact.css',
  'css/visual-3d.css',
  'css/menu.css',
  'css/pressable.css',
  'css/acessibilidade.css',
  'css/mapa-calor.css',
  'css/rec-contraste.css',
  'assets/fonts/barlow-condensed-latin-600-normal.woff2',
  'assets/fonts/barlow-condensed-latin-700-normal.woff2',
  'css/rec-hud.css',
  'css/rec-mini.css',
  'css/rec-comando.css',
  'css/rec-navcel.css',
  'css/rec-fhd.css',
  'css/rec-gravidade.css',
  'css/rec-netflix.css',
  'css/campo.css',
  'css/reconnect-video.css',
  'css/telas.css',
  'css/tema-natal.css', 'assets/natal-treno.svg',
  'js/theme-mode.js',
  'assets/icon.svg',
  'assets/icon-backup.svg',
  'assets/icon-192-backup.png',
  'assets/apple-touch-icon-backup.png',
  'assets/manifest-backup.json',
  'css/styles.css',
  'js/config.js',
  'js/store.js',
  'js/morph.js',
  'js/utils.js',
  'js/db.js',
  'js/state.js',
  'js/csv-worker.js',
  'js/ui.js',
  'js/persistence.js',
  'js/dashboard.js',
  'js/modal.js',
  'js/whatsapp-copy.js',
  'js/ticket-tags.js',
  'js/push-config.js',
  'js/notify.js',
  'js/shared-notes.js',
  'js/inbox.js',
  'js/settings.js',
  'js/torpedos.js',
  'js/mascaras.js',
  'js/scripts.js',
  'js/historico.js',
  'js/timer.js',
  'js/desig-cache.js',
  'js/data-loader.js',
  'js/componentes/celula.js',
  'js/componentes/card-cf.js',
  'js/componentes/card-total.js',
  'js/componentes/grupo.js',
  'js/layout-v2.js',
  'js/charts-v2.js',
  'js/timeline.js',
  'js/animacoes.js',
  'js/recursos.js',
  'js/mini-grafico.js',
  'js/hud.js',
  'js/clima.js',
  'js/netflix.js',
  'js/comando.js',
  'js/nav-celular.js',
  'js/janelas.js',
  'js/events.js',
  'js/vide-stack.js',
  'js/rec-assoc.js',
  'js/offline-feed.js',
  'js/manual-tickets.js',
  'js/hfc.js',
  'js/sessao.js',
  'js/coprede-areas.js',
  'js/minha-conta.js',
  'js/usuarios.js',
  'js/natal.js',
  'js/presenca.js',
  'js/qrcode.js',
  'pages/login.html',
  'pages/termos.html',
  'js/lista-abas.js',
  'js/tickets-ui.js',
  'js/pdf-cf.js',
  'js/lixeira.js',
  'js/menu.js',
  'js/fit-tela.js',
  'js/mapa-calor.js',
  'js/stale.js',
  'js/reconnect-video.js',
  'js/intro-fx.js',
  'js/siglas.js',
  'js/siglas-busca.js',
  'js/siglas-worker.js',
  'js/nodes.js',
  'js/coletor-ui.js',
  'js/personalizacao.js',
  'js/lazy-modulos.js',
  'js/pinned.js',
  'js/qualidade.js',
  'js/backup.js',
  'js/pressable.js',
  'js/ibge.js',
  'js/erros.js',
  'js/porta.js',
  'js/protecao.js',
  'js/acoes-index.js',
  'js/acoes.js',
  'js/app.js',
  'css/escala.css', 'css/cf-hub.css', 'css/apoio-tecnico.css', 'css/sir-visao.css',
  'css/gestao-dash.css', 'css/painel-geral.css',
  'js/escala.js', 'js/cf-hub.js', 'js/apoio-tecnico.js', 'js/sir-visao.js',
  'js/painel-geral.js', 'js/tratamento-ops.js', 'js/bfm-dash.js',
  'assets/vendor/lucide-1.81.0.min.js',
  /* v249: telas abertas sob demanda também ficam guardadas (abrem sem rede e mais rápido) */
  'js/sir-regras.js', 'js/gestao-shared.js', 'js/mapa-calor-dash.js', 'js/relatorios.js', 'css/relatorios.css',
  'js/buscador-dev.js', 'css/buscador-dev.css', 'js/export-dev.js',
];

/* Fica na raiz da pasta para controlar index.html e pages/ */

/* Desembrulha respostas redirecionadas (ex.: 308 clean-URL do Cloudflare Pages):
   Chrome recusa com ERR_FAILED quando um SW devolve resp.redirected === true para navegação. */
function _cleanResp(resp) {
  if (!resp || !resp.redirected) return resp;
  return new Response(resp.body, { status: resp.status, statusText: resp.statusText, headers: new Headers(resp.headers) });
}

/* Install — pré-carrega em lotes de 8 para não congestionar a abertura inicial do painel */
self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    const LOTE = 8;
    for (let i = 0; i < SHELL_ASSETS.length; i += LOTE) {
      await Promise.all(SHELL_ASSETS.slice(i, i + LOTE).map(async u => {
        try {
          const r = await fetch(new Request(u, { cache: 'reload' }));
          if (r && r.ok) await cache.put(u, _cleanResp(r));
        } catch (err) { /* ativo individual falhou; busca na rede quando abrir */ }
      }));
    }
    await self.skipWaiting();
  })());
});

/* Activate — apaga caches antigos e assume as páginas abertas */
self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith(CACHE_PREFIX) && k !== CACHE_NAME).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

/* Estratégia:
   - CSVs do GitHub raw → só rede (o app tem o snapshot offline no IndexedDB)
   - Páginas (HTML) e dados do app → REDE PRIMEIRO; sem internet, usa a cópia guardada
   - Arquivos estáticos do app (js/css/ícones/bibliotecas) → CACHE PRIMEIRO (v177)
   - Bibliotecas externas (ícones, zip, fontes) → cache primeiro */
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = req.url;
  if (!url.startsWith('http')) return;
  if (url.includes('raw.githubusercontent.com')) return;
  if (url.includes('api.github.com') || url.includes('.workers.dev')) return;   /* sempre ao vivo (horário dos dados, servidor) */
  if (url.includes('api.open-meteo.com') || url.includes('api.bigdatacloud.net')) return;   /* clima sempre ao vivo */
  if (url.includes('/coletor/')) return;                  /* coletor: sempre a versão mais nova */

  const sameOrigin = new URL(url).origin === self.location.origin;

  /* v207: Cache-First puro para estáticos (cada versão já troca CACHE_NAME, evitando ~120 revalidações por abertura). */
  const path = new URL(url).pathname;
  if (sameOrigin && req.mode !== 'navigate' && !path.includes('/data/') && /\.(js|css|svg|png|jpg|webp|woff2?|mp4|json)$/.test(path) && !/manifest[^/]*\.json$/.test(path)) {
    e.respondWith(
      caches.match(req, { ignoreSearch: true }).then(cached => {
        if (cached) return cached;
        return fetch(req, { cache: 'no-cache' }).then(resp => {
          if (resp && resp.ok) { const clone = resp.clone(); caches.open(CACHE_NAME).then(c => c.put(req, clone)); }
          return resp;
        });
      })
    );
    return;
  }

  /* v249: aviso de versão nova — sempre da rede, nunca guardado */
  if (sameOrigin && /\/data\/versao\.json$/.test(path)) return;

  /* v249: páginas (index, login…) — CACHE PRIMEIRO dentro da mesma versão.
     A cópia guardada é a desta versão (pré-carregada na instalação, junto com os js/css dela),
     então abre na hora, sem esperar a rede. Versão nova = sw.js novo = cache novo + recarga (app.js). */
  if (sameOrigin && (req.mode === 'navigate' || /\.html?$/.test(path) || path.endsWith('/'))) {
    e.respondWith(
      caches.match(req, { ignoreSearch: true })
        .then(cached => cached ? _cleanResp(cached) : fetch(req, { cache: 'no-cache' }).then(resp => {
          const clean = _cleanResp(resp);
          if (clean && clean.ok) { const clone = clean.clone(); caches.open(CACHE_NAME).then(c => c.put(req, clone)); }
          return clean;
        }))
        .catch(() => (req.mode === 'navigate' ? caches.match('index.html') : Promise.resolve(null)).then(r => (r ? _cleanResp(r) : Response.error())))
    );
    return;
  }

  /* v249: dados de apoio do app (/data/: siglas, nodes, ots, seeds) — mostra o guardado na hora
     e atualiza a cópia em segundo plano para a próxima vez (stale-while-revalidate) */
  if (sameOrigin && path.includes('/data/')) {
    e.respondWith(caches.open(CACHE_NAME).then(async c => {
      const cached = await c.match(req, { ignoreSearch: true });
      /* cópia com menos de 6 h: nem consulta a rede (siglas.json tem 11 MB) */
      const idade = cached ? Date.now() - (Date.parse(cached.headers.get('date') || '') || 0) : Infinity;
      if (cached && idade < 6 * 3600000) return cached;
      const rede = fetch(req, { cache: 'no-cache' }).then(resp => {
        if (resp && resp.ok) c.put(req, resp.clone());
        return resp;
      });
      if (cached) { e.waitUntil(rede.catch(() => { })); return cached; }
      return rede.catch(() => Response.error());
    }));
    return;
  }

  if (sameOrigin) {
    e.respondWith(
      fetch(req, { cache: 'no-cache' })
        .then(resp => {
          if (resp && resp.ok) {
            const clone = resp.clone();
            caches.open(CACHE_NAME).then(c => c.put(req, clone));
          }
          return resp;
        })
        .catch(() => caches.match(req, { ignoreSearch: true })
          /* v82: a página inicial só substitui navegação; arquivo que falhou devolve erro de verdade */
          .then(r => r || (req.mode === 'navigate' ? caches.match('index.html') : null))
          .then(r => r || Response.error()))
    );
    return;
  }

  e.respondWith(
    caches.match(req).then(cached => cached || fetch(req).then(resp => {
      if (resp && (resp.ok || resp.type === 'opaque')) {
        const clone = resp.clone();
        caches.open(CACHE_NAME).then(c => c.put(req, clone));
      }
      return resp;
    }))
  );
});

/* Clique numa notificação de ticket novo: traz o SIR para frente e abre o ticket */
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const data = e.notification.data || {};
  e.waitUntil((async () => {
    /* v145: aviso de cadastro aprovado/recusado → abre a tela de login */
    if (data.acesso) { await self.clients.openWindow('pages/login.html?acesso=' + encodeURIComponent(data.acesso)); return; }
    const all = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    let client = all.find(c => c.url.includes('index.html') || c.url.endsWith('/')) || all[0];
    if (client) { try { await client.focus(); } catch (err) { } }
    else { client = await self.clients.openWindow('index.html'); }
    if (client) client.postMessage({ type: 'sir-notification-click', ...data });
  })());
});

/* Push do servidor (chega mesmo com o SIR fechado) */
self.addEventListener('push', e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (err) { d = { title: 'SIR', body: e.data ? e.data.text() : '' }; }
  const data = d.data || {};
  e.waitUntil(self.registration.showNotification(d.title || 'SIR · ticket novo', {
    body: d.body || '',
    icon: SW_ICONE,
    badge: SW_ICONE,
    tag: data.acesso ? 'sir-acesso' : data.pendentes ? 'sir-pendentes' : data.notaCr ? 'sir-cr-' + data.ticket : data.ticket ? 'sir-' + data.tk + '-' + data.ticket : 'sir-novos',
    renotify: true,
    requireInteraction: true,      /* PC: fica na tela até você fechar */
    silent: false,
    vibrate: [200, 100, 200],      /* Android */
    timestamp: Date.now(),
    data,
  }));
});
