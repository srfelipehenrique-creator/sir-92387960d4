/* ══════════════════════════════════════════════════════════════
   Relatório Executivo em PDF — CF / RAL / REC / RAL de Qualidade (v226)
   - Botão no topo do modal (ao lado de Associar): gera PDF único com
     RAL, REC e RAL de Qualidade da área/CF aberta.
   - Botão dentro de cada tela (na barra de filtros/opções): gera PDF
     exclusivo da aba ativa (RAL, REC, RAL de Qualidade ou HFC).
   - Botão no modal dedicado "RALs de Qualidade": gera PDF de Qualidade.
   - Formato executivo em linha (A4 Paisagem) com todas as notas
     explicativas articuladas e nome de quem adicionou cada nota.
   - v226: acessa símbolos globais léxicos (const/let de topo) diretamente,
     sem prefixo window., garantindo 100% dos tickets, notas e contagens reais.
   ══════════════════════════════════════════════════════════════ */
(function (global) {
  'use strict';

  const KIND_META = {
    ral:  { label: 'RAL',              btnLabel: 'PDF RAL',       accent: [239, 68, 68],  soft: [254, 242, 242], border: [252, 165, 165], dark: [185, 28, 28]  },
    rec:  { label: 'REC',              btnLabel: 'PDF REC',       accent: [245, 158, 11], soft: [255, 251, 235], border: [252, 211, 77],  dark: [180, 83, 9]   },
    qual: { label: 'RAL de Qualidade', btnLabel: 'PDF Qualidade', accent: [139, 92, 246], soft: [245, 243, 255], border: [196, 181, 253], dark: [109, 40, 217] },
    hfc:  { label: 'HFC',              btnLabel: 'PDF HFC',       accent: [20, 184, 166], soft: [240, 253, 250], border: [153, 246, 228], dark: [15, 118, 110] }
  };

  let _busy = false;
  let _jspdfCtor = null;

  function _notify(msg, tone) {
    if (typeof showActionToast === 'function') showActionToast(msg, tone || 'info');
  }

  function _loadJsPDF() {
    if (_jspdfCtor) return Promise.resolve(_jspdfCtor);
    if (global.jspdf && global.jspdf.jsPDF) {
      _jspdfCtor = global.jspdf.jsPDF;
      return Promise.resolve(_jspdfCtor);
    }
    return new Promise((resolve, reject) => {
      const existing = document.querySelector('script[src*="jspdf-"]');
      if (existing) {
        existing.addEventListener('load', () => {
          _jspdfCtor = global.jspdf && global.jspdf.jsPDF;
          _jspdfCtor ? resolve(_jspdfCtor) : reject(new Error('jspdf'));
        }, { once: true });
        existing.addEventListener('error', () => reject(new Error('rede')), { once: true });
        return;
      }
      const s = document.createElement('script');
      s.src = 'assets/vendor/jspdf-2.5.2.umd.min.js';
      s.onload = () => {
        _jspdfCtor = global.jspdf && global.jspdf.jsPDF;
        _jspdfCtor ? resolve(_jspdfCtor) : reject(new Error('jspdf'));
      };
      s.onerror = () => { s.remove(); reject(new Error('rede')); };
      document.head.appendChild(s);
    });
  }

  /* Sanitiza texto para WinAnsi (Helvetica do jsPDF) preservando acentos do português */
  function _cleanText(v) {
    const s = String(v == null ? '' : v)
      .replace(/\r\n?/g, '\n')
      .replace(/\u00A0/g, ' ')
      .replace(/[≥]/g, '>=')
      .replace(/[≤]/g, '<=')
      .replace(/[→➔➜]/g, '->')
      .replace(/[←]/g, '<-')
      .replace(/[✕✖]/g, 'x')
      .replace(/[✓✔]/g, 'OK')
      .replace(/[•●◦▪]/g, '-')
      .replace(/[–—]/g, '-');
    let out = '';
    for (let i = 0; i < s.length; i++) {
      const cp = s.codePointAt(i);
      if (cp > 0xFFFF) { i++; continue; }
      if (cp === 0x0A || cp === 0x09 || (cp >= 0x20 && cp <= 0xFF)) {
        out += s[i];
      } else if (cp >= 0x2000 && cp <= 0x206F) {
        if (cp === 0x2018 || cp === 0x2019) out += "'";
        else if (cp === 0x201C || cp === 0x201D) out += '"';
        else if (cp === 0x2026) out += '...';
      }
    }
    return out.replace(/[ \t]+\n/g, '\n').trim();
  }

  function _singleLine(v) {
    return _cleanText(v).replace(/\s+/g, ' ').trim();
  }

  /* Quebra inteligente de notas (alinhada ao formatNoteHTML de shared-notes.js) */
  function _articulateNoteLines(raw) {
    let s = _cleanText(raw);
    if (!s) return [];
    if (!s.includes('\n') && s.length > 55) {
      s = s
        .replace(/\.\s+(?=[A-ZÀ-Ú]{3,})/g, '.\n')
        .replace(/\s+(?=[A-Z]{2,}\d{2,}[A-Z0-9]*_[A-Z0-9-]+)/g, '\n- ')
        .replace(/\s+(?=(?:DESIGNA[CÇ][ÕO]ES?(?:\s+DE\s+\w+)?|MEDIDO|STATUS|PREVIS[ÃA]O|ENDERE[CÇ]O|CONTATO|T[ÉE]CNICO|EQUIPE|MOTIVO|CAUSA|A[CÇ][ÃA]O|PONTO|DIST[ÂA]NCIA|ATUALIZA[CÇ][ÃA]O|OBS(?:ERVA[CÇ][ÃA]O)?)\s*:)/gi, '\n');
    }
    const rawLines = s.split('\n');
    const lines = [];
    let prevBlank = false;
    for (const ln of rawLines) {
      const t = ln.trim();
      if (!t) {
        if (lines.length && !prevBlank) { lines.push(''); prevBlank = true; }
        continue;
      }
      prevBlank = false;
      lines.push(t);
    }
    return lines;
  }

  function _fmtDtHora(ms) {
    if (!ms) return '';
    return new Date(ms).toLocaleString('pt-BR', {
      day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit'
    }).replace(',', '');
  }

  function _fmtAgoraFull() {
    return new Date().toLocaleString('pt-BR', {
      day: '2-digit', month: '2-digit', year: 'numeric',
      hour: '2-digit', minute: '2-digit'
    }).replace(',', ' as');
  }

  function _hexToRgb(hex, fallback) {
    const m = String(hex || '').trim().match(/^#?([0-9a-f]{6})$/i);
    if (!m) return fallback || [100, 116, 139];
    const n = parseInt(m[1], 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function _regiaoDoCf(cf) {
    if (!cf || typeof REGIONS === 'undefined') return '';
    for (const [rn, cfs] of Object.entries(REGIONS)) {
      if (Object.prototype.hasOwnProperty.call(cfs, cf)) return rn;
    }
    return '';
  }

  function _areaMeta(base) {
    const b = String(base || 'ALL');
    const names = typeof CF_NAMES !== 'undefined' ? CF_NAMES : {};
    const isCf = typeof _isCfKey === 'function' ? _isCfKey(b) : Boolean(names[b]);
    if (isCf) {
      const nm = names[b] || '';
      const reg = _regiaoDoCf(b);
      return {
        base: b,
        title: nm ? `CF ${b} - ${nm}` : `CF ${b}`,
        sub: reg ? `Regiao ${reg}` : 'Area operacional',
        slug: 'CF_' + b
      };
    }
    if (b === 'ALL') {
      return { base: b, title: 'Total RRE - RJ / ES', sub: 'Consolidado de todas as CFs do painel', slug: 'Total_RRE' };
    }
    if (b === 'MY_AREAS_V2') {
      const saved = typeof getUserSavedAreas === 'function' ? getUserSavedAreas() : [];
      return {
        base: b,
        title: 'Minhas Areas',
        sub: saved.length ? `CFs selecionadas: ${saved.join(', ')}` : 'Selecao personalizada',
        slug: 'Minhas_Areas'
      };
    }
    if (b === 'LIXO') {
      return { base: b, title: 'Lixeira - Saidas Recentes', sub: 'Tickets que sairam de tela recentemente', slug: 'Lixeira' };
    }
    return { base: b, title: `Regiao ${b}`, sub: 'Consolidado regional', slug: b };
  }

  function _loadQualExtraMap() {
    try { return JSON.parse(localStorage.getItem('sir_qualidade_v1') || '{}') || {}; }
    catch (e) { global._sirIgnora?.(e, 'pdf-cf:qual-ls'); return {}; }
  }

  function _qualExtraKey(item) {
    return `${item.cfOrigem}::${item.ticket}`.replace(/[^A-Za-z0-9:./-]/g, '_');
  }

  function _slaSummary(item, kind) {
    if (kind === 'qual') {
      const dias = typeof calcDiasEmTela === 'function' ? calcDiasEmTela(item.abertura) : 0;
      const tone = dias >= 7 ? 'lost' : dias >= 3 ? 'warn' : 'qual';
      return {
        text: dias === 0 ? 'Hoje (0 dias)' : `${dias} dia${dias === 1 ? '' : 's'} em tela`,
        tone,
        dias,
        lost: dias >= 7,
        urgent: dias >= 3 && dias < 7
      };
    }
    const r = typeof calcSla === 'function' ? calcSla(item.abertura || '', kind !== 'rec', item.slaH || 0) : null;
    if (!r) return { text: 'SLA N/D', tone: 'muted', dias: 0, lost: false, urgent: false };
    const fmt = ms => {
      const h = Math.floor(ms / 3600000), m = Math.floor((ms % 3600000) / 60000);
      return h > 0 ? `${h}h${String(m).padStart(2, '0')}m` : `${m}m`;
    };
    if (r.remaining <= 0) {
      return { text: `SLA PERDIDO +${fmt(Math.abs(r.remaining))}`, tone: 'lost', dias: 0, lost: true, urgent: true };
    }
    if (r.remaining < 3600000) {
      return { text: `${fmt(r.remaining)} restantes`, tone: 'urgent', dias: 0, lost: false, urgent: true };
    }
    if (r.remaining < 7200000) {
      return { text: `${fmt(r.remaining)} restantes`, tone: 'warn', dias: 0, lost: false, urgent: true };
    }
    return { text: `${fmt(r.remaining)} restantes`, tone: 'ok', dias: 0, lost: false, urgent: false };
  }

  function _activeDomFilter() {
    const q = (document.getElementById('modal-filter-input')?.value || '').trim();
    const tags = typeof tagFilter !== 'undefined' && tagFilter && tagFilter.size
      ? [...tagFilter] : [];
    if (!q && !tags.length) return { active: false, label: '', visibleIds: null };

    const visibleIds = new Set();
    document.querySelectorAll('#modal-tbody tr.ticket-row').forEach(r => {
      if (r.style.display !== 'none' && !r.classList.contains('tag-hidden') && !r.hidden) {
        visibleIds.add(r.dataset.identity);
      }
    });
    const parts = [];
    if (q) parts.push(`Busca: "${q}"`);
    if (tags.length) {
      const names = tags.map(k => {
        if (k === 'none') return 'Sem classificacao';
        if (k.startsWith('ev:')) return 'Evento';
        const t = typeof getTicketTag === 'function' ? getTicketTag(k) : null;
        return t ? t.label : k;
      });
      parts.push(`Classificacao: ${names.join(', ')}`);
    }
    return { active: true, label: parts.join(' · '), visibleIds };
  }

  function _qualItemsFallback(base) {
    if (typeof qualidadeItems === 'undefined' || !Array.isArray(qualidadeItems) || !qualidadeItems.length) return [];
    const regs = typeof REGIONS !== 'undefined' ? REGIONS : {};
    let cfs = null;
    if (base === 'ALL') cfs = null;
    else if (base === 'MY_AREAS_V2') cfs = new Set(typeof getUserSavedAreas === 'function' ? getUserSavedAreas() : []);
    else if (regs[base]) cfs = new Set(Object.keys(regs[base]));
    else cfs = new Set([base]);
    return qualidadeItems
      .filter(i => !cfs || cfs.has(i.cfOrigem))
      .map(i => ({ ticket: i.ticket, designacao: i.designacao, extra: 'QUALIDADE', cfOrigem: i.cfOrigem, abertura: i.abertura || '' }));
  }

  function _rawItemsFor(kind, base) {
    const md = typeof modalData !== 'undefined' ? modalData : null;
    if (md) {
      if (kind === 'ral') return (md.ral && md.ral[base]) || [];
      if (kind === 'rec') return (md.rec && md.rec[base]) || [];
      if (kind === 'qual') {
        const qk = typeof QKEY === 'string' ? QKEY : 'Q:';
        const arr = md.ral && md.ral[qk + base];
        if (Array.isArray(arr)) return arr;
      }
      if (kind === 'hfc') {
        const hk = typeof HKEY === 'string' ? HKEY : 'H:';
        return (md.ral && md.ral[hk + base]) || [];
      }
    }
    if (kind === 'qual') return _qualItemsFallback(base);
    return [];
  }

  /* Busca estado alternativo no appState.ticketStates caso a designação tenha mudado sem alias salvo */
  function _findFallbackState(states, tk, item, primaryId) {
    if (states[primaryId]) return { st: states[primaryId], id: primaryId };
    if (typeof normTicket !== 'function') return { st: {}, id: primaryId };
    const tNorm = normTicket(item.ticket);
    if (!tNorm) return { st: {}, id: primaryId };
    const cfNorm = typeof normalizeStr === 'function' ? normalizeStr(item.cfOrigem) : String(item.cfOrigem || '').toUpperCase();
    const prefix = `${tk}::${tNorm}::${cfNorm ? cfNorm + '::' : ''}`;
    for (const k of Object.keys(states)) {
      if (k.startsWith(prefix)) return { st: states[k] || {}, id: k };
    }
    return { st: {}, id: primaryId };
  }

  function _collectNotesFor(identity, fallbackId, st) {
    let notes = [];
    if (typeof getTicketNotes === 'function') {
      notes = getTicketNotes(identity);
      if (!notes.length && fallbackId && fallbackId !== identity) {
        notes = getTicketNotes(fallbackId);
      }
    } else {
      let list = Array.isArray(st.notes) ? st.notes.slice() : [];
      if (!list.length && st.obs) list = [{ i: 'legacy', t: st.obs, by: st.noteBy || '', at: st.noteAt || st.ts || 0 }];
      notes = list.sort((a, b) => (a.at || 0) - (b.at || 0));
    }
    return Array.isArray(notes) ? notes : [];
  }

  function _buildRows(kind, base, filterInfo, qlMap) {
    const tk = kind === 'rec' ? 'rec' : 'ral';
    const items = _rawItemsFor(kind, base);
    const asObj = typeof appState !== 'undefined' && appState ? appState : {};
    const states = asObj.ticketStates || {};
    const newSet = (asObj.allNewIdentities && asObj.allNewIdentities[tk]) || new Set();
    const parseAb = typeof parseAbertura === 'function' ? parseAbertura : () => 0;

    const rows = [];
    for (const item of items) {
      const identity = typeof makeIdentity === 'function' ? makeIdentity(tk, item) : `${tk}:${item.ticket}`;
      if (filterInfo && filterInfo.active && filterInfo.visibleIds && !filterInfo.visibleIds.has(identity)) {
        continue;
      }
      const resolved = _findFallbackState(states, tk, item, identity);
      const st = resolved.st || {};
      const tag = typeof getTicketTag === 'function' ? getTicketTag(st.eventColor) : null;
      const obsSt = st.obsStatus && st.obsStatus !== 'none' && typeof OBS_STATUSES !== 'undefined'
        ? OBS_STATUSES.find(x => x.key === st.obsStatus) : null;
      const ev = typeof evOf === 'function'
        ? (evOf(identity) || (resolved.id !== identity ? evOf(resolved.id) : null))
        : (st.ev && st.ev.id ? st.ev : null);

      const notes = _collectNotesFor(identity, resolved.id, st);

      /* Complemento estruturado do modal dedicado RALs de Qualidade, se preenchido */
      const qExtra = kind === 'qual' && qlMap ? qlMap[_qualExtraKey(item)] : null;
      const qualMeta = [];
      if (qExtra) {
        if (qExtra.motivo) qualMeta.push(`Motivo: ${qExtra.motivo}`);
        if (qExtra.tecnologia) qualMeta.push(`Tecnologia: ${qExtra.tecnologia}`);
        if (qExtra.status) qualMeta.push(`Status Analise: ${qExtra.status}`);
        if (qExtra.observacao) qualMeta.push(`Observacao: ${qExtra.observacao}`);
        if (qExtra.planoAcao) qualMeta.push(`Plano de Acao: ${qExtra.planoAcao}`);
      }

      const sla = _slaSummary(item, kind);
      const normKey = typeof TAG_NORMALIZADO === 'string' ? TAG_NORMALIZADO : 'pend-encerramento';
      const isNorm = Boolean(tag && tag.key === normKey);
      const isAssoc = Boolean(kind === 'ral' && (item.assoc || item.ralMae));

      rows.push({
        kind,
        identity,
        ticket: _singleLine(item.ticket || 'N/D'),
        cf: _singleLine(item.cfOrigem || ''),
        designacao: _singleLine(item.designacao && item.designacao !== 'N/D' ? item.designacao : '-'),
        detalhe: kind === 'qual' ? 'QUALIDADE' : _singleLine(item.extra || ''),
        abertura: _singleLine(item.abertura || '-'),
        abMs: parseAb(item.abertura || ''),
        sla,
        isNew: newSet.has(identity),
        manual: Boolean(item.manual),
        isAssoc,
        ralMae: _singleLine(item.ralMae || item.vide || ''),
        ev,
        tag,
        obsStatus: obsSt,
        notes,
        qualMeta,
        isNorm
      });
    }

    rows.sort((a, b) => {
      if (a.isNorm !== b.isNorm) return a.isNorm ? 1 : -1;
      const aEv = a.ev ? a.ev.id : '';
      const bEv = b.ev ? b.ev.id : '';
      if (aEv !== bEv) {
        if (aEv && !bEv) return -1;
        if (!aEv && bEv) return 1;
        if (aEv && bEv) return aEv.localeCompare(bEv);
      }
      if (kind === 'qual') return b.sla.dias - a.sla.dias || b.abMs - a.abMs;
      return b.abMs - a.abMs;
    });

    return rows;
  }

  /* Converte notas em blocos pré-quebrados para medição exata e paginação limpa */
  function _prepareRowBlocks(doc, row, colW) {
    const c1 = [];
    c1.push({ text: row.ticket, style: 'bold', size: 8.8, color: [15, 23, 42] });
    const subFlags = [];
    if (row.isNew) subFlags.push('NOVO');
    if (row.manual) subFlags.push('MANUAL');
    if (subFlags.length) c1.push({ text: subFlags.join(' · '), style: 'bold', size: 6.8, color: [180, 83, 9] });
    if (row.ralMae) c1.push({ text: `Assoc: ${row.ralMae}`, style: 'normal', size: 7, color: [29, 78, 216], wrap: true });
    if (row.ev) {
      const prefix = row.ev.k === 'vide' ? (row.ev.pi === row.identity ? '* PRINCIPAL' : 'VIDE') : 'EVENTO';
      const evLabel = row.ev.k === 'vide' && row.ev.pi === row.identity ? `* PRINCIPAL (${row.ev.n})` : `${prefix}: ${row.ev.n}`;
      c1.push({ text: _singleLine(evLabel), style: 'bold', size: 6.8, color: [79, 70, 229], wrap: true });
    }

    doc.setFont('helvetica', 'bold'); doc.setFontSize(7.8);
    const desigLines = doc.splitTextToSize(_cleanText(row.designacao), colW[1] - 10);
    doc.setFont('helvetica', 'normal'); doc.setFontSize(7.2);
    const detLabel = row.kind === 'rec' && row.detalhe ? `Cliente: ${row.detalhe}` : row.detalhe;
    const detLines = detLabel ? doc.splitTextToSize(_cleanText(detLabel), colW[1] - 10) : [];

    const noteBlocks = [];
    if (row.qualMeta.length) {
      const qLines = [];
      for (const qm of row.qualMeta) {
        doc.setFont('helvetica', 'normal'); doc.setFontSize(7.6);
        for (const l of doc.splitTextToSize(_cleanText(qm), colW[4] - 16)) qLines.push(l);
      }
      noteBlocks.push({
        isQualMeta: true,
        header: 'ANALISE DE QUALIDADE',
        lines: qLines,
        accent: [124, 58, 237]
      });
    }

    for (const n of row.notes) {
      const author = _singleLine(n.by || '') || 'Equipe COP Rede';
      const when = _fmtDtHora(n.at);
      const meta = `${n.cr ? '[COP REDE] ' : ''}${author}${when ? ' · ' + when : ''}${n.et ? ' (editada)' : ''}`;
      const rawLines = _articulateNoteLines(n.t);
      const wrapped = [];
      doc.setFont('helvetica', 'normal'); doc.setFontSize(7.8);
      for (const rl of rawLines) {
        if (rl === '') { wrapped.push(''); continue; }
        const parts = doc.splitTextToSize(rl, colW[4] - 18);
        for (const p of parts) wrapped.push(p);
      }
      if (!wrapped.length) wrapped.push('-');
      noteBlocks.push({
        isCopRede: Boolean(n.cr),
        header: meta,
        lines: wrapped,
        accent: n.cr ? [220, 38, 38] : [59, 130, 246]
      });
    }

    return { row, c1, desigLines, detLines, noteBlocks };
  }

  function _measureLeftColsHeight(doc, prep, colW) {
    let h1 = 16;
    for (const it of prep.c1) {
      if (it.wrap) {
        doc.setFont('helvetica', it.style); doc.setFontSize(it.size);
        h1 += doc.splitTextToSize(_cleanText(it.text), colW[0] - 12).length * (it.size + 2.2) + 2;
      } else {
        h1 += it.size + 3.2;
      }
    }
    const h2 = prep.desigLines.length * 10 + (prep.detLines.length ? prep.detLines.length * 9.5 + 2 : 0) + (prep.row.obsStatus ? 16 : 0);
    const h3 = 28;
    let h4 = 18;
    if (prep.row.tag) {
      doc.setFont('helvetica', 'bold'); doc.setFontSize(7);
      const tl = doc.splitTextToSize(_cleanText(prep.row.tag.label), colW[3] - 18);
      h4 = Math.max(18, tl.length * 9 + 7);
    }
    return Math.max(h1, h2, h3, h4, 30);
  }

  function _measureNoteBlockHeight(nb) {
    let h = 11;
    for (const ln of nb.lines) {
      h += ln === '' ? 4.5 : 10.2;
    }
    return h + 5;
  }

  async function _generateReport(opts) {
    if (_busy) return;
    _busy = true;
    const btn = opts.triggerBtn || null;
    const lblEl = btn ? btn.querySelector('span') : null;
    const prevBtnTxt = btn ? (lblEl ? lblEl.textContent : btn.textContent) : '';
    if (btn) {
      btn.disabled = true;
      if (lblEl) lblEl.textContent = 'Gerando...';
      else btn.textContent = 'Gerando...';
    }

    try {
      if (typeof pullSharedNotes === 'function' && typeof sharedNotesReady === 'function' && sharedNotesReady()) {
        await Promise.race([
          pullSharedNotes(true).catch(e => { global._sirIgnora?.(e, 'pdf-cf:pull'); }),
          new Promise(res => setTimeout(res, 2200))
        ]);
      }

      const JsPDF = await _loadJsPDF();
      const kinds = opts.kinds;
      const isUnified = kinds.length > 1;
      const meta = _areaMeta(opts.base);
      const filterInfo = opts.respectDomFilter ? _activeDomFilter() : { active: false, label: '', visibleIds: null };
      const qlMap = kinds.includes('qual') ? _loadQualExtraMap() : null;

      const sections = kinds.map((k, idx) => {
        const km = KIND_META[k] || KIND_META.ral;
        const rows = _buildRows(k, opts.base, filterInfo, qlMap);
        const realCount = k === 'ral' ? rows.filter(r => !r.isAssoc).length : rows.length;
        const assocCount = rows.length - realCount;
        const totalNotes = rows.reduce((acc, r) => acc + r.notes.length, 0);
        const lostCount = rows.filter(r => r.sla.lost).length;
        const urgentCount = rows.filter(r => r.sla.urgent && !r.sla.lost).length;
        return { kind: k, index: idx + 1, meta: km, rows, realCount, assocCount, totalNotes, lostCount, urgentCount };
      });

      const allRows = sections.flatMap(s => s.rows);
      const totalReal = sections.reduce((acc, s) => acc + s.realCount, 0);
      const totalRowsCount = allRows.length;
      const totalWithNotes = allRows.filter(r => r.notes.length > 0 || r.qualMeta.length > 0).length;
      const totalNotes = allRows.reduce((acc, r) => acc + r.notes.length, 0);
      const authors = new Set();
      allRows.forEach(r => r.notes.forEach(n => { const by = _singleLine(n.by); if (by) authors.add(by); }));

      const doc = new JsPDF({ orientation: 'landscape', unit: 'pt', format: 'a4' });
      const W = doc.internal.pageSize.getWidth();
      const H = doc.internal.pageSize.getHeight();
      const M = 28;
      const UW = W - 2 * M;
      const FOOTER_H = 32;
      const COL_W = [110, 156, 92, 92, UW - 450];
      const primaryKind = isUnified ? null : (KIND_META[kinds[0]] || KIND_META.ral);
      const heroAccent = isUnified ? [229, 9, 20] : primaryKind.accent;

      const u = typeof sirUsuario === 'function' ? (sirUsuario() || {}) : {};
      const emitente = _singleLine(u.chamado || u.nome || u.email || 'Equipe COP Rede');
      const nivelMap = typeof SIR_NIVEIS === 'object' && SIR_NIVEIS ? SIR_NIVEIS : {};
      const nivelTxt = u.nivel && nivelMap[u.nivel] ? _singleLine(nivelMap[u.nivel]) : '';
      const appVer = typeof SIR_APP_VERSION === 'string' ? SIR_APP_VERSION : '';
      const agora = _fmtAgoraFull();

      /* ── Cabeçalho Executivo (Página 1) ── */
      doc.setFillColor(15, 23, 42);
      doc.rect(0, 0, W, 72, 'F');
      doc.setFillColor(...heroAccent);
      doc.rect(0, 70, W, 3, 'F');

      doc.setFont('helvetica', 'bold'); doc.setFontSize(7.5);
      doc.setTextColor(isUnified ? 252 : primaryKind.border[0], isUnified ? 165 : primaryKind.border[1], isUnified ? 165 : primaryKind.border[2]);
      doc.text('COP REDE FIBRA RJ/ES  ·  RELATORIO EXECUTIVO OPERACIONAL', M, 20);

      doc.setFont('helvetica', 'bold'); doc.setFontSize(16); doc.setTextColor(248, 250, 252);
      const mainTitle = isUnified ? meta.title : `${primaryKind.label} - ${meta.title}`;
      doc.text(_cleanText(mainTitle), M, 39);

      doc.setFont('helvetica', 'normal'); doc.setFontSize(8.5); doc.setTextColor(203, 213, 225);
      const scopeSub = isUnified
        ? `Relatorio Unificado: RAL, REC e RAL de Qualidade  ·  ${meta.sub}`
        : `Relatorio Individual (${primaryKind.label})  ·  ${meta.sub}`;
      const fullSub = filterInfo.active ? `${scopeSub}  ·  Filtro: ${filterInfo.label}` : scopeSub;
      doc.text(_cleanText(fullSub).slice(0, 125), M, 55);

      const metaBoxW = 212;
      doc.setFillColor(30, 41, 59);
      doc.roundedRect(W - M - metaBoxW, 13, metaBoxW, 46, 5, 5, 'F');
      doc.setFont('helvetica', 'normal'); doc.setFontSize(7.5); doc.setTextColor(148, 163, 184);
      doc.text('EMITIDO EM', W - M - metaBoxW + 10, 25);
      doc.text('RESPONSAVEL', W - M - metaBoxW + 10, 42);
      doc.setFont('helvetica', 'bold'); doc.setFontSize(8); doc.setTextColor(248, 250, 252);
      doc.text(`${agora}${appVer ? '  ·  ' + appVer : ''}`, W - M - metaBoxW + 70, 25);
      const respStr = _cleanText(`${emitente}${nivelTxt ? ' (' + nivelTxt + ')' : ''}`).slice(0, 28);
      doc.text(respStr, W - M - metaBoxW + 70, 42);

      let y = 86;

      /* ── Cartões KPI Executivos (Contagem real idêntica às abas e cards) ── */
      const pctNotes = totalRowsCount ? Math.round((totalWithNotes / totalRowsCount) * 100) : 0;
      let kpiCards;
      if (isUnified) {
        const sRal = sections.find(s => s.kind === 'ral') || { realCount: 0, assocCount: 0, lostCount: 0 };
        const sRec = sections.find(s => s.kind === 'rec') || { realCount: 0, lostCount: 0 };
        const sQual = sections.find(s => s.kind === 'qual') || { realCount: 0, lostCount: 0 };
        const ralSub = [
          sRal.lostCount ? `${sRal.lostCount} SLA perdido` : 'Nenhum SLA perdido',
          sRal.assocCount ? `+${sRal.assocCount} assoc.` : ''
        ].filter(Boolean).join(' · ');
        kpiCards = [
          { lbl: 'TOTAL EM TELA', val: String(totalReal), sub: `${totalWithNotes} card(s) com notas (${pctNotes}%)`, bar: [15, 23, 42] },
          { lbl: 'RAL', val: String(sRal.realCount), sub: ralSub, bar: KIND_META.ral.accent },
          { lbl: 'REC', val: String(sRec.realCount), sub: sRec.lostCount ? `${sRec.lostCount} SLA perdido` : 'Nenhum SLA perdido', bar: KIND_META.rec.accent },
          { lbl: 'RAL QUALIDADE', val: String(sQual.realCount), sub: sQual.lostCount ? `${sQual.lostCount} critica(s) >= 7d` : 'Sem criticas >= 7d', bar: KIND_META.qual.accent },
          { lbl: 'NOTAS NA EQUIPE', val: String(totalNotes), sub: `${authors.size || 0} autor(es) registrado(s)`, bar: [59, 130, 246] }
        ];
      } else {
        const sec = sections[0];
        const slaLbl = sec.kind === 'qual' ? 'CRITICAS (>= 7 DIAS)' : 'SLA PERDIDO';
        const slaSub = sec.kind === 'qual'
          ? (sec.urgentCount ? `${sec.urgentCount} entre 3 e 6 dias` : 'Acompanhamento regular')
          : (sec.urgentCount ? `${sec.urgentCount} em alerta (< 2h)` : 'Sem alertas criticos');
        let midLbl = 'COM NOTAS', midVal = `${totalWithNotes} / ${totalRowsCount}`, midSub = `${pctNotes}% documentados`;
        if (sec.kind === 'qual' && sec.rows.length) {
          const avgD = Math.round(sec.rows.reduce((a, r) => a + r.sla.dias, 0) / sec.rows.length);
          midLbl = 'MEDIA EM TELA';
          midVal = `${avgD} dia${avgD === 1 ? '' : 's'}`;
          midSub = `${totalWithNotes} com notas (${pctNotes}%)`;
        }
        const totSub = sec.assocCount
          ? `+${sec.assocCount} associada(s) listada(s)`
          : (filterInfo.active ? 'Filtro aplicado' : 'Em tela no momento');
        kpiCards = [
          { lbl: `TOTAL ${sec.meta.label.toUpperCase()}`, val: String(sec.realCount), sub: totSub, bar: sec.meta.accent },
          { lbl: slaLbl, val: String(sec.lostCount), sub: slaSub, bar: sec.lostCount ? [220, 38, 38] : [22, 163, 74] },
          { lbl: midLbl, val: midVal, sub: midSub, bar: [15, 23, 42] },
          { lbl: 'NOTAS EXPLICATIVAS', val: String(totalNotes), sub: `${authors.size || 0} colaborador(es) na autoria`, bar: [59, 130, 246] }
        ];
      }

      const gap = 8;
      const cardW = (UW - gap * (kpiCards.length - 1)) / kpiCards.length;
      kpiCards.forEach((c, i) => {
        const cx = M + i * (cardW + gap);
        doc.setFillColor(248, 250, 252);
        doc.setDrawColor(226, 232, 240);
        doc.roundedRect(cx, y, cardW, 46, 4, 4, 'FD');
        doc.setFillColor(...c.bar);
        doc.rect(cx, y + 4, 3, 38, 'F');
        doc.setFont('helvetica', 'bold'); doc.setFontSize(7); doc.setTextColor(100, 116, 139);
        doc.text(_cleanText(c.lbl), cx + 10, y + 13);
        doc.setFont('helvetica', 'bold'); doc.setFontSize(14.5); doc.setTextColor(15, 23, 42);
        doc.text(_cleanText(c.val), cx + 10, y + 29);
        doc.setFont('helvetica', 'normal'); doc.setFontSize(7.2); doc.setTextColor(71, 85, 105);
        doc.text(_cleanText(c.sub).slice(0, 34), cx + 10, y + 40);
      });
      y += 56;

      /* ── Resumo de Classificações (quando existir) ── */
      const tagMap = new Map();
      allRows.forEach(r => {
        if (!r.tag) return;
        const cur = tagMap.get(r.tag.key) || { tag: r.tag, n: 0 };
        cur.n++;
        tagMap.set(r.tag.key, cur);
      });
      if (tagMap.size) {
        doc.setFont('helvetica', 'bold'); doc.setFontSize(7.5); doc.setTextColor(71, 85, 105);
        doc.text('Classificacoes:', M, y + 10);
        let px = M + 68;
        let py = y;
        for (const { tag, n } of tagMap.values()) {
          const pillTxt = _cleanText(`${tag.label} (${n})`);
          doc.setFont('helvetica', 'bold'); doc.setFontSize(6.8);
          const pw = doc.getTextWidth(pillTxt) + 12;
          if (px + pw > W - M) { px = M + 68; py += 16; }
          const bg = _hexToRgb(tag.bg, [100, 116, 139]);
          const fg = _hexToRgb(tag.fg, [255, 255, 255]);
          doc.setFillColor(...bg);
          doc.roundedRect(px, py, pw, 13.5, 3, 3, 'F');
          doc.setTextColor(...fg);
          doc.text(pillTxt, px + 6, py + 9.2);
          px += pw + 5;
        }
        y = py + 20;
      }

      /* ── Helpers de paginação e desenho de tabela ── */
      function drawContHeader(secTitle) {
        doc.setFillColor(15, 23, 42);
        doc.rect(0, 0, W, 28, 'F');
        doc.setFillColor(...heroAccent);
        doc.rect(0, 26.5, W, 1.5, 'F');
        doc.setFont('helvetica', 'bold'); doc.setFontSize(8.5); doc.setTextColor(248, 250, 252);
        doc.text(_cleanText(`${mainTitle}  ·  ${secTitle} (continuacao)`), M, 17.5);
        doc.setFont('helvetica', 'normal'); doc.setFontSize(7.5); doc.setTextColor(148, 163, 184);
        doc.text(agora, W - M, 17.5, { align: 'right' });
        return 38;
      }

      function drawTableHeader(posY, isQual) {
        doc.setFillColor(30, 41, 59);
        doc.rect(M, posY, UW, 18, 'F');
        doc.setFont('helvetica', 'bold'); doc.setFontSize(7.2); doc.setTextColor(248, 250, 252);
        let x = M;
        const headers = [
          'TICKET / CF',
          'DESIGNACAO / DETALHE',
          isQual ? 'ABERTURA / EM TELA' : 'ABERTURA / SLA',
          'CLASSIFICACAO',
          'NOTAS EXPLICATIVAS E AUTORIA'
        ];
        headers.forEach((hTxt, i) => {
          doc.text(hTxt, x + 7, posY + 11.5);
          x += COL_W[i];
        });
        return posY + 18;
      }

      function drawRowChunk(posY, prep, sliceBlocks, zebra, isContinuation, isLastChunk) {
        const padY = 6;
        const leftH = _measureLeftColsHeight(doc, prep, COL_W);
        let rightH = 12;
        if (sliceBlocks.length) {
          rightH = sliceBlocks.reduce((acc, nb) => acc + _measureNoteBlockHeight(nb), 0) - 3;
        }
        const rowH = Math.max(leftH, rightH) + padY * 2;
        const r = prep.row;

        if (zebra) doc.setFillColor(248, 250, 252);
        else doc.setFillColor(255, 255, 255);
        doc.setDrawColor(226, 232, 240);
        doc.rect(M, posY, UW, rowH, 'FD');

        const sideColor = r.tag ? _hexToRgb(r.tag.bg, KIND_META[r.kind].accent) : KIND_META[r.kind].accent;
        doc.setFillColor(...sideColor);
        doc.rect(M, posY, 3, rowH, 'F');

        doc.setDrawColor(241, 245, 249);
        let dx = M;
        for (let i = 0; i < COL_W.length - 1; i++) {
          dx += COL_W[i];
          doc.line(dx, posY, dx, posY + rowH);
        }

        const topY = posY + padY;

        /* COL 1: Ticket + CF + vínculos */
        const c1x = M + 8;
        let c1y = topY + 8;
        doc.setFont('helvetica', 'bold'); doc.setFontSize(8.8); doc.setTextColor(15, 23, 42);
        doc.text(_cleanText(r.ticket), c1x, c1y);
        c1y += 11;

        if (r.cf) {
          const cfTxt = `CF ${r.cf}`;
          doc.setFont('helvetica', 'bold'); doc.setFontSize(6.8);
          const cfW = doc.getTextWidth(cfTxt) + 9;
          doc.setFillColor(226, 232, 240);
          doc.roundedRect(c1x, c1y - 7.5, cfW, 11, 2.5, 2.5, 'F');
          doc.setTextColor(30, 41, 59);
          doc.text(cfTxt, c1x + 4.5, c1y);
          c1y += 10;
        }
        if (isContinuation) {
          doc.setFont('helvetica', 'italic'); doc.setFontSize(6.8); doc.setTextColor(100, 116, 139);
          doc.text('(continua notas)', c1x, c1y);
          c1y += 9;
        } else {
          for (const extra of prep.c1.slice(1)) {
            doc.setFont('helvetica', extra.style); doc.setFontSize(extra.size);
            doc.setTextColor(...extra.color);
            if (extra.wrap) {
              const ls = doc.splitTextToSize(_cleanText(extra.text), COL_W[0] - 12);
              ls.forEach(l => { doc.text(l, c1x, c1y); c1y += extra.size + 2; });
            } else {
              doc.text(_cleanText(extra.text), c1x, c1y);
              c1y += extra.size + 2.5;
            }
          }
        }

        /* COL 2: Designação + Detalhe + OBS Status */
        const c2x = M + COL_W[0] + 6;
        let c2y = topY + 8;
        doc.setFont('helvetica', 'bold'); doc.setFontSize(7.8); doc.setTextColor(15, 23, 42);
        prep.desigLines.forEach(l => { doc.text(l, c2x, c2y); c2y += 10; });
        if (prep.detLines.length) {
          c2y += 1;
          doc.setFont('helvetica', 'normal'); doc.setFontSize(7.2); doc.setTextColor(71, 85, 105);
          prep.detLines.forEach(l => { doc.text(l, c2x, c2y); c2y += 9.5; });
        }
        if (r.obsStatus) {
          c2y += 2;
          const obsTxt = _cleanText(r.obsStatus.label);
          doc.setFont('helvetica', 'bold'); doc.setFontSize(6.6);
          const ow = Math.min(COL_W[1] - 12, doc.getTextWidth(obsTxt) + 10);
          const oc = _hexToRgb(r.obsStatus.color, [100, 116, 139]);
          doc.setFillColor(oc[0], oc[1], oc[2]);
          doc.roundedRect(c2x, c2y - 7.5, ow, 11.5, 2.5, 2.5, 'F');
          doc.setTextColor(255, 255, 255);
          doc.text(obsTxt, c2x + 5, c2y);
        }

        /* COL 3: Abertura + SLA / Em tela */
        const c3x = M + COL_W[0] + COL_W[1] + 6;
        let c3y = topY + 8;
        doc.setFont('helvetica', 'normal'); doc.setFontSize(7.3); doc.setTextColor(51, 65, 85);
        doc.text(_cleanText(r.abertura), c3x, c3y);
        c3y += 13;

        const slaPalette = {
          lost:   { bg: [254, 226, 226], fg: [185, 28, 28]  },
          urgent: { bg: [255, 237, 213], fg: [194, 65, 12]  },
          warn:   { bg: [254, 243, 199], fg: [161, 98, 7]   },
          ok:     { bg: [220, 252, 231], fg: [21, 128, 61]  },
          qual:   { bg: [237, 233, 254], fg: [109, 40, 217] },
          muted:  { bg: [241, 245, 249], fg: [100, 116, 139] }
        }[r.sla.tone || 'muted'];
        const slaTxt = _cleanText(r.sla.text);
        doc.setFont('helvetica', 'bold'); doc.setFontSize(6.7);
        const sw = Math.min(COL_W[2] - 10, doc.getTextWidth(slaTxt) + 9);
        doc.setFillColor(...slaPalette.bg);
        doc.roundedRect(c3x, c3y - 8, sw, 12, 2.5, 2.5, 'F');
        doc.setTextColor(...slaPalette.fg);
        doc.text(slaTxt, c3x + 4.5, c3y);

        /* COL 4: Classificação */
        const c4x = M + COL_W[0] + COL_W[1] + COL_W[2] + 6;
        const c4y = topY + 8;
        if (r.tag) {
          doc.setFont('helvetica', 'bold'); doc.setFontSize(7);
          const tl = doc.splitTextToSize(_cleanText(r.tag.label), COL_W[3] - 18);
          const bh = tl.length * 9 + 5;
          const tbg = _hexToRgb(r.tag.bg, [100, 116, 139]);
          const tfg = _hexToRgb(r.tag.fg, [255, 255, 255]);
          doc.setFillColor(...tbg);
          doc.roundedRect(c4x, c4y - 8, COL_W[3] - 12, bh, 3, 3, 'F');
          doc.setTextColor(...tfg);
          tl.forEach((line, idx) => doc.text(line, c4x + 5, c4y + idx * 9));
        } else {
          doc.setFont('helvetica', 'italic'); doc.setFontSize(7.2); doc.setTextColor(148, 163, 184);
          doc.text('Sem classificacao', c4x, c4y);
        }

        /* COL 5: Notas explicativas em formato de linha com autoria */
        const c5x = M + COL_W[0] + COL_W[1] + COL_W[2] + COL_W[3] + 7;
        let c5y = topY + 7.5;
        if (!sliceBlocks.length && isLastChunk) {
          doc.setFont('helvetica', 'italic'); doc.setFontSize(7.6); doc.setTextColor(148, 163, 184);
          doc.text('Sem notas registradas.', c5x, c5y);
        } else {
          sliceBlocks.forEach((nb, idx) => {
            const bTop = c5y - 6.5;
            const bH = _measureNoteBlockHeight(nb) - 4;
            doc.setFillColor(...nb.accent);
            doc.rect(c5x, bTop, 2, bH, 'F');

            doc.setFont('helvetica', 'bold'); doc.setFontSize(7.1);
            if (nb.isCopRede) doc.setTextColor(185, 28, 28);
            else if (nb.isQualMeta) doc.setTextColor(109, 40, 217);
            else doc.setTextColor(15, 23, 42);
            doc.text(_cleanText(nb.header), c5x + 6, c5y);
            c5y += 10.5;

            doc.setFont('helvetica', 'normal'); doc.setFontSize(7.8); doc.setTextColor(30, 41, 59);
            for (const ln of nb.lines) {
              if (ln === '') { c5y += 4.5; continue; }
              doc.text(ln, c5x + 6, c5y);
              c5y += 10.2;
            }
            if (idx < sliceBlocks.length - 1) {
              c5y += 3.5;
            }
          });
        }

        return posY + rowH;
      }

      /* ── Renderização das Seções ── */
      for (const sec of sections) {
        const secHeading = isUnified ? `${sec.index}. ${sec.meta.label}` : sec.meta.label;

        if (y + 62 > H - FOOTER_H) {
          doc.addPage();
          y = drawContHeader(secHeading);
        }

        doc.setFillColor(...sec.meta.soft);
        doc.setDrawColor(...sec.meta.border);
        doc.roundedRect(M, y, UW, 24, 4, 4, 'FD');
        doc.setFillColor(...sec.meta.accent);
        doc.rect(M, y, 4.5, 24, 'F');
        doc.setFont('helvetica', 'bold'); doc.setFontSize(10.5); doc.setTextColor(15, 23, 42);
        doc.text(_cleanText(secHeading.toUpperCase()), M + 12, y + 15.5);

        doc.setFont('helvetica', 'bold'); doc.setFontSize(8); doc.setTextColor(...sec.meta.dark);
        const assocTag = sec.assocCount ? ` (+${sec.assocCount} assoc.)` : '';
        const secRight = `${sec.realCount} ticket${sec.realCount === 1 ? '' : 's'}${assocTag}  ·  ${sec.totalNotes} nota${sec.totalNotes === 1 ? '' : 's'}`;
        doc.text(secRight, W - M - 10, y + 15.5, { align: 'right' });
        y += 30;

        if (!sec.rows.length) {
          doc.setFillColor(248, 250, 252);
          doc.setDrawColor(226, 232, 240);
          doc.roundedRect(M, y, UW, 26, 3, 3, 'FD');
          doc.setFont('helvetica', 'italic'); doc.setFontSize(8.2); doc.setTextColor(100, 116, 139);
          doc.text(`Nenhum ticket ${_cleanText(sec.meta.label)} em tela nesta selecao.`, M + 12, y + 16);
          y += 36;
          continue;
        }

        y = drawTableHeader(y, sec.kind === 'qual');

        sec.rows.forEach((row, rIdx) => {
          const prep = _prepareRowBlocks(doc, row, COL_W);
          const zebra = rIdx % 2 === 1;
          const leftH = _measureLeftColsHeight(doc, prep, COL_W);
          const allBlocks = prep.noteBlocks;
          const maxBodyH = H - FOOTER_H - 58;

          const fullRightH = allBlocks.length
            ? allBlocks.reduce((acc, nb) => acc + _measureNoteBlockHeight(nb), 0) - 3
            : 12;
          const fullH = Math.max(leftH, fullRightH) + 12;

          if (y + fullH <= H - FOOTER_H) {
            y = drawRowChunk(y, prep, allBlocks, zebra, false, true);
            return;
          }

          if (fullH <= maxBodyH) {
            doc.addPage();
            y = drawContHeader(secHeading);
            y = drawTableHeader(y, sec.kind === 'qual');
            y = drawRowChunk(y, prep, allBlocks, zebra, false, true);
            return;
          }

          /* Ticket muito extenso: divide entre blocos de notas sem cortar texto */
          let cursor = 0;
          let isCont = false;
          while (cursor < allBlocks.length) {
            if (y + Math.max(leftH, 34) + 16 > H - FOOTER_H) {
              doc.addPage();
              y = drawContHeader(secHeading);
              y = drawTableHeader(y, sec.kind === 'qual');
            }
            const avail = H - FOOTER_H - y - 14;
            const chunk = [];
            let usedH = 0;
            while (cursor < allBlocks.length) {
              const bh = _measureNoteBlockHeight(allBlocks[cursor]);
              if (chunk.length && usedH + bh > avail) break;
              chunk.push(allBlocks[cursor]);
              usedH += bh;
              cursor++;
            }
            const lastChunk = cursor >= allBlocks.length;
            y = drawRowChunk(y, prep, chunk, zebra, isCont, lastChunk);
            isCont = true;
          }
        });

        y += 14;
      }

      /* ── Rodapé com numeração de páginas em todo o documento ── */
      const totalPages = doc.getNumberOfPages();
      for (let p = 1; p <= totalPages; p++) {
        doc.setPage(p);
        doc.setDrawColor(203, 213, 225);
        doc.line(M, H - 24, W - M, H - 24);
        doc.setFont('helvetica', 'normal'); doc.setFontSize(7.2); doc.setTextColor(100, 116, 139);
        doc.text(_cleanText(`SIR Dashboard ${appVer}  ·  COP REDE Fibra RJ/ES  ·  Documento operacional`), M, H - 12);
        doc.text(`Pagina ${p} de ${totalPages}`, W - M, H - 12, { align: 'right' });
      }

      const dtSlug = new Date().toLocaleDateString('pt-BR').replace(/\//g, '-');
      const kindSlug = isUnified ? 'Relatorio_Completo' : (primaryKind.label.replace(/\s+/g, '_'));
      const fileName = `SIR_${kindSlug}_${meta.slug}_${dtSlug}.pdf`.replace(/[^A-Za-z0-9_.-]/g, '_');
      doc.save(fileName);
      _notify('Relatório PDF gerado com sucesso', 'success');
      return {
        fileName,
        pages: totalPages,
        totalTickets: totalReal,
        totalRows: totalRowsCount,
        totalNotes,
        sections: sections.map(s => ({ kind: s.kind, realCount: s.realCount, assocCount: s.assocCount, totalNotes: s.totalNotes }))
      };
    } catch (e) {
      global._sirIgnora?.(e, 'pdf-cf:gerar');
      _notify(e && e.message === 'rede'
        ? 'Não foi possível carregar o gerador de PDF'
        : 'Não foi possível gerar o relatório em PDF', 'error');
      return null;
    } finally {
      _busy = false;
      if (btn) {
        btn.disabled = false;
        const lblEl2 = btn.querySelector('span');
        if (lblEl2) lblEl2.textContent = prevBtnTxt;
        else btn.textContent = prevBtnTxt;
      }
    }
  }

  function _currentKey() {
    return typeof appState !== 'undefined' && appState && appState.currentModalKey
      ? appState.currentModalKey
      : 'ALL';
  }

  function _podePdf() {
    if (typeof sirPode === 'function') return sirPode('relatorioPdf');
    const n = typeof sirNivel === 'function'
      ? sirNivel()
      : (document.documentElement && document.documentElement.dataset ? document.documentElement.dataset.papel : '');
    return ['dev', 'gerencia', 'gmaster', 'gestor'].includes(n);
  }

  /* ── API Pública ── */
  function exportarPdfCF(btn, baseOverride) {
    if (!_podePdf()) {
      _notify('Relatório em PDF disponível apenas de Gestor para cima', 'error');
      return null;
    }
    const key = _currentKey();
    const base = baseOverride ? String(baseOverride) : (typeof listBase === 'function' ? listBase(key) : String(key || 'ALL'));
    const isHfc = !baseOverride && typeof isHfcKey === 'function' && isHfcKey(key);
    return _generateReport({
      base,
      kinds: isHfc ? ['ral', 'rec', 'qual', 'hfc'] : ['ral', 'rec', 'qual'],
      respectDomFilter: false,
      triggerBtn: btn || document.getElementById('btn-modal-pdf-all')
    });
  }

  function exportarPdfAba(btn) {
    if (!_podePdf()) {
      _notify('Relatório em PDF disponível apenas de Gestor para cima', 'error');
      return null;
    }
    const key = _currentKey();
    const base = typeof listBase === 'function' ? listBase(key) : String(key || 'ALL');
    const kind = typeof currentListKind === 'function'
      ? currentListKind()
      : (typeof isQualKey === 'function' && isQualKey(key)
        ? 'qual'
        : (typeof appState !== 'undefined' && appState && appState.currentModalType === 'rec' ? 'rec' : 'ral'));
    return _generateReport({
      base,
      kinds: [kind],
      respectDomFilter: true,
      triggerBtn: btn || document.getElementById('btn-modal-pdf-tab')
    });
  }

  function exportarPdfQualidadeModal(btn) {
    if (!_podePdf()) {
      _notify('Relatório em PDF disponível apenas de Gestor para cima', 'error');
      return null;
    }
    const base = typeof qlSelectedCf === 'string' && qlSelectedCf ? qlSelectedCf : 'ALL';
    return _generateReport({
      base,
      kinds: ['qual'],
      respectDomFilter: false,
      triggerBtn: btn || document.getElementById('btn-ql-pdf')
    });
  }

  /* ── Injeção dos botões na UI (somente Gestor para cima) ── */
  function _ensureTopPdfBtn() {
    if (!_podePdf()) return;
    if (document.getElementById('btn-modal-pdf-all')) return;
    const ref = document.getElementById('btn-modal-assoc') || document.getElementById('btn-modal-copy-sel');
    if (!ref) return;
    const b = document.createElement('button');
    b.type = 'button';
    b.id = 'btn-modal-pdf-all';
    b.className = 'modal-csv-btn btn-modal-pdf-all';
    b.textContent = 'Relatório PDF';
    b.title = 'Gerar relatório executivo único em PDF (RAL, REC e RAL de Qualidade)';
    b.setAttribute('aria-label', b.title);
    b.addEventListener('click', e => {
      e.stopPropagation();
      exportarPdfCF(b);
    });
    ref.insertAdjacentElement('afterend', b);
  }

  function _ensureTabPdfBtn() {
    if (!_podePdf()) return null;
    const fb = document.getElementById('modal-filter-bar');
    if (!fb) return null;
    let b = document.getElementById('btn-modal-pdf-tab');
    if (!b) {
      b = document.createElement('button');
      b.type = 'button';
      b.id = 'btn-modal-pdf-tab';
      b.className = 'btn-modal-pdf-tab';
      b.addEventListener('click', e => {
        e.stopPropagation();
        exportarPdfAba(b);
      });
      const anchor = document.getElementById('btn-tk-opts') || document.getElementById('btn-tk-view') || fb.querySelector('.tag-filter-btn');
      if (anchor && anchor.parentNode === fb) fb.insertBefore(b, anchor);
      else fb.appendChild(b);
    }
    _syncTabPdfBtn();
    return b;
  }

  function _syncTabPdfBtn() {
    const b = document.getElementById('btn-modal-pdf-tab');
    if (!b) return;
    const kind = typeof currentListKind === 'function' ? currentListKind() : 'ral';
    const km = KIND_META[kind] || KIND_META.ral;
    b.dataset.pdfKind = kind;
    if (!_busy) b.textContent = km.btnLabel;
    b.title = `Gerar PDF executivo somente de ${km.label} desta tela`;
    b.setAttribute('aria-label', b.title);
  }

  function _ensureQualModalPdfBtn() {
    if (!_podePdf()) return;
    const tools = document.querySelector('#qualidade-modal .modal-header .modal-tools');
    if (!tools || document.getElementById('btn-ql-pdf')) return;
    const b = document.createElement('button');
    b.type = 'button';
    b.id = 'btn-ql-pdf';
    b.className = 'ql-pdf-btn';
    b.textContent = 'PDF Qualidade';
    b.title = 'Gerar relatório executivo em PDF das RALs de Qualidade';
    b.setAttribute('aria-label', b.title);
    b.addEventListener('click', e => {
      e.stopPropagation();
      exportarPdfQualidadeModal(b);
    });
    const closeBtn = tools.querySelector('.modal-close-btn');
    if (closeBtn) tools.insertBefore(b, closeBtn);
    else tools.appendChild(b);
  }

  function _syncPdfVisibility() {
    if (!_podePdf()) {
      document.getElementById('btn-modal-pdf-all')?.remove();
      document.getElementById('btn-modal-pdf-tab')?.remove();
      document.getElementById('btn-ql-pdf')?.remove();
      return;
    }
    _ensureTopPdfBtn();
    _ensureTabPdfBtn();
    _ensureQualModalPdfBtn();
    _syncTabPdfBtn();
  }

  document.addEventListener('DOMContentLoaded', () => {
    setTimeout(_syncPdfVisibility, 0);
    document.addEventListener('sir-list-bar', _syncPdfVisibility);
    document.addEventListener('sir-nivel-aplicado', _syncPdfVisibility);
    global.addEventListener('storage', e => { if (!e.key || e.key === 'sir_sess_v1') _syncPdfVisibility(); });
  });

  global.exportarPdfCF = exportarPdfCF;
  global.exportarPdfAba = exportarPdfAba;
  global.exportarPdfQualidadeModal = exportarPdfQualidadeModal;
  global.SirPdfCF = {
    exportarPdfCF,
    exportarPdfAba,
    exportarPdfQualidadeModal,
    _cleanText,
    _articulateNoteLines
  };
})(window);
