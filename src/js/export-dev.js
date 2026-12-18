/* ══════════════════════════════════════════════════════════════
   Base Completa — Exportar & Importar (CSV e Planilha) — Dev (v246)
   Carregado sob demanda via SirLazy (0 KB no boot inicial).
   - Exportar Planilha (.xlsx): abas Tickets + Notas.
   - Exportar CSV Base Completa + Notas (todas as áreas e tipos).
   - Exportar CSVs Brutos do SIR (RAL.csv e REC.csv separados) para
     alimentar planilhas ou outros painéis.
   - Importar CSV: restaura notas/marcações da Base Completa e/ou
     alimenta RAL/REC neste painel (ou envia ao servidor /ingest).
   ══════════════════════════════════════════════════════════════ */
(function (global) {
  'use strict';

  const XLSX_URL = 'https://cdn.sheetjs.com/xlsx-0.20.3/package/dist/xlsx.full.min.js';
  let _prevFocus = null;
  let _impParsed = null;

  function _ehDev() {
    return typeof sirPode === 'function' && sirPode('tecnico');
  }
  function _toast(msg, tone) {
    if (typeof showActionToast === 'function') showActionToast(msg, tone || 'info');
  }
  function _url() { return typeof _pushUrl === 'function' ? _pushUrl() : ''; }
  function _key() { return typeof _pushKey === 'function' ? _pushKey() : ''; }
  function _esc(s) {
    return String(s || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  }
  function _fmtDt(ms) {
    if (!ms) return '';
    return new Date(ms).toLocaleString('pt-BR', {
      day: '2-digit', month: '2-digit', year: 'numeric',
      hour: '2-digit', minute: '2-digit'
    }).replace(',', '');
  }
  function _carimboArquivo() {
    const d = new Date();
    const p = n => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}_${p(d.getHours())}${p(d.getMinutes())}`;
  }
  function _loadXlsx() {
    if (global.XLSX) return Promise.resolve(global.XLSX);
    return new Promise((resolve, reject) => {
      const ex = document.querySelector('script[src*="xlsx-"]');
      if (ex) {
        ex.addEventListener('load', () => (global.XLSX ? resolve(global.XLSX) : reject(new Error('xlsx'))), { once: true });
        ex.addEventListener('error', () => reject(new Error('rede')), { once: true });
        return;
      }
      const s = document.createElement('script');
      s.src = XLSX_URL;
      s.onload = () => (global.XLSX ? resolve(global.XLSX) : reject(new Error('xlsx')));
      s.onerror = () => { s.remove(); reject(new Error('rede')); };
      document.head.appendChild(s);
    });
  }

  function _coletarDados(opts) {
    const areasFiltro = opts.escopo === 'mine' && typeof getUserSavedAreas === 'function'
      ? new Set(getUserSavedAreas())
      : null;

    const fontes = [];
    if (opts.tipos.ral)  fontes.push({ tipo: 'RAL',           tk: 'ral', lista: (modalData && modalData.ral && modalData.ral.ALL) || [] });
    if (opts.tipos.rec)  fontes.push({ tipo: 'REC',           tk: 'rec', lista: (modalData && modalData.rec && modalData.rec.ALL) || [] });
    if (opts.tipos.qual) fontes.push({ tipo: 'RAL Qualidade', tk: 'ral', lista: (modalData && modalData.ral && modalData.ral['Q:ALL']) || [] });
    if (opts.tipos.hfc)  fontes.push({ tipo: 'HFC',           tk: 'ral', lista: (modalData && modalData.ral && modalData.ral['H:ALL']) || [] });
    if (opts.incluirDp && typeof appState !== 'undefined' && appState.sirExtra && appState.sirExtra.dp) {
      if (Array.isArray(appState.sirExtra.dp.ral)) fontes.push({ tipo: 'DP RAL', tk: 'ral', lista: appState.sirExtra.dp.ral });
      if (Array.isArray(appState.sirExtra.dp.rec)) fontes.push({ tipo: 'DP REC', tk: 'rec', lista: appState.sirExtra.dp.rec });
    }

    const linhasTickets = [];
    const linhasNotas = [];

    for (const f of fontes) {
      for (const it of f.lista) {
        const cf = String(it.cfOrigem || '').trim();
        if (areasFiltro && areasFiltro.size > 0 && !areasFiltro.has(cf)) continue;

        const id = typeof makeIdentity === 'function' ? makeIdentity(f.tk, it) : `${f.tk}|${it.ticket || ''}|${cf}`;
        const notes = typeof getTicketNotes === 'function' ? getTicketNotes(id) : [];
        if (opts.soComNotas && notes.length === 0) continue;

        const st = (typeof appState !== 'undefined' && appState.ticketStates && appState.ticketStates[id]) || {};
        const obsStatus = st.obsStatus && st.obsStatus !== 'none' ? st.obsStatus : '';
        const marcacao = st.eventColor && st.eventColor !== 'none' ? st.eventColor : '';
        const notasTexto = notes.map(n => {
          const cab = [n.by || 'Equipe', _fmtDt(n.at)].filter(Boolean).join(' · ');
          return `[${cab}] ${String(n.t || '').trim()}`;
        }).join('\n');

        linhasTickets.push({
          Tipo: f.tipo,
          Ticket: it.ticket || 'N/D',
          CF: cf,
          'CF Bruta': it.cfRaw || '',
          Designacao: it.designacao || '',
          'Cliente / Tipo RAL': it.extra || '',
          Abertura: it.abertura || '',
          Duracao: it.duracao || '',
          Tecnico: it.tecnico || '',
          Associadas: it.ass || 0,
          'Status OBS': obsStatus,
          Marcacao: marcacao,
          'Qtd Notas': notes.length,
          Notas: notasTexto,
          'ID Interno': id,
          'Notas JSON': notes.length ? JSON.stringify(notes) : ''
        });

        for (const n of notes) {
          linhasNotas.push({
            Tipo: f.tipo,
            Ticket: it.ticket || 'N/D',
            CF: cf,
            Designacao: it.designacao || '',
            Autor: n.by || '',
            'Data/Hora': _fmtDt(n.at),
            Nota: String(n.t || '').trim()
          });
        }
      }
    }

    return { linhasTickets, linhasNotas };
  }

  function _baixarBlob(blob, nome) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = nome;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }

  function _csvCell(v) {
    const s = String(v == null ? '' : v).replace(/\r?\n/g, ' | ');
    if (/[;"\n\r]/.test(s)) return '"' + s.replace(/"/g, '""') + '"';
    return s;
  }

  function _exportarCsvCompleto() {
    const optsCompleta = {
      tipos: { ral: true, rec: true, qual: true, hfc: true },
      incluirDp: true,
      escopo: 'all',
      soComNotas: false
    };
    const { linhasTickets, linhasNotas } = _coletarDados(optsCompleta);
    if (!linhasTickets.length) { _toast('Nenhum ticket na base atual do painel.', 'error'); return; }
    const cols = Object.keys(linhasTickets[0]);
    const linhas = [cols.map(_csvCell).join(';')];
    for (const r of linhasTickets) linhas.push(cols.map(c => _csvCell(r[c])).join(';'));
    const blob = new Blob(['\uFEFF' + linhas.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
    _baixarBlob(blob, `SIR-Base-Completa-${_carimboArquivo()}.csv`);
    _toast(`CSV completo exportado (${linhasTickets.length} tickets · ${linhasNotas.length} notas).`, 'success');
  }

  async function _exportarCsvsBrutos(btn) {
    if (btn) btn.disabled = true;
    try {
      let ral = '', rec = '';
      if (_url() && _key()) {
        try {
          const r = await fetch(_url() + '/data', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ key: _key() }),
            cache: 'no-store'
          });
          if (r.ok) {
            const d = await r.json();
            if (d && d.ral && d.rec) { ral = d.ral; rec = d.rec; }
          }
        } catch (e) { window._sirIgnora?.(e, 'export-dev:raw'); }
      }
      if (!ral || !rec) {
        const snap = typeof dbGetSnapshot === 'function' ? await dbGetSnapshot().catch(() => null) : null;
        if (snap) { ral = ral || snap.ralText || ''; rec = rec || snap.recText || ''; }
      }
      if ((!ral || !rec) && typeof appState !== 'undefined' && Array.isArray(appState._snapTexts)) {
        ral = ral || appState._snapTexts[0] || '';
        rec = rec || appState._snapTexts[1] || '';
      }
      if (!ral || !rec) {
        _toast('Base bruta indisponível no momento. Aguarde o carregamento dos dados.', 'error');
        return;
      }
      const stamp = _carimboArquivo();
      const encCsv = s => new Blob(['\uFEFF' + String(s).replace(/^\uFEFF/, '')], { type: 'text/csv;charset=utf-8;' });
      _baixarBlob(encCsv(ral), `SIR-RAL-Bruto-${stamp}.csv`);
      setTimeout(() => _baixarBlob(encCsv(rec), `SIR-REC-Bruto-${stamp}.csv`), 350);
      _toast('Arquivos brutos SIR-RAL-Bruto.csv e SIR-REC-Bruto.csv exportados.', 'success');
    } finally {
      if (btn) btn.disabled = false;
    }
  }

  async function _exportarXlsx(opts, btn) {
    const { linhasTickets, linhasNotas } = _coletarDados(opts);
    if (!linhasTickets.length) { _toast('Nenhum ticket encontrado com os filtros selecionados.', 'error'); return; }
    if (btn) btn.disabled = true;
    try {
      const X = await _loadXlsx();
      const wb = X.utils.book_new();
      const tkClean = linhasTickets.map(({ 'ID Interno': _i, 'Notas JSON': _j, 'CF Bruta': _c, ...rest }) => rest);
      const wsTk = X.utils.json_to_sheet(tkClean);
      wsTk['!cols'] = [
        { wch: 14 }, { wch: 18 }, { wch: 8 }, { wch: 28 }, { wch: 24 },
        { wch: 18 }, { wch: 10 }, { wch: 18 }, { wch: 10 }, { wch: 14 }, { wch: 12 }, { wch: 10 }, { wch: 64 }
      ];
      X.utils.book_append_sheet(wb, wsTk, 'Tickets');

      const notasSheet = linhasNotas.length ? linhasNotas : [{ Aviso: 'Nenhuma nota registrada nos tickets selecionados.' }];
      const wsNt = X.utils.json_to_sheet(notasSheet);
      wsNt['!cols'] = [{ wch: 14 }, { wch: 18 }, { wch: 8 }, { wch: 28 }, { wch: 20 }, { wch: 18 }, { wch: 64 }];
      X.utils.book_append_sheet(wb, wsNt, 'Notas');

      const buf = X.write(wb, { bookType: 'xlsx', type: 'array' });
      const blob = new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
      _baixarBlob(blob, `SIR-Tickets-Notas-${_carimboArquivo()}.xlsx`);
      _toast(`Planilha exportada (${linhasTickets.length} tickets · ${linhasNotas.length} notas).`, 'success');
    } catch (e) {
      _toast('Não foi possível gerar a planilha .xlsx agora. Use a opção CSV.', 'error');
    } finally {
      if (btn) btn.disabled = false;
    }
  }

  /* ── Parser RFC-4180 para CSV (suporta ; ou , e aspas) ── */
  function _parseCsvMatrix(text) {
    const src = String(text || '').replace(/^\uFEFF/, '');
    const firstLine = (src.split(/\r?\n/).find(l => l.trim()) || '');
    const sep = (firstLine.split(';').length >= firstLine.split(',').length) ? ';' : ',';
    const rows = [];
    let row = [], cell = '', inQ = false;
    for (let i = 0; i < src.length; i++) {
      const ch = src[i];
      if (inQ) {
        if (ch === '"' && src[i + 1] === '"') { cell += '"'; i++; }
        else if (ch === '"') inQ = false;
        else cell += ch;
      } else {
        if (ch === '"') inQ = true;
        else if (ch === sep) { row.push(cell); cell = ''; }
        else if (ch === '\r') { if (src[i + 1] === '\n') i++; rows.push([...row, cell]); row = []; cell = ''; }
        else if (ch === '\n') { rows.push([...row, cell]); row = []; cell = ''; }
        else cell += ch;
      }
    }
    if (cell.length || row.length) rows.push([...row, cell]);
    return { sep, rows: rows.filter(r => r.some(c => String(c || '').trim() !== '')) };
  }

  function _analisarArquivosImport(files) {
    const jobs = Array.from(files || []).map(async file => {
      const txt = await file.text();
      const { rows } = _parseCsvMatrix(txt);
      if (!rows.length) return { name: file.name, kind: 'vazio', count: 0 };
      const headers = rows[0].map(h => String(h || '').trim());
      const norm = headers.map(h => h.toLowerCase());
      if (norm.includes('id interno') && norm.includes('notas json')) {
        const idx = name => norm.indexOf(name);
        const items = [];
        for (let i = 1; i < rows.length; i++) {
          const r = rows[i];
          const id = String(r[idx('id interno')] || '').trim();
          if (!id) continue;
          let notes = [];
          try { notes = JSON.parse(r[idx('notas json')] || '[]'); } catch (e) { notes = []; }
          items.push({
            id,
            notes: Array.isArray(notes) ? notes : [],
            obsStatus: String(r[idx('status obs')] || '').trim(),
            marcacao: String(r[idx('marcacao')] || '').trim()
          });
        }
        return { name: file.name, kind: 'completo', items, notesTotal: items.reduce((a, x) => a + x.notes.length, 0), txt };
      }
      if (norm.some(h => h === 'cf exec.')) {
        const isRal = norm.some(h => h.includes('tipo ral')) || (!norm.includes('cliente') && /\bral\b/i.test(file.name));
        return { name: file.name, kind: isRal ? 'ral_raw' : 'rec_raw', count: Math.max(0, rows.length - 1), txt };
      }
      return { name: file.name, kind: 'desconhecido', count: Math.max(0, rows.length - 1) };
    });
    return Promise.all(jobs);
  }

  async function _aplicarImportacao(ov, btn) {
    if (!_impParsed || !_impParsed.length) {
      _toast('Selecione um ou mais arquivos CSV antes de importar.', 'error');
      return;
    }
    if (btn) btn.disabled = true;
    try {
      let notasImportadas = 0;
      let ticketsAtualizados = 0;
      let ralRaw = '', recRaw = '';

      for (const f of _impParsed) {
        if (f.kind === 'completo') {
          for (const it of f.items) {
            const curNotes = typeof getTicketNotes === 'function' ? getTicketNotes(it.id) : [];
            const seenIds = new Set(curNotes.map(n => n.i));
            const seenSig = new Set(curNotes.map(n => `${n.by || ''}|${n.t || ''}`));
            const mergedNotes = curNotes.slice();
            let mudou = false;
            for (const n of it.notes) {
              if (!n || !n.t) continue;
              const sig = `${n.by || ''}|${n.t || ''}`;
              if ((n.i && seenIds.has(n.i)) || seenSig.has(sig)) continue;
              mergedNotes.push(n);
              if (n.i) seenIds.add(n.i);
              seenSig.add(sig);
              notasImportadas++;
              mudou = true;
            }
            const patch = {};
            if (mudou) patch.notes = mergedNotes;
            if (it.obsStatus) patch.obsStatus = it.obsStatus;
            if (it.marcacao) patch.eventColor = it.marcacao;
            if (Object.keys(patch).length && typeof _snSetLocal === 'function') {
              _snSetLocal(it.id, patch);
              ticketsAtualizados++;
            }
          }
        } else if (f.kind === 'ral_raw') {
          ralRaw = f.txt;
        } else if (f.kind === 'rec_raw') {
          recRaw = f.txt;
        }
      }

      if (ticketsAtualizados > 0 && typeof _snSaveLocal === 'function') _snSaveLocal();

      const enviarServidor = !!ov.querySelector('#imp-send-srv')?.checked;
      let enviouSrv = false;
      if (ralRaw || recRaw) {
        const snap = (!ralRaw || !recRaw) && typeof dbGetSnapshot === 'function'
          ? await dbGetSnapshot().catch(() => null)
          : null;
        const snapRal = ralRaw || (snap && snap.ralText) || (appState._snapTexts && appState._snapTexts[0]) || 'CF Exec.\n';
        const snapRec = recRaw || (snap && snap.recText) || (appState._snapTexts && appState._snapTexts[1]) || 'CF Exec.\n';
        if (typeof parseRawInline === 'function' && typeof onDataReady === 'function') {
          const ralRes = parseRawInline(snapRal, true);
          const recRes = parseRawInline(snapRec, false);
          onDataReady(ralRes, recRes, snapRal, snapRec, typeof getUserSavedAreas === 'function' ? getUserSavedAreas() : []);
          if (typeof setDataSource === 'function') setDataSource('coletor', Date.now(), false);
          if (typeof dbSaveSnapshot === 'function') dbSaveSnapshot(snapRal, snapRec).catch(() => {});
        }
        if (enviarServidor && ralRaw && recRaw && _url() && _key()) {
          const r = await fetch(_url() + '/ingest', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json; charset=utf-8' },
            body: JSON.stringify({ key: _key(), ral: ralRaw, rec: recRaw, by: 'Importação CSV (Dev)' })
          });
          if (r.ok) enviouSrv = true;
        }
      }

      const partes = [];
      if (notasImportadas > 0 || ticketsAtualizados > 0) partes.push(`${notasImportadas} nota(s) importada(s) em ${ticketsAtualizados} ticket(s)`);
      if (ralRaw || recRaw) partes.push(`base ${[ralRaw ? 'RAL' : '', recRaw ? 'REC' : ''].filter(Boolean).join(' + ')} carregada${enviouSrv ? ' e publicada no servidor' : ' neste painel'}`);
      if (!partes.length) {
        _toast('Nenhuma novidade encontrada para importar nos arquivos escolhidos.', 'info');
        return;
      }
      _toast('Importação concluída: ' + partes.join(' · ') + '.', 'success');
      closeExportDev();
    } catch (e) {
      _toast('Falha ao importar o CSV: ' + (e && e.message ? e.message : e), 'error');
    } finally {
      if (btn) btn.disabled = false;
    }
  }

  function _lerOpcoes(ov) {
    return {
      tipos: {
        ral:  !!ov.querySelector('#exp-t-ral')?.checked,
        rec:  !!ov.querySelector('#exp-t-rec')?.checked,
        qual: !!ov.querySelector('#exp-t-qual')?.checked,
        hfc:  !!ov.querySelector('#exp-t-hfc')?.checked
      },
      incluirDp: true,
      escopo: ov.querySelector('input[name="exp-escopo"]:checked')?.value || 'all',
      soComNotas: !!ov.querySelector('#exp-so-notas')?.checked
    };
  }

  function _atualizarResumo(ov) {
    const { linhasTickets, linhasNotas } = _coletarDados(_lerOpcoes(ov));
    const el = ov.querySelector('#exp-resumo');
    if (el) el.textContent = `Planilha com filtros: ${linhasTickets.length} ticket(s) · ${linhasNotas.length} nota(s). (O CSV Completo exporta sempre toda a base do painel.)`;
  }

  function _buildModal() {
    let ov = document.getElementById('export-dev-modal');
    if (ov) return ov;
    ov = document.createElement('div');
    ov.id = 'export-dev-modal';
    ov.className = 'modal-overlay';
    ov.innerHTML = `
      <div class="modal-content cpr-modal-content" role="dialog" aria-modal="true" aria-labelledby="exp-dev-title" style="max-width:600px;">
        <div class="modal-header">
          <div>
            <div class="modal-title" id="exp-dev-title">Base Completa — Exportar &amp; Importar</div>
            <div class="cpr-modal-sub">Exclusivo do Desenvolvedor — CSV completo para planilhas, CSVs brutos para outros painéis e importação.</div>
          </div>
          <div class="modal-tools">
            <button type="button" class="modal-close-btn" id="exp-close-btn" aria-label="Fechar">&times;</button>
          </div>
        </div>
        <div class="cpr-modal-body">
          <div class="cpr-reg-block">
            <div class="cpr-reg-name">1. Exportar CSV da Base Completa ou Arquivos Brutos</div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <button type="button" class="cpr-btn-prim" id="exp-csv-full-btn">CSV Base Completa + Notas (.csv)</button>
              <button type="button" class="cpr-btn-sec" id="exp-csv-raw-btn">CSVs Brutos SIR (RAL + REC)</button>
            </div>
            <div style="font-size:12px;color:var(--text-muted);">O <b>CSV Base Completa</b> exporta todos os tickets e notas do painel. Os <b>CSVs Brutos</b> baixam <code>RAL.csv</code> e <code>REC.csv</code> separados para alimentar outros painéis ou planilhas.</div>
          </div>

          <div class="cpr-reg-block">
            <div class="cpr-reg-name">2. Exportar Planilha (.xlsx) com filtros</div>
            <div class="cpr-reg-grid" style="grid-template-columns:repeat(2,minmax(0,1fr));">
              <label class="cpr-cf-item"><input type="checkbox" class="cpr-cf-cb" id="exp-t-ral" checked><span class="cpr-cf-code">RAL</span></label>
              <label class="cpr-cf-item"><input type="checkbox" class="cpr-cf-cb" id="exp-t-rec" checked><span class="cpr-cf-code">REC</span></label>
              <label class="cpr-cf-item"><input type="checkbox" class="cpr-cf-cb" id="exp-t-qual" checked><span class="cpr-cf-code">RAL Qualidade</span></label>
              <label class="cpr-cf-item"><input type="checkbox" class="cpr-cf-cb" id="exp-t-hfc" checked><span class="cpr-cf-code">HFC</span></label>
            </div>
            <div style="display:flex;gap:14px;flex-wrap:wrap;font-size:13px;">
              <label class="cpr-nt-chk"><input type="radio" name="exp-escopo" value="all" checked><span>Todas as áreas</span></label>
              <label class="cpr-nt-chk"><input type="radio" name="exp-escopo" value="mine"><span>Minhas Áreas</span></label>
            </div>
            <label class="cpr-nt-chk"><input type="checkbox" id="exp-so-notas"><span>Exportar somente tickets que tenham notas</span></label>
            <div class="cpr-notify-box" id="exp-resumo" aria-live="polite"></div>
            <div><button type="button" class="cpr-btn-prim" id="exp-xlsx-btn">Exportar Planilha (.xlsx)</button></div>
          </div>

          <div class="cpr-reg-block">
            <div class="cpr-reg-name">3. Importar CSV (Notas, Planilha ou Outro Painel)</div>
            <input type="file" id="imp-csv-file" accept=".csv,.txt" multiple hidden>
            <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
              <button type="button" class="cpr-btn-sec" id="imp-pick-btn">Selecionar arquivo(s) .csv</button>
              <button type="button" class="cpr-btn-prim" id="imp-apply-btn" disabled>Importar no painel</button>
            </div>
            <label class="cpr-nt-chk"><input type="checkbox" id="imp-send-srv"><span>Ao importar RAL + REC brutos, publicar também no servidor para todos os usuários</span></label>
            <div class="cpr-notify-box" id="imp-preview" aria-live="polite">Aceita o CSV Base Completa (restaura notas/marcações) ou os CSVs brutos RAL/REC.</div>
          </div>
        </div>
        <div class="cpr-modal-foot">
          <button type="button" class="cpr-btn-sec" id="exp-cancel-btn">Fechar</button>
        </div>
      </div>`;
    document.body.appendChild(ov);

    ov.addEventListener('click', e => { if (e.target === ov) closeExportDev(); });
    ov.querySelector('#exp-close-btn').addEventListener('click', closeExportDev);
    ov.querySelector('#exp-cancel-btn').addEventListener('click', closeExportDev);
    ov.querySelectorAll('#exp-t-ral,#exp-t-rec,#exp-t-qual,#exp-t-hfc,input[name="exp-escopo"],#exp-so-notas')
      .forEach(inp => inp.addEventListener('change', () => _atualizarResumo(ov)));
    ov.querySelector('#exp-csv-full-btn').addEventListener('click', _exportarCsvCompleto);
    ov.querySelector('#exp-csv-raw-btn').addEventListener('click', e => _exportarCsvsBrutos(e.currentTarget));
    ov.querySelector('#exp-xlsx-btn').addEventListener('click', e => _exportarXlsx(_lerOpcoes(ov), e.currentTarget));

    const fileInp = ov.querySelector('#imp-csv-file');
    const applyBtn = ov.querySelector('#imp-apply-btn');
    const prevEl = ov.querySelector('#imp-preview');
    ov.querySelector('#imp-pick-btn').addEventListener('click', () => fileInp.click());
    fileInp.addEventListener('change', async () => {
      if (!fileInp.files || !fileInp.files.length) return;
      const arqs = [...fileInp.files].filter(f => window.sirArquivoOk(f, 40, ['.csv', '.txt']));   /* v275 */
      if (!arqs.length) { fileInp.value = ''; return; }
      _impParsed = await _analisarArquivosImport(arqs);
      const desc = _impParsed.map(f => {
        if (f.kind === 'completo') return `${_esc(f.name)}: Base Completa (${f.items.length} tickets, ${f.notesTotal} notas)`;
        if (f.kind === 'ral_raw') return `${_esc(f.name)}: RAL Bruto (${f.count} linhas)`;
        if (f.kind === 'rec_raw') return `${_esc(f.name)}: REC Bruto (${f.count} linhas)`;
        return `${_esc(f.name)}: formato não reconhecido (${f.count} linhas)`;
      }).join('<br>');
      prevEl.innerHTML = desc || 'Nenhum arquivo válido.';
      applyBtn.disabled = !_impParsed.some(f => f.kind === 'completo' || f.kind === 'ral_raw' || f.kind === 'rec_raw');
    });
    applyBtn.addEventListener('click', e => _aplicarImportacao(ov, e.currentTarget));

    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && ov.classList.contains('active')) closeExportDev();
    });
    return ov;
  }

  function openExportDev() {
    if (!_ehDev()) { _toast('Opção exclusiva do Desenvolvedor.', 'error'); return; }
    const ov = _buildModal();
    _prevFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    _atualizarResumo(ov);
    ov.classList.add('active');
    ov.querySelector('#exp-csv-full-btn')?.focus();
  }

  function closeExportDev() {
    const ov = document.getElementById('export-dev-modal');
    if (ov) ov.classList.remove('active');
    if (_prevFocus && document.contains(_prevFocus)) _prevFocus.focus();
    _prevFocus = null;
  }

  global.openExportDev = openExportDev;
  global.closeExportDev = closeExportDev;
})(window);
