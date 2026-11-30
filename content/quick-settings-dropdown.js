/*
 * Proton-style select for the Proton Tweaks choices in Proton's quick settings panel.
 * Builds the value button and the menu with the classes of Proton's own selects (Layout, Density, Composer),
 * so Proton's stylesheet draws them, and handles opening, positioning, keyboard and closing.
 * Globals: PCS.buildQsSelect, PCS.setQsSelectValue, PCS.closeQsSelect.
 * Doc: docs/notes/content/quick-settings-dropdown.js.md
 */

globalThis.PCS = globalThis.PCS || {};

(function () {
  // Class lists copied from Proton's Composer select (mail.proton.me 5.0.143.7, 2026-11-28).
  const BUTTON_CLASS = 'select-unstyled outline-none flex justify-space-between items-center flex-nowrap *:pointer-events-none w-full';
  const MENU_CLASS = 'dropdown dropdown--bottom-end dropdown--no-caret adaptive-for-touch-screens rounded select-dropdown outline-none';
  const ITEM_CLASS = 'dropdown-item-button w-full px-4 py-2 flex items-center flex-nowrap gap-2 shrink-0 block w-full text-left text-break';
  const SELECTED_CLASSES = ['dropdown-item--is-selected', 'active'];
  // Proton opens its menus 4px under the value button.
  const MENU_GAP = 4;
  const VIEW_MARGIN = 8;

  let openMenu = null;
  // Each value button's [value, text] options.
  const optionsOf = new WeakMap();

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  // Under the value button, or above it when the menu fits only there or has more room there, as Proton's menus flip.
  function place(menu, trigger) {
    const rect = trigger.getBoundingClientRect();
    menu.style.setProperty('--width', rect.width + 'px');
    menu.style.setProperty('--available-width', window.innerWidth + 'px');
    menu.style.setProperty('--custom-max-width', 'initial');
    menu.style.setProperty('--available-height', window.innerHeight + 'px');
    menu.style.removeProperty('--height');
    // Layout sizes: Proton's opening animation scales the menu, so its bounding box is smaller at first.
    const height = menu.offsetHeight;
    const below = window.innerHeight - rect.bottom - MENU_GAP - VIEW_MARGIN;
    const above = rect.top - MENU_GAP - VIEW_MARGIN;
    const up = height > below && above > below;
    const room = Math.max(0, up ? above : below);
    menu.classList.toggle('dropdown--bottom-end', !up);
    menu.classList.toggle('dropdown--top-end', up);
    menu.style.setProperty('--top', (up ? rect.top - MENU_GAP - Math.min(height, room) : rect.bottom + MENU_GAP) + 'px');
    menu.style.setProperty('--available-height', room + 'px');
    // End-aligned: the menu's right edge lines up with the value button's right edge.
    menu.style.setProperty('--left', Math.max(VIEW_MARGIN, rect.right - menu.offsetWidth) + 'px');
    menu.style.setProperty('--height', menu.offsetHeight + 'px');
  }

  function close(focusTrigger) {
    if (!openMenu) return;
    const { menu, trigger, cleanup } = openMenu;
    openMenu = null;
    cleanup();
    menu.remove();
    trigger.setAttribute('aria-expanded', 'false');
    if (focusTrigger) trigger.focus();
  }

  function open(trigger, options, onPick) {
    close(false);
    const value = trigger.dataset.value;
    const menu = el('div', MENU_CLASS);
    menu.setAttribute('role', 'dialog');
    menu.tabIndex = -1;
    menu.setAttribute('data-pcs-qs-menu', '');
    const backdrop = el('div', 'dropdown-backdrop');
    backdrop.setAttribute('role', 'button');
    backdrop.title = 'Close';
    backdrop.appendChild(el('span', 'sr-only', 'Close'));
    backdrop.addEventListener('click', () => close(true));
    const content = el('div', 'dropdown-content');
    const list = el('ul', 'unstyled m-0 p-0');
    const buttons = options.map(([optionValue, text]) => {
      const item = el('li', 'dropdown-item');
      const button = el('button', ITEM_CLASS);
      button.type = 'button';
      button.title = text;
      if (optionValue === value) {
        button.classList.add(...SELECTED_CLASSES);
        button.setAttribute('aria-current', 'true');
      }
      button.appendChild(el('span', 'text-nowrap shrink-0', text));
      button.addEventListener('click', () => {
        close(true);
        onPick(optionValue);
      });
      item.appendChild(button);
      list.appendChild(item);
      return button;
    });
    content.appendChild(list);
    menu.append(backdrop, content);
    menu.style.visibility = 'hidden';
    document.body.appendChild(menu);
    place(menu, trigger);
    menu.style.visibility = '';
    trigger.setAttribute('aria-expanded', 'true');

    // Keys the menu uses stop here, so Proton's own handlers (closing the drawer on Escape) do not see them.
    function onKey(event) {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopImmediatePropagation();
        close(true);
        return;
      }
      if (event.key === 'Tab') {
        close(false);
        return;
      }
      const index = buttons.indexOf(document.activeElement);
      const next = event.key === 'ArrowDown' ? index + 1 : event.key === 'ArrowUp' ? index - 1
        : event.key === 'Home' ? 0 : event.key === 'End' ? buttons.length - 1 : null;
      if (next === null) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      buttons[(next + buttons.length) % buttons.length].focus();
    }
    function onPointer(event) {
      if (!menu.contains(event.target) && !trigger.contains(event.target)) close(false);
    }
    function onMove() {
      if (trigger.isConnected) place(menu, trigger);
      else close(false);
    }
    document.addEventListener('keydown', onKey, true);
    document.addEventListener('pointerdown', onPointer, true);
    window.addEventListener('resize', onMove);
    document.addEventListener('scroll', onMove, true);
    openMenu = {
      menu,
      trigger,
      cleanup() {
        document.removeEventListener('keydown', onKey, true);
        document.removeEventListener('pointerdown', onPointer, true);
        window.removeEventListener('resize', onMove);
        document.removeEventListener('scroll', onMove, true);
      }
    };
    (buttons.find(button => button.classList.contains(SELECTED_CLASSES[0])) || buttons[0]).focus();
  }

  // The value button, in Proton's markup: value text, then Proton's caret (parts.caret) in a 16px slot.
  PCS.buildQsSelect = function (id, options, parts, onPick) {
    const trigger = el('button', BUTTON_CLASS);
    trigger.type = 'button';
    trigger.id = id;
    trigger.setAttribute('aria-expanded', 'false');
    optionsOf.set(trigger, options);
    trigger.appendChild(el('span', 'flex-1 text-ellipsis text-left'));
    const caret = el('span', 'flex shrink-0 ml-1');
    if (parts.caret) caret.appendChild(parts.caret.cloneNode(true));
    trigger.appendChild(caret);
    trigger.addEventListener('click', () => {
      if (openMenu && openMenu.trigger === trigger) close(false);
      else open(trigger, options, onPick);
    });
    return trigger;
  };

  PCS.setQsSelectValue = function (trigger, value) {
    const option = optionsOf.get(trigger).find(([optionValue]) => optionValue === value);
    const text = option ? option[1] : '';
    trigger.dataset.value = value;
    trigger.firstChild.textContent = text;
    trigger.setAttribute('aria-label', text);
    if (openMenu && openMenu.trigger === trigger) close(false);
  };

  // Closes the open menu once Proton has removed its value button (the panel was closed).
  PCS.closeQsSelect = function () {
    if (openMenu && !openMenu.trigger.isConnected) close(false);
  };
})();
