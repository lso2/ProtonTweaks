/*
 * Brightness dropdown in the popup's Theme tab.
 * Shows White to Black for Proton's theme in use and settings.theme. A pick saves settings.theme and, when it
 * needs another Proton theme, leaves a request that an open Proton Mail tab carries out (content/theme-request.js).
 * The theme cards (popup/theme-cards.js) set a theme's level through PCS.requestBrightness.
 * Globals: PCS.renderBrightness, PCS.requestBrightness, PCS.popupBrightness.
 * Doc: docs/notes/popup/brightness-select.js.md
 */

globalThis.PCS = globalThis.PCS || {};

(function () {
  // A request older than this is no longer carried out (content/theme-request.js uses the same age).
  const REQUEST_AGE = 10 * 60 * 1000;
  let dropdown = null;
  let protonName = 'Carbon';
  // The Proton theme asked for and not yet recorded by a Proton Mail tab. The dropdown shows it meanwhile.
  let pending = null;
  let current = null;
  let saveSettings = null;

  const themeName = () => pending || protonName;
  const show = () => dropdown.setValue(PCS.brightnessOf(themeName(), current));

  // The level shown, counting a Proton theme asked for and not yet recorded.
  PCS.popupBrightness = settings => PCS.brightnessOf(themeName(), settings);

  // Leaves or clears the Proton theme request for a level and returns the settings.theme value it needs.
  PCS.requestBrightness = function (value) {
    const pick = PCS.brightnessPick(value, themeName());
    if (pick.protonTheme !== protonName) {
      pending = pick.protonTheme;
      PCS.saveThemeRequest({ name: pick.protonTheme, at: Date.now() })
        .catch(err => console.log('[PCS] theme request save failed:', err.message));
    } else if (pending) {
      pending = null;
      PCS.clearThemeRequest().catch(err => console.log('[PCS] theme request clear failed:', err.message));
    }
    return pick.theme;
  };

  // protonTheme is { name, mode } from PCS.loadProtonTheme. save(edit) is the popup's save path (popup/popup-boot.js).
  PCS.renderBrightness = function (container, settings, protonTheme, save) {
    protonName = protonTheme.name;
    if (pending === protonName) pending = null;
    current = settings;
    saveSettings = save;
    if (!dropdown) {
      dropdown = PCS.buildDropdown('pcs-brightness', 'pcs-brightness-label', PCS.BRIGHTNESS, value => {
        const theme = PCS.requestBrightness(value);
        saveSettings(s => { s.theme = theme; });
      });
      container.appendChild(dropdown.root);
      PCS.loadThemeRequest().then(request => {
        if (request && Date.now() - request.at < REQUEST_AGE && request.name !== protonName) {
          pending = request.name;
          show();
        }
      });
    }
    show();
  };
})();
