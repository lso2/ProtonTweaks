/*
 * Content script entry point for Proton Mail.
 * Loads settings, tags the sidebar, applies layout CSS, page flags, the folder category tabs and the side panel's
 * place on every DOM change before the browser paints, applies popup setting changes, and saves the item catalog
 * shortly after the sidebar changes.
 * Globals: none (runs once, reads PCS.* from shared/settings-store.js and content/*.js).
 * Doc: docs/notes/content/sidebar-boot.js.md
 */

(async function () {
  let settings = await PCS.loadSettings();
  let layoutCss = PCS.buildLayoutCss(settings);
  let catalog = await PCS.loadCatalog();
  let catalogJson = JSON.stringify(catalog);
  let lastResult = null;
  let catalogTimer = 0;
  let observer = null;

  // A collapsed section renders no items, so its stored items are kept until it is expanded again.
  function mergeSection(stored, seen, complete) {
    if (complete) return seen;
    const seenIds = new Set(seen.map(item => item.id));
    return seen.concat(stored.filter(item => !seenIds.has(item.id)));
  }

  function saveCatalog() {
    catalogTimer = 0;
    if (!lastResult || !chrome.runtime || !chrome.runtime.id) return;
    const next = {};
    Object.keys(PCS.SECTION_NAMES).forEach(id => {
      next[id] = mergeSection(catalog[id], lastResult.found[id], lastResult.expanded[id]);
    });
    const nextJson = JSON.stringify(next);
    if (nextJson === catalogJson) return;
    catalog = next;
    catalogJson = nextJson;
    PCS.saveCatalog(next).catch(err => console.log('[PCS] catalog save failed:', err.message));
  }

  // Runs inside the MutationObserver callback, before paint. New rows are tagged before they are drawn,
  // so they never show in the default flex order at the top of the list.
  function applyPage() {
    // An extension reload leaves this script running in open tabs without chrome.* access.
    if (!chrome.runtime || !chrome.runtime.id) {
      if (observer) observer.disconnect();
      return;
    }
    PCS.applyLayoutCss(layoutCss);
    PCS.applyPageFlags(settings);
    PCS.updateFolderCategories(settings);
    PCS.updatePanelPlacement(settings);

    const list = document.querySelector('.sidebar ul.navigation-list');
    if (!list) return;
    lastResult = PCS.tagSidebar(list);
    if (!catalogTimer) catalogTimer = setTimeout(saveCatalog, 500);
  }

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== 'local' || !changes[PCS.SETTINGS_KEY]) return;
    settings = PCS.normalizeSettings(changes[PCS.SETTINGS_KEY].newValue);
    layoutCss = PCS.buildLayoutCss(settings);
    applyPage();
  });

  observer = new MutationObserver(applyPage);
  observer.observe(document.documentElement, { childList: true, subtree: true });
  applyPage();
})();
