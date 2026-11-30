/*
 * Content script entry point for the Proton Tweaks rows in Proton's quick settings panel.
 * Appends each placement's rows to the end of its Proton card each time the panel opens, before the browser
 * paints, adds the density presets to Proton's Density select and the theme card additions, saves their changes,
 * and keeps them in step with changes made in the popup.
 * Globals: none (runs once, reads PCS.* from shared/*.js and content/quick-settings-*.js).
 * Doc: docs/notes/content/quick-settings-boot.js.md
 */

(async function () {
  let settings = await PCS.loadSettings();
  let observer = null;

  function save(edit) {
    PCS.updateSettings(edit).catch(err => console.log('[PCS] quick settings save failed:', err.message));
  }

  // Runs in the MutationObserver callback, so the rows are in place in the same frame the panel opens.
  function ensureRows() {
    // An extension reload leaves this script running in open tabs without chrome.* access.
    if (!chrome.runtime || !chrome.runtime.id) {
      if (observer) observer.disconnect();
      return;
    }
    const panel = document.querySelector('.drawer-app-view.quickSettings');
    if (!panel) {
      PCS.closeQsSelect();
      return;
    }
    PCS.syncDensitySelect(settings);
    PCS.extendDensityMenu(settings, save);
    const firstToggle = panel.querySelector('.toggle-container:not([data-pcs-qs] *)');
    const parts = {
      toggleIcons: firstToggle ? [...firstToggle.querySelectorAll(':scope > .toggle-container-text')] : [],
      caret: panel.querySelector('button.select-unstyled:not([data-pcs-qs] *) svg')
    };
    let added = false;
    PCS.QS_PLACEMENT.forEach(placement => {
      const marker = panel.querySelector(placement.marker);
      const card = marker && marker.closest('.drawerAppSection');
      // Each placement is added once per panel opening: its first control's row marks it.
      if (!card || card.querySelector('#pcs-qs-' + placement.controls[0])) return;
      PCS.placeQuickSettingsRows(card, placement, PCS.buildQuickSettingsRows(placement, save, parts));
      added = true;
    });
    if (added) PCS.syncQuickSettings(settings);
    PCS.ensureThemeCard(panel, settings, save, parts);
  }

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== 'local' || !changes[PCS.SETTINGS_KEY]) return;
    settings = PCS.normalizeSettings(changes[PCS.SETTINGS_KEY].newValue);
    PCS.syncQuickSettings(settings);
    PCS.syncDensitySelect(settings);
    PCS.syncThemeCard(settings);
  });

  observer = new MutationObserver(ensureRows);
  observer.observe(document.documentElement, { childList: true, subtree: true });
  ensureRows();
})();
