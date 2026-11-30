/*
 * Icon reader for the app rail.
 * Reads Proton's own application icons from the Proton applications menu (inline SVG, or an SVG image file as
 * Lumo has) and side panel icons from Proton's right rail, and opens the applications menu once, invisibly,
 * when application icons are missing.
 * Globals: PCS.readAppMenuIcons, PCS.readAppMenuImageUrls, PCS.fetchSvgIcons, PCS.readPanelIcons,
 *          PCS.panelHasNotification, PCS.readAppMenuHidden, PCS.PROTON_APPS_MENU.
 * Doc: docs/notes/content/rail-harvest.js.md
 */

globalThis.PCS = globalThis.PCS || {};

(function () {
  // Proton's applications menu; content/rail-apps-menu.js draws its own menu with the same classes.
  PCS.PROTON_APPS_MENU = '.apps-dropdown:not(#pcs-rail-apps-menu)';

  // Returns { itemId: svgMarkup } for every application link in the open applications menu.
  PCS.readAppMenuIcons = function () {
    const found = {};
    document.querySelectorAll(PCS.PROTON_APPS_MENU + ' a[href]').forEach(link => {
      const svg = link.querySelector('svg');
      if (!svg) return;
      const item = PCS.railAppForUrl(new URL(link.getAttribute('href'), location.href));
      if (item) found[item.id] = svg.outerHTML;
    });
    return found;
  };

  // Returns { itemId: absoluteUrl } for applications the menu draws as an SVG image file (Lumo, 2026-11-28).
  PCS.readAppMenuImageUrls = function () {
    const found = {};
    document.querySelectorAll(PCS.PROTON_APPS_MENU + ' a[href]').forEach(link => {
      const img = link.querySelector('img[src]');
      if (!img || link.querySelector('svg')) return;
      const src = new URL(img.getAttribute('src'), location.href);
      const item = PCS.railAppForUrl(new URL(link.getAttribute('href'), location.href));
      if (item && src.origin === location.origin && src.pathname.endsWith('.svg')) found[item.id] = src.href;
    });
    return found;
  };

  // Fetches each SVG file from Proton's own origin and returns { itemId: svgMarkup }.
  PCS.fetchSvgIcons = async function (urls) {
    const found = {};
    await Promise.all(Object.keys(urls).map(async id => {
      try {
        const response = await fetch(urls[id]);
        const text = response.ok ? await response.text() : '';
        const start = text.indexOf('<svg');
        if (start >= 0) found[id] = text.slice(start).trim();
        else console.log('[PCS] no SVG in the icon file for', id, response.status);
      } catch (err) {
        console.log('[PCS] icon file fetch failed for', id, err.message);
      }
    }));
    return found;
  };

  PCS.readPanelIcons = function () {
    const found = {};
    PCS.RAIL_ITEMS.filter(item => item.kind === 'panel').forEach(item => {
      const svg = document.querySelector(`[data-testid="${item.testid}"] svg`);
      if (svg) found[item.id] = svg.outerHTML;
    });
    return found;
  };

  PCS.panelHasNotification = function (item) {
    const button = document.querySelector(`[data-testid="${item.testid}"]`);
    return button !== null && button.classList.contains('drawer-sidebar-button--notification');
  };

  function waitFor(read, timeoutMs) {
    return new Promise(resolve => {
      const start = Date.now();
      (function poll() {
        const value = read();
        if (value || Date.now() - start > timeoutMs) resolve(value);
        else setTimeout(poll, 50);
      })();
    });
  }

  // Proton renders the menu only while it is open. data-pcs-reading-apps keeps it invisible (app-rail.css).
  PCS.readAppMenuHidden = async function () {
    const button = document.querySelector('.apps-dropdown-button');
    if (!button) return {};
    const root = document.documentElement;
    const focused = document.activeElement;
    root.setAttribute('data-pcs-reading-apps', '');
    button.click();
    const icons = await waitFor(() => {
      const found = PCS.readAppMenuIcons();
      return Object.keys(found).length ? found : null;
    }, 2000);
    const imageUrls = PCS.readAppMenuImageUrls();
    if (document.querySelector(PCS.PROTON_APPS_MENU + ':not(.dropdown--hidden)')) button.click();
    // Focus goes back only when Proton's menu took it, so a menu the user opened meanwhile keeps its focus.
    const now = document.activeElement;
    const tookFocus = !now || now === document.body || now === button || !!now.closest(PCS.PROTON_APPS_MENU);
    if (tookFocus && focused && typeof focused.focus === 'function') focused.focus();
    // Kept until the menu's closing transition has finished.
    setTimeout(() => root.removeAttribute('data-pcs-reading-apps'), 500);
    return Object.assign({}, icons || {}, await PCS.fetchSvgIcons(imageUrls));
  };
})();
