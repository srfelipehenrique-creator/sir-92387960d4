// Cartão de número do SIR (parte 1 da migração para React).
// Visual de vidro fosco, sobe 5 px ao passar o mouse (CSS, desde a v279) e mostra a linha de SLA embaixo do número.
import { AlertTriangle, Wrench, Inbox, PlusCircle, AlertCircle, Check } from 'lucide-react';

export const ICONES = { ral: AlertTriangle, rec: Wrench, dp: Inbox, novas: PlusCircle };

export const DEGRADES = {
  ral: 'linear-gradient(135deg,#4f8ef0,#1a4fa3)',
  rec: 'linear-gradient(135deg,#e0558a,#8a1d46)',
  dp: 'linear-gradient(135deg,#c58af9,#7a3fc0)',
  novas: 'linear-gradient(135deg,#8ab4f8,#3366cc)',
};

function LinhaSla({ vencidos, sub }) {
  if (vencidos == null) return <p className="sr-sla sr-sla-neutra">{sub}</p>;
  if (vencidos > 0) {
    return (
      <p className="sr-sla sr-sla-crit">
        <AlertCircle size={15} aria-hidden="true" /> {vencidos} com SLA vencido
      </p>
    );
  }
  return (
    <p className="sr-sla sr-sla-ok">
      <Check size={15} aria-hidden="true" /> Todos no SLA
    </p>
  );
}

export default function StatsCard({ tipo, titulo, valor, vencidos = null, sub = '', classeNum = '', aoClicar }) {
  const Icone = ICONES[tipo] || PlusCircle;
  const rotuloSla = vencidos == null ? sub : vencidos > 0 ? `${vencidos} com SLA vencido` : 'todos no SLA';
  return (
    <button
      type="button"
      className="sr-card"
      onClick={aoClicar}
      aria-label={`${titulo}: ${valor}, ${rotuloSla}`}
    >
      <div className="sr-texto">
        <p className="sr-rot">{titulo}</p>
        <p className={classeNum ? `sr-num ${classeNum}` : 'sr-num'}>{valor}</p>
        <LinhaSla vencidos={vencidos} sub={sub} />
      </div>
      <span className="sr-ico" style={{ background: DEGRADES[tipo] }} aria-hidden="true">
        <Icone size={26} strokeWidth={2} />
      </span>
    </button>
  );
}
