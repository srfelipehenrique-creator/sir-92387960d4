// Parte 13g da migração: janela "Meu coletor" (js/coletor-ui.js) em React — mesmo HTML de antes.
// Desenhada uma vez; coletor-ui.js liga os botões e atualiza a situação (#col-status) e as etapas, como sempre.
function Extensao() {
  return (
    <div className="col-ext-box" id="col-ext-box">
      <div className="col-ext-head">
        <div>
          <div className="col-step-t">Extensão do Navegador (Chrome / Edge)</div>
          <div className="col-step-d">Quer que outra pessoa atualize o painel no seu lugar? Envie esta extensão: ela entra apenas com o <b>próprio login e senha do SIR</b> (sem digitar chave de acesso).</div>
        </div>
        <span className="col-ext-badge">Só login do SIR</span>
      </div>
      <div className="col-actions"><button type="button" className="col-btn col-btn-ext" id="col-ext-zip">Baixar Extensão (.zip)</button></div>
      <ol className="col-ext-steps">
        <li>Envie o <b>.zip</b> baixado para a pessoa extrair em uma pasta fixa.</li>
        <li>No Chrome (<code>chrome://extensions</code>) ou Edge (<code>edge://extensions</code>), ative <b>Modo do desenvolvedor</b> e clique em <b>Carregar sem compactação</b>.</li>
        <li>Ela abre a extensão, digita apenas o próprio login do SIR (ou usa sessão já aberta) e clica em <b>Ligar Coletor</b>.</li>
      </ol>
      <div className="col-note" id="col-ext-note" aria-live="polite" />
    </div>
  );
}

function Passo({ n, titulo, children }) {
  return <div className="col-step" id={`col-step-${n}`}><div className="col-num">{n}</div><div className="col-step-bd"><div className="col-step-t">{titulo}</div>{children}</div></div>;
}

function Passos() {
  return (
    <>
      <div className="col-intro">Para o painel receber dados, um <b>computador com Windows na rede da Claro (cabo da intranet ou VPN)</b> precisa ficar com o coletor aberto. Ele lê as RAL e REC do SIR com o seu login e envia para o painel a cada 2 minutos. Com ele ligado, o painel funciona no computador e no celular, em qualquer rede.</div>
      <Passo n={1} titulo="Baixe o coletor">
        <div className="col-actions"><button type="button" className="col-btn col-btn-primary" id="col-win">Baixar coletor</button></div>
        <div className="col-step-d">Se o navegador avisar que o arquivo pode ser perigoso, escolha <b>Manter</b>. <a href="#" className="col-alt" id="col-win-zip">Não deixou baixar? Tente em .zip</a></div>
        <div className="col-note" id="col-note" aria-live="polite" />
      </Passo>
      <Passo n={2} titulo="Abra o arquivo baixado">
        <div className="col-step-d">Na pasta <b>Downloads</b>, dê <b>dois cliques</b> em <b>Coletor SIR</b>. Se aparecer a tela azul “O Windows protegeu o computador”, clique em <b>Mais informações</b> e depois em <b>Executar assim mesmo</b>.</div>
      </Passo>
      <Passo n={3} titulo="Digite o seu login do SIR">
        <div className="col-step-d">Na janela preta que abriu, digite o <b>usuário</b>, aperte Enter, digite a <b>senha</b> (ela não aparece na tela) e aperte Enter. <b>Deixe a janela aberta</b> — pode minimizar.</div>
      </Passo>
      <div className="col-wait" id="col-wait" aria-live="polite" hidden />
      <div className="col-after"><b>Nos próximos dias:</b> com o computador na rede da Claro (cabo ou VPN), dê dois cliques no ícone <b>Coletor SIR</b> que foi criado na Área de Trabalho. Não precisa baixar nem digitar o login de novo. Com a janela fechada ou o computador desligado, o painel para de atualizar.</div>
    </>
  );
}

export function JanelaColetor({ celular, windows }) {
  return (
    <div className="modal-content coletor-modal-content" role="dialog" aria-modal="true" aria-labelledby="col-modal-title">
      <div className="modal-header">
        <div className="modal-title" id="col-modal-title">Meu coletor</div>
        <div className="modal-tools"><button type="button" className="modal-close-btn" id="col-close-btn" aria-label="Fechar">×</button></div>
      </div>
      <div className="coletor-body">
        <div className="col-status" id="col-status">Consultando…</div>
        {celular ? (
          <div className="col-intro">O coletor é ligado em um <b>computador na rede da Claro (cabo da intranet ou VPN)</b> — pelo coletor Windows ou pela extensão do Chrome/Edge. Abra este painel no computador em <b>Configurações → Dados → Meu coletor</b>. Depois disso, o celular recebe os dados sozinho, em qualquer rede.</div>
        ) : windows ? <><Passos /><Extensao /></> : (
          <>
            <div className="col-intro">Você pode ligar o coletor pelo computador Windows da rede da Claro ou usar a extensão do navegador abaixo (Chrome / Edge).</div>
            <div className="col-wait" id="col-wait" aria-live="polite" hidden />
            <Extensao />
          </>
        )}
      </div>
    </div>
  );
}
