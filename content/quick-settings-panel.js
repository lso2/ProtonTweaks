/*
 * Proton Tweaks rows inside Proton's quick settings panel.
 * Lists which of Proton's cards each control joins, builds the rows with Proton's own row and toggle markup
 * and the Proton-style select from content/quick-settings-dropdown.js, and updates their controls when settings change.
 * Globals: PCS.QS_PLACEMENT, PCS.qsRow, PCS.buildQuickSettingsRows, PCS.placeQuickSettingsRows, PCS.syncQuickSettings.
 * Doc: docs/notes/content/quick-settings-panel.js.md
 */

globalThis.PCS = globalThis.PCS || {};

(function () {
  // The important controls only. Fine tuning is in the popup.
  // marker: an element only that Proton card holds. controls: ids from PCS.SETTING_CHOICES and PCS.SETTING_SWITCHES.
  // after: the rows go right below the card's row holding this element; without it they go at the end of the card.
  PCS.QS_PLACEMENT = [
    {
      marker: '[data-testid="drawer-quick-settings:auto-theme-toggle"]',
      controls: ['muted-color', 'color-unread-rows']
    },
    {
      marker: '[data-testid="mail-quick-settings:mailbox-layout-select"]',
      controls: ['mail-rows'],
      after: '[data-testid="mail-quick-settings:mailbox-density-select"]'
    },
    {
      marker: '[data-testid="mail-quick-settings:mailbox-layout-select"]',
      controls: ['compact-header', 'left-rail']
    }
  ];

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  // A row in Proton's markup: name on the left, the control on the right. Also used by content/quick-settings-theme.js.
  PCS.qsRow = function (id, label, control) {
    const line = el('label', 'quickSettingsSectionRow flex flex-nowrap justify-space-between items-center gap-2 w-full');
    line.htmlFor = id;
    line.setAttribute('data-pcs-qs', '');
    const name = el('span', 'flex items-center gap-2');
    name.appendChild(el('span', 'flex-1 text-left text-ellipsis', label));
    const action = el('span', 'quickSettingsSectionRow-action shrink-0');
    action.appendChild(control);
    line.append(name, action);
    return line;
  };

  // parts.toggleIcons: Proton's check and cross spans, cloned per toggle.
  function toggle(id, parts, onToggle) {
    const wrap = el('label', 'toggle-label');
    wrap.htmlFor = id;
    const box = el('div', 'toggle-container');
    const input = el('input', 'toggle-checkbox sr-only');
    input.type = 'checkbox';
    input.id = id;
    input.addEventListener('change', () => {
      box.classList.toggle('toggle-container--checked', input.checked);
      onToggle(input.checked);
    });
    box.appendChild(input);
    parts.toggleIcons.forEach(span => box.appendChild(span.cloneNode(true)));
    wrap.appendChild(box);
    return wrap;
  }

  // Returns the rows for one placement. onChange receives a function that edits a settings object.
  PCS.buildQuickSettingsRows = function (placement, onChange, parts) {
    return placement.controls.map(controlId => {
      const id = 'pcs-qs-' + controlId;
      const choice = PCS.SETTING_CHOICES.find(c => c.id === controlId);
      if (choice) {
        return PCS.qsRow(id, choice.label, PCS.buildQsSelect(id, choice.options, parts, value => onChange(s => choice.write(s, value))));
      }
      const control = PCS.SETTING_SWITCHES.find(c => c.id === controlId);
      return PCS.qsRow(id, control.label, toggle(id, parts, on => onChange(s => control.write(s, on))));
    });
  };

  // Puts a placement's rows in its card: below the row holding placement.after, or at the end.
  PCS.placeQuickSettingsRows = function (card, placement, rows) {
    let anchor = placement.after ? card.querySelector(placement.after) : null;
    while (anchor && anchor.parentElement !== card) anchor = anchor.parentElement;
    if (!anchor) {
      rows.forEach(line => card.appendChild(line));
      return;
    }
    rows.reverse().forEach(line => anchor.after(line));
  };

  PCS.syncQuickSettings = function (settings) {
    PCS.SETTING_CHOICES.forEach(choice => {
      const picker = document.getElementById('pcs-qs-' + choice.id);
      if (picker) PCS.setQsSelectValue(picker, choice.read(settings));
    });
    PCS.SETTING_SWITCHES.forEach(control => {
      const input = document.getElementById('pcs-qs-' + control.id);
      if (!input) return;
      input.checked = control.read(settings);
      input.closest('.toggle-container').classList.toggle('toggle-container--checked', input.checked);
    });
  };
})();
