/*
 * Switch rows for the extension popup.
 * Renders one labeled switch per entry of PCS.SETTING_SWITCHES in a group.
 * Globals: PCS.renderSwitchList.
 * Doc: docs/notes/popup/switch-list.js.md
 */

globalThis.PCS = globalThis.PCS || {};

PCS.renderSwitchList = function (container, group, settings, onToggle) {
  container.textContent = '';
  PCS.SETTING_SWITCHES.filter(control => control.group === group).forEach(control => {
    const row = document.createElement('label');
    row.className = 'pcs-row';
    const name = document.createElement('span');
    name.className = 'pcs-row-name';
    name.textContent = control.label;
    const input = document.createElement('input');
    input.type = 'checkbox';
    input.className = 'pcs-switch';
    input.id = 'pcs-' + control.id;
    input.checked = control.read(settings);
    input.addEventListener('change', () => onToggle(control, input.checked));
    row.append(name, input);
    container.appendChild(row);
  });
};
