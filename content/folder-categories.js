/*
 * Category tabs in folder and label views.
 * Proton draws its category tabs in the Inbox only. In a custom folder or label with Category tabs in folders on, this
 * draws the same tab row (Proton's classes, categories from content/mail-categories.js) with All first, sets
 * data-pcs-folder-category on <html> for the chosen category, which folder-categories.css uses to hide the page's other
 * conversations (rows tagged by content/category-data.js), and counts each category's unread conversations on the page.
 * Choosing a tab unchecks hidden conversations (content/category-select.js).
 * Globals: PCS.folderViewId, PCS.updateFolderCategories.
 * Doc: docs/notes/content/folder-categories.js.md
 */

globalThis.PCS = globalThis.PCS || {};

(function () {
  const BAR_ID = 'pcs-folder-categories';
  const EMPTY_ID = 'pcs-folder-categories-empty';
  // The chosen tab per folder, by its address path, for this page's life.
  const chosen = new Map();
  let lastSignature = '';
  let lastSettings = null;
  // Row tags (content/category-data.js) and read state are attribute changes inside the list, which the page observer in
  // content/sidebar-boot.js (child changes only) does not see. This one watches the list for them.
  let watchedList = null;
  const rowObserver = new MutationObserver(() => { if (lastSettings) PCS.updateFolderCategories(lastSettings); });
  function watch(list) {
    if (list === watchedList) return;
    rowObserver.disconnect();
    watchedList = list;
    if (list) rowObserver.observe(list, { subtree: true, attributes: true, attributeFilter: ['class', 'data-pcs-category'] });
  }

  // A custom folder or label has Proton's long label id as the location in the address: /u/1/<id>/...
  PCS.folderViewId = function (loc) {
    const parts = loc.pathname.split('/').filter(Boolean);
    const id = parts[0] === 'u' ? parts[2] : parts[0];
    return id && /^[A-Za-z0-9_-]{20,}={0,2}$/.test(id) ? id : null;
  };

  function tab(category, selected, unread) {
    const wrap = document.createElement('div');
    wrap.className = 'tab-wrapper';
    const link = document.createElement('a');
    link.className = 'tab-container h-full text-no-decoration color-hint hover:mail-category-color ' +
      (selected ? 'color-norm border-bottom border-top text-semibold mail-category-border' : 'border border-transparent');
    link.setAttribute('role', 'tab');
    link.setAttribute('aria-selected', String(selected));
    link.setAttribute('aria-label', category.name);
    link.title = category.title;
    link.href = '#';
    link.draggable = false;
    link.dataset.pcsCategory = category.id;
    if (selected) link.dataset.color = category.color;
    PCS.setMarkup(link, '<span class="tab-icon relative shrink-0 flex"><svg viewBox="' + (category.viewBox || '0 0 16 16') +
      '" class="icon-size-4 shrink-0' + (selected ? ' mail-category-color' : '') + '" role="img" focusable="false" aria-hidden="true">' +
      category.icon + '</svg></span><span class="tab-label-ghost text-sm text-semibold" aria-hidden="true"></span>' +
      '<span class="tab-text flex flex-column justify-center min-w-0"><span class="tab-label text-sm text-ellipsis min-w-0 ' +
      (selected ? 'color-norm' : 'color-weak') + '"></span></span><span dir="ltr" class="tab-badge px-1.5 py-0.5 text-sm ' +
      (selected ? 'mail-category-color mail-category-count-bg' : 'bg-weak color-weak') + '"></span>');
    link.querySelector('.tab-label-ghost').textContent = category.name;
    link.querySelector('.tab-label').textContent = category.name;
    const badge = link.querySelector('.tab-badge');
    badge.textContent = unread ? String(unread) : '';
    badge.hidden = !unread;
    wrap.appendChild(link);
    return wrap;
  }

  function clear(root) {
    const bar = document.getElementById(BAR_ID);
    if (bar) bar.remove();
    const empty = document.getElementById(EMPTY_ID);
    if (empty) empty.remove();
    root.removeAttribute('data-pcs-folder-category');
    lastSignature = '';
  }

  // Called by content/sidebar-boot.js on every page change and settings change.
  PCS.updateFolderCategories = function (settings) {
    lastSettings = settings;
    const root = document.documentElement;
    const folder = settings.folderCategories ? PCS.folderViewId(location) : null;
    const list = document.querySelector('.items-column-list');
    const wrapper = list && list.parentElement;
    // Proton's own tab row (the Inbox) takes precedence.
    const active = folder && wrapper && !document.querySelector('[data-testid="categories-tabs"]');
    watch(active ? list : null);
    if (!active) {
      if (document.getElementById(BAR_ID) || root.hasAttribute('data-pcs-folder-category')) clear(root);
      return;
    }
    const categories = [PCS.ALL_CATEGORY].concat(PCS.MAIL_CATEGORIES);
    const current = categories.find(c => c.id === chosen.get(folder)) || PCS.ALL_CATEGORY;
    const rows = [...document.querySelectorAll('.item-container')];
    const inCategory = (row, category) => category.labelId === '' || row.getAttribute('data-pcs-category') === category.labelId;
    const unread = categories.map(c => rows.filter(row => row.classList.contains('unread') && inCategory(row, c)).length);
    const shown = rows.filter(row => inCategory(row, current)).length;

    if (current.labelId) root.setAttribute('data-pcs-folder-category', current.labelId);
    else root.removeAttribute('data-pcs-folder-category');

    let bar = document.getElementById(BAR_ID);
    const signature = [folder, current.id, unread.join()].join('|');
    if (!bar || bar.nextElementSibling !== wrapper && bar.nextElementSibling !== document.getElementById(EMPTY_ID) ||
      signature !== lastSignature) {
      if (bar) bar.remove();
      bar = document.createElement('div');
      bar.id = BAR_ID;
      bar.className = 'categories-tabs flex flex-nowrap px-2 h-fit-content border-bottom border-weak';
      bar.setAttribute('role', 'tablist');
      bar.setAttribute('aria-label', 'Categories');
      categories.forEach((c, i) => bar.appendChild(tab(c, c === current, unread[i])));
      bar.addEventListener('click', event => {
        const link = event.target.closest('[data-pcs-category]');
        if (!link) return;
        event.preventDefault();
        chosen.set(folder, link.dataset.pcsCategory);
        PCS.updateFolderCategories(lastSettings);
        PCS.uncheckHiddenRows();
      });
      const empty = document.getElementById(EMPTY_ID);
      wrapper.parentElement.insertBefore(bar, empty && empty.nextElementSibling === wrapper ? empty : wrapper);
      lastSignature = signature;
    }

    // A note in place of the list when the chosen category has no conversation on this page.
    let note = document.getElementById(EMPTY_ID);
    const showEmpty = current.labelId !== '' && rows.length > 0 && shown === 0;
    if (showEmpty && !note) {
      note = document.createElement('div');
      note.id = EMPTY_ID;
      note.className = 'p-4 text-center color-weak';
      bar.after(note);
    }
    // Written only when it differs: each write is a page change, which runs this again.
    const text = `No ${current.name} conversations on this page`;
    if (showEmpty && note.textContent !== text) note.textContent = text;
    else if (!showEmpty && note) note.remove();
  };
})();
