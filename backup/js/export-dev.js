/* ══════════════════════════════════════════════════════════════
   Exportar Tickets & Notas — Exclusivo do Desenvolvedor (v245)
   Carregado sob demanda via SirLazy (0 KB no boot inicial).
   Exporta RAL, REC, RAL de Qualidade e HFC + todas as notas
   da equipe (com autor e data/hora) em Planilha (.xlsx) e CSV.
   ══════════════════════════════════════════════════════════════ */
(function (global) {
  'use strict';

  const XLSX_URL = 'https://cdn.sheetjs.com/xlsx-0.20.3/package/dist/xlsx.full.min.js';
  let _prevFocus = null;

  function _ehDev() {
    return typeof sirPode === 'function' && sirPode('tecnico');
  }
  function _toast(msg, tone) {
    if (typeof showActionToast === 'function') showActionToast(msg, tone || 'info');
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
        const notasTexto = notes.map(n => {
          const cab = [n.by || 'Equipe', _fmtDt(n.at)].filter(Boolean).join(' · ');
          return `[${cab}] ${String(n.t || '').trim()}`;
        }).join('\n');

        linhasTickets.push({
          Tipo: f.tipo,
          Ticket: it.ticket || 'N/D',
          CF: cf,
          Designacao: it.designacao || '',
          'Cliente / Tipo RAL': it.extra || '',
          Abertura: it.abertura || '',
          Duracao: it.duracao || '',
          Tecnico: it.tecnico || '',
          Associadas: it.ass || 0,
          'Status OBS': obsStatus,
          'Qtd Notas': notes.length,
          Notas: notasTexto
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
    if (/[;"]/.test(s)) return '"' + s.replace(/"/g, '""') + '"';
    return s;
  }

  function _exportarCsv(opts) {
    const { linhasTickets } = _coletarDados(opts);
    if (!linhasTickets.length) { _toast('Nenhum ticket encontrado com os filtros selecionados.', 'error'); return; }
    const cols = Object.keys(linhasTickets[0]);
    const linhas = [cols.map(_csvCell).join(';')];
    for (const r of linhasTickets) linhas.push(cols.map(c => _csvCell(r[c])).join(';'));
    const bom = '\uFEFF';
    const blob = new Blob([bom + linhas.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
    _baixarBlob(blob, `SIR-Tickets-Notas-${_carimboArquivo()}.csv`);
    _toast(`CSV exportado (${linhasTickets.length} tickets).`, 'success');
  }

  async function _exportarXlsx(opts, btn) {
    const { linhasTickets, linhasNotas } = _coletarDados(opts);
    if (!linhasTickets.length) { _toast('Nenhum ticket encontrado com os filtros selecionados.', 'error'); return; }
    if (btn) btn.disabled = true;
    try {
      const X = await _loadXlsx();
      const wb = X.utils.book_new();
      const wsTk = X.utils.json_to_sheet(linhasTickets);
      wsTk['!cols'] = [
        { wch: 14 }, { wch: 18 }, { wch: 8 }, { wch: 28 }, { wch: 24 },
        { wch: 18 }, { wch: 10 }, { wch: 18 }, { wch: 10 }, { wch: 14 }, { wch: 10 }, { wch: 64 }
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
      _toast('Não foi possível gerar a planilha .xlsx agora (verifique a conexão). Use a opção CSV.', 'error');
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
      escopo: ov.querySelector('input[name="exp-escopo"]:checked')?.value || 'all',
      soComNotas: !!ov.querySelector('#exp-so-notas')?.checked
    };
  }

  function _atualizarResumo(ov) {
    const { linhasTickets, linhasNotas } = _coletarDados(_lerOpcoes(ov));
    const el = ov.querySelector('#exp-resumo');
    if (el) el.textContent = `${linhasTickets.length} ticket(s) · ${linhasNotas.length} nota(s) prontos para exportar.`;
  }

  function _buildModal() {
    let ov = document.getElementById('export-dev-modal');
    if (ov) return ov;
    ov = document.createElement('div');
    ov.id = 'export-dev-modal';
    ov.className = 'modal-overlay';
    ov.innerHTML = `
      <div class="modal-content cpr-modal-content" role="dialog" aria-modal="true" aria-labelledby="exp-dev-title" style="max-width:520px;">
        <div class="modal-header">
          <div>
            <div class="modal-title" id="exp-dev-title">Exportar Tickets e Notas</div>
            <div class="cpr-modal-sub">Exclusivo do Desenvolvedor — exporta dados completos com notas, autor e horário.</div>
          </div>
          <div class="modal-tools">
            <button type="button" class="modal-close-btn" id="exp-close-btn" aria-label="Fechar">&times;</button>
          </div>
        </div>
        <div class="cpr-modal-body">
          <div class="cpr-reg-block">
            <div class="cpr-reg-name">Tipos de tickets</div>
            <div class="cpr-reg-grid" style="grid-template-columns:repeat(2,minmax(0,1fr));">
              <label class="cpr-cf-item"><input type="checkbox" class="cpr-cf-cb" id="exp-t-ral" checked><span class="cpr-cf-code">RAL</span></label>
              <label class="cpr-cf-item"><input type="checkbox" class="cpr-cf-cb" id="exp-t-rec" checked><span class="cpr-cf-code">REC</span></label>
              <label class="cpr-cf-item"><input type="checkbox" class="cpr-cf-cb" id="exp-t-qual" checked><span class="cpr-cf-code">RAL Qualidade</span></label>
              <label class="cpr-cf-item"><input type="checkbox" class="cpr-cf-cb" id="exp-t-hfc" checked><span class="cpr-cf-code">HFC</span></label>
            </div>
          </div>
          <div class="cpr-reg-block">
            <div class="cpr-reg-name">Escopo e filtro</div>
            <div style="display:flex;gap:14px;flex-wrap:wrap;font-size:13px;">
              <label class="cpr-nt-chk"><input type="radio" name="exp-escopo" value="all" checked><span>Todas as áreas</span></label>
              <label class="cpr-nt-chk"><input type="radio" name="exp-escopo" value="mine"><span>Minhas Áreas</span></label>
            </div>
            <label class="cpr-nt-chk" style="margin-top:4px;"><input type="checkbox" id="exp-so-notas"><span>Exportar somente tickets que tenham notas</span></label>
          </div>
          <div class="cpr-notify-box" id="exp-resumo" aria-live="polite"></div>
        </div>
        <div class="cpr-modal-foot">
          <button type="button" class="cpr-btn-sec" id="exp-csv-btn">Exportar CSV (.csv)</button>
          <button type="button" class="cpr-btn-prim" id="exp-xlsx-btn">Exportar Planilha (.xlsx)</button>
        </div>
      </div>`;
    document.body.appendChild(ov);

    ov.addEventListener('click', e => { if (e.target === ov) closeExportDev(); });
    ov.querySelector('#exp-close-btn').addEventListener('click', closeExportDev);
    ov.querySelectorAll('input').forEach(inp => inp.addEventListener('change', () => _atualizarResumo(ov)));
    ov.querySelector('#exp-csv-btn').addEventListener('click', () => _exportarCsv(_lerOpcoes(ov)));
    ov.querySelector('#exp-xlsx-btn').addEventListener('click', e => _exportarXlsx(_lerOpcoes(ov), e.currentTarget));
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
    ov.querySelector('#exp-xlsx-btn')?.focus();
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
