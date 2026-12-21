// Peças comuns dos componentes React do SIR.

// Número que outros scripts (contagem animada, odômetro, HFC) também trocam direto no DOM:
// key={valor} faz o React criar um <span> novo a cada valor, em vez de atualizar um texto que já foi trocado.
export function Numero({ valor, classe = 'animate-num' }) {
  return (
    <span key={valor} className={classe} data-val={valor}>
      {valor}
    </span>
  );
}

export const IconeCopiar = () => (
  <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="9" y="9" width="13" height="13" rx="2" />
    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
  </svg>
);
