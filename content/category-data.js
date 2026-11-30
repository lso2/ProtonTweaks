/*
 * Category of each message row, for the category tabs in folder and label views (content/folder-categories.js).
 * Runs in the page's own JavaScript world (manifest "world": "MAIN"), where Proton's React data is readable, and copies
 * each row's email category label id into the row's data-pcs-category attribute, which the extension's other scripts
 * read from the shared page. Proton keeps the category only in that data, not in the row's markup.
 * Globals: none (runs once; no PCS, no chrome.* in this world).
 * Doc: docs/notes/content/category-data.js.md
 */

(function () {
  // Proton's category label ids (content/mail-categories.js), in tab order.
  const CATEGORY_IDS = ['24', '20', '21', '25', '26', '22'];
  // How far up React's component tree the row's conversation or message is looked for.
  const MAX_DEPTH = 30;
  let timer = 0;

  // The conversation (Labels: [{ ID }]) or message (LabelIDs) the row draws, from React's fiber on the row element.
  function rowLabelIds(row) {
    const key = Object.keys(row).find(name => name.startsWith('__reactFiber$'));
    let fiber = key ? row[key] : null;
    for (let depth = 0; fiber && depth < MAX_DEPTH; depth++, fiber = fiber.return) {
      const element = fiber.memoizedProps && fiber.memoizedProps.element;
      if (element && Array.isArray(element.Labels)) return element.Labels.map(label => label.ID);
      if (element && Array.isArray(element.LabelIDs)) return element.LabelIDs;
    }
    return null;
  }

  function tagRows() {
    timer = 0;
    document.querySelectorAll('.item-container').forEach(row => {
      const ids = rowLabelIds(row);
      const category = ids ? CATEGORY_IDS.find(id => ids.includes(id)) || '' : null;
      if (category === null) return;
      if (row.getAttribute('data-pcs-category') !== category) row.setAttribute('data-pcs-category', category);
    });
  }

  // Text changes count too: a row element React keeps can be given another conversation's text.
  new MutationObserver(() => {
    if (!timer) timer = setTimeout(tagRows, 100);
  }).observe(document.documentElement, { childList: true, subtree: true, characterData: true });
  tagRows();
})();
