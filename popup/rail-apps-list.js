/*
 * Rail page list for the extension popup.
 * Renders one switch per Proton application, on when the application's pages show the app rail
 * (the item id is in settings.railApps).
 * Globals: PCS.renderRailAppsList.
 * Doc: docs/notes/popup/rail-apps-list.js.md
 */

globalThis.PCS = globalThis.PCS || {};

PCS.renderRailAppsList = function (list, settings, onToggle) {
  list.textContent = '';
  PCS.RAIL_ITEMS.filter(item => item.kind === 'app').forEach(item => {
    const row = document.createElement('li');
    const label = document.createElement('label');
    label.className = 'pcs-row';
    const name = document.createElement('span');
    name.className = 'pcs-row-name';
    name.textContent = item.name;
    const input = document.createElement('input');
    input.type = 'checkbox';
    input.className = 'pcs-switch';
    input.id = 'pcs-rail-app-' + item.id;
    input.checked = settings.railApps.includes(item.id);
    input.addEventListener('change', () => onToggle(item.id, input.checked));
    label.append(name, input);
    row.appendChild(label);
    list.appendChild(row);
  });
};
