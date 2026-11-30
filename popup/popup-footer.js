/*
 * Popup footer filler.
 * Puts the extension's name and version, read from manifest.json, first, and the GitHub and coffee icons in front of
 * the GitHub and Buy me a coffee links.
 * Globals: none (runs once, reads PCS.ICONS from popup/popup-icons.js).
 * Doc: docs/notes/popup/popup-footer.js.md
 */

(function () {
  const manifest = chrome.runtime.getManifest();
  document.getElementById('pcs-version').textContent = manifest.name + ' v' + manifest.version;
  document.getElementById('pcs-github-icon').innerHTML = PCS.ICONS.github;
  document.getElementById('pcs-coffee-icon').innerHTML = PCS.ICONS.mugHot;
})();
