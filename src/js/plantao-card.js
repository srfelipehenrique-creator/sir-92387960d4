/* v371 — Plantão de hoje no resumo do card de CF: quantas equipes, a situação de cada uma e os empréstimos.
   Sem nomes: o servidor (op 'plantao') manda só área, turno, horário, destino do empréstimo e ausência. */
(function () {
  'use strict';
  const VALE_MS = 120000, NIVEIS = ['apoio', 'coprede', 'gestor', 'gmaster', 'gerencia', 'dev'];
  const TURNO = { M: 'da manhã', T: 'da tarde', N: 'da noite', P: 'de plantão', TR: 'em treinamento', BP: 'da base parceira' };
  const P = { dia: '', at: 0, itens: null, erro: false, indo: false };
  const min = h => { const m = /^(\d\d):(\d\d)$/.exec(h || ''); return m ? +m[1] * 60 + +m[2] : null; };
  const area = cf => String((typeof CF_NAMES !== 'undefined' && CF_NAMES[cf]) || cf).replace(/ - RJ$/, '');
  const eq = n => `${n} equipe${n === 1 ? '' : 's'}`;
  const pode = () => typeof sirUsuario === 'function' && NIVEIS.includes((sirUsuario() || {}).nivel);
  const chaveDia = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}|${d.getDate()}`;

  async function buscar() {
    const s = typeof sirSessao === 'function' ? sirSessao() : null, d = new Date(), k = chaveDia(d);
    if (P.indo || !s || !s.token || typeof SIR_PUSH_URL !== 'string' || (P.dia === k && Date.now() - P.at < VALE_MS)) return;
    P.indo = true;
    try {
      const r = await fetch(SIR_PUSH_URL.replace(/\/+$/, '') + '/escala', { method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key: s.token, op: 'plantao', mes: k.split('|')[0], dia: d.getDate() }) });
      if (!r.ok) throw new Error('http ' + r.status);
      P.itens = (await r.json()).itens || []; P.erro = false;
    } catch (e) {
      window._sirIgnora?.(e, 'plantao-card'); P.erro = true;
      if (P.dia !== k) P.itens = null;   /* virou o dia: não mostra o plantão de ontem */
    }
    P.dia = k; P.at = Date.now(); P.indo = false;
    if (typeof refreshV2Summaries === 'function') refreshV2Summaries();
  }

  function situacao(x, agora) {
    const a = min(x.hi), b = min(x.hf), vira = a !== null && b !== null && b <= a;
    if (x.aus) {
      const i = min(x.aus[0]), f = min(x.aus[1]);
      if (!(vira && i < b) && agora >= i && (f <= i || agora < f)) return 'ausente';
    }
    if (a === null || b === null || agora < a) return 'entra';
    return vira || agora < b ? 'campo' : 'fim';
  }
  /* agrupa os empréstimos por área e turno: "2 equipes da manhã emprestadas para Norte 1" */
  function emprestimos(l, outra) {
    const g = new Map();
    l.forEach(x => { const k = x[outra] + '|' + x.c; g.set(k, (g.get(k) || 0) + 1); });
    return [...g].map(([k, n]) => { const [cf, c] = k.split('|'); return { cf, n, turno: TURNO[c] || '' }; }).sort((a, b) => b.n - a.n);
  }
  function resumo(cf) {
    const d = new Date(), agora = d.getHours() * 60 + d.getMinutes();
    const meus = P.itens.filter(x => (x.para || x.cf) === cf).map(x => ({ ...x, st: situacao(x, agora) }));
    const n = k => meus.filter(x => x.st === k).length;
    const menor = (k, f) => meus.filter(x => x.st === k).map(f).filter(Boolean).sort()[0] || '';
    return { total: meus.length, campo: n('campo'), entra: n('entra'), ausente: n('ausente'), fim: n('fim'), ordem: ['campo', 'entra', 'ausente', 'fim'].flatMap(k => meus.filter(x => x.st === k)),
      proxima: menor('entra', x => x.hi), volta: menor('ausente', x => x.aus && x.aus[1]),
      foram: emprestimos(P.itens.filter(x => x.cf === cf && x.para && x.para !== cf), 'para'), vieram: emprestimos(meus.filter(x => x.cf !== cf), 'cf') };
  }
  const fraseFoi = e => `${eq(e.n)} ${e.turno} emprestada${e.n === 1 ? '' : 's'} para ${area(e.cf)}`;
  const fraseVeio = e => `${eq(e.n)} ${e.turno} ${e.n === 1 ? 'veio' : 'vieram'} de ${area(e.cf)}`;

  window.sirPlantaoHTML = function (cf) {
    if (!pode()) return '';
    buscar();
    const cx = (corpo, extra) => `<div class="v2-pl" data-cf-hub="${escapeHtml(cf)}" role="button" tabindex="0" title="Abrir o resumo do CF"><div class="v2-pl-top"><span class="v2-sum-h">PLANTÃO HOJE</span>${extra || ''}</div>${corpo}</div>`;
    if (!P.itens) return cx(`<div class="v2-sum-empty">${P.erro ? 'Escala indisponível agora' : 'Carregando a escala…'}</div>`);
    const r = resumo(cf);
    const st = (k, n, txt) => (n ? `<span class="v2-pl-st is-${k}"><i></i><b>${n}</b> ${txt}</span>` : '');
    const linha = [st('campo', r.campo, 'em campo'), st('entra', r.entra, r.entra === 1 ? `entra às ${escapeHtml(r.proxima)}` : `entram, a próxima às ${escapeHtml(r.proxima)}`),
      st('ausente', r.ausente, `ausente${r.ausente === 1 ? '' : 's'}${r.volta ? `, volta às ${escapeHtml(r.volta)}` : ''}`), st('fim', r.fim, `encerr${r.fim === 1 ? 'ou' : 'aram'} o turno`)].join('');
    const emp = r.foram.map(e => `<div class="v2-pl-emp is-foi"><span aria-hidden="true">↗</span>${escapeHtml(fraseFoi(e))}</div>`).join('')
      + r.vieram.map(e => `<div class="v2-pl-emp is-veio"><span aria-hidden="true">↙</span>${escapeHtml(fraseVeio(e))}</div>`).join('');
    return cx((r.total ? `<div class="v2-pl-barra" aria-hidden="true">${r.ordem.map(x => `<i class="is-${x.st}${x.cf !== cf ? ' is-de-fora' : ''}"></i>`).join('')}</div><div class="v2-pl-sts">${linha}</div>`
      : '<div class="v2-sum-empty">Nenhuma equipe disponível na escala de hoje</div>') + emp, r.total ? `<span class="v2-pl-tot"><b>${r.total}</b> equipe${r.total === 1 ? '' : 's'}</span>` : '');
  };
  /* o mesmo resumo na mensagem copiada do card */
  window.sirPlantaoLinhas = function (cf) {
    if (!pode() || !P.itens || P.dia !== chaveDia(new Date())) return [];
    const r = resumo(cf), L = ['', `👷 *PLANTÃO HOJE* (${eq(r.total)})`];
    if (r.campo) L.push(`🟢 Em campo: *${r.campo}*`);
    if (r.entra) L.push(`🔵 ${r.entra === 1 ? 'Entra' : 'Entram'} depois: *${r.entra}*${r.proxima ? ` (${r.proxima})` : ''}`);
    if (r.ausente) L.push(`🟠 Ausente: *${r.ausente}*${r.volta ? ` (volta às ${r.volta})` : ''}`);
    if (r.fim) L.push(`⚪ Turno encerrado: *${r.fim}*`);
    r.foram.forEach(e => L.push('↗️ ' + fraseFoi(e))); r.vieram.forEach(e => L.push('↙️ ' + fraseVeio(e)));
    return L;
  };
})();
