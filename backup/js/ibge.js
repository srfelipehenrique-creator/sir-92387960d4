/* v174 — Municípios oficiais do IBGE (RJ e ES) — API de Localidades, sem chave.
   Guardado no aparelho por 180 dias; sem internet usa o último cache (ou nada).
   Uso: SirIbge.codigo('Niterói', 'RJ') → { id: 3303302, nome: 'NITERÓI' } */
const SirIbge = (function () {
  const KEY = 'sir_ibge_mun_v1', TTL = 180 * 86400000;
  const UFS = { RJ: 33, ES: 32 };
  const URL = uf => `https://servicodados.ibge.gov.br/api/v1/localidades/estados/${uf}/municipios?orderBy=nome`;
  const norm = s => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase().replace(/\s+/g, ' ').trim();

  function _ler() { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { return {}; } }
  function _gravar(v) { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) { window._sirIgnora?.(e, 'ibge:11'); } }

  /* Lista de municípios da UF (RJ/ES). Busca na rede só se o cache venceu. */
  async function carregar(sigla) {
    const uf = String(sigla || '').toUpperCase(), cod = UFS[uf];
    if (!cod) return [];
    const cache = _ler(), item = cache[uf];
    if (item && Date.now() - item.at < TTL) return item.mun;
    try {
      const r = await fetch(URL(cod), { cache: 'no-store' });
      if (!r.ok) throw new Error('ibge ' + r.status);
      const j = await r.json();
      const mun = (Array.isArray(j) ? j : [])
        .filter(m => m && Number.isInteger(m.id) && typeof m.nome === 'string')
        .map(m => ({ id: m.id, nome: norm(m.nome) }));
      if (!mun.length) throw new Error('vazio');
      const novo = _ler(); novo[uf] = { at: Date.now(), mun }; _gravar(novo);
      return mun;
    } catch (e) {
      return item ? item.mun : [];   /* sem internet: usa o último cache, se existir */
    }
  }

  /* Acha o município pelo nome (sem acento, sem caixa) dentro da UF; devolve { id, nome } ou null */
  function codigo(nome, sigla) {
    const uf = String(sigla || '').toUpperCase(), n = norm(nome);
    const lista = (_ler()[uf] || {}).mun || [];
    return lista.find(m => m.nome === n) || null;
  }

  /* Sugestões para um texto digitado pela pessoa (começa com / contém) */
  function sugerir(texto, sigla, max = 8) {
    const t = norm(texto);
    if (t.length < 2) return [];
    const lista = (_ler()[String(sigla || '').toUpperCase()] || {}).mun || [];
    const ini = lista.filter(m => m.nome.startsWith(t)), meio = lista.filter(m => !m.nome.startsWith(t) && m.nome.includes(t));
    return [...ini, ...meio].slice(0, max);
  }

  /* Carrega RJ e ES quando o aparelho está ocioso e com internet (não atrasa o painel) */
  function aquecer() {
    if (!navigator.onLine) return;
    const go = () => { carregar('RJ'); carregar('ES'); };
    if ('requestIdleCallback' in window) requestIdleCallback(go, { timeout: 8000 }); else setTimeout(go, 4000);
  }

  return { carregar, codigo, sugerir, normaliza: norm, aquecer };
})();
if (typeof window !== 'undefined') { window.SirIbge = SirIbge; SirIbge.aquecer(); }
if (typeof module !== 'undefined') module.exports = SirIbge;
