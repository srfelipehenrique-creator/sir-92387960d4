// Parte 14 da migração: hooks React para o estado central (src/js/estado.js e src/js/store.js).
//   useSirDados()            → número da versão dos dados; o componente redesenha quando chegam dados novos
//                              (os dados em si ficam em SirEstado.foto(): modalData e appState)
//   useSirPreferencia(nome)  → valor de uma preferência do SirStore; redesenha quando ela muda
//                              (também quando muda em outra aba do SIR)
import { useSyncExternalStore, useCallback } from 'react';

const semAssinatura = () => () => {};

export function useSirDados() {
  const E = window.SirEstado;
  return useSyncExternalStore(E ? E.assinar : semAssinatura, () => (E ? E.versao : 0));
}

export function useSirPreferencia(nome) {
  const S = window.SirStore;
  const assinar = useCallback((cb) => (S ? S.on(nome, cb) : () => {}), [S, nome]);
  const texto = useSyncExternalStore(assinar, () => (S ? JSON.stringify(S.get(nome)) : 'null'));
  return JSON.parse(texto);
}
