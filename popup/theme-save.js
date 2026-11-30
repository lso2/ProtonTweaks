/*
 * Theme save row for the popup's Theme tab.
 * A name field with Save, which keeps every Theme tab setting and the Brightness level as a saved theme (a new one,
 * or the saved theme of that name), and Update, shown while a saved theme was picked and its settings have changed,
 * which writes the settings in use into it.
 * Globals: PCS.renderThemeSave.
 * Doc: docs/notes/popup/theme-save.js.md
 */

globalThis.PCS = globalThis.PCS || {};

(function () {
  let input = null;
  let submit = null;
  let update = null;
  let current = null;
  let saveSettings = null;

  const builtInName = name => PCS.THEME_SCHEMES.some(theme => theme.name.toLowerCase() === name.toLowerCase());
  const activeSaved = settings => settings.activeTheme.startsWith(PCS.CUSTOM_THEME_PREFIX)
    ? settings.customThemes.find(theme => PCS.CUSTOM_THEME_PREFIX + theme.name === settings.activeTheme) : null;

  function build(container) {
    const form = document.createElement('form');
    form.className = 'pcs-preset-add';
    input = document.createElement('input');
    input.type = 'text';
    input.className = 'pcs-text-input';
    input.id = 'pcs-theme-name';
    input.maxLength = PCS.THEME_PRESET_NAME_MAX;
    input.placeholder = 'Name this theme';
    input.setAttribute('aria-label', 'Name for a theme with the settings in use');
    submit = document.createElement('button');
    submit.type = 'submit';
    submit.className = 'pcs-save-btn';
    submit.textContent = 'Save';
    update = document.createElement('button');
    update.type = 'button';
    update.className = 'pcs-save-btn';
    update.id = 'pcs-theme-update';
    update.textContent = 'Update';
    form.append(input, submit, update);
    container.appendChild(form);
    input.addEventListener('input', updateButtons);
    form.addEventListener('submit', event => {
      event.preventDefault();
      const name = PCS.cleanPresetName(input.value);
      if (!name || builtInName(name)) return;
      saveSettings(s => {
        const theme = { name, values: PCS.themeSnapshot(s, PCS.popupBrightness(s)) };
        const known = s.customThemes.some(t => t.name === name);
        s.customThemes = known ? s.customThemes.map(t => (t.name === name ? theme : t)) : s.customThemes.concat(theme);
        s.activeTheme = PCS.CUSTOM_THEME_PREFIX + name;
      });
      input.value = '';
      updateButtons();
    });
    update.addEventListener('click', () => {
      const saved = activeSaved(current);
      if (!saved) return;
      saveSettings(s => {
        s.customThemes = s.customThemes.map(t => (t.name === saved.name
          ? { name: t.name, values: PCS.themeSnapshot(s, PCS.popupBrightness(s)) } : t));
      });
    });
  }

  // Save is off for an empty name, a built-in theme's name, and a new name once the list is full.
  function updateButtons() {
    const name = PCS.cleanPresetName(input.value);
    const known = current.customThemes.some(t => t.name === name);
    submit.disabled = !name || builtInName(name) || (!known && current.customThemes.length >= PCS.THEME_PRESETS_MAX);
    const saved = activeSaved(current);
    const changed = saved && !PCS.themeMatches(saved.values, current, PCS.popupBrightness(current));
    update.hidden = !changed;
    if (changed) {
      update.title = `Update ${saved.name} with the settings in use`;
      update.setAttribute('aria-label', update.title);
    }
  }

  // save(edit) is the popup's save path (popup/popup-boot.js).
  PCS.renderThemeSave = function (container, settings, save) {
    current = settings;
    saveSettings = save;
    if (!input) build(container);
    updateButtons();
  };
})();
