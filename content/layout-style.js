/*
 * Layout stylesheet builder for sidebar section order and visibility.
 * Turns the settings into CSS that orders tagged sections with flex order and hides
 * switched-off sections and items, then writes it into one style element.
 * Globals: PCS.buildLayoutCss, PCS.applyLayoutCss.
 * Doc: docs/notes/content/layout-style.js.md
 */

globalThis.PCS = globalThis.PCS || {};

(function () {
  const list = '.sidebar ul.navigation-list';

  function cssString(value) {
    return '"' + String(value).replace(/\\/g, '\\\\').replace(/"/g, '\\"') + '"';
  }

  PCS.buildLayoutCss = function (settings) {
    const rules = [
      `${list} { display: flex !important; flex-direction: column !important; }`,
      `${list} > [data-pcs-first] { margin-block-start: 0.25rem; }`,
      `${list} > [data-pcs-first]:first-child { margin-block-start: 0; }`
    ];

    settings.sectionOrder.forEach((id, index) => {
      rules.push(`${list} > [data-pcs-section=${cssString(id)}] { order: ${index + 1}; }`);
    });

    settings.hiddenSections.forEach(id => {
      rules.push(`${list} > [data-pcs-section=${cssString(id)}] { display: none !important; }`);
    });

    settings.hiddenItems.forEach(id => {
      rules.push(`${list} > [data-pcs-item=${cssString(id)}] { display: none !important; }`);
    });

    return rules.join('\n');
  };

  PCS.applyLayoutCss = function (cssText) {
    let style = document.getElementById('pcs-layout');
    if (!style) {
      style = document.createElement('style');
      style.id = 'pcs-layout';
      document.documentElement.appendChild(style);
    }
    if (style.textContent !== cssText) style.textContent = cssText;
  };
})();
