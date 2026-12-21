// Parte 8 da migração: os gráficos do painel em React (mesmo desenho SVG de antes, agora em JSX).
//  - GraficoAreas: "RAL/REC por área" de cada grupo (antes _v2ChartSVG / _v2ChartSVGH em js/charts-v2.js):
//      colunas em 3D no computador; no celular (estreito e com mais de 4 áreas), barras deitadas.
//      Cor pela quantidade, como nos cards: 1–5 verde · 6–9 amarelo · 10+ vermelho.
//  - LinhaTempo: Linha do Tempo por hora de abertura (antes _tlSVG / _tlYAxis em js/timeline.js):
//      ≤ 24h embaixo, > 24h em cima, coluna da hora atual ("agora") e hora de pico destacadas.
// Os cliques (abrir a lista), o balão e a rolagem continuam nos arquivos de sempre: aqui só o desenho.
// Os números são formatados como antes (toFixed / texto do JS), para o SVG sair idêntico.

const f1 = (n) => n.toFixed(1);
const sevDe = (v) => (v >= 10 ? 'crit' : v >= 6 ? 'warn' : 'ok');
const SEVS = ['ok', 'warn', 'crit'];

export function niceMax(v) {
  if (v <= 4) return 4;
  const raw = v / 4, p = Math.pow(10, Math.floor(Math.log10(raw)));
  const m = [1, 2, 2.5, 5, 10].find((m) => m * p >= raw);
  return m * p * 4;
}

/* coluna em 3D: frente com degradê + lateral escura + tampa clara */
function Barra3D({ x, w, top, base, fillId, col, d, shineId }) {
  const h = Math.max(0, base - top);
  if (h <= 0) return null;
  const side = `M${f1(x + w)} ${f1(base)} L${f1(x + w + d)} ${f1(base - d)} L${f1(x + w + d)} ${f1(top - d)} L${f1(x + w)} ${f1(top)} Z`;
  const cap = `M${f1(x)} ${f1(top)} L${f1(x + d)} ${f1(top - d)} L${f1(x + w + d)} ${f1(top - d)} L${f1(x + w)} ${f1(top)} Z`;
  return (
    <g className="g-bar">
      <path d={side} style={{ fill: col }} fillOpacity=".9" /><path d={side} fill="#000" fillOpacity=".42" />
      <rect x={f1(x)} y={f1(top)} width={f1(w)} height={f1(h)} fill={`url(#${fillId})`} style={{ stroke: col }} strokeOpacity=".7" strokeWidth=".8" />
      {shineId && <rect x={f1(x)} y={f1(top)} width={f1(w)} height={f1(h)} fill={`url(#${shineId})`} pointerEvents="none" />}
      <path d={cap} style={{ fill: col }} /><path d={cap} fill="#fff" fillOpacity=".38" />
    </g>
  );
}

function GradeY({ max, y, x1, x2, padL, opac }) {
  return [0, 1, 2, 3, 4].map((k) => {
    const v = (max / 4) * k, yy = y(v);
    return [
      <line key={'l' + k} className="g-grid" x1={x1} x2={x2} y1={yy} y2={yy} strokeDasharray={k ? '3 4' : ''} opacity={k ? opac : 0.9} />,
      <text key={'t' + k} className="g-axis" x={padL - 6} y={yy + 3.5} textAnchor="end">{Math.round(v * 10) / 10}</text>,
    ];
  });
}

