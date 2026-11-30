/*
 * Section tagger for the Proton Mail sidebar list.
 * Marks each top-level row of ul.navigation-list with the section it belongs to and its item id,
 * and reports the items found per section for the popup catalog.
 * Globals: PCS.tagSidebar, PCS.HEADER_SECTIONS.
 * Doc: docs/notes/content/section-tagger.js.md
 */

globalThis.PCS = globalThis.PCS || {};

(function () {
  // data-shortcut-target value on each section header button, mapped to the section it opens.
  PCS.HEADER_SECTIONS = {
    'toggle-more-items': 'main',
    'toggle-views': 'views',
    'toggle-folders': 'folders',
    'toggle-labels': 'labels'
  };

  const headerSelector = Object.keys(PCS.HEADER_SECTIONS)
    .map(target => `[data-shortcut-target="${target}"]`)
    .join(',');

  // Writes only on change so the page MutationObserver is not fed needless attribute churn.
  function setAttr(el, name, value) {
    if (value === null) {
      if (el.hasAttribute(name)) el.removeAttribute(name);
    } else if (el.getAttribute(name) !== value) {
      el.setAttribute(name, value);
    }
  }

  PCS.tagSidebar = function (list) {
    const found = { main: [], folders: [], labels: [], views: [] };
    const expanded = { main: false, folders: false, labels: false, views: false };
    let section = 'main';
    let sectionStart = true;

    for (const row of list.children) {
      const isHeaderRow = row.matches('.navigation-link-header-group') ||
        row.querySelector(':scope > .navigation-link-header-group') !== null;
      const toggle = isHeaderRow ? row.querySelector(headerSelector) : null;
      let itemId = null;

      if (toggle) {
        const next = PCS.HEADER_SECTIONS[toggle.getAttribute('data-shortcut-target')];
        if (next !== section) { section = next; sectionStart = true; }
        expanded[section] = toggle.getAttribute('aria-expanded') === 'true';
      } else {
        const link = row.querySelector('a.navigation-link[data-testid^="navigation-link:"][title]');
        if (link) {
          itemId = link.getAttribute('data-testid');
          found[section].push({ id: itemId, name: link.getAttribute('title') });
        }
      }

      setAttr(row, 'data-pcs-section', section);
      setAttr(row, 'data-pcs-item', itemId);
      setAttr(row, 'data-pcs-first', sectionStart ? '' : null);
      sectionStart = false;
    }

    return { found, expanded };
  };
})();
