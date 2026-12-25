// Parte 10c da migração: as janelas da Escala (js/escala.js) em React — mesmo HTML de antes.
// O React desenha a janela uma vez; a lógica (validar, salvar, listas que mudam, foco) continua em
// js/escala.js, que liga os eventos depois. As listas de gestor vêm prontas de opcoesSelectGestor(),
// para a regra de quem aparece continuar num lugar só.
import { ArrowLeftRight, UserPlus } from 'lucide-react';

const ic = (C, nome) => <C className={`lucide lucide-${nome}`} aria-hidden="true" />;

/* ── Técnico (novo / editar / ver) ── */
export function FormTecnico({ t, ed, cfLista, cfAtual, nomeCf, turnoAtual, gOptHtml }) {
  const dis = !ed;
  const Campo = ({ rot, nome, val, ...extra }) => (
    <label className="esc-campo"><span>{rot}</span><input name={nome} defaultValue={val || ''} disabled={dis} {...extra} /></label>
  );
  const Hora = ({ rot, nome, val }) => (
    <label className="esc-campo"><span>{rot}</span><input type="time" name={nome} defaultValue={val || ''} disabled={dis} /></label>
  );
  return (
    <form className="esc-dlg esc-dlg-tec" noValidate role="dialog" aria-modal="true" aria-labelledby="esc-dlg-t">
      <h3 id="esc-dlg-t">{t ? (ed ? 'Editar técnico' : 'Técnico') : 'Novo técnico'}</h3>
      <fieldset className="esc-fs"><legend>Técnico</legend>
        <Campo rot="Nome" nome="nome" val={t && t.nome} required maxLength={60} autoComplete="off" />
        <div className="esc-2col">
          <label className="esc-campo"><span>Área (CF)</span>
            <select name="cf" disabled={dis} defaultValue={cfAtual}>{cfLista.map((cf) => <option key={cf} value={cf}>{cf} · {nomeCf(cf)}</option>)}</select></label>
          <label className="esc-campo"><span>Turno padrão</span>
            <select name="turno" disabled={dis} defaultValue={turnoAtual}>
              {[['', 'Sem turno'], ['M', 'Manhã (M)'], ['T', 'Tarde (T)'], ['N', 'Noite (N)'], ...(turnoAtual === 'P' ? [['P', 'Plantão (P)']] : [])].map(([v, r]) => <option key={v} value={v}>{r}</option>)}
            </select></label>
        </div>
        <label className="esc-campo"><span>Gestor responsável</span><select name="gestorSel" disabled={dis} dangerouslySetInnerHTML={{ __html: gOptHtml }} /></label>
        <label className="esc-campo esc-gestor-outro" hidden><span>Nome do gestor (avulso)</span><input name="gestorOutro" maxLength={60} autoComplete="off" placeholder="Digite o nome do gestor" /></label>
        <div className="esc-2col"><Campo rot="Matrícula" nome="mat" val={t && t.mat} maxLength={20} /><Campo rot="Telefone" nome="tel" val={t && t.tel} maxLength={20} inputMode="tel" /></div>
      </fieldset>
      <fieldset className="esc-fs esc-fs-horario"><legend>Horário fixo do técnico</legend>
        <div className="esc-4col">
          <Hora rot="Início" nome="hi" val={t && t.hi} /><Hora rot="Almoço de" nome="ai" val={t && t.ai} />
          <Hora rot="Almoço até" nome="af" val={t && t.af} /><Hora rot="Fim" nome="hf" val={t && t.hf} />
        </div>
        <div className="esc-fs-rod">
          <p className="esc-dica" id="esc-tec-horas-txt" aria-live="polite" />
          {ed ? <button type="button" className="esc-mini-clear" data-a="limpar-horario" title="Excluir horário fixo (volta ao padrão do turno)">Limpar horário</button> : null}
        </div>
      </fieldset>
      <fieldset className="esc-fs"><legend>Auxiliar imediato</legend>
        <Campo rot="Nome do auxiliar" nome="aux" val={t && t.aux} maxLength={60} autoComplete="off" />
        <Campo rot="Telefone do auxiliar" nome="auxTel" val={t && t.auxTel} maxLength={20} inputMode="tel" />
        <div className="esc-fs-rod">
          <p className="esc-dica">O auxiliar acompanha os dias do técnico. Para trocar só num dia, clique no dia na visão Mês.</p>
          {ed ? <button type="button" className="esc-mini-clear" data-a="limpar-aux" title="Remover auxiliar deste técnico">Remover auxiliar</button> : null}
        </div>
      </fieldset>
      {t && t.by ? <p className="esc-dica">Última alteração: {t.by}{t.at ? ' · ' + new Date(t.at).toLocaleDateString('pt-BR') : ''}</p> : null}
      <div className="esc-dlg-acoes">
        {t && ed ? (
          <>
            <button type="button" className="esc-perigo" data-a="remover" title="Inativar técnico mantendo os dias já marcados">Tirar da escala</button>
            <button type="button" className="esc-perigo esc-excluir" data-a="excluir" title="Excluir definitivamente o técnico e suas marcações">Excluir técnico</button>
          </>
        ) : null}
        <span className="esc-pal-esp" />
        <button type="button" data-a="cancelar">{ed ? 'Cancelar' : 'Fechar'}</button>
        {ed ? <button type="submit" className="esc-ok">Salvar</button> : null}
      </div>
    </form>
  );
}

