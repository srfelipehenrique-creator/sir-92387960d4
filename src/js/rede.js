/* ══════════════════════════════════════════════════════════════
   v273 — Camada de rede do painel (por enquanto só na BACKUP)
   Envolve o fetch do navegador, sem mudar nenhuma chamada existente:
   1. Chamadas duplicadas: o mesmo GET pedido de novo enquanto o primeiro
      ainda não voltou reaproveita a mesma resposta (uma ida ao servidor só).
   2. Tempo limite: GET para fora do painel que não tem limite próprio
      desiste em 12 s (antes podia ficar pendurado para sempre).
   3. Cache por aparelho dos dados que quase não mudam e são muito
      consultados: municípios do IBGE (7 dias), endereço por coordenada
      (7 dias), localização por IP (1 dia) e clima (10 min).
   4. Rastreio de lentidão: cada chamada que passa de 2,5 s fica registrada
      (últimas 50) — no console do navegador: sirLentas().
   O que vai para o nosso servidor (notas, lixeira, login…) só ganha os
   itens 1 e 4: nada é guardado em cache nem cortado por tempo.
   ══════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (!/\/backup\//.test(location.pathname) || !window.fetch) return;
  const nativo = window.fetch.bind(window);
  const voando = new Map();          /* url → Promise<Response> (GET em andamento) */
  const lentas = [];
  const LENTA_MS = 2500, TEMPO_MS = 12000;
  const CACHE = 'sir-api-v1';
  const TTL = [
    [/servicodados\.ibge\.gov\.br/, 7 * 864e5],
    [/nominatim\.openstreetmap\.org/, 7 * 864e5],
    [/api\.bigdatacloud\.net/, 864e5],
    [/api\.open-meteo\.com/, 10 * 6e4]
  ];
  const ttlDe = url => { const t = TTL.find(([re]) => re.test(url)); return t ? t[1] : 0; };

  function anotar(url, ms, ok) {
    if (ms < LENTA_MS) return;
    const u = url.replace(/([?&](key|token|k)=)[^&]+/gi, '$1…');   /* nada de chave no registro */
    lentas.push({ quando: new Date().toLocaleTimeString('pt-BR'), ms: Math.round(ms), ok, url: u.slice(0, 160) });
    if (lentas.length > 50) lentas.shift();
    console.info(`[SIR rede] lenta: ${Math.round(ms)} ms ${ok ? '' : '(falhou) '}— ${u.slice(0, 120)}`);
  }
  window.sirLentas = () => { console.table(lentas); return lentas.slice(); };

  async function doCache(url, ttl) {
    try {
      const c = await caches.open(CACHE), r = await c.match(url);
      if (!r) return null;
      const em = +r.headers.get('x-sir-em') || 0;
      return Date.now() - em < ttl ? r : null;
    } catch (e) { return null; }
  }
  async function guardar(url, res) {
    try {
      if (!res.ok) return;
      const corpo = await res.clone().blob();
      const h = new Headers(res.headers); h.set('x-sir-em', String(Date.now()));
      const c = await caches.open(CACHE);
      await c.put(url, new Response(corpo, { status: res.status, statusText: res.statusText, headers: h }));
    } catch (e) { window._sirIgnora?.(e, 'rede:cache'); }
  }

  window.fetch = function (entrada, opcoes) {
    let url, metodo;
    try {
      url = typeof entrada === 'string' ? entrada : (entrada && entrada.url) || String(entrada);
      metodo = ((opcoes && opcoes.method) || (entrada && entrada.method) || 'GET').toUpperCase();
    } catch (e) { return nativo(entrada, opcoes); }
    const t0 = performance.now();
    const fora = /^https?:/i.test(url) && new URL(url, location.href).origin !== location.origin;
    const nossoServidor = typeof SIR_PUSH_URL === 'string' && SIR_PUSH_URL && url.startsWith(SIR_PUSH_URL.replace(/\/+$/, ''));

    if (metodo !== 'GET' || (opcoes && opcoes.body)) {
      return nativo(entrada, opcoes).then(r => { anotar(url, performance.now() - t0, r.ok); return r; },
                                          e => { anotar(url, performance.now() - t0, false); throw e; });
    }

    const ttl = fora && !nossoServidor ? ttlDe(url) : 0;
    /* só GET simples (URL sem cabeçalhos/credenciais próprias) é deduplicado ou cortado por tempo */
    const simples = typeof entrada === 'string' && !(opcoes && (opcoes.headers || opcoes.credentials || opcoes.cache));
    const semLimite = simples && !(opcoes && opcoes.signal);
    const chave = url;
    if (voando.has(chave) && semLimite) return voando.get(chave).then(r => r.clone());

    const p = (async () => {
      if (ttl) { const c = await doCache(url, ttl); if (c) return c; }
      let op = opcoes, timer = null;
      if (fora && !nossoServidor && semLimite && typeof AbortController === 'function') {
        const ac = new AbortController();
        timer = setTimeout(() => ac.abort(new DOMException('Tempo esgotado (12 s)', 'TimeoutError')), TEMPO_MS);
        op = Object.assign({}, opcoes, { signal: ac.signal });
      }
      try {
        const r = await nativo(entrada, op);
        anotar(url, performance.now() - t0, r.ok);
        if (ttl) guardar(url, r);
        return r;
      } catch (e) { anotar(url, performance.now() - t0, false); throw e; }
      finally { if (timer) clearTimeout(timer); }
    })();
    if (semLimite) {
      voando.set(chave, p);
      p.then(() => voando.delete(chave), () => voando.delete(chave));
      return p.then(r => r.clone());
    }
    return p;
  };
})();
