/*
 * Settings button in the popup header.
 * Puts the gear icon in the button at the header's right end and opens the settings page (settings.html) from it.
 * Globals: none (runs once, reads PCS.ICONS from popup/popup-icons.js and PCS.setMarkup from shared/markup.js).
 * Doc: docs/notes/popup/header-gear.js.md
 */

(function () {
  const button = document.getElementById('pcs-open-settings');
  PCS.setMarkup(button, PCS.ICONS.gear);
  button.addEventListener('click', () => {
    chrome.runtime.openOptionsPage().then(() => window.close())
      .catch(err => console.log('[PCS] settings page open failed:', err.message));
  });
})();
