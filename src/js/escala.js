/* ══════════════════════════════════════════════════════════════
   v157 — Escala dos técnicos (menu: Escala; Gestor para cima)
   - Todos os gestores veem a escala de todas as áreas; cada Gestor /
     Gestor Master edita só os técnicos das suas áreas (Gerência e
     Desenvolvedor editam todas). Dados no servidor (/escala).
   - Visões: Dia (linha do tempo — abre sempre nela, no dia de hoje),
     Semana (agenda), Mês (grade técnico × dia, com pincel) e Ano.
   - Cada dia tem início, fim e almoço (as horas trabalhadas são
     calculadas e não mudam com a justificativa) e uma justificativa:
     ausência justificada/não justificada, oficina, treinamento, banco
     de horas e outras que os gestores criarem.
   - Cada técnico tem o seu auxiliar imediato, que acompanha o dia
     do técnico; dá para trocar o auxiliar só num dia.
   - Pincel: escolhe um tipo (Manhã, Folga…) e clica/arrasta nos dias.
   ══════════════════════════════════════════════════════════════ */
(function () {
  const TIPOS = [
    { c: 'M',   nome: 'Manhã',              curto: 'M',   trab: true  },
    { c: 'T',   nome: 'Tarde',              curto: 'T',   trab: true  },
    { c: 'N',   nome: 'Noite',              curto: 'N',   trab: true  },
    { c: 'P',   nome: 'Plantão',            curto: 'P',   trab: true,  antigo: true },   /* v371: antigo = saiu das opções; dias já marcados continuam aparecendo */
    { c: 'TR',  nome: 'Treinamento',        curto: 'TR',  trab: true  },
    { c: 'BP',  nome: 'Base parceira',      curto: 'BP',  trab: true,  antigo: true },
    { c: 'F',   nome: 'Folga',              curto: 'F',   trab: false },
    { c: 'FE',  nome: 'Férias',             curto: 'FÉ',  trab: false },
    { c: 'A',   nome: 'Atestado médico',    curto: 'A',   trab: false },
    { c: 'AJ',  nome: 'Aus. justificada',   curto: 'AJ',  trab: false },
    { c: 'ANJ', nome: 'Aus. injustificada', curto: 'ANJ', trab: false }
  ];
  const TIPOS_ATIVOS = TIPOS.filter(t => !t.antigo);
  /* v250: falta do auxiliar no dia = técnico trabalha sozinho (gravado no campo auxiliar do dia) */
  const SOLO = 'TÉCNICO SOLO';
  const ehSolo = v => String(v || '').trim().toUpperCase() === SOLO;
  const axTxt = ax => ehSolo(ax) ? 'técnico solo' : ax;
  /* ocorrência = atestado, ausência (justificada ou não, pelo tipo do dia ou pela justificativa),
     base parceira e falta do auxiliar (técnico solo). Um dia conta uma vez só. */
  const OCORR_TIPO = { A: 'atestado médico', AJ: 'ausência justificada', ANJ: 'ausência injustificada', BP: 'base parceira' };
  const OCORR_JUST = { aj: 'ausência justificada', anj: 'ausência injustificada' };
  const ocorrencia = cel => !cel ? '' : OCORR_TIPO[cel.c] || OCORR_JUST[cel.j] || (ausCel(cel) ? 'ausência temporária' : '') || (ehSolo(cel.ax) ? 'técnico solo' : '');
  /* Empréstimo de técnico para outra área. Fica no começo da observação do dia ("Emprestado NO2 → SUF · texto"):
     não muda o formato do servidor, e versões antigas do painel mostram como observação comum. */
  const RE_EMP = /^Emprestado ([A-Z0-9_-]{1,8}) → ([A-Z0-9_-]{1,8})(?: · (.*))?$/;
  const OB_MAX = 140;
  const empCel = cel => { const x = RE_EMP.exec((cel && cel.ob) || ''); return x ? { de: x[1], para: x[2], ob: x[3] || '' } : null; };
  /* v371 — ausência temporária: o dia continua de trabalho e a hora de saída e de volta fica na observação, depois do
     empréstimo se houver ("Ausente 14:00–16:00 · texto"). Fora desse horário o técnico conta normalmente. */
  const RE_AUS = /^Ausente ([01]\d|2[0-3]):([0-5]\d)–([01]\d|2[0-3]):([0-5]\d)(?: · (.*))?$/;
  const obSemEmp = cel => { const x = empCel(cel); return x ? x.ob : (cel && cel.ob) || ''; };
  const ausOb = ob => { const x = RE_AUS.exec(ob || ''); return x ? { ini: `${x[1]}:${x[2]}`, fim: `${x[3]}:${x[4]}`, ob: x[5] || '' } : null; };
  const ausCel = cel => (cel && TIPO[cel.c] && TIPO[cel.c].trab ? ausOb(obSemEmp(cel)) : null);
  const obCel = cel => { const ob = obSemEmp(cel), x = ausOb(ob); return x ? x.ob : ob; };
  const obComAus = (a, ob) => a ? `Ausente ${a.ini}–${a.fim}${ob ? ' · ' + ob : ''}` : ob;
  const ausRot = cel => { const x = ausCel(cel); return x ? `Ausente ${x.ini}–${x.fim}` : ''; };
  const obComEmp = (de, para, ob) => para ? `Emprestado ${de} → ${para}${ob ? ' · ' + ob : ''}` : ob;
  /* v364: nome curto da área ("Norte 1"); as do ES continuam com o estado */
  const nomeArea = cf => nomeCf(cf).replace(/ - RJ$/, '') || cf;
  const empDia = cel => (cel && TIPO[cel.c] && TIPO[cel.c].trab ? empCel(cel) : null);   /* empréstimo só vale em dia de trabalho */
  const empRot = cel => { const x = empDia(cel); return x ? 'Emprestado para ' + nomeArea(x.para) : ''; };
  const rotCel = cel => (cel && cel.j ? justNome(cel.j) : '');
  /* destinos possíveis: 1º a região do técnico (um toque), depois as outras; sem a área de origem */
  const destinosEmp = de => {
    const rs = Object.values(typeof REGIONS === 'object' ? REGIONS : {}).map(cfs => Object.keys(cfs));
    const lista = l => l.filter(c => c !== de).map(c => ({ c, nome: nomeArea(c) }));
    return { perto: lista(rs.find(l => l.includes(de)) || []), outras: lista(rs.filter(l => !l.includes(de)).flat()) };
  };
  /* empréstimos do mês de um técnico, para o relatório: "Emprestado para Norte 1 em 24 e 25/12" */
  function empTextoMes(row, m) {
    const por = new Map();
    Object.keys(row || {}).map(Number).sort((p, q) => p - q).forEach(d => {
      const x = empDia(row[d]); if (!x) return;
      if (!por.has(x.para)) por.set(x.para, []);
      por.get(x.para).push(d);
    });
    return [...por].map(([para, ds]) => `Emprestado para ${nomeArea(para)} em ${ds.length > 1 ? ds.slice(0, -1).map(pad).join(', ') + ' e ' : ''}${pad(ds[ds.length - 1])}/${pad(m + 1)}`).join('; ');
  }
  /* v251: feriados nacionais (lei federal) — fixos + Sexta-feira Santa (Páscoa − 2) */
  const _ferCache = {};
  function feriadosAno(a) {
    if (_ferCache[a]) return _ferCache[a];
    const A = a % 19, B = Math.floor(a / 100), C = a % 100, D = Math.floor(B / 4), Ee = B % 4, F = Math.floor((B + 8) / 25),
      G = Math.floor((B - F + 1) / 3), H = (19 * A + B - D - G + 15) % 30, I = Math.floor(C / 4), K = C % 4,
      L = (32 + 2 * Ee + 2 * I - H - K) % 7, M = Math.floor((A + 11 * H + 22 * L) / 451),
      mes = Math.floor((H + L - 7 * M + 114) / 31), dia = ((H + L - 7 * M + 114) % 31) + 1;
    const pascoa = new Date(a, mes - 1, dia), sexta = new Date(a, mes - 1, dia - 2);
    void pascoa;
    const m = new Map([
      ['0-1', 'Confraternização Universal'], ['3-21', 'Tiradentes'], ['4-1', 'Dia do Trabalho'],
      ['8-7', 'Independência do Brasil'], ['9-12', 'Nossa Senhora Aparecida'], ['10-2', 'Finados'],
      ['10-15', 'Proclamação da República'], ['10-20', 'Dia da Consciência Negra'], ['11-25', 'Natal']
    ]);
    m.set(`${sexta.getMonth()}-${sexta.getDate()}`, 'Sexta-feira Santa');
    return (_ferCache[a] = m);
  }
  const feriado = (a, m, d) => feriadosAno(a).get(`${m}-${d}`) || '';
  /* turnos de trabalho regular (usado para badge e agrupamento) */
  const TURNOS_BADGE = ['M', 'T', 'N', 'P'];
  /* helpers de turno por técnico (servidor + fallback localStorage) */
  const lsTurnoKey = 'sir_turno_tec';
  const lsTurno = () => { try { return JSON.parse(localStorage.getItem(lsTurnoKey) || '{}'); } catch { return {}; } };
  const getTurnoTec = id => (E.tec[id] && E.tec[id].turno) || lsTurno()[id] || '';
  const setTurnoTec = (id, c) => {
    if (E.tec[id]) E.tec[id].turno = c || '';
    const s = lsTurno(); if (c) s[id] = c; else delete s[id];
    try { localStorage.setItem(lsTurnoKey, JSON.stringify(s)); } catch (_e) { window._sirIgnora?.(_e, 'escala:36'); }
  };
  const TIPO = Object.fromEntries(TIPOS.map(t => [t.c, t]));
  /* horário padrão de cada turno (usado quando o dia não tem horário próprio) */
  const TURNO_PADRAO = {
    M:  { hi: '07:00', hf: '16:00', ai: '12:00', af: '13:00' },
    T:  { hi: '13:00', hf: '22:00', ai: '17:00', af: '18:00' },
    N:  { hi: '22:00', hf: '07:00', ai: '02:00', af: '03:00' },
    P:  { hi: '08:00', hf: '20:00', ai: '12:00', af: '13:00' },
    TR: { hi: '08:00', hf: '17:00', ai: '12:00', af: '13:00' }
  };
  const JUST_PADRAO = [
    { k: 'aj',  nome: 'Ausência justificada' },
    { k: 'anj', nome: 'Ausência não justificada' },
    { k: 'of',  nome: 'Oficina' },
    { k: 'tr',  nome: 'Treinamento' },
    { k: 'bh',  nome: 'Banco de horas' }
  ];
  const justLista = () => JUST_PADRAO.concat(E.just || []);
  const justNome = k => (justLista().find(x => x.k === k) || {}).nome || '';
  const min = h => { const m = /^(\d\d):(\d\d)$/.exec(h || ''); return m ? +m[1] * 60 + +m[2] : null; };
  const dur = (a, b) => { const x = min(a), y = min(b); if (x === null || y === null) return 0; return ((y - x) + 1440) % 1440 || 1440; };
  function horario(cel, tec) {
    if (!cel || !TIPO[cel.c] || !TIPO[cel.c].trab) return null;
    const p = TURNO_PADRAO[cel.c] || {};
    const temTec = !!(tec && tec.hi && tec.hf);
    const temCel = !!(cel.hi || cel.hf);
    let h;
    if (temCel) {
      const base = temTec ? tec : p;
      const semAlmCel = !!(cel.hi && cel.hf);
      h = {
        hi: cel.hi || base.hi || '',
        hf: cel.hf || base.hf || '',
        ai: cel.ai || (semAlmCel ? '' : (base.ai || '')),
        af: cel.af || (semAlmCel ? '' : (base.af || '')),
        proprio: true,
        fixo: false
      };
    } else if (temTec) {
      h = { hi: tec.hi, hf: tec.hf, ai: tec.ai || '', af: tec.af || '', proprio: false, fixo: true };
    } else {
      h = { hi: p.hi || '', hf: p.hf || '', ai: p.ai || '', af: p.af || '', proprio: false, fixo: false };
    }
    h.min = h.hi && h.hf ? dur(h.hi, h.hf) - (h.ai && h.af ? dur(h.ai, h.af) : 0) : 0;
    return h;
  }
  const fmtH = m => { m = Math.max(0, Math.round(m)); const h = Math.floor(m / 60), r = m % 60; return r ? `${h}h${pad(r)}` : `${h}h`; };
  const MESES = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
  const SEM = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];
  const SEM_LONGO = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
  const NIVEIS_VER = ['apoio', 'coprede', 'gestor', 'gmaster', 'gerencia', 'dev'];   /* v380: Apoio técnico para cima */

  const esc = s => typeof escapeHtml === 'function' ? escapeHtml(s)
    : String(s ?? '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  const pad = n => String(n).padStart(2, '0');
  const chaveMes = (a, m) => `${a}-${pad(m + 1)}`;                 /* m: 0–11 */
  const diasNoMes = (a, m) => new Date(a, m + 1, 0).getDate();
  const toast = (t, k) => { if (typeof showActionToast === 'function') showActionToast(t, k || 'info'); };

  /* ── Estado da tela ── */
  const hoje = new Date();
  const E = {
    vista: 'mes', ano: hoje.getFullYear(), mes: hoje.getMonth(), dia: hoje.getDate(),
    filtro: 'todas', filtroGestor: 'todos', busca: '', pincel: null, pincelAberto: false, legendaAberta: false,
    agrupar: (() => {
      try {
        const v = localStorage.getItem('sir_esc_agrupar');
        return v === 'cf' || v === 'gestor' ? v : 'turno';
      } catch (e) { window._sirIgnora?.(e, 'escala:agrupar'); return 'turno'; }
    })(),
    /* ordem dos técnicos dentro de cada grupo: 'nome' (A–Z), 'mt' (manhã primeiro), 'tm' (tarde primeiro) */
    ordem: (() => {
      try {
        const v = localStorage.getItem('sir_esc_ordem');
        return v === 'mt' || v === 'tm' ? v : 'nome';
      } catch (e) { window._sirIgnora?.(e, 'escala:ordem'); return 'nome'; }
    })(),
    tec: {}, gestores: [], cache: {}, just: [], rev: 0, carregando: false, erro: '',
    pend: new Map(), tPend: 0, tAuto: 0, mesesOk: new Set(), semIni: null, semTit: null, semFoco: '', semMais: 14, semRef: null, tSem: 0, seq: 0, salvando: false
  };

  /* E.dias = o mês em foco; E.meses = todos os meses carregados (chave AAAA-MM) */
  Object.defineProperty(E, 'dias', {
    get() { const k = chaveMes(E.ano, E.mes); return E.cache[k] || (E.cache[k] = {}); },
    set(v) { E.cache[chaveMes(E.ano, E.mes)] = v || {}; }
  });
  Object.defineProperty(E, 'meses', { get() { return E.cache; } });
  const celEm = (id, a, m, d) => ((E.cache[chaveMes(a, m)] || {})[id] || {})[d] || null;
  /* v367 — Semana que continua para o lado: começa na segunda da semana do dia em foco e segue com os dias
     seguintes; perto do fim entram mais 2 semanas (até 26). Arrastar muda o dia em foco sem mexer no começo;
     qualquer outra troca de dia (setas, Hoje, abrir o dia) recomeça da segunda daquela semana. */
  const SEM_PASSO = 14, SEM_MAX = 175;
  const focoKey = () => `${E.ano}-${E.mes}-${E.dia}`;
  const maisDias = (dt, n) => new Date(dt.getFullYear(), dt.getMonth(), dt.getDate() + n);
  function semInicio() {
    if (!E.semIni || E.semFoco !== focoKey()) {
      const base = new Date(E.ano, E.mes, E.dia);
      E.semIni = E.semTit = maisDias(base, -((base.getDay() + 6) % 7));
      E.semFoco = focoKey(); E.semMais = SEM_PASSO; E.semRef = null;
    }
    return E.semIni;
  }
  /* os 7 dias à vista (título) e todos os dias montados na tela */
  function diasDaSemana() { semInicio(); return Array.from({ length: 7 }, (_, i) => maisDias(E.semTit, i)); }
  function diasSemanaVista() { const ini = semInicio(); return Array.from({ length: 7 + E.semMais }, (_, i) => maisDias(ini, i)); }
  const semChave = () => { const i = semInicio(); return `${i.getFullYear()}-${i.getMonth()}-${i.getDate()}`; };

  /* ── Quem pode o quê ── */
  function usuario() { return typeof sirUsuario === 'function' ? (sirUsuario() || null) : null; }
  function podeVer() { const u = usuario(); return !!u && NIVEIS_VER.includes(u.nivel); }
  function podeEditar(cf) {
    const u = usuario(); if (!u) return false;
    if (u.nivel === 'dev' || u.nivel === 'gerencia') return true;
    /* v380: Apoio técnico também edita as suas áreas (por enquanto) */
    return (u.nivel === 'apoio' || u.nivel === 'gestor' || u.nivel === 'gmaster') && (u.areas || []).includes(cf);
  }
  function areasEditaveis() {
    return Object.keys(typeof CF_NAMES === 'object' ? CF_NAMES : {}).filter(podeEditar).sort();
  }

  /* ── Servidor ── */
  async function api(op, extra) {
    const s = typeof sirSessao === 'function' ? sirSessao() : null;
    if (!s || !s.token) throw new Error('sessao');
    if (typeof SIR_PUSH_URL !== 'string') throw new Error('servidor');
    const r = await fetch(SIR_PUSH_URL.replace(/\/+$/, '') + '/escala', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ key: s.token, op, ...extra })
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(j.error || ('http ' + r.status));
    return j;
  }
  const MSG_ERRO = { sessao: 'Entre com a sua conta para ver a escala.', nivel: 'A escala é para Gestor para cima.',
    area: 'Você só pode mudar técnicos das suas áreas.', servidor: 'Servidor da escala indisponível.' };
  const msgErro = e => MSG_ERRO[e && e.message] || (navigator.onLine ? 'Não foi possível falar com o servidor da escala.' : 'Sem internet — a escala precisa de conexão.');

  async function carregar(silencioso) {
    if (silencioso && (E.pend.size || E.salvando)) { E.relerDepois = true; return; }   /* não atropela o que ainda está sendo salvo */
    const alvoDe = () => (E.vista === 'semana' ? 'semana|' + semChave() : E.vista + '|' + E.ano + '|' + E.mes);
    const seq = ++E.seq, alvo = alvoDe();
    E.carregando = !silencioso; if (!silencioso) desenhar();
    try {
      let j, novos = {};
      if (E.vista === 'ano') {
        j = await api('ano', { ano: String(E.ano) });
        for (let i = 0; i < 12; i++) novos[chaveMes(E.ano, i)] = (j.meses || {})[chaveMes(E.ano, i)] || {};
      } else {
        const ks = E.vista === 'semana' ? [...new Set(diasSemanaVista().map(d => chaveMes(d.getFullYear(), d.getMonth())))] : [chaveMes(E.ano, E.mes)];
        const rs = await Promise.all(ks.map(k => api('get', { mes: k })));
        rs.forEach((r, i) => { novos[ks[i]] = r.dias || {}; }); j = rs[rs.length - 1];
      }
      /* resposta velha (trocou de mês/visão no meio) ou marcação feita durante a leitura: descarta */
      if (seq !== E.seq || alvoDe() !== alvo) return;
      if (E.pend.size || E.salvando) { E.carregando = false; desenhar(); return; }
      E.tec = j.tec || {}; E.rev = j.rev || 0; E.just = j.just || [];
      if (Array.isArray(j.gestores)) E.gestores = j.gestores;
      Object.assign(E.cache, novos); Object.keys(novos).forEach(k => E.mesesOk.add(k));
      E.erro = '';
    } catch (e) { if (seq !== E.seq) return; E.erro = msgErro(e); }
    E.carregando = false;
    desenhar();
  }

  /* Gravação em lote: cada marcação vai para a fila e sai junta 0,6 s depois */
  function marcar(id, d, c, ax) { marcarEm(E.ano, E.mes, id, d, ax === undefined ? { c } : { c, ax }); }
  /* mesma regra do servidor: campo que não vem fica; trocar o turno sem horário volta ao horário padrão */
  function marcarEm(a, m, id, d, campos) {
    if (campos.c === undefined) return;
    const k = chaveMes(a, m), mes = E.cache[k] || (E.cache[k] = {});
    const row = mes[id] || (mes[id] = {});
    const c = campos.c || '';
    /* v371: trocar o tipo pelo pincel ou pelo preencher mês encerra a ausência temporária do dia (o resto da observação fica) */
    if (c && row[d] && row[d].c !== c && campos.ob === undefined && ausOb(obSemEmp(row[d]))) {
      const ob = row[d].ob, sem = obSemEmp(row[d]);
      campos = { ...campos, ob: (ob.slice(0, ob.length - sem.length) + ausOb(sem).ob).replace(/ · $/, '') };
    }
    /* troca de turno sem horário: manda o horário vazio explícito (tela e servidor ficam iguais) */
    if (c && row[d] && row[d].c !== c) ['hi', 'hf', 'ai', 'af'].forEach(f => { if (campos[f] === undefined) campos = { ...campos, [f]: '' }; });
    if (!c) delete row[d];
    else {
      const ant = row[d] || {}, cel = { c };
      const por = (f, v) => { if (v) cel[f] = v; };
      por('ax', campos.ax !== undefined ? campos.ax : ant.ax);
      ['hi', 'hf', 'ai', 'af'].forEach(f => por(f, campos[f] !== undefined ? campos[f] : (ant.c === c ? ant[f] : '')));
      por('j', campos.j !== undefined ? campos.j : ant.j);
      por('ob', campos.ob !== undefined ? campos.ob : ant.ob);
      row[d] = cel;
    }
    if (!Object.keys(row).length) delete mes[id];
    const chave = `${k}|${id}|${d}`, antes = E.pend.get(chave);
    const item = Object.assign(antes && antes.item.c === c ? antes.item : {}, { id, d, c }, campos, { c });
    E.pend.set(chave, { mes: k, item });
    clearTimeout(E.tPend); E.tPend = setTimeout(enviarPendentes, 600);
  }
  async function enviarPendentes() {
    if (!E.pend.size) return;
    const porMes = {};
    E.pend.forEach(v => (porMes[v.mes] = porMes[v.mes] || []).push(v.item));
    E.pend.clear();
    E.salvando = true;
    setStatus('Salvando…');
    try {
      for (const [mes, itens] of Object.entries(porMes)) {
        const j = await api('lote', { mes, itens });
        if (j.negados) toast(`${j.negados} dia(s) não salvos: fora das suas áreas`, 'error');
        E.rev = j.rev || E.rev;
      }
      setStatus('Salvo');
    } catch (e) {
      setStatus('Não foi salvo — tente de novo');
      toast(msgErro(e), 'error');
      E.salvando = false;
      carregar();                                      /* volta ao que está no servidor */
      return;
    }
    E.salvando = false;
    if (E.pend.size) { clearTimeout(E.tPend); E.tPend = setTimeout(enviarPendentes, 600); }
    else if (E.relerDepois) { E.relerDepois = false; carregar(true); }   /* leitura pedida durante a gravação */
  }
  function setStatus(t) {
    const el = document.getElementById('esc-status'); if (!el) return;
    el.textContent = t; el.dataset.st = t === 'Salvo' ? 'ok' : t.startsWith('Não foi salvo') ? 'erro' : '';
    if (t === 'Salvo') setTimeout(() => { if (el.textContent === 'Salvo') el.textContent = ''; }, 2500);
  }

  /* ── Favoritos de técnicos por usuário (localStorage + Worker) ── */
  let _escFavTimer = null;
  const favEmail = () => { const u = usuario(); return u && u.email ? String(u.email).trim().toLowerCase() : 'local'; };
  const favKey = () => 'sir_escala_favs_v1:' + favEmail();
  const favDirtyKey = () => 'sir_escala_favs_dirty_v1:' + favEmail();
  const pushUrlBase = () => (typeof SIR_PUSH_URL === 'string' && SIR_PUSH_URL) ? SIR_PUSH_URL.replace(/\/+$/, '') : '';
  const sessToken = () => { const s = typeof sirSessao === 'function' ? sirSessao() : null; return (s && s.token) || ''; };
  const sanitizeFavs = ids => {
    const seen = new Set();
    return (Array.isArray(ids) ? ids : [])
      .map(x => String(x || '').trim())
      .filter(x => /^[a-z0-9_-]{1,48}$/i.test(x) && !seen.has(x) && seen.add(x))
      .slice(0, 120);
  };
  function escFavLoad() {
    try {
      const raw = localStorage.getItem(favKey());
      if (raw === null) {
        const u = usuario();
        return Array.isArray(u && u.escalaFavs) ? sanitizeFavs(u.escalaFavs) : [];
      }
      return sanitizeFavs(JSON.parse(raw || '[]'));
    } catch (e) { return []; }
  }
  function updateSessEscFavs(clean) {
    try {
      const k = typeof LS_SESS === 'string' ? LS_SESS : 'sir_sess_v1';
      const s = JSON.parse(localStorage.getItem(k) || 'null');
      if (s && s.usuario && String(s.usuario.email || '').trim().toLowerCase() === favEmail()) {
        s.usuario.escalaFavs = clean;
        localStorage.setItem(k, JSON.stringify(s));
      }
    } catch (e) { window._sirIgnora?.(e, 'escala:sessFav'); }
  }
  async function enviarEscFavsServidor(ids) {
    const token = sessToken(), base = pushUrlBase();
    if (!token || !base || !navigator.onLine) return;
    const clean = sanitizeFavs(ids);
    try {
      const r = await fetch(base + '/auth/eu-escala-favs', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, favs: clean })
      });
      if (r.ok) {
        try { localStorage.removeItem(favDirtyKey()); } catch (e) {}
        updateSessEscFavs(clean);
      }
    } catch (e) { window._sirIgnora?.(e, 'escala:favPush'); }
  }
  function escFavSave(ids, opts) {
    const clean = sanitizeFavs(ids);
    try { localStorage.setItem(favKey(), JSON.stringify(clean)); } catch (e) {}
    updateSessEscFavs(clean);
    if (!opts || !opts.skipSync) {
      try { localStorage.setItem(favDirtyKey(), '1'); } catch (e) {}
      clearTimeout(_escFavTimer);
      _escFavTimer = setTimeout(() => enviarEscFavsServidor(escFavLoad()), 450);
    }
    return clean;
  }
  function escFavToggle(id) {
    const list = escFavLoad(), i = list.indexOf(id);
    if (i === -1) list.push(id); else list.splice(i, 1);
    escFavSave(list);
    if (E.filtro === 'favs' && !list.length) E.filtro = 'todas';
    desenhar();
  }
  async function escFavPull() {
    const token = sessToken(), base = pushUrlBase();
    if (!token || !base || !navigator.onLine) return;
    try {
      if (localStorage.getItem(favDirtyKey()) === '1') { await enviarEscFavsServidor(escFavLoad()); return; }
      const r = await fetch(base + '/auth/eu', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token })
      });
      if (!r.ok) return;
      const j = await r.json();
      if (!j || !j.usuario) return;
      if (j.usuario.escalaFavs === null) {
        const temLocal = localStorage.getItem(favKey()) !== null;
        const locais = escFavLoad();
        if (temLocal && locais.length) await enviarEscFavsServidor(locais);
        return;
      }
      if (Array.isArray(j.usuario.escalaFavs)) {
        const rem = sanitizeFavs(j.usuario.escalaFavs), cur = escFavLoad();
        if (JSON.stringify(rem) !== JSON.stringify(cur)) {
          escFavSave(rem, { skipSync: true });
          const ov = document.getElementById('escala-modal');
          if (ov && ov.classList.contains('active')) desenhar();
        } else updateSessEscFavs(rem);
      }
    } catch (e) { window._sirIgnora?.(e, 'escala:favPull'); }
  }

  /* ── Utilidades: cópia, WhatsApp, iniciais e status ao vivo ── */
  function copiarTexto(texto) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(texto).catch(() => copiarFallback(texto));
    }
    return copiarFallback(texto);
  }
  function copiarFallback(texto) {
    return new Promise((resolve, reject) => {
      try {
        const ta = document.createElement('textarea');
        ta.value = texto; ta.setAttribute('readonly', '');
        ta.style.position = 'fixed'; ta.style.opacity = '0'; ta.style.left = '-9999px';
        document.body.appendChild(ta); ta.select(); ta.setSelectionRange(0, texto.length);
        const ok = document.execCommand('copy');
        document.body.removeChild(ta);
        ok ? resolve() : reject(new Error('copy_failed'));
      } catch (e) { reject(e); }
    });
  }
  const telLimpo = tel => String(tel || '').replace(/\D/g, '');
  function waUrl(tel) {
    const d = telLimpo(tel);
    if (d.length < 8) return '';
    return 'https://wa.me/' + (d.length <= 11 && !d.startsWith('55') ? '55' + d : d);
  }
  function iniciais(nome) {
    const p = String(nome || '').trim().split(/\s+/).filter(Boolean);
    if (!p.length) return '?';
    return ((p[0][0] || '') + (p.length > 1 ? p[p.length - 1][0] || '' : '')).toUpperCase();
  }
  function statusAoVivo(h, agoraMin, aus) {
    if (aus) {
      const i = min(aus.ini), f = min(aus.fim), hi = h ? min(h.hi) : null, hf = h ? min(h.hf) : null;
      const madrugada = hi !== null && hf !== null && hf <= hi && i < hf;   /* turno que vira a noite: a hora é do dia seguinte */
      if (!madrugada && agoraMin >= i && (f <= i || agoraMin < f)) return { k: 'ausente', prio: 2, cls: 'is-ausente', txt: 'AUSENTE ATÉ ' + aus.fim };
    }
    if (!h) return { k: 'entra', prio: 2, cls: 'is-entra', txt: 'ESCALADO' };
    const a = min(h.hi), b = min(h.hf);
    if (a === null || b === null) return { k: 'entra', prio: 2, cls: 'is-entra', txt: 'ESCALADO' };
    const vira = b <= a, fim = vira ? 1440 : b;
    const al = h.ai && h.af ? [min(h.ai), min(h.af)] : null;
    if (al && al[0] !== null && al[1] !== null && al[1] > al[0] && agoraMin >= al[0] && agoraMin < al[1]) {
      return { k: 'almoco', prio: 1, cls: 'is-almoco', txt: 'ALMOÇO' };
    }
    if (agoraMin >= a && agoraMin < fim) return { k: 'campo', prio: 0, cls: 'is-campo', txt: 'EM CAMPO' };
    if (agoraMin < a) return { k: 'entra', prio: 2, cls: 'is-entra', txt: 'ENTRA ' + h.hi };
    return { k: 'fim', prio: 3, cls: 'is-fim', txt: 'ENCERRADO' };
  }
  function copiarEscalaDia() {
    const lista = tecnicosVisiveis();
    if (!lista.length) { toast('Nenhum técnico neste filtro para copiar', 'info'); return; }
    const dt = new Date(E.ano, E.mes, E.dia);
    const dataFmt = `${pad(E.dia)}/${pad(E.mes + 1)}/${E.ano} (${SEM_LONGO[dt.getDay()]})`;
    /* v364: uma equipe por área; quem foi emprestado continua na equipe dele, com o destino ao lado do nome */
    const porArea = new Map(), ordTipo = TIPOS.map(x => x.c);
    lista.forEach(t => {
      const cel = celEm(t.id, E.ano, E.mes, E.dia), tp = cel && TIPO[cel.c];
      if (!tp || !tp.trab) return;
      if (!porArea.has(t.cf)) porArea.set(t.cf, []);
      porArea.get(t.cf).push({ t, cel, tp, h: horario(cel, t) });
    });
    if (!porArea.size) { toast('Ninguém escalado para trabalhar neste dia para copiar', 'info'); return; }
    const linhas = [`*ESCALA SIR · ${dataFmt}*`];
    if (/^g:/.test(E.filtro)) linhas.push(`Filtro: ${E.filtro.slice(2)}`);
    if (E.filtroGestor !== 'todos') {
      const rotG = E.filtroGestor === 'meu' ? 'Minha equipe'
        : E.filtroGestor === 'sem' ? 'Sem gestor vinculado'
        : (todosGestores().find(g => g.chave === E.filtroGestor) || {}).nome || E.filtroGestor;
      linhas.push(`Gestor: ${rotG}`);
    }
    [...porArea].sort((a, b) => nomeArea(a[0]).localeCompare(nomeArea(b[0]), 'pt-BR')).forEach(([cf, grp]) => {
      grp.sort((a, b) => ordTipo.indexOf(a.tp.c) - ordTipo.indexOf(b.tp.c) || a.t.nome.localeCompare(b.t.nome, 'pt-BR'));
      linhas.push('', `*EQUIPE ${nomeArea(cf).toUpperCase()} (${grp.length})*`);
      grp.forEach(({ t, cel, tp, h }) => {
        const jn = [ausRot(cel), rotCel(cel)].filter(Boolean).join(' · '), emp = empRot(cel);
        linhas.push(`• ${t.nome}${emp ? ` (*${emp.replace(/^E/, 'e')}*)` : ''} · ${tp.nome}${h ? ` ${h.hi}–${h.hf}` : ''}${jn ? ` · ${jn}` : ''}${ehSolo(cel.ax) ? ' · *TÉCNICO SOLO*' : ''}`);
      });
    });
    copiarTexto(linhas.join('\n'))
      .then(() => toast('Escala do dia copiada para o WhatsApp!', 'success'))
      .catch(() => toast('Não foi possível copiar a escala', 'error'));
  }

  /* ── Gestores e equipes por área ── */
  const normTxt = s => String(s || '').trim().toLowerCase();
  const gestorChaveDe = (email, nome) => {
    const em = normTxt(email), nm = normTxt(nome);
    return em ? 'e:' + em : (nm ? 'n:' + nm : '');
  };
  const gestorChave = t => (t ? gestorChaveDe(t.gestorEmail, t.gestor) : '');
  function gestorNome(t) {
    if (!t) return '';
    const em = normTxt(t.gestorEmail);
    if (em) {
      const g = E.gestores.find(x => normTxt(x.email) === em);
      if (g && g.nome) return g.nome;
    }
    return String(t.gestor || '').trim();
  }
  /* v371: com uma área só na tela, a área e o gestor vão para o título e saem da linha de cada técnico */
  function areaUnica() {
    if (E.filtro.startsWith('cf:')) return E.filtro.slice(3);
    const m = E.filtro === 'minhas' ? areasEditaveis() : [];
    return m.length === 1 ? m[0] : '';
  }
  const gestorLinha = t => (areaUnica() ? '' : gestorNome(t));
  function titulo() {
    const el = document.getElementById('esc-t-txt'); if (!el) return;
    const cf = areaUnica(), gs = cf ? window.sirGestoresDaArea(Object.values(E.tec).filter(t => t.cf === cf && t.ativo).map(gestorNome)) : '';
    el.innerHTML = `<span>Escala${cf ? ' ' + esc(nomeArea(cf)) : ''}</span>${gs ? `<small><span class="sr-only">Gestor: </span>${esc(gs)}</small>` : ''}`;
  }
  function ehMeuTecnico(t) {
    const u = usuario(); if (!u || !t) return false;
    const myEm = normTxt(u.email), tEm = normTxt(t.gestorEmail);
    if (myEm && tEm) return myEm === tEm;
    const myNm = normTxt(u.chamado || u.nome), tNm = normTxt(gestorNome(t));
    return !!(myNm && tNm && myNm === tNm);
  }
  function todosGestores() {
    const map = new Map();
    E.gestores.forEach(g => {
      const ch = gestorChaveDe(g.email, g.nome);
      if (!ch) return;
      map.set(ch, { chave: ch, nome: g.nome, email: normTxt(g.email), nivel: g.nivel, nomeNivel: g.nomeNivel, areas: Array.isArray(g.areas) ? g.areas : [], avulso: false });
    });
    Object.values(E.tec).forEach(t => {
      if (!t || !t.ativo) return;
      const nm = gestorNome(t), em = normTxt(t.gestorEmail), ch = gestorChaveDe(em, nm);
      if (ch && !map.has(ch)) {
        map.set(ch, { chave: ch, nome: nm || t.gestorEmail, email: em, nivel: '', nomeNivel: 'Avulso', areas: [t.cf], avulso: true });
      }
    });
    return [...map.values()].sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
  }
  function meuGestorChave() {
    const u = usuario(); if (!u) return '';
    const myEm = normTxt(u.email);
    if (myEm) return 'e:' + myEm;
    const nm = normTxt(u.chamado || u.nome);
    return nm ? 'n:' + nm : '';
  }
  function opcoesSelectGestor(cf, curEmail, curNome, opts = {}) {
    const curCh = gestorChaveDe(curEmail, curNome);
    const lista = todosGestores();
    const naArea = [], outros = [], avulsos = [];
    lista.forEach(g => {
      if (g.avulso) avulsos.push(g);
      else if (!cf || g.nivel === 'dev' || g.nivel === 'gerencia' || (g.nivel === 'gmaster' && !g.areas.length) || g.areas.includes(cf)) naArea.push(g);
      else outros.push(g);
    });
    const opt = g => `<option value="${esc(g.chave)}"${curCh === g.chave ? ' selected' : ''}>${esc(g.nome)}${g.nomeNivel && !g.avulso ? ' · ' + esc(g.nomeNivel) : ''}</option>`;
    let h = `<option value=""${!curCh ? ' selected' : ''}>Sem gestor vinculado</option>`;
    if (naArea.length) h += `<optgroup label="${cf ? 'Gestores da área ' + esc(cf) : 'Gestores'}">${naArea.map(opt).join('')}</optgroup>`;
    if (outros.length) h += `<optgroup label="Outros gestores">${outros.map(opt).join('')}</optgroup>`;
    if (avulsos.length) h += `<optgroup label="Avulsos (nome)">${avulsos.map(opt).join('')}</optgroup>`;
    if (opts.permitirOutro) h += `<option value="__outro">+ Digitar outro nome…</option>`;
    return h;
  }
  function resolverGestorDeChave(ch, textoOutro) {
    if (ch === '__outro') return { gestor: String(textoOutro || '').trim(), gestorEmail: '' };
    if (!ch) return { gestor: '', gestorEmail: '' };
    const g = todosGestores().find(x => x.chave === ch);
    if (g) return { gestor: g.nome, gestorEmail: g.email || '' };
    if (ch.startsWith('n:')) return { gestor: ch.slice(2), gestorEmail: '' };
    return { gestor: '', gestorEmail: ch.slice(2) };
  }

  /* ── Listas ── */
  function tecnicosVisiveis() {
    const b = E.busca.trim().toLowerCase();
    const reg = typeof REGIONS === 'object' ? REGIONS : {};
    const favSet = E.filtro === 'favs' ? new Set(escFavLoad()) : null;
    return Object.values(E.tec).filter(t => {
      if (!t.ativo) return false;
      if (favSet) { if (!favSet.has(t.id)) return false; }
      else if (E.filtro === 'minhas') { if (!podeEditar(t.cf)) return false; }
      else if (E.filtro.startsWith('g:')) { const g = reg[E.filtro.slice(2)] || {}; if (!(t.cf in g)) return false; }
      else if (E.filtro.startsWith('cf:')) { if (t.cf !== E.filtro.slice(3)) return false; }
      if (E.filtroGestor === 'meu') { if (!ehMeuTecnico(t)) return false; }
      else if (E.filtroGestor === 'sem') { if (gestorChave(t)) return false; }
      else if (E.filtroGestor !== 'todos') { if (gestorChave(t) !== E.filtroGestor) return false; }
      if (b && !(`${t.nome} ${t.aux} ${t.cf} ${t.mat} ${gestorNome(t)}`.toLowerCase().includes(b))) return false;
      return true;
    }).sort((a, c) => a.cf.localeCompare(c.cf) || a.nome.localeCompare(c.nome, 'pt-BR'));
  }
  function porCf(lista) {
    const g = new Map();
    lista.forEach(t => { if (!g.has(t.cf)) g.set(t.cf, []); g.get(t.cf).push(t); });
    return g;
  }
  function porGestorCf(lista) {
    const g = new Map();
    lista.forEach(t => {
      const ch = gestorChave(t), gn = gestorNome(t) || 'Sem gestor vinculado';
      const k = `${t.cf}::${ch}`;
      if (!g.has(k)) g.set(k, { key: k, cf: t.cf, gKey: ch, gNome: gn, gEmail: normTxt(t.gestorEmail), sem: !ch, ts: [] });
      g.get(k).ts.push(t);
    });
    return [...g.values()].sort((a, b) => a.cf.localeCompare(b.cf) || (a.sem - b.sem) || a.gNome.localeCompare(b.gNome, 'pt-BR'));
  }
  /* turno do técnico para ordenar: badge M/T/N/P; sem badge, deduz pelo horário fixo (antes de 12h = manhã) */
  function turnoParaOrdem(t) {
    const c = getTurnoTec(t.id);
    if (c) return c;
    const h = min(t.hi);
    if (h === null) return '';
    return h < 720 ? 'M' : h < 1080 ? 'T' : 'N';
  }
  const RANK_ORDEM = {
    mt: { M: 0, T: 1, N: 2, P: 3, '': 4 },
    tm: { T: 0, M: 1, N: 2, P: 3, '': 4 }
  };
  /* ordena uma lista de técnicos conforme E.ordem (não mexe na ordem A–Z quando E.ordem = 'nome') */
  function ordenarPorTurno(ts) {
    const r = RANK_ORDEM[E.ordem];
    if (!r) return ts;
    return ts.slice().sort((a, b) =>
      (r[turnoParaOrdem(a)] ?? 4) - (r[turnoParaOrdem(b)] ?? 4)
      || (min(a.hi) ?? 9999) - (min(b.hi) ?? 9999)
      || a.nome.localeCompare(b.nome, 'pt-BR'));
  }
  function opcoesFiltroGestor() {
    const ativos = Object.values(E.tec).filter(t => t && t.ativo);
    const cnt = new Map();
    let meuN = 0, semN = 0;
    ativos.forEach(t => {
      if (ehMeuTecnico(t)) meuN++;
      const ch = gestorChave(t);
      if (!ch) semN++;
      else cnt.set(ch, (cnt.get(ch) || 0) + 1);
    });
    let h = `<option value="todos">Todos os gestores (${ativos.length})</option>`;
    h += `<option value="meu">★ Minha equipe (${meuN})</option>`;
    if (semN || E.filtroGestor === 'sem') h += `<option value="sem">Sem gestor vinculado (${semN})</option>`;
    todosGestores().forEach(g => {
      const q = cnt.get(g.chave) || 0;
      if (q || E.filtroGestor === g.chave) {
        h += `<option value="${esc(g.chave)}">${esc(g.nome)} (${q})</option>`;
      }
    });
    return h;
  }
  const nomeCf = cf => (typeof CF_NAMES === 'object' && CF_NAMES[cf]) || '';

  /* ── v294 (parte 10): na BACKUP com o React pronto, barra e paleta são do React (react/src/EscalaBarra.jsx).
     Aqui só os DADOS que antes viravam HTML em cabecalho()/paleta()/opcoesFiltro()/opcoesFiltroGestor(). ── */
  function _escReact() { return typeof SIR_RECURSOS !== 'undefined' && SIR_RECURSOS && !!window.SirReact && typeof window.SirReact.montarEscala === 'function'; }
  function _escOpcoesArea() {
    const reg = typeof REGIONS === 'object' ? REGIONS : {};
    const favs = escFavLoad();
    const soltas = [{ v: 'todas', t: 'Todas as áreas' }];
    if (favs.length || E.filtro === 'favs') soltas.push({ v: 'favs', t: `★ Fixados (${favs.length})` });
    if (areasEditaveis().length) soltas.push({ v: 'minhas', t: 'Minhas áreas' });
    const grupos = Object.keys(reg).map(g => ({ g, opts: [{ v: 'g:' + g, t: `${g} — todas` }].concat(Object.keys(reg[g]).map(cf => ({ v: 'cf:' + cf, t: `${cf} · ${nomeCf(cf)}` }))) }));
    return { soltas, grupos };
  }
  function _escOpcoesGestor() {
    const ativos = Object.values(E.tec).filter(t => t && t.ativo);
    const cnt = new Map();
    let meuN = 0, semN = 0;
    ativos.forEach(t => {
      if (ehMeuTecnico(t)) meuN++;
      const ch = gestorChave(t);
      if (!ch) semN++;
      else cnt.set(ch, (cnt.get(ch) || 0) + 1);
    });
    const out = [{ v: 'todos', t: `Todos os gestores (${ativos.length})` }, { v: 'meu', t: `★ Minha equipe (${meuN})` }];
    if (semN || E.filtroGestor === 'sem') out.push({ v: 'sem', t: `Sem gestor vinculado (${semN})` });
    todosGestores().forEach(g => {
      const q = cnt.get(g.chave) || 0;
      if (q || E.filtroGestor === g.chave) out.push({ v: g.chave, t: `${g.nome} (${q})` });
    });
    return out;
  }
  function _escPropsBarra() {
    const sem = diasDaSemana(), f = sem[0], l = sem[6];
    const titulo = E.vista === 'ano' ? String(E.ano)
      : E.vista === 'dia' ? `${SEM_LONGO[new Date(E.ano, E.mes, E.dia).getDay()]}, ${E.dia} de ${MESES[E.mes].toLowerCase()} ${E.ano}`
      : E.vista === 'semana' ? `${f.getDate()}${f.getMonth() !== l.getMonth() ? ' ' + MESES[f.getMonth()].slice(0, 3).toLowerCase() : ''} a ${l.getDate()} ${MESES[l.getMonth()].slice(0, 3).toLowerCase()} ${l.getFullYear()}`
      : `${MESES[E.mes]} ${E.ano}`;
    const dm = dt => `${dt.getDate()}/${pad(dt.getMonth() + 1)}`;
    const tituloCurto = E.vista === 'ano' ? String(E.ano)
      : E.vista === 'dia' ? dm(new Date(E.ano, E.mes, E.dia))
      : E.vista === 'semana' ? `${f.getDate()}–${dm(l)}`
      : `${MESES[E.mes].slice(0, 3).toLowerCase()}/${String(E.ano).slice(2)}`;
    const reg = typeof REGIONS === 'object' ? REGIONS : {};
    const favs = escFavLoad();
    const pilulas = [{ f: 'todas', t: 'Todas' }];
    if (favs.length || E.filtro === 'favs') pilulas.push({ f: 'favs', t: `★ Fixados (${favs.length})`, fav: true });
    if (areasEditaveis().length) pilulas.push({ f: 'minhas', t: 'Minhas áreas' });
    Object.keys(reg).forEach(g => pilulas.push({ f: 'g:' + g, t: g }));
    const opcoesGestor = _escOpcoesGestor();
    if (!opcoesGestor.some(o => o.v === E.filtroGestor)) E.filtroGestor = 'todos';   /* mesma regra de desenhar() */
    return {
      vista: E.vista, titulo, tituloCurto, filtrosAbertos: !!E.filtrosAbertos,
      filtrosAtivos: (E.filtro !== 'todas' ? 1 : 0) + (E.filtroGestor && E.filtroGestor !== 'todos' ? 1 : 0) + (E.busca ? 1 : 0),
      pilulas, filtro: E.filtro, agrupar: E.agrupar, ordem: E.ordem, opcoesArea: _escOpcoesArea(), opcoesGestor, filtroGestor: E.filtroGestor,
      busca: E.busca || '', edita: areasEditaveis().length > 0, limpar: podeLimpar(), mesRot: `${MESES[E.mes]} ${E.ano}`, pintandoOn: !!(E.pincelAberto || E.pincel),
    };
  }
  /* corpo no modo React: [barra (React)] [paleta (React)] [.esc-conteudo (grades, React desde a v295)] */
  function _escCorpoReact(corpo) {
    let barra = corpo.querySelector(':scope > .sir-esc-barra');
    if (!barra) {
      corpo.textContent = '';
      barra = document.createElement('div'); barra.className = 'sir-esc-barra'; barra.style.display = 'contents';
      const pal = document.createElement('div'); pal.className = 'sir-esc-paleta'; pal.style.display = 'contents';
      const cont = document.createElement('div'); cont.className = 'esc-conteudo';
      corpo.append(barra, pal, cont);
    }
    return { barra, paleta: corpo.querySelector(':scope > .sir-esc-paleta'), conteudo: corpo.querySelector(':scope > .esc-conteudo') };
  }

  /* v295 (parte 10b): o que as grades em React leem — as mesmas regras desta tela, num lugar só */
  let _escX = null;
  function _escDadosGrades() {
    return _escX || (_escX = {
      E, TIPO, TIPOS, MESES, SEM, SEM_LONGO, hoje, pad, min, fmtH, chaveMes, diasNoMes, celEm, diasDaSemana, diasSemanaVista,
      tecnicosVisiveis, ocorrencia, porCf, nomeCf, porGestorCf, getTurnoTec, escFavLoad, ordenarPorTurno,
      podeEditar, gestorNome, gestorLinha, horario, justNome, ehSolo, feriado, feriadosAno, resumoCoberturaMes,
      statusAoVivo, waUrl, iniciais, areasEditaveis, justLista,
      empCel, obCel, rotCel, destinosEmp, empDia, empRot, nomeArea, ausCel, ausRot
    });
  }
  let _escRev = 0;
  function _escGrades(el) {
    if (!el) return;
    window.SirReact.montarEscala({ conteudo: el }, { conteudo: { x: _escDadosGrades(), rev: ++_escRev, agora: Date.now(), celular: ehCel() } });
  }
  function _escGradesDe(ov) { return ov && _escReact() ? ov.querySelector('.esc-corpo > .esc-conteudo') : null; }

  /* ── Desenho ── */
  function opcoesFiltro() {
    const reg = typeof REGIONS === 'object' ? REGIONS : {};
    const favs = escFavLoad();
    let h = `<option value="todas">Todas as áreas</option>`;
    if (favs.length || E.filtro === 'favs') h += `<option value="favs">★ Fixados (${favs.length})</option>`;
    if (areasEditaveis().length) h += `<option value="minhas">Minhas áreas</option>`;
    Object.keys(reg).forEach(g => {
      h += `<optgroup label="${esc(g)}"><option value="g:${esc(g)}">${esc(g)} — todas</option>`;
      Object.keys(reg[g]).forEach(cf => { h += `<option value="cf:${esc(cf)}">${esc(cf)} · ${esc(nomeCf(cf))}</option>`; });
      h += `</optgroup>`;
    });
    return h;
  }

  function pílulasFiltro() {
    const reg = typeof REGIONS === 'object' ? REGIONS : {};
    const favs = escFavLoad();
    const lista = [{ f: 'todas', t: 'Todas' }];
    if (favs.length || E.filtro === 'favs') lista.push({ f: 'favs', t: `★ Fixados (${favs.length})`, fav: true });
    if (areasEditaveis().length) lista.push({ f: 'minhas', t: 'Minhas áreas' });
    Object.keys(reg).forEach(g => lista.push({ f: 'g:' + g, t: g }));
    return `<div class="esc-pills" role="group" aria-label="Filtro rápido de áreas">${lista.map(x => {
      const on = E.filtro === x.f;
      return `<button type="button" class="esc-pill${x.fav ? ' esc-pill-fav' : ''}${on ? ' on' : ''}" data-esc="filtro-pill" data-f="${esc(x.f)}" aria-pressed="${on}">${esc(x.t)}</button>`;
    }).join('')}</div>`;
  }

  function cabecalho() {
    const sem = diasDaSemana(), f = sem[0], l = sem[6];
    const titulo = E.vista === 'ano' ? String(E.ano)
      : E.vista === 'dia' ? `${SEM_LONGO[new Date(E.ano, E.mes, E.dia).getDay()]}, ${E.dia} de ${MESES[E.mes].toLowerCase()} ${E.ano}`
      : E.vista === 'semana' ? `${f.getDate()}${f.getMonth() !== l.getMonth() ? ' ' + MESES[f.getMonth()].slice(0, 3).toLowerCase() : ''} a ${l.getDate()} ${MESES[l.getMonth()].slice(0, 3).toLowerCase()} ${l.getFullYear()}`
      : `${MESES[E.mes]} ${E.ano}`;
    /* v270: título curto para o celular (cabe na mesma linha dos botões) */
    const dm = dt => `${dt.getDate()}/${pad(dt.getMonth() + 1)}`;
    const tituloCurto = E.vista === 'ano' ? String(E.ano)
      : E.vista === 'dia' ? dm(new Date(E.ano, E.mes, E.dia))
      : E.vista === 'semana' ? `${f.getDate()}–${dm(l)}`
      : `${MESES[E.mes].slice(0, 3).toLowerCase()}/${String(E.ano).slice(2)}`;
    const filtrosAtivos = (E.filtro !== 'todas' ? 1 : 0) + (E.filtroGestor && E.filtroGestor !== 'todos' ? 1 : 0) + (E.busca ? 1 : 0);
    const vis = (v, t, ic) => `<button type="button" role="tab" class="esc-vis${E.vista === v ? ' on' : ''}" aria-selected="${E.vista === v}" data-esc="vista" data-v="${v}"><i data-lucide="${ic}"></i>${t}</button>`;
    const edita = areasEditaveis().length > 0;
    const pintandoOn = !!(E.pincelAberto || E.pincel);
    const grpSeg = (E.vista === 'mes' || E.vista === 'dia' || E.vista === 'ano')
      ? `<div class="esc-grp-seg" role="group" aria-label="Agrupar por"><button type="button" class="esc-grp-opt${E.agrupar === 'turno' ? ' on' : ''}" data-esc="agrupar" data-g="turno" aria-pressed="${E.agrupar === 'turno'}">Turno</button><button type="button" class="esc-grp-opt${E.agrupar === 'cf' ? ' on' : ''}" data-esc="agrupar" data-g="cf" aria-pressed="${E.agrupar === 'cf'}">Área</button><button type="button" class="esc-grp-opt${E.agrupar === 'gestor' ? ' on' : ''}" data-esc="agrupar" data-g="gestor" aria-pressed="${E.agrupar === 'gestor'}">Gestor</button></div>`
      : '';
    const ordOpt = (o, t, tit) => `<button type="button" class="esc-grp-opt${E.ordem === o ? ' on' : ''}" data-esc="ordem" data-o="${o}" aria-pressed="${E.ordem === o}" title="${tit}">${t}</button>`;
    const ordSeg = (E.vista === 'mes' || E.vista === 'ano')
      ? `<div class="esc-grp-seg esc-ordem-seg" role="group" aria-label="Ordem dos técnicos">${ordOpt('nome', 'A–Z', 'Ordem alfabética')}${ordOpt('mt', 'Manhã ↑', 'Manhã primeiro, depois tarde')}${ordOpt('tm', 'Tarde ↑', 'Tarde primeiro, depois manhã')}</div>`
      : '';
    return `
      <div class="esc-barra${E.filtrosAbertos ? ' esc-f-aberto' : ''}">
        <div class="esc-nav">
          <button type="button" class="esc-seta" data-esc="ant" aria-label="Anterior">‹</button>
          <div class="esc-titulo" aria-label="${esc(titulo)}"><span class="esc-tit-longo">${esc(titulo)}</span><span class="esc-tit-curto" aria-hidden="true">${esc(tituloCurto)}</span></div>
          <button type="button" class="esc-seta" data-esc="prox" aria-label="Próximo">›</button>
          <button type="button" class="esc-hoje" data-esc="hoje">Hoje</button>
        </div>
        <div class="esc-vistas" role="tablist" aria-label="Visão">${vis('dia', 'Dia', 'clock')}${vis('semana', 'Semana', 'calendar-range')}${vis('mes', 'Mês', 'calendar-days')}${vis('ano', 'Ano', 'calendar')}</div>
        <button type="button" class="esc-btn-filtros${filtrosAtivos ? ' tem' : ''}" data-esc="filtros-toggle" aria-expanded="${!!E.filtrosAbertos}" aria-label="Filtros${filtrosAtivos ? ` (${filtrosAtivos} ativo${filtrosAtivos > 1 ? 's' : ''})` : ''}" title="Filtros"><i data-lucide="sliders-horizontal"></i>${filtrosAtivos ? `<b>${filtrosAtivos}</b>` : ''}</button>
        ${pílulasFiltro()}
        <div class="esc-filtros">
          ${grpSeg}
          ${ordSeg}
          <select class="esc-sel" data-esc="filtro" aria-label="Área">${opcoesFiltro()}</select>
          <select class="esc-sel esc-sel-gestor" data-esc="filtro-gestor" aria-label="Filtrar por gestor">${opcoesFiltroGestor()}</select>
          <input class="esc-busca" type="search" data-esc="busca" placeholder="Buscar técnico, gestor ou auxiliar" value="${esc(E.busca)}" aria-label="Buscar técnico, gestor ou auxiliar">
          ${E.vista === 'dia' ? `<button type="button" class="esc-link esc-btn-wpp" data-esc="copiar-dia" title="Copiar resumo da escala do dia para colar no WhatsApp"><i data-lucide="copy"></i>Copiar escala</button>` : ''}
          ${E.vista !== 'ano' ? `<details class="esc-exp"><summary class="esc-link" title="Exportar a escala do mês (respeita filtros)"><i data-lucide="download"></i>Exportar</summary><div class="esc-exp-menu" role="group" aria-label="Exportar escala"><small class="esc-exp-mes">Mês inteiro: ${MESES[E.mes]} ${E.ano}</small>
            <button type="button" data-esc="exp" data-f="pdf"><i data-lucide="file-text"></i>PDF (imprimir)</button>
            <button type="button" data-esc="exp" data-f="xlsx"><i data-lucide="file-spreadsheet"></i>Excel (.xlsx)</button>
            <button type="button" data-esc="exp" data-f="csv"><i data-lucide="file"></i>CSV</button></div></details>` : ''}
          ${E.vista !== 'ano' && edita ? `<button type="button" class="esc-link" data-esc="importar" title="Ler uma escala em Excel, CSV ou PDF e atualizar o mês de ${MESES[E.mes]}"><i data-lucide="upload"></i>Importar</button>` : ''}
          <button type="button" class="esc-link" data-esc="emprestimos" title="Quem foi emprestado para outra área e de quem é a vez"><i data-lucide="arrow-left-right"></i>Empréstimos</button>
          ${podeLimpar() ? `<button type="button" class="esc-link esc-btn-limpar" data-esc="limpar-escala" title="Apagar as marcações dos dias para refazer a escala do zero"><i data-lucide="eraser"></i>Limpar escala</button>` : ''}
          ${E.vista === 'mes' && edita ? `<button type="button" class="esc-btn-pintar${pintandoOn ? ' on' : ''}" data-esc="toggle-pincel" aria-pressed="${pintandoOn}"><i data-lucide="paintbrush"></i>Pintar</button>` : ''}
          ${edita ? `<button type="button" class="esc-link esc-btn-equipes" data-esc="equipes" title="Editar cadastro de técnicos por gestor e transferir equipes (férias)"><i data-lucide="users"></i><span>Equipes</span></button>` : ''}
          ${edita ? `<button type="button" class="esc-btn-novo" data-esc="novo"><i data-lucide="user-plus"></i>Novo técnico</button>` : ''}
        </div>
      </div>`;
  }

  function paleta() {
    if (E.vista !== 'mes' || !areasEditaveis().length || !(E.pincelAberto || E.pincel)) return '';
    const chip = t => `<button type="button" class="esc-chip esc-c-${t.c}${E.pincel === t.c ? ' on' : ''}" data-esc="pincel" data-c="${t.c}" aria-pressed="${E.pincel === t.c}" title="${t.nome}"><b aria-hidden="true">${t.curto}</b><span class="esc-chip-n">${t.nome}</span></button>`;
    return `
      <div class="esc-paleta" role="toolbar" aria-label="Pincel da escala">
        <span class="esc-pal-rot">${E.pincel ? 'Clique ou arraste nos dias para marcar:' : 'Escolha um tipo e clique nos dias. Sem tipo, clique num dia para ver detalhes.'}</span>
        ${TIPOS_ATIVOS.map(chip).join('')}
        <button type="button" class="esc-chip esc-c-X${E.pincel === 'X' ? ' on' : ''}" data-esc="pincel" data-c="X" aria-pressed="${E.pincel === 'X'}" title="Apagar"><b aria-hidden="true">⌫</b><span class="esc-chip-n">Apagar</span></button>
        <button type="button" class="esc-chip esc-sair" data-esc="pincel" data-c="">✓ Concluir</button>
        <span class="esc-pal-esp"></span>
        <button type="button" class="esc-link" data-esc="preencher" title="Preenche os dias ainda vazios do mês com um turno e horário que você escolhe"><i data-lucide="paint-bucket"></i><span class="esc-chip-n">Preencher mês</span><span class="esc-curto" aria-hidden="true">Preencher</span></button>
        <button type="button" class="esc-link" data-esc="copiar" title="Preenche os dias vazios repetindo as últimas 4 semanas do mês anterior (só nas suas áreas)"><i data-lucide="copy"></i><span class="esc-chip-n">Repetir mês</span><span class="esc-curto" aria-hidden="true">Repetir</span></button>
      </div>`;
  }

  function legenda(marcas) {
    return `<div class="esc-legenda" aria-label="Legenda">${TIPOS_ATIVOS.map(t => `<span class="esc-leg"><i class="esc-c-${t.c}">${t.curto}</i>${t.nome}</span>`).join('')}${marcas === false ? '' : `<span class="esc-leg"><i class="esc-leg-ax">•</i>Auxiliar trocado no dia</span><span class="esc-leg"><i class="esc-leg-jm"></i>Com justificativa</span><span class="esc-leg"><i class="esc-leg-hm"></i>Horário diferente do turno</span><span class="esc-leg"><i class="esc-leg-emp">↗</i>Emprestado para outra área</span><span class="esc-leg"><i class="esc-leg-at">◷</i>Ausência temporária</span>`}</div>`;
  }

  function legendaCompleta() {
    if (E.vista === 'ano') {
      return `<div class="esc-leg-pop-tit">Legenda · Visão do ano</div><div class="esc-legenda"><span class="esc-leg"><i class="esc-bt"></i>Trabalho</span><span class="esc-leg"><i class="esc-bf"></i>Folga</span><span class="esc-leg"><i class="esc-bfe"></i>Férias</span><span class="esc-leg"><i class="esc-ba"></i>Atestado</span><span class="esc-leg">Clique no mês para abrir</span></div>`;
    }
    const extraDia = E.vista === 'dia'
      ? `<div class="esc-leg-pop-sep"></div><div class="esc-legenda"><span class="esc-leg"><i class="esc-leg-almoco"></i>Almoço (já descontado)</span><span class="esc-leg"><i class="esc-leg-agora"></i>Agora</span><span class="esc-leg">⁺¹ termina no dia seguinte</span><span class="esc-leg">Clique na barra para editar</span></div>`
      : '';
    return `<div class="esc-leg-pop-tit">Legenda da escala</div>${legenda(E.vista !== 'semana')}${extraDia}`;
  }

  function resumoCoberturaMes(lista, nd) {
    const espera = { M: false, T: false, N: false };
    lista.forEach(t => {
      const tr = getTurnoTec(t.id);
      if (tr in espera) espera[tr] = true;
      const row = E.dias[t.id] || {};
      for (let d = 1; d <= nd; d++) {
        const c = row[d] && row[d].c;
        if (c in espera) espera[c] = true;
      }
    });
    const turnosReq = ['M', 'T', 'N'].filter(c => espera[c]);
    const dias = [];
    let ok = 0, alerta = 0, zero = 0, primeiroFuro = 0;
    for (let d = 1; d <= nd; d++) {
      const por = { M: 0, T: 0, N: 0, P: 0, TR: 0, BP: 0 };
      let total = 0;
      lista.forEach(t => {
        const cel = (E.dias[t.id] || {})[d], tp = cel && TIPO[cel.c];
        if (tp && tp.trab) {
          total++;
          por[tp.c] = (por[tp.c] || 0) + 1;
        }
      });
      const faltando = turnosReq.filter(c => !por[c]);
      const st = total === 0 ? 'zero' : (faltando.length ? 'alerta' : 'ok');
      if (st === 'zero') { zero++; if (!primeiroFuro) primeiroFuro = d; }
      else if (st === 'alerta') { alerta++; if (!primeiroFuro) primeiroFuro = d; }
      else ok++;
      const detalhe = `Dia ${d}: ${total} trabalhando · M:${por.M} · T:${por.T} · N:${por.N}${por.P ? ` · P:${por.P}` : ''}${faltando.length ? ` · sem ${faltando.map(c => TIPO[c].nome).join(', ')}` : ''}`;
      dias.push({ d, total, por, faltando, st, detalhe });
    }
    return { dias, ok, alerta, zero, primeiroFuro };
  }

  function coberturaBarraHtml(cov, nOc, primeiroOc) {
    const temFuro = cov.primeiroFuro > 0;
    const fers = [...feriadosAno(E.ano).entries()].filter(([k]) => +k.split('-')[0] === E.mes).map(([k, n]) => `${k.split('-')[1]} ${n}`);
    return `<div class="esc-cov-bar" id="esc-cov-bar">
      ${nOc ? `<button type="button" class="esc-cov-pill is-oc" data-esc="ir-furo" data-d="${primeiroOc}" title="Ir ao primeiro dia com ocorrência"><i class="esc-oc-dot" aria-hidden="true"></i><b>${nOc}</b> ocorrência(s) no mês</button>` : ''}
      ${fers.length ? `<span class="esc-cov-pill is-fer" title="Feriados nacionais">Feriado: ${esc(fers.join(' · '))}</span>` : ''}
      <span class="esc-cov-pill is-ok"><b>${cov.ok}</b> dia(s) completos</span>
      ${cov.alerta ? `<span class="esc-cov-pill is-alerta"><b>${cov.alerta}</b> com turno descoberto</span>` : ''}
      ${cov.zero ? `<span class="esc-cov-pill is-zero"><b>${cov.zero}</b> sem escala</span>` : ''}
      ${temFuro ? `<button type="button" class="esc-cov-jump" data-esc="ir-furo" data-d="${cov.primeiroFuro}" title="Ir para o dia ${cov.primeiroFuro}"><i data-lucide="alert-triangle"></i>Ir ao dia ${cov.primeiroFuro}</button>` : ''}
    </div>`;
  }

  function coberturaFootHtml(cov, ehHoje, semana) {
    const tds = cov.dias.map(x => {
      const w = semana(x.d);
      const tot = x.total || 1;
      const bar = x.total
        ? `<span class="esc-cov-mini" aria-hidden="true">${x.por.M ? `<i class="esc-c-M" style="flex:${x.por.M}"></i>` : ''}${x.por.T ? `<i class="esc-c-T" style="flex:${x.por.T}"></i>` : ''}${x.por.N ? `<i class="esc-c-N" style="flex:${x.por.N}"></i>` : ''}${(x.por.P + x.por.TR + x.por.BP) ? `<i class="esc-c-P" style="flex:${x.por.P + x.por.TR + x.por.BP}"></i>` : ''}</span>`
        : '';
      return `<td class="esc-cov-cel is-${x.st}${w === 0 || w === 6 ? ' esc-fds' : ''}${feriado(E.ano, E.mes, x.d) ? ' esc-fer' : ''}${ehHoje(x.d) ? ' esc-hoje-col' : ''}" data-cov-d="${x.d}" title="${esc(x.detalhe)}"><b>${x.total}</b>${bar}</td>`;
    }).join('');
    const media = Math.round(cov.dias.reduce((a, x) => a + x.total, 0) / Math.max(1, cov.dias.length));
    return `<tfoot><tr class="esc-cov-row"><th scope="row" class="esc-nome esc-cov-lbl"><span>Cobertura do dia</span><small>M / T / N</small></th>${tds}<td class="esc-tot esc-cov-avg" title="Média diária de técnicos trabalhando">~${media}<small class="esc-tot-h">/dia</small></td></tr></tfoot>`;
  }

  function vistaMes() {
    const lista = tecnicosVisiveis();
    const nd = diasNoMes(E.ano, E.mes);
    const ehHoje = d => E.ano === hoje.getFullYear() && E.mes === hoje.getMonth() && d === hoje.getDate();
    const semana = d => new Date(E.ano, E.mes, d).getDay();
    let th = `<th class="esc-th-nome" scope="col">Técnico / auxiliar</th>`;
    /* v251: ocorrências por dia, para o aviso no cabeçalho */
    const ocDia = {};
    lista.forEach(t => { const row = E.dias[t.id] || {}; for (let d = 1; d <= nd; d++) { const o = ocorrencia(row[d]); if (o) (ocDia[d] = ocDia[d] || []).push(`${t.nome} (${o})`); } });
    for (let d = 1; d <= nd; d++) {
      const w = semana(d), fer = feriado(E.ano, E.mes, d), oc = ocDia[d];
      const tit = `${SEM_LONGO[w]}${fer ? ' · feriado: ' + fer : ''}${oc ? ` · ${oc.length} ocorrência(s): ${oc.join(', ')}` : ''}`;
      th += `<th scope="col" class="esc-th-d${w === 0 || w === 6 ? ' esc-fds' : ''}${fer ? ' esc-fer' : ''}${ehHoje(d) ? ' esc-hoje-col' : ''}" title="${esc(tit)}"><span aria-hidden="true">${SEM[w]}</span>${d}${oc ? `<b class="esc-oc-hd" aria-hidden="true">${oc.length}</b>` : ''}<span class="sr-only"> ${esc(tit)}${ehHoje(d) ? ' (hoje)' : ''}</span></th>`;
    }
    th += `<th scope="col" class="esc-th-tot" title="Dias de trabalho e horas trabalhadas no mês">Dias<small>horas</small></th>`;
    if (!lista.length) return vazio();
    const TURNO_LABEL = { M: 'Manhã', T: 'Tarde', N: 'Noite', P: 'Plantão', '': 'Sem turno' };
    const grupos = new Map();
    if (E.agrupar === 'cf') {
      porCf(lista).forEach((ts, cf) => grupos.set(cf, { key: cf, tipo: 'cf', cf, titulo: `${cf} · ${nomeCf(cf)}`, ts }));
    } else if (E.agrupar === 'gestor') {
      porGestorCf(lista).forEach(g => grupos.set(g.key, {
        key: g.key, tipo: 'gestor', cf: g.cf, gKey: g.gKey, gNome: g.gNome, gEmail: g.gEmail,
        sem: g.sem, titulo: `${g.gNome} · ${g.cf}`, subtitulo: nomeCf(g.cf), ts: g.ts
      }));
    } else {
      (E.ordem === 'tm' ? ['T', 'M', 'N', 'P', ''] : ['M', 'T', 'N', 'P', '']).forEach(k => grupos.set(k, { key: k, tipo: 'turno', titulo: TURNO_LABEL[k], ts: [] }));
      lista.forEach(t => {
        const k = getTurnoTec(t.id);
        (grupos.get(k) || grupos.get('')).ts.push(t);
      });
    }
    const renderBadgeTurno = (id, ed) => {
      const c = getTurnoTec(id);
      return `<button type="button" class="esc-badge-turno${c ? ' esc-c-' + c : ''}" data-esc="set-turno" data-id="${esc(id)}" ${ed ? '' : 'disabled'} title="${ed ? 'Clique para definir turno (M/T/N/P)' : 'Turno do técnico'}">${c || '+'}</button>`;
    };
    const favSet = new Set(escFavLoad());
    const btnFav = id => `<button type="button" class="esc-fav-btn${favSet.has(id) ? ' on' : ''}" data-esc="fav-tec" data-id="${esc(id)}" aria-pressed="${favSet.has(id)}" title="${favSet.has(id) ? 'Desafixar técnico' : 'Fixar técnico'}">★</button>`;
    let corpo = '';
    grupos.forEach(grp => {
      const ts = ordenarPorTurno(grp.ts);
      if (!ts.length) return;
      const badgeHd = grp.tipo === 'turno' && grp.key ? `<b class="esc-badge-turno-hd esc-c-${grp.key}">${grp.key}</b>` : '';
      const rotCls = grp.tipo === 'turno' && grp.key ? ` esc-grupo-${grp.key}` : '';
      const btnTrocar = grp.tipo === 'gestor' && podeEditar(grp.cf)
        ? `<button type="button" class="esc-grp-transf-btn" data-esc="transf-grupo" data-cf="${esc(grp.cf)}" data-gkey="${esc(grp.gKey)}" data-gnome="${esc(grp.gNome)}" data-gemail="${esc(grp.gEmail)}" title="Transferir esta equipe para outro gestor (férias/substituição)"><i data-lucide="arrow-left-right"></i>Trocar gestor</button>`
        : '';
      corpo += `<tr class="esc-grupo esc-grupo-turno"><th colspan="${nd + 2}" scope="rowgroup"><span class="esc-grupo-rot${rotCls}">${badgeHd}<b>${esc(grp.titulo)}</b>${grp.subtitulo ? ` <small>${esc(grp.subtitulo)}</small>` : ''} <span>${ts.length} técnico${ts.length > 1 ? 's' : ''}</span>${btnTrocar}</span></th></tr>`;
      ts.forEach(t => {
        const ed = podeEditar(t.cf), row = E.dias[t.id] || {}, gn = gestorLinha(t);
        let tds = '', trab = 0, minTot = 0;
        for (let d = 1; d <= nd; d++) {
          const cel = row[d], tp = cel && TIPO[cel.c], w = semana(d);
          if (tp && tp.trab) trab++;
          const hr = horario(cel, t), jn = cel && cel.j ? justNome(cel.j) : '';
          if (hr) minTot += hr.min;
          const rot2 = tp ? `${d}: ${tp.nome}${hr ? ` ${hr.hi}–${hr.hf} (${fmtH(hr.min)})` : ''}${jn ? ` · ${jn}` : ''}${cel.ax ? (ehSolo(cel.ax) ? ' · técnico solo (falta do auxiliar)' : ` · auxiliar ${cel.ax}`) : ''}${cel.ob ? ` · ${cel.ob}` : ''}${ocorrencia(cel) ? ' · OCORRÊNCIA' : ''}` : `${d}: sem marcação`;
          const oc = ocorrencia(cel);
          tds += `<td class="esc-cel${w === 0 || w === 6 ? ' esc-fds' : ''}${feriado(E.ano, E.mes, d) ? ' esc-fer' : ''}${oc ? ' esc-tem-oc' : ''}${empDia(cel) ? ' esc-tem-emp' : ''}${ehHoje(d) ? ' esc-hoje-col' : ''}${tp ? ' esc-c-' + tp.c : ''}${ed ? ' esc-ed' : ''}" data-id="${esc(t.id)}" data-d="${d}" title="${esc(rot2)}" tabindex="-1"${ed ? ` role="button" aria-label="${esc(t.nome + ', dia ' + rot2)}"` : ` aria-label="${esc(t.nome + ', dia ' + rot2 + ' (somente leitura)')}"`}>${tp ? tp.curto : ''}${cel && cel.ax ? '<i class="esc-ax" aria-hidden="true"></i>' : ''}${jn ? '<i class="esc-jm" aria-hidden="true"></i>' : ''}${tp && tp.trab && empCel(cel) ? '<i class="esc-emp" aria-hidden="true">↗</i>' : ''}${ausCel(cel) ? '<i class="esc-at" aria-hidden="true">◷</i>' : ''}${hr && hr.proprio ? '<i class="esc-hm" aria-hidden="true"></i>' : ''}${oc ? '<i class="esc-oc" aria-hidden="true"></i>' : ''}</td>`;
        }
        const subPartes = [];
        if (E.agrupar !== 'cf' && E.agrupar !== 'gestor') subPartes.push(`<em>${esc(t.cf)}</em>`);
        if (E.agrupar !== 'gestor' && gn) subPartes.push(`<span class="esc-tec-gestor">${esc(gn)}</span>`);
        if (t.hi && t.hf) subPartes.push(`<span class="esc-tec-hor" title="Horário fixo">${esc(t.hi)}–${esc(t.hf)}</span>`);
        subPartes.push(t.aux ? '↳ ' + esc(t.aux) : '<i>sem auxiliar</i>');
        corpo += `<tr>
          <th scope="row" class="esc-nome">
            <div class="esc-nome-row">
              ${btnFav(t.id)}
              ${renderBadgeTurno(t.id, ed)}
              <button type="button" class="esc-tec" data-esc="tec" data-id="${esc(t.id)}" title="${ed ? 'Editar técnico' : 'Ver técnico'}">
                <span class="esc-tec-n">${esc(t.nome)}</span>
                <span class="esc-tec-a">${subPartes.join(' · ')}</span>
              </button>
            </div>
          </th>${tds}<td class="esc-tot">${trab}<small class="esc-tot-h">${fmtH(minTot)}</small></td></tr>`;
      });
    });
    const cov = resumoCoberturaMes(lista, nd);
    const diasOc = Object.keys(ocDia).map(Number).sort((x, y) => x - y);
    const nOc = diasOc.reduce((acc, d) => acc + ocDia[d].length, 0);
    return `${coberturaBarraHtml(cov, nOc, diasOc[0] || 0)}<div class="esc-tabela-wrap${E.pincel ? ' esc-pintando' : ''}"><table class="esc-tabela" aria-label="Escala de ${MESES[E.mes]} ${E.ano}"><thead><tr>${th}</tr></thead><tbody>${corpo}</tbody>${coberturaFootHtml(cov, ehHoje, semana)}</table></div>`;
  }

  /* ── Dia: linha do tempo (00h–24h) com início, almoço e fim de cada técnico ── */
  function vistaDia() {
    const lista = tecnicosVisiveis();
    if (!lista.length) return vazio();
    const trab = [], aus = [], sem = [];
    lista.forEach(t => {
      const cel = celEm(t.id, E.ano, E.mes, E.dia), tp = cel && TIPO[cel.c];
      if (!tp) sem.push(t); else if (tp.trab) trab.push({ t, cel, h: horario(cel, t) }); else aus.push({ t, cel });
    });
    trab.sort((a, b) => (min(a.h.hi) ?? 0) - (min(b.h.hi) ?? 0) || a.t.nome.localeCompare(b.t.nome, 'pt-BR'));
    const ehHoje = E.ano === hoje.getFullYear() && E.mes === hoje.getMonth() && E.dia === hoje.getDate();
    const agora = new Date(), agoraMin = agora.getHours() * 60 + agora.getMinutes();
    const favSet = new Set(escFavLoad());
    const btnFav = id => `<button type="button" class="esc-fav-btn${favSet.has(id) ? ' on' : ''}" data-esc="fav-tec" data-id="${esc(id)}" aria-pressed="${favSet.has(id)}" title="${favSet.has(id) ? 'Desafixar técnico' : 'Fixar técnico'}">★</button>`;
    const aoVivo = ehHoje
      ? trab.map(x => ({ ...x, st: statusAoVivo(x.h, agoraMin, ausCel(x.cel)), fav: favSet.has(x.t.id) }))
            .sort((a, b) => a.st.prio - b.st.prio || (b.fav - a.fav) || ((min(a.h.hi) ?? 0) - (min(b.h.hi) ?? 0)) || a.t.nome.localeCompare(b.t.nome, 'pt-BR'))
      : [];
    const emCampo = aoVivo.filter(x => x.st.k === 'campo').length;
    const liveCard = ({ t, cel, h, st, fav }) => {
      const ed = podeEditar(t.cf), tp = TIPO[cel.c], ax = cel.ax || t.aux, wa = waUrl(t.tel), gn = gestorLinha(t);
      const edAttrs = ed ? `role="button" tabindex="0" data-esc="dia-ed" data-id="${esc(t.id)}" data-a="${E.ano}" data-m="${E.mes}" data-d="${E.dia}"` : '';
      return `<div class="esc-live-card esc-c-${cel.c}${fav ? ' is-fav' : ''}" ${edAttrs}>
        <div class="esc-live-top">
          <span class="esc-avatar" aria-hidden="true">${esc(iniciais(t.nome))}</span>
          <span class="esc-live-st ${st.cls}">${st.k === 'campo' ? '<i></i>' : ''}${esc(st.txt)}</span>
          ${btnFav(t.id)}
        </div>
        <div class="esc-live-mid">
          <b title="${esc(t.nome)}">${esc(t.nome)}</b>
          <span class="esc-live-meta"><em>${esc(t.cf)}</em>${gn ? ` · ${esc(gn)}` : ''} · ${esc(tp.nome)}</span>
          <small>${h ? `${h.hi}–${h.hf}` : ''}${ax && !ehSolo(ax) ? ` · ↳ ${esc(ax)}` : ''}</small>
        </div>
        ${wa || ehSolo(ax) ? `<div class="esc-live-acts">
          ${ehSolo(ax) ? `<span class="esc-solo-chip" title="Falta do auxiliar neste dia"><i data-lucide="user-x"></i>Técnico solo</span>` : ''}
          ${wa ? `<a class="esc-wa-btn" href="${esc(wa)}" target="_blank" rel="noopener noreferrer" title="Abrir conversa no WhatsApp com ${esc(t.nome)}"><i data-lucide="message-circle"></i>WhatsApp</a>
          <button type="button" class="esc-tel-btn" data-esc="copiar-tel" data-tel="${esc(t.tel)}" data-nome="${esc(t.nome)}" title="Copiar telefone: ${esc(t.tel)}"><i data-lucide="phone"></i></button>` : ''}
        </div>` : ''}
      </div>`;
    };
    const liveHtml = ehHoje && aoVivo.length ? `
      <section class="esc-live-sec" aria-label="Em Campo Agora">
        <div class="esc-live-head">
          <div class="esc-live-title"><span class="esc-live-dot" aria-hidden="true"></span>Em Campo Agora<b>${emCampo}/${aoVivo.filter(x => x.st.k !== 'ausente').length}</b></div>
          <span class="esc-live-sub">Atualizado às ${pad(agora.getHours())}:${pad(agora.getMinutes())} · ★ fixados aparecem primeiro</span>
        </div>
        <div class="esc-live-stage">
          <button type="button" class="esc-live-nav prev" data-esc="live-nav" data-dir="-1" aria-label="Anterior">‹</button>
          <div class="esc-live-track">${aoVivo.map(liveCard).join('')}</div>
          <button type="button" class="esc-live-nav next" data-esc="live-nav" data-dir="1" aria-label="Próximo">›</button>
        </div>
      </section>` : '';
    const pct = m => (m / 1440 * 100).toFixed(3) + '%';
    let eixo = '';
    for (let h = 0; h <= 24; h += 2) eixo += `<span style="left:${pct(h * 60)}">${pad(h)}h</span>`;
    const barra = ({ t, cel, h }) => {
      const a = min(h.hi), b = min(h.hf), vira = b <= a, fim = vira ? 1440 : b;
      const al = h.ai && h.af ? [min(h.ai), min(h.af)] : null;
      const alv = al && al[0] >= a && al[1] <= fim && al[1] > al[0];
      const ed = podeEditar(t.cf), jn = rotCel(cel), ax = cel.ax || t.aux, gn = gestorLinha(t);
      const tp = TIPO[cel.c];
      const curta = (fim - a) < 200;   /* barra curta (ex.: noite que vira o dia): horário do lado de fora */
      const txt = `<span class="esc-tl-txt" aria-hidden="true">${h.hi}–${h.hf}${vira ? '⁺¹' : ''}</span>`;
      const desc = `${t.nome}: ${tp.nome}, ${h.hi} às ${h.hf}${vira ? ' do dia seguinte' : ''}${al ? `, almoço ${h.ai}–${h.af}` : ''}${empRot(cel) ? ', ' + empRot(cel) : ''}${jn ? ', ' + jn : ''}${ax ? (ehSolo(ax) ? ', técnico solo' : ', auxiliar ' + ax) : ''}`;
      return `<div class="esc-tl-linha" role="listitem">
        <div class="esc-tl-quem"><div class="esc-tl-quem-top">${btnFav(t.id)}<b>${esc(t.nome)}</b></div><small><span class="esc-cf">${esc(t.cf)}</span>${E.agrupar !== 'gestor' && gn ? ' · ' + esc(gn) : ''}${ehSolo(ax) ? ' · <b class="esc-solo-txt">Técnico solo</b>' : `${ax ? ' ↳ ' + esc(ax) : ''}${cel.ax ? ' <em>(troca)</em>' : ''}`}</small>${empRot(cel) ? `<span class="esc-emp-tag">↗ ${esc(empRot(cel))}</span>` : ''}</div>
        <div class="esc-tl-trilha">
          <${ed ? 'button type="button"' : 'div'} class="esc-tl-barra esc-c-${cel.c}${vira ? ' esc-tl-vira' : ''}" style="left:${pct(a)};width:${pct(fim - a)}"
            ${ed ? `data-esc="dia-ed" data-id="${esc(t.id)}" data-a="${E.ano}" data-m="${E.mes}" data-d="${E.dia}"` : ''} title="${esc(desc)}" aria-label="${esc(desc)}${ed ? '. Editar' : ''}">
            ${alv ? `<i class="esc-tl-almoco" style="left:${((al[0] - a) / (fim - a) * 100).toFixed(2)}%;width:${((al[1] - al[0]) / (fim - a) * 100).toFixed(2)}%" aria-hidden="true"></i>` : ''}
            ${curta ? '' : txt}
          </${ed ? 'button' : 'div'}>
          ${curta ? `<span class="esc-tl-fora" style="right:calc(100% - ${pct(a)} + 6px)" aria-hidden="true">${jn ? `<span class="esc-tl-just esc-tl-just-in">${esc(jn)}</span>` : ''}${txt}</span>` : ''}
          ${jn && !curta ? (fim <= 1250
            ? `<span class="esc-tl-just" style="left:calc(${pct(fim)} + 6px)" aria-hidden="true">${esc(jn)}</span>`
            : `<span class="esc-tl-just" style="right:calc(100% - ${pct(a)} + 6px)" aria-hidden="true">${esc(jn)}</span>`) : ''}
        </div>
      </div>`;
    };
    let linhas = '';
    if (E.agrupar === 'turno') {
      TIPOS.filter(tp => tp.trab).forEach(tp => {
        const itens = trab.filter(x => x.cel.c === tp.c);
        if (!itens.length) return;
        linhas += `<div class="esc-tl-grupo"><span class="esc-grupo-rot"><b class="esc-badge-turno-hd esc-c-${tp.c}">${esc(tp.curto)}</b><b>${esc(tp.nome)}</b> <span>${itens.length} técnico${itens.length > 1 ? 's' : ''}</span></span></div>`;
        itens.forEach(x => { linhas += barra(x); });
      });
    } else if (E.agrupar === 'gestor') {
      porGestorCf(trab.map(x => x.t)).forEach(g => {
        const btnTr = podeEditar(g.cf)
          ? `<button type="button" class="esc-grp-transf-btn" data-esc="transf-grupo" data-cf="${esc(g.cf)}" data-gkey="${esc(g.gKey)}" data-gnome="${esc(g.gNome)}" data-gemail="${esc(g.gEmail)}" title="Transferir esta equipe para outro gestor (férias)"><i data-lucide="arrow-left-right"></i>Trocar gestor</button>`
          : '';
        linhas += `<div class="esc-tl-grupo"><span class="esc-grupo-rot"><b>${esc(g.gNome)} · ${esc(g.cf)}</b> ${esc(nomeCf(g.cf))} <span>${g.ts.length}</span>${btnTr}</span></div>`;
        g.ts.forEach(t => { linhas += barra(trab.find(x => x.t === t)); });
      });
    } else {
      porCf(trab.map(x => x.t)).forEach((ts, cf) => {
        linhas += `<div class="esc-tl-grupo"><span class="esc-grupo-rot"><b>${esc(cf)}</b> ${esc(nomeCf(cf))}</span></div>`;
        ts.forEach(t => { linhas += barra(trab.find(x => x.t === t)); });
      });
    }
    const chipAus = ({ t, cel }) => {
      const ed = podeEditar(t.cf), jn = rotCel(cel);
      return `<${ed ? 'button type="button"' : 'span'} class="esc-aus esc-c-${cel.c}" ${ed ? `data-esc="dia-ed" data-id="${esc(t.id)}" data-a="${E.ano}" data-m="${E.mes}" data-d="${E.dia}"` : ''}>
        <i aria-hidden="true">${TIPO[cel.c].curto}</i><b>${esc(t.nome)}</b><small>${esc(t.cf)} · ${TIPO[cel.c].nome}${jn ? ' · ' + esc(jn) : ''}</small></${ed ? 'button' : 'span'}>`;
    };
    return `
      <div class="esc-dia-resumo">
        ${ehHoje ? `<div class="esc-kpi-live"><b><i></i>${emCampo}</b><span>em campo agora</span></div>` : ''}
        <div><b>${trab.length}</b><span>trabalhando</span></div>
        <div><b>${aus.length}</b><span>folga / ausentes</span></div>
        <div><b>${sem.length}</b><span>sem marcação</span></div>
      </div>
      ${liveHtml}
      ${trab.length ? `<section class="esc-tl" aria-label="Linha do tempo do dia">
        <div class="esc-tl-cab"><div class="esc-tl-quem"></div><div class="esc-tl-eixo" aria-hidden="true">${eixo}</div></div>
        <div class="esc-tl-corpo" role="list">
          ${ehHoje ? `<i class="esc-tl-agora" style="--agora:${(agoraMin / 1440).toFixed(4)}" title="Agora ${pad(agora.getHours())}:${pad(agora.getMinutes())}" aria-hidden="true"></i>` : ''}
          ${linhas}
        </div>
      </section>` : '<p class="esc-nada">Ninguém escalado para trabalhar neste dia.</p>'}
      ${aus.length ? `<h4 class="esc-sub">Folgas e ausências</h4><div class="esc-aus-lista">${aus.map(chipAus).join('')}</div>` : ''}
      ${sem.length ? `<h4 class="esc-sub">Sem marcação</h4><p class="esc-sem">${sem.map(t => `<span>${esc(t.nome)} <small>${esc(t.cf)}</small></span>`).join('')}</p>` : ''}`;
  }

  /* ── Semana: agenda de segunda a domingo ── */
  function vistaSemana() {
    const lista = tecnicosVisiveis();
    if (!lista.length) return vazio();
    const cols = diasSemanaVista().map(dt => {
      const a = dt.getFullYear(), m = dt.getMonth(), d = dt.getDate();
      const ehHoje = a === hoje.getFullYear() && m === hoje.getMonth() && d === hoje.getDate();
      const trab = [], aus = [];
      lista.forEach(t => {
        const cel = celEm(t.id, a, m, d), tp = cel && TIPO[cel.c];
        if (!tp) return;
        (tp.trab ? trab : aus).push({ t, cel, h: horario(cel, t) });
      });
      trab.sort((x, y) => (min(x.h.hi) ?? 0) - (min(y.h.hi) ?? 0) || x.t.nome.localeCompare(y.t.nome, 'pt-BR'));
      const card = ({ t, cel, h }) => {
        const ed = podeEditar(t.cf), jn = rotCel(cel), tp = TIPO[cel.c], ax = cel.ax || t.aux;
        const tag = ed ? 'button type="button"' : 'div', fim = ed ? 'button' : 'div';
        return `<${tag} class="esc-ag-item esc-c-${cel.c}${h ? '' : ' esc-ag-aus'}" ${ed ? `data-esc="dia-ed" data-id="${esc(t.id)}" data-a="${a}" data-m="${m}" data-d="${d}"` : ''}>
          <span class="esc-ag-hora">${h ? `${h.hi}–${h.hf}` : tp.nome}</span>
          <b>${esc(t.nome)}</b>
          <small>${esc(t.cf)}${h && ax ? (ehSolo(ax) ? ' · técnico solo' : ' ↳ ' + esc(ax)) : ''}</small>
          ${empRot(cel) ? `<span class="esc-emp-tag">↗ ${esc(empRot(cel))}</span>` : ''}
          ${jn ? `<span class="esc-ag-just">${esc(jn)}</span>` : ''}
        </${fim}>`;
      };
      return `<section class="esc-ag-col${ehHoje ? ' esc-ag-hoje' : ''}${dt.getDay() === 0 || dt.getDay() === 6 ? ' esc-fds' : ''}" aria-label="${SEM_LONGO[dt.getDay()]} ${d}">
        <header><button type="button" class="esc-ag-dia" data-esc="irdia" data-a="${a}" data-m="${m}" data-d="${d}" title="Abrir o dia"><span>${SEM_LONGO[dt.getDay()].slice(0, 3)}</span><b>${d}</b>${d === 1 ? `<span>${MESES[m].slice(0, 3)}</span>` : ''}</button><small>${trab.length} trab.</small></header>
        <div class="esc-ag-lista">${trab.map(card).join('') || '<p class="esc-nada">—</p>'}${aus.length ? `<div class="esc-ag-sep">Folga / ausência</div>${aus.map(card).join('')}` : ''}</div>
      </section>`;
    }).join('');
    return `<div class="esc-agenda">${cols}</div>`;
  }

  /* v270 — Semana no celular: técnicos nas linhas e os 7 dias nas colunas (3 dias à vista),
     rolando da direita para a esquerda. No computador continua a agenda em colunas. */
  const ehCel = () => window.matchMedia('(max-width: 760px)').matches;
  function vistaSemanaGrade() {
    const lista = ordenarPorTurno(tecnicosVisiveis());
    if (!lista.length) return vazio();
    const dias = diasSemanaVista();
    const ehH = dt => dt.getFullYear() === hoje.getFullYear() && dt.getMonth() === hoje.getMonth() && dt.getDate() === hoje.getDate();
    const th = `<th class="esc-th-nome" scope="col">Técnico</th>` + dias.map(dt => {
      const w = dt.getDay(), fer = feriado(dt.getFullYear(), dt.getMonth(), dt.getDate());
      return `<th scope="col" class="esc-th-d esc-th-sem${w === 0 || w === 6 ? ' esc-fds' : ''}${fer ? ' esc-fer' : ''}${ehH(dt) ? ' esc-hoje-col' : ''}" title="${esc(SEM_LONGO[w] + (fer ? ' · feriado: ' + fer : ''))}"><span>${SEM_LONGO[w].slice(0, 3)}</span>${dt.getDate()}${dt.getDate() === 1 ? '/' + pad(dt.getMonth() + 1) : ''}</th>`;
    }).join('');
    const linhas = lista.map(t => {
      const ed = podeEditar(t.cf);
      const tds = dias.map(dt => {
        const a = dt.getFullYear(), m = dt.getMonth(), d = dt.getDate(), w = dt.getDay();
        const cel = celEm(t.id, a, m, d), tp = cel && TIPO[cel.c], hr = tp ? horario(cel, t) : null;
        const txt = tp ? `<b>${tp.curto}</b><small>${hr ? `${hr.hi}–${hr.hf}` : esc(tp.nome)}</small>` : '<small>—</small>';
        const rot = `${t.nome}, ${SEM_LONGO[w]} ${d}: ${tp ? tp.nome + (hr ? ` ${hr.hi} às ${hr.hf}` : '') : 'sem marcação'}`;
        const cls = `esc-sc${w === 0 || w === 6 ? ' esc-fds' : ''}${ehH(dt) ? ' esc-hoje-col' : ''}${tp ? ' esc-c-' + tp.c : ''}`;
        return ed
          ? `<td class="${cls}"><button type="button" class="esc-sc-btn" data-esc="dia-ed" data-id="${esc(t.id)}" data-a="${a}" data-m="${m}" data-d="${d}" aria-label="${esc(rot)}">${txt}</button></td>`
          : `<td class="${cls}"><span class="esc-sc-btn" aria-label="${esc(rot)}">${txt}</span></td>`;
      }).join('');
      const c = getTurnoTec(t.id);
      return `<tr><th scope="row" class="esc-nome"><button type="button" class="esc-tec" data-esc="tec" data-id="${esc(t.id)}">
        <span class="esc-tec-n">${c ? `<b class="esc-badge-turno-hd esc-c-${c}">${c}</b>` : ''}${esc(t.nome)}</span><span class="esc-tec-a">${esc(t.cf)}${t.aux ? ' ↳ ' + esc(t.aux) : ''}</span></button></th>${tds}</tr>`;
    }).join('');
    return `<div class="esc-tabela-wrap esc-sem-grade"><table class="esc-tabela" aria-label="Escala da semana"><thead><tr>${th}</tr></thead><tbody>${linhas}</tbody></table></div>`;
  }

  function vistaAno() {
    const lista = tecnicosVisiveis();
    if (!lista.length) return vazio();
    let th = `<th class="esc-th-nome" scope="col">Técnico</th>` + MESES.map((m, i) => `<th scope="col"><button type="button" class="esc-mes-link" data-esc="irmes" data-m="${i}">${m.slice(0, 3)}</button></th>`).join('') + `<th scope="col">Ano</th>`;
    let corpo = '';
    const gruposAno = E.agrupar === 'gestor'
      ? porGestorCf(lista).map(g => ({ titulo: `${g.gNome} · ${g.cf}`, sub: nomeCf(g.cf), ts: g.ts }))
      : [...porCf(lista).entries()].map(([cf, ts]) => ({ titulo: cf, sub: nomeCf(cf), ts }));
    gruposAno.forEach(grp => {
      corpo += `<tr class="esc-grupo"><th colspan="14" scope="rowgroup"><span class="esc-grupo-rot"><b>${esc(grp.titulo)}</b> ${esc(grp.sub)}</span></th></tr>`;
      ordenarPorTurno(grp.ts).forEach(t => {
        let totT = 0, totF = 0, totFE = 0;
        const cels = MESES.map((_, i) => {
          const row = (E.meses[chaveMes(E.ano, i)] || {})[t.id] || {};
          let tr = 0, f = 0, fe = 0, a = 0;
          Object.values(row).forEach(cel => { const tp = TIPO[cel.c]; if (!tp) return; if (tp.trab) tr++; else if (cel.c === 'FE') fe++; else if (cel.c === 'A') a++; else f++; });
          totT += tr; totF += f; totFE += fe;
          const nd = diasNoMes(E.ano, i), w = v => (v / nd * 100).toFixed(1) + '%';
          const tit = `${MESES[i]}: ${tr} trabalho, ${f} folga, ${fe} férias, ${a} atestado`;
          return `<td class="esc-ano-cel" title="${tit}">${tr + f + fe + a ? `<span class="esc-barra-mes" aria-hidden="true"><i class="esc-bt" style="width:${w(tr)}"></i><i class="esc-bf" style="width:${w(f)}"></i><i class="esc-bfe" style="width:${w(fe)}"></i><i class="esc-ba" style="width:${w(a)}"></i></span><small>${tr} trab. · ${f} folga${fe ? ` · ${fe} férias` : ''}</small>` : '<small class="esc-ano-vazio">—</small>'}<span class="sr-only">${tit}</span></td>`;
        }).join('');
        const gn = gestorLinha(t);
        corpo += `<tr><th scope="row" class="esc-nome"><button type="button" class="esc-tec" data-esc="tec" data-id="${esc(t.id)}"><span class="esc-tec-n">${esc(t.nome)}</span><span class="esc-tec-a">${E.agrupar !== 'gestor' && gn ? esc(gn) + (t.aux ? ' · ' : '') : ''}${t.aux ? '↳ ' + esc(t.aux) : ''}</span></button></th>${cels}<td class="esc-tot"><b>${totT}</b> trab.<br><small>${totF} F · ${totFE} FÉ</small></td></tr>`;
      });
    });
    return `<div class="esc-tabela-wrap"><table class="esc-tabela esc-tabela-ano" aria-label="Resumo do ano ${E.ano}"><thead><tr>${th}</tr></thead><tbody>${corpo}</tbody></table></div>`;
  }

  function vazio() {
    const temAlgum = Object.values(E.tec).some(t => t.ativo);
    const edita = areasEditaveis().length > 0;
    return `<div class="esc-vazio">
      <i data-lucide="users"></i>
      <p>${temAlgum ? 'Nenhum técnico neste filtro.' : 'Ainda não há técnicos na escala.'}</p>
      ${edita && !temAlgum ? `<button type="button" class="esc-btn-novo" data-esc="novo"><i data-lucide="user-plus"></i>Cadastrar o primeiro técnico</button>` : ''}
    </div>`;
  }

  function desenhar() {
    const ov = document.getElementById('escala-modal');
    if (!ov || !ov.classList.contains('active')) return;
    titulo();
    const corpo = ov.querySelector('.esc-corpo');
    /* v270: só guarda a rolagem se a visão for a mesma (trocar Mês → Semana volta para hoje) */
    const chaveVista = E.vista === 'semana' ? 'semana|' + semChave() : E.vista + '|' + E.ano + '|' + E.mes;
    const mesmaVista = E._vistaDesenhada === chaveVista; E._vistaDesenhada = chaveVista;
    const sx = mesmaVista ? corpo.querySelector('.esc-tabela-wrap, .esc-agenda') : null, scrollX = sx ? sx.scrollLeft : null, scrollY = sx ? sx.scrollTop : null;
    const foco = corpo.contains(document.activeElement) ? seletorFoco(document.activeElement) : null;
    let conteudo = '';
    if (_escReact()) { /* v295: as grades vêm do React (_escGrades) */ }
    else if (E.carregando) conteudo = `<div class="esc-vazio"><div class="esc-spin" aria-hidden="true"></div><p>Carregando a escala…</p></div>`;
    else if (E.erro) conteudo = `<div class="esc-vazio esc-erro"><i data-lucide="cloud-off"></i><p>${esc(E.erro)}</p><button type="button" class="esc-hoje" data-esc="recarregar">Tentar de novo</button></div>`;
    else conteudo = E.vista === 'ano' ? vistaAno() : E.vista === 'dia' ? vistaDia() : E.vista === 'semana' ? (ehCel() ? vistaSemanaGrade() : vistaSemana()) : vistaMes();
    if (_escReact()) {   /* v294 (parte 10): barra e paleta pelo React; as grades seguem em HTML */
      const h = _escCorpoReact(corpo);
      window.SirReact.montarEscala({ barra: h.barra, paleta: h.paleta }, {
        barra: _escPropsBarra(),
        paleta: { mostrar: !(E.carregando || E.erro) && E.vista === 'mes' && areasEditaveis().length > 0 && !!(E.pincelAberto || E.pincel), tipos: TIPOS_ATIVOS, pincel: E.pincel },
      });
      h.barra.querySelector('details.esc-exp')?.removeAttribute('open');   /* como antes: redesenhar fecha o menu Exportar */
      _escGrades(h.conteudo);   /* v295 (parte 10b): grades (mês, dia, semana, ano) pelo React */
    } else {
      corpo.innerHTML = cabecalho() + (E.carregando || E.erro ? '' : paleta()) + `<div class="esc-conteudo">${conteudo}</div>`;
      const sel = corpo.querySelector('[data-esc="filtro"]'); if (sel) sel.value = E.filtro;
      const selG = corpo.querySelector('[data-esc="filtro-gestor"]');
      if (selG) {
        if (![...selG.options].some(o => o.value === E.filtroGestor)) E.filtroGestor = 'todos';
        selG.value = E.filtroGestor;
      }
    }
    if (E.legendaAberta) {
      const pop = ov.querySelector('#esc-leg-pop');
      if (pop) pop.innerHTML = legendaCompleta();
    }
    const nx = corpo.querySelector('.esc-tabela-wrap, .esc-agenda');
    if (nx && scrollX !== null) { if (nx.scrollLeft !== scrollX) nx.scrollLeft = scrollX; if (nx.scrollTop !== scrollY) nx.scrollTop = scrollY; }
    else if (nx && E.vista === 'semana' && E.semRef) {   /* recarregou no meio do arrasto: volta ao dia que estava à vista */
      const cs = semColunas(nx); if (cs.length > 1) nx.scrollLeft = E.semRef * (cs[1].offsetLeft - cs[0].offsetLeft);
    }
    else if (nx && (E.vista === 'mes' || E.vista === 'semana') && !E.ultCel) {   /* abre com o dia de hoje à vista */
      const h = nx.querySelector('th.esc-hoje-col'), nome = nx.querySelector('thead .esc-th-nome');
      if (h) nx.scrollLeft = Math.max(0, h.offsetLeft - (nome ? nome.offsetWidth : 0) - (E.vista === 'mes' ? h.offsetWidth : 0));
    } else if (E.vista === 'dia') {                   /* linha do tempo: começa perto do 1º início (ou de agora) */
      const tl = corpo.querySelector('.esc-tl');
      if (tl && tl.scrollWidth > tl.clientWidth + 4) {
        const barras = [...tl.querySelectorAll('.esc-tl-barra')], quem = tl.querySelector('.esc-tl-quem');
        const x0 = Math.min(...barras.map(b => b.offsetLeft));
        if (isFinite(x0)) tl.scrollLeft = Math.max(0, x0 - 24);
      }
    } else if (nx && E.vista === 'ano' && E.ano === hoje.getFullYear()) {   /* e o mês atual, no ano */
      const h = nx.querySelectorAll('thead th')[hoje.getMonth() + 1], nome = nx.querySelector('thead .esc-th-nome');
      if (h) nx.scrollLeft = Math.max(0, h.offsetLeft - (nome ? nome.offsetWidth : 0) - h.offsetWidth);
    }
    if (nx && E.vista === 'semana' && E.semRef === null) {   /* semInicio zera semRef quando a semana recomeça */
      if (nx.matches('.esc-agenda')) {   /* agenda: começa na segunda; em tela estreita, com hoje à vista */
        const h = nx.querySelector('.esc-ag-hoje');
        nx.scrollLeft = h && h.offsetLeft + h.offsetWidth - nx.offsetLeft > nx.clientWidth ? h.offsetLeft - nx.offsetLeft : 0;
      }
      E.semRef = semPrimeira(nx);
    }
    if (typeof lucide !== 'undefined') lucide.createIcons({ nodes: Array.from(corpo.querySelectorAll('[data-lucide]')) });
    /* grade: uma célula entra no Tab (a última usada ou a primeira); as outras pelas setas */
    const cels = _escReact() ? [] : corpo.querySelectorAll('td.esc-cel.esc-ed');   /* v295: no React, a grade já sai com o tabIndex certo */
    if (cels.length) {
      const ult = E.ultCel && corpo.querySelector(`td.esc-cel.esc-ed[data-id="${CSS.escape(E.ultCel[0])}"][data-d="${E.ultCel[1]}"]`);
      (ult || cels[0]).tabIndex = 0;
    }
    if (foco) { const el = corpo.querySelector(foco); if (el) el.focus({ preventScroll: true }); }
  }
  /* v367: arrastar a semana para o lado */
  const semColunas = nx => nx.querySelectorAll(nx.matches('.esc-agenda') ? ':scope > .esc-ag-col' : 'thead th.esc-th-sem');
  function semPrimeira(nx) {   /* posição do 1º dia inteiro à vista */
    const cs = semColunas(nx); if (cs.length < 2) return 0;
    return Math.max(0, Math.min(cs.length - 1, Math.round(nx.scrollLeft / (cs[1].offsetLeft - cs[0].offsetLeft))));
  }
  function semEncaixar(nx) {   /* ao soltar: encosta no começo do dia mais perto */
    const cs = semColunas(nx); if (cs.length < 2) return;
    const calmo = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    nx.scrollTo({ left: semPrimeira(nx) * (cs[1].offsetLeft - cs[0].offsetLeft), behavior: calmo ? 'auto' : 'smooth' });
  }
  function semRolou(nx) {
    if (E.vista !== 'semana' || E.carregando || !nx.isConnected || nx.closest('.esc-dlg')) return;
    const p = semPrimeira(nx), cs = semColunas(nx);
    let mudou = false;
    if (p !== E.semRef && cs.length) {
      E.semRef = p; E.semTit = maisDias(semInicio(), p);
      /* dia em foco: hoje, se estiver à vista; senão o 1º dia da tela (é ele que "Dia", "Mês" e "Exportar" usam) */
      const n = Math.round((new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate()) - E.semTit) / 86400000);
      const f = n >= 0 && n < 7 ? maisDias(E.semTit, n) : E.semTit;
      E.ano = f.getFullYear(); E.mes = f.getMonth(); E.dia = f.getDate(); E.semFoco = focoKey();
      mudou = true;
    }
    if (nx.scrollLeft + nx.clientWidth * 1.6 > nx.scrollWidth && E.semMais < SEM_MAX) { E.semMais = Math.min(SEM_MAX, E.semMais + SEM_PASSO); mudou = true; }
    if (!mudou) return;
    desenhar();
    if (diasSemanaVista().some(d => !E.mesesOk.has(chaveMes(d.getFullYear(), d.getMonth())))) carregar(true);
  }
  function ligarArrastoSemana(ov) {
    ov.addEventListener('scroll', e => {
      const nx = e.target;
      if (E.vista !== 'semana' || !nx.matches || !nx.matches('.esc-agenda, .esc-sem-grade')) return;
      clearTimeout(E.tSem); E.tSem = setTimeout(() => semRolou(nx), 120);
    }, true);
    /* mouse: segurar e puxar (no toque e no touchpad o navegador já rola sozinho) */
    let g = null, barrar = false;
    ov.addEventListener('pointerdown', e => {
      barrar = false;
      const nx = e.pointerType === 'mouse' && e.button === 0 && e.target.closest('.esc-agenda, .esc-sem-grade');
      g = nx ? { nx, x: e.clientX, s: nx.scrollLeft, on: false } : null;
    });
    window.addEventListener('pointermove', e => {
      if (!g) return;
      if (!(e.buttons & 1)) { g.nx.classList.remove('esc-puxando'); g = null; return; }
      const dx = e.clientX - g.x;
      if (!g.on && Math.abs(dx) < 7) return;
      if (!g.on) { g.on = true; g.nx.classList.add('esc-puxando'); }
      g.nx.scrollLeft = g.s - dx; e.preventDefault();
    });
    window.addEventListener('pointerup', () => { if (g && g.on) { barrar = true; g.nx.classList.remove('esc-puxando'); clearTimeout(E.tSem); semEncaixar(g.nx); setTimeout(() => { barrar = false; }, 60); } g = null; });
    ov.addEventListener('click', e => { if (barrar) { barrar = false; e.stopPropagation(); e.preventDefault(); } }, true);   /* soltar não abre o dia */
    ov.addEventListener('dragstart', e => { if (g) e.preventDefault(); });
  }
  /* seletor estável para achar "o mesmo" controle depois de redesenhar */
  function seletorFoco(el) {
    if (!el || !el.closest) return null;
    const td = el.closest('td.esc-cel');
    if (td) return `td.esc-cel[data-id="${CSS.escape(td.dataset.id)}"][data-d="${td.dataset.d}"]`;
    const b = el.closest('[data-esc]');
    if (!b) return null;
    let q = `[data-esc="${CSS.escape(b.dataset.esc)}"]`;
    ['v', 'c', 'id', 'a', 'm', 'd'].forEach(k => { if (b.dataset[k] !== undefined) q += `[data-${k}="${CSS.escape(b.dataset[k])}"]`; });
    return q;
  }

  /* ── Cadastro do técnico ── */
  function editorTecnico(id, onSaved) {
    const t = id ? E.tec[id] : null;
    const ed = t ? podeEditar(t.cf) : true;
    const cfs = areasEditaveis();
    if (!t && !cfs.length) return;
    const dlg = document.createElement('div');
    dlg.className = 'esc-dlg-fundo';
    const cfLista = (t && !cfs.includes(t.cf) ? [t.cf] : []).concat(cfs);
    const cfAtual = (t && t.cf) || cfs[0] || '';
    const cfOpt = cfLista.map(cf => `<option value="${esc(cf)}"${cfAtual === cf ? ' selected' : ''}>${esc(cf)} · ${esc(nomeCf(cf))}</option>`).join('');
    const turnoAtual = t ? getTurnoTec(t.id) : '';
    const turnoOpt = [['', 'Sem turno'], ['M', 'Manhã (M)'], ['T', 'Tarde (T)'], ['N', 'Noite (N)'], ...(t && getTurnoTec(t.id) === 'P' ? [['P', 'Plantão (P)']] : [])]
      .map(([v, rot]) => `<option value="${v}"${turnoAtual === v ? ' selected' : ''}>${rot}</option>`).join('');
    const uAtual = usuario();
    const gEmailInit = t ? (t.gestorEmail || '') : (uAtual && uAtual.email) || '';
    const gNomeInit = t ? gestorNome(t) : ((uAtual && (uAtual.chamado || uAtual.nome)) || '');
    const gOpt = opcoesSelectGestor(cfAtual, gEmailInit, gNomeInit, { permitirOutro: true });
    const campo = (rot, nome, val, extra) => `<label class="esc-campo"><span>${rot}</span><input name="${nome}" value="${esc(val || '')}" ${ed ? '' : 'disabled'} ${extra || ''}></label>`;
    const campHora = (rot, nome, val) => `<label class="esc-campo"><span>${rot}</span><input type="time" name="${nome}" value="${esc(val || '')}" ${ed ? '' : 'disabled'}></label>`;
    if (_escReact()) window.SirReact.montarEscala({ janela: dlg }, { janela: { tipo: 'tecnico', t, ed, cfLista, cfAtual, nomeCf, turnoAtual, gOptHtml: gOpt } });   /* v298 (parte 10c) */
    else dlg.innerHTML = `<form class="esc-dlg esc-dlg-tec" novalidate role="dialog" aria-modal="true" aria-labelledby="esc-dlg-t">
      <h3 id="esc-dlg-t">${t ? (ed ? 'Editar técnico' : 'Técnico') : 'Novo técnico'}</h3>
      <fieldset class="esc-fs"><legend>Técnico</legend>
        ${campo('Nome', 'nome', t && t.nome, 'required maxlength="60" autocomplete="off"')}
        <div class="esc-2col">
          <label class="esc-campo"><span>Área (CF)</span><select name="cf" ${ed ? '' : 'disabled'}>${cfOpt}</select></label>
          <label class="esc-campo"><span>Turno padrão</span><select name="turno" ${ed ? '' : 'disabled'}>${turnoOpt}</select></label>
        </div>
        <label class="esc-campo"><span>Gestor responsável</span><select name="gestorSel" ${ed ? '' : 'disabled'}>${gOpt}</select></label>
        <label class="esc-campo esc-gestor-outro" hidden><span>Nome do gestor (avulso)</span><input name="gestorOutro" maxlength="60" autocomplete="off" placeholder="Digite o nome do gestor"></label>
        <div class="esc-2col">${campo('Matrícula', 'mat', t && t.mat, 'maxlength="20"')}${campo('Telefone', 'tel', t && t.tel, 'maxlength="20" inputmode="tel"')}</div>
      </fieldset>
      <fieldset class="esc-fs esc-fs-horario"><legend>Horário fixo do técnico</legend>
        <div class="esc-4col">
          ${campHora('Início', 'hi', t && t.hi)}
          ${campHora('Almoço de', 'ai', t && t.ai)}
          ${campHora('Almoço até', 'af', t && t.af)}
          ${campHora('Fim', 'hf', t && t.hf)}
        </div>
        <div class="esc-fs-rod">
          <p class="esc-dica" id="esc-tec-horas-txt" aria-live="polite"></p>
          ${ed ? `<button type="button" class="esc-mini-clear" data-a="limpar-horario" title="Excluir horário fixo (volta ao padrão do turno)">Limpar horário</button>` : ''}
        </div>
      </fieldset>
      <fieldset class="esc-fs"><legend>Auxiliar imediato</legend>
        ${campo('Nome do auxiliar', 'aux', t && t.aux, 'maxlength="60" autocomplete="off"')}
        ${campo('Telefone do auxiliar', 'auxTel', t && t.auxTel, 'maxlength="20" inputmode="tel"')}
        <div class="esc-fs-rod">
          <p class="esc-dica">O auxiliar acompanha os dias do técnico. Para trocar só num dia, clique no dia na visão Mês.</p>
          ${ed ? `<button type="button" class="esc-mini-clear" data-a="limpar-aux" title="Remover auxiliar deste técnico">Remover auxiliar</button>` : ''}
        </div>
      </fieldset>
      ${t && t.by ? `<p class="esc-dica">Última alteração: ${esc(t.by)}${t.at ? ' · ' + new Date(t.at).toLocaleDateString('pt-BR') : ''}</p>` : ''}
      <div class="esc-dlg-acoes">
        ${t && ed ? `<button type="button" class="esc-perigo" data-a="remover" title="Inativar técnico mantendo os dias já marcados">Tirar da escala</button><button type="button" class="esc-perigo esc-excluir" data-a="excluir" title="Excluir definitivamente o técnico e suas marcações">Excluir técnico</button>` : ''}
        <span class="esc-pal-esp"></span>
        <button type="button" data-a="cancelar">${ed ? 'Cancelar' : 'Fechar'}</button>
        ${ed ? `<button type="submit" class="esc-ok">Salvar</button>` : ''}
      </div></form>`;
    const formEl = dlg.querySelector('form');
    const selCf = formEl.cf, selG = formEl.gestorSel, wrapOutro = formEl.querySelector('.esc-gestor-outro');
    const txtHorTec = formEl.querySelector('#esc-tec-horas-txt');
    const btnLimparHor = formEl.querySelector('[data-a="limpar-horario"]');
    const btnLimparAux = formEl.querySelector('[data-a="limpar-aux"]');
    const atualizarHorarioTec = () => {
      const p = TURNO_PADRAO[formEl.turno ? formEl.turno.value : ''] || {};
      ['hi', 'ai', 'af', 'hf'].forEach(k => { if (formEl[k]) formEl[k].placeholder = p[k] || ''; });
      const hi = formEl.hi ? formEl.hi.value : '', hf = formEl.hf ? formEl.hf.value : '';
      const ai = formEl.ai ? formEl.ai.value : '', af = formEl.af ? formEl.af.value : '';
      if (btnLimparHor) btnLimparHor.disabled = !(hi || hf || ai || af);
      if (!txtHorTec) return;
      if (hi && hf) {
        const mTot = dur(hi, hf) - (ai && af ? dur(ai, af) : 0);
        txtHorTec.textContent = `Horário fixo: ${hi}–${hf} (${fmtH(mTot)}/dia)${min(hf) <= min(hi) ? ' · termina no dia seguinte' : ''} · vale para este mês e os próximos, salvo edição no dia.`;
      } else if (hi || hf || ai || af) {
        txtHorTec.textContent = 'Preencha início e fim (ou clique em Limpar horário para usar o padrão do turno).';
      } else {
        txtHorTec.textContent = 'Sem horário fixo: usa o padrão do turno em todos os meses (salvo edição no dia).';
      }
    };
    const atualizarAuxBtn = () => {
      if (!btnLimparAux) return;
      const a1 = formEl.aux ? formEl.aux.value.trim() : '';
      const a2 = formEl.auxTel ? formEl.auxTel.value.trim() : '';
      btnLimparAux.disabled = !(a1 || a2);
    };
    ['hi', 'ai', 'af', 'hf'].forEach(k => {
      if (formEl[k]) formEl[k].addEventListener('input', atualizarHorarioTec);
    });
    if (formEl.turno) formEl.turno.addEventListener('change', atualizarHorarioTec);
    ['aux', 'auxTel'].forEach(k => {
      if (formEl[k]) formEl[k].addEventListener('input', atualizarAuxBtn);
    });
    atualizarHorarioTec();
    atualizarAuxBtn();
    if (selG && wrapOutro) {
      selG.addEventListener('change', () => {
        wrapOutro.hidden = selG.value !== '__outro';
        if (!wrapOutro.hidden && formEl.gestorOutro) formEl.gestorOutro.focus();
      });
    }
    if (selCf && selG) {
      selCf.addEventListener('change', () => {
        const curVal = selG.value;
        const gRes = resolverGestorDeChave(curVal, formEl.gestorOutro ? formEl.gestorOutro.value : '');
        selG.innerHTML = opcoesSelectGestor(selCf.value, gRes.gestorEmail, gRes.gestor, { permitirOutro: true });
        if (curVal === '__outro') selG.value = '__outro';
      });
    }
    abrirDialogo(dlg, async (form, acao) => {
      if (acao === 'limpar-horario') {
        ['hi', 'ai', 'af', 'hf'].forEach(k => { if (form[k]) form[k].value = ''; });
        atualizarHorarioTec();
        toast('Horário fixo limpo — clique em Salvar para confirmar', 'info');
        return false;
      }
      if (acao === 'limpar-aux') {
        if (form.aux) form.aux.value = '';
        if (form.auxTel) form.auxTel.value = '';
        atualizarAuxBtn();
        toast('Auxiliar removido — clique em Salvar para confirmar', 'info');
        return false;
      }
      if (acao === 'remover') {
        if (!confirm(`Tirar ${t.nome} da escala? Os dias já marcados ficam guardados.`)) return false;
        const ok = await salvarTec({ ...t, ativo: false });
        if (ok && typeof onSaved === 'function') onSaved();
        return ok;
      }
      if (acao === 'excluir') {
        if (!confirm(`Excluir definitivamente ${t.nome}?\n\nIsso apagará o cadastro do técnico, seu auxiliar e todas as marcações da escala em todos os meses. Esta ação não pode ser desfeita.`)) return false;
        const ok = await excluirTec(t.id);
        if (ok && typeof onSaved === 'function') onSaved();
        return ok;
      }
      const f = new FormData(form);
      const dados = { id: t ? t.id : '', ativo: true };
      ['nome', 'cf', 'turno', 'mat', 'tel', 'aux', 'auxTel', 'hi', 'hf', 'ai', 'af'].forEach(k => dados[k] = String(f.get(k) || '').trim());
      if (!dados.nome) {
        form.nome.setAttribute('aria-invalid', 'true');
        let m = form.querySelector('.esc-erro-msg');
        if (!m) { m = document.createElement('p'); m.className = 'esc-erro-msg'; m.id = 'esc-erro-nome'; m.setAttribute('role', 'alert'); form.nome.closest('label').after(m); }
        m.textContent = 'Informe o nome do técnico.';
        form.nome.setAttribute('aria-describedby', 'esc-erro-nome');
        form.nome.focus(); return false;
      }
      if ((dados.hi && !dados.hf) || (!dados.hi && dados.hf)) {
        toast('Informe início e fim do horário fixo (ou clique em Limpar horário).', 'error');
        (!dados.hi ? form.hi : form.hf).focus();
        return false;
      }
      if ((dados.ai && !dados.af) || (!dados.ai && dados.af)) {
        toast('Informe início e fim do almoço completo (ou deixe ambos vazios).', 'error');
        (!dados.ai ? form.ai : form.af).focus();
        return false;
      }
      if ((dados.ai || dados.af) && (!dados.hi || !dados.hf)) {
        toast('Informe início e fim do expediente junto com o intervalo de almoço.', 'error');
        form.hi.focus();
        return false;
      }
      const gSel = String(f.get('gestorSel') || '');
      const gRes = resolverGestorDeChave(gSel, f.get('gestorOutro'));
      if (gSel === '__outro' && !gRes.gestor) {
        toast('Informe o nome do gestor ou escolha na lista.', 'error');
        form.gestorOutro?.focus();
        return false;
      }
      dados.gestor = gRes.gestor;
      dados.gestorEmail = gRes.gestorEmail;
      const ok = await salvarTec(dados);
      if (ok && typeof onSaved === 'function') onSaved();
      return ok;
    });
  }
  async function salvarTec(dados) {
    setStatus('Salvando…');
    try {
      const j = await api('tec', { tec: dados });
      E.tec[j.id] = j.tec; E.rev = j.rev || E.rev;
      setStatus('Salvo'); desenhar(); return true;
    } catch (e) { setStatus('Não foi salvo — tente de novo'); toast(msgErro(e), 'error'); return false; }
  }
  async function excluirTec(id) {
    setStatus('Excluindo…');
    try {
      const j = await api('tec-excluir', { id });
      if (j && j.tec) E.tec = j.tec;
      delete E.tec[id];
      E.rev = (j && j.rev) || E.rev;
      Object.keys(E.cache).forEach(k => { if (E.cache[k]) delete E.cache[k][id]; });
      E.pend.forEach((v, k) => { if (v && v.item && v.item.id === id) E.pend.delete(k); });
      setTurnoTec(id, '');
      const favs = escFavLoad();
      if (favs.includes(id)) {
        const novosFavs = favs.filter(x => x !== id);
        escFavSave(novosFavs);
        if (E.filtro === 'favs' && !novosFavs.length) E.filtro = 'todas';
      }
      setStatus('Excluído');
      desenhar();
      toast('Técnico excluído definitivamente', 'success');
      return true;
    } catch (e) {
      setStatus('Não foi salvo — tente de novo');
      toast(msgErro(e), 'error');
      return false;
    }
  }

  /* ── Gestão de equipes por Gestor + Transferência rápida (férias / substituição) ── */
  function gerenciadorEquipes(preset) {
    const cfsEd = areasEditaveis();
    if (!cfsEd.length) { toast('Você não tem áreas editáveis nesta escala.', 'error'); return; }
    const ov = document.getElementById('escala-modal');
    if (!ov) return;
    ov.querySelector('.esc-dlg-equipes-fundo')?.remove();

    const S = {
      cf: (preset && preset.cf) || (E.filtro.startsWith('cf:') && cfsEd.includes(E.filtro.slice(3)) ? E.filtro.slice(3) : ''),
      gestor: 'todos',
      busca: '',
      transfAberto: !!preset,
      selIds: new Set()
    };

    const dlg = document.createElement('div');
    dlg.className = 'esc-dlg-fundo esc-dlg-equipes-fundo';
    if (_escReact()) window.SirReact.montarEscala({ janela: dlg }, { janela: { tipo: 'equipes', transfAberto: S.transfAberto } });   /* v298 (parte 10c) */
    else dlg.innerHTML = `<div class="esc-dlg esc-dlg-equipes" role="dialog" aria-modal="true" aria-labelledby="esc-eq-tit">
      <div class="esc-eq-hd">
        <div>
          <h3 id="esc-eq-tit">Equipes e Cadastro por Gestor</h3>
          <p class="esc-eq-sub">Vincule técnicos já cadastrados a um gestor por área, edite cadastros ou transfira equipes em caso de férias.</p>
        </div>
        <button type="button" class="esc-eq-x" data-eq="fechar" aria-label="Fechar">&times;</button>
      </div>
      <div class="esc-eq-transf" id="esc-eq-transf" ${S.transfAberto ? '' : 'hidden'}>
        <div class="esc-eq-transf-tit"><i data-lucide="arrow-left-right"></i><span>Alternar / Transferir equipe (férias ou cobertura)</span></div>
        <div class="esc-eq-transf-grid">
          <label class="esc-campo"><span>Equipe de origem</span><select id="eq-tr-de"></select></label>
          <label class="esc-campo"><span>Área (CF)</span><select id="eq-tr-cf"></select></label>
          <label class="esc-campo"><span>Novo gestor responsável</span><select id="eq-tr-para"></select></label>
        </div>
        <div class="esc-eq-transf-acoes">
          <span class="esc-dica" id="eq-tr-resumo" aria-live="polite"></span>
          <span class="esc-pal-esp"></span>
          <button type="button" class="esc-link" data-eq="assumir-eu" title="Transferir a equipe selecionada para você">Assumir para mim</button>
          <button type="button" class="esc-ok esc-eq-tr-btn" data-eq="transferir">Transferir equipe</button>
        </div>
      </div>
      <div class="esc-eq-toolbar">
        <select id="eq-f-cf" class="esc-sel" aria-label="Filtrar por área (CF)"></select>
        <select id="eq-f-gestor" class="esc-sel" aria-label="Filtrar por gestor"></select>
        <input id="eq-f-busca" class="esc-busca" type="search" placeholder="Buscar técnico ou auxiliar" aria-label="Buscar técnico ou auxiliar">
        <button type="button" class="esc-link${S.transfAberto ? ' on' : ''}" data-eq="toggle-transf"><i data-lucide="arrow-left-right"></i><span>Transferir equipe</span></button>
        <button type="button" class="esc-btn-novo" data-eq="novo"><i data-lucide="user-plus"></i>Novo técnico</button>
      </div>
      <div class="esc-eq-bulk" id="esc-eq-bulk" hidden>
        <b id="eq-bulk-n">0 selecionado(s)</b>
        <select id="eq-bulk-para" class="esc-sel" aria-label="Gestor para os selecionados"></select>
        <button type="button" class="esc-ok esc-eq-bulk-btn" data-eq="vincular-sel">Vincular selecionados</button>
        <button type="button" class="esc-link" data-eq="limpar-sel">Limpar</button>
      </div>
      <div class="esc-eq-lista" id="esc-eq-lista"></div>
      <div class="esc-dlg-acoes">
        <span class="esc-dica" id="eq-rodape-info"></span>
        <span class="esc-pal-esp"></span>
        <button type="button" data-eq="fechar">Fechar</button>
      </div>
    </div>`;

    const volta = document.activeElement, voltaSel = seletorFoco(volta);
    ov.appendChild(dlg);

    const elDe = dlg.querySelector('#eq-tr-de');
    const elTrCf = dlg.querySelector('#eq-tr-cf');
    const elPara = dlg.querySelector('#eq-tr-para');
    const elTrResumo = dlg.querySelector('#eq-tr-resumo');
    const elTrBox = dlg.querySelector('#esc-eq-transf');
    const elBtnToggleTr = dlg.querySelector('[data-eq="toggle-transf"]');
    const elFCf = dlg.querySelector('#eq-f-cf');
    const elFG = dlg.querySelector('#eq-f-gestor');
    const elBusca = dlg.querySelector('#eq-f-busca');
    const elBulk = dlg.querySelector('#esc-eq-bulk');
    const elBulkN = dlg.querySelector('#eq-bulk-n');
    const elBulkPara = dlg.querySelector('#eq-bulk-para');
    const elLista = dlg.querySelector('#esc-eq-lista');
    const elInfo = dlg.querySelector('#eq-rodape-info');

    const fechar = () => {
      dlg.remove();
      const alvo = volta && document.contains(volta) ? volta : (voltaSel && ov.querySelector(voltaSel));
      if (alvo) alvo.focus({ preventScroll: true });
    };

    const editaveis = () => Object.values(E.tec)
      .filter(t => t && t.ativo && podeEditar(t.cf))
      .sort((a, b) => a.cf.localeCompare(b.cf) || (gestorNome(a) || 'zzz').localeCompare(gestorNome(b) || 'zzz', 'pt-BR') || a.nome.localeCompare(b.nome, 'pt-BR'));

    function contarOrigem(origKey, cfLim) {
      return editaveis().filter(t => {
        if (cfLim && t.cf !== cfLim) return false;
        const ch = gestorChave(t);
        return origKey === '__sem__' ? !ch : ch === origKey;
      });
    }

    function syncTransfResumo() {
      if (!elDe || !elTrCf || !elTrResumo) return;
      const alvos = contarOrigem(elDe.value, elTrCf.value);
      const btnTr = dlg.querySelector('[data-eq="transferir"]');
      if (btnTr) btnTr.disabled = !alvos.length;
      elTrResumo.textContent = alvos.length
        ? `${alvos.length} técnico${alvos.length > 1 ? 's' : ''} serão atualizados nesta transferência.`
        : 'Nenhum técnico encontrado nesta origem/área.';
    }

    function syncBulk() {
      const ativos = new Set(editaveis().map(t => t.id));
      [...S.selIds].forEach(id => { if (!ativos.has(id)) S.selIds.delete(id); });
      const n = S.selIds.size;
      elBulk.hidden = !n;
      elBulkN.textContent = `${n} selecionado${n > 1 ? 's' : ''}`;
    }

    function renderEq(keepTransf) {
      const todosEd = editaveis();
      /* Preenche selects de filtro e transferência preservando seleção */
      elFCf.innerHTML = `<option value="">Todas editáveis (${cfsEd.length} CFs)</option>` +
        cfsEd.map(cf => `<option value="${esc(cf)}">${esc(cf)} · ${esc(nomeCf(cf))}</option>`).join('');
      elFCf.value = S.cf;

      const origGestores = new Map();
      let semN = 0;
      todosEd.forEach(t => {
        const ch = gestorChave(t);
        if (!ch) semN++;
        else origGestores.set(ch, { ch, nome: gestorNome(t), n: (origGestores.get(ch)?.n || 0) + 1 });
      });

      elFG.innerHTML = `<option value="todos">Todos os gestores</option><option value="meu">★ Minha equipe</option><option value="sem">Sem gestor vinculado (${semN})</option>` +
        [...origGestores.values()].sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'))
          .map(g => `<option value="${esc(g.ch)}">${esc(g.nome)} (${g.n})</option>`).join('');
      if ([...elFG.options].some(o => o.value === S.gestor)) elFG.value = S.gestor;
      else S.gestor = 'todos';

      const prevDe = keepTransf ? elDe.value : (preset ? (preset.deChave || '__sem__') : '');
      const prevTrCf = keepTransf ? elTrCf.value : ((preset && preset.cf) || S.cf || '');
      const prevPara = keepTransf ? elPara.value : meuGestorChave();

      elDe.innerHTML = `<option value="__sem__">Sem gestor vinculado (${semN})</option>` +
        [...origGestores.values()].sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'))
          .map(g => `<option value="${esc(g.ch)}">${esc(g.nome)} (${g.n})</option>`).join('');
      if (prevDe && [...elDe.options].some(o => o.value === prevDe)) elDe.value = prevDe;
      else if (origGestores.size && !semN) elDe.value = [...origGestores.values()][0].ch;

      elTrCf.innerHTML = `<option value="">Todas as áreas editáveis</option>` +
        cfsEd.map(cf => `<option value="${esc(cf)}">${esc(cf)} · ${esc(nomeCf(cf))}</option>`).join('');
      if ([...elTrCf.options].some(o => o.value === prevTrCf)) elTrCf.value = prevTrCf;

      const myRes = resolverGestorDeChave(prevPara, '');
      elPara.innerHTML = opcoesSelectGestor(elTrCf.value, myRes.gestorEmail, myRes.gestor, { permitirOutro: false });
      const prevBulkPara = elBulkPara.value || meuGestorChave();
      const bRes = resolverGestorDeChave(prevBulkPara, '');
      elBulkPara.innerHTML = opcoesSelectGestor(S.cf, bRes.gestorEmail, bRes.gestor, { permitirOutro: false });

      syncTransfResumo();

      const q = normTxt(S.busca);
      const filtrados = todosEd.filter(t => {
        if (S.cf && t.cf !== S.cf) return false;
        if (S.gestor === 'meu' && !ehMeuTecnico(t)) return false;
        if (S.gestor === 'sem' && gestorChave(t)) return false;
        if (S.gestor !== 'todos' && S.gestor !== 'meu' && S.gestor !== 'sem' && gestorChave(t) !== S.gestor) return false;
        if (q && !normTxt(`${t.nome} ${t.aux} ${t.mat} ${t.cf} ${gestorNome(t)}`).includes(q)) return false;
        return true;
      });

      const grpCf = porCf(filtrados);
      if (!filtrados.length) {
        elLista.innerHTML = `<div class="esc-vazio"><p>Nenhum técnico editável encontrado com esses filtros.</p></div>`;
      } else {
        let html = '';
        grpCf.forEach((ts, cf) => {
          const allChk = ts.every(t => S.selIds.has(t.id));
          const semCf = ts.filter(t => !gestorChave(t)).length;
          html += `<div class="esc-eq-cf-grp">
            <label class="esc-eq-cf-hd">
              <input type="checkbox" data-eq-cf="${esc(cf)}" ${allChk ? 'checked' : ''}>
              <b>${esc(cf)} · ${esc(nomeCf(cf))}</b>
              <span>${ts.length} técnico${ts.length > 1 ? 's' : ''}${semCf ? ` · <em>${semCf} sem gestor</em>` : ''}</span>
            </label>
            <div class="esc-eq-rows">${ts.map(t => {
              const gn = gestorNome(t), tr = getTurnoTec(t.id);
              const meta = [t.mat ? 'Mat. ' + t.mat : '', (t.hi && t.hf) ? 'Fixo ' + t.hi + '–' + t.hf : '', t.aux ? 'Aux: ' + t.aux : ''].filter(Boolean).join(' · ');
              return `<div class="esc-eq-row">
                <label class="esc-eq-chk"><input type="checkbox" data-eq-id="${esc(t.id)}" ${S.selIds.has(t.id) ? 'checked' : ''}>
                  <span class="esc-eq-nome"><b>${esc(t.nome)}</b>${tr ? `<i class="esc-badge-turno esc-c-${tr}">${tr}</i>` : ''}${meta ? `<small>${esc(meta)}</small>` : ''}</span>
                </label>
                <span class="esc-eq-gpill${gn ? '' : ' is-sem'}">${gn ? esc(gn) : 'Sem gestor'}</span>
                <button type="button" class="esc-link esc-eq-ed-btn" data-eq="editar" data-id="${esc(t.id)}">Editar</button>
              </div>`;
            }).join('')}</div>
          </div>`;
        });
        elLista.innerHTML = html;
      }

      elInfo.textContent = `${filtrados.length} de ${todosEd.length} técnico(s) editável(is) · ${semN} sem gestor`;
      syncBulk();
      if (typeof lucide !== 'undefined') lucide.createIcons({ nodes: Array.from(dlg.querySelectorAll('[data-lucide]')) });
    }

    async function aplicarLoteGestor(payload, msgSucesso) {
      setStatus('Salvando…');
      try {
        const j = await api('tec-gestor', payload);
        if (j && j.tec) E.tec = j.tec;
        E.rev = (j && j.rev) || E.rev;
        setStatus('Salvo');
        desenhar();
        if (j && j.negados) toast(`${j.negados} técnico(s) fora das suas áreas não foram alterados`, 'error');
        toast(msgSucesso(j ? j.feitos : 0), 'success');
        S.selIds.clear();
        renderEq(true);
      } catch (e) {
        setStatus('Não foi salvo — tente de novo');
        toast(msgErro(e), 'error');
      }
    }

    dlg.addEventListener('mousedown', e => { if (e.target === dlg) fechar(); });
    dlg.addEventListener('keydown', e => { if (e.key === 'Escape') { e.stopPropagation(); fechar(); } });
    dlg.addEventListener('change', e => {
      if (e.target === elFCf) { S.cf = elFCf.value; renderEq(true); return; }
      if (e.target === elFG) { S.gestor = elFG.value; renderEq(true); return; }
      if (e.target === elDe || e.target === elTrCf) { syncTransfResumo(); return; }
      const id = e.target.dataset && e.target.dataset.eqId;
      if (id) {
        if (e.target.checked) S.selIds.add(id); else S.selIds.delete(id);
        syncBulk();
        const cfGrp = e.target.closest('.esc-eq-cf-grp');
        const cfChk = cfGrp && cfGrp.querySelector('[data-eq-cf]');
        if (cfChk) {
          const allBox = [...cfGrp.querySelectorAll('[data-eq-id]')];
          cfChk.checked = allBox.length > 0 && allBox.every(x => x.checked);
        }
        return;
      }
      const cfSel = e.target.dataset && e.target.dataset.eqCf;
      if (cfSel) {
        const cfGrp = e.target.closest('.esc-eq-cf-grp');
        if (cfGrp) cfGrp.querySelectorAll('[data-eq-id]').forEach(x => {
          x.checked = e.target.checked;
          if (e.target.checked) S.selIds.add(x.dataset.eqId); else S.selIds.delete(x.dataset.eqId);
        });
        syncBulk();
      }
    });
    elBusca.addEventListener('input', () => { S.busca = elBusca.value; clearTimeout(elBusca._t); elBusca._t = setTimeout(() => renderEq(true), 180); });   /* v273: na BACKUP espera parar de digitar */
    dlg.addEventListener('click', e => {
      const b = e.target.closest('[data-eq]');
      if (!b) return;
      const a = b.dataset.eq;
      if (a === 'fechar') { fechar(); return; }
      if (a === 'toggle-transf') {
        S.transfAberto = !S.transfAberto;
        elTrBox.hidden = !S.transfAberto;
        elBtnToggleTr.classList.toggle('on', S.transfAberto);
        return;
      }
      if (a === 'novo') { editorTecnico(null, () => renderEq(true)); return; }
      if (a === 'editar') { editorTecnico(b.dataset.id, () => renderEq(true)); return; }
      if (a === 'limpar-sel') { S.selIds.clear(); renderEq(true); return; }
      if (a === 'assumir-eu') {
        const mCh = meuGestorChave();
        if (mCh && [...elPara.options].some(o => o.value === mCh)) elPara.value = mCh;
        return;
      }
      if (a === 'vincular-sel') {
        const ids = [...S.selIds];
        if (!ids.length) return;
        const gRes = resolverGestorDeChave(elBulkPara.value, '');
        const lbl = gRes.gestor || 'Sem gestor vinculado';
        aplicarLoteGestor({ ids, gestor: gRes.gestor, gestorEmail: gRes.gestorEmail },
          n => `${n} técnico${n === 1 ? '' : 's'} vinculado${n === 1 ? '' : 's'} a ${lbl}.`);
        return;
      }
      if (a === 'transferir') {
        const deVal = elDe.value, cfVal = elTrCf.value;
        const alvos = contarOrigem(deVal, cfVal);
        if (!alvos.length) { toast('Nenhum técnico encontrado nesta origem/área.', 'info'); return; }
        const gPara = resolverGestorDeChave(elPara.value, '');
        const lblPara = gPara.gestor || 'Sem gestor vinculado';
        const lblDe = elDe.options[elDe.selectedIndex]?.textContent || '';
        if (deVal === elPara.value && deVal !== '__sem__') { toast('Escolha um gestor de destino diferente da origem.', 'info'); return; }
        if (!confirm(`Transferir ${alvos.length} técnico(s) de "${lblDe}" para "${lblPara}"${cfVal ? ` na área ${cfVal}` : ''}?`)) return;
        const payload = { gestor: gPara.gestor, gestorEmail: gPara.gestorEmail, cf: cfVal };
        if (deVal === '__sem__') payload.deSemGestor = true;
        else if (deVal.startsWith('e:')) payload.deGestorEmail = deVal.slice(2);
        else if (deVal.startsWith('n:')) payload.deGestor = deVal.slice(2);
        aplicarLoteGestor(payload, n => `${n} técnico${n === 1 ? '' : 's'} transferido${n === 1 ? '' : 's'} para ${lblPara}.`);
      }
    });

    renderEq(false);
    elBusca.focus();
  }

  /* v368: um botão só; abre a lista de áreas e o toque na área já salva (vale o "Repetir até" da janela) */
  function botaoEmp(t, cel) {
    const x = empCel(cel), g = destinosEmp(t.cf);
    return `<details class="esc-emp-box${x ? ' on' : ''}"><summary><i data-lucide="arrow-left-right"></i>${x ? `Emprestado: ${esc(nomeArea(x.para))}` : 'Emprestar'}</summary>
        <div class="esc-emp-menu" role="group" aria-label="Emprestar para qual área">${x ? `<button type="button" class="esc-emp-volta" data-a="emp:">Devolver para ${esc(nomeArea(t.cf))}</button>` : ''}${[...g.perto, ...g.outras].map(c => `<button type="button" data-a="emp:${esc(c.c)}" aria-pressed="${!!x && x.para === c.c}">${esc(c.nome)}</button>`).join('')}</div></details>`;
  }

  /* ── Detalhe de um dia: tipo, horário (início, almoço, fim), justificativa, auxiliar ── */
  function editorDia(id, a, m, d) {
    if (a === undefined) { a = E.ano; m = E.mes; }
    const t = E.tec[id]; if (!t || !podeEditar(t.cf)) return;
    if (a === E.ano && m === E.mes) E.ultCel = [id, d];
    const cel = celEm(id, a, m, d);
    const w = new Date(a, m, d).getDay(), nd = diasNoMes(a, m);
    const hv = (f) => (cel && cel[f]) || '';
    const opJust = `<option value="">Nenhuma</option>` + justLista().map(x => `<option value="${esc(x.k)}"${cel && cel.j === x.k ? ' selected' : ''}>${esc(x.nome)}</option>`).join('')
      + `<option value="__nova">+ Nova classificação…</option>`;
    let ate = `<option value="${d}">Só neste dia</option>`;
    for (let x = d + 1; x <= nd; x++) ate += `<option value="${x}">Até o dia ${x} (${SEM_LONGO[new Date(a, m, x).getDay()].slice(0, 3)})</option>`;
    const dlg = document.createElement('div');
    dlg.className = 'esc-dlg-fundo';
    if (_escReact()) window.SirReact.montarEscala({ dia: dlg }, { dia: { x: _escDadosGrades(), t, a, m, d, cel } });   /* v297 (parte 10c-1) */
    else dlg.innerHTML = `<form class="esc-dlg esc-dlg-dia" novalidate role="dialog" aria-modal="true" aria-labelledby="esc-dlg-t">
      <div class="esc-dia-cab"><h3 id="esc-dlg-t">${esc(t.nome)} <small>${SEM_LONGO[w]}, ${d} de ${MESES[m].toLowerCase()} de ${a}</small></h3>${botaoEmp(t, cel)}</div>
      <div class="esc-opcoes" role="radiogroup" aria-label="Tipo do dia">
        ${TIPOS.filter(tp => !tp.antigo || (cel && cel.c === tp.c)).map(tp => `<label class="esc-chip esc-c-${tp.c}"><input type="radio" name="c" value="${tp.c}" ${cel && cel.c === tp.c && !ausCel(cel) ? 'checked' : ''}><b aria-hidden="true">${tp.curto}</b>${tp.nome}</label>`).join('')}
        <label class="esc-chip esc-c-AT"><input type="radio" name="c" value="AT" ${ausCel(cel) ? 'checked' : ''}><b aria-hidden="true">◷</b>Ausência temporária</label>
        <label class="esc-chip esc-c-X"><input type="radio" name="c" value="" ${cel ? '' : 'checked'}><b aria-hidden="true">—</b>Sem marcação</label>
      </div>
      <fieldset class="esc-fs esc-aus-campos" hidden><legend>Ausência temporária</legend>
        <div class="esc-aus-lin">
          <label class="esc-campo"><span>A partir de</span><input type="time" name="ausIni"></label>
          <div class="esc-campo"><span id="esc-aus-l">Duração</span><div class="esc-aus-passo" role="group" aria-labelledby="esc-aus-l">
            <button type="button" data-aus="-1" aria-label="Diminuir 1 hora">−</button><output id="esc-aus-h" aria-live="polite">1 hora</output><button type="button" data-aus="1" aria-label="Aumentar 1 hora">+</button></div></div>
        </div>
        <p class="esc-dica" id="esc-aus-txt" aria-live="polite"></p>
      </fieldset>
      <fieldset class="esc-fs esc-horas"><legend>Horário</legend>
        <div class="esc-4col">
          <label class="esc-campo"><span>Início</span><input type="time" name="hi" value="${hv('hi')}"></label>
          <label class="esc-campo"><span>Almoço de</span><input type="time" name="ai" value="${hv('ai')}"></label>
          <label class="esc-campo"><span>Almoço até</span><input type="time" name="af" value="${hv('af')}"></label>
          <label class="esc-campo"><span>Fim</span><input type="time" name="hf" value="${hv('hf')}"></label>
        </div>
        <div class="esc-fs-rod">
          <p class="esc-dica" id="esc-horas-txt" aria-live="polite"></p>
          <button type="button" class="esc-mini-clear" data-a="limpar-dia-hor" hidden>Voltar ao ${t.hi && t.hf ? 'horário fixo' : 'padrão do turno'}</button>
        </div>
      </fieldset>
      <div class="esc-2col">
        <label class="esc-campo"><span>Justificativa</span><select name="j">${opJust}</select></label>
        <label class="esc-campo"><span>Repetir até</span><select name="ate">${ate}</select></label>
      </div>
      <div class="esc-nova-just" hidden>
        <label class="esc-campo"><span>Nome da nova classificação</span><input name="jnova" maxlength="40" autocomplete="off" placeholder="Ex.: Licença, Curso externo…"></label>
        <button type="button" data-a="addjust">Adicionar</button>
      </div>
      <label class="esc-campo"><span>Observação</span><input name="ob" maxlength="140" value="${esc(obCel(cel))}" autocomplete="off" placeholder="Opcional"></label>
      <label class="esc-campo esc-campo-ax"><span>Auxiliar neste dia</span>
        <input name="ax" value="${esc(hv('ax'))}" placeholder="${esc(t.aux ? 'Vazio = ' + t.aux : 'Vazio = sem auxiliar')}" maxlength="60" autocomplete="off"></label>
      <fieldset class="esc-fs esc-falta"><legend>Notificar falta neste dia</legend>
        <div class="esc-falta-btns">
          <button type="button" class="esc-falta-btn" data-a="falta-tec" title="Marca o dia como ausência injustificada (ANJ)"><i data-lucide="user-x"></i>Falta do técnico</button>
          <button type="button" class="esc-falta-btn" data-a="falta-aux" title="O técnico trabalha sem auxiliar neste dia"><i data-lucide="user-minus"></i>Falta do auxiliar</button>
        </div>
        <p class="esc-dica">Registra o dia e avisa no celular os gestores da área. Falta do auxiliar: o cartão do técnico mostra "Técnico solo".</p>
      </fieldset>
      <div class="esc-dlg-acoes"><span class="esc-pal-esp"></span>
        <button type="button" data-a="cancelar">Cancelar</button><button type="submit" class="esc-ok">Salvar</button></div></form>`;
    const form = dlg.querySelector('form');
    const btnLimparDiaHor = form.querySelector('[data-a="limpar-dia-hor"]');
    /* campos de horário só para dias de trabalho; o fixo do técnico (ou padrão do turno) aparece como sugestão */
    const aus0 = ausCel(cel), ehHojeDia = a === hoje.getFullYear() && m === hoje.getMonth() && d === hoje.getDate();
    const baseTipo = () => (cel ? (TIPO[cel.c] && TIPO[cel.c].trab ? cel.c : '') : getTurnoTec(id) || 'M');   /* '' = folga, férias…: não há de onde se ausentar */
    let ausH = aus0 ? Math.max(1, Math.round(dur(aus0.ini, aus0.fim) / 60)) : 1;
    const agoraHM = () => { const n = new Date(); return `${pad(n.getHours())}:${pad(n.getMinutes())}`; };
    form.ausIni.value = aus0 ? aus0.ini : ehHojeDia ? agoraHM() : (horario({ ...(cel || {}), c: baseTipo() || 'M' }, t) || {}).hi || '08:00';
    const ausForm = () => { const i = min(form.ausIni.value); if (i === null) return null; const f = (i + ausH * 60) % 1440; return { ini: form.ausIni.value, fim: `${pad(Math.floor(f / 60))}:${pad(f % 60)}` }; };
    form.querySelector('.esc-aus-campos').addEventListener('click', e => {
      const b = e.target.closest('[data-aus]'); if (!b) return;
      ausH = Math.min(12, Math.max(1, ausH + +b.dataset.aus)); atualizar();
    });
    const atualizar = () => {
      const at = (form.querySelector('input[name=c]:checked') || {}).value === 'AT', x = at && ausForm();
      form.querySelector('.esc-aus-campos').hidden = !at;
      form.ate.closest('.esc-campo').hidden = at;   /* vale só neste dia */
      if (at) {
        form.querySelector('#esc-aus-h').textContent = ausH === 1 ? '1 hora' : ausH + ' horas';
        form.querySelector('[data-aus="-1"]').disabled = ausH <= 1; form.querySelector('[data-aus="1"]').disabled = ausH >= 12;
        form.querySelector('#esc-aus-txt').textContent = !baseTipo() ? `O dia está como ${TIPO[cel.c].nome}. A ausência temporária vale só em dia de trabalho.` : x ? `Fica indisponível das ${x.ini} às ${x.fim}${min(x.fim) <= min(x.ini) ? ' do dia seguinte' : ''} e volta sozinho para a escala.` : 'Informe a hora de início.';
      }
      const c = at ? (baseTipo() || 'F') : (form.querySelector('input[name=c]:checked') || {}).value || '';
      const trab = !!(TIPO[c] && TIPO[c].trab), p = TURNO_PADRAO[c] || {};
      const temFixo = !!(t.hi && t.hf), baseH = temFixo ? t : p;
      form.querySelector('.esc-horas').hidden = !trab || at;
      form.querySelector('.esc-campo-ax').hidden = !trab;
      form.querySelector('.esc-emp-box').hidden = !!c && !trab;   /* folga, férias, ausência: não empresta */
      ['hi', 'hf', 'ai', 'af'].forEach(f => { form[f].placeholder = baseH[f] || ''; });
      if (btnLimparDiaHor) btnLimparDiaHor.hidden = !(form.hi.value || form.hf.value || form.ai.value || form.af.value);
      if (trab) {
        const h = horario({ c, hi: form.hi.value, hf: form.hf.value, ai: form.ai.value, af: form.af.value }, t);
        const origTxt = (form.hi.value || form.hf.value)
          ? ' (editado só neste dia)'
          : (temFixo ? ' (horário fixo do técnico)' : ' (horário padrão do turno)');
        form.querySelector('#esc-horas-txt').textContent = h && h.min
          ? `Horas trabalhadas: ${fmtH(h.min)}${origTxt}${min(h.hf) <= min(h.hi) ? ' · termina no dia seguinte' : ''}`
          : 'Preencha início e fim.';
      }
    };
    form.addEventListener('change', e => {
      if (e.target.name === 'j') form.querySelector('.esc-nova-just').hidden = e.target.value !== '__nova';
      if (e.target.name === 'j' && e.target.value === '__nova') form.jnova.focus();
      atualizar();
    });
    form.addEventListener('input', atualizar);
    atualizar();
    /* lista de áreas: fecha ao clicar fora; Esc fecha só ela */
    const emp = form.querySelector('.esc-emp-box');
    form.addEventListener('click', e => { if (emp.open && !emp.contains(e.target)) emp.open = false; });
    form.addEventListener('keydown', e => { if (e.key === 'Escape' && emp.open) { e.stopPropagation(); emp.open = false; emp.querySelector('summary').focus(); } });
    abrirDialogo(dlg, async (fm, acao) => {
      if (acao === 'limpar-dia-hor') {
        ['hi', 'ai', 'af', 'hf'].forEach(k => { if (fm[k]) fm[k].value = ''; });
        atualizar();
        return false;
      }
      /* v250: avisa no celular os gestores da área (não trava o diálogo se o aviso falhar) */
      const avisarFaltaGestores = tipo => {
        api('falta', { tipo, cf: t.cf, nome: t.nome, gestorEmail: t.gestorEmail || '', dia: `${pad(d)}/${pad(m + 1)}/${a}` })
          .then(j => { if (j && j.avisados) toast(`Gestor${j.avisados > 1 ? 'es' : ''} da área avisado${j.avisados > 1 ? 's' : ''} no celular (${j.avisados})`, 'info'); })
          .catch(e => toast('Falta registrada, mas o aviso aos gestores não saiu: ' + msgErro(e), 'error'));
      };
      if (acao === 'falta-tec') {
        const ob = fm.ob.value.trim() || 'Falta do técnico';
        marcarEm(a, m, id, d, { c: 'ANJ', j: '', ob, ax: '' });
        desenhar();
        toast(`Falta de ${t.nome} registrada em ${pad(d)}/${pad(m + 1)}`, 'success');
        avisarFaltaGestores('tec');
        return true;
      }
      if (acao === 'falta-aux') {
        const atual = celEm(id, a, m, d);
        const c = atual && TIPO[atual.c] && TIPO[atual.c].trab ? atual.c : (getTurnoTec(id) || 'M');
        marcarEm(a, m, id, d, { c, ax: SOLO });
        desenhar();
        toast(`${t.nome}: técnico solo em ${pad(d)}/${pad(m + 1)} (falta do auxiliar)`, 'success');
        avisarFaltaGestores('aux');
        return true;
      }
      if (acao === 'addjust') {
        const nome = fm.jnova.value.trim();
        if (!nome) { fm.jnova.focus(); return false; }
        try {
          const j = await api('just', { nome });
          E.just = j.just || E.just;
          fm.j.innerHTML = `<option value="">Nenhuma</option>` + justLista().map(x => `<option value="${esc(x.k)}">${esc(x.nome)}</option>`).join('') + `<option value="__nova">+ Nova classificação…</option>`;
          fm.j.value = j.k; fm.jnova.value = ''; fm.querySelector('.esc-nova-just').hidden = true; fm.j.focus();
          toast(`Classificação "${nome}" criada para todos os gestores`, 'success');
        } catch (e) { toast(msgErro(e), 'error'); }
        return false;
      }
      /* v364: toque numa área (ou "Devolver"): salva o dia já com o empréstimo */
      const toque = /^emp:/.test(acao);
      if (toque && !fm.querySelector('input[name=c]:checked')?.value) {   /* dia sem marcação: entra no turno do técnico */
        const r = fm.querySelector(`input[name=c][value="${getTurnoTec(id) || 'M'}"]`); if (r) r.checked = true;
      }
      const f = new FormData(fm);
      const at = f.get('c') === 'AT', aus = at ? ausForm() : null;
      if (at && !baseTipo()) { toast(`O dia está como ${TIPO[cel.c].nome}. Marque um turno antes de lançar a ausência temporária.`, 'error'); return false; }
      if (at && !aus) { toast('Informe a hora de início da ausência', 'error'); fm.ausIni.focus(); return false; }
      const c = at ? baseTipo() : String(f.get('c') || ''), trab = !!(TIPO[c] && TIPO[c].trab);
      let j = String(f.get('j') || ''); if (j === '__nova') j = '';
      const campos = { c, j, ob: obComAus(aus, String(f.get('ob') || '').trim()) };
      if (trab) {
        ['hi', 'hf', 'ai', 'af'].forEach(k => campos[k] = String(f.get(k) || ''));
        if ((campos.hi && !campos.hf) || (!campos.hi && campos.hf)) { toast('Informe início e fim (ou deixe os dois vazios para usar o horário fixo/padrão)', 'error'); fm.hi.focus(); return false; }
        if ((campos.ai && !campos.af) || (!campos.ai && campos.af)) { toast('Informe o almoço completo (de / até) ou deixe vazio', 'error'); fm.ai.focus(); return false; }
        campos.ax = String(f.get('ax') || '').trim();
        const para = toque ? acao.slice(4) : (empCel(cel) || {}).para || '';
        if (para) {
          const ant = empCel(cel);
          campos.ob = obComEmp(ant && ant.para === para ? ant.de : t.cf, para, campos.ob);
        }
        if (campos.ob.length > OB_MAX) { toast(`Encurte a observação em ${campos.ob.length - OB_MAX} letra(s) para caber o empréstimo ou a ausência`, 'error'); fm.ob.focus(); return false; }
      }
      if (toque) {
        const para = acao.slice(4), fim = Math.max(d, +f.get('ate') || d);
        for (let y = d + 1; para && y <= fim; y++) {   /* confere antes de gravar: não corta observação de ninguém */
          const cx = celEm(id, a, m, y);
          if (cx && TIPO[cx.c] && TIPO[cx.c].trab && obComEmp(t.cf, para, obSemEmp(cx)).length > OB_MAX) { toast(`A observação do dia ${pad(y)}/${pad(m + 1)} é longa demais. Encurte antes de emprestar.`, 'error'); return false; }
        }
        marcarEm(a, m, id, d, campos);
        let n = 1;
        /* demais dias do período: só os de trabalho, sem mexer no turno, horário e auxiliar de cada um */
        for (let y = d + 1; y <= fim; y++) {
          const cx = celEm(id, a, m, y); if (!cx || !TIPO[cx.c] || !TIPO[cx.c].trab) continue;
          const ex = empCel(cx); if (!para && !ex) continue;
          marcarEm(a, m, id, y, { c: cx.c, ob: obComEmp(ex && ex.para === para ? ex.de : t.cf, para, obSemEmp(cx)) });
          n++;
        }
        desenhar();
        toast(`${t.nome} ${para ? 'emprestado para ' + nomeArea(para) : 'de volta para ' + nomeArea(t.cf)}: ${n > 1 ? n + ' dias' : pad(d) + '/' + pad(m + 1)}`, 'success');
        return true;
      }
      const ateD = at ? d : Math.max(d, +f.get('ate') || d);
      for (let x = d; x <= ateD; x++) marcarEm(a, m, id, x, { ...campos });
      desenhar();
      if (at) toast(`${t.nome} ausente das ${aus.ini} às ${aus.fim}`, 'success');
      return true;
    });
  }

  /* Diálogo simples: Esc/fora fecha, foco preso dentro, volta o foco ao sair */
  function abrirDialogo(dlg, aoSalvar) {
    const volta = document.activeElement, voltaSel = seletorFoco(volta);
    const ov = document.getElementById('escala-modal');
    ov.appendChild(dlg);
    const form = dlg.querySelector('form');
    const fechar = () => {
      dlg.remove();
      const alvo = volta && document.contains(volta) ? volta : (voltaSel && ov.querySelector(voltaSel));
      if (alvo) alvo.focus({ preventScroll: true });
    };
    dlg.addEventListener('mousedown', e => { if (e.target === dlg) fechar(); });
    dlg.addEventListener('keydown', e => {
      if (e.key === 'Escape') { e.stopPropagation(); fechar(); return; }
      if (e.key !== 'Tab') return;
      const f = [...form.querySelectorAll('input:not([disabled]),select:not([disabled]),button')].filter(x => x.offsetParent);
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    });
    form.addEventListener('click', async e => {
      const b = e.target.closest('button[data-a]'); if (!b) return;
      if (b.dataset.a === 'cancelar') return fechar();
      if (await aoSalvar(form, b.dataset.a)) fechar();
    });
    form.addEventListener('submit', async e => { e.preventDefault(); if (await aoSalvar(form, 'salvar')) fechar(); });
    const primeiro = form.querySelector('.esc-opcoes input:checked') || form.querySelector('input:checked, input:not([disabled]):not([type=radio]), select, button');
    if (primeiro) primeiro.focus();
  }

  /* ── Preencher mês (turno fixo + presets de ciclo 5×2, 6×1, 12×36) ── */
  function preencherMes() {
    const nd = diasNoMes(E.ano, E.mes);
    const alvo = tecnicosVisiveis().filter(t => podeEditar(t.cf));
    if (!alvo.length) { toast('Nenhum técnico editável neste filtro', 'info'); return; }
    const nomeMes = `${MESES[E.mes]} ${E.ano}`;
    const CICLOS = [
      { id: 'todos',       nome: 'Todos os dias vazios',     desc: 'Preenche todos os dias sem marcação' },
      { id: '5x2',         nome: '5×2 (Seg–Sex)',            desc: 'Sábado e domingo como descanso' },
      { id: '6x1',         nome: '6×1 (Seg–Sáb)',            desc: 'Domingo como descanso' },
      { id: '12x36-par',   nome: '12×36 (Dias pares)',       desc: 'Trabalha nos dias pares · folga ímpares' },
      { id: '12x36-impar', nome: '12×36 (Dias ímpares)',     desc: 'Trabalha nos dias ímpares · folga pares' }
    ];

    let turnoSel = null, cicloSel = 'todos';
    const ov = document.createElement('div');
    ov.className = 'modal-overlay active esc-preencher-ov';
    ov.setAttribute('role', 'dialog');
    ov.setAttribute('aria-modal', 'true');
    ov.setAttribute('aria-labelledby', 'esc-pm-tit');
    if (_escReact()) window.SirReact.montarEscala({ janela: ov }, { janela: { tipo: 'preencher', nomeMes, nAlvo: alvo.length, tipos: TIPOS_ATIVOS, ciclos: CICLOS } });   /* v298 (parte 10c) */
    else ov.innerHTML = `
      <div class="modal-content esc-preencher-dlg">
        <h3 id="esc-pm-tit" class="esc-dlg-h">Preencher mês — ${escapeHtml(nomeMes)}</h3>
        <p class="esc-dlg-sub">Preenche os dias <strong>ainda vazios</strong> de ${alvo.length} técnico(s) editável(is) neste filtro.</p>
        <div class="esc-campo">
          <span class="esc-label" id="esc-pm-grupo-lbl">Turno</span>
          <div class="esc-pm-chips" role="group" aria-labelledby="esc-pm-grupo-lbl">
            ${TIPOS_ATIVOS.map(t => `<button type="button" class="esc-chip esc-c-${t.c}" data-pm="tipo" data-c="${t.c}" aria-pressed="false"><b aria-hidden="true">${t.curto}</b> ${escapeHtml(t.nome)}</button>`).join('')}
          </div>
        </div>
        <div class="esc-campo esc-pm-ciclo-box" hidden>
          <span class="esc-label">Modelo de escala</span>
          <div class="esc-pm-ciclos" role="radiogroup" aria-label="Modelo de escala">
            ${CICLOS.map(c => `<button type="button" class="esc-pill${c.id === 'todos' ? ' on' : ''}" data-pm="ciclo" data-cid="${c.id}" aria-pressed="${c.id === 'todos'}" title="${escapeHtml(c.desc)}">${escapeHtml(c.nome)}</button>`).join('')}
          </div>
          <label class="esc-pm-folga-chk" hidden><input type="checkbox" id="pm-folga" checked><span>Marcar os dias de descanso do ciclo como <b>Folga (F)</b></span></label>
        </div>
        <div class="esc-horarios-pm" hidden aria-hidden="true">
          <div class="esc-turno-h">
            <label>Início<input id="pm-hi" type="time" class="esc-h"></label>
            <label>Almoço de<input id="pm-ai" type="time" class="esc-h"></label>
            <label>até<input id="pm-af" type="time" class="esc-h"></label>
            <label>Fim<input id="pm-hf" type="time" class="esc-h"></label>
          </div>
        </div>
        <p class="esc-dica esc-pm-fixo">Técnicos com horário fixo no cadastro mantêm o horário deles. Para mudar um dia, edite o dia na visão Mês.</p>
        <p id="esc-pm-previa" class="esc-pm-previa" aria-live="polite" hidden></p>
        <p id="esc-pm-err" class="esc-pm-err" role="alert" aria-live="polite" hidden></p>
        <div class="esc-acoes">
          <button type="button" class="btn-sec" data-pm="cancel">Cancelar</button>
          <button type="button" class="btn-pri" data-pm="ok" disabled>Preencher</button>
        </div>
      </div>`;

    ov.querySelector('.esc-preencher-dlg')?.addEventListener('click', e => e.stopPropagation());
    const hDiv = ov.querySelector('.esc-horarios-pm');
    const cBox = ov.querySelector('.esc-pm-ciclo-box');
    const fChkWrap = ov.querySelector('.esc-pm-folga-chk');
    const fChk = ov.querySelector('#pm-folga');
    const prevEl = ov.querySelector('#esc-pm-previa');
    const btnOk = ov.querySelector('[data-pm="ok"]');

    function ehDiaTrabalho(d) {
      const w = new Date(E.ano, E.mes, d).getDay();
      if (cicloSel === '5x2') return w >= 1 && w <= 5;
      if (cicloSel === '6x1') return w >= 1 && w <= 6;
      if (cicloSel === '12x36-par') return d % 2 === 0;
      if (cicloSel === '12x36-impar') return d % 2 === 1;
      return true;
    }

    function atualizarPrevia() {
      if (!turnoSel) { prevEl.hidden = true; return; }
      const trab = !!(TIPO[turnoSel] && TIPO[turnoSel].trab);
      const comCiclo = trab && cicloSel !== 'todos';
      cBox.hidden = !trab;
      fChkWrap.hidden = !comCiclo;
      let nTrab = 0, nFolga = 0;
      alvo.forEach(t => {
        const dias = E.dias[t.id] || {};
        for (let d = 1; d <= nd; d++) {
          if (dias[d]) continue;
          if (!trab || ehDiaTrabalho(d)) nTrab++;
          else if (comCiclo && fChk && fChk.checked) nFolga++;
        }
      });
      prevEl.hidden = false;
      prevEl.textContent = (nTrab + nFolga)
        ? `Prévia: marcar ${nTrab} dia(s) como ${TIPO[turnoSel].nome}${nFolga ? ` + ${nFolga} folga(s)` : ''} (dias já marcados não mudam).`
        : 'Todos os dias elegíveis já estão preenchidos.';
    }

    function selecionarTurno(c) {
      turnoSel = c;
      ov.querySelectorAll('[data-pm="tipo"]').forEach(x => { x.classList.toggle('on', x.dataset.c === c); x.setAttribute('aria-pressed', x.dataset.c === c); });
      const trab = TIPO[c] && TIPO[c].trab;
      hDiv.hidden = !trab;
      hDiv.setAttribute('aria-hidden', trab ? 'false' : 'true');
      if (trab) {
        const p = TURNO_PADRAO[c] || {};
        ['hi', 'ai', 'af', 'hf'].forEach(f => { const el = ov.querySelector(`#pm-${f}`); if (el) el.value = p[f] || ''; });
      }
      btnOk.disabled = false;
      atualizarPrevia();
    }

    ov.addEventListener('change', e => { if (e.target === fChk) atualizarPrevia(); });
    ov.addEventListener('click', e => {
      const b = e.target.closest('[data-pm]');
      if (b && b.dataset.pm === 'tipo') { selecionarTurno(b.dataset.c); return; }
      if (b && b.dataset.pm === 'ciclo') {
        cicloSel = b.dataset.cid;
        ov.querySelectorAll('[data-pm="ciclo"]').forEach(x => {
          const on = x.dataset.cid === cicloSel;
          x.classList.toggle('on', on); x.setAttribute('aria-pressed', String(on));
        });
        atualizarPrevia();
        return;
      }
      if (b && b.dataset.pm === 'cancel') { ov.remove(); return; }
      if (b && b.dataset.pm === 'ok') {
        if (!turnoSel) return;
        const trab = !!(TIPO[turnoSel] && TIPO[turnoSel].trab);
        const campos = { c: turnoSel };
        if (trab) {
          const v = {}, p = TURNO_PADRAO[turnoSel] || {};
          ['hi', 'ai', 'af', 'hf'].forEach(f => { const el = ov.querySelector(`#pm-${f}`); v[f] = el ? el.value : ''; });
          const temHorario = v.hi || v.hf || v.ai || v.af;
          if (temHorario) {
            if (!v.hi || !v.hf) { toast('Informe o início e o fim do turno', 'aviso'); return; }
            if ((v.ai && !v.af) || (!v.ai && v.af)) { toast('Informe início e fim do almoço', 'aviso'); return; }
          }
          const mudouPadrao = v.hi !== (p.hi || '') || v.hf !== (p.hf || '') || v.ai !== (p.ai || '') || v.af !== (p.af || '');
          if (temHorario && mudouPadrao) {
            if (v.hi) campos.hi = v.hi;
            if (v.hf) campos.hf = v.hf;
            if (v.ai) campos.ai = v.ai;
            if (v.af) campos.af = v.af;
          }
        }
        const comCiclo = trab && cicloSel !== 'todos';
        const marcarFolga = comCiclo && fChk && fChk.checked;
        let marcados = 0, folgas = 0, fixosMantidos = 0;
        /* técnico com horário fixo no cadastro: mantém o horário do cadastro (troca só manual, no dia) */
        const soTurno = { c: campos.c };
        alvo.forEach(t => {
          const dias = E.dias[t.id] || {};
          const temFixo = !!(t.hi && t.hf);
          const camposTec = temFixo ? soTurno : campos;
          if (temFixo && camposTec !== campos && (campos.hi || campos.hf)) fixosMantidos++;
          for (let d = 1; d <= nd; d++) {
            if (dias[d]) continue;
            if (!trab || ehDiaTrabalho(d)) { marcarEm(E.ano, E.mes, t.id, d, camposTec); marcados++; }
            else if (marcarFolga) { marcarEm(E.ano, E.mes, t.id, d, { c: 'F' }); folgas++; }
          }
        });
        ov.remove();
        desenhar();
        clearTimeout(E.tPend); enviarPendentes();
        toast(`${marcados} dia(s) preenchidos como ${TIPO[turnoSel].nome}${folgas ? ` + ${folgas} folga(s)` : ''}${fixosMantidos ? ` · ${fixosMantidos} técnico(s) mantiveram o horário fixo do cadastro` : ''}`, 'ok');
      }
      if (!e.target.closest('.esc-preencher-dlg')) ov.remove();
    });
    ov.addEventListener('keydown', e => { if (e.key === 'Escape') ov.remove(); });
    document.body.appendChild(ov);
    ov.querySelector('[data-pm="tipo"]').focus();
  }

  async function repetirMesAnterior() {
    const ant = E.mes === 0 ? [E.ano - 1, 11] : [E.ano, E.mes - 1];
    let prev;
    try { prev = (await api('get', { mes: chaveMes(ant[0], ant[1]) })).dias || {}; }
    catch (e) { toast(msgErro(e), 'error'); return; }
    const nd = diasNoMes(E.ano, E.mes), ndAnt = diasNoMes(ant[0], ant[1]);
    const alvo = tecnicosVisiveis().filter(t => podeEditar(t.cf));
    /* simula primeiro (os dias novos também servem de origem para o fim do mês) */
    const plano = [];
    alvo.forEach(t => {
      const sim = { ...(E.dias[t.id] || {}) };
      const de = d => d >= 1 ? sim[d] : (prev[t.id] || {})[ndAnt + d];
      for (let d = 1; d <= nd; d++) {
        if (sim[d]) continue;
        const src = de(d - 28);
        if (src && TIPO[src.c]) { sim[d] = { c: src.c }; plano.push([t.id, d, src.c]); }
      }
    });
    if (!plano.length) { toast('Nada para repetir: o mês anterior está vazio ou os dias já estão marcados', 'info'); return; }
    if (!confirm(`Marcar ${plano.length} dia(s) vazios repetindo as últimas 4 semanas de ${MESES[ant[1]]}? (só técnicos das suas áreas neste filtro; dias já marcados não mudam)`)) return;
    plano.forEach(([id, d, c]) => marcar(id, d, c));
    desenhar(); clearTimeout(E.tPend); enviarPendentes();
  }

  /* ── v355: limpar escala — apaga as marcações dos dias (nunca os técnicos) ──
     Lê o que está no servidor agora, guarda uma cópia neste aparelho e só então apaga.
     "Desfazer" devolve a cópia só nos dias que continuam vazios.
     Vale na Principal e na Backup: cada Gestor limpa só as suas áreas; Gerência e Desenvolvedor, todas. */
  const LS_LIMPEZA = 'sir_esc_limpeza_v1';
  function podeLimpar() { return areasEditaveis().length > 0; }
  function limpezaLer() {
    try { const x = JSON.parse(localStorage.getItem(LS_LIMPEZA) || 'null'); return x && x.meses && x.email === (usuario() || {}).email ? x : null; }
    catch (e) { window._sirIgnora?.(e, 'escala:limpezaLer'); return null; }
  }
  async function esperarPendentes() {
    clearTimeout(E.tPend);
    for (let i = 0; i < 40 && (E.pend.size || E.salvando); i++) {
      if (!E.salvando) await enviarPendentes();
      if (E.pend.size || E.salvando) await new Promise(r => setTimeout(r, 250));
    }
    if (E.pend.size || E.salvando) throw new Error('pendente');
  }
  /* { 'AAAA-MM': [[idTecnico, dia, célula], …] } do período e da área pedidos, direto do servidor */
  async function lerParaLimpar(periodo, cf, a, m) {
    let meses = {}, tec = {};
    if (periodo === 'mes') { const j = await api('get', { mes: chaveMes(a, m) }); meses[chaveMes(a, m)] = j.dias || {}; tec = j.tec || {}; }
    else {
      const base = new Date().getFullYear(), anos = periodo === 'ano' ? [a] : [-3, -2, -1, 0, 1, 2, 3].map(x => base + x);
      for (const y of anos) {
        let j;
        try { j = await api('ano', { ano: String(y) }); }
        catch (e) { if (e.message === 'ano' && y !== a) continue; throw e; }   /* fora do limite do servidor: não existe escala nesse ano */
        Object.assign(meses, j.meses || {}); tec = j.tec || tec;
      }
    }
    const out = {}, ids = new Set(); let n = 0;
    for (const [k, mes] of Object.entries(meses)) for (const [id, dias] of Object.entries(mes || {})) {
      const t = tec[id];
      if (!t || !podeEditar(t.cf) || (cf && t.cf !== cf)) continue;
      for (const [d, cel] of Object.entries(dias || {})) { (out[k] = out[k] || []).push([id, +d, cel]); ids.add(id); n++; }
    }
    return { meses: out, n, tecnicos: ids.size };
  }
  async function enviarLote(mes, itens) {
    let feitos = 0;
    for (let i = 0; i < itens.length; i += 4000) { const j = await api('lote', { mes, itens: itens.slice(i, i + 4000) }); feitos += j.feitos || 0; E.rev = j.rev || E.rev; }
    return feitos;
  }
  async function desfazerLimpeza() {
    const x = limpezaLer(); if (!x) return;
    setStatus('Devolvendo a escala…');
    try {
      await esperarPendentes();
      let feitos = 0, mantidos = 0;
      for (const [k, l] of Object.entries(x.meses)) {
        const agora = (await api('get', { mes: k })).dias || {};
        const itens = l.filter(([id, d]) => !((agora[id] || {})[d])).map(([id, d, cel]) => ({ id, d, ...cel }));
        mantidos += l.length - itens.length;
        if (itens.length) feitos += await enviarLote(k, itens);
      }
      localStorage.removeItem(LS_LIMPEZA);
      setStatus('Salvo');
      toast(`${feitos} dia(s) devolvido(s) à escala${mantidos ? ` · ${mantidos} já estavam marcados e ficaram como estão` : ''}`, 'success');
    } catch (e) { setStatus('Não terminou de devolver'); toast('Não terminou de devolver a escala. Tente de novo. ' + msgErro(e), 'error'); }
    E.cache = {}; E.mesesOk.clear();
    await carregar();
  }
  function limparEscala() {
    if (!podeLimpar()) return;
    const a = E.ano, m = E.mes, cfs = areasEditaveis(), ult = limpezaLer();
    const cfIni = /^cf:/.test(E.filtro) && cfs.includes(E.filtro.slice(3)) ? E.filtro.slice(3) : '';
    const dlg = document.createElement('div');
    dlg.className = 'esc-dlg-fundo';
    dlg.innerHTML = `<form class="esc-dlg esc-dlg-limpar" novalidate role="dialog" aria-modal="true" aria-labelledby="esc-lp-t">
      <h3 id="esc-lp-t">Limpar escala <small>Apaga as marcações dos dias para refazer do zero. Os técnicos continuam cadastrados, com horário, auxiliar e gestor.</small></h3>
      ${ult ? `<div class="esc-lp-desf"><span>Última limpeza: ${ult.n} dia(s), em ${new Date(ult.at).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}.</span><button type="button" class="esc-link" data-a="desfazer">Desfazer</button></div>` : ''}
      <label class="esc-campo"><span>O que limpar</span><select name="periodo">
        <option value="mes">Só ${MESES[m].toLowerCase()} de ${a}</option>
        <option value="ano">O ano de ${a} inteiro</option>
        <option value="tudo">A escala toda (todos os meses)</option></select></label>
      <label class="esc-campo"><span>Área</span><select name="cf"><option value="">Todas as áreas que você edita</option>${cfs.map(c => `<option value="${esc(c)}"${c === cfIni ? ' selected' : ''}>${esc(c)} · ${esc((typeof CF_NAMES === 'object' && CF_NAMES[c]) || '')}</option>`).join('')}</select></label>
      <p class="esc-lp-previa" aria-live="polite">Contando…</p>
      <label class="esc-campo"><span>Para confirmar, digite LIMPAR</span><input name="conf" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="10"></label>
      <div class="esc-dlg-acoes"><span class="esc-pal-esp"></span><button type="button" data-a="cancelar">Cancelar</button><button type="submit" class="esc-ok" disabled>Limpar</button></div></form>`;
    const f = dlg.querySelector('form'), prev = f.querySelector('.esc-lp-previa'), ok = f.querySelector('.esc-ok');
    let lido = null, seq = 0, ocupado = false;
    const sync = () => { ok.disabled = ocupado || !(lido && lido.n) || f.conf.value.trim().toUpperCase() !== 'LIMPAR'; };
    const contar = async () => {
      const s = ++seq; lido = null; prev.textContent = 'Contando…'; sync();
      try {
        const r = await lerParaLimpar(f.periodo.value, f.cf.value, a, m);
        if (s !== seq) return;
        lido = r;
        prev.textContent = r.n ? `Vai apagar ${r.n} dia(s) marcado(s) de ${r.tecnicos} técnico(s). Vale para toda a equipe.` : 'Nenhum dia marcado nessa escolha.';
      } catch (e) { if (s === seq) prev.textContent = msgErro(e); }
      sync();
    };
    f.addEventListener('change', e => { if (e.target.name === 'periodo' || e.target.name === 'cf') contar(); });
    f.addEventListener('input', sync);
    abrirDialogo(dlg, async (fm, acao) => {
      if (ocupado) return false;
      if (acao === 'desfazer') { desfazerLimpeza(); return true; }
      if (ok.disabled) return false;
      ocupado = true; sync(); prev.textContent = 'Limpando…';
      let feitos = 0, comecou = false;
      try {
        await esperarPendentes();
        const r = await lerParaLimpar(fm.periodo.value, fm.cf.value, a, m);   /* lê de novo: alguém pode ter mudado */
        if (!r.n) { ocupado = false; lido = r; prev.textContent = 'Nenhum dia marcado nessa escolha.'; sync(); return false; }
        const guardar = parou => {
          const x = { at: Date.now(), n: r.n, email: (usuario() || {}).email, meses: r.meses, parou };
          if (ult && ult.parou) {   /* a limpeza anterior parou no meio: junta as duas cópias, para o Desfazer devolver tudo */
            x.meses = { ...ult.meses }; x.n = 0;
            for (const [k, l] of Object.entries(r.meses)) { const novos = new Set(l.map(([id, d]) => id + '|' + d)); x.meses[k] = (x.meses[k] || []).filter(([id, d]) => !novos.has(id + '|' + d)).concat(l); }
            for (const l of Object.values(x.meses)) x.n += l.length;
          }
          localStorage.setItem(LS_LIMPEZA, JSON.stringify(x));
        };
        try { guardar(true); }
        catch (e) { window._sirIgnora?.(e, 'escala:limpezaCopia'); ocupado = false; prev.textContent = 'Não coube a cópia de segurança neste aparelho, então nada foi apagado. Limpe um mês ou uma área por vez.'; sync(); return false; }
        comecou = true;
        for (const [k, l] of Object.entries(r.meses)) feitos += await enviarLote(k, l.map(([id, d]) => ({ id, d, c: '' })));
        guardar(false);
        setStatus('Salvo');
        toast(`Escala limpa: ${feitos} dia(s) apagado(s). Para voltar atrás: Limpar escala › Desfazer.`, 'success');
      } catch (e) {
        if (!comecou) { ocupado = false; prev.textContent = msgErro(e) + ' Nada foi apagado.'; sync(); return false; }
        toast('A limpeza parou no meio. Abra Limpar escala para tentar de novo ou desfazer.', 'error');
      }
      E.cache = {}; E.mesesOk.clear();
      carregar();
      return true;
    });
    contar();
  }

  /* ── Empréstimos: relatório (quem foi, para onde, quando) e ordem sugerida do rodízio ──
     Lê o ano passado e o ano atual no servidor. A ordem é só sugestão: não bloqueia nem marca nada. */
  function listaEmprestimos(tec, meses) {
    const out = [];
    for (const [k, mes] of Object.entries(meses)) for (const [id, dias] of Object.entries(mes || {})) {
      const t = tec[id]; if (!t) continue;
      for (const [d, cel] of Object.entries(dias || {})) {
        const x = TIPO[cel.c] && TIPO[cel.c].trab ? empCel(cel) : null;
        if (x) out.push({ id, nome: t.nome, aux: ehSolo(cel.ax) ? 'Técnico solo' : cel.ax || t.aux || '', de: x.de, para: x.para, ob: obCel(cel), data: `${k}-${pad(d)}` });
      }
    }
    return out.sort((p, q) => q.data.localeCompare(p.data) || p.nome.localeCompare(q.nome, 'pt-BR'));
  }
  /* nunca foi → primeiro; depois quem foi há mais tempo; empate: menos dias, nome */
  function rodizioEmprestimos(tec, lista, cf) {
    return Object.values(tec).filter(t => t.ativo && t.cf === cf).map(t => {
      const l = lista.filter(x => x.id === t.id && x.de === cf);
      return { t, n: l.length, ult: l[0] || null };
    }).sort((p, q) => (p.ult ? p.ult.data : '').localeCompare(q.ult ? q.ult.data : '') || p.n - q.n || p.t.nome.localeCompare(q.t.nome, 'pt-BR'));
  }
  /* v365: estatística por área de destino e por mês. Técnico conta uma vez em cada recorte; dias = dias emprestados. */
  function statsEmprestimos(l) {
    const soma = xs => ({ tec: new Set(xs.map(x => x.id)).size, dias: xs.length });
    const por = new Map();
    l.forEach(x => { if (!por.has(x.para)) por.set(x.para, []); por.get(x.para).push(x); });
    const areas = [...por].map(([cf, xs]) => ({ cf, ...soma(xs), meses: Array.from({ length: 12 }, (_, m) => soma(xs.filter(x => +x.data.slice(5, 7) === m + 1))) }))
      .sort((p, q) => q.tec - p.tec || q.dias - p.dias || nomeArea(p.cf).localeCompare(nomeArea(q.cf), 'pt-BR'));
    return { total: soma(l), areas, meses: Array.from({ length: 12 }, (_, m) => soma(l.filter(x => +x.data.slice(5, 7) === m + 1))) };
  }
  function graficoEmprestimos(doAno, mes, ano) {
    const nT = n => `${n} técnico${n === 1 ? '' : 's'}`, nD = n => `${n} dia${n === 1 ? '' : 's'}`;
    const A = statsEmprestimos(doAno), S = mes < 0 ? A : statsEmprestimos(doAno.filter(x => +x.data.slice(5, 7) === mes + 1));
    const maxA = Math.max(1, ...S.areas.map(a => a.tec)), maxM = Math.max(1, ...A.meses.map(m => m.tec));
    return `<div class="esc-est-kpis">
        <div><b>${S.total.tec}</b><span>técnico${S.total.tec === 1 ? '' : 's'} emprestado${S.total.tec === 1 ? '' : 's'}</span></div>
        <div><b>${S.total.dias}</b><span>dia${S.total.dias === 1 ? '' : 's'} de apoio</span></div>
        <div><b>${S.areas.length}</b><span>área${S.areas.length === 1 ? '' : 's'} ajudada${S.areas.length === 1 ? '' : 's'}</span></div>
      </div>
      <h4 class="esc-sub">Áreas mais ajudadas · ${mes < 0 ? ano : `${MESES[mes]} de ${ano}`}</h4>
      ${S.areas.length ? `<ul class="esc-est-barras">${S.areas.map(a => `<li title="${esc(nomeArea(a.cf))}: ${nT(a.tec)}, ${nD(a.dias)}"><span class="esc-est-area">${esc(nomeArea(a.cf))}</span><span class="esc-est-trilha" aria-hidden="true"><i style="width:${(a.tec / maxA * 100).toFixed(1)}%"></i></span><span class="esc-est-val"><b>${nT(a.tec)}</b> · ${nD(a.dias)}</span></li>`).join('')}</ul>` : '<p class="esc-dica">Nenhum empréstimo neste mês.</p>'}
      <h4 class="esc-sub">Técnicos emprestados por mês</h4>
      <div class="esc-est-meses" role="group" aria-label="Escolher o mês">${A.meses.map((m, i) => `<button type="button" data-a="mes:${i}" aria-pressed="${i === mes}" title="${MESES[i]}: ${nT(m.tec)}, ${nD(m.dias)}" aria-label="${MESES[i]}: ${nT(m.tec)}, ${nD(m.dias)}"><b>${m.tec || ''}</b><i style="height:${(m.tec / maxM * 72).toFixed(0)}px"></i><span>${MESES[i].slice(0, 3)}</span></button>`).join('')}</div>
      <div class="esc-est-rod"><p class="esc-dica">Toque num mês para ver só ele. Quem foi mais de uma vez conta como um técnico.</p>${mes < 0 ? '' : `<button type="button" class="esc-mini-clear" data-a="mes:-1">Ver ${ano} inteiro</button>`}</div>
      <details class="esc-emp-mais"><summary>Ver em tabela: técnicos por área e mês</summary><div class="esc-emp-tab"><table class="esc-est-tab"><thead><tr><th scope="col">Área</th>${MESES.map(m => `<th scope="col">${m.slice(0, 3)}</th>`).join('')}<th scope="col">Ano</th></tr></thead><tbody>${A.areas.map(a => `<tr><th scope="row">${esc(nomeArea(a.cf))}</th>${a.meses.map(m => `<td>${m.tec || '–'}</td>`).join('')}<td><b>${a.tec}</b></td></tr>`).join('')}<tr><th scope="row">Todas</th>${A.meses.map(m => `<td>${m.tec || '–'}</td>`).join('')}<td><b>${A.total.tec}</b></td></tr></tbody></table></div><p class="esc-dica">Um técnico que foi para duas áreas, ou em dois meses, conta uma vez no total.</p></details>`;
  }
  async function relatorioEmprestimos() {
    const dataBr = k => k.split('-').reverse().join('/');
    const anoHoje = new Date().getFullYear();
    const cfs = Object.values(typeof REGIONS === 'object' ? REGIONS : {}).flatMap(g => Object.keys(g));
    const meu = (usuario() || {}).areas || [];
    const cfIni = /^cf:/.test(E.filtro) ? E.filtro.slice(3) : cfs.find(c => meu.includes(c)) || cfs[0];
    const dlg = document.createElement('div');
    dlg.className = 'esc-dlg-fundo';
    dlg.innerHTML = `<form class="esc-dlg esc-dlg-emp" novalidate role="dialog" aria-modal="true" aria-labelledby="esc-emp-t">
      <h3 id="esc-emp-t">Empréstimos <small>Para registrar, clique no dia do técnico na escala e toque na área.</small></h3>
      <div class="esc-2col">
        <label class="esc-campo"><span>Área de origem</span><select name="cf">${cfs.map(c => `<option value="${esc(c)}"${c === cfIni ? ' selected' : ''}>${esc(c)} · ${esc(nomeCf(c))}</option>`).join('')}</select></label>
        <label class="esc-campo"><span>Ano</span><select name="per"><option value="${anoHoje}">${anoHoje}</option><option value="${anoHoje - 1}">${anoHoje - 1}</option></select></label>
      </div>
      <p class="esc-est-frase" aria-live="polite" hidden></p>
      <div class="esc-emp-res"><p class="esc-dica">Carregando…</p></div>
      <div class="esc-dlg-acoes"><button type="button" data-a="csv" disabled>Baixar CSV</button><span class="esc-pal-esp"></span><button type="button" data-a="cancelar">Fechar</button></div></form>`;
    const f = dlg.querySelector('form'), res = f.querySelector('.esc-emp-res'), bCsv = f.querySelector('[data-a="csv"]');
    let tec = null, lista = [], mes = -1;
    const frase = f.querySelector('.esc-est-frase');
    const doAno = () => lista.filter(x => x.de === f.cf.value && x.data.startsWith(f.per.value));
    const hist = () => doAno().filter(x => mes < 0 || +x.data.slice(5, 7) === mes + 1);
    const mostrar = () => {
      if (!tec) return;
      const h = hist(), rod = rodizioEmprestimos(tec, lista, f.cf.value);
      const dias = n => `${n} dia${n > 1 ? 's' : ''}`;
      bCsv.disabled = !h.length;
      const anoL = doAno(), top = statsEmprestimos(h).areas, quando = mes < 0 ? `Em ${f.per.value}` : `Em ${MESES[mes].toLowerCase()} de ${f.per.value}`;
      const n0 = top.length ? new Set(h.map(x => x.id)).size : 0, lid = top.filter(a => a.tec === top[0].tec && a.dias === top[0].dias);
      frase.hidden = false;
      frase.textContent = !top.length ? `${quando}, a equipe ${nomeArea(f.cf.value)} não emprestou técnicos.`
        : `${quando}, a equipe ${nomeArea(f.cf.value)} emprestou ${n0} técnico${n0 > 1 ? 's' : ''}. ${lid.length > 1 ? 'Mais ajudadas' : 'Mais ajudada'}: ${lid.map(a => nomeArea(a.cf)).join(' e ')}.`;
      res.innerHTML = `${anoL.length ? graficoEmprestimos(anoL, mes, f.per.value) : ''}
        <h4 class="esc-sub">De quem é a vez em ${esc(nomeArea(f.cf.value))}</h4>
        ${rod.length ? `<ol class="esc-emp-rod">${rod.map((r, i) => `<li><b>${esc(r.t.nome)}</b>${i ? '' : ' <em>Próximo</em>'}<small>${r.ult ? `último: ${dataBr(r.ult.data)}, ${esc(r.ult.para)} · ${dias(r.n)} no total` : 'ainda não foi emprestado'}</small></li>`).join('')}</ol>
        <p class="esc-dica">Primeiro quem nunca foi, depois quem foi há mais tempo, contando desde janeiro de ${anoHoje - 1}. É só uma sugestão.</p>` : '<p class="esc-dica">Nenhum técnico ativo nesta área.</p>'}
        <h4 class="esc-sub">Histórico${h.length ? ` · ${dias(h.length)}` : ''}</h4>
        ${h.length ? `<div class="esc-emp-tab"><table><thead><tr><th scope="col">Data</th><th scope="col">Técnico</th><th scope="col">Foi para</th></tr></thead><tbody>${h.map(x => `<tr><td>${dataBr(x.data)}</td><td>${esc(x.nome)}${x.aux ? `<small>↳ ${esc(x.aux)}</small>` : ''}</td><td>${esc(x.para)} · ${esc(nomeCf(x.para))}${x.ob ? `<small>${esc(x.ob)}</small>` : ''}</td></tr>`).join('')}</tbody></table></div>` : '<p class="esc-dica">Nenhum empréstimo registrado neste período.</p>'}`;
    };
    f.addEventListener('change', () => { mes = -1; mostrar(); });
    abrirDialogo(dlg, async (fm, acao) => {
      if (/^mes:/.test(acao)) {
        const m = +acao.slice(4), foco = m < 0 ? mes : m;
        mes = m === mes ? -1 : m;   /* tocar de novo no mesmo mês volta ao ano */
        const y = f.scrollTop, aberta = !!res.querySelector('details[open]'); mostrar();
        const det = res.querySelector('details'); if (det) det.open = aberta;
        f.scrollTop = y; res.querySelector(`[data-a="mes:${foco}"]`)?.focus({ preventScroll: true });
        return false;
      }
      if (acao !== 'csv') return false;
      /* célula que começa com = + - @ viraria fórmula no Excel */
      const q = v => { let x = String(v ?? ''); if (/^[=+\-@]/.test(x)) x = "'" + x; return /[;"\n]/.test(x) ? '"' + x.replace(/"/g, '""') + '"' : x; };
      const txt = [['Data', 'Técnico', 'Auxiliar', 'Área de origem', 'Emprestado para', 'Nome da área', 'Observação'], ...hist().map(x => [dataBr(x.data), x.nome, x.aux, x.de, x.para, nomeCf(x.para), x.ob])].map(l => l.map(q).join(';')).join('\r\n');
      baixar(new Blob(['\uFEFF' + txt], { type: 'text/csv;charset=utf-8;' }), `Emprestimos-${fm.cf.value}-${fm.per.value}${mes < 0 ? '' : '-' + pad(mes + 1)}.csv`);
      return false;
    });
    try {
      await esperarPendentes();
      const [p, q] = await Promise.all([api('ano', { ano: String(anoHoje - 1) }), api('ano', { ano: String(anoHoje) })]);
      tec = q.tec || {}; lista = listaEmprestimos(tec, { ...(p.meses || {}), ...(q.meses || {}) });
      mostrar();
    } catch (e) { res.innerHTML = `<p class="esc-dica">${esc(msgErro(e))}</p>`; }
  }

  /* ── v251: exportar a escala do mês (PDF, Excel, CSV) — mesmos técnicos e ordem da tela ── */
  function linhasExport() {
    const lista = tecnicosVisiveis(), nd = diasNoMes(E.ano, E.mes);
    const grupos = [];
    /* v364: o relatório sai por equipe da área; só o agrupamento por gestor muda isso */
    if (E.agrupar === 'gestor') porGestorCf(lista).forEach(g => grupos.push({ titulo: `${g.gNome} · ${g.cf}`, ts: g.ts }));
    else porCf(lista).forEach((ts, cf) => grupos.push({ titulo: `Equipe ${nomeArea(cf)} (${cf})`, ts }));
    const dias = Array.from({ length: nd }, (_, i) => i + 1);
    const cab = ['Grupo', 'Técnico', 'Emprestado', 'CF', 'Turno', 'Horário fixo', 'Auxiliar', ...dias.map(d => `${d} ${SEM[new Date(E.ano, E.mes, d).getDay()]}`), 'Dias trab.', 'Horas'];
    const linhas = [];
    grupos.forEach(g => ordenarPorTurno(g.ts).forEach(t => {
      const row = E.dias[t.id] || {};
      let trab = 0, mins = 0;
      const cels = dias.map(d => {
        const cel = row[d], tp = cel && TIPO[cel.c];
        if (!tp) return '';
        if (tp.trab) { trab++; mins += (horario(cel, t) || {}).min || 0; }
        return tp.curto + (ocorrencia(cel) ? '*' : '');
      });
      const emp = empTextoMes(row, E.mes);   /* v364: ao lado do nome */
      linhas.push({ t, cels, emp, empDias: dias.map(d => !!empDia(row[d])), vals: [g.titulo, t.nome, emp, t.cf, getTurnoTec(t.id) || '', t.hi && t.hf ? `${t.hi}-${t.hf}` : '', t.aux || '', ...cels, trab, fmtH(mins)] });
    }));
    return { cab, linhas, dias, nd };
  }
  const nomeArqExp = ext => `Escala-${MESES[E.mes]}-${E.ano}${E.filtro !== 'todas' ? '-' + E.filtro.replace(/^g:|^cf:/, '').replace(/[^\w-]+/g, '') : ''}.${ext}`;
  function baixar(blob, nome) {
    const u = URL.createObjectURL(blob), aEl = document.createElement('a');
    aEl.href = u; aEl.download = nome; document.body.appendChild(aEl); aEl.click(); aEl.remove();
    setTimeout(() => URL.revokeObjectURL(u), 4000);
  }
  function carregarScript(src, pronto) {
    if (pronto()) return Promise.resolve();
    return new Promise((ok, falha) => {
      const sc = document.createElement('script'); sc.src = src; sc.onload = () => pronto() ? ok() : falha(new Error('lib'));
      sc.onerror = () => falha(new Error('lib')); document.head.appendChild(sc);
    });
  }
  async function exportarMes(f) {
    const { cab, linhas, dias } = linhasExport();
    if (!linhas.length) { toast('Nenhum técnico neste filtro para exportar', 'info'); return; }
    const titulo = `Escala ${MESES[E.mes]} ${E.ano}`;
    const legenda = 'Legenda: ' + TIPOS.filter(t => !t.antigo || linhas.some(l => l.cels.some(v => v.replace('*', '') === t.curto))).map(t => `${t.curto}=${t.nome}`).join(', ') + ' · * = ocorrência (atestado médico, ausência ou técnico solo)' + (linhas.some(l => l.emp) && f === 'pdf' ? ' · contorno laranja = emprestado para outra área' : '');
    const fers = dias.filter(d => feriado(E.ano, E.mes, d)).map(d => `${d} ${feriado(E.ano, E.mes, d)}`);
    try {
      if (f === 'csv') {
        const q = v => { const x = String(v ?? ''); return /[;"\n]/.test(x) ? '"' + x.replace(/"/g, '""') + '"' : x; };
        const txt = [titulo, legenda, fers.length ? 'Feriados: ' + fers.join(', ') : '', '', cab.map(q).join(';'), ...linhas.map(l => l.vals.map(q).join(';'))].join('\r\n');
        baixar(new Blob(['\uFEFF' + txt], { type: 'text/csv;charset=utf-8;' }), nomeArqExp('csv'));
      } else if (f === 'xlsx') {
        toast('Gerando Excel…', 'info');
        await carregarScript('https://cdn.sheetjs.com/xlsx-0.20.3/package/dist/xlsx.full.min.js', () => typeof XLSX !== 'undefined');
        const aoa = [[titulo], [legenda], fers.length ? ['Feriados: ' + fers.join(', ')] : [], [], cab, ...linhas.map(l => l.vals)];
        const ws = XLSX.utils.aoa_to_sheet(aoa);
        ws['!cols'] = [{ wch: 22 }, { wch: 24 }, { wch: linhas.some(l => l.emp) ? 36 : 11 }, { wch: 6 }, { wch: 6 }, { wch: 12 }, { wch: 16 }, ...dias.map(() => ({ wch: 5 })), { wch: 9 }, { wch: 8 }];
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, `${MESES[E.mes].slice(0, 3)} ${E.ano}`);
        const buf = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
        baixar(new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), nomeArqExp('xlsx'));
      } else if (f === 'pdf') {
        toast('Gerando PDF…', 'info');
        await carregarScript('assets/vendor/jspdf-2.5.2.umd.min.js', () => !!(window.jspdf && window.jspdf.jsPDF));
        const doc = new window.jspdf.jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
        const W = 297, mg = 8, nomeW = 46, totW = 14, dW = (W - 2 * mg - nomeW - totW) / dias.length, rh = 6;
        const COR = { M: [59, 130, 246], T: [245, 158, 11], N: [139, 92, 246], P: [148, 163, 184], TR: [20, 184, 166], BP: [6, 182, 212], F: [239, 68, 68], FE: [34, 197, 94], A: [236, 72, 153], AJ: [249, 115, 22], ANJ: [220, 38, 38] };
        let y = 0;
        const cabeca = () => {
          doc.setFont('helvetica', 'bold'); doc.setFontSize(13); doc.setTextColor(20);
          doc.text(titulo, mg, 11);
          doc.setFont('helvetica', 'normal'); doc.setFontSize(7); doc.setTextColor(90);
          doc.text(doc.splitTextToSize(legenda + (fers.length ? ' · Feriados: ' + fers.join(', ') : ''), W - 2 * mg), mg, 15);
          y = 22;
          doc.setFontSize(6.5); doc.setTextColor(30);
          dias.forEach((d, i) => {
            const x = mg + nomeW + i * dW, w = new Date(E.ano, E.mes, d).getDay();
            if (feriado(E.ano, E.mes, d)) { doc.setFillColor(253, 215, 170); doc.rect(x, y, dW, rh * 1.4, 'F'); }
            else if (w === 0 || w === 6) { doc.setFillColor(214, 228, 250); doc.rect(x, y, dW, rh * 1.4, 'F'); }
            doc.text(`${SEM[w]}`, x + dW / 2, y + 3, { align: 'center' }); doc.text(String(d), x + dW / 2, y + 7, { align: 'center' });
          });
          doc.setFont('helvetica', 'bold'); doc.text('Técnico', mg + 1, y + 5); doc.text('Dias', mg + nomeW + dias.length * dW + totW / 2, y + 5, { align: 'center' });
          y += rh * 1.4;
        };
        cabeca();
        let grpAnt = null;
        linhas.forEach(l => {
          const g = l.vals[0];
          /* v364: a linha cresce com o texto do empréstimo; a quebra de página conta a altura dela e a faixa da equipe */
          doc.setFont('helvetica', 'bold'); doc.setFontSize(6);
          const empL = l.emp ? doc.splitTextToSize(l.emp, nomeW - 2) : [], hL = rh + empL.length * 2.6;
          if (y + hL + (g !== grpAnt ? rh - 1 : 0) > 206) { doc.addPage(); cabeca(); grpAnt = null; }
          if (g !== grpAnt) {
            doc.setFillColor(235, 235, 240); doc.rect(mg, y, W - 2 * mg, rh - 1, 'F');
            doc.setFont('helvetica', 'bold'); doc.setFontSize(7); doc.setTextColor(40); doc.text(String(g), mg + 1, y + 3.6);
            y += rh - 1; grpAnt = g;
          }
          doc.setFont('helvetica', 'normal'); doc.setFontSize(7); doc.setTextColor(20);
          doc.text(doc.splitTextToSize(`${l.t.nome}${l.vals[5] ? ' · ' + l.vals[5] : ''}`, nomeW - 2)[0], mg + 1, y + 4);
          doc.setFont('helvetica', 'bold'); doc.setFontSize(6);
          if (empL.length) { doc.setTextColor(150, 75, 0); doc.text(empL, mg + 1, y + 6.8); }
          l.cels.forEach((v, i) => {
            const x = mg + nomeW + i * dW, d = dias[i], w = new Date(E.ano, E.mes, d).getDay(), c = v.replace('*', ''), tp = TIPOS.find(tt => tt.curto === c);
            if (tp && COR[tp.c]) { const k = COR[tp.c]; doc.setFillColor(k[0] + (255 - k[0]) * .55, k[1] + (255 - k[1]) * .55, k[2] + (255 - k[2]) * .55); doc.rect(x + .2, y + .2, dW - .4, hL - .4, 'F'); }
            else if (feriado(E.ano, E.mes, d)) { doc.setFillColor(254, 236, 214); doc.rect(x, y, dW, hL, 'F'); }
            else if (w === 0 || w === 6) { doc.setFillColor(232, 240, 252); doc.rect(x, y, dW, hL, 'F'); }
            if (l.empDias[i]) { doc.setDrawColor(200, 100, 0); doc.setLineWidth(.6); doc.rect(x + .4, y + .4, dW - .8, hL - .8); doc.setLineWidth(.2); }
            if (v) { doc.setFont('helvetica', 'bold'); doc.setFontSize(6); doc.setTextColor(v.includes('*') ? 180 : 30, 20, 20); doc.text(v, x + dW / 2, y + 4, { align: 'center' }); }
          });
          doc.setFont('helvetica', 'bold'); doc.setFontSize(7); doc.setTextColor(20);
          doc.text(`${l.vals[l.vals.length - 2]} · ${l.vals[l.vals.length - 1]}`, mg + nomeW + dias.length * dW + totW / 2, y + 4, { align: 'center' });
          doc.setDrawColor(220); doc.line(mg, y + hL, W - mg, y + hL);
          y += hL;
        });
        doc.save(nomeArqExp('pdf'));
      }
    } catch (e) {
      window._sirIgnora?.(e, 'escala:exportar');
      toast('Não foi possível exportar agora (sem internet para carregar o Excel/PDF?)', 'error');
    }
  }

  /* ── v251: importar escala (Excel, CSV ou PDF com texto) ──
     Lê a grade: uma coluna com o nome do técnico e colunas com o número do dia.
     Células: M, T, N, P, TR, BP, F, FÉ/FE, A, AJ, ANJ (ou FOLGA, FÉRIAS, MANHÃ, TARDE…); * no fim é ignorado.
     No Excel, célula vazia com fundo vermelho = folga. Célula vazia sem cor = trabalho (opcional). */
  const normN = v => String(v ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase().replace(/[^A-Z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
  const PALAVRA_TIPO = { FOLGA: 'F', FERIAS: 'FE', FE: 'FE', ATESTADO: 'A', MANHA: 'M', TARDE: 'T', NOITE: 'N', PLANTAO: 'P', TREINAMENTO: 'TR', FALTA: 'ANJ', X: 'F', FOL: 'F' };
  function codigoDe(v) {
    const n = normN(String(v ?? '').replace(/\*/g, ''));
    if (!n) return '';
    if (TIPO[n]) return n;
    return PALAVRA_TIPO[n] || PALAVRA_TIPO[n.split(' ')[0]] || null;   /* null = texto que não é tipo */
  }
  function lev(a, b) {
    const m = a.length, n = b.length; if (Math.abs(m - n) > 2) return 9;
    let p = Array.from({ length: n + 1 }, (_, j) => j);
    for (let i = 1; i <= m; i++) { const q = [i]; for (let j = 1; j <= n; j++) q[j] = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = q; }
    return p[n];
  }
  /* acha o técnico pelo nome escrito na planilha (nome completo, primeiro nome, apelido "-inho", erro de digitação) */
  function acharTec(nomeArq, cands) {
    let n = normN(nomeArq); if (!n || n.length < 3) return null;
    const ex = cands.filter(t => normN(t.nome) === n); if (ex.length === 1) return ex[0];
    const ini = cands.filter(t => normN(t.nome).startsWith(n + ' ') || n.startsWith(normN(t.nome) + ' ')); if (ini.length === 1) return ini[0];
    const p1 = n.split(' ')[0].replace(/(ZINHO|INHO|ZINHA|INHA)$/, '');
    const por1 = cands.filter(t => normN(t.nome).split(' ')[0] === p1); if (por1.length === 1) return por1[0];
    const quase = cands.filter(t => lev(normN(t.nome).split(' ')[0], p1) <= (p1.length > 5 ? 2 : 1)); if (quase.length === 1) return quase[0];
    return null;
  }
  /* grade genérica: linhas de células { v, verm } → plano { mes: [[tec, d, c]] } */
  function lerGrade(rows, vazioTrab) {
    let hIdx = -1, colsDia = [];
    for (let i = 0; i < Math.min(rows.length, 40) && hIdx < 0; i++) {
      const nums = rows[i].map((c, j) => ({ j, n: /^\s*(\d{1,2})(\s+\S+)?\s*$/.test(String(c.v ?? '')) ? +String(c.v).trim().split(/\s+/)[0] : 0 })).filter(x => x.n >= 1 && x.n <= 31);
      if (nums.length >= 5) { hIdx = i; colsDia = nums; }
    }
    if (hIdx < 0) return { erro: 'Não achei a linha com os números dos dias (1, 2, 3…).' };
    /* dias que "voltam" (… 30, 31, 1, 2) são do mês seguinte */
    let off = 0, ant = 0; const dCol = colsDia.map(x => { if (x.n < ant) off++; ant = x.n; return { j: x.j, d: x.n, off }; });
    const primCol = Math.min(...dCol.map(x => x.j));
    /* procura primeiro nos técnicos do filtro da tela (ex.: a equipe do gestor), depois em todos que você edita */
    const vis = tecnicosVisiveis().filter(t => podeEditar(t.cf)), todos = Object.values(E.tec).filter(t => t.ativo && podeEditar(t.cf));
    const acha = nome => acharTec(nome, vis) || acharTec(nome, todos);
    const plano = [], semPar = [], achados = new Set();
    for (let i = hIdx + 1; i < rows.length; i++) {
      const r = rows[i]; let tec = null, nomeLido = '';
      for (let j = primCol - 1; j >= 0 && !tec; j--) { const v = String((r[j] || {}).v ?? '').trim(); if (v && !/^\d+$/.test(v) && codigoDe(v) === null) { nomeLido = nomeLido || v; tec = acha(v); } }
      if (!tec) { if (nomeLido && dCol.some(x => String((r[x.j] || {}).v ?? '').trim() || (r[x.j] || {}).verm)) semPar.push(nomeLido); continue; }
      achados.add(tec.id);
      dCol.forEach(x => {
        const cel = r[x.j] || {}; let c = codigoDe(cel.v);
        if (c === null) return;
        if (!c && cel.verm) c = 'F';
        if (!c && vazioTrab) c = getTurnoTec(tec.id) || 'M';
        if (!c) return;
        const dt = new Date(E.ano, E.mes + x.off, x.d);
        if (dt.getDate() !== x.d) return;
        plano.push({ tec, a: dt.getFullYear(), m: dt.getMonth(), d: x.d, c });
      });
    }
    return { plano, semPar: [...new Set(semPar)], nTec: achados.size };
  }
  const ehVermelho = rgb => { const h = String(rgb || '').replace(/^FF(?=[0-9A-F]{6}$)/i, ''); if (!/^[0-9A-F]{6}$/i.test(h)) return false; const r = parseInt(h.slice(0, 2), 16), g = parseInt(h.slice(2, 4), 16), b = parseInt(h.slice(4, 6), 16); return r > 180 && g < 120 && b < 120; };
  async function lerArquivoEscala(file, vazioTrab) {
    const nome = file.name.toLowerCase();
    if (nome.endsWith('.pdf')) {
      await carregarScript('https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.min.js', () => !!window.pdfjsLib);
      window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js';
      const pdf = await window.pdfjsLib.getDocument({ data: await file.arrayBuffer() }).promise;
      const rows = [];
      for (let pg = 1; pg <= pdf.numPages; pg++) {
        const tc = await (await pdf.getPage(pg)).getTextContent();
        const itens = tc.items.filter(it => String(it.str).trim()).map(it => ({ v: String(it.str).trim(), x: it.transform[4], y: Math.round(it.transform[5]) }));
        const linhas = new Map();
        itens.forEach(it => { const k = [...linhas.keys()].find(y => Math.abs(y - it.y) <= 2); const kk = k ?? it.y; if (!linhas.has(kk)) linhas.set(kk, []); linhas.get(kk).push(it); });
        const ord = [...linhas.entries()].sort((a, b) => b[0] - a[0]).map(([, l]) => l.sort((a, b) => a.x - b.x));
        /* colunas pelas posições dos números do cabeçalho */
        const cab = ord.find(l => l.filter(it => /^\d{1,2}$/.test(it.v) && +it.v <= 31).length >= 5);
        if (!cab) continue;
        const xs = cab.filter(it => /^\d{1,2}$/.test(it.v)).map(it => it.x);
        const passo = xs.length > 1 ? (xs[xs.length - 1] - xs[0]) / (xs.length - 1) : 10;
        const colDe = x => { let melhor = -1, dist = 1e9; xs.forEach((cx, k) => { const dd = Math.abs(cx - x); if (dd < dist) { dist = dd; melhor = k; } }); return dist <= passo * .6 ? melhor + 1 : 0; };
        ord.forEach(l => {
          const row = [{ v: '' }];
          l.forEach(it => { const k = colDe(it.x); if (k) row[k] = { v: it.v }; else if (it.x < xs[0] - passo * .6) row[0] = { v: (row[0].v ? row[0].v + ' ' : '') + it.v }; });
          rows.push(l === cab ? [{ v: '' }, ...cab.filter(it => /^\d{1,2}$/.test(it.v)).map(it => ({ v: it.v }))] : row);
        });
      }
      if (!rows.length) return { erro: 'O PDF não tem texto legível (parece ser imagem ou foto). Use Excel ou CSV.' };
      return lerGrade(rows, vazioTrab);
    }
    await carregarScript('https://cdn.sheetjs.com/xlsx-0.20.3/package/dist/xlsx.full.min.js', () => typeof XLSX !== 'undefined');
    const wb = nome.endsWith('.csv')
      ? XLSX.read(await file.text(), { type: 'string', FS: (await file.slice(0, 2000).text()).split(';').length > (await file.slice(0, 2000).text()).split(',').length ? ';' : ',' })
      : XLSX.read(await file.arrayBuffer(), { type: 'array', cellStyles: true, sheetStubs: true });
    const ws = wb.Sheets[wb.SheetNames[0]];
    if (!ws || !ws['!ref']) return { erro: 'Planilha vazia.' };
    const rg = XLSX.utils.decode_range(ws['!ref']), rows = [];
    for (let r = rg.s.r; r <= Math.min(rg.e.r, 400); r++) {
      const row = [];
      for (let c = rg.s.c; c <= Math.min(rg.e.c, 80); c++) {
        const cel = ws[XLSX.utils.encode_cell({ r, c })];
        const fill = cel && cel.s && (cel.s.fgColor || (cel.s.fill && cel.s.fill.fgColor)) || null;
        row.push({ v: cel ? (cel.w ?? cel.v) : '', verm: !!(fill && ehVermelho(fill.rgb)) });
      }
      rows.push(row);
    }
    return lerGrade(rows, vazioTrab);
  }
  function importarEscala() {
    const dlg = document.createElement('div');
    dlg.className = 'esc-dlg-fundo';
    if (_escReact()) window.SirReact.montarEscala({ janela: dlg }, { janela: { tipo: 'importar', rotMes: `${MESES[E.mes]} ${E.ano}` } });   /* v298 (parte 10c) */
    else dlg.innerHTML = `<form class="esc-dlg esc-dlg-imp" novalidate role="dialog" aria-modal="true" aria-labelledby="esc-imp-t">
      <h3 id="esc-imp-t">Importar escala <small>${MESES[E.mes]} ${E.ano}</small></h3>
      <p class="esc-dica">Dica: filtre a tela pela equipe (gestor) antes, para nomes curtos serem achados certo. Excel (.xlsx), CSV ou PDF com texto. A planilha precisa ter o nome do técnico numa coluna e os dias (1, 2, 3…) no cabeçalho. Use letras (M, T, F, FÉ, A…) ou, no Excel, fundo vermelho para folga. Dias que passam do dia 31 (1, 2, 3…) entram no mês seguinte.</p>
      <label class="esc-campo"><span>Arquivo</span><input type="file" name="arq" accept=".xlsx,.xls,.csv,.pdf"></label>
      <label class="esc-pm-folga-chk"><input type="checkbox" name="vazio"><span>Célula vazia = dia de trabalho no turno do técnico</span></label>
      <div class="esc-imp-res" aria-live="polite"></div>
      <div class="esc-dlg-acoes"><span class="esc-pal-esp"></span>
        <button type="button" data-a="cancelar">Cancelar</button><button type="button" data-a="ler">Ler arquivo</button><button type="submit" class="esc-ok" disabled>Aplicar na escala</button></div></form>`;
    const form = dlg.querySelector('form'), res = form.querySelector('.esc-imp-res'), ok = form.querySelector('.esc-ok');
    let plano = null;
    const invalida = () => { plano = null; ok.disabled = true; res.textContent = ''; };
    form.arq.addEventListener('change', invalida); form.vazio.addEventListener('change', invalida);
    abrirDialogo(dlg, async (fm, acao) => {
      if (acao === 'ler') {
        const f = fm.arq.files && fm.arq.files[0];
        if (!f) { toast('Escolha o arquivo da escala', 'info'); return false; }
        if (f.size > 8 * 1024 * 1024) { toast('Arquivo grande demais (máx. 8 MB)', 'error'); return false; }
        if (!window.sirArquivoOk(f, 8, ['.xlsx', '.xls', '.csv', '.pdf'])) return false;   /* v275 */
        res.textContent = 'Lendo…';
        try {
          const r = await lerArquivoEscala(f, fm.vazio.checked);
          if (r.erro) { res.innerHTML = `<p class="esc-imp-err">${esc(r.erro)}</p>`; return false; }
          plano = r.plano;
          const porTec = new Map();
          plano.forEach(x => { const k = x.tec.id; if (!porTec.has(k)) porTec.set(k, { nome: x.tec.nome, n: 0, f: 0 }); const o = porTec.get(k); o.n++; if (x.c === 'F') o.f++; });
          const mudam = plano.filter(x => { const at = celEm(x.tec.id, x.a, x.m, x.d); return (at ? at.c : '') !== x.c; }).length;
          res.innerHTML = `<p><b>${r.nTec}</b> técnico(s) reconhecido(s) · <b>${plano.length}</b> dia(s) lidos · <b>${mudam}</b> mudam a escala atual.</p>
            <ul class="esc-imp-lista">${[...porTec.values()].map(o => `<li>${esc(o.nome)}: ${o.n} dia(s), ${o.f} folga(s)</li>`).join('')}</ul>
            ${r.semPar.length ? `<p class="esc-imp-err">Não reconhecidos (ficam de fora): ${esc(r.semPar.join(', '))}</p>` : ''}`;
          ok.disabled = !plano.length;
        } catch (e) {
          window._sirIgnora?.(e, 'escala:importar');
          res.innerHTML = '<p class="esc-imp-err">Não consegui ler o arquivo (sem internet para carregar o leitor, ou formato diferente).</p>';
        }
        return false;
      }
      if (!plano || !plano.length) return false;
      plano.forEach(x => marcarEm(x.a, x.m, x.tec.id, x.d, { c: x.c }));
      clearTimeout(E.tPend); enviarPendentes();
      desenhar();
      toast(`${plano.length} dia(s) importados na escala`, 'success');
      return true;
    });
  }

  /* ── Eventos ── */
  let pintando = false, ultimaCel = null;
  function pintar(td) {
    if (!td || !td.classList.contains('esc-ed') || td === ultimaCel) return;
    ultimaCel = td;
    const c = E.pincel === 'X' ? '' : E.pincel;
    const id = td.dataset.id, d = +td.dataset.d;
    const atual = (E.dias[id] || {})[d];
    if ((atual ? atual.c : '') === c) return;
    marcar(id, d, c);
    const gr = _escGradesDe(td.closest('#escala-modal'));
    if (gr) { _escGrades(gr); return; }   /* v295: a célula é do React — redesenha pelos dados */
    TIPOS.forEach(t => td.classList.remove('esc-c-' + t.c));
    if (c) td.classList.add('esc-c-' + c);
    const cel = (E.dias[id] || {})[d];
    td.innerHTML = (c ? TIPO[c].curto : '') + (cel && cel.ax ? '<i class="esc-ax" aria-hidden="true"></i>' : '');
  }
  function sincronizarLegenda(ov) {
    const pop = ov.querySelector('#esc-leg-pop');
    const btn = ov.querySelector('[data-esc="legenda"]');
    if (!pop || !btn) return;
    if (E.legendaAberta) pop.innerHTML = legendaCompleta();
    pop.hidden = !E.legendaAberta;
    btn.setAttribute('aria-expanded', String(E.legendaAberta));
    btn.classList.toggle('on', E.legendaAberta);
  }
  /* v373: hover vivo na grade — a célula inclina com o cursor e a coluna do dia, a linha do técnico
     e o cabeçalho do dia acendem juntos. Só mouse; a inclinação some ao sair e com movimento reduzido. */
  function ligarHoverGrade(ov) {
    let ultTd = null;
    const limpaMarcas = () => {
      ov.querySelectorAll('.esc-hov-d,.esc-hov-r,.esc-hov-cel').forEach(n => n.classList.remove('esc-hov-d', 'esc-hov-r', 'esc-hov-cel'));
    };
    const zeraTilt = td => { if (td) { td.style.removeProperty('--rx'); td.style.removeProperty('--ry'); } };
    ov.addEventListener('pointermove', e => {
      if (e.pointerType && e.pointerType !== 'mouse') return;
      if (pintando) return;
      const td = e.target.closest && e.target.closest('td.esc-cel');
      if (!td || !td.closest('table')) { if (ultTd) { zeraTilt(ultTd); ultTd = null; limpaMarcas(); } return; }
      const r = td.getBoundingClientRect();
      if (r.width && r.height) {
        td.style.setProperty('--rx', ((0.5 - (e.clientY - r.top) / r.height) * 12).toFixed(2) + 'deg');
        td.style.setProperty('--ry', (((e.clientX - r.left) / r.width - 0.5) * 12).toFixed(2) + 'deg');
      }
      if (td === ultTd) return;
      zeraTilt(ultTd); ultTd = td;
      limpaMarcas();
      td.classList.add('esc-hov-cel');
      const tr = td.parentElement, tab = td.closest('table'), idx = td.cellIndex;
      if (tr && !tr.classList.contains('esc-grupo')) tr.querySelectorAll('td.esc-cel').forEach(c => c.classList.add('esc-hov-r'));
      Array.from(tab.rows).forEach(row => { const c = row.cells[idx]; if (c && c.classList.contains('esc-cel')) c.classList.add('esc-hov-d'); });
      const cab = tab.tHead && tab.tHead.rows[0] && tab.tHead.rows[0].cells[idx];
      if (cab) cab.classList.add('esc-hov-d');
    });
    ov.addEventListener('pointerleave', () => { zeraTilt(ultTd); ultTd = null; limpaMarcas(); });
  }
  function ligarEventos(ov) {
    ov.addEventListener('click', e => {
      if (E.legendaAberta && !e.target.closest('#esc-leg-pop') && !e.target.closest('[data-esc="legenda"]')) {
        E.legendaAberta = false;
        sincronizarLegenda(ov);
      }
      if (e.target.closest('.esc-wa-btn')) return;
      const b = e.target.closest('[data-esc]');
      if (b) {
        const a = b.dataset.esc;
        if (a === 'vista') { E.semIni = null; E.vista = b.dataset.v; E.pincel = null; E.pincelAberto = false; carregar(); }
        else if (a === 'ant' || a === 'prox') {
          const s = a === 'ant' ? -1 : 1;
          if (E.vista === 'ano') E.ano += s;
          else if (E.vista === 'dia' || E.vista === 'semana') {
            const dt = new Date(E.ano, E.mes, E.dia + s * (E.vista === 'semana' ? 7 : 1));
            const mudou = dt.getMonth() !== E.mes || E.vista === 'semana';
            E.ano = dt.getFullYear(); E.mes = dt.getMonth(); E.dia = dt.getDate();
            if (!mudou) { desenhar(); return; }
          }
          else { const dt = new Date(E.ano, E.mes + s, 1); E.ano = dt.getFullYear(); E.mes = dt.getMonth(); E.dia = Math.min(E.dia, diasNoMes(E.ano, E.mes)); }
          carregar();
        }
        else if (a === 'hoje') { E.semIni = null; E._vistaDesenhada = ''; E.ano = hoje.getFullYear(); E.mes = hoje.getMonth(); E.dia = hoje.getDate(); carregar(); }
        else if (a === 'recarregar') carregar();
        else if (a === 'filtro-pill') { E.filtro = b.dataset.f; desenhar(); }
        else if (a === 'filtros-toggle') { E.filtrosAbertos = !E.filtrosAbertos; desenhar(); }
        else if (a === 'toggle-pincel') { E.pincelAberto = !(E.pincelAberto || E.pincel); if (!E.pincelAberto) E.pincel = null; desenhar(); }
        else if (a === 'pincel') { E.pincel = b.dataset.c || null; if (!E.pincel) E.pincelAberto = false; else E.pincelAberto = true; desenhar(); }
        else if (a === 'legenda') { E.legendaAberta = !E.legendaAberta; sincronizarLegenda(ov); }
        else if (a === 'fav-tec') { e.stopPropagation(); escFavToggle(b.dataset.id); }
        else if (a === 'copiar-dia') copiarEscalaDia();
        else if (a === 'copiar-tel') {
          e.stopPropagation();
          copiarTexto(b.dataset.tel || '').then(() => toast(`Telefone de ${b.dataset.nome || 'técnico'} copiado!`, 'success')).catch(() => {});
        }
        else if (a === 'live-nav') {
          const track = ov.querySelector('.esc-live-track');
          if (track) track.scrollBy({ left: (Number(b.dataset.dir) || 1) * Math.max(260, track.clientWidth * 0.65), behavior: 'smooth' });
        }
        else if (a === 'novo') editorTecnico(null);
        else if (a === 'tec') editorTecnico(b.dataset.id);
        else if (a === 'equipes') gerenciadorEquipes(null);
        else if (a === 'transf-grupo') gerenciadorEquipes({
          cf: b.dataset.cf || '',
          deChave: b.dataset.gkey || '__sem__',
          deNome: b.dataset.gnome || '',
          deEmail: b.dataset.gemail || ''
        });
        else if (a === 'irmes') { E.mes = +b.dataset.m; E.vista = 'mes'; carregar(); }
        else if (a === 'preencher') preencherMes();
        else if (a === 'limpar-escala') limparEscala();
        else if (a === 'emprestimos') relatorioEmprestimos();
        else if (a === 'copiar') repetirMesAnterior();
        else if (a === 'dia-ed') editorDia(b.dataset.id, +b.dataset.a, +b.dataset.m, +b.dataset.d);
        else if (a === 'irdia') { E.ano = +b.dataset.a; E.mes = +b.dataset.m; E.dia = +b.dataset.d; E.vista = 'dia'; carregar(); }
        else if (a === 'agrupar') {
          const g = b.dataset.g;
          E.agrupar = (g === 'cf' || g === 'gestor') ? g : 'turno';
          try { localStorage.setItem('sir_esc_agrupar', E.agrupar); } catch (err) { window._sirIgnora?.(err, 'escala:agrupar'); }
          desenhar();
        }
        else if (a === 'importar') importarEscala();
        else if (a === 'exp') {
          const det = b.closest('details'); if (det) det.open = false;
          exportarMes(b.dataset.f);
        }
        else if (a === 'ordem') {
          const o = b.dataset.o;
          E.ordem = (o === 'mt' || o === 'tm') ? o : 'nome';
          try { localStorage.setItem('sir_esc_ordem', E.ordem); } catch (err) { window._sirIgnora?.(err, 'escala:ordem'); }
          desenhar();
        }
        else if (a === 'ir-furo') {
          const d = +b.dataset.d, wrap = ov.querySelector('.esc-tabela-wrap');
          const cel = wrap && wrap.querySelector(`tfoot td[data-cov-d="${d}"]`);
          if (cel) wrap.scrollTo({ left: Math.max(0, cel.offsetLeft - 260), behavior: 'smooth' });
        }
        else if (a === 'set-turno') {
          const id = b.dataset.id, t = E.tec[id];
          if (!t || !podeEditar(t.cf)) return;
          const atual = getTurnoTec(id);
          const prox = { '': 'M', 'M': 'T', 'T': 'N', 'N': 'P', 'P': '' }[atual] || '';
          setTurnoTec(id, prox);
          desenhar();
          salvarTec({ ...t, turno: prox });
        }
        return;
      }
      const td = e.target.closest('td.esc-cel.esc-ed');
      if (td && !E.pincel) editorDia(td.dataset.id, E.ano, E.mes, +td.dataset.d);
    });
    ov.addEventListener('change', e => {
      const b = e.target.closest('[data-esc="filtro"]'); if (b) { E.filtro = b.value; desenhar(); return; }
      const bg = e.target.closest('[data-esc="filtro-gestor"]'); if (bg) { E.filtroGestor = bg.value; desenhar(); }
    });
    ov.addEventListener('input', e => {
      const b = e.target.closest('[data-esc="busca"]'); if (!b) return;
      E.busca = b.value;
      clearTimeout(b._t); b._t = setTimeout(() => { desenhar(); const n = ov.querySelector('[data-esc="busca"]'); if (n) { n.focus(); n.setSelectionRange(n.value.length, n.value.length); } }, 250);
    });
    /* pincel: clique e arraste (mouse, caneta ou dedo) */
    ov.addEventListener('pointerdown', e => {
      if (!E.pincel) return;
      const td = e.target.closest('td.esc-cel.esc-ed'); if (!td) return;
      e.preventDefault(); pintando = true; ultimaCel = null; pintar(td);
    });
    ov.addEventListener('pointermove', e => {
      if (!pintando) return;
      const el = document.elementFromPoint(e.clientX, e.clientY);
      pintar(el && el.closest && el.closest('td.esc-cel.esc-ed'));
    });
    window.addEventListener('pointerup', () => { if (pintando) { pintando = false; ultimaCel = null; desenharTotais(); } });
    /* teclado na grade: setas andam, Enter abre o dia (ou marca com o pincel) */
    ov.addEventListener('keydown', e => {
      const td = e.target.closest && e.target.closest('td.esc-cel');
      if (!td) {
        if (e.key === 'Escape' && !ov.querySelector('.esc-dlg-fundo')) {
          if (E.legendaAberta) { E.legendaAberta = false; sincronizarLegenda(ov); }
          else if (E.pincel || E.pincelAberto) { E.pincel = null; E.pincelAberto = false; desenhar(); }
          else fecharEscala();
        }
        return;
      }
      const mov = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0] }[e.key];
      if (mov) {
        e.preventDefault();
        const linhas = [...ov.querySelectorAll('.esc-tabela tbody tr:not(.esc-grupo)')];
        const r = linhas.indexOf(td.parentElement), cIdx = [...td.parentElement.children].indexOf(td);
        const nl = linhas[r + mov[0]], alvo = nl && nl.children[cIdx + mov[1]];
        if (alvo && alvo.classList.contains('esc-cel')) { td.tabIndex = -1; alvo.tabIndex = 0; alvo.focus(); if (alvo.dataset.id) E.ultCel = [alvo.dataset.id, +alvo.dataset.d]; }
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        if (!td.classList.contains('esc-ed')) return;
        if (E.pincel) { ultimaCel = null; pintar(td); desenharTotais(); } else editorDia(td.dataset.id, E.ano, E.mes, +td.dataset.d);
      } else if (e.key === 'Escape' && !ov.querySelector('.esc-dlg-fundo')) {
        if (E.legendaAberta) { E.legendaAberta = false; sincronizarLegenda(ov); }
        else if (E.pincel || E.pincelAberto) { E.pincel = null; E.pincelAberto = false; desenhar(); }
        else fecharEscala();
      }
    });
  }
  function desenharTotais() {
    const gr = _escGradesDe(document.getElementById('escala-modal'));
    if (gr) { if (E.vista === 'mes') _escGrades(gr); return; }   /* v295: totais e cobertura saem do React */
    document.querySelectorAll('#escala-modal .esc-tabela tbody tr:not(.esc-grupo)').forEach(tr => {
      const tot = tr.querySelector('.esc-tot'), cel = tr.querySelector('.esc-cel'); if (!tot || !cel) return;
      const row = E.dias[cel.dataset.id] || {}, tecRow = E.tec[cel.dataset.id];
      const vals = Object.values(row), n = vals.filter(c => TIPO[c.c] && TIPO[c.c].trab).length;
      const mins = vals.reduce((acc, c) => acc + ((horario(c, tecRow) || {}).min || 0), 0);
      tot.innerHTML = `${n}<small class="esc-tot-h">${fmtH(mins)}</small>`;
    });
    const ov = document.getElementById('escala-modal');
    if (!ov || E.vista !== 'mes') return;
    const lista = tecnicosVisiveis(), nd = diasNoMes(E.ano, E.mes);
    const cov = resumoCoberturaMes(lista, nd);
    const barEl = ov.querySelector('#esc-cov-bar');
    if (barEl) {
      barEl.outerHTML = coberturaBarraHtml(cov);
      if (typeof lucide !== 'undefined') lucide.createIcons({ nodes: Array.from(ov.querySelectorAll('#esc-cov-bar [data-lucide]')) });
    }
    const tfoot = ov.querySelector('.esc-tabela tfoot');
    if (tfoot) {
      const ehHoje = d => E.ano === hoje.getFullYear() && E.mes === hoje.getMonth() && d === hoje.getDate();
      const semana = d => new Date(E.ano, E.mes, d).getDay();
      tfoot.outerHTML = coberturaFootHtml(cov, ehHoje, semana);
    }
  }

  /* ── Abrir / fechar ── */
  let _voltaAbrir = null;
  try { window.matchMedia('(max-width: 760px)').addEventListener('change', () => { if (E.vista === 'semana') desenhar(); }); } catch (e) { window._sirIgnora?.(e, 'escala:mq'); }

  function openEscala() {
    _voltaAbrir = document.activeElement;
    if (!podeVer()) { toast('A escala é para Gestor para cima (entre com a sua conta)', 'error'); return; }
    let ov = document.getElementById('escala-modal');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'escala-modal'; ov.className = 'modal-overlay esc-overlay';
      ov.innerHTML = `<div class="modal-content esc-janela" role="dialog" aria-modal="true" aria-labelledby="esc-t">
        <div class="esc-hud-bg" aria-hidden="true"></div>
        <div class="modal-header">
          <button type="button" class="esc-back-btn" data-esc-fechar aria-label="Voltar ao SIR"><i data-lucide="arrow-left"></i><span>Voltar</span></button>
          <div class="modal-title" id="esc-t"><i data-lucide="calendar-clock"></i><span id="esc-t-txt"><span>Escala</span></span></div>
          <span class="esc-status" id="esc-status" aria-live="polite"></span>
          <button type="button" class="esc-hud-btn" data-esc="legenda" aria-expanded="false" aria-controls="esc-leg-pop" title="Mostrar legenda"><i data-lucide="help-circle"></i><span>Legenda</span></button>
        </div>
        <div class="esc-leg-pop" id="esc-leg-pop" role="region" aria-label="Legenda da escala" hidden></div>
        <div class="esc-corpo"></div></div>`;
      ov.addEventListener('click', e => { if (e.target === ov || e.target.closest('[data-esc-fechar]')) fecharEscala(); });
      ligarEventos(ov); ligarArrastoSemana(ov); ligarHoverGrade(ov);
      document.body.appendChild(ov);
      if (typeof lucide !== 'undefined') lucide.createIcons({ nodes: Array.from(ov.querySelectorAll('[data-lucide]')) });
    }
    /* v388: sempre abre em Mês e na CF de origem de cada pessoa (dev: Norte 2 = NO2); pode mudar pelo menu */
    const us = usuario() || {};
    const origem = us.areaOrigem || (us.nivel === 'dev' ? 'NO2' : '');
    const hojeEsc = new Date();
    E.vista = 'mes'; E.ano = hojeEsc.getFullYear(); E.mes = hojeEsc.getMonth(); E.dia = hojeEsc.getDate();
    if (origem && CF_NAMES[origem]) E.filtro = 'cf:' + origem;
    else if (areasEditaveis().length) E.filtro = 'minhas';
    /* sempre abre na linha do tempo de hoje: prévia de quem está escalado */
    E.vista = 'dia'; E.pincel = null; E.pincelAberto = false; E.legendaAberta = false;
    sincronizarLegenda(ov);
    E.semIni = null;
    { const n = new Date(); hoje.setTime(n.getTime()); E.ano = n.getFullYear(); E.mes = n.getMonth(); E.dia = n.getDate(); }
    ov.classList.add('active');
    document.body.classList.add('esc-aberta');
    carregar();
    escFavPull();
    clearInterval(E.tAuto);
    E.tAuto = setInterval(() => { if (!document.hidden && !pintando && !ov.querySelector('.esc-dlg-fundo')) carregar(true); }, 60000);
    setTimeout(() => { const f = ov.querySelector('.esc-back-btn'); if (f) f.focus(); }, 50);
  }
  function fecharEscala() {
    const ov = document.getElementById('escala-modal'); if (!ov) return;
    enviarPendentes();
    ov.classList.remove('active');
    document.body.classList.remove('esc-aberta');
    clearInterval(E.tAuto);
    E.pincel = null; E.pincelAberto = false; E.legendaAberta = false;
    sincronizarLegenda(ov);
    if (_voltaAbrir && document.contains(_voltaAbrir) && _voltaAbrir.offsetParent) _voltaAbrir.focus({ preventScroll: true });
  }
  window.openEscala = openEscala;
  window.addEventListener('online', () => escFavPull());
  window.SirEscala = { abrir: openEscala, fechar: fecharEscala, TIPOS };
})();
