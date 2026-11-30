/*
 * Side panels inside the mail list.
 * Proton's side panel (aside.drawer-app: Calendar, Contacts, Security center and the others) covers the page from the
 * top in windows under 1400px and narrows the whole page above that. With Side panels inside the mail list on, this
 * measures the mail section under the toolbar and category tabs and sets --pcs-panel-top, --pcs-panel-right and
 * --pcs-panel-bottom on <html> with data-pcs-panel-inside, which panel-inside.css uses to place the panel in that
 * section and move the rows left of it. The header, toolbar and tabs keep their width.
 * Globals: PCS.updatePanelPlacement.
 * Doc: docs/notes/content/panel-inside.js.md
 */

globalThis.PCS = globalThis.PCS || {};

(function () {
  // Proton's small layout (42.5em) shows the panel over the whole window, which stays as it is.
  const SMALL = window.matchMedia('(max-width: 42.5em)');
  let lastSettings = null;
  let watched = null;
  const resize = new ResizeObserver(() => { if (lastSettings) PCS.updatePanelPlacement(lastSettings); });
  window.addEventListener('resize', () => { if (lastSettings) PCS.updatePanelPlacement(lastSettings); });

  function setVar(root, name, value) {
    if (root.style.getPropertyValue(name) !== value) root.style.setProperty(name, value);
  }

  function clear(root) {
    if (!root.hasAttribute('data-pcs-panel-inside')) return;
    root.removeAttribute('data-pcs-panel-inside');
    ['--pcs-panel-top', '--pcs-panel-right', '--pcs-panel-bottom'].forEach(name => root.style.removeProperty(name));
    const content = document.querySelector('[data-pcs-panel-content]');
    if (content) content.removeAttribute('data-pcs-panel-content');
  }

  // Called by content/sidebar-boot.js on every page change and settings change, and on window and section resizes.
  PCS.updatePanelPlacement = function (settings) {
    lastSettings = settings;
    const root = document.documentElement;
    // Proton keeps the panel element while it is closed, hidden by its class (offsetParent is then null).
    const drawer = [...document.querySelectorAll('aside.drawer-app')].find(el => el.offsetParent !== null);
    const toolbar = document.querySelector('nav.mail-toolbar');
    // The mail section is the last child of the toolbar's column: after the toolbar and the category tabs.
    const content = toolbar && toolbar.parentElement.lastElementChild;
    const on = settings.panelInside && !!drawer && !!content && content !== toolbar && !SMALL.matches;
    if (content !== watched) {
      resize.disconnect();
      watched = content || null;
      if (watched) resize.observe(watched);
    }
    if (!on) {
      clear(root);
      return;
    }
    const old = document.querySelector('[data-pcs-panel-content]');
    if (old && old !== content) old.removeAttribute('data-pcs-panel-content');
    if (!content.hasAttribute('data-pcs-panel-content')) content.setAttribute('data-pcs-panel-content', '');
    const box = (drawer.offsetParent || document.body).getBoundingClientRect();
    const area = content.getBoundingClientRect();
    setVar(root, '--pcs-panel-top', Math.round(area.top - box.top) + 'px');
    setVar(root, '--pcs-panel-right', Math.round(box.right - area.right) + 'px');
    setVar(root, '--pcs-panel-bottom', Math.round(box.bottom - area.bottom) + 'px');
    if (!root.hasAttribute('data-pcs-panel-inside')) root.setAttribute('data-pcs-panel-inside', '');
  };
})();