/* ── Equipes e cadastro por gestor (a casca; listas e selects são preenchidos por js/escala.js) ── */
export function JanelaEquipes({ transfAberto }) {
  return (
    <div className="esc-dlg esc-dlg-equipes" role="dialog" aria-modal="true" aria-labelledby="esc-eq-tit">
      <div className="esc-eq-hd">
        <div>
          <h3 id="esc-eq-tit">Equipes e Cadastro por Gestor</h3>
          <p className="esc-eq-sub">Vincule técnicos já cadastrados a um gestor por área, edite cadastros ou transfira equipes em caso de férias.</p>
        </div>
        <button type="button" className="esc-eq-x" data-eq="fechar" aria-label="Fechar">×</button>
      </div>
      <div className="esc-eq-transf" id="esc-eq-transf" hidden={!transfAberto}>
        <div className="esc-eq-transf-tit">{ic(ArrowLeftRight, 'arrow-left-right')}<span>Alternar / Transferir equipe (férias ou cobertura)</span></div>
        <div className="esc-eq-transf-grid">
          <label className="esc-campo"><span>Equipe de origem</span><select id="eq-tr-de" /></label>
          <label className="esc-campo"><span>Área (CF)</span><select id="eq-tr-cf" /></label>
          <label className="esc-campo"><span>Novo gestor responsável</span><select id="eq-tr-para" /></label>
        </div>
        <div className="esc-eq-transf-acoes">
          <span className="esc-dica" id="eq-tr-resumo" aria-live="polite" />
          <span className="esc-pal-esp" />
          <button type="button" className="esc-link" data-eq="assumir-eu" title="Transferir a equipe selecionada para você">Assumir para mim</button>
          <button type="button" className="esc-ok esc-eq-tr-btn" data-eq="transferir">Transferir equipe</button>
        </div>
      </div>
      <div className="esc-eq-toolbar">
        <select id="eq-f-cf" className="esc-sel" aria-label="Filtrar por área (CF)" />
        <select id="eq-f-gestor" className="esc-sel" aria-label="Filtrar por gestor" />
        <input id="eq-f-busca" className="esc-busca" type="search" placeholder="Buscar técnico ou auxiliar" aria-label="Buscar técnico ou auxiliar" />
        <button type="button" className={`esc-link${transfAberto ? ' on' : ''}`} data-eq="toggle-transf">{ic(ArrowLeftRight, 'arrow-left-right')}<span>Transferir equipe</span></button>
        <button type="button" className="esc-btn-novo" data-eq="novo">{ic(UserPlus, 'user-plus')}Novo técnico</button>
      </div>
      <div className="esc-eq-bulk" id="esc-eq-bulk" hidden>
        <b id="eq-bulk-n">0 selecionado(s)</b>
        <select id="eq-bulk-para" className="esc-sel" aria-label="Gestor para os selecionados" />
        <button type="button" className="esc-ok esc-eq-bulk-btn" data-eq="vincular-sel">Vincular selecionados</button>
        <button type="button" className="esc-link" data-eq="limpar-sel">Limpar</button>
      </div>
      <div className="esc-eq-lista" id="esc-eq-lista" />
      <div className="esc-dlg-acoes">
        <span className="esc-dica" id="eq-rodape-info" />
        <span className="esc-pal-esp" />
        <button type="button" data-eq="fechar">Fechar</button>
      </div>
    </div>
  );
}

