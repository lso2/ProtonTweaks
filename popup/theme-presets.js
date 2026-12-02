/*
 * Saved colors in the Color section of the popup's Theme tab.
 * Shows each saved color as a button in its own color that applies its Hue, Saturation, Brightness and unread row
 * strength, with a remove button, and a name field with Save that keeps the values in use under that name.
 * Globals: PCS.renderThemePresets.
 * Doc: docs/notes/popup/theme-presets.js.md
 */

globalThis.PCS = globalThis.PCS || {};

(function () {
  // The dark palette's muted accent (--pcs-mc-norm before any turn, palette-dark.css).
  const MUTED_ACCENT = '#6959a6';
  let list = null;
  let form = null;
  let input = null;
  let submit = null;
  let current = null;
  let saveSettings = null;

  function build(container) {
    list = document.createElement('div');
    list.className = 'pcs-presets';
    list.setAttribute('role', 'group');
    list.setAttribute('aria-label', 'Saved colors');
    form = document.createElement('form');
    form.className = 'pcs-preset-add';
    input = document.createElement('input');
    input.type = 'text';
    input.className = 'pcs-text-input';
    input.id = 'pcs-preset-name';
    input.maxLength = PCS.THEME_PRESET_NAME_MAX;
    input.placeholder = 'Name this color';
    input.setAttribute('aria-label', 'Name for the current color');
    submit = document.createElement('button');
    submit.type = 'submit';
    submit.className = 'pcs-save-btn';
    submit.textContent = 'Save';
    form.append(input, submit);
    container.append(list, form);
    input.addEventListener('input', updateSubmit);
    form.addEventListener('submit', event => {
      event.preventDefault();
      const name = PCS.cleanPresetName(input.value);
      if (!name) return;
      saveSettings(s => {
        const preset = { name, hue: s.themeHue, saturation: s.themeSaturation, accentBrightness: s.accentBrightness,
          strength: s.unreadRowStrength };
        const others = s.themePresets.filter(p => p.name !== name);
        s.themePresets = others.length < s.themePresets.length
          ? s.themePresets.map(p => (p.name === name ? preset : p)) : s.themePresets.concat(preset);
      });
      input.value = '';
      updateSubmit();
    });
  }

  // Save is off for an empty name, and for a new name once the list is full. An existing name is updated.
  function updateSubmit() {
    const name = PCS.cleanPresetName(input.value);
    const known = current.themePresets.some(p => p.name === name);
    submit.disabled = !name || (!known && current.themePresets.length >= PCS.THEME_PRESETS_MAX);
  }

  function chip(preset) {
    const wrap = document.createElement('span');
    wrap.className = 'pcs-preset';
    // The button's color is the muted accent turned the way the preset turns it.
    const tone = PCS.themeTone(Object.assign({}, PCS.DEFAULT_SETTINGS, { themeHue: preset.hue,
      themeSaturation: preset.saturation, accentBrightness: preset.accentBrightness !== null ? preset.accentBrightness : 50 }));
    const k = tone.factor !== null ? tone.factor : 1;
    const rad = tone.hue * Math.PI / 180;
    wrap.style.setProperty('--pcs-preset-color', PCS.toneHex(MUTED_ACCENT, Math.cos(rad) * k, Math.sin(rad) * k,
      tone.accentShift));
    const apply = document.createElement('button');
    apply.type = 'button';
    apply.className = 'pcs-preset-apply';
    apply.textContent = preset.name;
    const on = current.themeHue === preset.hue && current.themeSaturation === preset.saturation &&
      (preset.accentBrightness === null || current.accentBrightness === preset.accentBrightness) &&
      (preset.strength === null || current.unreadRowStrength === preset.strength);
    apply.setAttribute('aria-pressed', String(on));
    // Colors saved before 2.11.0 hold no Brightness or strength and leave those settings as they are.
    apply.addEventListener('click', () => saveSettings(s => {
      s.themeHue = preset.hue;
      s.themeSaturation = preset.saturation;
      if (preset.accentBrightness !== null) s.accentBrightness = preset.accentBrightness;
      if (preset.strength !== null) s.unreadRowStrength = preset.strength;
    }));
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'pcs-preset-remove';
    remove.setAttribute('aria-label', 'Remove ' + preset.name);
    PCS.setMarkup(remove, PCS.ICONS.xmark);
    remove.addEventListener('click', () => saveSettings(s => {
      s.themePresets = s.themePresets.filter(p => p.name !== preset.name);
    }));
    wrap.append(apply, remove);
    return wrap;
  }

  // save(edit) is the popup's save path (popup/popup-boot.js).
  PCS.renderThemePresets = function (container, settings, save) {
    current = settings;
    saveSettings = save;
    if (!list) build(container);
    const focused = list.contains(document.activeElement) ? document.activeElement : null;
    const focusName = focused && focused.closest('.pcs-preset').querySelector('.pcs-preset-apply').textContent;
    const focusRemove = focused && focused.classList.contains('pcs-preset-remove');
    list.replaceChildren(...settings.themePresets.map(chip));
    list.hidden = settings.themePresets.length === 0;
    if (focusName) {
      const again = [...list.querySelectorAll('.pcs-preset-apply')].find(b => b.textContent === focusName);
      if (again) (focusRemove ? again.nextElementSibling : again).focus();
    }
    updateSubmit();
  };
})();
