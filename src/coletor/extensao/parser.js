/* ══════════════════════════════════════════════════════════════
   Parser HTML / CSV do SIR — compatível com o Coletor Windows w9
   Módulo ES puro (funciona no Service Worker MV3 e em Node.js)
   ══════════════════════════════════════════════════════════════ */

export const REDES = [
  { id: 'rede1', nome: 'REDE 1', base: 'http://10.13.54.150:20020', entrada: '/index.cfm?nofoc=yes' },
  { id: 'rede2', nome: 'REDE 2', base: 'http://10.53.224.155', entrada: '/index.cfm?finalizada=sim' },
  { id: 'rede2_nofoc', nome: 'REDE 2 (nofoc)', base: 'http://10.53.224.155', entrada: '/index.cfm?nofoc=yes' },
  { id: 'reserva', nome: 'Reserva', base: 'http://172.30.130.133', entrada: '/index.cfm?nofoc=yes' }
];

export const REC_PATH = '/generico/NOVAlistaDeTarefasItensRecebidos.cfm';
export const RAL_PATH = '/navegacao/NOVAframesetNivel2ListaDeTarefas.cfm';
export const F_FILTRO = 'frameFiltro';
export const F_LISTA = [
  'framesetNivel2ListaDeTarefas',
  'frameNivel3ItensRecebidos',
  'frameNivel2ItensRecebidosPrincipal'
];

export const HEAD_RAL = [
  'Designação', 'Tipo Ral', 'Anorm.', 'Num.Recup.', 'Abertura', 'Duração',
  'Item', 'CF Exec.', 'Ass.', 'Técn.', 'Resp.', 'Anatel', 'Prejuízo'
];

export const HEAD_REC = [
  'ID', 'Prioridade', 'Num.Recup.', 'Cliente', 'Designação',
  'Abertura', 'CF Exec.', 'Resp.', 'Técnico'
];

export const CFS_PAINEL = [
  'RT/VTA /MTN/FFA/FO', 'RT/VTA /MTS/FFA/FO', 'RT/VTA /NOR/FFA/FO', 'RT/VTA /SUL/FFA/FO',
  'RC/VTA /MTP/NET/FO', 'RC/VTA /SUL/NET/FO', 'RC/VTA /NOR/NET/FO', 'RC/VTA /JM/NET/FO',
  'RT/RJO /SUF/NET/FO', 'RC/RJO /SUF/NET/FO', 'RT/RJO /SEF/NET/FO', 'RC/RJO /SEF/NET/FO',
  'RT/RJO /NOF/NET/FO', 'RC/RJO /NOF/NET/FO', 'RT/RJO /LGS/NET/FO', 'RC/RJO /LGS/NET/FO',
  'RT/RJO /BX1/NET/FO', 'RC/RJO /BX1/NET/FO', 'RT/RJO /MTP/NET/FO', 'RC/RJO /MTP/NET/FO',
  'RT/RJO /NO1/NET/FO', 'RC/RJO /NO1/NET/FO', 'RT/RJO /NO2/NET/FO', 'RC/RJO /NO2/NET/FO',
  'RT/RJO /NO3/PCS/FO', 'RC/RJO /NO3/NET/FO', 'RT/RJO /OE1/NET/FO', 'RC/RJO /OE1/NET/FO',
  'RT/RJO /SU2/NET/FO', 'RC/RJO /SU2/NET/FO', 'RT/RJO /CZS/NET/FO', 'RC/RJO /CZS/NET/FO'
];

export const RX_REC = /^(?:(REC|RAL)\s*-?\s*)?(\d{4,8})\s*\/\s*(20\d\d)$/i;

const CFS_NORM = new Set(CFS_PAINEL.map(c => c.replace(/\s*\/\s*/g, '/').replace(/\s+/g, ' ').trim().toUpperCase()));