/* celular: barras deitadas, uma linha por área, número no fim da barra */
function AreasDeitado({ tk, rows, width, uid }) {
  const W = Math.max(240, Math.round(width));
  const rowH = 30, padL = 46, padR = 34, padT = 18, padB = 8;
  const n = rows.length, H = padT + padB + rowH * Math.max(1, n);
  const max = niceMax(Math.max(1, ...rows.map((r) => r[tk])));
  const iw = W - padL - padR, x = (v) => padL + (v / max) * iw, bh = 16;
  const id = 'gh' + tk + (uid || '');
  const T = tk.toUpperCase();
  return (
    <svg className="v2-chart-svg v2-chart-h" viewBox={`0 0 ${W} ${H}`} width={W} height={H} role="group" aria-label={`${T} por área`}>
      <defs>
        {SEVS.map((sv) => (
          <linearGradient key={sv} id={id + sv} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" style={{ stopColor: `var(--v2-${sv})` }} stopOpacity=".62" />
            <stop offset="100%" style={{ stopColor: `var(--v2-${sv})` }} stopOpacity="1" />
          </linearGradient>
        ))}
      </defs>
      {[0, 1, 2, 3, 4].map((k) => {
        const v = (max / 4) * k, xx = x(v);
        return [
          <line key={'l' + k} className="g-grid" x1={f1(xx)} x2={f1(xx)} y1={padT - 4} y2={H - padB} strokeDasharray={k ? '3 4' : ''} opacity={k ? 0.4 : 0.9} />,
          <text key={'t' + k} className="g-axis" x={f1(xx)} y={padT - 7} textAnchor="middle">{Math.round(v * 10) / 10}</text>,
        ];
      })}
      {rows.map((r, i) => {
        const v = r[tk], cy = padT + rowH * i + rowH / 2, sv = sevDe(v), col = `var(--v2-${sv})`;
        const label = `${T} ${r.cf}: ${v}`, w = Math.max(0, x(v) - padL);
        return (
          <g key={r.cf} className="g-col" data-chart-cf={r.cf} data-chart-tk={tk} role="button" tabIndex={0} aria-label={label}>
            <title>{`${label} — toque para abrir a lista`}</title>
            <rect className="g-hit" x="0" y={f1(cy - rowH / 2)} width={W} height={rowH} />
            <text className={`g-x${r.mine ? ' mine' : ''}`} x={padL - 8} y={f1(cy + 4)} textAnchor="end">{r.cf}</text>
            {v ? (
              <>
                <rect className="g-bar" x={padL} y={f1(cy - bh / 2)} width={f1(w)} height={bh} rx="4" fill={`url(#${id + sv})`} />
                <text className="g-val" x={f1(padL + w + 6)} y={f1(cy + 4)} style={{ fill: col }}>{v}</text>
              </>
            ) : (
              <>
                <line className="g-zero" x1={padL} x2={padL + 8} y1={cy} y2={cy} strokeWidth="2" />
                <text className="g-val g-val-zero" x={padL + 14} y={f1(cy + 4)}>0</text>
              </>
            )}
          </g>
        );
      })}
    </svg>
  );
}

export function GraficoAreas({ tk, rows, width, uid }) {
  if (!rows.length) return <div className="v2-chart-empty">Nenhuma área para mostrar</div>;
  if (width < 420 && rows.length > 4) return <AreasDeitado tk={tk} rows={rows} width={width} uid={uid} />;
  const W = Math.max(260, Math.round(width));
  const tilt = rows.length && (W - 40) / rows.length < 26;
  const H = 172, padL = 30, padR = 10, padT = 24, padB = tilt ? 36 : 26;
  const max = niceMax(Math.max(1, ...rows.map((r) => r[tk])));
  const n = rows.length, iw = W - padL - padR, ih = H - padT - padB;
  const band = n ? iw / n : iw;
  const x = (i) => padL + band * (i + 0.5);
  const dep = Math.max(3, Math.min(8, band * 0.12));
  const bw = Math.max(6, Math.min(34, band * 0.62 - dep));
  const y = (v) => padT + ih - (v / max) * ih;
  const id = 'g' + tk + (uid || '');
  const T = tk.toUpperCase();
  const y0 = y(0);
  return (
    <svg className="v2-chart-svg" viewBox={`0 0 ${W} ${H}`} width={W} height={H} preserveAspectRatio="xMidYMid meet" role="group" aria-label={`${T} por área`}>
      <defs>
        {SEVS.map((sv) => (
          <linearGradient key={sv} id={id + sv} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" style={{ stopColor: `var(--v2-${sv})` }} stopOpacity="1" />
            <stop offset="100%" style={{ stopColor: `var(--v2-${sv})` }} stopOpacity=".62" />
          </linearGradient>
        ))}
        <linearGradient id={id + 'sh'} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#fff" stopOpacity=".05" /><stop offset="28%" stopColor="#fff" stopOpacity=".28" />
          <stop offset="55%" stopColor="#fff" stopOpacity="0" /><stop offset="100%" stopColor="#000" stopOpacity=".28" />
        </linearGradient>
      </defs>
      <GradeY max={max} y={y} x1={padL} x2={W - padR} padL={padL} opac={0.55} />
      {rows.map((r, i) => {
        const cls = `g-x${r.mine ? ' mine' : ''}`;
        return tilt
          ? <text key={'x' + r.cf} className={cls} x={x(i)} y={H - padB + 12} textAnchor="end" transform={`rotate(-50 ${x(i)} ${H - padB + 12})`} style={{ fontSize: '9px' }}>{r.cf}</text>
          : <text key={'x' + r.cf} className={cls} x={x(i)} y={H - 8} textAnchor="middle">{r.cf}</text>;
      })}
      {n > 0 && rows.map((r, i) => {
        const v = r[tk], cx = x(i), top = y(v), h = Math.max(0, y0 - top);
        const sv = sevDe(v), col = `var(--v2-${sv})`, label = `${T} ${r.cf}: ${v}`;
        return (
          <g key={'c' + r.cf} className="g-col" data-chart-cf={r.cf} data-chart-tk={tk} role="button" tabIndex={0} aria-label={label}>
            <title>{`${label} — toque para abrir a lista`}</title>
            <rect className="g-hit" x={f1(cx - band / 2)} y={padT - 8} width={f1(band)} height={ih + 8} />
            {h > 0
              ? <Barra3D x={cx - (bw + dep) / 2} w={bw} top={top} base={y0} fillId={id + sv} col={col} d={dep} shineId={id + 'sh'} />
              : <line className="g-zero" x1={cx - bw / 2} x2={cx + bw / 2} y1={y0 - 0.5} y2={y0 - 0.5} strokeWidth="2" />}
            {v ? <text className="g-val" x={cx} y={top - dep - 5} textAnchor="middle" style={{ fill: col }}>{v}</text> : null}
          </g>
        );
      })}
    </svg>
  );
}

