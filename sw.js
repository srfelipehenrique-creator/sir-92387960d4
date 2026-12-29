/* v262: o SIR saiu do GitHub Pages. Este service worker substitui o antigo, apaga os caches
   deste endereço, se desinstala e leva as abas abertas para https://sir-coprede.pages.dev */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    try { const ks = await caches.keys(); await Promise.all(ks.map(k => caches.delete(k))); } catch (err) { /* segue */ }
    try { await self.registration.unregister(); } catch (err) { /* segue */ }
    const abas = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const c of abas) {
      try {
        const u = new URL(c.url);
        let p = u.pathname.replace(/^\/sir-92387960d4/, '').replace(/\/index\.html$/, '/').replace(/\.html$/, '') || '/';
        c.navigate('https://sir-coprede.pages.dev' + p + u.search + u.hash);
      } catch (err) { /* segue */ }
    }
  })());
});
self.addEventListener('fetch', () => { /* sem cache: tudo vai direto para a rede */ });
