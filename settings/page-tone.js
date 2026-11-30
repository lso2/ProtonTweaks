/*
 * Theme colors for the settings page.
 * Sets the tone variables of the saved color settings on <html>, the way the popup does, so settings.css turns its
 * colors with them, and follows later changes.
 * Globals: none (runs once, reads PCS.* from shared/settings-store.js and shared/tone-math.js).
 * Doc: docs/notes/settings/page-tone.js.md
 */

(function () {
  function apply(settings) {
    const root = document.documentElement;
    Object.entries(PCS.toneVars(PCS.themeTone(settings))).forEach(([name, value]) => {
      if (value) root.style.setProperty(name, value);
      else root.style.removeProperty(name);
    });
  }

  PCS.loadSettings().then(apply).catch(err => console.log('[PCS] settings load failed:', err.message));
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === 'local' && changes[PCS.SETTINGS_KEY]) apply(PCS.normalizeSettings(changes[PCS.SETTINGS_KEY].newValue));
  });
})();
