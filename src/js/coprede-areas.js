/* ══════════════════════════════════════════════════════════════
   Monitoramento do Dia — COP REDE (v243)
   - Submenu no menu lateral ("Áreas do Dia") para o perfil COP REDE
     (também visível ao Desenvolvedor para conferência).
   - A cada novo login (ou novo dia) do perfil COP REDE, abre
     automaticamente o seletor para escolher quantas áreas quiser
     monitorar no dia e sincroniza as notificações (app + Web Push).
   ══════════════════════════════════════════════════════════════ */
(function (global) {
  'use strict';

  const LS_CONFIRMED = 'sir_coprede_dia_conf_v1';
  let _prevFocus = null;

  function _nivel() {
    return typeof sirNivel === 'function' ? sirNivel() : '';
  }
  function _ehCopRede() {
    return _nivel() === 'coprede';
  }
  function _podeVerSubmenu() {
    const n = _nivel();
    return n === 'coprede' || n === 'dev';
  }
  function _hojeIso() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }
  function _sessToken() {
    try {
      const s = typeof sirSessao === 'function' ? sirSessao() : null;
      return (s && s.token) ? String(s.token) : '';
    } catch (e) {
      window._sirIgnora?.(e, 'coprede:tok');
      return '';
    }
  }
  function _jaConfirmouHoje() {
    try {
      const raw = JSON.parse(localStorage.getItem(LS_CONFIRMED) || 'null');
      const tok = _sessToken();
      if (!raw || raw.dia !== _hojeIso()) return false;
      if (tok && raw.tok !== tok) return false;
      return true;
    } catch (e) {
      return false;
    }
  }
  function _marcarConfirmado() {
    try {
      localStorage.setItem(LS_CONFIRMED, JSON.stringify({ dia: _hojeIso(), tok: _sessToken(), at: Date.now() }));
    } catch (e) {
      window._sirIgnora?.(e, 'coprede:save');
    }
  }
  function _esc(s) {
    return String(s || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  }
  function _areasAtuais() {
    return typeof getUserSavedAreas === 'function' ? getUserSavedAreas().slice() : [];
  }

  /* ── Submenu no menu lateral ── */
  function _atualizarSubmenu() {
    const wrap = document.getElementById('coprede-submenu-wrap');
    if (!wrap) return;
    const areas = _areasAtuais();
    const badge = wrap.querySelector('#coprede-sub-count');
    if (badge) badge.textContent = areas.length ? `${areas.length} ${areas.length === 1 ? 'área' : 'áreas'}` : 'Escolher';
    const chips = wrap.querySelector('#coprede-sub-chips');
    if (chips) {
      chips.innerHTML = areas.length
        ? areas.map(cf => `<span class="cpr-chip">${_esc(cf)}</span>`).join('')
        : '<span class="cpr-chip-empty">Nenhuma área escolhida hoje.</span>';
    }
    const ntEl = wrap.querySelector('#coprede-sub-nt');
    if (ntEl) {
      const ok = typeof Notification !== 'undefined' && Notification.permission === 'granted';
      ntEl.textContent = ok ? 'Notificações ativas para estas áreas' : 'Ative as notificações ao escolher as áreas';
      ntEl.classList.toggle('is-on', ok);
    }
  }

  function _injetarSubmenu() {
    if (!_podeVerSubmenu()) return;
    if (document.getElementById('coprede-submenu-wrap')) { _atualizarSubmenu(); return; }
    const menuBody = document.querySelector('#app-menu .app-menu-body');
    if (!menuBody) return;

    const wrap = document.createElement('div');
    wrap.id = 'coprede-submenu-wrap';
    wrap.className = 'cpr-submenu-wrap';
    wrap.innerHTML = `
      <button type="button" class="cpr-submenu-toggle" id="btn-coprede-submenu" data-menu-keep-open="true" aria-expanded="false" aria-controls="coprede-submenu-body">
        <span class="cpr-sub-left">
          <span class="cpr-sub-dot" aria-hidden="true"></span>
          <span>Monitoramento do Dia</span>
        </span>
        <span class="cpr-sub-badge" id="coprede-sub-count">Escolher</span>
      </button>
      <div class="cpr-submenu-body" id="coprede-submenu-body" hidden>
        <div class="cpr-sub-chips" id="coprede-sub-chips"></div>
        <div class="cpr-sub-nt" id="coprede-sub-nt"></div>
        <button type="button" class="cpr-sub-btn" id="btn-coprede-open">Escolher áreas de hoje</button>
      </div>`;

    const firstGroup = menuBody.querySelector('.header-left');
    if (firstGroup && firstGroup.nextSibling) menuBody.insertBefore(wrap, firstGroup.nextSibling);
    else menuBody.appendChild(wrap);

    const toggle = wrap.querySelector('#btn-coprede-submenu');
    const body = wrap.querySelector('#coprede-submenu-body');
    toggle.addEventListener('click', () => {
      const open = body.hidden;
      body.hidden = !open;
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (open) _atualizarSubmenu();
    });
    wrap.querySelector('#btn-coprede-open').addEventListener('click', () => {
      if (typeof closeAppMenu === 'function') closeAppMenu();
      openCopRedeAreas(false);
    });
    _atualizarSubmenu();
  }

  /* ── Modal de seleção de áreas do dia ── */
  function _buildModal() {
    let ov = document.getElementById('coprede-areas-modal');
    if (ov) return ov;
    ov = document.createElement('div');
    ov.id = 'coprede-areas-modal';
    ov.className = 'modal-overlay';
    ov.innerHTML = `
      <div class="modal-content cpr-modal-content" role="dialog" aria-modal="true" aria-labelledby="cpr-modal-title">
        <div class="modal-header">
          <div>
            <div class="modal-title" id="cpr-modal-title">Monitoramento do Dia — COP REDE</div>
            <div class="cpr-modal-sub">Escolha quantas áreas vai monitorar hoje. As notificações de novas RAL e REC irão para essas áreas.</div>
          </div>
          <div class="modal-tools">
            <button type="button" class="modal-close-btn" id="cpr-close-btn" aria-label="Fechar">&times;</button>
          </div>
        </div>
        <div class="cpr-modal-body">
          <div class="cpr-toolbar">
            <span class="cpr-sel-count" id="cpr-sel-count" aria-live="polite">0 áreas selecionadas</span>
            <div class="cpr-toolbar-acts">
              <button type="button" class="cpr-act-btn" id="cpr-all-btn">Selecionar todas</button>
              <button type="button" class="cpr-act-btn" id="cpr-clear-btn">Limpar</button>
            </div>
          </div>
          <div class="cpr-regions" id="cpr-regions"></div>
          <div class="cpr-notify-box" id="cpr-notify-box"></div>
        </div>
        <div class="cpr-modal-foot">
          <button type="button" class="cpr-btn-sec" id="cpr-cancel-btn">Depois</button>
          <button type="button" class="cpr-btn-prim" id="cpr-confirm-btn">Confirmar áreas do dia</button>
        </div>
      </div>`;
    document.body.appendChild(ov);

    ov.addEventListener('click', e => { if (e.target === ov) closeCopRedeAreas(); });
    ov.querySelector('#cpr-close-btn').addEventListener('click', closeCopRedeAreas);
    ov.querySelector('#cpr-cancel-btn').addEventListener('click', closeCopRedeAreas);
    ov.querySelector('#cpr-all-btn').addEventListener('click', () => {
      ov.querySelectorAll('.cpr-cf-cb').forEach(cb => { cb.checked = true; });
      _syncCounter();
    });
    ov.querySelector('#cpr-clear-btn').addEventListener('click', () => {
      ov.querySelectorAll('.cpr-cf-cb').forEach(cb => { cb.checked = false; });
      _syncCounter();
    });
    ov.querySelector('#cpr-confirm-btn').addEventListener('click', _confirmarAreas);
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && ov.classList.contains('active')) closeCopRedeAreas();
    });
    return ov;
  }

  function _syncCounter() {
    const ov = document.getElementById('coprede-areas-modal');
    if (!ov) return;
    const n = ov.querySelectorAll('.cpr-cf-cb:checked').length;
    const el = ov.querySelector('#cpr-sel-count');
    if (el) el.textContent = n === 1 ? '1 área selecionada' : `${n} áreas selecionadas`;
    ov.querySelectorAll('.cpr-reg-block').forEach(blk => {
      const cbs = Array.from(blk.querySelectorAll('.cpr-cf-cb'));
      const btn = blk.querySelector('.cpr-reg-toggle');
      if (btn && cbs.length) btn.textContent = cbs.every(c => c.checked) ? 'Desmarcar' : 'Todas';
    });
  }

  function _renderModalContent(ov) {
    const atuais = new Set(_areasAtuais());
    const regWrap = ov.querySelector('#cpr-regions');
    let html = '';
    for (const reg of Object.keys(REGIONS || {})) {
      const cfs = Object.keys(REGIONS[reg] || {});
      const allSel = cfs.length > 0 && cfs.every(cf => atuais.has(cf));
      html += `
        <div class="cpr-reg-block" data-reg="${_esc(reg)}">
          <div class="cpr-reg-hd">
            <span class="cpr-reg-name">${_esc(reg)}</span>
            <button type="button" class="cpr-reg-toggle" data-reg="${_esc(reg)}">${allSel ? 'Desmarcar' : 'Todas'}</button>
          </div>
          <div class="cpr-reg-grid">`;
      for (const cf of cfs) {
        const nome = (typeof CF_NAMES !== 'undefined' && CF_NAMES[cf]) ? CF_NAMES[cf] : '';
        html += `
            <label class="cpr-cf-item">
              <input type="checkbox" class="cpr-cf-cb" value="${_esc(cf)}" ${atuais.has(cf) ? 'checked' : ''}>
              <span class="cpr-cf-code">${_esc(cf)}</span>
              ${nome ? `<span class="cpr-cf-name">${_esc(nome)}</span>` : ''}
            </label>`;
      }
      html += '</div></div>';
    }
    regWrap.innerHTML = html;

    regWrap.querySelectorAll('.cpr-cf-cb').forEach(cb => cb.addEventListener('change', _syncCounter));
    regWrap.querySelectorAll('.cpr-reg-toggle').forEach(btn => {
      btn.addEventListener('click', () => {
        const blk = btn.closest('.cpr-reg-block');
        if (!blk) return;
        const cbs = Array.from(blk.querySelectorAll('.cpr-cf-cb'));
        const all = cbs.every(c => c.checked);
        cbs.forEach(c => { c.checked = !all; });
        _syncCounter();
      });
    });

    const ntBox = ov.querySelector('#cpr-notify-box');
    const perm = typeof Notification !== 'undefined' ? Notification.permission : 'denied';
    if (perm === 'granted') {
      ntBox.innerHTML = '<span class="cpr-nt-ok">🔔 Notificações ativas — você receberá alertas automáticos para todas as áreas marcadas.</span>';
    } else if (perm === 'default') {
      ntBox.innerHTML = '<label class="cpr-nt-chk"><input type="checkbox" id="cpr-chk-notify" checked><span>🔔 Ativar notificações automáticas para as áreas selecionadas</span></label>';
    } else {
      ntBox.innerHTML = '<span class="cpr-nt-warn">⚠️ Notificações bloqueadas no navegador. Libere nas permissões do site para receber alertas das suas áreas.</span>';
    }
    _syncCounter();
  }

  async function _confirmarAreas() {
    const ov = document.getElementById('coprede-areas-modal');
    if (!ov) return;
    const selecionadas = Array.from(ov.querySelectorAll('.cpr-cf-cb:checked')).map(cb => cb.value);
    if (!selecionadas.length) {
      if (typeof showActionToast === 'function') showActionToast('Selecione pelo menos 1 área para monitorar hoje.', 'error');
      return;
    }

    const querNotif = !!ov.querySelector('#cpr-chk-notify')?.checked;

    /* Atualiza estado global de Minhas Áreas (mesma base usada pelo painel e notificações) */
    if (typeof userSavedAreas !== 'undefined') userSavedAreas = selecionadas;
    try { localStorage.setItem('sir_minhas_areas', JSON.stringify(selecionadas)); } catch (e) { window._sirIgnora?.(e, 'coprede:ls'); }
    if (typeof SirStore !== 'undefined' && typeof SirStore.set === 'function') SirStore.set('scope', 'mine');
    if (typeof renderSelectedCfTags === 'function') renderSelectedCfTags();

    _marcarConfirmado();
    closeCopRedeAreas();
    _atualizarSubmenu();

    /* Sincroniza notificações (Web Push + permissão) com as áreas escolhidas */
    try {
      if (querNotif && typeof Notification !== 'undefined' && Notification.permission === 'default') {
        const perm = await Notification.requestPermission();
        if (perm === 'granted' && typeof syncPushSubscription === 'function') {
          await syncPushSubscription({ interactive: true, test: true });
        }
      } else if (typeof syncPushSubscription === 'function') {
        await syncPushSubscription();
      }
    } catch (e) {
      window._sirIgnora?.(e, 'coprede:push');
    }

    if (typeof resetForReload === 'function') resetForReload();
    if (typeof loadAll === 'function') loadAll(selecionadas);
    if (typeof showActionToast === 'function') {
      showActionToast(`Monitorando ${selecionadas.length} ${selecionadas.length === 1 ? 'área' : 'áreas'} hoje com notificações ativas.`, 'success');
    }
  }

  function openCopRedeAreas(autoOpen) {
    const ov = _buildModal();
    _prevFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    _renderModalContent(ov);
    const cancelBtn = ov.querySelector('#cpr-cancel-btn');
    if (cancelBtn) cancelBtn.textContent = autoOpen ? 'Manter atuais' : 'Fechar';
    ov.classList.add('active');
    ov.querySelector('#cpr-confirm-btn')?.focus();
  }

  function closeCopRedeAreas() {
    const ov = document.getElementById('coprede-areas-modal');
    if (ov) ov.classList.remove('active');
    if (_prevFocus && document.contains(_prevFocus)) _prevFocus.focus();
    _prevFocus = null;
  }

  global.openCopRedeAreas = openCopRedeAreas;
  global.closeCopRedeAreas = closeCopRedeAreas;

  document.addEventListener('DOMContentLoaded', () => {
    _injetarSubmenu();
    /* Toda vez que o COP REDE logar no painel (nova sessão ou novo dia), abre o seletor */
    if (_ehCopRede() && !_jaConfirmouHoje()) {
      setTimeout(() => openCopRedeAreas(true), 900);
    }
  });
})(window);
