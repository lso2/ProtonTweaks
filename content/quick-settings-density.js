/*
 * More compact and Extra compact in Proton's own Density select, in Proton's quick settings panel.
 * Adds the two presets (and Custom while fine tuning matches no preset) to Proton's Density menu, shows the
 * preset in use as the select's value, and puts Proton's Compact under a chosen preset.
 * Globals: PCS.DENSITY_SELECT, PCS.syncDensitySelect, PCS.extendDensityMenu.
 * Doc: docs/notes/content/quick-settings-density.js.md
 */

globalThis.PCS = globalThis.PCS || {};

(function () {
  PCS.DENSITY_SELECT = '[data-testid="mail-quick-settings:mailbox-density-select"]';
  const SELECTED_CLASSES = ['dropdown-item--is-selected', 'active'];

  function presetLabel(id) {
    const preset = PCS.DENSITY_PRESETS.find(p => p.id === id);
    return preset ? preset.label : PCS.DENSITY_CUSTOM.label;
  }

  // Runs in a MutationObserver callback, so it writes to the page only when something differs.
  PCS.syncDensitySelect = function (settings) {
    const button = document.querySelector(PCS.DENSITY_SELECT);
    if (!button) return;
    const preset = PCS.densityPreset(settings);
    let label = button.querySelector(':scope > [data-pcs-density-label]');
    if (!label) {
      label = document.createElement('span');
      label.className = 'flex-1 text-ellipsis text-left';
      label.setAttribute('data-pcs-density-label', '');
      button.prepend(label);
    }
    const protonValue = button.querySelector(':scope > [id^="select-value"]');
    const text = preset === 'proton' ? '' : presetLabel(preset);
    if (label.textContent !== text) label.textContent = text;
    // quick-settings.css shows this text in place of Proton's while the attribute is set.
    if (preset === 'proton') button.removeAttribute('data-pcs-density-preset');
    else if (button.getAttribute('data-pcs-density-preset') !== preset) button.setAttribute('data-pcs-density-preset', preset);
    const aria = text || (protonValue ? protonValue.textContent : '');
    if (aria && button.getAttribute('aria-label') !== aria) button.setAttribute('aria-label', aria);
  };

  // Arrow keys, Home and End across Proton's items and the added ones. Proton's own handler knows only its items.
  function moveFocus(menu, list) {
    function onKey(event) {
      if (!menu.isConnected) {
        window.removeEventListener('keydown', onKey, true);
        return;
      }
      if (!menu.contains(event.target)) return;
      const buttons = [...list.querySelectorAll('.dropdown-item-button:not(:disabled)')];
      const index = buttons.indexOf(document.activeElement);
      const next = event.key === 'ArrowDown' ? index + 1 : event.key === 'ArrowUp' ? index - 1
        : event.key === 'Home' ? 0 : event.key === 'End' ? buttons.length - 1 : null;
      if (next === null || !buttons.length) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      buttons[(next + buttons.length) % buttons.length].focus();
    }
    window.addEventListener('keydown', onKey, true);
  }

  // Adds the presets to Proton's Density menu while it is open. save(edit) writes the settings.
  PCS.extendDensityMenu = function (settings, save) {
    const button = document.querySelector(PCS.DENSITY_SELECT);
    if (!button || button.getAttribute('aria-expanded') !== 'true') return;
    const list = [...document.querySelectorAll('.dropdown [data-testid="select-list"]')].pop();
    if (!list || list.querySelector('[data-pcs-density-item]')) return;
    const protonItems = [...list.querySelectorAll(':scope > li > .dropdown-item-button')];
    // Proton lists Comfortable, then Compact.
    const protonCompact = protonItems[protonItems.length - 1];
    if (!protonCompact) return;
    const preset = PCS.densityPreset(settings);
    const itemClass = [...protonCompact.classList].filter(c => !SELECTED_CLASSES.includes(c)).join(' ');
    const textSpan = protonCompact.querySelector('span');
    const textClass = textSpan ? textSpan.className : 'text-nowrap shrink-0';

    // True while pick() clicks Proton's Compact, so that click keeps the preset just saved.
    let picking = false;
    function pick(id) {
      save(s => PCS.applyDensityPreset(s, id));
      // Proton's Compact goes under both presets. Clicking Proton's item also closes Proton's menu.
      if (document.body.classList.contains('is-compact')) {
        button.click();
        return;
      }
      picking = true;
      protonCompact.click();
      picking = false;
    }

    const added = PCS.DENSITY_PRESETS.filter(p => p.id !== 'proton').map(p => [p.id, p.label]);
    if (preset === PCS.DENSITY_CUSTOM.id) added.push([PCS.DENSITY_CUSTOM.id, PCS.DENSITY_CUSTOM.label]);
    if (preset !== 'proton') protonItems.forEach(item => item.classList.remove(...SELECTED_CLASSES));
    added.forEach(([id, text]) => {
      const item = document.createElement('li');
      item.className = 'dropdown-item';
      item.setAttribute('data-pcs-density-item', id);
      const choice = document.createElement('button');
      choice.type = 'button';
      choice.className = itemClass;
      choice.title = text;
      const span = document.createElement('span');
      span.className = textClass;
      span.textContent = text;
      choice.appendChild(span);
      if (id === preset) choice.classList.add(...SELECTED_CLASSES);
      // Custom names the current fine tuning. Picking a preset replaces it.
      if (id === PCS.DENSITY_CUSTOM.id) choice.disabled = true;
      else choice.addEventListener('click', () => pick(id));
      item.appendChild(choice);
      list.appendChild(item);
    });
    // Proton's Comfortable and Compact switch the fine tuning back to Proton's own sizes.
    protonItems.forEach(item => item.addEventListener('click', () => {
      if (!picking) save(s => PCS.applyDensityPreset(s, 'proton'));
    }));
    const menu = list.closest('.dropdown');
    if (menu) moveFocus(menu, list);
  };
})();
