/*
 * Background and text settings for Proton's own theme colors.
 * Copies each color variable of Proton's theme element (style#theme-root) into style#pcs-theme-tone as a relative
 * color through --pcs-tone-text() for text and --pcs-tone-back() for the rest (tone-functions.css), under
 * html[data-pcs-tone]. Backgrounds, borders, fields and text then follow the sliders, and the variables Proton derives
 * from them follow too.
 * Globals: none (runs once). Not on docs.proton.me, whose home pages take Mail's colors (content/docs-home-theme.js).
 * Doc: docs/notes/content/theme-tone.js.md
 */

(function () {
  if (location.host === 'docs.proton.me') return;
  const root = document.documentElement;
  const SCOPE = 'html[data-pcs-tone]';
  let style = null;
  let source = '';
  let watched = null;

  // ':root' and '.ui-standard' in Proton's selector become the same element inside SCOPE.
  function scoped(selector) {
    return selector.split(',').map(part => part.trim()).filter(Boolean)
      .map(part => (part === ':root' ? SCOPE : `${SCOPE} ${part}`)).join(',\n');
  }

  // Text on the page's own backgrounds. --text-invert sits on inverted backgrounds, so it is toned like the rest.
  const TEXT = /^--text-(norm|weak|hint|disabled)$/;
  function toned(name, value) {
    return TEXT.test(name) ? `--pcs-tone-text(${value})` : `--pcs-tone-back(${value})`;
  }

  // One rule per rule of Proton's theme element, holding only plain color values (no var() references).
  function build(text) {
    const rules = [];
    for (const match of text.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
      const lines = [];
      for (const decl of match[2].split(';')) {
        const colon = decl.indexOf(':');
        if (colon < 0) continue;
        const name = decl.slice(0, colon).trim();
        const value = decl.slice(colon + 1).trim();
        if (!/^--[\w-]+$/.test(name) || /var\(|[{}<]/.test(value) || !CSS.supports('color', value)) continue;
        lines.push(`  ${name}: ${toned(name, value)};`);
      }
      if (lines.length) rules.push(`${scoped(match[1])} {\n${lines.join('\n')}\n}`);
    }
    return rules.join('\n');
  }

  function update() {
    const theme = document.getElementById('theme-root');
    if (!theme) return;
    if (theme.parentNode !== watched) {
      watched = theme.parentNode;
      observer.observe(watched, { childList: true, characterData: true, subtree: true });
    }
    if (theme.textContent === source) return;
    source = theme.textContent;
    if (!style) {
      style = document.createElement('style');
      style.id = 'pcs-theme-tone';
    }
    style.textContent = build(source);
    if (!style.isConnected) (document.head || root).appendChild(style);
  }

  // Proton adds its theme element after this script starts and replaces it on a theme change.
  const observer = new MutationObserver(update);
  const waitForTheme = new MutationObserver(() => {
    if (!document.getElementById('theme-root')) return;
    waitForTheme.disconnect();
    update();
  });
  waitForTheme.observe(root, { childList: true, subtree: true });
  update();
})();
