/* ══════════════════════════════════════════════════════════════
   v346 — Estatísticas de uso do painel (só o Desenvolvedor lê)
   Guarda, por pessoa e por semana (quarta 00:00 → terça 23:59, horário de Brasília), só contagens:
   acessos e logins por dia/hora, tempo ativo por dia, tempo em cada tema, trocas de tema e telas abertas.
   Nunca o conteúdo (tickets, notas, buscas) nem a rede/IP.
   Só entra quem aceitou a versão atual dos termos; quem pediu para não ser contado fica em 'fora:'.
   Mora numa instância própria do NotesStore ('uso'), sem mexer nas notas. Some sozinho depois de 12 semanas.
   Chaves: u:<semana>:<email> · fora:<email> · limpo
   ══════════════════════════════════════════════════════════════ */
export const USO_SEMANAS = 12;
const BR = -3 * 3600000, DIA = 86400000;
const TEMAS = ['natal', 'reveillon', 'dark', 'light', 'claro'];

/* { sem: 'AAAA-MM-DD' da quarta-feira, d: 0 (quarta) … 6 (terça), h: 0–23 } */
export function usoQuando(ms) {
  const x = new Date(ms + BR), d = (x.getUTCDay() + 4) % 7;
  return { sem: new Date(x.getTime() - d * DIA).toISOString().slice(0, 10), d, h: x.getUTCHours() };
}
const num = (v, max) => Math.max(0, Math.min(max, Math.round(Number(v) || 0)));
const mais = (o, k, n) => { if (n > 0) o[k] = (o[k] || 0) + n; };
const vazio = () => ({ a: {}, l: {}, s: {}, t: {}, tt: {}, f: {}, cel: 0, at: 0 });

/* st = storage do Durable Object · devolve o objeto da resposta */
export async function usoOp(st, b, agora = Date.now()) {
  const q = usoQuando(agora), em = String(b.em || '').slice(0, 120);
  if (b.op === 'somar') {
    if (!em || await st.get('fora:' + em)) return { ok: true, fora: true };
    const k = `u:${q.sem}:${em}`, r = (await st.get(k)) || vazio(), d = b.d || {}, dh = q.d + '-' + q.h;
    mais(r.a, dh, num(d.a, 5));
    mais(r.l, dh, num(d.l, 1));
    if (d.a && d.cel === true) r.cel = (r.cel || 0) + num(d.a, 5);
    for (const [t, s] of Object.entries(d.t || {})) if (TEMAS.includes(t)) { const n = num(s, 1800); mais(r.t, t, n); mais(r.s, q.d, n); }
    for (const [t, n] of Object.entries(d.tt || {})) { const p = t.split('>'); if (p.length === 2 && p[0] !== p[1] && p.every(x => TEMAS.includes(x))) mais(r.tt, t, num(n, 20)); }
    for (const [f, v] of Object.entries(d.f || {}).slice(0, 40)) {
      if (!/^[a-z0-9-]{2,24}$/.test(f) || !Array.isArray(v) || (!Object.prototype.hasOwnProperty.call(r.f, f) && Object.keys(r.f).length >= 60)) continue;
      const x = r.f[f] || [0, 0, 0];   /* [aberturas, segundos, fechou rápido] */
      r.f[f] = [x[0] + num(v[0], 50), x[1] + num(v[1], 1800), x[2] + num(v[2], 50)];
    }
    r.at = agora;
    await st.put(k, r);
    if ((await st.get('limpo')) !== q.sem) {   /* uma vez por semana: apaga o que passou do prazo */
      const lim = usoQuando(agora - (USO_SEMANAS - 1) * 7 * DIA).sem;
      const velhos = [...(await st.list({ prefix: 'u:', end: 'u:' + lim })).keys()];
      for (let i = 0; i < velhos.length; i += 128) await st.delete(velhos.slice(i, i + 128));
      await st.put('limpo', q.sem);
    }
    return { ok: true };
  }
  if (b.op === 'ler') {
    const todas = [...(await st.list({ prefix: 'u:' })).entries()];
    const lim = usoQuando(agora - (USO_SEMANAS - 1) * 7 * DIA).sem;
    const semanas = [...new Set([q.sem, ...todas.map(([k]) => k.slice(2, 12))])].filter(s => s >= lim).sort().reverse();
    const sem = semanas.includes(b.sem) ? b.sem : q.sem;
    const ant = new Date(Date.parse(sem) - 7 * DIA).toISOString().slice(0, 10);
    const de = s => todas.filter(([k]) => k.startsWith('u:' + s + ':')).map(([k, r]) => ({ em: k.slice(13), ...r }));
    const fora = [...(await st.list({ prefix: 'fora:' })).keys()].map(k => k.slice(5));
    return { ok: true, agora: q, semanas, sem, itens: de(sem), anterior: de(ant), fora };
  }
  if (b.op === 'meu' || b.op === 'apagar') {
    const meus = [...(await st.list({ prefix: 'u:' })).entries()].filter(([k]) => k.slice(13) === em);
    if (b.op === 'meu') return { ok: true, fora: !!(await st.get('fora:' + em)), semanas: meus.map(([k, r]) => ({ semana: k.slice(2, 12), ...r })) };
    for (const [k] of meus) await st.delete(k);
    if (b.conta) await st.delete('fora:' + em);   /* conta excluída: não sobra nada */
    return { ok: true, n: meus.length };
  }
  if (b.op === 'fora') {   /* deixar de contar a pessoa (e apagar o que havia) ou voltar a contar */
    if (!em) return { error: 'email' };
    if (b.sim === true) { await st.put('fora:' + em, agora); await usoOp(st, { op: 'apagar', em }, agora); }
    else await st.delete('fora:' + em);
    return { ok: true };
  }
  return { error: 'op' };
}

export async function usoPedir(env, corpo) {
  const r = await env.NOTES.get(env.NOTES.idFromName('uso')).fetch('https://notes/uso', { method: 'POST', body: JSON.stringify(corpo) });
  return r.json();
}
