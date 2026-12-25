/* ══════════════════════════════════════════════════════════════
   v370 — Acesso para outro portal (só Desenvolvedor)
   Gera uma chave SÓ DE LEITURA para um portal externo (ex.: Gestão Rede Externa)
   buscar as RAL e REC abertas no servidor do SIR e copia, à parte, o texto
   pronto para colar no Antigravity. A chave aparece uma vez só (o servidor guarda apenas o hash).
   Gerar outra troca a anterior; "Cancelar acesso" corta na hora.
   ══════════════════════════════════════════════════════════════ */
(function () {
  let ov = null, foco = null, ocupado = false;
  const el = id => ov.querySelector('#' + id);
  const hora = ms => new Date(ms).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }).replace(',', ' às');

  function textoAntigravity(url) {   /* sem a chave: ela vai à parte, para não ficar no histórico da IA */
    return `Quero que este portal (Gestão Rede Externa) mostre os chamados abertos de RAL e REC vindos do servidor do SIR. Antes de alterar, leia o projeto e siga a estrutura, a linguagem e o visual que ele já usa.

1. CHAVE
- Eu recebi uma chave de acesso separada deste texto. Não me peça para colar a chave aqui no chat.
- Crie no .env local a linha SIR_API_KEY= vazia, me diga onde está o arquivo e espere eu preencher. Depois me diga onde cadastrar a mesma variável na hospedagem.
- Confirme que o .env está no .gitignore. Nunca escreva a chave no código, no GitHub, em logs ou em qualquer arquivo enviado ao navegador (não use prefixos como VITE_ ou NEXT_PUBLIC_).

2. COMO BUSCAR (somente no servidor)
GET ${url}/externo/chamados
Cabeçalho: Authorization: Bearer <SIR_API_KEY>
Não chame esse endereço pelo navegador: ele recusa. Se o projeto não tiver servidor, crie uma função de servidor simples para isso.

Resposta (JSON):
{
  "ok": true,
  "versao": "1735142400000",
  "atualizadoEm": "2026-12-25T14:00:00.000Z",
  "totais": { "ral": 12, "rec": 40 },
  "ral": [{ "ticket": "RAL-123456/2026", "area": "NO2", "regiao": "CAPITAL", "designacao": "...", "tipo": "BACKBONE", "abertura": "25/12/2026 - 10:30" }],
  "rec": [{ "ticket": "REC-123456/2026", "area": "NO2", "regiao": "CAPITAL", "designacao": "...", "cliente": "...", "abertura": "25/12/2026 - 10:30" }]
}
- Se o SIR liberar as notas, cada chamado traz também "notas": até 3, da mais nova para a mais antiga, no formato { "texto": "...", "em": "2026-12-25T14:00:00.000Z" }. A resposta traz ainda "ultimasNotas": as 20 mais recentes, com "ticket", "area", "texto" e "em". Esses campos podem não vir: trate como opcionais, sem erro.
- "atualizadoEm" é a última vez que a lista mudou, em UTC. "abertura" está no horário de Brasília.
- Envie ?versao=<última versão recebida>. Se nada mudou, a resposta é { "ok": true, "mesma": true }: mantenha os dados que já tem.
- Regiões: CAPITAL, INTERIOR e ES.
- Erros: 401 = chave errada ou cancelada. 503 = ainda sem dados. Nos dois casos, mostre os últimos dados recebidos com o horário deles e um aviso discreto.

3. NO PORTAL
- Crie uma rota interna, por exemplo /api/chamados, que faça essa busca e guarde o resultado por 2 minutos na memória do servidor, para todos usarem a mesma cópia.
- Essa rota só pode responder a quem está logado no portal, porque os dados têm nomes de clientes. Se o portal não tiver login, pare e me avise antes de continuar.
- A tela consulta a rota interna a cada 2 minutos.
- Mostre os totais de RAL e REC em destaque, a lista por área com filtro e busca, e o horário da última atualização.
- Quando houver notas, mostre a mais recente em cada chamado e um bloco "Últimas notas" com o número do chamado e o horário. Exiba o texto das notas sempre como texto simples, nunca como HTML.
- O acesso é só de leitura: não tente gravar nada no SIR.

4. TESTE ANTES DE TERMINAR
- Rode o projeto e confirme que os totais da tela são iguais aos de "totais".
- Procure o valor da chave nos arquivos enviados ao navegador e confirme que ela não aparece.
- Confirme que /api/chamados recusa quem não está logado.
- No fim, me diga quais arquivos mudou e onde devo cadastrar a SIR_API_KEY na hospedagem.`;
  }

  async function pedir(op, extra) {
    const r = await fetch(_pushUrl() + '/externo/chave', { method: 'POST', cache: 'no-store', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ key: _pushKey(), op, ...extra }) });
    if (!r.ok) throw new Error(String(r.status));
    return r.json();
  }
  function mostrar(s) {
    el('ax-sit').textContent = s.ativa ? `Acesso ligado desde ${hora(s.at)}. ${s.uso ? 'Última consulta: ' + hora(s.uso) + '.' : 'O portal ainda não consultou.'}` : 'Nenhum portal tem acesso agora.';
    el('ax-gerar').textContent = s.ativa ? 'Trocar a chave' : 'Gerar a chave';
    el('ax-cancelar').hidden = !s.ativa;
    el('ax-aviso').hidden = !s.ativa;
    el('ax-notas-l').hidden = !s.ativa;
    if (s.notas !== undefined) el('ax-notas').checked = !!s.notas;
  }
  async function agir(fn) {
    if (ocupado) return;
    ocupado = true; ov.querySelectorAll('.ax-btn').forEach(b => { b.disabled = true; });
    try { await fn(); }
    catch (e) { el('ax-sit').textContent = 'Não consegui falar com o servidor. Tente de novo.'; }
    finally { ocupado = false; ov.querySelectorAll('.ax-btn').forEach(b => { b.disabled = false; }); }
  }
  const gerar = () => agir(async () => {
    const s = await pedir('gerar'), chave = s.chave;
    mostrar({ ativa: true, at: Date.now(), uso: 0 });   /* sem outra consulta aqui: se ela falhasse, a chave não apareceria */
    if (!ov.classList.contains('active')) return;   /* fechou antes da resposta: é só gerar outra */
    el('ax-chave').value = chave; el('ax-bloco').hidden = false; el('ax-cop-chave').focus();
  });
  const cancelar = () => agir(async () => {
    await pedir('cancelar'); mostrar({ ativa: false });
    el('ax-chave').value = ''; el('ax-bloco').hidden = true;
    showActionToast('Acesso cancelado. O portal não consegue mais consultar.', 'success');
  });
  function fechar() {
    ov.classList.remove('active'); el('ax-chave').value = ''; el('ax-bloco').hidden = true;
    if (foco && document.contains(foco)) foco.focus(); foco = null;
  }
  window.abrirAcessoExterno = function () {
    if (typeof sirNivel !== 'function' || sirNivel() !== 'dev') return;
    if (!ov) {
      ov = document.createElement('div'); ov.id = 'acesso-externo-modal'; ov.className = 'modal-overlay';
      ov.innerHTML = `<div class="modal-content ax-janela" role="dialog" aria-modal="true" aria-labelledby="ax-tit">
        <div class="modal-header"><div class="modal-title" id="ax-tit">Acesso para outro portal</div><div class="modal-tools"><button type="button" class="modal-close-btn" id="ax-x" aria-label="Fechar">&times;</button></div></div>
        <div class="ax-corpo">
          <p>Permite que um portal de fora leia as RAL e REC abertas do SIR, com nomes de clientes. Ele não altera nada e não vê escala, endereços nem usuários. As notas só vão se você ligar abaixo.</p>
          <p class="ax-sit" id="ax-sit" role="status">Consultando…</p>
          <p class="ax-aviso" id="ax-aviso" hidden>Trocar a chave derruba a anterior: o portal para até receber a nova.</p>
          <label class="ax-notas" id="ax-notas-l" hidden><input type="checkbox" id="ax-notas"><span><b>Enviar também as últimas notas</b><small>Até 3 por chamado, sem o nome de quem escreveu.</small></span></label>
          <button type="button" class="ax-btn ax-main" id="ax-gerar">Gerar a chave</button>
          <div id="ax-bloco" hidden><label for="ax-chave">Chave. Envie só para o gestor, separada do texto. Ela não aparece de novo.</label><input id="ax-chave" readonly><button type="button" class="ax-btn" id="ax-cop-chave">Copiar a chave</button></div>
          <button type="button" class="ax-btn" id="ax-copiar">Copiar o texto para o Antigravity</button>
          <button type="button" class="ax-btn ax-perigo" id="ax-cancelar" hidden>Cancelar acesso</button>
        </div></div>`;
      document.body.appendChild(ov);
      ov.addEventListener('click', e => { if (e.target === ov) fechar(); });
      el('ax-x').addEventListener('click', fechar);
      el('ax-gerar').addEventListener('click', gerar);
      el('ax-cancelar').addEventListener('click', cancelar);
      el('ax-notas').addEventListener('change', e => {
        const on = e.target.checked;
        if (ocupado) { e.target.checked = !on; return; }
        e.target.checked = !on;   /* só vira depois que o servidor confirmar */
        agir(async () => { mostrar(await pedir('notas', { on })); showActionToast(on ? 'As últimas notas passam a ir para o portal' : 'As notas pararam de ir para o portal', 'success'); });
      });
      const copiar = (id, pega, msg) => el(id).addEventListener('click', async () => { const ok = await _waWrite(pega()); showActionToast(ok ? msg : 'Não consegui copiar. Tente de novo.', ok ? 'success' : 'error'); });
      copiar('ax-copiar', () => textoAntigravity(_pushUrl()), 'Texto copiado');
      copiar('ax-cop-chave', () => el('ax-chave').value, 'Chave copiada. Envie só para o gestor.');
      document.addEventListener('keydown', e => { if (e.key === 'Escape' && ov.classList.contains('active')) fechar(); });
    }
    foco = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    ov.classList.add('active'); el('ax-x').focus();
    agir(async () => mostrar(await pedir('ver')));
  };
})();
