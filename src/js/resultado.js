/* ══════════════════════════════════════════════════════════════
   v325 — Resultado: tempo de reparo e prazo, antes e depois de uma data
   (só BACKUP até o usuário liberar; Gestor Master para cima)
   Fonte: Lixeira. "Fechamento" = hora em que o chamado saiu da tela.
   Quando o painel ficou mais de 3 h sem registrar nada e 3 ou mais chamados
   saíram juntos, a hora real é desconhecida: esses ficam fora da conta.
   ══════════════════════════════════════════════════════════════ */
(function () {
  const H = 3600000, DIA = 24 * H, LS = 'sir_resultado_marco_v1', MINIMO = 30;
  const esc = s => escapeHtml(String(s ?? ''));
  const RESSALVA = 'A saída só é registrada com o painel aberto em algum aparelho seu. Por isso, usar mais o painel já pode encurtar o tempo medido. RAL associadas registradas antes da v325 ainda entram na conta. A comparação não prova que a melhora veio do painel.';
  let ov = null, dias = 30, marco = '', foco = null;

  const areas = () => {
    const u = sirUsuario() || {}, todas = Object.values(REGIONS).flatMap(c => Object.keys(c));
    return new Set(u.nivel === 'dev' || u.nivel === 'gerencia' ? todas : todas.filter(c => (u.areas || []).includes(c)));
  };
  function fechados() {
    const cfs = areas(), por = new Map(), todas = trashEntries().filter(e => e && e.item && e.at);
    /* lotes sem hora confiável: olha a Lixeira inteira (silêncio só nas áreas filtradas não é painel parado) */
    const ats = todas.map(e => e.at).sort((a, b) => a - b), incertos = [];
    for (let i = 0, ant = 0; i < ats.length;) {
      let j = i; while (j < ats.length && ats[j] - ats[i] < 60000) j++;
      if (j - i >= 3 && (!ant || ats[i] - ant > 3 * H)) incertos.push([ats[i], ats[j - 1]]);
      ant = ats[j - 1]; i = j;
    }
    const inc = new Set(); let z = 0;
    for (const t of ats) { while (z < incertos.length && incertos[z][1] < t) z++; if (z < incertos.length && t >= incertos[z][0]) inc.add(t); }
    for (const e of todas) {
      if ((e.tk !== 'ral' && e.tk !== 'rec') || !cfs.has(e.item.cfOrigem)) continue;
      const it = e.item; if (it.hfc || it.vinc) continue;
      const ab = parseAbertura(it.abertura); if (!ab || e.at <= ab) continue;
      const k = e.tk + normTicket(it.ticket), a = por.get(k);
      if (!a || e.at > a.at) por.set(k, { tk: e.tk, at: e.at, ab, dur: e.at - ab, ok: e.at - ab <= (e.tk === 'rec' ? 4 : 6) * H, incerto: inc.has(e.at) });
    }
    return [...por.values()].sort((a, b) => a.at - b.at);
  }
  function resumo(l) {
    const v = l.filter(x => !x.incerto), d = v.map(x => x.dur).sort((a, b) => a - b), n = v.length;
    return { n, incertos: l.length - n, ok: v.filter(x => x.ok).length, pct: n ? v.filter(x => x.ok).length / n * 100 : null,
      med: n ? (n % 2 ? d[(n - 1) / 2] : (d[n / 2 - 1] + d[n / 2]) / 2) : null };
  }
  const fmtDur = ms => { if (ms == null) return '—'; const m = Math.round(ms / 60000); return m >= 48 * 60 ? `${(m / 1440).toFixed(1).replace('.', ',')} dias` : `${Math.floor(m / 60)}h${String(m % 60).padStart(2, '0')}`; };
  const fmtPct = p => p == null ? '—' : Math.round(p) + '%';
  const dt = ms => new Date(ms).toLocaleDateString('pt-BR');
  const marcoMs = () => { const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(marco); return m ? new Date(+m[1], +m[2] - 1, +m[3]).getTime() : 0; };

  function comparar(tudo) {
    const agora = Date.now(), m = marcoMs(), usa = m && m < agora;
    const hoje = new Date(); hoje.setHours(0, 0, 0, 0);
    const corte = usa ? m : hoje.getTime() - (dias - 1) * DIA, fimB = Math.min(agora, corte + dias * DIA);
    const iniA = corte - (fimB - corte);   /* os dois lados têm sempre a mesma duração */
    const fatia = (tk, a, b) => resumo(tudo.filter(x => (!tk || x.tk === tk) && x.at >= a && x.at < b));
    const g = tk => ({ a: fatia(tk, iniA, corte), b: fatia(tk, corte, fimB + 1) });
    return { usa, iniA, corte, fimB, tot: g(''), ral: g('ral'), rec: g('rec'), primeiro: tudo.length ? tudo[0].at : 0 };
  }
  /* A frase do topo. Só afirma com amostra mínima nos dois lados e o período anterior inteiro registrado */
  function frase(c) {
    const { a, b } = c.tot;
    if (c.primeiro > c.iniA + 2 * DIA) return `Ainda não dá para comparar: o painel só tem registros desde ${c.primeiro ? dt(c.primeiro) : 'agora'}.`;
    if (a.n < MINIMO || b.n < MINIMO) return `Poucos chamados para comparar (${a.n} antes, ${b.n} depois). O mínimo é ${MINIMO} em cada período.`;
    const dp = Math.round(b.pct) - Math.round(a.pct), dm = b.med - a.med;
    const p1 = dp ? `O prazo cumprido ${dp > 0 ? 'subiu' : 'caiu'} ${Math.abs(dp)} ponto${Math.abs(dp) > 1 ? 's' : ''}` : 'O prazo cumprido ficou igual';
    const p2 = Math.abs(dm) < 5 * 60000 ? 'o tempo de reparo ficou igual' : `o tempo de reparo ${dm < 0 ? 'caiu' : 'subiu'} ${fmtDur(Math.abs(dm))}`;
    const extra = dp > 0 ? Math.round((b.pct - a.pct) / 100 * b.n) : 0;
    return `${p1} e ${p2}.${extra > 0 ? ` No ritmo de antes, cerca de ${extra} chamado${extra > 1 ? 's' : ''} a mais ${extra > 1 ? 'teriam' : 'teria'} estourado o prazo.` : ''}`;
  }
  function semanas(tudo) {
    const seg = new Date(); seg.setHours(0, 0, 0, 0); seg.setDate(seg.getDate() - (seg.getDay() + 6) % 7);
    return Array.from({ length: 8 }, (_, i) => {
      const a = new Date(seg); a.setDate(a.getDate() - 7 * (7 - i)); const b = new Date(a); b.setDate(b.getDate() + 7);
      return { a: a.getTime(), ...resumo(tudo.filter(x => x.at >= a.getTime() && x.at < b.getTime())) };
    });
  }
  const periodo = c => `Antes: ${dt(c.iniA)} a ${dt(c.corte - 1)}. Depois: ${dt(c.corte)} a ${dt(c.fimB)}.`;
  function texto(c) {
    const lin = (n, x) => `${n}: no prazo ${fmtPct(x.a.pct)} → ${fmtPct(x.b.pct)}; tempo mediano ${fmtDur(x.a.med)} → ${fmtDur(x.b.med)}; fechados ${x.a.n} → ${x.b.n}`;
    return [`*Resultado SIR*`, periodo(c), '', frase(c), '', lin('Total', c.tot), lin('RAL', c.ral), lin('REC', c.rec), '',
      `Fechamento medido pela saída da tela. ${c.tot.a.incertos + c.tot.b.incertos} chamados sem hora confiável ficaram fora. ${RESSALVA}`].join('\n');
  }
  function desenhar() {
    const tudo = fechados(), c = comparar(tudo), sem = semanas(tudo), corpo = ov.querySelector('#res-corpo');
    const lin = (n, x) => `<tr><th scope="row">${n}</th><td>${fmtPct(x.a.pct)}</td><td>${fmtPct(x.b.pct)}</td><td>${fmtDur(x.a.med)}</td><td>${fmtDur(x.b.med)}</td><td>${x.a.n}</td><td>${x.b.n}</td></tr>`;
    corpo.innerHTML = `<p class="res-frase">${esc(frase(c))}</p><p class="res-per">${esc(periodo(c))}</p>
      <div class="res-rol"><table class="res-tab"><thead><tr><td></td><th colspan="2" scope="colgroup">No prazo</th><th colspan="2" scope="colgroup">Tempo mediano</th><th colspan="2" scope="colgroup">Fechados</th></tr>
        <tr><td></td>${'<th scope="col">Antes</th><th scope="col">Depois</th>'.repeat(3)}</tr></thead><tbody>${lin('Total', c.tot)}${lin('RAL', c.ral)}${lin('REC', c.rec)}</tbody></table></div>
      <h3 class="res-h3" id="res-sem">Chamados no prazo por semana</h3>
      <table class="res-sem" aria-labelledby="res-sem"><tbody>${sem.map((s, i) => `<tr title="${s.n ? `${s.ok} de ${s.n} no prazo` : 'Sem registro'}"><th scope="row">${esc(new Date(s.a).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }))}${i === 7 ? ' (atual)' : ''}</th>
        <td class="res-bar"><span style="width:${s.pct == null ? 0 : s.pct.toFixed(1)}%"></span></td><td class="res-val">${s.n ? `${fmtPct(s.pct)} <small>de ${s.n}</small>` : 'sem registro'}</td></tr>`).join('')}</tbody></table>
      <p class="res-nota">O fechamento é a hora em que o chamado saiu da tela. ${c.tot.a.incertos + c.tot.b.incertos} chamados sem hora confiável ficaram fora da comparação. ${RESSALVA}</p>`;
  }
  function fechar() { ov?.classList.remove('active'); if (foco && document.contains(foco)) foco.focus(); foco = null; }
  window.abrirResultado = function () {
    if (typeof SIR_IS_BACKUP === 'undefined' || !SIR_IS_BACKUP || !['gmaster', 'gerencia', 'dev'].includes(sirNivel())) return;
    try { marco = localStorage.getItem(LS) || ''; } catch (e) { window._sirIgnora?.(e, 'resultado:ler'); }
    if (!ov) {
      ov = document.createElement('div'); ov.className = 'modal-overlay'; ov.id = 'resultado-modal';
      ov.innerHTML = `<div class="modal-content res-modal" role="dialog" aria-modal="true" aria-labelledby="res-tit">
        <div class="modal-header"><div class="modal-title" id="res-tit">Resultado</div><div class="modal-tools"><button type="button" class="modal-close-btn" id="res-x" aria-label="Fechar">&times;</button></div></div>
        <div class="res-body"><div class="res-filtros">
          <label>Comparar a partir de <input type="date" id="res-marco"></label>
          <label>Período <select id="res-dias"><option value="7">7 dias</option><option value="30" selected>30 dias</option><option value="90">90 dias</option></select></label></div>
          <p class="res-ajuda">Use a data em que a equipe começou a usar o painel ou um recurso novo. Sem data, compara o período atual com o anterior.</p>
          <div id="res-corpo"></div><button type="button" class="res-copiar" id="res-copiar">Copiar resumo</button></div></div>`;
      document.body.appendChild(ov);
      ov.addEventListener('click', e => { if (e.target === ov) fechar(); });
      document.addEventListener('keydown', e => { if (e.key === 'Escape' && ov.classList.contains('active')) fechar(); });
      ov.querySelector('#res-x').addEventListener('click', fechar);
      ov.querySelector('#res-dias').addEventListener('change', e => { dias = +e.target.value; desenhar(); });
      ov.querySelector('#res-marco').addEventListener('change', e => { marco = e.target.value; try { localStorage.setItem(LS, marco); } catch (x) { window._sirIgnora?.(x, 'resultado:marco'); } desenhar(); });
      ov.querySelector('#res-copiar').addEventListener('click', async () => { const ok = await _waWrite(texto(comparar(fechados()))); showActionToast(ok ? 'Resumo copiado' : 'Não consegui copiar', ok ? 'success' : 'error'); });
    }
    const inp = ov.querySelector('#res-marco'), h = new Date(); inp.value = marco; inp.max = `${h.getFullYear()}-${String(h.getMonth() + 1).padStart(2, '0')}-${String(h.getDate()).padStart(2, '0')}`;
    foco = document.activeElement; desenhar(); ov.classList.add('active'); ov.querySelector('#res-x').focus();
  };
  window.SirResultado = { fechados, comparar, frase };
})();