/* ── Linha do Tempo ── */
const HORAS = Array.from({ length: 24 }, (_, h) => h);
const hh = (h) => String(h).padStart(2, '0');
function caminhoBarra(x, w, top, bot, r) {
  const h = bot - top; if (h <= 0) return '';
  r = Math.max(0, Math.min(r, w / 2, h));
  return `M${x.toFixed(1)} ${bot.toFixed(1)}V${(top + r).toFixed(1)}Q${x.toFixed(1)} ${top.toFixed(1)} ${(x + r).toFixed(1)} ${top.toFixed(1)}` +
    `H${(x + w - r).toFixed(1)}Q${(x + w).toFixed(1)} ${top.toFixed(1)} ${(x + w).toFixed(1)} ${(top + r).toFixed(1)}V${bot.toFixed(1)}Z`;
}

/* geometria comum ao gráfico e ao eixo fixo (celular) */
export function geometriaTempo({ porHora, win, width, padL, padR }) {
  const W = Math.max(300, Math.round(width));
  const H = 236, padT = 40, padB = 42;
  const iw = W - padL - padR, ih = H - padT - padB, band = iw / 24;
  const showLe = win !== 'gt', showGt = win !== 'le';
  const vLe = (h) => (showLe ? porHora[h].le : 0), vGt = (h) => (showGt ? porHora[h].gt : 0);
  const max = niceMax(Math.max(1, ...HORAS.map((h) => vLe(h) + vGt(h))));
  return { W, H, padT, padB, iw, ih, band, showLe, showGt, vLe, vGt, max };
}

