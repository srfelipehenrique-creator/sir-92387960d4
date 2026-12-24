/* ══════════════════════════════════════════════════════════════
   Carregamento sob demanda (Lazy-Load) de módulos pesados (v207)
   Evita baixar/parsear CSS e JS de dashboards auxiliares no boot
   inicial do painel. Cada módulo é carregado 1 única vez no 1º clique.
   ══════════════════════════════════════════════════════════════ */
(function (global) {
  'use strict';

  const cssPromises = new Map();
  const jsPromises = new Map();

  function loadCss(href) {
    if (cssPromises.has(href)) return cssPromises.get(href);
    const p = new Promise((resolve, reject) => {
      if (document.querySelector(`link[rel="stylesheet"][href="${href}"]`)) {
        resolve();
        return;
      }
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = href;
      link.onload = () => resolve();
      link.onerror = () => {
        cssPromises.delete(href);
        link.remove();
        reject(new Error('css:' + href));
      };
      document.head.appendChild(link);
    });
    cssPromises.set(href, p);
    return p;
  }

  function loadJs(src) {
    if (jsPromises.has(src)) return jsPromises.get(src);
    const p = new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = src;
      s.async = false;
      s.onload = () => resolve();
      s.onerror = () => {
        jsPromises.delete(src);
        s.remove();
        reject(new Error('js:' + src));
      };
      document.head.appendChild(s);
    });
    jsPromises.set(src, p);
    return p;
  }

  /* v279: "opcionais" baixam junto, em paralelo, mas uma falha neles não impede o módulo de abrir */
  async function loadBundle(cssList, jsList, opcionais) {
    (opcionais || []).forEach(src => loadJs(src).catch(() => {}));
    const cssTask = Promise.all((cssList || []).map(loadCss));
    for (const src of (jsList || [])) {
      await loadJs(src);
    }
    await cssTask;
  }

  /* v273: esqueleto de janela (cabeçalho + linhas cinza pulsando) enquanto o módulo baixa */
  function esqueletoModulo() {
    if (document.getElementById('sk-modulo')) return;
    const d = document.createElement('div');
    d.id = 'sk-modulo'; d.className = 'sk-modulo'; d.setAttribute('role', 'status'); d.setAttribute('aria-label', 'Carregando…');
    d.innerHTML = '<div class="sk-janela"><div class="sk sk-titulo"></div><div class="sk-linha-btns"><i class="sk"></i><i class="sk"></i><i class="sk"></i></div>'
      + Array.from({ length: 6 }, () => '<div class="sk sk-linha"></div>').join('') + '</div>';
    document.body.appendChild(d);
  }
  function tirarEsqueleto() { document.getElementById('sk-modulo')?.remove(); }

  /* v269: mapa função → arquivos, usado pelo aquecimento por intenção (abaixo) */
  const registro = new Map();
  /* v358: anota a tela aberta (js/leve.js usa para pré-carregar as mais usadas); depois de carregada, a função real passa por aqui também */
  function usou(fn) { try { global.SirLazy?.aoAbrir?.(fn); } catch (e) { global._sirIgnora?.(e, 'lazy:uso'); } }

  function registerLazy(fnName, cssList, jsList, opcionais) {
    if (typeof global[fnName] === 'function') return;
    registro.set(fnName, [cssList, jsList, opcionais]);
    const stub = async function () {
      const args = arguments;
      usou(fnName);
      /* v273: se o módulo demorar mais de 150 ms para chegar, mostra um esqueleto da janela (v311: nas duas versões) */
      const skT = setTimeout(esqueletoModulo, 150);
      try {
        await loadBundle(cssList, jsList, opcionais);
        clearTimeout(skT); tirarEsqueleto();
        if (typeof global[fnName] === 'function' && global[fnName] !== stub) {
          return global[fnName].apply(this, args);
        }
        throw new Error('fn-missing:' + fnName);
      } catch (e) {
        clearTimeout(skT); tirarEsqueleto();
        if (typeof global.showActionToast === 'function') {
          global.showActionToast('Não foi possível abrir o módulo agora (verifique sua conexão)', 'error');
        }
      }
    };
    global[fnName] = stub;
  }

  registerLazy('openEscala', ['css/escala.css'], ['js/escala.js']);
  registerLazy('openApoioTecnico', ['css/apoio-tecnico.css'], ['js/apoio-tecnico.js']);
  registerLazy('openRelatorios', ['css/relatorios.css'], ['js/relatorios.js']);
  registerLazy('openTratamentoOps', ['css/gestao-dash.css'], ['js/gestao-shared.js', 'js/tratamento-ops.js']);
  registerLazy('openBfmDash', ['css/gestao-dash.css'], ['js/gestao-shared.js', 'js/bfm-dash.js']);
  registerLazy('openGestaoSimples', ['css/gestao-simples.css'], ['js/gestao-simples.js']);
  registerLazy('openBuscadorDev', ['css/buscador-dev.css'], ['js/buscador-dev.js']);
  registerLazy('openMapaCalorDash', ['css/gestao-dash.css'], ['js/gestao-shared.js', 'js/mapa-calor-dash.js']);
  registerLazy('openCfHub', ['css/escala.css', 'css/gestao-dash.css', 'css/cf-hub.css'], ['js/gestao-shared.js', 'js/cf-hub.js']);
  registerLazy('openSirVisao', ['css/sir-visao.css'], ['js/sir-regras.js', 'js/sir-visao.js']);
  /* v279: na BACKUP o Painel Geral usa os cartões React — baixa o react-ilhas.js junto (e no aquecimento),
     para os cartões novos já aparecerem na primeira abertura, sem trocar os antigos na frente do usuário */
  registerLazy('openPainelGeral', ['css/painel-geral.css'], ['js/sir-regras.js', 'js/painel-geral.js'],
    ['js/react-ilhas.js']);
  registerLazy('openEstatisticas', ['css/estatisticas.css'], ['js/estatisticas.js']);   /* v346 */
  registerLazy('openExportDev', [], ['js/export-dev.js']);

  /* v269 — Aquecimento por intenção: ao passar o mouse, focar com o teclado ou encostar o dedo
     num botão de módulo sob demanda, os arquivos começam a baixar. Até o clique (~150–300 ms)
     eles já chegaram, então a tela abre na hora — e quem nunca chega perto do botão não baixa nada. */
  const aquecidos = new Set();
  function aquecer(e) {
    const el = e.target && e.target.closest ? e.target.closest('[onclick]') : null;
    if (!el) return;
    const m = /^\s*(?:window\.)?([A-Za-z_$][\w$]*)\s*\(/.exec(el.getAttribute('onclick') || '');
    if (m) aquecerFn(m[1]);
  }
  function aquecerFn(fn) {
    if (aquecidos.has(fn) || !registro.has(fn)) return Promise.resolve();
    aquecidos.add(fn);
    const [css, js, opc] = registro.get(fn);
    return loadBundle(css, js, opc).then(() => {
      const real = global[fn];   /* pré-carregada: a abertura continua contando no uso */
      if (typeof real === 'function' && !real._sirUso) { const f = function () { usou(fn); return real.apply(this, arguments); }; f._sirUso = true; global[fn] = f; }
    }).catch(() => { aquecidos.delete(fn); });   /* falhou: tenta de novo no próximo gesto */
  }
  document.addEventListener('pointerover', aquecer, { passive: true });
  document.addEventListener('focusin', aquecer, { passive: true });
  document.addEventListener('touchstart', aquecer, { passive: true });

  global.SirLazy = { loadCss, loadJs, loadBundle, aquecerFn };
})(window);
