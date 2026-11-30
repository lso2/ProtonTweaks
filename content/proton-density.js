/*
 * Proton density recorder.
 * Saves Proton's own Density setting (the is-comfortable or is-compact class Proton sets on <body>) to
 * chrome.storage.local whenever it changes, so the popup's Density choice names it.
 * Globals: none (runs once, reads PCS.* from shared/settings-store.js).
 * Doc: docs/notes/content/proton-density.js.md
 */

(async function () {
  let saved = await PCS.loadProtonDensity();
  let observer = null;

  function record() {
    // An extension reload leaves this script running in open tabs without chrome.* access.
    if (!chrome.runtime || !chrome.runtime.id) {
      if (observer) observer.disconnect();
      return;
    }
    const density = document.body.classList.contains('is-compact') ? 'compact'
      : document.body.classList.contains('is-comfortable') ? 'comfortable' : null;
    if (!density || density === saved) return;
    saved = density;
    PCS.saveProtonDensity(density).catch(err => console.log('[PCS] Proton density save failed:', err.message));
  }

  // Runs at document_start, before <body> exists. Waits for <body>, then watches its class only.
  function watchBody() {
    if (!document.body) return false;
    if (observer) observer.disconnect();
    observer = new MutationObserver(record);
    observer.observe(document.body, { attributes: true, attributeFilter: ['class'] });
    record();
    return true;
  }
  if (!watchBody()) {
    observer = new MutationObserver(watchBody);
    observer.observe(document.documentElement, { childList: true });
  }
})();
