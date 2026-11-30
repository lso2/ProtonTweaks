/*
 * Theme schemes for the popup's Theme tab and Proton's quick settings panel.
 * Lists the built-in themes in their order, and finds, snapshots and applies a theme's values: every Theme tab
 * setting plus a Brightness level (null keeps the level in use).
 * Globals: PCS.THEME_SCHEMES, PCS.CUSTOM_THEME_PREFIX, PCS.themeList, PCS.themeSnapshot, PCS.themeMatches,
 *          PCS.matchingTheme, PCS.applyTheme, PCS.resetThemeValues.
 * Doc: docs/notes/shared/theme-schemes.js.md
 */

globalThis.PCS = globalThis.PCS || {};

(function () {
  // values hold only what differs from the defaults. Strength is the unread row strength. Background Brightness 24 shows
  // as -26 in the popup (the change from 50).
  const SCHEMES = [
    ['default', 'Default', null, {}],
    ['starlight', 'Starlight', null, { themeHue: -39, themeSaturation: 40, unreadRowStrength: 32 }],
    ['lagoon', 'Lagoon', null, { themeHue: -65, themeSaturation: 21, unreadRowStrength: 50 }],
    ['monokai', 'Monokai', null, { themeHue: 67, themeSaturation: 56, unreadRowStrength: 37, rowHue: -2, rowSaturation: 52,
      bgSaturation: 35, bgBrightness: 24, twoTone: true, twoTonePalette: 'monokai', railIconColors: 'monokai' }],
    ['shadow', 'Shadow', null, { themeHue: 0, themeSaturation: 0, unreadRowStrength: 50 }],
    ['midnight', 'Midnight', 'black', { themeHue: 0, themeSaturation: 0, unreadRowStrength: 0, mutedText: true }]
  ];

  // Saved themes go in settings.activeTheme as this prefix plus their name.
  PCS.CUSTOM_THEME_PREFIX = 'custom:';

  PCS.THEME_SCHEMES = SCHEMES.map(([id, name, brightness, values]) => ({
    id, name, builtIn: true,
    values: PCS.themeValuesOf(Object.assign({}, PCS.DEFAULT_SETTINGS, values, { brightness }))
  }));

  // Built-in themes first, then the saved ones, as { id, name, builtIn, values }.
  PCS.themeList = function (settings) {
    return PCS.THEME_SCHEMES.concat(settings.customThemes.map(theme => ({
      id: PCS.CUSTOM_THEME_PREFIX + theme.name, name: theme.name, builtIn: false, values: theme.values
    })));
  };

  // The theme values in use. brightness is the Brightness level in use (PCS.brightnessOf).
  PCS.themeSnapshot = function (settings, brightness) {
    return Object.assign(PCS.themeFields(settings), { brightness });
  };

  // A theme without a Brightness level matches at every level.
  PCS.themeMatches = function (values, settings, brightness) {
    return PCS.THEME_KEYS.every(key => values[key] === settings[key]) &&
      (values.brightness === null || values.brightness === brightness);
  };

  // The theme the settings show: the active one when it matches, or the first matching one, or null (Custom).
  PCS.matchingTheme = function (settings, brightness) {
    const themes = PCS.themeList(settings);
    const active = themes.find(theme => theme.id === settings.activeTheme);
    if (active && PCS.themeMatches(active.values, settings, brightness)) return active;
    return themes.find(theme => PCS.themeMatches(theme.values, settings, brightness)) || null;
  };

  // Writes a theme's settings into s. The caller sets the Brightness level, which can need another Proton theme.
  PCS.applyTheme = function (s, values) {
    PCS.THEME_KEYS.forEach(key => { s[key] = values[key]; });
  };

  // The Default theme's color settings, which picking one of Proton's own themes returns to.
  PCS.resetThemeValues = function (s) {
    PCS.TONE_KEYS.forEach(key => { s[key] = PCS.DEFAULT_SETTINGS[key]; });
  };
})();
