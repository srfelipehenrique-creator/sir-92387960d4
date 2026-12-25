let userSavedAreas = (JSON.parse(localStorage.getItem('sir_minhas_areas')) || []).filter(cf => cf !== 'ESRC');   /* v123: ESRC saiu do grupo ES */
let userPresets    = (JSON.parse(localStorage.getItem('sir_presets')) || []).map(p => (p && Array.isArray(p.areas) ? { ...p, areas: p.areas.filter(cf => cf !== 'ESRC') } : p));

/* v371: a área de origem do gestor (definida pela Gerência ou pelo Desenvolvedor) está sempre nas áreas dele */
function sirAreaOrigem() {
  const u = typeof sirUsuario === 'function' ? sirUsuario() : null, o = (u && u.areaOrigem) || '';
  return o && Object.values(REGIONS).some(cfs => o in cfs) ? o : '';
}
function getUserSavedAreas() { const o = sirAreaOrigem(); return o ? [o, ...userSavedAreas.filter(cf => cf !== o)] : userSavedAreas; }
function getUserPresets()    { return userPresets; }

function openSettings(origem) {   /* origem: botão que abriu (v371: a janela nasce dele) */
  renderPresetsRow();
  renderAreasList();
  const ov = document.getElementById('settings-modal'), mostrar = () => ov.classList.add('active');
  if (typeof SirGota !== 'undefined') SirGota.abrir(origem instanceof Element ? origem : null, ov, mostrar); else mostrar();
}

function closeSettings() {
  const ov = document.getElementById('settings-modal'), esconder = () => ov.classList.remove('active');
  if (typeof SirGota !== 'undefined') SirGota.fechar(ov, esconder); else esconder();
}

function renderPresetsRow() {
  const row = document.getElementById('presets-row');
  if (!userPresets.length) {
    row.innerHTML = '<span class="presets-empty">Nenhuma predefinição salva.</span>';
    return;
  }
  row.innerHTML = userPresets.map((p, idx) => `
    <div class="preset-chip" onclick="applyPreset(${idx})">
      <span class="preset-chip-name">${escapeHtml(p.name)}</span>
      <button class="preset-del" onclick="deletePreset(event,${idx})" title="Excluir">×</button>
    </div>`).join('');
}

function renderAreasList() {
  const container = document.getElementById('settings-cf-list');
  if (!container) return;
  const origem = sirAreaOrigem(), minhas = getUserSavedAreas();
  let html = '';
  for (const reg in REGIONS) {
    const cfs = Object.keys(REGIONS[reg]);
    const allSel = cfs.every(cf => minhas.includes(cf));
    html += `
      <div class="region-block">
        <div class="region-block-hd">
          <span class="region-block-name">${escapeHtml(reg)}</span>
          <button class="btn-region-all" onclick="toggleAllInRegion('${escapeHtml(reg)}', this)">
            ${allSel ? 'Desmarcar todos' : 'Selecionar todos'}
          </button>
        </div>
        <div class="region-cfs-grid">`;
    for (const cf in REGIONS[reg]) {
      const checked = minhas.includes(cf) ? 'checked' : '';
      const name = (typeof CF_NAMES !== 'undefined' && CF_NAMES[cf]) ? CF_NAMES[cf] : '';
      html += `
          <label class="cf-checkbox-label cf-checkbox-rich${cf === origem ? ' is-origem' : ''}"${cf === origem ? ' title="Sua área de origem. Só a Gerência ou o Desenvolvedor altera."' : ''}>
            <input type="checkbox" class="cf-checkbox" value="${cf}" ${checked}${cf === origem ? ' disabled' : ''}>
            <div class="cf-check-info">
              <span class="cf-check-code">${cf}</span>
              ${name ? `<span class="cf-check-name">${escapeHtml(name)}</span>` : ''}
              ${cf === origem ? '<span class="cf-check-origem">Área de origem</span>' : ''}
            </div>
          </label>`;
    }
    html += `</div></div>`;
  }
  container.innerHTML = html;
}

function toggleAllInRegion(reg, btn) {
  const cfs = Object.keys(REGIONS[reg] || {});
  const checkboxes = cfs.map(cf => document.querySelector(`.cf-checkbox[value="${cf}"]`)).filter(Boolean);
  const allChecked = checkboxes.every(cb => cb.checked);
  checkboxes.forEach(cb => { cb.checked = cb.disabled || !allChecked; });
  if (btn) btn.textContent = allChecked ? 'Selecionar todos' : 'Desmarcar todos';
}

function applyPreset(idx) {
  const preset = userPresets[idx];
  if (!preset) return;
  document.querySelectorAll('.cf-checkbox').forEach(cb => { cb.checked = cb.disabled || preset.areas.includes(cb.value); });
}

function deletePreset(e, idx) {
  e.stopPropagation();
  userPresets.splice(idx, 1);
  localStorage.setItem('sir_presets', JSON.stringify(userPresets));
  renderPresetsRow();
}

function startSavePreset() {
  const wrap = document.getElementById('preset-name-form-wrap');
  if (wrap.querySelector('.preset-name-form')) return;
  wrap.innerHTML = `
    <div class="preset-name-form">
      <input type="text" id="preset-name-input" class="preset-name-input"
             maxlength="30" placeholder="Nome da predefinição..." autocomplete="off">
      <button class="btn-settings-act" onclick="confirmSavePreset()">Salvar</button>
      <button class="btn-settings-act" onclick="cancelSavePreset()">×</button>
    </div>`;
  const inp = document.getElementById('preset-name-input');
  inp.focus();
  inp.addEventListener('keydown', e => {
    if (e.key === 'Enter')  confirmSavePreset();
    if (e.key === 'Escape') cancelSavePreset();
  });
}

function confirmSavePreset() {
  const inp  = document.getElementById('preset-name-input');
  const name = inp ? inp.value.trim() : '';
  if (!name) { cancelSavePreset(); return; }
  const areas = Array.from(document.querySelectorAll('.cf-checkbox:checked')).map(cb => cb.value);
  if (!areas.length) { cancelSavePreset(); return; }
  userPresets.push({ name, areas });
  localStorage.setItem('sir_presets', JSON.stringify(userPresets));
  cancelSavePreset();
  renderPresetsRow();
}

function cancelSavePreset() {
  document.getElementById('preset-name-form-wrap').innerHTML = '';
}

function deselectAll() {
  document.querySelectorAll('.cf-checkbox').forEach(cb => { cb.checked = cb.disabled; });
}

function saveSettings(onSaved) {
  userSavedAreas = Array.from(document.querySelectorAll('.cf-checkbox:checked:not(:disabled)')).map(cb => cb.value);
  localStorage.setItem('sir_minhas_areas', JSON.stringify(userSavedAreas));
  closeSettings();
  renderSelectedCfTags();
  if (onSaved) onSaved();
}

function renderSelectedCfTags() {
  const container = document.getElementById('selected-cfs');
  if (!container) return;
  const minhas = getUserSavedAreas();
  if (!minhas.length) { container.innerHTML = ''; return; }
  container.innerHTML = minhas
    .map(cf => `<span class="selected-cf-tag" title="Área monitorada">${escapeHtml(cf)}</span>`)
    .join('');
}

/* v371: origem definida ou trocada enquanto o painel está aberto → redesenha já com ela */
let _origemNaTela = null;
document.addEventListener('sir-nivel-aplicado', () => {
  const o = sirAreaOrigem(), antes = _origemNaTela; _origemNaTela = o;
  if (antes === null || antes === o) return;
  renderSelectedCfTags();
  if (typeof reprocessarLocal === 'function') reprocessarLocal(getUserSavedAreas());
});
