/*
 * Proton Mail's dark theme on the Proton Docs home pages.
 * On docs.proton.me pages under /u/<account>/ (Recents, Documents, Spreadsheets, Trash) while Proton Mail looks
 * dark, sets Proton's data-theme-mode and data-theme-name on <html> and applies Mail's colors from
 * content/mail-colors.js. Document and spreadsheet pages (/doc, /sheet) keep Proton Docs' own theme.
 * Globals: none (runs once, reads PCS.* from shared/settings-store.js).
 * Doc: docs/notes/content/docs-home-theme.js.md
 */

(async function () {
  if (location.host !== 'docs.proton.me') return;
  const root = document.documentElement;
  const ATTRS = ['data-theme-mode', 'data-theme-name'];
  let colors = await PCS.loadMailColors();
  let style = null;
  let path = '';
  // Proton Docs' own values for ATTRS, put back when a page stops being a home page.
  const own = {};

  const isHome = () => /^\/u\/\d+(\/|$)/.test(location.pathname);
  const wanted = () => (isHome() && colors !== null && colors.dark ? { 'data-theme-mode': 'dark', 'data-theme-name': colors.name } : null);

  // Names and values come from Proton Mail's computed style. Anything that could end the rule is left out.
  function css(vars) {
    const lines = Object.keys(vars)
      .filter(name => /^--[\w-]+$/.test(name) && !/[{};<]/.test(vars[name]))
      .map(name => `  ${name}: ${vars[name]};`);
    return 'html[data-pcs-docs-dark],\nhtml[data-pcs-docs-dark] .ui-standard,\nhtml[data-pcs-docs-dark] .ui-prominent {\n' +
      '  color-scheme: dark;\n' + lines.join('\n') + '\n}\n';
  }

  function apply() {
    const target = wanted();
    if (target) {
      if (!style) {
        style = document.createElement('style');
        style.id = 'pcs-docs-theme';
      }
      const text = css(colors.vars);
      if (style.textContent !== text) style.textContent = text;
      if (!style.isConnected) (document.head || root).appendChild(style);
      root.setAttribute('data-pcs-docs-dark', '');
      ATTRS.forEach(attr => {
        if (root.getAttribute(attr) !== target[attr]) root.setAttribute(attr, target[attr]);
      });
    } else if (root.hasAttribute('data-pcs-docs-dark')) {
      root.removeAttribute('data-pcs-docs-dark');
      if (style) style.remove();
      ATTRS.forEach(attr => {
        if (typeof own[attr] === 'string') root.setAttribute(attr, own[attr]);
        else root.removeAttribute(attr);
      });
    }
  }

  // Proton Docs sets its light theme on <html> after this script starts. Its values are kept for later and the
  // dark ones put back.
  const attrObserver = new MutationObserver(mutations => {
    const target = wanted();
    mutations.forEach(m => {
      const value = root.getAttribute(m.attributeName);
      if (!target || value !== target[m.attributeName]) own[m.attributeName] = value;
    });
    if (target) apply();
  });
  attrObserver.observe(root, { attributes: true, attributeFilter: ATTRS });

  // Proton Docs changes pages without loading a new document.
  const pageObserver = new MutationObserver(() => {
    if (!chrome.runtime || !chrome.runtime.id) {
      attrObserver.disconnect();
      pageObserver.disconnect();
      return;
    }
    if (location.pathname === path) return;
    path = location.pathname;
    apply();
  });
  pageObserver.observe(root, { childList: true, subtree: true });

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== 'local' || !changes[PCS.MAIL_COLORS_KEY]) return;
    PCS.loadMailColors().then(next => {
      colors = next;
      apply();
    });
  });

  ATTRS.forEach(attr => { if (root.hasAttribute(attr)) own[attr] = root.getAttribute(attr); });
  path = location.pathname;
  apply();
})();
