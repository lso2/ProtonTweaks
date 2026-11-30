/*
 * Side navigation of the settings page.
 * Shows one page at a time from the side buttons (the URL hash keeps the page across reloads) and writes the
 * extension's version from manifest.json into the header, the About page and the footer.
 * Globals: none (runs once).
 * Doc: docs/notes/settings/settings-nav.js.md
 */

(function () {
  const buttons = [...document.querySelectorAll('.st-nav')];
  const pages = buttons.map(button => button.dataset.page);

  function show(page) {
    const chosen = pages.includes(page) ? page : pages[0];
    buttons.forEach(button => {
      if (button.dataset.page === chosen) button.setAttribute('aria-current', 'page');
      else button.removeAttribute('aria-current');
    });
    pages.forEach(id => { document.getElementById('st-page-' + id).hidden = id !== chosen; });
  }

  buttons.forEach(button => button.addEventListener('click', () => {
    history.replaceState(null, '', '#' + button.dataset.page);
    show(button.dataset.page);
  }));
  show(location.hash.slice(1));

  const version = chrome.runtime.getManifest().version;
  document.getElementById('st-version').textContent = 'Version ' + version;
  document.getElementById('st-about-version').textContent = 'Version ' + version;
  document.getElementById('st-foot-version').textContent = 'Proton Tweaks v' + version;
})();
