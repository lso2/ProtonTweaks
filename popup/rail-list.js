/*
 * App rail item lists for the extension popup.
 * Renders the Proton applications and the side panels from PCS.RAIL_ITEMS in settings.railOrder, each row with
 * a drag handle and a switch that is on when the item is in settings.railItems.
 * Globals: PCS.renderRailList.
 * Doc: docs/notes/popup/rail-list.js.md
 */

globalThis.PCS = globalThis.PCS || {};

PCS.renderRailList = function (appsList, panelsList, settings, onToggle) {
  appsList.textContent = '';
  panelsList.textContent = '';
  settings.railOrder.forEach(id => {
    const item = PCS.RAIL_ITEMS.find(entry => entry.id === id);
    if (!item) return;
    const row = document.createElement('li');
    row.className = 'pcs-rail-item';
    row.dataset.reorderId = item.id;
    row.draggable = true;
    const line = document.createElement('div');
    line.className = 'pcs-row';
    const handle = document.createElement('button');
    handle.type = 'button';
    handle.className = 'pcs-icon-btn pcs-handle';
    PCS.setMarkup(handle, PCS.ICONS.grip);
    handle.setAttribute('aria-label', 'Move ' + item.name);
    handle.title = 'Reorder';
    const label = document.createElement('label');
    label.className = 'pcs-row-name';
    label.htmlFor = 'pcs-rail-' + item.id;
    label.textContent = item.name;
    const input = document.createElement('input');
    input.type = 'checkbox';
    input.className = 'pcs-switch';
    input.id = 'pcs-rail-' + item.id;
    input.checked = settings.railItems.includes(item.id);
    input.addEventListener('change', () => onToggle(item.id, input.checked));
    line.append(handle, label, input);
    row.appendChild(line);
    (item.kind === 'app' ? appsList : panelsList).appendChild(row);
  });
};
