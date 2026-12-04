/* ══════════════════════════════════════════════════════════════
   Relatórios gerenciais (v153) — só Gestor Master para cima.
   - Quantidade de RAL e REC abertas por dia / 7 dias / mês.
   - Fechados (RAL, REC e HFC) dentro ou fora do prazo (SLA).
     "Fechado" = saiu da tela (Lixeira); HFC fechado = histórico próprio.
   - Mapa de calor: gráfico com os eventos por localização + classificação,
     e tabela com classificação, local e data, no período escolhido.
   - Sai em PDF (jsPDF) com números e gráficos, bem resumido.
   Escopo: Gerência/Desenvolvedor veem cada grupo de CFs (todas as regiões);
   Gestor Master vê só o(s) grupo(s) sob sua responsabilidade.
   ══════════════════════════════════════════════════════════════ */
(function () {
  const HORA = 3600000, DIA = 86400000;
  const esc = s => (typeof escapeHtml === 'function' ? escapeHtml(s) : String(s == null ? '' : s));
  const _ral6 = tk => (tk === 'rec' ? 4 : 6);

  /* ── Permissão e escopo ── */
  const _ORD = ['apoio', 'coprede', 'gestor', 'gmaster', 'gerencia', 'dev'];
  function _podeAbrir() {
    const n = typeof sirNivel === 'function' ? sirNivel() : '';
    return _ORD.indexOf(n) >= _ORD.indexOf('gmaster');
  }
  function _regioes() {
    const u = typeof sirUsuario === 'function' ? (sirUsuario() || {}) : {};
    const todas = Object.entries(REGIONS).map(([rn, cfs]) => ({ rn, cfs: Object.keys(cfs) }));
    if (u.nivel === 'dev' || u.nivel === 'gerencia') return todas;      /* só eles veem todos os grupos */
    const areas = u.areas || [];
    if (!areas.length) return [];                                       /* Gestor Master sem área: nada (conta a configurar) */
    return todas.map(g => ({ rn: g.rn, cfs: g.cfs.filter(cf => areas.includes(cf)) })).filter(g => g.cfs.length);
  }

  /* ── Período ── */
  function _periodo(k) {
    const agora = Date.now();
    if (k === 'dia') { const d = new Date(); d.setHours(0, 0, 0, 0); return { desde: d.getTime(), ate: agora, lbl: 'Hoje', dias: 1 }; }
    if (k === 'mes') return { desde: agora - 30 * DIA, ate: agora, lbl: 'Últimos 30 dias', dias: 30 };
    return { desde: agora - 7 * DIA, ate: agora, lbl: 'Últimos 7 dias', dias: 7 };
  }
  const _dtBR = ms => new Date(ms).toLocaleDateString('pt-BR');
  const _dtHora = ms => new Date(ms).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }).replace(',', '');

  /* ── Coleta ── */
  function _mapaItens() {
    try { if (typeof _mp !== 'undefined' && _mp && _mp.itens) return _mp.itens; } catch (e) {}
    try { return SirStore.get('mapaCache') || {}; } catch (e) { return {}; }
  }
  /* abertos no período (atuais + os que já saíram), sem duplicar por ticket, sem RAL associada */
  function _abertos(tk, cfs, p) {
    const setCf = new Set(cfs), seen = new Set(), porDia = {};
    let total = 0;
    const push = it => {
      if (!it || !setCf.has(it.cfOrigem) || it.hfc) return;
      if (tk === 'ral' && (it.assoc || it.ralMae)) return;
      const t = typeof parseAbertura === 'function' ? parseAbertura(it.abertura) : 0;
      if (!t || t < p.desde || t > p.ate) return;
      const k = (typeof normTicket === 'function' ? normTicket(it.ticket) : it.ticket) || '';
      if (k && seen.has(k)) return; if (k) seen.add(k);
      total++;
      const dia = new Date(t); dia.setHours(0, 0, 0, 0);
      porDia[dia.getTime()] = (porDia[dia.getTime()] || 0) + 1;
    };
    ((modalData[tk] && modalData[tk].ALL) || []).forEach(push);
    (typeof window.trashEntries === 'function' ? window.trashEntries() : []).forEach(e => { if (e && e.tk === tk) push(e.item); });
    return { total, porDia };
  }
  /* fechados (saíram da tela) no período, dentro/fora do prazo — sem duplicar por ticket,
     sem RAL associada e sem HFC (HFC tem o próprio histórico) */
  function _fechados(tk, cfs, p) {
    const setCf = new Set(cfs), vistos = new Map();   /* ticket → última saída */
    (typeof window.trashEntries === 'function' ? window.trashEntries() : []).forEach(e => {
      if (!e || e.tk !== tk || !e.item || !setCf.has(e.item.cfOrigem)) return;
      const it = e.item;
      if (it.hfc) return;
      if (tk === 'ral' && (it.assoc || it.ralMae)) return;
      const fim = e.at || 0; if (!fim || fim < p.desde || fim > p.ate) return;
      const ab = typeof parseAbertura === 'function' ? parseAbertura(it.abertura) : 0;
      if (!ab) return;
      const k = (typeof normTicket === 'function' ? normTicket(it.ticket) : it.ticket) || ('x' + fim);
      const ant = vistos.get(k);
      if (!ant || fim > ant.fim) vistos.set(k, { fim, dentro: (fim - ab) <= ((it.slaH ? +it.slaH : _ral6(tk)) * HORA) });
    });
    let dentro = 0, fora = 0;
    vistos.forEach(v => { if (v.dentro) dentro++; else fora++; });
    return { dentro, fora, total: dentro + fora };
  }
  function _hfcFech(cfs, p) {
    const setCf = new Set(cfs); let dentro = 0, fora = 0;
    (typeof hfcFechados === 'function' ? hfcFechados() : []).forEach(r => {
      if (!r || !setCf.has(r.cf)) return;
      const fim = r.fim || 0; if (!fim || fim < p.desde || fim > p.ate) return;
      if (r.noPrazo) dentro++; else if (r.noPrazo === false) fora++;
    });
    return { dentro, fora, total: dentro + fora };
  }
  function _eventos(cfs, p) {
    const setCf = new Set(cfs), out = [];
    for (const [id, it] of Object.entries(_mapaItens())) {
      if (!it || !it.cf || !setCf.has(it.cf)) continue;   /* só eventos do escopo (sem CF não entram) */
      const dt = it.dt || it.at || 0; if (dt < p.desde || dt > p.ate) continue;
      out.push({ id, tk: it.tk || 'ral', ticket: it.ticket || '', classe: it.classe || '', end: it.end || it.achado || '', lat: it.lat, lon: it.lon, dt });
    }
    return out.sort((a, b) => b.dt - a.dt);
  }

  /* ── Gráficos em canvas (viram imagem no PDF) ── */
  function _mkCanvas(w, h) { const c = document.createElement('canvas'); c.width = w * 2; c.height = h * 2; const x = c.getContext('2d'); x.scale(2, 2); c._w = w; c._h = h; return c; }
  function _barras(porDiaRal, porDiaRec, p) {
    const w = 520, h = 190, c = _mkCanvas(w, h), g = c.getContext('2d');
    const dias = [];
    const d0 = new Date(p.desde); d0.setHours(0, 0, 0, 0);
    const nd = Math.max(1, Math.min(31, Math.round((p.ate - d0.getTime()) / DIA) + 1));
    for (let i = 0; i < nd; i++) dias.push(d0.getTime() + i * DIA);
    const vr = dias.map(d => porDiaRal[d] || 0), vc = dias.map(d => porDiaRec[d] || 0);
    let max = Math.max(1, ...vr, ...vc);
    /* eixo com 4 passos inteiros (sem repetir "1,1,1") */
    const passo = Math.max(1, Math.ceil(max / 4)); max = passo * 4;
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h);
    const padL = 30, padB = 26, padT = 10, plotH = h - padB - padT, plotW = w - padL - 10;
    g.strokeStyle = '#e5e7eb'; g.lineWidth = 1;
    for (let i = 0; i <= 4; i++) { const y = padT + plotH * i / 4; g.beginPath(); g.moveTo(padL, y); g.lineTo(w - 10, y); g.stroke();
      g.fillStyle = '#6b7280'; g.font = '9px sans-serif'; g.textAlign = 'right'; g.fillText(passo * (4 - i), padL - 4, y + 3); }
    const bw = plotW / dias.length, bar = Math.min(16, bw / 2.6);
    const cadaN = Math.ceil(dias.length / 12);   /* no mês mostra ~1 rótulo a cada N dias */
    dias.forEach((d, i) => {
      const x0 = padL + bw * i + bw / 2;
      const hr = vr[i] / max * plotH, hc = vc[i] / max * plotH;
      g.fillStyle = '#ef4444'; g.fillRect(x0 - bar - 1, padT + plotH - hr, bar, hr);
      g.fillStyle = '#3b82f6'; g.fillRect(x0 + 1, padT + plotH - hc, bar, hc);
      if (i % cadaN === 0) { g.fillStyle = '#6b7280'; g.font = '9px sans-serif'; g.textAlign = 'center';
        g.fillText(new Date(d).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }), x0, h - 14); }
    });
    g.fillStyle = '#ef4444'; g.fillRect(padL, h - 10, 9, 9); g.fillStyle = '#111827'; g.font = '9px sans-serif'; g.textAlign = 'left'; g.fillText('RAL', padL + 12, h - 2);
    g.fillStyle = '#3b82f6'; g.fillRect(padL + 44, h - 10, 9, 9); g.fillStyle = '#111827'; g.fillText('REC', padL + 56, h - 2);
    return c.toDataURL('image/png');
  }
  function _barraSLA(linhas) {   /* [{nome, dentro, fora}] */
    const w = 520, lh = 30, h = 20 + linhas.length * lh, c = _mkCanvas(w, h), g = c.getContext('2d');
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h);
    const padL = 56, barW = w - padL - 150;   /* reserva à direita p/ o rótulo não cortar */
    linhas.forEach((l, i) => {
      const y = 12 + i * lh, tot = Math.max(1, l.dentro + l.fora);
      g.fillStyle = '#111827'; g.font = 'bold 11px sans-serif'; g.textAlign = 'left'; g.fillText(l.nome, 4, y + 12);
      const wd = barW * l.dentro / tot, wf = barW * l.fora / tot;
      g.fillStyle = '#22c55e'; g.fillRect(padL, y, wd, 16);
      g.fillStyle = '#ef4444'; g.fillRect(padL + wd, y, wf, 16);
      g.fillStyle = '#374151'; g.font = '10px sans-serif'; g.textAlign = 'left';
      g.fillText(`${l.dentro} no prazo · ${l.fora} fora`, padL + barW + 4, y + 12);
    });
    return c.toDataURL('image/png');
  }
  /* mapa dos eventos: plota por lat/lon (escala geográfica), cor por classificação/tipo,
     com legenda. A geografia é aproximada (longitude corrigida por cos(lat)). */
  const _COR = { 'SEM ENERGIA': '#d97706', 'ÁREA DE RISCO': '#facc15', ral: '#ef4444', rec: '#3b82f6', hfc: '#14b8a6', qual: '#8b5cf6' };
  function _mapaCor(e) { return _COR[e.classe] || _COR[e.tk] || '#ef4444'; }
  function _mapaImg(eventos) {
    const w = 520, legH = 26, h = 300, c = _mkCanvas(w, h), g = c.getContext('2d');
    g.fillStyle = '#eef2f6'; g.fillRect(0, 0, w, h);
    const pts = eventos.filter(e => e.lat && e.lon);
    if (!pts.length) { g.fillStyle = '#6b7280'; g.font = '11px sans-serif'; g.textAlign = 'left'; g.fillText('Sem eventos com localização no período.', 12, 24); return c.toDataURL('image/png'); }
    let laMin = Infinity, laMax = -Infinity, loMin = Infinity, loMax = -Infinity;
    pts.forEach(e => { laMin = Math.min(laMin, e.lat); laMax = Math.max(laMax, e.lat); loMin = Math.min(loMin, e.lon); loMax = Math.max(loMax, e.lon); });
    const latC = (laMin + laMax) / 2, kx = Math.cos(latC * Math.PI / 180) || 1;
    const dLa = (laMax - laMin) || 0.02, dLo = ((loMax - loMin) * kx) || 0.02, esc2 = Math.min((h - legH - 48) / dLa, (w - 48) / dLo);
    const w2 = dLo * esc2, h2 = dLa * esc2, ox = (w - w2) / 2, oy = 24 + ((h - legH - 48) - h2) / 2;
    const X = lo => ox + (lo - loMin) * kx * esc2;
    const Y = la => oy + (laMax - la) * esc2;
    pts.forEach(e => {
      const x = X(e.lon), y = Y(e.lat);
      g.beginPath(); g.arc(x, y, 5, 0, 7); g.fillStyle = _mapaCor(e); g.globalAlpha = .9; g.fill(); g.globalAlpha = 1;
      g.lineWidth = 1; g.strokeStyle = '#ffffff'; g.stroke();
    });
    /* legenda: só as categorias presentes */
    const usados = [];
    [['SEM ENERGIA', 'Sem energia'], ['ÁREA DE RISCO', 'Área de risco'], ['ral', 'RAL'], ['rec', 'REC'], ['hfc', 'HFC'], ['qual', 'Qualidade']]
      .forEach(([k, nome]) => { if (pts.some(e => (e.classe === k) || (!_COR[e.classe] && e.tk === k))) usados.push([_COR[k], nome]); });
    let lx = 10; const ly = h - 9;
    g.font = '9px sans-serif'; g.textAlign = 'left';
    usados.forEach(([cor, nome]) => {
      g.beginPath(); g.arc(lx + 4, ly - 3, 4, 0, 7); g.fillStyle = cor; g.fill();
      g.fillStyle = '#374151'; g.fillText(nome, lx + 11, ly); lx += 11 + g.measureText(nome).width + 12;
    });
    return c.toDataURL('image/png');
  }

  /* ── jsPDF sob demanda ── */
  let _jspdf = null;
  function _carregarJsPDF() {
    if (_jspdf) return Promise.resolve(_jspdf);
    if (window.jspdf && window.jspdf.jsPDF) { _jspdf = window.jspdf.jsPDF; return Promise.resolve(_jspdf); }
    return new Promise((ok, err) => {
      const s = document.createElement('script');
      s.src = 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.2/jspdf.umd.min.js';
      s.crossOrigin = 'anonymous';
      s.onload = () => { _jspdf = window.jspdf && window.jspdf.jsPDF; _jspdf ? ok(_jspdf) : err(new Error('jspdf')); };
      s.onerror = () => { s.remove(); err(new Error('rede')); };   /* tira o <script> que falhou (evita acúmulo) */
      document.head.appendChild(s);
    });
  }

  /* ── Monta o PDF ── */
  async function _gerar(pk) {
    const btn = document.getElementById('rel-gerar'); if (btn) { btn.disabled = true; btn.textContent = 'Gerando…'; }
    try {
      const JsPDF = await _carregarJsPDF();
      const p = _periodo(pk), regioes = _regioes();
      const u = typeof sirUsuario === 'function' ? (sirUsuario() || {}) : {};
      const doc = new JsPDF({ unit: 'pt', format: 'a4' });
      const W = doc.internal.pageSize.getWidth(), M = 40; let y = 44;
      const img = (d, iw, ih) => { if (y + ih > 800) { doc.addPage(); y = 44; } doc.addImage(d, 'PNG', M, y, iw, ih); y += ih + 10; };
      const h1 = t => { doc.setFont('helvetica', 'bold'); doc.setFontSize(15); doc.setTextColor(17, 24, 39); doc.text(t, M, y); y += 20; };
      const h2 = t => { if (y > 770) { doc.addPage(); y = 44; } doc.setFont('helvetica', 'bold'); doc.setFontSize(12); doc.setTextColor(31, 41, 55); doc.text(t, M, y); y += 16; };
      const txt = (t, c) => { doc.setFont('helvetica', 'normal'); doc.setFontSize(10); doc.setTextColor(...(c || [55, 65, 81])); doc.text(t, M, y); y += 14; };

      h1('Relatório gerencial — COP REDE Fibra RJ/ES');
      txt(`Período: ${p.lbl} (${_dtBR(p.desde)} a ${_dtBR(p.ate)})`);
      txt(`Gerado por ${u.chamado || u.nome || '—'} · ${SIR_NIVEIS ? (SIR_NIVEIS[u.nivel] || '') : ''} · ${_dtHora(Date.now())}`);
      y += 6;

      for (const grp of regioes) {
        const cfs = grp.cfs;
        const ab = { ral: _abertos('ral', cfs, p), rec: _abertos('rec', cfs, p) };
        const fe = { ral: _fechados('ral', cfs, p), rec: _fechados('rec', cfs, p), hfc: _hfcFech(cfs, p) };
        const evs = _eventos(cfs, p);

        if (y > 680) { doc.addPage(); y = 44; }
        h2(`Grupo ${grp.rn} — CFs: ${cfs.join(', ')}`);
        txt(`Abertas no período:  RAL ${ab.ral.total}   ·   REC ${ab.rec.total}`, [17, 24, 39]);
        img(_barras(ab.ral.porDia, ab.rec.porDia, p), W - 2 * M, (W - 2 * M) * 190 / 520);

        h2('Fechados dentro / fora do prazo (SLA)');
        txt('Fechamento considerado pela saída da tela (RAL 6h · REC 4h · HFC conforme o tipo).', [107, 114, 128]);
        img(_barraSLA([
          { nome: 'RAL', dentro: fe.ral.dentro, fora: fe.ral.fora },
          { nome: 'REC', dentro: fe.rec.dentro, fora: fe.rec.fora },
          { nome: 'HFC', dentro: fe.hfc.dentro, fora: fe.hfc.fora },
        ]), W - 2 * M, (W - 2 * M) * ((20 + 3 * 30) / 520));
        if (!fe.hfc.total) txt('HFC fechado: ainda sem histórico no período (passou a ser registrado agora).', [107, 114, 128]);

        h2('Mapa de calor — eventos no período');
        img(_mapaImg(evs), W - 2 * M, (W - 2 * M) * 300 / 520);
        if (evs.length) {
          doc.setFont('helvetica', 'bold'); doc.setFontSize(9); doc.setTextColor(31, 41, 55);
          if (y > 760) { doc.addPage(); y = 44; }
          doc.text('Classificação', M, y); doc.text('Local', M + 150, y); doc.text('Data', W - M - 70, y); y += 12;
          doc.setFont('helvetica', 'normal'); doc.setTextColor(55, 65, 81);
          evs.slice(0, 30).forEach(e => {
            if (y > 800) { doc.addPage(); y = 44; }
            doc.text((e.classe || e.tk.toUpperCase()).slice(0, 22), M, y);
            doc.text((e.end || '—').slice(0, 42), M + 150, y);
            doc.text(_dtBR(e.dt), W - M - 70, y); y += 12;
          });
          if (evs.length > 30) txt(`… e mais ${evs.length - 30} evento(s).`, [107, 114, 128]);
        } else txt('Sem eventos classificados/localizados no período.', [107, 114, 128]);
        y += 10;
      }

      const nome = `Relatorio SIR ${p.lbl.replace(/[^\wÀ-ÿ ]/g, '')} ${_dtBR(Date.now()).replace(/\//g, '-')}.pdf`;
      doc.save(nome);
      if (typeof showActionToast === 'function') showActionToast('Relatório gerado em PDF', 'success');
    } catch (e) {
      if (typeof showActionToast === 'function') showActionToast(e.message === 'rede' ? 'Sem internet para carregar o gerador de PDF' : 'Não foi possível gerar o PDF', 'error');
    } finally {
      const b = document.getElementById('rel-gerar'); if (b) { b.disabled = false; b.textContent = 'Gerar PDF'; }
    }
  }

  /* ── Janela ── */
  function openRelatorios() {
    if (!_podeAbrir()) { if (typeof showActionToast === 'function') showActionToast('Disponível para Gestor Master para cima', 'error'); return; }
    let ov = document.getElementById('relatorios-modal');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'relatorios-modal'; ov.className = 'modal-overlay';
      ov.addEventListener('click', e => { if (e.target === ov) ov.classList.remove('active'); });
      document.body.appendChild(ov);
    }
    const regioes = _regioes();
    const u = typeof sirUsuario === 'function' ? (sirUsuario() || {}) : {};
    const escopo = (u.nivel === 'dev' || u.nivel === 'gerencia')
      ? 'Todos os grupos de CFs (Capital, Interior, ES…)'
      : `Seu(s) grupo(s): ${regioes.map(g => g.rn).join(', ') || '—'}`;
    ov.innerHTML = `<div class="modal-content" style="max-width:520px" onclick="event.stopPropagation()">
      <div class="modal-header"><div class="modal-title">Relatórios gerenciais</div>
        <button class="modal-close-btn" onclick="document.getElementById('relatorios-modal').classList.remove('active')">&times;</button></div>
      <div class="rel-body">
        <p class="rel-sub">Relatório resumido em PDF com a quantidade de RAL e REC, os fechados dentro/fora do prazo (RAL, REC e HFC) e o mapa de calor com classificação, local e datas.</p>
        <div class="rel-escopo"><i data-lucide="layers"></i> ${esc(escopo)}</div>
        <div class="rel-campo"><label>Período</label>
          <div class="rel-periodo" role="radiogroup">
            <button type="button" class="rel-per on" data-per="dia">Hoje</button>
            <button type="button" class="rel-per" data-per="7d">7 dias</button>
            <button type="button" class="rel-per" data-per="mes">Mês</button>
          </div>
        </div>
        <button type="button" class="rel-gerar-btn" id="rel-gerar"><i data-lucide="file-down"></i> Gerar PDF</button>
        <p class="rel-nota">O PDF abre com os números e os gráficos. O fechamento é estimado pela saída da tela.</p>
      </div>
    </div>`;
    let per = 'dia';
    ov.querySelectorAll('.rel-per').forEach(b => b.addEventListener('click', () => {
      ov.querySelectorAll('.rel-per').forEach(x => x.classList.toggle('on', x === b)); per = b.dataset.per;
    }));
    ov.querySelector('#rel-gerar').addEventListener('click', () => _gerar(per));
    ov.classList.add('active');
    if (typeof lucide !== 'undefined') lucide.createIcons({ nodes: Array.from(ov.querySelectorAll('[data-lucide]')) });
  }
  window.openRelatorios = openRelatorios;
  /* Só as funções de desenho (recebem dados por parâmetro, não leem nada) ficam expostas,
     para preview/verificação. As funções que leem dados do painel NÃO são expostas (escopo). */
  window.SirRel = { barras: _barras, barraSLA: _barraSLA, mapaImg: _mapaImg };
})();
