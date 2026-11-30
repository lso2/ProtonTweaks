/*
 * The popup's color sliders: Color, Unread mail rows, Background and Text in the Theme tab, the Solid color in the Side
 * Rail tab. Builds each slider row once in its section, applies a moved slider to the popup at once and saves it while it
 * moves, hides switches the sliders and Icon colors override, and sets the tone variables the popup's colors use.
 * Globals: PCS.renderThemeSliders.
 * Doc: docs/notes/popup/theme-sliders.js.md
 */

globalThis.PCS = globalThis.PCS || {};

(function () {
  // reset: the value Reset saves. null is Auto: Saturation from Muted color, Background from the Color sliders.
  const SLIDERS = [
    { slot: 'color', id: 'pcs-hue', key: 'themeHue', name: 'Hue', min: -180, max: 180, reset: 0, title: 'Hue back to 0°' },
    { slot: 'color', id: 'pcs-saturation', key: 'themeSaturation', name: 'Saturation', min: 0, max: 100, reset: null,
      title: 'Saturation back to Auto' },
    { slot: 'color', id: 'pcs-accent-brightness', key: 'accentBrightness', name: 'Brightness', min: 0, max: 100, reset: 50,
      title: 'Color brightness back to 0' },
    { slot: 'rows', id: 'pcs-row-hue', key: 'rowHue', name: 'Hue', min: -180, max: 180, reset: null,
      title: 'Unread row hue back to Auto, the Color hue' },
    { slot: 'rows', id: 'pcs-row-saturation', key: 'rowSaturation', name: 'Saturation', min: 0, max: 100, reset: null,
      title: 'Unread row saturation back to Auto, the Color saturation' },
    { slot: 'background', id: 'pcs-bg-hue', key: 'bgHue', name: 'Hue', min: -180, max: 180, reset: null,
      title: 'Background hue back to Auto, the Color hue' },
    { slot: 'background', id: 'pcs-bg-saturation', key: 'bgSaturation', name: 'Saturation', min: 0, max: 100, reset: null,
      title: 'Background saturation back to Auto, the Color saturation' },
    { slot: 'background', id: 'pcs-bg-brightness', key: 'bgBrightness', name: 'Brightness', min: 0, max: 100, reset: 50,
      title: 'Background brightness back to 0' },
    { slot: 'text', id: 'pcs-text-brightness', key: 'textBrightness', name: 'Brightness', min: 0, max: 100, reset: 50,
      title: 'Text brightness back to 0' },
    { slot: 'rail', id: 'pcs-rail-hue', key: 'railHue', name: 'Hue', min: -180, max: 180, reset: null,
      title: 'Rail hue back to Auto, the Color hue' },
    { slot: 'rail', id: 'pcs-rail-saturation', key: 'railSaturation', name: 'Saturation', min: 0, max: 100, reset: null,
      title: 'Rail saturation back to Auto, the Color saturation' },
    { slot: 'rail', id: 'pcs-rail-brightness', key: 'railBrightness', name: 'Brightness', min: 0, max: 100, reset: 50,
      title: 'Rail brightness back to 0' }
  ];
  const HUE_KEYS = ['themeHue', 'rowHue', 'bgHue', 'railHue'];
  const SATURATION_KEYS = ['themeSaturation', 'rowSaturation', 'bgSaturation', 'railSaturation'];
  // Saturation that leaves a color's chroma as it is (factor 1 in shared/tone-math.js).
  const PLAIN_SATURATION = 33;

  // Hue in degrees, Saturation in percent, Brightness as the change from the middle.
  function text(key, value) {
    if (value === null) return 'Auto';
    if (HUE_KEYS.includes(key)) return (value > 0 ? '+' : '') + value + '°';
    if (SATURATION_KEYS.includes(key)) return value + '%';
    const change = value - 50;
    return (change > 0 ? '+' : '') + change;
  }

  // Where the range sits for an Auto value: the value the setting follows.
  function rangeValue(key, settings) {
    if (settings[key] !== null) return settings[key];
    if (key === 'bgHue' || key === 'rowHue' || key === 'railHue') return settings.themeHue;
    if (key === 'bgSaturation') return settings.themeSaturation !== null ? settings.themeSaturation : PLAIN_SATURATION;
    const factor = PCS.themeTone(settings).factor;
    return Math.round((factor !== null ? factor : 1) / 0.03);
  }

  // The popup's colors (popup.css) go through tone-functions.css, which reads these.
  function setTone(settings) {
    const root = document.documentElement;
    Object.entries(PCS.toneVars(PCS.themeTone(settings))).forEach(([name, value]) => {
      if (value) root.style.setProperty(name, value);
      else root.style.removeProperty(name);
    });
  }

  const rows = new Map();
  let current = null;

  // containers: { color, rows, background, text, rail } elements. save(edit) is the popup's save path (popup/popup-boot.js).
  // Rows come from popup/slider-row.js.
  PCS.renderThemeSliders = function (containers, settings, save) {
    current = settings;
    if (!rows.size) {
      SLIDERS.forEach(def => {
        const slider = PCS.buildSliderRow(def.id, def.name, def.min, def.max, def.title);
        containers[def.slot].appendChild(slider.row);
        PCS.wireSlider(slider, value => {
          slider.value.textContent = text(def.key, value);
          setTone(Object.assign({}, current, { [def.key]: value }));
        }, value => save(s => { s[def.key] = value; }), () => save(s => { s[def.key] = def.reset; }));
        rows.set(def, slider);
      });
    }

    rows.forEach((slider, def) => {
      if (!PCS.sliderBusy(slider)) {
        slider.range.value = String(rangeValue(def.key, settings));
        slider.value.textContent = text(def.key, settings[def.key]);
      }
      slider.button.disabled = settings[def.key] === def.reset;
      // The unread row sliders show while Color unread rows is on, like its Brightness.
      if (def.slot === 'rows') slider.row.hidden = !settings.colorUnreadRows;
      // The Side Rail sliders show while Icon colors is Solid.
      if (def.slot === 'rail') slider.row.hidden = settings.railIconColors !== 'solid';
    });
    if (![...rows.values()].some(PCS.sliderBusy)) setTone(settings);

    // Muted color has no effect while a Saturation is set, so its row is hidden.
    const muted = document.getElementById('pcs-muted-color');
    const row = muted && muted.closest('.pcs-row');
    if (row) row.hidden = settings.themeSaturation !== null;
    // The Two tone card is hidden while Icon colors is Monokai or a Side Rail Solid color is set.
    const twoTone = document.getElementById('pcs-switches-twotone');
    if (twoTone) twoTone.hidden = settings.railIconColors === 'monokai' || PCS.themeTone(settings).railSet;
  };
})();
