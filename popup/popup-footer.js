/*
 * Popup footer filler.
 * Puts the coffee icon in front of Buy me a coffee and the extension's version, read from manifest.json, after it.
 * Globals: none (runs once, reads PCS.ICONS from popup/popup-icons.js).
 * Doc: docs/notes/popup/popup-footer.js.md
 */

(function () {
  document.getElementById('pcs-coffee-icon').innerHTML = PCS.ICONS.mugHot;
  document.getElementById('pcs-version').textContent = 'v' + chrome.runtime.getManifest().version;
})();
