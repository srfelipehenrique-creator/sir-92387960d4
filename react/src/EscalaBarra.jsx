// Parte 10 (1º passo) da migração: Escala (js/escala.js) — a BARRA de cima e a PALETA do pincel em React.
//  - EscalaBarra (antes cabecalho()): navegação (‹ título › Hoje), visões Dia/Semana/Mês/Ano, botão Filtros,
//    pílulas de área, agrupar/ordem, seletores de área e gestor, busca, Copiar escala, Exportar, Importar,
//    Pintar, Equipes, Novo técnico.
//  - EscalaPaleta (antes paleta()): tipos do pincel (M, T, N, F, …), Apagar, Concluir, Preencher e Repetir mês.
// Mesmo HTML (classes, data-esc, textos); os cliques seguem pela delegação da janela (ligarEventos).
// Ícones via lucide-react. As grades (mês, dia, semana, ano) continuam em js/escala.js por enquanto.
import {
  Clock, CalendarRange, CalendarDays, Calendar, SlidersHorizontal, Copy, Download, FileText, FileSpreadsheet,
  File, Upload, Paintbrush, Users, UserPlus, PaintBucket, Eraser, ArrowLeftRight,
} from 'lucide-react';

const ic = (C, nome) => <C className={`lucide lucide-${nome}`} aria-hidden="true" />;

function Visao({ v, t, Icone, nome, atual }) {
  return (
    <button type="button" role="tab" className={`esc-vis${atual === v ? ' on' : ''}`} aria-selected={String(atual === v)} data-esc="vista" data-v={v}>
      {ic(Icone, nome)}{t}
    </button>
  );
}

function Seg({ classe, aria, itens, atual, dataEsc, attr }) {
  return (
    <div className={classe} role="group" aria-label={aria}>
      {itens.map(([v, t, tit]) => (
        <button key={v} type="button" className={`esc-grp-opt${atual === v ? ' on' : ''}`} data-esc={dataEsc} {...{ [attr]: v }}
          aria-pressed={String(atual === v)} title={tit}>{t}</button>
      ))}
    </div>
  );
}

