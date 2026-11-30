/*
 * Content script entry point for page flags on Proton applications other than Mail.
 * Sets the <html> flags that the rail and palette stylesheets match on when the page starts, and again
 * whenever settings change. In Mail, content/sidebar-boot.js does this.
 * Globals: none (runs once, reads PCS.* from shared/*.js and content/page-flags.js).
 * Doc: docs/notes/content/app-flags-boot.js.md
 */

(async function () {
  PCS.applyPageFlags(await PCS.loadSettings());

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== 'local' || !changes[PCS.SETTINGS_KEY]) return;
    PCS.applyPageFlags(PCS.normalizeSettings(changes[PCS.SETTINGS_KEY].newValue));
  });
})();
