// Parte 7c-5 da migração: as duas EDIÇÕES da lista de tickets em React.
//  - EditorNota: caixa de nova nota / editar nota (antes _snInputHTML + _snOpenInput em js/shared-notes.js)
//  - BarraEvento: barra "Associar" — criar EVENTO (nome → escolher tickets) ou VIDE (principal → vinculados)
//    (antes _evRenderBar em js/events.js). A escolha das linhas (destaque) é estado do Tbody (vis.sel).
// Mesmas classes, ids e textos de antes: o CSS e os temas não mudam.
import { useLayoutEffect, useRef, useState } from 'react';

const MAX = 300;
const limpar = (v) => v.replace(/\r\n?/g, '\n').replace(/[ \t]+\n/g, '\n').trim();

export function EditorNota({ valor = '', comNome, logado, usuario, aoSalvar, aoCancelar, aoAlterarNome }) {
  const [texto, setTexto] = useState(String(valor || ''));
  const [nome, setNome] = useState(usuario || '');
  const ref = useRef(null);
  const ajustar = () => {
    const t = ref.current; if (!t) return;
    t.style.height = 'auto';
    t.style.height = Math.min(220, Math.max(68, t.scrollHeight)) + 'px';
  };
  useLayoutEffect(() => {
    const t = ref.current; if (!t) return;
    t.focus(); ajustar();
    if (valor) t.setSelectionRange(t.value.length, t.value.length);
  }, []);
  const salvar = () => {
    const v = limpar(texto);
    if (!v) return aoCancelar();
    aoSalvar(v, comNome && !logado ? nome.trim().slice(0, 30) : '');
  };
  const teclas = (e, ehNome) => {
    if (ehNome ? e.key === 'Enter' : (e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); salvar(); }
    else if (e.key === 'Escape') aoCancelar();
  };
  return (
    <div className={`obs-input-wrap${comNome ? ' with-name' : ''}`}>
      <textarea
        ref={ref} className="obs-input obs-textarea" rows={3} maxLength={MAX} autoComplete="off"
        placeholder="Digite ou cole a nota (Enter quebra linha)..."
        value={texto} onChange={(e) => { setTexto(e.target.value); ajustar(); }} onKeyDown={(e) => teclas(e, false)}
      />
      <div className="obs-input-bar">
        <span className="obs-hint">Enter: nova linha · Ctrl+Enter: salvar</span>
        <span className="obs-count" aria-live="polite">{texto.length}/{MAX}</span>
        <button type="button" className="btn-obs-cancel" title="Cancelar" onClick={(e) => { e.stopPropagation(); aoCancelar(); }}>Cancelar</button>
        <button type="button" className="btn-obs-confirm" title="Salvar nota (Ctrl+Enter)" onClick={(e) => { e.stopPropagation(); salvar(); }}>✓ Salvar</button>
      </div>
      {comNome && logado && (
        <div className="note-who note-who-conta">
          Nota como <b>{usuario}</b>
          <button type="button" className="note-who-alt" title="Escolher como quer ser chamado"
            onClick={(e) => { e.stopPropagation(); aoAlterarNome && aoAlterarNome(); }}>alterar</button>
        </div>
      )}
      {comNome && !logado && (
        <label className="note-who" title="Responsável pela nota">
          <span>Responsável</span>
          <input type="text" className="note-who-input" maxLength={30} placeholder="Nome" autoComplete="name"
            value={nome} onChange={(e) => setNome(e.target.value)} onKeyDown={(e) => teclas(e, true)} />
        </label>
      )}
    </div>
  );
}

export function BarraEvento({ passo, k, n, pt, tipo, qtd, editando, aoAvancar, aoCancelar, aoConcluir }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    if (passo !== 'name') return undefined;
    const t = setTimeout(() => ref.current && ref.current.focus(), 30);
    return () => clearTimeout(t);
  }, [passo]);
  const cancelar = <button type="button" className="ev-bar-btn" data-b="cancel" onClick={aoCancelar}>Cancelar</button>;
  if (passo === 'name') {
    return (
      <>
        <div className="ev-bar-t"><b>Criar evento</b> · passo 1 de 2: nome do evento</div>
        <div className="ev-bar-row">
          <input ref={ref} type="text" id="ev-name-in" className="ev-name-in" maxLength={60} autoComplete="off"
            placeholder="Ex.: Rompimento BR-101 km 23" defaultValue={n || ''}
            onKeyDown={(e) => {
              if (e.key === 'Enter') { e.preventDefault(); aoAvancar(); }
              if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); aoCancelar(); }
            }} />
          <button type="button" className="ev-bar-btn pri" data-b="next" onClick={aoAvancar}>Avançar</button>
          {cancelar}
        </div>
      </>
    );
  }
  if (passo === 'principal') {
    return (
      <>
        <div className="ev-bar-t"><b>VIDE {tipo}</b> · passo 1 de 2: toque no ticket <b>principal</b></div>
        <div className="ev-bar-row">
          <span className="ev-bar-hint">O principal fica destacado; os outros serão vinculados a ele.</span>
          {cancelar}
        </div>
      </>
    );
  }
  return (
    <>
      <div className="ev-bar-t">
        {k === 'vide'
          ? <><b>VIDE {pt}</b> · passo 2 de 2: selecione os {tipo}s vinculados</>
          : <><b>{n}</b> · {editando ? 'toque para incluir ou tirar tickets' : 'passo 2 de 2: selecione os tickets envolvidos'}</>}
      </div>
      <div className="ev-bar-row">
        <span className="ev-bar-hint"><b>{qtd}</b> selecionado{qtd === 1 ? '' : 's'}{k === 'vide' ? ' + principal' : ''}</span>
        <button type="button" className="ev-bar-btn pri" data-b="done" disabled={k === 'evento' && !qtd} onClick={aoConcluir}>Concluir</button>
        {cancelar}
      </div>
    </>
  );
}
