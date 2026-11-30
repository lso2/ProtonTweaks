/*
 * Proton theme recorder.
 * Saves Proton's current theme name and mode (data-theme-name and data-theme-mode, which Proton sets on <html>)
 * to chrome.storage.local whenever they change, so the popup's theme cards preview the theme in use.
 * Globals: none (runs once, reads PCS.* from shared/settings-store.js).
 * Doc: docs/notes/content/proton-theme.js.md
 */

(async function () {
  const root = document.documentElement;
  let saved = JSON.stringify(await PCS.loadProtonTheme());
  let observer = null;

  function record() {
    // An extension reload leaves this script running in open tabs without chrome.* access.
    if (!chrome.runtime || !chrome.runtime.id) {
      if (observer) observer.disconnect();
      return;
    }
    const name = root.getAttribute('data-theme-name');
    const mode = root.getAttribute('data-theme-mode');
    if (!name || (mode !== 'dark' && mode !== 'light')) return;
    const next = JSON.stringify({ name, mode });
    if (next === saved) return;
    saved = next;
    PCS.saveProtonTheme({ name, mode }).catch(err => console.log('[PCS] Proton theme save failed:', err.message));
  }

  observer = new MutationObserver(record);
  observer.observe(root, { attributes: true, attributeFilter: ['data-theme-name', 'data-theme-mode'] });
  record();
})();
