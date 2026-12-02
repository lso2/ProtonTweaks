/*
 * Dropdown control for the extension popup.
 * A button showing the chosen option that opens a menu of options under it. Enter, Space or ArrowDown opens it,
 * the arrows move, Enter picks, Escape closes and returns focus, Tab and a click outside close it.
 * Globals: PCS.buildDropdown.
 * Doc: docs/notes/popup/popup-dropdown.js.md
 */

globalThis.PCS = globalThis.PCS || {};

(function () {
  // options: [[value, label], ...]. onPick(value) runs for a pick that differs from the shown value.
  // Returns { root, setValue }. labelId names the element that labels the control.
  PCS.buildDropdown = function (id, labelId, options, onPick) {
    const root = document.createElement('div');
    root.className = 'pcs-dd';
    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.className = 'pcs-dd-trigger';
    trigger.id = id;
    trigger.setAttribute('aria-haspopup', 'listbox');
    trigger.setAttribute('aria-expanded', 'false');
    trigger.setAttribute('aria-labelledby', labelId + ' ' + id);
    const text = document.createElement('span');
    text.className = 'pcs-dd-value';
    const caret = document.createElement('span');
    caret.className = 'pcs-dd-caret';
    PCS.setMarkup(caret, PCS.ICONS.chevronDown);
    trigger.append(text, caret);
    const menu = document.createElement('div');
    menu.className = 'pcs-dd-menu';
    menu.setAttribute('role', 'listbox');
    menu.setAttribute('aria-labelledby', labelId);
    menu.hidden = true;
    const items = options.map(([value, label]) => {
      const item = document.createElement('button');
      item.type = 'button';
      item.className = 'pcs-dd-item';
      item.setAttribute('role', 'option');
      item.dataset.value = value;
      item.textContent = label;
      item.addEventListener('click', () => pick(value));
      menu.appendChild(item);
      return item;
    });
    root.append(trigger, menu);
    let current = null;

    function close(refocus) {
      if (menu.hidden) return;
      menu.hidden = true;
      trigger.setAttribute('aria-expanded', 'false');
      document.removeEventListener('pointerdown', onOutside, true);
      if (refocus) trigger.focus();
    }
    function open() {
      menu.hidden = false;
      trigger.setAttribute('aria-expanded', 'true');
      document.addEventListener('pointerdown', onOutside, true);
      (items.find(item => item.dataset.value === current) || items[0]).focus();
    }
    function pick(value) {
      close(true);
      if (value !== current) onPick(value);
    }
    function onOutside(event) {
      if (!root.contains(event.target)) close(false);
    }

    trigger.addEventListener('click', () => (menu.hidden ? open() : close(true)));
    trigger.addEventListener('keydown', event => {
      if (event.key !== 'ArrowDown' || !menu.hidden) return;
      event.preventDefault();
      open();
    });
    menu.addEventListener('keydown', event => {
      const index = items.indexOf(document.activeElement);
      if (event.key === 'Escape') {
        event.preventDefault();
        close(true);
        return;
      }
      if (event.key === 'Tab') {
        close(false);
        return;
      }
      const next = event.key === 'ArrowDown' ? index + 1 : event.key === 'ArrowUp' ? index - 1
        : event.key === 'Home' ? 0 : event.key === 'End' ? items.length - 1 : null;
      if (next === null) return;
      event.preventDefault();
      items[(next + items.length) % items.length].focus();
    });

    function setValue(value) {
      current = value;
      const option = options.find(([optionValue]) => optionValue === value);
      text.textContent = option ? option[1] : '';
      items.forEach(item => {
        const chosen = item.dataset.value === value;
        item.classList.toggle('pcs-dd-chosen', chosen);
        item.setAttribute('aria-selected', String(chosen));
      });
    }

    return { root, setValue };
  };
})();
