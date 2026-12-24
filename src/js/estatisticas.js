/* ══════════════════════════════════════════════════════════════
   v346 — Estatísticas de uso (Menu → Estatísticas, só Desenvolvedor)
   Semana de quarta 00:00 a terça 23:59 (horário de Brasília). Os números vêm de js/uso.js → servidor (/uso).
   ══════════════════════════════════════════════════════════════ */
(function () {
  const esc = s => escapeHtml(String(s ?? ''));
  const DIAS = ['Quarta', 'Quinta', 'Sexta', 'Sábado', 'Domingo', 'Segunda', 'Terça'], FDS = [3, 4];
  const TEMAS = { natal: 'Natal', reveillon: 'Virada', dark: 'Escuro', light: 'Claro', claro: 'Claro Telecom' };
  const ORD = ['apoio', 'coprede', 'gestor', 'gmaster', 'gerencia', 'dev'];
  const soma = o => Object.values(o || {}).reduce((a, n) => a + n, 0);
  const pl = (n, um, varios) => `${n.toLocaleString('pt-BR')} ${n === 1 ? um : varios}`;
  const tempo = s => { const m = Math.round(s / 60); return m < 1 ? (s ? 'menos de 1 min' : '0 min') : m < 60 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 ? ' ' + String(m % 60).padStart(2, '0') : ''}`; };
  const data = (sem, d) => { const x = new Date(Date.parse(sem) + d * 86400000).toISOString(); return x.slice(8, 10) + '/' + x.slice(5, 7); };
  const periodo = sem => `${data(sem, 0)} a ${data(sem, 6)}`;
  let ov = null, foco = null, ger = 0, D = null, filtro = 'tudo', aberta = '';

  /* ── Índice de interesse (0–100). Na semana em andamento, as metas valem pelos dias que já passaram. ── */
  const META = { dias: 5, acessos: 15, horas: 10, telas: 5 };
  function interesse(p, dias) {
    const k = Math.min(5, dias) / 5, q = (v, m) => Math.min(1, v / m);
    const at = new Set(Object.keys(p.a || {}).map(x => x[0]).concat(Object.keys(p.s || {}))).size;
    const telas = Object.values(p.f || {}).filter(v => v[0] > v[2]).length;
    const partes = [
      ['Dias em que entrou', 40, q(at, Math.max(1, META.dias * k)), pl(at, 'dia', 'dias')],
      ['Tempo de uso', 25, q(soma(p.s) / 3600, META.horas * k), tempo(soma(p.s))],
      ['Acessos', 20, q(soma(p.a), META.acessos * k), pl(soma(p.a), 'acesso', 'acessos')],
      ['Variedade de telas', 15, q(telas, META.telas * k), pl(telas, 'tela', 'telas')],
    ].map(([n, peso, v, txt]) => ({ n, peso, pts: Math.round(peso * v), txt }));
    const total = partes.reduce((a, x) => a + x.pts, 0);
    return { total, partes, nivel: total >= 70 ? 'Alto' : total >= 40 ? 'Médio' : 'Baixo', dias: at };
  }
  const maior = o => Object.entries(o || {}).sort((a, b) => b[1] - a[1])[0];
  const porHora = (itens, dias) => { const h = Array(24).fill(0); itens.forEach(p => Object.entries(p.a || {}).forEach(([k, n]) => { const [d, x] = k.split('-').map(Number); if (dias.includes(d)) h[x] += n; })); return h; };
  const porDia = itens => { const v = Array(7).fill(0); itens.forEach(p => Object.entries(p.a || {}).forEach(([k, n]) => { v[+k[0]] += n; })); return v; };
  const pico = v => { const m = Math.max(...v); return m ? v.indexOf(m) : -1; };
  const faixa = h => `${h}h às ${h + 1}h`;

  /* Telas: [id, nome, nível, pessoas, aberturas, segundos, fechou rápido] */
  function telas(itens) {
    return Object.entries(USO_TELAS).map(([id, [nome, , nivel]]) => {
      const us = itens.filter(p => p.f && p.f[id]), t = i => us.reduce((a, p) => a + p.f[id][i], 0);
      return { id, nome, nivel, pessoas: us.length, ab: t(0), s: t(1), rap: t(2), podem: itens.filter(p => ORD.indexOf(p.nivel) >= ORD.indexOf(nivel)).length };
    });
  }
  const desagrada = t => t.ab >= 3 && t.rap / t.ab >= 0.5;

  const barra = (rot, n, max, val, cls) => `<li class="est-lin${cls ? ' ' + cls : ''}"><span class="est-rot">${rot}</span><span class="est-tri" aria-hidden="true"><i style="width:${max ? Math.max(n ? 2 : 0, n / max * 100).toFixed(1) : 0}%"></i></span><span class="est-val">${val}</span></li>`;

  function horasHTML() {
    const dias = filtro === 'uteis' ? [0, 1, 2, 5, 6] : filtro === 'fds' ? FDS : [0, 1, 2, 3, 4, 5, 6];
    const h = porHora(D.itens, dias), m = Math.max(...h), pk = pico(h);
    const op = (v, t) => `<button type="button" data-est-filtro="${v}" class="${filtro === v ? 'on' : ''}" aria-pressed="${filtro === v}">${t}</button>`;
    return `<div class="est-seg" role="group" aria-label="Dias do gráfico de horários">${op('tudo', 'Semana toda')}${op('uteis', 'Dias úteis')}${op('fds', 'Fim de semana')}</div>
      ${m ? `<p class="est-txt">Pico das <b>${faixa(pk)}</b>, com ${pl(h[pk], 'acesso', 'acessos')}.</p>
      <div class="est-horas" role="img" aria-label="Acessos por hora: ${h.map((n, i) => n ? `${i}h ${n}` : '').filter(Boolean).join(', ')}">
        ${h.map((n, i) => `<div class="est-hr${i === pk ? ' pk' : ''}" title="${faixa(i)}: ${pl(n, 'acesso', 'acessos')}"><i style="height:${(n / m * 100).toFixed(1)}%"></i><span>${i % 3 ? '' : i + 'h'}</span></div>`).join('')}</div>`
      : '<p class="est-txt">Nenhum acesso nesses dias.</p>'}`;
  }

  function pessoaHTML(p, i, dias) {
    const it = interesse(p, dias), on = aberta === p.em, tm = maior(p.t), st = soma(p.t);
    const fs = Object.entries(p.f || {}).filter(([id]) => USO_TELAS[id]).map(([id, v]) => ({ nome: USO_TELAS[id][0], ab: v[0], s: v[1], rap: v[2] }));
    const gosta = fs.filter(f => !desagrada(f) && f.ab).sort((a, b) => b.s - a.s || b.ab - a.ab).slice(0, 4), naoGosta = fs.filter(desagrada);
    const h = porHora([p], [0, 1, 2, 3, 4, 5, 6]), d = porDia([p]);
    return `<li class="est-p"><button type="button" class="est-p-bt" data-est-p="${esc(p.em)}" aria-expanded="${on}" aria-controls="est-d-${i}">
        <span class="est-pos">${i + 1}</span>
        <span class="est-p-n"><b>${esc(p.nome || p.em)}</b><small>${pl(soma(p.a), 'acesso', 'acessos')} · ${pl(soma(p.l), 'login', 'logins')} · ${tempo(soma(p.s))}</small></span>
        <span class="est-int est-${it.nivel === 'Alto' ? 'alto' : it.nivel === 'Médio' ? 'medio' : 'baixo'}"><b>${it.total}</b><small>${it.nivel}</small></span></button>
      <div class="est-d" id="est-d-${i}" ${on ? '' : 'hidden'}>
        <dl class="est-dl">
          <div><dt>Nível</dt><dd>${esc(SIR_NIVEIS[p.nivel] || '—')}</dd></div>
          <div><dt>Entra mais</dt><dd>${pico(d) < 0 ? '—' : `${DIAS[pico(d)]}, das ${faixa(pico(h))}`}</dd></div>
          <div><dt>Pelo celular</dt><dd>${soma(p.a) ? Math.round((p.cel || 0) / soma(p.a) * 100) + '% dos acessos' : '—'}</dd></div>
          <div><dt>Tema mais usado</dt><dd>${tm ? `${TEMAS[tm[0]] || esc(tm[0])} (${Math.round(tm[1] / st * 100)}% do tempo)` : '—'}</dd></div>
          <div><dt>Agrada</dt><dd>${gosta.length ? gosta.map(f => `${f.nome} (${f.ab}×)`).join(', ') : 'Ainda sem sinal'}</dd></div>
          <div><dt>Não agrada</dt><dd>${naoGosta.length ? naoGosta.map(f => `${f.nome} (fechou rápido ${f.rap} de ${f.ab})`).join(', ') : 'Nenhum sinal'}</dd></div>
        </dl>
        <p class="est-sub">Como chegou a ${it.total} pontos</p>
        <ul class="est-lista est-pts">${it.partes.map(x => barra(x.n, x.pts, x.peso, `${x.pts} de ${x.peso} <small>${x.txt}</small>`)).join('')}</ul>
        <button type="button" class="est-link" data-est-fora="${esc(p.em)}">Não contar esta pessoa</button>
      </div></li>`;
  }

  function desenhar() {
    const I = D.itens.filter(p => soma(p.a) || soma(p.l) || soma(p.s)), atual = D.sem === D.agora.sem, dias = atual ? D.agora.d + 1 : 7;
    const i = D.semanas.indexOf(D.sem);
    const nav = `<div class="est-nav"><button type="button" data-est-sem="${D.semanas[i + 1] || ''}" ${D.semanas[i + 1] ? '' : 'disabled'} aria-label="Semana anterior">‹</button>
      <div><b>${periodo(D.sem)}</b><span>${atual ? 'Semana em andamento' : 'Semana fechada'} · quarta a terça</span></div>
      <button type="button" data-est-sem="${D.semanas[i - 1] || ''}" ${i > 0 ? '' : 'disabled'} aria-label="Próxima semana">›</button></div>`;
    const aviso = D.semAceite ? `<p class="est-nota">${pl(D.semAceite, 'pessoa ainda não aceitou', 'pessoas ainda não aceitaram')} os novos termos e não ${D.semAceite === 1 ? 'entra' : 'entram'} na contagem.</p>` : '';
    const fora = D.fora.length ? `<h3 class="est-h">Fora da contagem</h3><ul class="est-fora">${D.fora.map(p => `<li>${esc(p.nome)} <button type="button" class="est-link" data-est-volta="${esc(p.em)}">Voltar a contar</button></li>`).join('')}</ul>` : '';
    if (!I.length) return nav + `<p class="est-vazio">Ainda não há acessos nesta semana. A contagem começa quando cada pessoa aceita os novos termos.</p>${aviso}${fora}`;

    const total = I.reduce((a, p) => a + soma(p.a), 0), ant = D.anterior.reduce((a, p) => a + soma(p.a), 0);
    const pd = porDia(I), ph = porHora(I, [0, 1, 2, 3, 4, 5, 6]), md = Math.max(...pd), fds = pd[3] + pd[4];
    const lista = [...I].sort((a, b) => soma(b.a) - soma(a.a) || soma(b.l) - soma(a.l) || soma(b.s) - soma(a.s));
    const ts = telas(I), agrada = ts.filter(t => t.ab && !desagrada(t)).sort((a, b) => b.pessoas - a.pessoas || b.s - a.s).slice(0, 6);
    const ruim = ts.filter(desagrada).sort((a, b) => b.rap / b.ab - a.rap / a.ab), nunca = ts.filter(t => !t.ab && t.podem);
    /* temas */
    const tt = {}, ent = {}, sai = {}, prin = {};
    I.forEach(p => {
      Object.entries(p.t || {}).forEach(([t, s]) => { tt[t] = (tt[t] || 0) + s; });
      const m = maior(p.t); if (m) prin[m[0]] = (prin[m[0]] || 0) + 1;
      const de = new Set(), para = new Set(); Object.keys(p.tt || {}).forEach(k => { const [x, y] = k.split('>'); de.add(x); para.add(y); });
      de.forEach(x => { sai[x] = (sai[x] || 0) + 1; }); para.forEach(x => { ent[x] = (ent[x] || 0) + 1; });
    });
    const sT = soma(tt), temas = Object.keys({ ...tt, ...sai, ...ent }).sort((a, b) => (tt[b] || 0) - (tt[a] || 0));
    const comp = !atual && ant ? ` (${total >= ant ? '+' : '−'}${Math.abs(Math.round((total - ant) / ant * 100))}% sobre a anterior)` : '';

    return `${nav}${aviso}
      <div class="est-kpis">
        <div><span>Acessos</span><b>${total.toLocaleString('pt-BR')}</b><small>${pl(I.reduce((a, p) => a + soma(p.l), 0), 'login', 'logins')}${comp}</small></div>
        <div><span>Pessoas</span><b>${I.length}</b><small>de ${D.contas} com conta ativa</small></div>
        <div><span>Dia mais cheio</span><b>${md ? DIAS[pico(pd)] : '—'}</b><small>${pl(md, 'acesso', 'acessos')}</small></div>
        <div><span>Horário de pico</span><b>${pico(ph) < 0 ? '—' : pico(ph) + 'h'}</b><small>${pico(ph) < 0 ? '' : 'até ' + (pico(ph) + 1) + 'h'}</small></div>
      </div>
      <h3 class="est-h">Acessos por dia</h3>
      <p class="est-txt">Dias úteis: <b>${total - fds}</b> (${Math.round((total - fds) / (total || 1) * 100)}%). Fim de semana: <b>${fds}</b> (${total ? 100 - Math.round((total - fds) / total * 100) : 0}%).</p>
      <ul class="est-lista">${DIAS.map((d, n) => barra(`${d} <small>${data(D.sem, n)}</small>`, pd[n], md, atual && n >= dias ? '—' : pd[n], FDS.includes(n) ? 'fds' : '')).join('')}</ul>
      <h3 class="est-h">Acessos por hora</h3><div id="est-horas">${horasHTML()}</div>
      <h3 class="est-h">Quem mais entrou</h3><p class="est-txt">O número à direita é o nível de interesse, de 0 a 100. Toque na pessoa para ver os detalhes.</p>
      <ol class="est-pessoas">${lista.map((p, n) => pessoaHTML(p, n, dias)).join('')}</ol>
      <h3 class="est-h">O que agrada</h3>
      ${agrada.length ? `<ul class="est-lista">${agrada.map(t => barra(t.nome, t.pessoas, I.length, `${pl(t.pessoas, 'pessoa', 'pessoas')} <small>${t.ab}× · ${tempo(t.s)}</small>`)).join('')}</ul>` : '<p class="est-txt">Ninguém abriu telas nesta semana.</p>'}
      <h3 class="est-h">O que não agrada</h3>
      ${ruim.length ? `<p class="est-txt">Abertas e fechadas em menos de 8 segundos na maioria das vezes:</p><ul class="est-lista">${ruim.map(t => barra(t.nome, t.rap, t.ab, `${t.rap} de ${t.ab}`, 'ruim')).join('')}</ul>` : '<p class="est-txt">Nenhuma tela com sinal de rejeição.</p>'}
      ${nunca.length ? `<p class="est-txt"><b>Ninguém abriu:</b> ${nunca.map(t => t.nome).join(', ')}.</p>` : ''}
      <h3 class="est-h">Aceitação dos temas</h3>
      ${temas.length ? `<ul class="est-lista">${temas.map(t => barra(TEMAS[t] || esc(t), tt[t] || 0, sT, `${sT ? Math.round((tt[t] || 0) / sT * 100) : 0}% <small>do tempo</small>`, 'est-tema')
        .replace('</li>', `<small class="est-tema-d">Tema principal de ${pl(prin[t] || 0, 'pessoa', 'pessoas')} · ${pl(ent[t] || 0, 'escolheu', 'escolheram')} · ${pl(sai[t] || 0, 'trocou', 'trocaram')} por outro</small></li>`)).join('')}</ul>
      <p class="est-nota">Natal e Virada entram sozinhos nas datas deles. Para medir a aceitação, olhe quantas pessoas trocaram por outro.</p>` : '<p class="est-txt">Ainda sem tempo de uso medido.</p>'}
      ${fora}
      <details class="est-como"><summary>Como os números são calculados</summary>
        <p><b>Acesso:</b> cada vez que a pessoa abre o painel ou volta depois de 5 minutos fora. A mesma pessoa entrando e saindo conta todas as vezes. <b>Login:</b> entrada com senha e código.</p>
        <p><b>Tempo de uso:</b> painel à vista, com algum toque ou movimento nos últimos 10 minutos.</p>
        <p><b>Interesse:</b> dias em que entrou (40 pontos, máximo com ${META.dias} dias), tempo (25, com ${META.horas} h), acessos (20, com ${META.acessos}) e telas diferentes (15, com ${META.telas}). Na semana em andamento, as metas acompanham os dias que já passaram. Alto a partir de 70, médio a partir de 40.</p>
        <p><b>Agrada e não agrada</b> são indícios pelo uso, não a opinião da pessoa. Folga e férias também baixam o interesse. A versão backup não conta. O histórico fica 12 semanas.</p></details>`;
  }

  async function pedir(corpo) {
    try { const r = await _snPost('/uso', { key: _snKey(), ...corpo }); return r.status === 200 && r.body && r.body.ok ? r.body : null; }
    catch (e) { window._sirIgnora?.(e, 'estatisticas'); return null; }
  }
  async function carregar(sem) {
    const g = ++ger, c = ov.querySelector('#est-corpo');
    if (!D) c.innerHTML = '<p class="est-vazio" role="status">Buscando as estatísticas…</p>';
    c.setAttribute('aria-busy', 'true');
    const j = await pedir({ op: 'ler', sem });
    if (g !== ger) return;
    c.removeAttribute('aria-busy');
    if (!j) { if (D) showActionToast('Não consegui buscar agora. Confira a conexão.', 'error'); else c.innerHTML = '<p class="est-vazio">Não consegui buscar agora. Confira a conexão e toque em Atualizar.</p>'; return; }
    D = j; c.innerHTML = desenhar();
  }
  function fechar() { ger++; ov?.classList.remove('active'); if (foco && document.contains(foco)) foco.focus(); foco = null; }
  async function clique(e) {
    if (e.target === ov || e.target.closest('#est-x')) return fechar();
    const b = e.target.closest('button'); if (!b) return;
    const x = b.dataset;
    if (b.id === 'est-at') return carregar(D && D.sem);
    if (x.estSem) { aberta = ''; await carregar(x.estSem); ov.querySelector('.est-nav button:not(:disabled)')?.focus(); return; }
    if (x.estFiltro) { filtro = x.estFiltro; const h = ov.querySelector('#est-horas'); h.innerHTML = horasHTML(); h.querySelector('.on').focus(); return; }
    if (x.estP) {
      const abrir = b.getAttribute('aria-expanded') !== 'true';
      ov.querySelectorAll('[data-est-p]').forEach(y => { const on = abrir && y === b; y.setAttribute('aria-expanded', on); y.nextElementSibling.hidden = !on; });
      aberta = abrir ? x.estP : ''; return;
    }
    if (x.estFora || x.estVolta) {
      if (x.estFora && !confirm('Parar de contar o uso desta pessoa?\n\nO histórico de uso dela é apagado e não volta. Dá para voltar a contar depois, a partir do zero.')) return;
      b.disabled = true;
      const r = await pedir({ op: 'fora', em: x.estFora || x.estVolta, sim: !!x.estFora });
      if (!r) { b.disabled = false; showActionToast('Não consegui gravar. Tente de novo.', 'error'); return; }
      aberta = ''; carregar(D.sem);
    }
  }
  function openEstatisticas() {
    if (sirNivel() !== 'dev') { showActionToast('Opção exclusiva do Desenvolvedor.', 'error'); return; }
    if (!ov) {
      ov = document.createElement('div'); ov.className = 'modal-overlay'; ov.id = 'estatisticas-modal';
      ov.innerHTML = `<div class="modal-content est-modal" role="dialog" aria-modal="true" aria-labelledby="est-tit">
        <div class="modal-header"><div class="modal-title" id="est-tit">Estatísticas</div><div class="modal-tools"><button type="button" class="est-at" id="est-at">Atualizar</button><button type="button" class="modal-close-btn" id="est-x" aria-label="Fechar">&times;</button></div></div>
        <div class="est-body" id="est-corpo"></div></div>`;
      document.body.appendChild(ov);
      ov.addEventListener('click', clique);
      document.addEventListener('keydown', e => { 
        if (!ov.classList.contains('active')) return;
        if (e.key === 'Escape') return fechar();
        if (e.key !== 'Tab') return;   /* o foco não sai da janela */
        const fs = [...ov.querySelectorAll('button:not(:disabled), summary')].filter(x => x.getClientRects().length), ult = fs[fs.length - 1];
        if (!ov.contains(document.activeElement) || (e.shiftKey && document.activeElement === fs[0])) { e.preventDefault(); (e.shiftKey ? ult : fs[0]).focus(); }
        else if (!e.shiftKey && document.activeElement === ult) { e.preventDefault(); fs[0].focus(); }
      });
    }
    foco = document.activeElement; aberta = ''; ov.classList.add('active'); ov.querySelector('#est-x').focus(); carregar();
  }
  window.openEstatisticas = openEstatisticas;
})();
