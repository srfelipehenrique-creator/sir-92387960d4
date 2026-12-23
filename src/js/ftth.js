/* ══════════════════════════════════════════════════════════════
   v335 — FTTH nos cards de CF (por enquanto só para o Desenvolvedor)
   - Botões na ordem RAL · REC · HFC · FTTH e, embaixo, QUALIDADE na largura toda.
   - Ainda sem fonte: o número entra quando as regras do CSV do portal (OUTAGE GPON)
     forem definidas. Até lá mostra "—", para não parecer que há zero tickets.
   - Quem não é Desenvolvedor continua com o card de antes (ftthDados devolve null).
   ══════════════════════════════════════════════════════════════ */
function ftthLiberado() { return typeof sirNivel === 'function' && sirNivel() === 'dev'; }
/* → { valor } (null = sem fonte ainda) ou null quando o botão não deve aparecer */
function ftthDados(cf) { return ftthLiberado() ? { valor: null, cf } : null; }
function abrirFtth() {
  if (typeof showActionToast === 'function') showActionToast('FTTH ainda sem dados: falta definir as regras do CSV', 'info');
}
if (window.SirUI) {
  SirUI.celulaFtth = function ({ cf, valor }) {
    const c = escapeHtml(cf), sem = valor == null;
    return `<button type="button" class="v2-cell v2-ftth${valor ? '' : ' v2-zero'}" data-ftth-cf="${c}" onclick="abrirFtth('${SirUI.js(c)}')"
              title="FTTH ${c}" aria-label="FTTH ${c}: ${sem ? 'ainda sem dados' : SirUI.plural(valor, 'OUTAGE', 'OUTAGEs')}">
      <span class="v2-cell-lbl">FTTH</span>
      <span class="v2-cell-val">${sem ? '—' : valor}</span>
    </button>`;
  };
  /* card antigo (sem o React): FTTH depois do HFC e a Qualidade vai para o fim */
  const _cardFtth = SirUI.cardCF;
  SirUI.cardCF = function (p) {
    const html = _cardFtth.apply(this, arguments), f = ftthDados(p.cf);
    if (!f) return html;
    let qual = '';
    return html
      .replace(/<button class="v2-cell v2-qual[\s\S]*?<\/button>/, m => { qual = m.replace('>QUAL<', '>QUALIDADE<'); return ''; })
      .replace(/<button class="v2-cell v2-hfc[\s\S]*?<\/button>/, m => `${m}\n      ${SirUI.celulaFtth({ cf: p.cf, valor: f.valor })}\n      ${qual}`)
      .replace('<div class="v2-tile-cells">', '<div class="v2-tile-cells v2-cells-ftth">');
  };
}
