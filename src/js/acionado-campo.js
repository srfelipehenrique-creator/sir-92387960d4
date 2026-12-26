/* ══════════════════════════════════════════════════════════════
   v389 — "Acionado" nos cards de Em campo agora
   - Quando um técnico foi acionado (botão Acionamento), o card dele mostra
     "Acionado RAL 828870/2026" e, se houver mais, uma segunda linha.
   - Marca no DOM (funciona com o painel comum e com o React); repete quando o painel redesenha.
   ══════════════════════════════════════════════════════════════ */
(function () {
  const norm = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').trim().toLowerCase();
  const esc = s => (typeof escapeHtml === 'function' ? escapeHtml(s) : String(s || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])));

  function porNome() {
    const m = typeof window.acionamentoMapa === 'function' ? window.acionamentoMapa() : {};
    const out = new Map();
    for (const [identity, lista] of Object.entries(m || {})) {
      const p = String(identity).split('::');
      const rotulo = `${String(p[0] || '').toUpperCase()} ${p[1] || ''}`.trim();
      for (const x of (Array.isArray(lista) ? lista : [])) {
        if (!x || !x.nome) continue;
        const k = norm(x.nome);
        if (!out.has(k)) out.set(k, []);
        out.get(k).push(rotulo);
      }
    }
    return out;
  }

  function montar(rotulos) {
    const [a, ...resto] = rotulos;
    const l2 = resto.length ? `<span class="acion-campo-l2">+ ${esc(resto.slice(0, 2).join(' · '))}${resto.length > 2 ? ` · +${resto.length - 2}` : ''}</span>` : '';
    return `<div class="acion-campo" data-acion-k="${esc(rotulos.join('|'))}"><span class="acion-campo-l1"><b>ACIONADO</b> ${esc(a)}</span>${l2}</div>`;
  }

  function decorar() {
    const mapa = porNome();
    document.querySelectorAll('.esc-live-card').forEach(card => {
      const txt = norm(card.textContent);
      let achados = [];
      for (const [k, rot] of mapa) if (k && txt.includes(k)) achados = achados.concat(rot);
      achados = [...new Set(achados)];
      const tag = card.querySelector(':scope > .acion-campo');
      if (!achados.length) { if (tag) tag.remove(); return; }
      if (tag && tag.dataset.acionK === achados.join('|')) return;   /* já está certo: não mexe (evita laço) */
      if (tag) tag.remove();
      card.insertAdjacentHTML('beforeend', montar(achados));
    });
  }

  let t = 0;
  const agendar = () => { clearTimeout(t); t = setTimeout(decorar, 80); };
  window.acionadoCampoAtualizar = agendar;
  new MutationObserver(agendar).observe(document.body || document.documentElement, { childList: true, subtree: true });
  if (document.readyState !== 'loading') agendar(); else document.addEventListener('DOMContentLoaded', agendar, { once: true });
})();
