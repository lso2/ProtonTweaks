/*
 * Popup footer filler.
 * Puts the extension's name and version, read from manifest.json, first, and the GitHub and coffee icons in front of
 * the GitHub and Buy me a coffee links.
 * Globals: none (runs once, reads PCS.ICONS from popup/popup-icons.js and PCS.setMarkup from shared/markup.js).
 * Doc: docs/notes/popup/popup-footer.js.md
 */

(function () {
  const manifest = chrome.runtime.getManifest();
  document.getElementById('pcs-version').textContent = manifest.name + ' v' + manifest.version;
  PCS.setMarkup(document.getElementById('pcs-github-icon'), PCS.ICONS.github);
  PCS.setMarkup(document.getElementById('pcs-coffee-icon'), PCS.ICONS.mugHot);
})();
