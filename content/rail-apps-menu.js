/*
 * Applications menu for the rail's apps slot where Proton hides its own applications button.
 * Proton shows that button only in its logo bar, which its small-window layout (below 54.375em) hides. There the slot
 * opens this menu: Proton's applications in Proton's dropdown markup and classes, with the rail's cached icons in
 * Proton's colors, linking like the rail. Where Proton's button shows, a click on the slot goes to Proton's button.
 * Globals: none (runs once, reads PCS.* from shared/*.js and content/app-rail.js).
 * Doc: docs/notes/content/rail-apps-menu.js.md
 */

(function () {
  // Proton's apps dropdown (mail.proton.me, 2026-11-28): 52px tiles, 3.25rem logo frames.
  const FRAME = '3.25rem';
  const MARGIN = 8;
  let menu = null;
  let opener = null;

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function close(focusBack) {
    if (!menu) return;
    menu.remove();
    menu = null;
    document.removeEventListener('pointerdown', onPointer, true);
    document.removeEventListener('keydown', onKey, true);
    window.removeEventListener('resize', onResize);
    if (opener && opener.isConnected) {
      opener.setAttribute('aria-expanded', 'false');
      if (focusBack) opener.focus();
    }
    opener = null;
  }

  function onPointer(event) {
    if (menu && !menu.contains(event.target) && !(opener && opener.contains(event.target))) close(false);
  }

  function onKey(event) {
    if (event.key !== 'Escape') return;
    event.preventDefault();
    event.stopImmediatePropagation();
    close(true);
  }

  function onResize() {
    close(false);
  }

  function tile(item, icons, sameTab) {
    const li = el('li', 'dropdown-item apps-dropdown-item');
    const link = PCS.railAppLink(item, sameTab);
    link.className = 'text-center text-no-decoration outline-none--at-all apps-dropdown-link flex flex-column items-center';
    const frame = el('div', 'apps-dropdown-logo-wrapper relative flex items-center justify-center rounded-lg border ' +
      'border-weak w-custom h-custom mx-auto');
    frame.style.setProperty('--w-custom', FRAME);
    frame.style.setProperty('--h-custom', FRAME);
    frame.appendChild(PCS.railIconElement(item, icons, false));
    link.append(frame, el('span', 'block text-center text-sm mt-1 apps-dropdown-app-name color-norm text-semibold', item.name));
    link.addEventListener('click', () => close(false));
    li.appendChild(link);
    return li;
  }

  async function open(slot) {
    const [settings, icons] = await Promise.all([PCS.loadSettings(), PCS.loadRailIcons()]);
    if (!slot.isConnected) return;
    opener = slot;
    menu = el('div', 'dropdown rounded apps-dropdown rounded-lg outline-none');
    menu.id = 'pcs-rail-apps-menu';
    menu.setAttribute('role', 'dialog');
    menu.setAttribute('aria-label', 'Proton applications');
    menu.tabIndex = -1;
    const apps = PCS.RAIL_ITEMS.filter(item => item.kind === 'app');
    const list = el('ul', 'unstyled my-0 p-4');
    // Proton's grid rule reads its column count from this variable, which Proton's menu sets on its own list.
    list.style.setProperty('--apps-dropdown-repeat', apps.length <= 2 ? '2' : '3');
    apps.forEach(item => list.appendChild(tile(item, icons, settings.railSameTab)));
    const content = el('div', 'dropdown-content');
    content.appendChild(list);
    menu.appendChild(content);
    // Beside the rail at the slot's top, kept inside the window.
    const rail = document.getElementById('pcs-app-rail');
    const left = (rail ? rail.getBoundingClientRect().right : slot.getBoundingClientRect().right) + MARGIN;
    menu.style.setProperty('--left', left + 'px');
    menu.style.setProperty('--top', MARGIN + 'px');
    menu.style.setProperty('--available-height', (innerHeight - 2 * MARGIN) + 'px');
    menu.style.setProperty('--available-width', (innerWidth - left - MARGIN) + 'px');
    document.body.appendChild(menu);
    const top = Math.max(MARGIN, Math.min(slot.getBoundingClientRect().top, innerHeight - MARGIN - menu.offsetHeight));
    menu.style.setProperty('--top', top + 'px');
    slot.setAttribute('aria-expanded', 'true');
    document.addEventListener('pointerdown', onPointer, true);
    document.addEventListener('keydown', onKey, true);
    window.addEventListener('resize', onResize);
    const first = menu.querySelector('a');
    if (first) first.focus();
  }

  document.addEventListener('click', event => {
    const slot = event.target instanceof Element ? event.target.closest('#pcs-app-rail .pcs-rail-apps-slot') : null;
    if (!slot) return;
    const proton = document.querySelector('.logo-container .apps-dropdown-button');
    if (proton && proton.getClientRects().length) {
      proton.click();
      return;
    }
    if (menu) close(true);
    else open(slot).catch(err => console.log('[PCS] applications menu failed:', err.message));
  });
})();