const NAMED_ENTITIES = {
  nbsp: '\u00A0', amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", '#39': "'",
  aacute: 'á', aacute2: 'á', agrave: 'à', acirc: 'â', atilde: 'ã', auml: 'ä',
  eacute: 'é', egrave: 'è', ecirc: 'ê', euml: 'ë',
  iacute: 'í', igrave: 'ì', icirc: 'î', iuml: 'ï',
  oacute: 'ó', ograve: 'ò', ocirc: 'ô', otilde: 'õ', ouml: 'ö',
  uacute: 'ú', ugrave: 'ù', ucirc: 'û', uuml: 'ü',
  ccedil: 'ç', ntilde: 'ñ', ordm: 'º', ordf: 'ª', deg: '°',
  Aacute: 'Á', Agrave: 'À', Acirc: 'Â', Atilde: 'Ã', Auml: 'Ä',
  Eacute: 'É', Egrave: 'È', Ecirc: 'Ê', Euml: 'Ë',
  Iacute: 'Í', Igrave: 'Ì', Icirc: 'Î', Iuml: 'Ï',
  Oacute: 'Ó', Ograve: 'Ò', Ocirc: 'Ô', Otilde: 'Õ', Ouml: 'Ö',
  Uacute: 'Ú', Ugrave: 'Ù', Ucirc: 'Û', Uuml: 'Ü',
  Ccedil: 'Ç', Ntilde: 'Ñ', ndash: '–', mdash: '—', laquo: '«', raquo: '»'
};

export function decodeHtmlEntities(str) {
  return String(str || '').replace(/&(#x[0-9a-f]+|#[0-9]+|[a-zA-Z][a-zA-Z0-9]+);/g, (full, ent) => {
    if (ent[0] === '#') {
      const code = (ent[1] === 'x' || ent[1] === 'X') ? parseInt(ent.slice(2), 16) : parseInt(ent.slice(1), 10);
      if (Number.isFinite(code) && code > 0 && code <= 0x10FFFF) return String.fromCodePoint(code);
      return full;
    }
    return Object.prototype.hasOwnProperty.call(NAMED_ENTITIES, ent) ? NAMED_ENTITIES[ent] : full;
  });
}

export function decodificarBytes(buf) {
  const bytes = buf instanceof Uint8Array ? buf : new Uint8Array(buf);
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  } catch (e) {
    return new TextDecoder('windows-1252').decode(bytes);
  }
}

export function juntarUrl(base, rel) {
  if (!rel) return base;
  return new URL(decodeHtmlEntities(rel), base).toString();
}

