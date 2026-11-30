/*
 * Selection under a category tab in folder and label views.
 * Proton's select-all box and its Select All, All Read, All Unread, All Starred and All Unstarred choices select every
 * conversation Proton loaded, including the ones a category tab hides. While <html> carries data-pcs-folder-category,
 * these controls select the shown conversations only, by clicking their own checkboxes, and hidden ones are unchecked.
 * Globals: PCS.uncheckHiddenRows.
 * Doc: docs/notes/content/category-select.js.md
 */

globalThis.PCS = globalThis.PCS || {};

(function () {
  // Proton's toolbar controls (mail.proton.me 5.0.143.7, measured 2026-11-28) and which shown rows each one selects.
  const STARRED = row => {
    const star = row.querySelector('.item-star');
    return !!star && star.getAttribute('aria-pressed') === 'true';
  };
  const CHOICES = {
    'toolbar:select-all': () => true,
    'toolbar:all-read': row => !row.classList.contains('unread'),
    'toolbar:all-unread': row => row.classList.contains('unread'),
    'toolbar:all-starred': STARRED,
    'toolbar:all-unstarred': row => !STARRED(row)
  };

  const box = row => row.querySelector('input[data-testid="item-checkbox"]');
  const filter = () => document.documentElement.getAttribute('data-pcs-folder-category');
  const rowsBy = shown => [...document.querySelectorAll('.item-container')]
    .filter(row => (row.getAttribute('data-pcs-category') === filter()) === shown);

  // Each click goes through Proton's own checkbox handler, so Proton's selection stays the one source of truth.
  function setChecked(rows, checked) {
    rows.forEach(row => {
      const input = box(row);
      if (input && input.checked !== checked) input.click();
    });
  }

  // Called by content/folder-categories.js when a category tab is chosen.
  PCS.uncheckHiddenRows = function () {
    if (filter()) setChecked(rowsBy(false), false);
  };

  document.addEventListener('click', event => {
    if (!filter()) return;
    const all = event.target.closest('[data-testid="toolbar:select-all-checkbox"]');
    const choice = event.target.closest('[data-testid^="toolbar:"]');
    const pick = choice && CHOICES[choice.getAttribute('data-testid')];
    if (!all && !pick) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    const shown = rowsBy(true);
    PCS.uncheckHiddenRows();
    if (all) {
      setChecked(shown, !shown.every(row => box(row) && box(row).checked));
      return;
    }
    setChecked(shown.filter(row => !pick(row)), false);
    setChecked(shown.filter(pick), true);
    // Proton's menu closes on its own item click, which this one replaced.
    const menuButton = document.querySelector('[data-testid="toolbar:select-all-dropdown"][aria-expanded="true"]');
    if (menuButton) menuButton.click();
  }, true);
})();
