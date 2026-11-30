/*
 * Proton Mail color recorder.
 * Saves the theme color variables as Proton Mail resolves them on <html> (Proton's theme with this extension's
 * Muted color, Dark and Darker cards, Hue and Saturation applied) to chrome.storage.local, for the Docs home pages.
 * Globals: none (runs once, reads PCS.* from shared/settings-store.js).
 * Doc: docs/notes/content/mail-colors.js.md
 */

(async function () {
  const root = document.documentElement;
  let saved = JSON.stringify(await PCS.loadMailColors());
  let timer = 0;
  let observer = null;
  let watchedTheme = null;

  // Variable names from Proton's theme element and from Proton's own rules for :root, .ui-standard and .ui-prominent.
  function variableNames() {
    const names = new Set();
    const take = text => (text.match(/--[\w-]+(?=\s*:)/g) || []).forEach(name => names.add(name));
    const theme = document.getElementById('theme-root');
    if (theme) take(theme.textContent);
    const walk = rules => {
      for (const rule of rules) {
        if (rule.cssRules && !rule.selectorText) walk(rule.cssRules);
        else if (rule.selectorText && rule.selectorText.includes('.ui-standard')) take(rule.style.cssText);
      }
    };
    for (const sheet of document.styleSheets) {
      let rules = null;
      try { rules = sheet.cssRules; } catch (err) { continue; }
      walk(rules);
    }
    return [...names].filter(name => !name.startsWith('--pcs-'));
  }

  function record() {
    timer = 0;
    // An extension reload leaves this script running in open tabs without chrome.* access.
    if (!chrome.runtime || !chrome.runtime.id) {
      if (observer) observer.disconnect();
      return;
    }
    const name = root.getAttribute('data-theme-name');
    if (!name || !document.getElementById('theme-root')) return;
    const computed = getComputedStyle(root);
    const vars = {};
    variableNames().sort().forEach(variable => {
      const value = computed.getPropertyValue(variable).trim();
      if (value) vars[variable] = value;
    });
    // The Dark and Darker cards (data-pcs-theme) turn light themes dark.
    const dark = root.getAttribute('data-theme-mode') === 'dark' || root.hasAttribute('data-pcs-theme');
    const next = JSON.stringify({ dark, name, vars });
    if (next === saved) return;
    saved = next;
    PCS.saveMailColors({ dark, name, vars }).catch(err => console.log('[PCS] mail colors save failed:', err.message));
  }

  // Proton replaces its theme element on a theme change, and this extension's flags and Hue and Saturation values
  // are attributes and inline variables on <html>.
  function schedule() {
    const theme = document.getElementById('theme-root');
    if (theme && theme.parentNode !== watchedTheme) {
      watchedTheme = theme.parentNode;
      observer.observe(watchedTheme, { childList: true, characterData: true, subtree: true });
    }
    if (!timer) timer = setTimeout(record, 400);
  }

  observer = new MutationObserver(schedule);
  observer.observe(root, { attributes: true });
  const waitForTheme = new MutationObserver(() => {
    if (!document.getElementById('theme-root')) return;
    waitForTheme.disconnect();
    schedule();
  });
  waitForTheme.observe(root, { childList: true, subtree: true });
  schedule();
})();