export function atributos(s) {
  const h = {};
  const str = String(s || '');
  const rx = /([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g;
  let m;
  while ((m = rx.exec(str)) !== null) {
    const val = m[2] !== undefined ? m[2] : (m[3] !== undefined ? m[3] : m[4]);
    h[m[1].toLowerCase()] = decodeHtmlEntities(val);
  }
  const rxBool = /(?:^|\s)(checked|selected)(?=[\s/>]|$)/gi;
  while ((m = rxBool.exec(str)) !== null) {
    h[m[1].toLowerCase()] = '1';
  }
  return h;
}

export function quadros(html) {
  const out = [];
  const rx = /<i?frame\b([^>]*)>/gi;
  let m;
  while ((m = rx.exec(String(html || ''))) !== null) {
    const a = atributos(m[1]);
    if (a.src) out.push({ nome: String(a.name || ''), src: a.src });
  }
  return out;
}

export function formularios(html) {
  const out = [];
  const rxForm = /<form\b([^>]*)>([\s\S]*?)(?:<\/form>|$)/gi;
  let f;
  while ((f = rxForm.exec(String(html || ''))) !== null) {
    const fa = atributos(f[1]);
    const corpo = f[2];
    const campos = {};
    const botoes = {};
    const selects = {};

    const rxInput = /<input\b([^>]*)>/gi;
    let m;
    while ((m = rxInput.exec(corpo)) !== null) {
      const a = atributos(m[1]);
      const n = a.name;
      if (!n) continue;
      const t = String(a.type || '').toLowerCase();
      if (t === 'submit' || t === 'button' || t === 'image' || t === 'reset') {
        botoes[n] = String(a.value || '');
        continue;
      }
      if (t === 'file') continue;
      if ((t === 'checkbox' || t === 'radio') && !a.checked) continue;
      campos[n] = String(a.value || '');
    }

    const rxBtn = /<button\b([^>]*)>/gi;
    while ((m = rxBtn.exec(corpo)) !== null) {
      const a = atributos(m[1]);
      if (a.name) botoes[a.name] = String(a.value || '');
    }

    const rxSel = /<select\b([^>]*)>([\s\S]*?)<\/select>/gi;
    while ((m = rxSel.exec(corpo)) !== null) {
      const a = atributos(m[1]);
      const n = a.name;
      if (!n) continue;
      const ops = [];
      let esc = null;
      let sel = false;
      const rxOpt = /<option\b([^>]*)>([^<]*)/gi;
      let o;
      while ((o = rxOpt.exec(m[2])) !== null) {
        const oa = atributos(o[1]);
        const v = Object.prototype.hasOwnProperty.call(oa, 'value')
          ? oa.value
          : decodeHtmlEntities(o[2]).trim();
        ops.push(v);
        if (esc === null) esc = v;
        if (oa.selected && !sel) { esc = v; sel = true; }
      }
      selects[n] = ops;
      campos[n] = String(esc === null ? '' : esc);
    }

    const rxTa = /<textarea\b([^>]*)>([\s\S]*?)<\/textarea>/gi;
    while ((m = rxTa.exec(corpo)) !== null) {
      const a = atributos(m[1]);
      if (a.name) campos[a.name] = decodeHtmlEntities(m[2]);
    }

    out.push({
      action: String(fa.action || ''),
      method: String(fa.method || '').toLowerCase() === 'post' ? 'POST' : 'GET',
      campos,
      botoes,
      selects
    });
  }
  return out;
}

export function ehLogin(html) {
  return /<input\b[^>]*type\s*=\s*["']?password/i.test(String(html || ''));
}

export function textoCelula(s) {
  let out = String(s || '');
  out = out.replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, ' ');
  out = out.replace(/<[^>]*>/g, ' ');
  out = decodeHtmlEntities(out).replace(/\u00A0/g, ' ');
  return out.replace(/\s+/g, ' ').trim();
}

export function linhasTabela(html) {
  const linhas = [];
  const brutas = [];
  const partes = String(html || '').split(/<tr\b[^>]*>/i);
  for (let i = 1; i < partes.length; i++) {
    const tr = partes[i].split(/<\/tr\s*>/i)[0];
    const cel = tr.split(/<t[dh]\b[^>]*>/i);
    if (cel.length < 2) continue;
    const row = [];
    const raw = [];
    for (let j = 1; j < cel.length; j++) {
      const c = cel[j].split(/<\/t[dh]\s*>/i)[0];
      raw.push(c);
      row.push(textoCelula(c));
    }
    if (row.some(Boolean)) {
      linhas.push(row);
      brutas.push(raw);
    }
  }
  const cont = new Map();
  for (const r of linhas) cont.set(r.length, (cont.get(r.length) || 0) + 1);
  let cols = 0;
  let max = 0;
  for (const [k, v] of cont.entries()) {
    if (v > max) { max = v; cols = k; }
  }
  const ln = [];
  const br = [];
  for (let i = 0; i < linhas.length; i++) {
    if (linhas[i].length === cols) {
      ln.push(linhas[i]);
      br.push(brutas[i]);
    }
  }
  return { cols, linhas: ln, brutas: br, url: '' };
}

export function paraCsv(res, cab, nome) {
  if (res.cols !== cab.length) {
    throw new Error(`formato:${nome}: esperava ${cab.length} colunas, veio ${res.cols}`);
  }
  const ok = res.linhas.filter(r => !(r[0] === cab[0] && r[1] === cab[1]));
  if (ok.length === 0) throw new Error(`vazio:${nome}`);
  const lines = [cab.join(';')];
  for (const r of ok) {
    lines.push(r.map(c => String(c || '').replace(/;/g, ',').replace(/[\r\n"]/g, ' ')).join(';'));
  }
  return { csv: lines.join('\n') + '\n', n: ok.length };
}

export function linkDaCelula(raw) {
  const s = String(raw || '');
  const rxHref = /\bhref\s*=\s*(?:"([^"]+)"|'([^']+)')/gi;
  let m;
  while ((m = rxHref.exec(s)) !== null) {
    const v = decodeHtmlEntities(m[1] !== undefined ? m[1] : m[2]).trim();
    if (v && !/^(javascript:|#)/i.test(v)) return v;
  }
  const rxJs = /["']([^"']*?\.cfm[^"']*)["']/i;
  const mj = rxJs.exec(s);
  if (mj) return decodeHtmlEntities(mj[1]).trim();
  return null;
}

export function limpo(t) {
  return String(t || '').replace(/[|^;\r\n"]/g, ' ').replace(/\s+/g, ' ').trim();
}

export function ehCfAlvo(cf) {
  const norm = String(cf || '').replace(/\s*\/\s*/g, '/').replace(/\s+/g, ' ').trim().toUpperCase();
  return CFS_NORM.has(norm) || /^DP\//.test(norm);
}

export function extrairRecsDaPagina(html, ralNum, achadas = {}) {
  let cab = null;
  const ralAsRec = String(ralNum || '').replace(/^RAL/i, 'REC');
  const partes = String(html || '').split(/<tr\b[^>]*>/i);
  for (let i = 1; i < partes.length; i++) {
    const tr = partes[i].split(/<\/tr\s*>/i)[0];
    const cel = tr.split(/<t[dh]\b[^>]*>/i);
    if (cel.length < 2) continue;
    const row = [];
    for (let j = 1; j < cel.length; j++) {
      row.push(textoCelula(cel[j].split(/<\/t[dh]\s*>/i)[0]));
    }
    const k = row.findIndex(c => RX_REC.test(c));
    if (k < 0) {
      if (/cliente|designa|abertura/i.test(row.join(' '))) cab = row;
      continue;
    }
    const m = RX_REC.exec(row[k]);
    const pre = m[1] ? m[1].toUpperCase() : 'REC';
    const num = `${pre}-${m[2]}/${m[3]}`;
    if (num === ralAsRec || num === ralNum || Object.prototype.hasOwnProperty.call(achadas, num)) continue;
    const it = { rec: num, cliente: '', desig: '', abertura: '', tipo: '', cf: '' };
    if (cab && cab.length === row.length) {
      for (let j = 0; j < cab.length; j++) {
        const h = cab[j].toUpperCase();
        if (h.includes('CLIENTE')) it.cliente = row[j];
        else if (h.includes('DESIGNA')) it.desig = row[j];
        else if (h.includes('ABERTURA')) it.abertura = row[j];
        else if (/^CF/.test(h) && !it.cf) it.cf = row[j];
        else if (/TIPO|SERVI|PRODUTO|ANORM/.test(h) && !it.tipo) it.tipo = row[j];
      }
    } else {
      for (const c of row) {
        if (!it.abertura && /^\d\d\/\d\d\/\d{4}/.test(c)) it.abertura = c;
      }
    }
    achadas[num] = it;
  }
  if (Object.keys(achadas).length === 0) {
    const txt = textoCelula(html);
    const rxLoose = /\b(REC|RAL)\s*-?\s*(\d{4,8})\s*\/\s*(20\d\d)/gi;
    let m;
    while ((m = rxLoose.exec(txt)) !== null) {
      const num = `${m[1].toUpperCase()}-${m[2]}/${m[3]}`;
      if (num === ralNum || num === ralAsRec) continue;
      if (!Object.prototype.hasOwnProperty.call(achadas, num)) {
        achadas[num] = { rec: num, cliente: '', desig: '', abertura: '', tipo: '', cf: '' };
      }
    }
  }
  return { achadas, quadros: quadros(html) };
}

export function formatarAssociadas(achadas) {
  return Object.values(achadas || {})
    .map(x => [x.rec, x.cliente, x.desig, x.abertura, x.tipo, x.cf].map(limpo).join(' ^ '))
    .join(' | ');
}

export function ordenarRedes(pref) {
  if (pref === '2') return [REDES[1], REDES[2], REDES[0], REDES[3]];
  if (pref === '1') return [REDES[0], REDES[1], REDES[2], REDES[3]];
  return [...REDES];
}

/* ── v1.1: histórico da REC (Ficha Técnica → "Últimas recuperações") ──
   Só leitura. Das abas da REC, segue apenas a "Ficha Téc."; nunca Assumir, Exec.Item ou Alt.Obs.
   Não guarda contatos nem dados cadastrais do cliente. */
export function urlFichaRec(base, num, ano, desig) {
  const rec = parseInt(num, 10) + 17267511;
  return `${base}/navegacao/framesetNivel2TarefaRec.cfm?exibe_msg=SIM&iorigem=Consulta&itemAtual=1&tipo=REC&num_recup=${num}&designacao=${encodeURIComponent(desig || '')}&ano_recup=${ano}&recuperacao=${rec}&acaoDesc=&flag=999`;
}

/* null = a página não tem a tabela; [] = tem a tabela, sem recuperações */
export function extrairHistorico(html) {
  const semAcento = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase();
  let col = null;
  const out = [];
  const partes = String(html || '').split(/<tr\b[^>]*>/i);
  for (let i = 1; i < partes.length; i++) {
    const tr = partes[i].split(/<\/tr\s*>/i)[0];
    const row = tr.split(/<t[dh]\b[^>]*>/i).slice(1).map(c => textoCelula(c.split(/<\/t[dh]\s*>/i)[0]));
    if (!row.length) continue;
    const h = row.map(semAcento);
    const n = h.findIndex(x => /^NUMERO DA RECUPERACAO$/.test(x));
    const c = h.findIndex(x => /^CAUSA$/.test(x));
    if (n > -1 && c > -1) {
      col = { n, c, r: h.findIndex(x => /^RESPONS/.test(x)), t: h.findIndex(x => /^TEMPO/.test(x)), f: h.findIndex(x => /^FECHAMENTO/.test(x)), tam: row.length };
      continue;
    }
    if (!col) continue;
    const m = RX_REC.exec(row[col.n] || '');
    if (!m || row.length !== col.tam) { if (out.length) break; continue; }
    const v = k => (k > -1 ? limpo(row[k]) : '');
    out.push({ n: `REC-${m[2]}/${m[3]}`, c: v(col.c).slice(0, 80), r: v(col.r).slice(0, 12), t: v(col.t).slice(0, 12), f: v(col.f).slice(0, 16) });
    if (out.length >= 10) break;
  }
  return col ? out : null;
}

/* Páginas que podem mudar algo no SIR: nunca são abertas pelo histórico */
export function ehPaginaDeAcao(u) {
  return /assum|exec|alt(er|_?obs)|grava|salva|exclu|encerr|cancel|fecha/i.test(String(u || '').split('?')[0]);
}

export function linksFicha(html) {
  const s = String(html || ''), out = [];
  const add = u => {
    const v = decodeHtmlEntities(u || '').trim();
    if (!v || /^(javascript:|#)/i.test(v) || !/\.cfm/i.test(v)) return;
    if (ehPaginaDeAcao(v)) return;
    if (!out.includes(v)) out.push(v);
  };
  let m;
  const rxA = /<a\b[^>]*>([\s\S]*?)<\/a>/gi;
  while ((m = rxA.exec(s)) !== null) if (/ficha\s*t[eé]c/i.test(textoCelula(m[1]))) add(linkDaCelula(m[0]));
  const rxTd = /<(td|li|div|span|button)\b([^>]*onclick[^>]*)>([^<]*)/gi;
  while ((m = rxTd.exec(s)) !== null) if (/ficha\s*t[eé]c/i.test(textoCelula(m[3]))) add(linkDaCelula(m[2]));
  const rxTxt = /["']([^"'\s]*ficha[^"'\s]*\.cfm[^"']*)["']/gi;
  while ((m = rxTxt.exec(s)) !== null) add(m[1]);
  return out;
}

/* v1.2: mapa das telas para o diagnóstico: só nomes de páginas .cfm e de abas conhecidas.
   Não leva parâmetros, nomes de cliente nem contatos. */
export function mapaPagina(html) {
  const s = String(html || ''), out = [];
  const rx = /<(a|td|li|div|span|button|area|input)\b([^>]{0,600})>([^<]{0,60})/gi;
  let m;
  while ((m = rx.exec(s)) !== null && out.length < 14) {
    if (!/(?:href|onclick)\s*=/i.test(m[2])) continue;
    const cru = (linkDaCelula(m[2]) || '').split('?')[0].split('/').pop();
    const alvo = /^[\w.-]+\.cfm$/i.test(cru) ? cru : '';   /* nunca e-mail, telefone ou outro link */
    const aba = (/(ficha\s*t[eé]c|inform\.?\s*recup|detalhes|assumir|exec\.?\s*item|alt\.?\s*obs|hist[oó]rico|consulta)/i.exec(textoCelula(m[3])) || [''])[0];
    const fn = (/(?:onclick|href)\s*=\s*["']?\s*(?:javascript:)?\s*([a-z_$][\w$]*)\s*\(/i.exec(m[2]) || [])[1];
    if (!alvo && !aba) continue;
    const t = `${aba || '-'}>${alvo || (fn ? fn + '()' : '?')}`;
    if (!out.includes(t)) out.push(t);
  }
  return out;
}