export function EscalaBarra(p) {
  const { vista } = p;
  return (
    <div className={`esc-barra${p.filtrosAbertos ? ' esc-f-aberto' : ''}`}>
      <div className="esc-nav">
        <button type="button" className="esc-seta" data-esc="ant" aria-label="Anterior">‹</button>
        <div className="esc-titulo" aria-label={p.titulo}><span className="esc-tit-longo">{p.titulo}</span><span className="esc-tit-curto" aria-hidden="true">{p.tituloCurto}</span></div>
        <button type="button" className="esc-seta" data-esc="prox" aria-label="Próximo">›</button>
        <button type="button" className="esc-hoje" data-esc="hoje">Hoje</button>
      </div>
      <div className="esc-vistas" role="tablist" aria-label="Visão">
        <Visao v="dia" t="Dia" Icone={Clock} nome="clock" atual={vista} />
        <Visao v="semana" t="Semana" Icone={CalendarRange} nome="calendar-range" atual={vista} />
        <Visao v="mes" t="Mês" Icone={CalendarDays} nome="calendar-days" atual={vista} />
        <Visao v="ano" t="Ano" Icone={Calendar} nome="calendar" atual={vista} />
      </div>
      <button type="button" className={`esc-btn-filtros${p.filtrosAtivos ? ' tem' : ''}`} data-esc="filtros-toggle" aria-expanded={String(!!p.filtrosAbertos)}
        aria-label={`Filtros${p.filtrosAtivos ? ` (${p.filtrosAtivos} ativo${p.filtrosAtivos > 1 ? 's' : ''})` : ''}`} title="Filtros">
        {ic(SlidersHorizontal, 'sliders-horizontal')}{p.filtrosAtivos ? <b>{p.filtrosAtivos}</b> : null}
      </button>
      <div className="esc-pills" role="group" aria-label="Filtro rápido de áreas">
        {p.pilulas.map((x) => (
          <button key={x.f} type="button" className={`esc-pill${x.fav ? ' esc-pill-fav' : ''}${p.filtro === x.f ? ' on' : ''}`} data-esc="filtro-pill"
            data-f={x.f} aria-pressed={String(p.filtro === x.f)}>{x.t}</button>
        ))}
      </div>
      <div className="esc-filtros">
        {(vista === 'mes' || vista === 'dia' || vista === 'ano') && (
          <Seg classe="esc-grp-seg" aria="Agrupar por" dataEsc="agrupar" attr="data-g" atual={p.agrupar}
            itens={[['turno', 'Turno'], ['cf', 'Área'], ['gestor', 'Gestor']]} />
        )}
        {(vista === 'mes' || vista === 'ano') && (
          <Seg classe="esc-grp-seg esc-ordem-seg" aria="Ordem dos técnicos" dataEsc="ordem" attr="data-o" atual={p.ordem}
            itens={[['nome', 'A–Z', 'Ordem alfabética'], ['mt', 'Manhã ↑', 'Manhã primeiro, depois tarde'], ['tm', 'Tarde ↑', 'Tarde primeiro, depois manhã']]} />
        )}
        {/* seletores não controlados (a troca é tratada pela delegação da janela); key com o valor para acompanhar mudanças de fora */}
        <select key={'f:' + p.filtro} className="esc-sel" data-esc="filtro" aria-label="Área" defaultValue={p.filtro}>
          {p.opcoesArea.soltas.map((o) => <option key={o.v} value={o.v}>{o.t}</option>)}
          {p.opcoesArea.grupos.map((g) => (
            <optgroup key={g.g} label={g.g}>{g.opts.map((o) => <option key={o.v} value={o.v}>{o.t}</option>)}</optgroup>
          ))}
        </select>
        <select key={'g:' + p.filtroGestor} className="esc-sel esc-sel-gestor" data-esc="filtro-gestor" aria-label="Filtrar por gestor" defaultValue={p.filtroGestor}>
          {p.opcoesGestor.map((o) => <option key={o.v} value={o.v}>{o.t}</option>)}
        </select>
        <input className="esc-busca" type="search" data-esc="busca" placeholder="Buscar técnico, gestor ou auxiliar" defaultValue={p.busca} aria-label="Buscar técnico, gestor ou auxiliar" />
        {vista === 'dia' && (
          <button type="button" className="esc-link esc-btn-wpp" data-esc="copiar-dia" title="Copiar resumo da escala do dia para colar no WhatsApp">{ic(Copy, 'copy')}Copiar escala</button>
        )}
        {vista !== 'ano' && (
          <details className="esc-exp">
            <summary className="esc-link" title="Exportar a escala do mês (respeita filtros)">{ic(Download, 'download')}Exportar</summary>
            <div className="esc-exp-menu" role="group" aria-label="Exportar escala">
              <small className="esc-exp-mes">Mês inteiro: {p.mesRot}</small>
              <button type="button" data-esc="exp" data-f="pdf">{ic(FileText, 'file-text')}PDF (imprimir)</button>
              <button type="button" data-esc="exp" data-f="xlsx">{ic(FileSpreadsheet, 'file-spreadsheet')}Excel (.xlsx)</button>
              <button type="button" data-esc="exp" data-f="csv">{ic(File, 'file')}CSV</button>
            </div>
          </details>
        )}
        {vista !== 'ano' && p.edita && (
          <button type="button" className="esc-link" data-esc="importar" title={`Ler uma escala em Excel, CSV ou PDF e atualizar o mês de ${p.mesRot}`}>{ic(Upload, 'upload')}Importar</button>
        )}
        <button type="button" className="esc-link" data-esc="emprestimos" title="Quem foi emprestado para outra área e de quem é a vez">{ic(ArrowLeftRight, 'arrow-left-right')}Empréstimos</button>
        {p.limpar && (
          <button type="button" className="esc-link esc-btn-limpar" data-esc="limpar-escala" title="Apagar as marcações dos dias para refazer a escala do zero">{ic(Eraser, 'eraser')}Limpar escala</button>
        )}
        {vista === 'mes' && p.edita && (
          <button type="button" className={`esc-btn-pintar${p.pintandoOn ? ' on' : ''}`} data-esc="toggle-pincel" aria-pressed={String(p.pintandoOn)}>{ic(Paintbrush, 'paintbrush')}Pintar</button>
        )}
        {p.edita && (
          <button type="button" className="esc-link esc-btn-equipes" data-esc="equipes" title="Editar cadastro de técnicos por gestor e transferir equipes (férias)">{ic(Users, 'users')}<span>Equipes</span></button>
        )}
        {p.edita && <button type="button" className="esc-btn-novo" data-esc="novo">{ic(UserPlus, 'user-plus')}Novo técnico</button>}
      </div>
    </div>
  );
}

export function EscalaPaleta({ mostrar, tipos, pincel }) {
  if (!mostrar) return null;
  return (
    <div className="esc-paleta" role="toolbar" aria-label="Pincel da escala">
      <span className="esc-pal-rot">{pincel ? 'Clique ou arraste nos dias para marcar:' : 'Escolha um tipo e clique nos dias. Sem tipo, clique num dia para ver detalhes.'}</span>
      {tipos.map((t) => (
        <button key={t.c} type="button" className={`esc-chip esc-c-${t.c}${pincel === t.c ? ' on' : ''}`} data-esc="pincel" data-c={t.c} aria-pressed={String(pincel === t.c)} title={t.nome}>
          <b aria-hidden="true">{t.curto}</b><span className="esc-chip-n">{t.nome}</span>
        </button>
      ))}
      <button type="button" className={`esc-chip esc-c-X${pincel === 'X' ? ' on' : ''}`} data-esc="pincel" data-c="X" aria-pressed={String(pincel === 'X')} title="Apagar">
        <b aria-hidden="true">⌫</b><span className="esc-chip-n">Apagar</span>
      </button>
      <button type="button" className="esc-chip esc-sair" data-esc="pincel" data-c="">✓ Concluir</button>
      <span className="esc-pal-esp" />
      <button type="button" className="esc-link" data-esc="preencher" title="Preenche os dias ainda vazios do mês com um turno e horário que você escolhe">
        {ic(PaintBucket, 'paint-bucket')}<span className="esc-chip-n">Preencher mês</span><span className="esc-curto" aria-hidden="true">Preencher</span>
      </button>
      <button type="button" className="esc-link" data-esc="copiar" title="Preenche os dias vazios repetindo as últimas 4 semanas do mês anterior (só nas suas áreas)">
        {ic(Copy, 'copy')}<span className="esc-chip-n">Repetir mês</span><span className="esc-curto" aria-hidden="true">Repetir</span>
      </button>
    </div>
  );
}
