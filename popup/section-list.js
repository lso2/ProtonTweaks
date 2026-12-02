/*
 * Section list renderer for the extension popup.
 * Builds one row per sidebar section (drag handle, expand button, name, on/off switch)
 * with a nested list of that section's items, each with its own on/off switch.
 * Globals: PCS.renderSectionList.
 * Doc: docs/notes/popup/section-list.js.md
 */

globalThis.PCS = globalThis.PCS || {};

(function () {
  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function switchInput(checked, label, onChange) {
    const input = el('input', 'pcs-switch');
    input.type = 'checkbox';
    input.checked = checked;
    input.setAttribute('aria-label', label);
    input.addEventListener('change', () => onChange(input.checked));
    return input;
  }

  function itemList(sectionId, items, settings, handlers) {
    const list = el('ul', 'pcs-items');
    list.id = 'pcs-items-' + sectionId;
    if (items.length === 0) {
      list.appendChild(el('li', 'pcs-empty', 'No items loaded'));
      return list;
    }
    items.forEach(item => {
      const row = el('li', 'pcs-row pcs-item');
      row.appendChild(el('span', 'pcs-row-name', item.name));
      const visible = !settings.hiddenItems.includes(item.id);
      row.appendChild(switchInput(visible, 'Show ' + item.name, on => handlers.onItemToggle(item.id, on)));
      list.appendChild(row);
    });
    return list;
  }

  // expandedIds is a Set of section ids whose item lists start open.
  PCS.renderSectionList = function (container, settings, catalog, expandedIds, handlers) {
    container.textContent = '';
    settings.sectionOrder.forEach(id => {
      const name = PCS.SECTION_NAMES[id];
      const section = el('li', 'pcs-section');
      section.dataset.section = id;
      section.dataset.reorderId = id;
      section.draggable = true;

      const row = el('div', 'pcs-row pcs-section-row');

      const handle = el('button', 'pcs-icon-btn pcs-handle');
      handle.type = 'button';
      PCS.setMarkup(handle, PCS.ICONS.grip);
      handle.setAttribute('aria-label', 'Move ' + name);
      handle.title = 'Reorder';
      row.appendChild(handle);

      const items = itemList(id, catalog[id], settings, handlers);
      const open = expandedIds.has(id);
      items.hidden = !open;

      const expand = el('button', 'pcs-icon-btn pcs-expand');
      expand.type = 'button';
      PCS.setMarkup(expand, open ? PCS.ICONS.chevronDown : PCS.ICONS.chevronRight);
      expand.setAttribute('aria-expanded', String(open));
      expand.setAttribute('aria-controls', items.id);
      expand.setAttribute('aria-label', name + ' items');
      expand.addEventListener('click', () => {
        const nowOpen = items.hidden;
        items.hidden = !nowOpen;
        PCS.setMarkup(expand, nowOpen ? PCS.ICONS.chevronDown : PCS.ICONS.chevronRight);
        expand.setAttribute('aria-expanded', String(nowOpen));
        if (nowOpen) expandedIds.add(id); else expandedIds.delete(id);
      });
      row.appendChild(expand);

      row.appendChild(el('span', 'pcs-row-name pcs-section-name', name));
      row.appendChild(el('span', 'pcs-count', String(catalog[id].length)));

      const visible = !settings.hiddenSections.includes(id);
      row.appendChild(switchInput(visible, 'Show ' + name, on => handlers.onSectionToggle(id, on)));

      section.appendChild(row);
      section.appendChild(items);
      container.appendChild(section);
    });
  };
})();
