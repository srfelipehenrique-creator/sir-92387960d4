/* ══════════════════════════════════════════════════════════════
   Buscador dev (v209; v210: CSV seguro, Esc e aviso de internet) — réplica do Buscador da Gestão Rede Externa
   (bases de falhas RAL, REC, HFC e GPON).
   - Fonte: a mesma base do Buscador original. Como a API de lá só
     responde com a sessão logada (2FA) e bloqueia outros sites, aqui
     a base é IMPORTADA: "Carregar Base" aceita .xlsx/.xls/.csv
     (planilha exportada) ou .json no formato da API original
     ({ topic, columns, records }).
   - A base fica salva só neste aparelho (IndexedDB próprio,
     "sir-buscador-dev"), uma por aba. Nada é enviado a servidor.
   - Busca: várias palavras (todas precisam aparecer), sem acento,
     em todas as colunas. Mostra até 1000 linhas, como o original.
   - Exportar (CSV do que está filtrado) e WhatsApp (copia o filtrado).
   ══════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  const TOPICOS = ['RAL', 'REC', 'HFC', 'GPON'];
  /* colunas do Buscador original — usadas quando o arquivo não traz cabeçalho reconhecível */
  const COLS_PADRAO = {
    RAL:  ['Bairro', 'RalAno', 'Tipo Equip', 'Bandeira', 'Distância', 'Ref', 'Logradouro', 'Data', 'Status'],
    REC:  ['Bairro', 'Chamado', 'Tecnologia', 'Tipo', 'Distância', 'Ref', 'Logradouro', 'Data', 'Status'],
    HFC:  ['Bairro', 'Ticket T', 'Nodename', 'Node', 'Distância', 'Ref', 'Logradouro', 'Data', 'Status'],
    GPON: ['Bairro', 'Ticket T', 'OLT', 'Slot PON', 'Distância', 'Ref', 'Logradouro', 'Data', 'Status'],
  };
  const MAX_EXIBIR = 1000;
  const XLSX_URL = 'https://cdn.sheetjs.com/xlsx-0.20.3/package/dist/xlsx.full.min.js';
  const LS_ABA = 'sir_bdev_aba';

  const esc = s => (typeof escapeHtml === 'function' ? escapeHtml(s)
    : String(s == null ? '' : s).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m])));
  const norm = s => String(s == null ? '' : s).normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase();
  const toast = (m, t) => { if (typeof showActionToast === 'function') showActionToast(m, t); };

  /* ── Armazenamento (IndexedDB próprio) ── */
  let _db = null;
  function _abrirDb() {
    if (_db) return Promise.resolve(_db);
    return new Promise((ok, fail) => {
      const r = indexedDB.open('sir-buscador-dev', 1);
      r.onupgradeneeded = e => { const db = e.target.result; if (!db.objectStoreNames.contains('bases')) db.createObjectStore('bases', { keyPath: 'topic' }); };
      r.onsuccess = e => { _db = e.target.result; ok(_db); };
      r.onerror = () => fail(r.error);
    });
  }
  function _op(modo, fn) {
    return _abrirDb().then(db => new Promise((ok, fail) => {
      const t = db.transaction('bases', modo); const req = fn(t.objectStore('bases'));
      t.oncomplete = () => ok(req && req.result); t.onerror = () => fail(t.error);
    }));
  }
  const _salvar = base => _op('readwrite', st => st.put(base));
  const _todas = () => _op('readonly', st => st.getAll());
  const _apagar = topic => _op('readwrite', st => st.delete(topic));

  /* ── Estado ── */
  const S = { bases: {}, aba: 'RAL', q: '', filtrados: [], carregado: false };
  try { const a = localStorage.getItem(LS_ABA); if (TOPICOS.includes(a)) S.aba = a; } catch (e) { /* sem storage */ }

  async function _carregarBases() {
    if (S.carregado) return;
    try { (await _todas() || []).forEach(b => { if (b && TOPICOS.includes(b.topic)) S.bases[b.topic] = b; }); }
    catch (e) { toast('Não foi possível ler a base salva neste aparelho', 'error'); }
    S.carregado = true;
  }

  /* ── Leitura de arquivos ── */
  function _xlsx() {
    if (window.XLSX) return Promise.resolve(window.XLSX);
    return new Promise((ok, fail) => {
      const s = document.createElement('script');
      s.src = XLSX_URL; s.onload = () => ok(window.XLSX);
      s.onerror = () => { s.remove(); fail(new Error('não foi possível carregar o leitor de planilhas')); };
      document.head.appendChild(s);
    });
  }
  /* tópico pelo nome do arquivo/aba da planilha */
  function _topicoDe(nome) {
    const n = norm(nome);
    return TOPICOS.find(t => new RegExp('(^|[^A-Z])' + t + '([^A-Z]|$)').test(n)) || '';
  }
  /* acha a linha de cabeçalho (1ª linha com 3+ células de texto nas 15 primeiras) */
  function _montar(topic, linhas) {
    linhas = (linhas || []).filter(r => Array.isArray(r) && r.some(c => String(c ?? '').trim() !== ''));
    if (!linhas.length) return null;
    let hi = -1;
    const padrao = new Set((COLS_PADRAO[topic] || []).map(norm));
    for (let i = 0; i < Math.min(15, linhas.length); i++) {
      const cel = linhas[i].map(c => norm(String(c ?? '').trim()));
      const textos = cel.filter(c => c && isNaN(Number(c))).length;
      if (cel.some(c => padrao.has(c)) || (textos >= 3 && textos === cel.filter(Boolean).length)) { hi = i; break; }
    }
    let columns, dados;
    if (hi >= 0) {
      columns = linhas[hi].map((c, j) => String(c ?? '').trim() || ('Coluna ' + (j + 1)));
      dados = linhas.slice(hi + 1);
    } else {
      columns = (COLS_PADRAO[topic] || []).slice();
      dados = linhas;
    }
    const nc = columns.length;
    const rows = dados.map(r => { const o = []; for (let j = 0; j < nc; j++) o.push(_cel(r[j])); return o; })
                      .filter(r => r.some(c => c !== ''));
    return { topic, columns, rows };
  }
  function _cel(v) {
    if (v == null) return '';
    if (v instanceof Date && !isNaN(v)) {
      const p = n => String(n).padStart(2, '0');
      return `${p(v.getDate())}/${p(v.getMonth() + 1)}/${v.getFullYear()} ${p(v.getHours())}:${p(v.getMinutes())}`;
    }
    return String(v).trim();
  }

  async function _lerArquivo(file) {
    const nome = file.name || '';
    const ext = (nome.split('.').pop() || '').toLowerCase();
    const achadas = [];
    if (ext === 'json') {
      const j = JSON.parse(await file.text());
      const lista = Array.isArray(j) && j.length && j[0] && j[0].records ? j : [j];
      lista.forEach(o => {
        if (o && Array.isArray(o.records)) {
          const topic = TOPICOS.includes(String(o.topic || '').toUpperCase()) ? String(o.topic).toUpperCase() : (_topicoDe(nome) || S.aba);
          const cols = Array.isArray(o.columns) && o.columns.length ? o.columns : COLS_PADRAO[topic];
          const recs = o.records.map(r => Array.isArray(r) ? r : cols.map(c => r[c]));
          const b = _montar(topic, [cols, ...recs]);
          if (b) { b.atualizacaoOrigem = o.last_updated || ''; achadas.push(b); }
        } else if (Array.isArray(o) && o.length && typeof o[0] === 'object') {
          const cols = Object.keys(o[0]);
          const b = _montar(_topicoDe(nome) || S.aba, [cols, ...o.map(r => cols.map(c => r[c]))]);
          if (b) achadas.push(b);
        }
      });
    } else {
      const X = await _xlsx();
      const wb = ext === 'csv' || ext === 'txt'
        ? X.read(await file.text(), { type: 'string', cellDates: true, raw: false })
        : X.read(await file.arrayBuffer(), { type: 'array', cellDates: true });
      const porTopico = wb.SheetNames.map(sn => ({ sn, t: _topicoDe(sn) })).filter(x => x.t);
      const folhas = porTopico.length ? porTopico : [{ sn: wb.SheetNames[0], t: _topicoDe(nome) || S.aba }];
      folhas.forEach(({ sn, t }) => {
        const linhas = X.utils.sheet_to_json(wb.Sheets[sn], { header: 1, raw: false, defval: '', dateNF: 'dd/mm/yyyy hh:mm' });
        const b = _montar(t, linhas);
        if (b) achadas.push(b);
      });
    }
    return achadas;
  }

  async function _importar(file) {
    _status('Lendo ' + file.name + '…');
    try {
      const bases = (await _lerArquivo(file)).filter(b => b.rows.length);
      if (!bases.length) { _status(''); toast('Nenhum registro encontrado no arquivo', 'error'); return; }
      const agora = Date.now();
      for (const b of bases) {
        b.at = agora; b.arquivo = file.name;
        S.bases[b.topic] = b;
        await _salvar(b);
      }
      if (!bases.some(b => b.topic === S.aba)) _trocarAba(bases[0].topic, true);
      _render();
      toast(bases.map(b => `${b.topic}: ${b.rows.length.toLocaleString('pt-BR')}`).join(' · ') + ' registro(s) carregados');
    } catch (e) {
      _status('');
      if (!/\.json$/i.test(file.name || '') && (!window.XLSX || navigator.onLine === false)) {
        toast('Sem internet não dá para ler planilhas (.xlsx, .xls, .csv). Conecte-se ou use o .json exportado.', 'error');
        return;
      }
      toast('Não foi possível ler o arquivo (' + (e && e.message ? e.message : 'formato inválido') + ')', 'error');
    }
  }

  /* ── Filtro ── */
  function _filtrar() {
    const b = S.bases[S.aba];
    if (!b) { S.filtrados = []; return; }
    if (!b._idx) b._idx = b.rows.map(r => norm(r.join(' \u0001 ')));
    const termos = norm(S.q).split(/\s+/).filter(Boolean);
    if (!termos.length) { S.filtrados = b.rows.map((_, i) => i); return; }
    const out = [];
    for (let i = 0; i < b._idx.length; i++) {
      const t = b._idx[i];
      if (termos.every(w => t.includes(w))) out.push(i);
    }
    S.filtrados = out;
  }

  /* ── Tela ── */
  function _modal() {
    let ov = document.getElementById('bdev-modal');
    if (ov) return ov;
    ov = document.createElement('div');
    ov.className = 'modal-overlay';
    ov.id = 'bdev-modal';
    ov.addEventListener('click', closeBuscadorDev);
    ov.innerHTML = `
      <div class="modal-content bdev-content" role="dialog" aria-modal="true" aria-labelledby="bdev-title">
        <div class="modal-header">
          <div class="bdev-hd">
            <div class="modal-title" id="bdev-title">Buscador dev</div>
            <span class="bdev-sub">Consulta de bases de falhas RAL, REC, HFC e GPON</span>
          </div>
          <div class="modal-tools">
            <button type="button" class="modal-csv-btn" id="bdev-load" title="Carregar planilha (.xlsx, .xls, .csv — precisa de internet) ou .json exportado do Buscador original (funciona sem internet)">Carregar Base</button>
            <button type="button" class="modal-csv-btn" id="bdev-export" title="Exportar o resultado filtrado em CSV">Exportar</button>
            <button type="button" class="modal-csv-btn btn-copy-all" id="bdev-wa" title="Copiar o resultado filtrado para colar no WhatsApp">WhatsApp</button>
            <button type="button" class="modal-close-btn" id="bdev-close" aria-label="Fechar">&times;</button>
          </div>
        </div>
        <div class="bdev-bar">
          <div class="bdev-tabs" role="tablist" aria-label="Base">
            ${TOPICOS.map(t => `<button type="button" role="tab" class="bdev-tab" data-bdev-tab="${t}" aria-selected="false">${t}<b></b></button>`).join('')}
          </div>
          <input type="search" id="bdev-q" class="bdev-q" placeholder="Buscar em todas as colunas (ex.: ticket, rota, logradouro, status)" autocomplete="off" spellcheck="false" aria-label="Buscar na base">
        </div>
        <div class="bdev-meta" id="bdev-meta" aria-live="polite"></div>
        <div class="bdev-body" id="bdev-body"></div>
        <input type="file" id="bdev-file" accept=".xlsx,.xls,.csv,.txt,.json" hidden>
      </div>`;
    document.body.appendChild(ov);
    ov.querySelector('.bdev-content').addEventListener('click', e => e.stopPropagation());
    ov.querySelector('#bdev-close').addEventListener('click', closeBuscadorDev);
    const q = ov.querySelector('#bdev-q');
    let t;
    q.addEventListener('input', () => { clearTimeout(t); t = setTimeout(() => { S.q = q.value; _render(); }, 150); });
    q.addEventListener('keydown', e => { if (e.key === 'Escape') { if (q.value) { q.value = ''; S.q = ''; _render(); } else closeBuscadorDev(); } });
    ov.querySelector('.bdev-tabs').addEventListener('click', e => { const b = e.target.closest('[data-bdev-tab]'); if (b) _trocarAba(b.dataset.bdevTab); });
    ov.querySelector('#bdev-load').addEventListener('click', () => ov.querySelector('#bdev-file').click());
    ov.querySelector('#bdev-file').addEventListener('change', e => { const f = e.target.files[0]; e.target.value = ''; if (f && window.sirArquivoOk(f, 40, ['.xlsx', '.xls', '.csv', '.txt', '.json'])) _importar(f); });
    ov.querySelector('#bdev-export').addEventListener('click', _exportar);
    ov.querySelector('#bdev-wa').addEventListener('click', _copiarWA);
    ov.addEventListener('keydown', e => {
      if (e.key === 'Escape' && e.target.id !== 'bdev-q') { e.preventDefault(); closeBuscadorDev(); }
    });
    ov.querySelector('#bdev-body').addEventListener('click', e => { const b = e.target.closest('[data-bdev-clear]'); if (b) _limparAba(); });
    return ov;
  }

  function _trocarAba(t, semRender) {
    if (!TOPICOS.includes(t)) return;
    S.aba = t;
    try { localStorage.setItem(LS_ABA, t); } catch (e) { /* sem storage */ }
    if (!semRender) _render();
  }

  function _status(txt) { const m = document.getElementById('bdev-meta'); if (m) m.textContent = txt; }

  function _render() {
    const ov = document.getElementById('bdev-modal');
    if (!ov) return;
    ov.querySelectorAll('[data-bdev-tab]').forEach(b => {
      const t = b.dataset.bdevTab, on = t === S.aba, base = S.bases[t];
      b.classList.toggle('on', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
      b.querySelector('b').textContent = base ? base.rows.length.toLocaleString('pt-BR') : '';
    });
    const body = ov.querySelector('#bdev-body');
    const base = S.bases[S.aba];
    if (!base) {
      _status('');
      body.innerHTML = `<div class="bdev-empty">
        Nenhuma base de <b>${esc(S.aba)}</b> carregada neste aparelho.<br>
        Toque em <b>Carregar Base</b> e escolha a planilha (.xlsx, .xls ou .csv) ou o .json exportado do Buscador da Gestão Rede Externa.<br>
        <span>Uma planilha com abas chamadas RAL, REC, HFC e GPON carrega todas de uma vez.</span><br>
        <span>Planilhas (.xlsx, .xls, .csv) precisam de internet para serem lidas; o .json funciona também sem internet.</span></div>`;
      return;
    }
    _filtrar();
    const tot = base.rows.length, nf = S.filtrados.length, mostra = Math.min(nf, MAX_EXIBIR);
    const quando = base.atualizacaoOrigem
      ? base.atualizacaoOrigem
      : new Date(base.at).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }).replace(',', ' -');
    _status(`Última atualização: ${quando} · ${mostra.toLocaleString('pt-BR')} registro(s) exibido(s) de ${(S.q ? nf : tot).toLocaleString('pt-BR')}`
      + (S.q ? ` (base com ${tot.toLocaleString('pt-BR')})` : '')
      + (nf > MAX_EXIBIR ? ' — refine a busca para ver o restante' : ''));
    if (!nf) { body.innerHTML = `<div class="bdev-empty">Nada encontrado para "<b>${esc(S.q)}</b>" em ${esc(S.aba)}.</div>`; return; }
    const cols = base.columns;
    const termos = norm(S.q).split(/\s+/).filter(Boolean);
    let html = '<table class="data-table bdev-table"><thead><tr>' + cols.map(c => `<th scope="col">${esc(c)}</th>`).join('') + '</tr></thead><tbody>';
    for (let k = 0; k < mostra; k++) {
      const r = base.rows[S.filtrados[k]];
      html += '<tr>' + r.map((v, j) => `<td data-col="${esc(cols[j])}">${_marca(v, termos)}</td>`).join('') + '</tr>';
    }
    html += `</tbody></table><div class="bdev-foot">Base: ${esc(base.arquivo || '')} · salva só neste aparelho · <button type="button" class="bdev-link" data-bdev-clear>Remover base de ${esc(S.aba)}</button></div>`;
    body.innerHTML = html;
    body.scrollTop = 0;
  }
  /* destaca os termos buscados (sem acento) mantendo o texto original */
  function _marca(v, termos) {
    const s = String(v == null ? '' : v);
    if (!termos.length || !s) return esc(s);
    const n = norm(s);
    if (n.length !== s.length) return esc(s);   /* segurança: só marca quando as posições batem */
    const marcas = new Array(s.length).fill(false);
    termos.forEach(w => { let i = n.indexOf(w); while (i > -1) { for (let x = i; x < i + w.length; x++) marcas[x] = true; i = n.indexOf(w, i + w.length); } });
    let out = '', dentro = false;
    for (let i = 0; i < s.length; i++) {
      if (marcas[i] && !dentro) { out += '<mark>'; dentro = true; }
      if (!marcas[i] && dentro) { out += '</mark>'; dentro = false; }
      out += esc(s[i]);
    }
    return out + (dentro ? '</mark>' : '');
  }

  async function _limparAba() {
    const t = S.aba;
    if (!S.bases[t]) return;
    delete S.bases[t];
    try { await _apagar(t); } catch (e) { /* segue */ }
    _render();
    toast(`Base de ${t} removida deste aparelho`);
  }

  /* ── Exportar / WhatsApp ── */
  function _linhasAtuais() {
    const b = S.bases[S.aba];
    if (!b) return null;
    _filtrar();
    return { b, rows: S.filtrados.map(i => b.rows[i]) };
  }
  function _exportar() {
    const x = _linhasAtuais();
    if (!x || !x.rows.length) { toast('Nada para exportar', 'error'); return; }
    /* células que começam com = + - @ (ou tab/CR) viram texto, para o Excel não executar como fórmula */
    const q = v => { let s = String(v == null ? '' : v); if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; return /[";\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
    const csv = '﻿' + [x.b.columns, ...x.rows].map(r => r.map(q).join(';')).join('\r\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const d = new Date(), p = n => String(n).padStart(2, '0');
    a.download = `buscador-${S.aba.toLowerCase()}-${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}.csv`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    toast(`${x.rows.length.toLocaleString('pt-BR')} registro(s) exportado(s)`);
  }
  async function _copiarWA() {
    const x = _linhasAtuais();
    if (!x || !x.rows.length) { toast('Nada para copiar', 'error'); return; }
    const LIM = 50;
    const blocos = x.rows.slice(0, LIM).map(r => x.b.columns
      .map((c, j) => (r[j] ? `*${c}:* ${r[j]}` : '')).filter(Boolean).join('\n'));
    let txt = `*Buscador ${S.aba}*` + (S.q ? ` — "${S.q.trim()}"` : '') + '\n\n' + blocos.join('\n\n');
    if (x.rows.length > LIM) txt += `\n\n_(+${x.rows.length - LIM} registro(s) não copiados — refine a busca)_`;
    try {
      await navigator.clipboard.writeText(txt);
      toast(`${Math.min(LIM, x.rows.length)} registro(s) copiado(s) — cole no WhatsApp`);
    } catch (e) { toast('Não foi possível copiar (permissão da área de transferência)', 'error'); }
  }

  /* ── Abrir / fechar ── */
  let _focoAnterior = null;
  async function openBuscadorDev() {
    _focoAnterior = document.activeElement;
    const ov = _modal();
    ov.classList.add('active');
    await _carregarBases();
    const q = ov.querySelector('#bdev-q');
    q.value = S.q;
    _render();
    setTimeout(() => q.focus(), 60);
  }
  function closeBuscadorDev() {
    const ov = document.getElementById('bdev-modal');
    if (!ov) return;
    ov.classList.remove('active');
    const f = _focoAnterior; _focoAnterior = null;
    if (f && typeof f.focus === 'function' && document.contains(f)) { try { f.focus(); } catch (e) { /* segue */ } }
  }

  window.openBuscadorDev = openBuscadorDev;
  window.closeBuscadorDev = closeBuscadorDev;
})();
