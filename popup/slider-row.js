/*
 * Slider rows for the extension popup.
 * Builds a row with a name, a range, its value and a Reset button, and saves a moving slider while it moves.
 * Globals: PCS.buildSliderRow, PCS.wireSlider, PCS.sliderBusy.
 * Doc: docs/notes/popup/slider-row.js.md
 */

globalThis.PCS = globalThis.PCS || {};

(function () {
  // A moving slider saves at most this often, so open Proton tabs follow it while it moves.
  const SAVE_EVERY = 50;

  // Returns the slider: { row, range, value, button } plus the state PCS.wireSlider keeps. The caller places row.
  PCS.buildSliderRow = function (id, name, min, max, buttonTitle) {
    const row = document.createElement('div');
    row.className = 'pcs-slider-row';
    const label = document.createElement('label');
    label.className = 'pcs-slider-name';
    label.htmlFor = id;
    label.textContent = name;
    const range = document.createElement('input');
    range.type = 'range';
    range.className = 'pcs-range';
    range.id = id;
    range.min = String(min);
    range.max = String(max);
    range.step = '1';
    const value = document.createElement('output');
    value.className = 'pcs-slider-value';
    value.htmlFor = id;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'pcs-mini-btn';
    button.textContent = 'Reset';
    button.title = buttonTitle;
    row.append(label, range, value, button);
    return { row, range, value, button, timer: 0, pending: null, dragging: false };
  };

  // show(value) updates the popup on every move. save(value) runs at once, then at most every SAVE_EVERY ms with
  // the latest value. Dragging and a waiting save keep the range where the pointer or keyboard put it.
  PCS.wireSlider = function (slider, show, save, onButton) {
    slider.range.addEventListener('pointerdown', () => { slider.dragging = true; });
    const release = () => { slider.dragging = false; };
    slider.range.addEventListener('pointerup', release);
    slider.range.addEventListener('pointercancel', release);
    function flush() {
      slider.timer = 0;
      if (slider.pending === null) return;
      const value = slider.pending;
      slider.pending = null;
      save(value);
      slider.timer = setTimeout(flush, SAVE_EVERY);
    }
    slider.range.addEventListener('input', () => {
      const value = Number(slider.range.value);
      show(value);
      slider.pending = value;
      if (!slider.timer) flush();
    });
    slider.button.addEventListener('click', () => {
      clearTimeout(slider.timer);
      slider.timer = 0;
      slider.pending = null;
      onButton();
    });
  };

  // True while the slider is dragged or a save is waiting: redraws leave its range and value alone then.
  PCS.sliderBusy = slider => slider.dragging || slider.timer !== 0;
})();