/* ── Preencher mês ── */
export function JanelaPreencher({ nomeMes, nAlvo, tipos, ciclos }) {
  return (
    <div className="modal-content esc-preencher-dlg">
      <h3 id="esc-pm-tit" className="esc-dlg-h">Preencher mês — {nomeMes}</h3>
      <p className="esc-dlg-sub">Preenche os dias <strong>ainda vazios</strong> de {nAlvo} técnico(s) editável(is) neste filtro.</p>
      <div className="esc-campo">
        <span className="esc-label" id="esc-pm-grupo-lbl">Turno</span>
        <div className="esc-pm-chips" role="group" aria-labelledby="esc-pm-grupo-lbl">
          {tipos.map((t) => <button key={t.c} type="button" className={`esc-chip esc-c-${t.c}`} data-pm="tipo" data-c={t.c} aria-pressed="false"><b aria-hidden="true">{t.curto}</b> {t.nome}</button>)}
        </div>
      </div>
      <div className="esc-campo esc-pm-ciclo-box" hidden>
        <span className="esc-label">Modelo de escala</span>
        <div className="esc-pm-ciclos" role="radiogroup" aria-label="Modelo de escala">
          {ciclos.map((c) => <button key={c.id} type="button" className={`esc-pill${c.id === 'todos' ? ' on' : ''}`} data-pm="ciclo" data-cid={c.id} aria-pressed={String(c.id === 'todos')} title={c.desc}>{c.nome}</button>)}
        </div>
        <label className="esc-pm-folga-chk" hidden><input type="checkbox" id="pm-folga" defaultChecked /><span>Marcar os dias de descanso do ciclo como <b>Folga (F)</b></span></label>
      </div>
      <div className="esc-horarios-pm" hidden aria-hidden="true">
        <div className="esc-turno-h">
          <label>Início<input id="pm-hi" type="time" className="esc-h" /></label>
          <label>Almoço de<input id="pm-ai" type="time" className="esc-h" /></label>
          <label>até<input id="pm-af" type="time" className="esc-h" /></label>
          <label>Fim<input id="pm-hf" type="time" className="esc-h" /></label>
        </div>
      </div>
      <p className="esc-dica esc-pm-fixo">Técnicos com horário fixo no cadastro mantêm o horário deles. Para mudar um dia, edite o dia na visão Mês.</p>
      <p id="esc-pm-previa" className="esc-pm-previa" aria-live="polite" hidden />
      <p id="esc-pm-err" className="esc-pm-err" role="alert" aria-live="polite" hidden />
      <div className="esc-acoes">
        <button type="button" className="btn-sec" data-pm="cancel">Cancelar</button>
        <button type="button" className="btn-pri" data-pm="ok" disabled>Preencher</button>
      </div>
    </div>
  );
}

/* ── Importar escala ── */
export function FormImportar({ rotMes }) {
  return (
    <form className="esc-dlg esc-dlg-imp" noValidate role="dialog" aria-modal="true" aria-labelledby="esc-imp-t">
      <h3 id="esc-imp-t">Importar escala <small>{rotMes}</small></h3>
      <p className="esc-dica">Dica: filtre a tela pela equipe (gestor) antes, para nomes curtos serem achados certo. Excel (.xlsx), CSV ou PDF com texto. A planilha precisa ter o nome do técnico numa coluna e os dias (1, 2, 3…) no cabeçalho. Use letras (M, T, F, FÉ, A…) ou, no Excel, fundo vermelho para folga. Dias que passam do dia 31 (1, 2, 3…) entram no mês seguinte.</p>
      <label className="esc-campo"><span>Arquivo</span><input type="file" name="arq" accept=".xlsx,.xls,.csv,.pdf" /></label>
      <label className="esc-pm-folga-chk"><input type="checkbox" name="vazio" /><span>Célula vazia = dia de trabalho no turno do técnico</span></label>
      <div className="esc-imp-res" aria-live="polite" />
      <div className="esc-dlg-acoes"><span className="esc-pal-esp" />
        <button type="button" data-a="cancelar">Cancelar</button><button type="button" data-a="ler">Ler arquivo</button><button type="submit" className="esc-ok" disabled>Aplicar na escala</button></div>
    </form>
  );
}

const JANELAS = { tecnico: FormTecnico, equipes: JanelaEquipes, preencher: JanelaPreencher, importar: FormImportar };
export function JanelaEscala({ tipo, ...p }) { const C = JANELAS[tipo]; return C ? <C {...p} /> : null; }