function SvgTempo({ tk, porHora, win, width, uid, padL, padR, agora }) {
  const g = geometriaTempo({ porHora, win, width, padL, padR });
  const { W, H, padT, iw, ih, band, showLe, showGt, vLe, vGt, max } = g;
  const xL = (h) => padL + band * h;
  const y = (v) => padT + ih - (v / max) * ih, y0 = y(0);
  const bw = Math.max(4, Math.min(28, band * 0.66));
  const step = band >= 30 ? 1 : band >= 15 ? 2 : band >= 10 ? 3 : 6;
  const nd = new Date(agora), curH = nd.getHours(), nowH = curH + nd.getMinutes() / 60, xNow = padL + band * nowH;
  let picoH = -1, picoV = 0;
  HORAS.forEach((h) => { const t = vLe(h) + vGt(h); if (t > picoV) { picoV = t; picoH = h; } });
  const T = tk.toUpperCase();
  const px = Math.min(Math.max(xL(picoH) + band / 2, padL + 18), W - padR - 18);
  const lx = Math.min(Math.max(xL(curH) + band / 2, padL + 30), W - padR - 30);
  return (
    <svg className="v2-chart-svg" viewBox={`0 0 ${W} ${H}`} width={W} height={H} preserveAspectRatio="xMidYMid meet" role="img"
      aria-label={`Linha do tempo ${T} por hora de abertura`}>
      <defs>
        <linearGradient id={`tl-now${uid}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" style={{ stopColor: 'var(--tl-le)' }} stopOpacity="0" />
          <stop offset="100%" style={{ stopColor: 'var(--tl-le)' }} stopOpacity=".07" />
        </linearGradient>
      </defs>
      <rect x={padL} y={padT - 6} width={f1(xNow - padL)} height={f1(ih + 6)} fill={`url(#tl-now${uid})`} pointerEvents="none" />
      <rect className="tl-cur-bg" x={f1(xL(curH) + 1)} y={padT - 8} width={f1(band - 2)} height={f1(ih + 8)} rx="6" pointerEvents="none" />
      <GradeY max={max} y={y} x1={padL} x2={W - padR} padL={padL} opac={0.4} />
      {HORAS.filter((h) => !(h % step)).map((h) => (
        <text key={'x' + h} className={`g-x${h === curH ? ' tl-x-cur' : ''}`} x={f1(xL(h) + band / 2)} y={y0 + 17} textAnchor="middle">{`${hh(h)}h`}</text>
      ))}
      <text className="g-axis tl-ax-t" x={padL + iw / 2} y={H - 6} textAnchor="middle">hora de abertura</text>
      {picoH >= 0 && <rect className="tl-pico-bg" x={f1(xL(picoH) + 1)} y={padT - 8} width={f1(band - 2)} height={f1(ih + 8)} rx="6" pointerEvents="none" />}
      {HORAS.map((h) => {
        const a = vLe(h), bq = vGt(h), tot = a + bq, cx = xL(h) + band / 2, x0 = cx - bw / 2;
        const tA = y(a), gap = a && bq ? 2 : 0;
        const tT = bq ? Math.min(y(tot), tA - gap - 2) : y(tot);
        const dl = (h * 0.035).toFixed(3);
        const lbl = `${T} ${hh(h)}:00–${hh(h)}:59`;
        const det = [showLe ? `${a} nas últimas 24h` : '', showGt ? `${bq} há mais de 24h` : ''].filter(Boolean).join(', ');
        return (
          <g key={'c' + h} className={`g-col tl-col${h === curH ? ' tl-cur' : ''}${h === picoH ? ' tl-pico' : ''}`} data-tl-bucket={h} data-le={a} data-gt={bq}
            data-win={win} role="button" tabIndex={0} aria-label={`${lbl}: ${tot} (${det})${h === picoH ? ' — hora de pico' : ''}`}>
            <rect className="g-hit" x={f1(xL(h))} y={padT - 8} width={f1(band)} height={ih + 8} />
            <g className="tl-stack">
              {!tot
                ? <line className="g-zero" x1={f1(cx - bw / 2)} x2={f1(cx + bw / 2)} y1={y0 - 0.5} y2={y0 - 0.5} strokeWidth="2" />
                : <>
                  {a ? <path className="tl-seg-le" style={{ animationDelay: `${dl}s` }} d={caminhoBarra(x0, bw, tA, y0, bq ? 0 : 3.5)} /> : null}
                  {bq ? <path className="tl-seg-gt" style={{ animationDelay: `${(+dl + 0.25).toFixed(3)}s` }} d={caminhoBarra(x0, bw, tT, tA - gap, 3.5)} /> : null}
                </>}
            </g>
            {tot ? <text className="g-val tl-val" x={f1(cx)} y={f1(tT - 6)} textAnchor="middle" style={{ animationDelay: `${(+dl + 0.5).toFixed(3)}s` }}>{tot}</text> : null}
          </g>
        );
      })}
      {picoH >= 0 && picoH !== curH && (
        <g className="tl-pico-tag" pointerEvents="none">
          <rect x={f1(px - 18)} y={padT - 38} width="36" height="16" rx="8" />
          <text x={f1(px)} y={padT - 26.5} textAnchor="middle">pico</text>
        </g>
      )}
      <g className="tl-now-tag">
        <rect x={f1(lx - 34)} y={padT - 38} width="68" height="18" rx="9" />
        <text x={f1(lx)} y={padT - 25} textAnchor="middle">{`agora ${hh(curH)}:${hh(nd.getMinutes())}`}</text>
      </g>
    </svg>
  );
}

/* conteúdo de .tl-chart: [eixo fixo (celular)] + gráfico + balão (o balão é preenchido por timeline.js) */
export function LinhaTempo({ tk, porHora, win, width, uid, padL, padR, rolagem, agora }) {
  const geo = geometriaTempo({ porHora, win, width, padL, padR });
  const yAx = (v) => geo.padT + geo.ih - (v / geo.max) * geo.ih;
  return (
    <>
      {rolagem && (
        <div className="tl-yfix" aria-hidden="true">
          <svg className="v2-chart-svg" viewBox={`0 0 ${padL} ${geo.H}`} width={padL} height={geo.H}>
            {[0, 1, 2, 3, 4].map((k) => { const v = (geo.max / 4) * k; return <text key={k} className="g-axis" x={padL - 6} y={yAx(v) + 3.5} textAnchor="end">{Math.round(v * 10) / 10}</text>; })}
          </svg>
        </div>
      )}
      <SvgTempo tk={tk} porHora={porHora} win={win} width={width} uid={uid} padL={padL} padR={padR} agora={agora} />
      <div className="tl-tip" hidden />
    </>
  );
}
