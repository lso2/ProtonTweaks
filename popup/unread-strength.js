/*
 * Brightness slider in the Unread mail rows section of the popup's Theme tab.
 * Places the row after the section's Hue and Saturation, shows it only while Color unread rows is on, and saves
 * settings.unreadRowStrength while it moves (0 no color, 50 the palette's color, 100 twice its chroma).
 * Globals: PCS.renderUnreadStrength.
 * Doc: docs/notes/popup/unread-strength.js.md
 */

globalThis.PCS = globalThis.PCS || {};

(function () {
  const DEFAULT = 50;
  let slider = null;

  // save(edit) is the popup's save path (popup/popup-boot.js). The switch row comes from popup/switch-list.js.
  PCS.renderUnreadStrength = function (settings, save) {
    const slot = document.getElementById('pcs-row-sliders');
    if (!slot) return;
    if (!slider) {
      slider = PCS.buildSliderRow('pcs-unread-strength', 'Brightness', 0, 100, 'Unread rows brightness back to 50');
      slot.appendChild(slider.row);
      PCS.wireSlider(slider, value => { slider.value.textContent = String(value); },
        value => save(s => { s.unreadRowStrength = value; }), () => save(s => { s.unreadRowStrength = DEFAULT; }));
    }
    slider.row.hidden = !settings.colorUnreadRows;
    if (!PCS.sliderBusy(slider)) {
      slider.range.value = String(settings.unreadRowStrength);
      slider.value.textContent = String(settings.unreadRowStrength);
    }
    slider.button.disabled = settings.unreadRowStrength === DEFAULT;
  };
})();
