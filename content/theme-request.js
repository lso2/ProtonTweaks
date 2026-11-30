/*
 * Carries out a Proton theme change asked for by the popup's Brightness (popup/brightness-select.js).
 * In a visible Proton Mail tab, clicks Proton's tile for the requested theme, opening and closing Proton's quick
 * settings for it when the tile is not on the page, then clears the request.
 * Globals: none (runs once, reads PCS.* from shared/settings-store.js).
 * Doc: docs/notes/content/theme-request.js.md
 */

(function () {
  // Matches the age popup/brightness-select.js shows a request for.
  const REQUEST_AGE = 10 * 60 * 1000;
  const WAIT_FOR_TILE = 4000;
  // Proton Mail renders its settings button a few seconds after the page loads.
  const WAIT_FOR_PAGE = 15000;
  const SETTINGS_BUTTON = '[data-testid="settings-drawer-app-button:settings-icon"]';
  const root = document.documentElement;
  let busy = false;

  const tileOf = name => document.querySelector(`[data-testid="theme-card:theme-${name}"]`);

  // Resolves with find()'s element once the page has it, or null after ms.
  function waitFor(find, ms) {
    return new Promise(resolve => {
      const found = find();
      if (found) {
        resolve(found);
        return;
      }
      const observer = new MutationObserver(() => {
        const element = find();
        if (!element) return;
        observer.disconnect();
        clearTimeout(timer);
        resolve(element);
      });
      const timer = setTimeout(() => {
        observer.disconnect();
        resolve(null);
      }, ms);
      observer.observe(document.body, { childList: true, subtree: true });
    });
  }

  // data-pcs-theme-switching tells content/quick-settings-theme.js that this click keeps a custom Hue and Saturation.
  function clickTile(tile) {
    root.setAttribute('data-pcs-theme-switching', '');
    tile.click();
    root.removeAttribute('data-pcs-theme-switching');
  }

  async function carryOut() {
    // An extension reload leaves this script running in open tabs without chrome.* access.
    if (busy || !chrome.runtime || !chrome.runtime.id || document.visibilityState !== 'visible' || !document.body) return;
    const request = await PCS.loadThemeRequest();
    if (!request || Date.now() - request.at > REQUEST_AGE) return;
    busy = true;
    try {
      if (root.getAttribute('data-theme-name') !== request.name) {
        let tile = tileOf(request.name);
        const button = tile ? null : await waitFor(() => document.querySelector(SETTINGS_BUTTON), WAIT_FOR_PAGE);
        if (button) {
          button.click();
          tile = await waitFor(() => tileOf(request.name), WAIT_FOR_TILE);
        }
        if (tile) clickTile(tile);
        else console.log('[PCS] theme request: no Proton tile for', request.name);
        if (button && document.querySelector('.drawer-app-view.quickSettings')) button.click();
        if (!tile) return;
      }
      await PCS.clearThemeRequest();
    } finally {
      busy = false;
    }
  }

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === 'local' && changes[PCS.THEME_REQUEST_KEY] && changes[PCS.THEME_REQUEST_KEY].newValue) carryOut();
  });
  document.addEventListener('visibilitychange', carryOut);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', carryOut, { once: true });
  else carryOut();
})();
