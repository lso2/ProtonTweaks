/*
 * Compact header for Proton Mail.
 * Places Proton's toolbar row inside the header row: selection, folder title and menu at the start (after the menu
 * button in Proton's small-window layout), Unread and Filter before the search icon or Proton's header buttons, and
 * the page buttons at the end of the category tabs.
 * Proton's elements stay in Proton's markup. header-compact.css fixes them at the positions measured here.
 * Globals: none (runs once, reads PCS.* from shared/settings-store.js).
 * Doc: docs/notes/content/header-compact.js.md
 */

(async function () {
  const root = document.documentElement;
  const READY = 'data-pcs-compact-header';
  const MARK = 'data-pcs-hc';
  // Set on the header's search container while Proton shows search as an icon, so the icon sits at its end.
  const ICON_SEARCH = 'data-pcs-hc-search-icon';
  // Proton's toolbar keeps 16px from the header's start edge, and 8px between groups.
  const EDGE = 16;
  const GAP = 8;
  // Below this the search box would be too narrow to type in, so Proton's own two rows stay.
  const MIN_SEARCH = 200;
  const VARS = ['--pcs-hc-left-x', '--pcs-hc-left-y', '--pcs-hc-filters-x', '--pcs-hc-filters-y', '--pcs-hc-pager-x',
    '--pcs-hc-pager-y', '--pcs-hc-pad-start', '--pcs-hc-pad-end'];

  let settings = await PCS.loadSettings();
  let frame = 0;
  let observer = null;
  let watched = [];
  const resize = new ResizeObserver(schedule);

  function parts() {
    const header = document.querySelector('header.header');
    const toolbar = document.querySelector('nav.mail-toolbar');
    if (!header || !toolbar) return null;
    const unread = toolbar.querySelector('[data-testid="filter-dropdown:show-unread"]');
    // The page group holds the < > buttons, and the page number too in wider windows.
    const previous = toolbar.querySelector('[data-testid="toolbar:previous-page"]');
    const categories = document.querySelector('[data-testid="categories-tabs"]');
    return {
      header,
      menu: header.querySelector(':scope > .hamburger'),
      search: header.querySelector(':scope > .flex-1'),
      topnav: header.querySelector(':scope > .topnav-container'),
      left: toolbar.querySelector(':scope > .toolbar-inner'),
      filters: unread ? unread.parentElement : null,
      pager: previous ? previous.closest('.toolbar-inner > *') : null,
      categories: categories && categories.getClientRects().length ? categories : null
    };
  }

  function unmark(keep) {
    document.querySelectorAll(`[${MARK}]`).forEach(node => { if (!keep.includes(node)) node.removeAttribute(MARK); });
  }

  function mark(node, value) {
    if (node && node.getAttribute(MARK) !== value) node.setAttribute(MARK, value);
  }

  function clear() {
    if (!root.hasAttribute(READY)) return;
    root.removeAttribute(READY);
    VARS.forEach(name => root.style.removeProperty(name));
    document.querySelectorAll(`[${ICON_SEARCH}]`).forEach(node => node.removeAttribute(ICON_SEARCH));
    unmark([]);
  }

  function setVar(name, px) {
    const value = Math.round(px * 100) / 100 + 'px';
    if (root.style.getPropertyValue(name) !== value) root.style.setProperty(name, value);
  }

  function watch(nodes) {
    const next = nodes.filter(Boolean);
    if (next.length === watched.length && next.every((node, i) => node === watched[i])) return;
    resize.disconnect();
    next.forEach(node => resize.observe(node));
    watched = next;
  }

  // Moves a fixed element by the difference between where it landed and where it was meant to go.
  // An ancestor with a transform or containment would otherwise shift fixed positions.
  function correct(node, xVar, yVar, x, y) {
    const rect = node.getBoundingClientRect();
    if (Math.abs(rect.left - x) > 0.5) setVar(xVar, x + (x - rect.left));
    if (Math.abs(rect.top - y) > 0.5) setVar(yVar, y + (y - rect.top));
  }

  function layout() {
    frame = 0;
    // An extension reload leaves this script running in open tabs without chrome.* access.
    if (!chrome.runtime || !chrome.runtime.id) {
      if (observer) observer.disconnect();
      resize.disconnect();
      return;
    }
    const p = settings.compactHeader ? parts() : null;
    if (!p || !p.search || !p.topnav || !p.left) {
      clear();
      return;
    }
    // Proton's small-window layout: a menu button first, and the folder title and its menu in the header row.
    const small = !!(p.menu && p.menu.getClientRects().length);
    watch([p.header, p.left, p.filters, p.pager, p.categories]);
    unmark([p.filters, p.pager]);
    mark(p.filters, 'filters');
    mark(p.pager, 'pager');
    // Proton shows its search box at wider sizes and a search icon in the same container at narrower ones.
    const searchbox = p.search.querySelector('.searchbox');
    const searchShown = !!(searchbox && searchbox.getClientRects().length);
    p.search.toggleAttribute(ICON_SEARCH, !searchShown);
    // Collapses the toolbar row first, so the category tabs are measured where they end up.
    root.setAttribute(READY, '');

    const header = p.header.getBoundingClientRect();
    const nav = p.topnav.getBoundingClientRect();
    const box = p.search.getBoundingClientRect();
    const left = p.left.getBoundingClientRect();
    const filters = p.filters ? p.filters.getBoundingClientRect() : null;
    const pager = p.pager ? p.pager.getBoundingClientRect() : null;
    const centerY = height => header.top + (header.height - height) / 2;

    // Right to left from Proton's header buttons, or from the search icon when Proton shows one (the last item of the
    // search container): page buttons when there are no category tabs, then the filters.
    const icon = searchShown ? null : [...p.search.children].filter(child => child.getClientRects().length).pop();
    let end = icon ? icon.getBoundingClientRect().left : nav.left;
    let pagerX = 0;
    if (pager && !p.categories) {
      pagerX = end - GAP - pager.width;
      end = pagerX;
    }
    const filtersX = filters ? end - GAP - filters.width : end;
    const menu = small ? p.menu.getBoundingClientRect() : null;
    const leftX = small ? menu.right + GAP : header.left + EDGE;
    const padStart = leftX + left.width + GAP - box.left;
    const padEnd = searchShown ? Math.max(0, box.right - filtersX + GAP) : 0;
    const room = box.width - padStart - padEnd;
    // In the small layout the title group follows the selection inside the padded search container.
    const titleGroup = small ? p.search.querySelector(':scope > nav.toolbar .toolbar-inner') : null;
    const titleWidth = titleGroup ? titleGroup.getBoundingClientRect().width + GAP : 0;
    // The page buttons go at the end of the category tabs, after the last tab.
    const tabs = p.categories ? p.categories.getBoundingClientRect() : null;
    const lastTab = p.categories ? [...p.categories.querySelectorAll('[role="tab"]')].pop() : null;
    const pagerTabX = tabs && pager ? tabs.right - EDGE - pager.width : 0;
    const tabsFull = !!(lastTab && pager && lastTab.getBoundingClientRect().right + GAP > pagerTabX);
    if (leftX + left.width + GAP + titleWidth > filtersX || (searchShown && room < MIN_SEARCH) || tabsFull) {
      clear();
      return;
    }

    setVar('--pcs-hc-left-x', leftX);
    setVar('--pcs-hc-left-y', centerY(left.height));
    setVar('--pcs-hc-pad-start', Math.max(0, padStart));
    setVar('--pcs-hc-pad-end', padEnd);
    correct(p.left, '--pcs-hc-left-x', '--pcs-hc-left-y', leftX, centerY(left.height));
    if (filters) {
      setVar('--pcs-hc-filters-x', filtersX);
      setVar('--pcs-hc-filters-y', centerY(filters.height));
      correct(p.filters, '--pcs-hc-filters-x', '--pcs-hc-filters-y', filtersX, centerY(filters.height));
    }
    if (pager) {
      const x = tabs ? pagerTabX : pagerX;
      const y = tabs ? tabs.top + (tabs.height - pager.height) / 2 : centerY(pager.height);
      setVar('--pcs-hc-pager-x', x);
      setVar('--pcs-hc-pager-y', y);
      correct(p.pager, '--pcs-hc-pager-x', '--pcs-hc-pager-y', x, y);
    }
  }

  function schedule() {
    if (!frame) frame = requestAnimationFrame(layout);
  }

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== 'local' || !changes[PCS.SETTINGS_KEY]) return;
    settings = PCS.normalizeSettings(changes[PCS.SETTINGS_KEY].newValue);
    schedule();
  });

  // Proton replaces the toolbar's contents on folder changes and selections.
  observer = new MutationObserver(schedule);
  observer.observe(root, { childList: true, subtree: true });
  window.addEventListener('resize', schedule);
  schedule();
})();
