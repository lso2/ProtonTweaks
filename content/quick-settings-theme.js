/*
 * Theme card additions in Proton's quick settings panel.
 * Adds the Brightness row (White to Black, switching Proton's theme where needed) and a Custom tile in the ninth
 * slot of Proton's theme grid, previewing the theme in use with the color settings chosen in the popup's Theme tab.
 * Globals: PCS.ensureThemeCard, PCS.syncThemeCard.
 * Doc: docs/notes/content/quick-settings-theme.js.md
 */

globalThis.PCS = globalThis.PCS || {};

(function () {
  // Proton's classes on its chosen theme tile, and on the others.
  const CHOSEN = ['button-outline-norm', 'is-active', 'pointer-events-none', 'text-bold'];
  const OTHER = 'button-outline-weak';

  const themeName = () => document.documentElement.getAttribute('data-theme-name') || 'Carbon';
  const tileOf = name => document.querySelector(`[data-testid="theme-card:theme-${name}"]`);
  const brightnessOf = settings => PCS.brightnessOf(themeName(), settings);
  // Color, background or text settings away from Proton's own.
  const toned = settings => {
    const tone = PCS.themeTone(settings);
    return tone.custom || tone.neutral;
  };
  let current = null;

  // A tile click made by this extension (Brightness here, or content/theme-request.js for the popup) happens while
  // <html> carries data-pcs-theme-switching, so it keeps the custom color.
  function pickBrightness(value, save) {
    const pick = PCS.brightnessPick(value, themeName());
    save(s => { s.theme = pick.theme; });
    const tile = tileOf(pick.protonTheme);
    if (tile && pick.protonTheme !== themeName()) {
      document.documentElement.setAttribute('data-pcs-theme-switching', '');
      tile.click();
      document.documentElement.removeAttribute('data-pcs-theme-switching');
    }
  }

  // A copy of one of Proton's tiles, so the Custom tile has Proton's markup. Its picture is set by drawCustomTile.
  function addCustomTile(grid, save) {
    const source = grid.querySelector('li');
    if (!source) return;
    const item = source.cloneNode(true);
    item.setAttribute('data-pcs-custom-theme', '');
    const button = item.querySelector('button');
    ['data-testid', 'id', 'name', 'aria-busy'].forEach(attr => button.removeAttribute(attr));
    button.classList.remove(...CHOSEN);
    button.classList.add(OTHER);
    button.setAttribute('aria-label', 'Custom theme color');
    button.title = 'Custom theme color';
    // Brings back the color settings that a Proton tile replaced.
    button.addEventListener('click', () => {
      const last = current && current.themeCustomLast;
      if (!last || toned(current)) return;
      save(s => { PCS.TONE_KEYS.forEach(key => { s[key] = last[key]; }); });
    });
    grid.appendChild(item);
    // Choosing one of Proton's themes returns to its own colors and keeps the custom ones for the Custom tile.
    grid.addEventListener('click', event => {
      const tile = event.target.closest('[data-testid^="theme-card:theme-"]');
      const ours = document.documentElement.hasAttribute('data-pcs-theme-switching');
      if (!tile || ours || !current || !toned(current)) return;
      save(s => {
        s.themeCustomLast = PCS.themeSnapshot(s, brightnessOf(s));
        PCS.resetThemeValues(s);
      });
    }, true);
  }

  // The theme in use, with its accent bar in the custom color.
  function drawCustomTile(item, custom) {
    const button = item.querySelector('button');
    const source = tileOf(themeName());
    const image = source && source.querySelector('svg');
    if (image && button.getAttribute('data-pcs-image') !== themeName()) {
      const copy = image.cloneNode(true);
      const accent = copy.querySelector('rect[width="20"][height="4"]');
      if (accent) accent.setAttribute('style', 'fill: var(--pcs-mc-norm)');
      const name = document.createElement('span');
      name.className = 'sr-only';
      name.textContent = 'Custom';
      button.replaceChildren(copy, name);
      button.setAttribute('data-pcs-image', themeName());
    }
    const shown = button.classList.contains('is-active');
    if (shown !== custom) {
      button.classList.toggle('button-outline-norm', custom);
      button.classList.toggle('is-active', custom);
      button.classList.toggle('text-bold', custom);
      button.classList.toggle(OTHER, !custom);
      button.setAttribute('aria-pressed', String(custom));
    }
    // While the color is custom, Proton's tile for the theme shows as not chosen and can be clicked to return.
    if (!source) return;
    if (custom && source.classList.contains('is-active')) {
      source.classList.remove(...CHOSEN);
      source.classList.add(OTHER);
      source.setAttribute('data-pcs-unmarked', '');
    } else if (!custom && source.hasAttribute('data-pcs-unmarked')) {
      source.classList.add(...CHOSEN);
      source.classList.remove(OTHER);
      source.removeAttribute('data-pcs-unmarked');
    }
  }

  // Runs each time content/quick-settings-boot.js sees the panel change: adds the row and the tile once per
  // panel opening, and redraws the tile after Proton redraws its grid. save(edit) writes the settings.
  PCS.ensureThemeCard = function (panel, settings, save, parts) {
    current = settings;
    const marker = panel.querySelector('[data-testid="drawer-quick-settings:auto-theme-toggle"]');
    const card = marker && marker.closest('.drawerAppSection');
    if (!card) return;
    const grid = card.querySelector('ul.grid-auto-fill');
    if (grid && !grid.querySelector('[data-pcs-custom-theme]')) addCustomTile(grid, save);
    if (!card.querySelector('#pcs-qs-brightness')) {
      const brightness = PCS.buildQsSelect('pcs-qs-brightness', PCS.BRIGHTNESS, parts, value => pickBrightness(value, save));
      card.insertBefore(PCS.qsRow('pcs-qs-brightness', 'Brightness', brightness), card.querySelector(':scope > [data-pcs-qs]'));
      PCS.syncThemeCard(settings);
      return;
    }
    const brightness = document.getElementById('pcs-qs-brightness');
    if (brightness.dataset.value !== brightnessOf(settings)) PCS.setQsSelectValue(brightness, brightnessOf(settings));
    const item = card.querySelector('[data-pcs-custom-theme]');
    if (item) drawCustomTile(item, toned(settings));
  };

  PCS.syncThemeCard = function (settings) {
    current = settings;
    const brightness = document.getElementById('pcs-qs-brightness');
    if (brightness) PCS.setQsSelectValue(brightness, brightnessOf(settings));
    // Muted color has no effect while Saturation is set, so its row is hidden.
    const muted = document.getElementById('pcs-qs-muted-color');
    if (muted) muted.closest('.quickSettingsSectionRow').style.display = settings.themeSaturation !== null ? 'none' : '';
    const item = document.querySelector('[data-pcs-custom-theme]');
    if (item) drawCustomTile(item, toned(settings));
  };
})();
