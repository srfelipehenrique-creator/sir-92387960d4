// Ponto de entrada das ilhas React do SIR.
// Gera src/js/react-ilhas.js (script normal, sem módulos) com: node scripts/build-react.mjs
// O resto do SIR continua em JavaScript puro e chama:
//   SirReact.montarCartoes(elemento, [{ tipo, titulo, valor, vencidos, sub, classeNum, aoClicar }])
//   SirReact.desmontar(elemento)
import { createRoot } from 'react-dom/client';
import StatsCard from './StatsCard.jsx';
import CSS from './estilos.css';

const raizes = new WeakMap();

function injetarEstilos() {
  if (document.getElementById('sir-react-estilos')) return;
  const s = document.createElement('style');
  s.id = 'sir-react-estilos';
  s.textContent = CSS;
  document.head.appendChild(s);
}

function GradeCartoes({ cartoes }) {
  return (
    <div className="sr-grade">
      {cartoes.map((c) => (
        <StatsCard key={c.tipo} {...c} />
      ))}
    </div>
  );
}

function montarCartoes(el, cartoes) {
  if (!el) return;
  injetarEstilos();
  let raiz = raizes.get(el);
  if (!raiz) {
    raiz = createRoot(el);
    raizes.set(el, raiz);
  }
  raiz.render(<GradeCartoes cartoes={Array.isArray(cartoes) ? cartoes : []} />);
}

function desmontar(el) {
  const raiz = raizes.get(el);
  if (raiz) {
    raiz.unmount();
    raizes.delete(el);
  }
}

window.SirReact = { versao: 1, montarCartoes, desmontar };
