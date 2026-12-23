/* ══════════════════════════════════════════════════════════════
   v329 — "Quem recebe avisos" (só BACKUP até o usuário liberar; Gestor para cima)
   Mostra, por área, quais gestores recebem o aviso de nota nova e por que os outros não.
   O servidor só devolve pessoas das áreas de quem pergunta; sem e-mail e sem dados do aparelho.
   ══════════════════════════════════════════════════════════════ */
(function () {
  const on = () => typeof SIR_IS_BACKUP !== 'undefined' && SIR_IS_BACKUP && sirPode('usuarios');
  const esc = s => escapeHtml(String(s ?? ''));
  const hora = ms => new Date(ms).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }).replace(',', ' às');
  const MOTIVO = {
    semAparelho: ['Nenhum aparelho inscrito', 'Peça para abrir o SIR e permitir as notificações.'],
    semArea: ['Conta sem área', 'Cadastre a área em Usuários e acessos.'],
    desligado: ['Desligou os avisos de nota', 'Só a própria pessoa liga de novo, em Minha conta.'],
    silenciado: ['Silenciou os avisos', ''],
  };
  let ov = null, foco = null, ger = 0;

  function desenhar(j) {
    const nao = j.pessoas.filter(p => p.motivo), sim = j.pessoas.filter(p => !p.motivo);
    const cobre = cf => sim.some(p => p.areas.includes(cf) || (p.nivel === 'gmaster' && !p.areas.length));
    const vazias = j.areas.filter(cf => !cobre(cf));
    const linha = p => {
      const m = MOTIVO[p.motivo], dica = p.motivo === 'silenciado' ? `Volta a receber em ${hora(p.ate)}.` : m && m[1];
      return `<li><div class="qr-nome"><b>${esc(p.nome)}</b><span>${esc(SIR_NIVEIS[p.nivel] || p.nivel)} · ${p.areas.length ? esc(p.areas.join(', ')) : p.nivel === 'gmaster' ? 'todas as áreas' : 'sem área'}</span></div>
        <div class="qr-sit">${m ? `<b>${m[0]}</b>${dica ? `<span>${esc(dica)}</span>` : ''}` : `<span>${p.aparelhos} aparelho${p.aparelhos > 1 ? 's' : ''}</span>`}</div></li>`;
    };
    return `<p class="res-frase">${!j.pessoas.length ? 'Nenhum gestor cadastrado nas suas áreas.' : nao.length ? `${nao.length} de ${j.pessoas.length} ${j.pessoas.length > 1 ? 'gestores' : 'gestor'} não ${nao.length > 1 ? 'recebem' : 'recebe'} os avisos de nota.` : 'Todos os gestores recebem os avisos de nota.'}</p>
      ${vazias.length ? `<div class="qr-vazias"><b>⚠️ Áreas sem nenhum gestor recebendo</b><span>${esc(vazias.join(', '))}</span></div>` : ''}
      ${nao.length ? `<h3 class="res-h3">Não recebem</h3><ul class="qr-lista">${nao.map(linha).join('')}</ul>` : ''}
      ${sim.length ? `<h3 class="res-h3">Recebem</h3><ul class="qr-lista">${sim.map(linha).join('')}</ul>` : ''}
      <p class="res-nota">"Recebe" quer dizer que há um aparelho inscrito. Se a pessoa bloqueou as notificações no próprio celular, o servidor pode não saber.</p>`;
  }
  async function carregar() {
    const g = ++ger, c = ov.querySelector('#qr-corpo');
    c.innerHTML = '<p class="res-per">Consultando…</p>';
    let j = null;
    try { const r = await _snPost('/avisos/quem', { key: _snKey() }); if (r.status === 200 && Array.isArray(r.body.pessoas)) j = r.body; } catch (e) { window._sirIgnora?.(e, 'quem-recebe'); }
    if (g !== ger) return;
    c.innerHTML = j ? desenhar(j) : '<p class="res-per">Não consegui consultar agora. Confira a conexão e toque em Atualizar.</p>';
  }
  function fechar() { ger++; ov?.classList.remove('active'); if (foco && document.contains(foco)) foco.focus(); foco = null; }
  window.abrirQuemRecebe = function () {
    if (!on()) return;
    if (!ov) {
      ov = document.createElement('div'); ov.className = 'modal-overlay'; ov.id = 'quem-recebe-modal';
      ov.innerHTML = `<div class="modal-content res-modal" role="dialog" aria-modal="true" aria-labelledby="qr-tit">
        <div class="modal-header"><div class="modal-title" id="qr-tit">Quem recebe avisos</div><div class="modal-tools"><button type="button" class="modal-close-btn" id="qr-x" aria-label="Fechar">&times;</button></div></div>
        <div class="res-body"><div id="qr-corpo" aria-live="polite"></div><button type="button" class="res-copiar" id="qr-at">Atualizar</button></div></div>`;
      document.body.appendChild(ov);
      ov.addEventListener('click', e => { if (e.target === ov) fechar(); });
      ov.querySelector('#qr-x').addEventListener('click', fechar);
      ov.querySelector('#qr-at').addEventListener('click', carregar);
      document.addEventListener('keydown', e => { if (e.key === 'Escape' && ov.classList.contains('active')) fechar(); });
    }
    foco = document.activeElement; ov.classList.add('active'); ov.querySelector('#qr-x').focus(); carregar();
  };
  document.addEventListener('DOMContentLoaded', () => {
    const corpo = on() && document.querySelector('#app-menu .app-menu-body');
    if (!corpo || document.getElementById('btn-quem-recebe')) return;
    const b = document.createElement('button');
    b.type = 'button'; b.id = 'btn-quem-recebe'; b.className = 'cpr-sub-btn qr-menu'; b.textContent = 'Quem recebe avisos';
    b.addEventListener('click', () => { if (typeof closeAppMenu === 'function') closeAppMenu(); abrirQuemRecebe(); });
    const ref = corpo.querySelector('.header-left');
    if (ref) ref.after(b); else corpo.appendChild(b);
  });
})();
