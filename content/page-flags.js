/*
 * Page flags for the theme and layout modes.
 * Sets or removes data attributes on <html> that the mode stylesheets match on.
 * Globals: PCS.applyPageFlags.
 * Doc: docs/notes/content/page-flags.js.md
 */

globalThis.PCS = globalThis.PCS || {};

PCS.applyPageFlags = function (settings) {
  const root = document.documentElement;
  // Sets a custom property on <html>, or removes it for an empty value.
  const setVar = (name, value) => {
    if (value) root.style.setProperty(name, value);
    else root.style.removeProperty(name);
  };
  // Default leaves Proton's theme as it is, so the attribute is only present for Dark, Darker and Black.
  if (settings.theme === 'default') root.removeAttribute('data-pcs-theme');
  else root.setAttribute('data-pcs-theme', settings.theme);
  // A custom accent recolors the muted tokens, so they are switched on with it. data-pcs-tone has
  // content/theme-tone.js tone Proton's own theme colors, for an accent, background or text change.
  const tone = PCS.themeTone(settings);
  root.toggleAttribute('data-pcs-muted-color', settings.mutedColor || tone.custom);
  root.toggleAttribute('data-pcs-custom-color', tone.custom);
  // The Side Rail Solid sliders tone the rail icons without a custom accent (app-rail.css, content/rail-tone.js).
  root.toggleAttribute('data-pcs-rail-tone', tone.railSet);
  root.toggleAttribute('data-pcs-tone', tone.custom || tone.neutral);
  // Two tone with the Monokai palette also colors links and counters (monokai-palette.css).
  if (settings.twoTone && settings.twoTonePalette === 'monokai') root.setAttribute('data-pcs-palette', 'monokai');
  else root.removeAttribute('data-pcs-palette');
  // Per-app Monokai rail icon colors (rail-monokai.css) while Icon colors is Monokai.
  root.toggleAttribute('data-pcs-rail-monokai', settings.railIconColors === 'monokai');
  // Cosine, sine, lightness and text mix values for the tone formulas (tools/tone-formulas.js).
  Object.entries(PCS.toneVars(tone)).forEach(([name, value]) => setVar(name, value));
  // Unread row color strength: below 50 the fill fades toward the background, above 50 its chroma rises.
  const strength = settings.unreadRowStrength;
  setVar('--pcs-unread-mix', strength < 50 ? `${strength * 2}%` : '');
  setVar('--pcs-unread-boost', strength > 50 ? (1 + (strength - 50) / 50).toFixed(2) : '');
  root.toggleAttribute('data-pcs-muted-text', settings.mutedText);
  root.toggleAttribute('data-pcs-color-unread-rows', settings.colorUnreadRows);
  root.setAttribute('data-pcs-sidebar-density', settings.sidebarDensity);
  root.toggleAttribute('data-pcs-compact-headers', settings.compactHeaders);
  // Message row compactness from Mail rows, or from Density while Mail rows is Default (mail-density.css).
  const rows = PCS.mailRowsLevel(settings);
  if (rows) root.setAttribute('data-pcs-mail-rows', rows);
  else root.removeAttribute('data-pcs-mail-rows');
  root.toggleAttribute('data-pcs-compose-icon', settings.composeButton !== 'proton');
  // Text mode: compose-button.css shows --pcs-compose-label (a CSS string) in place of the icon. Plus and + New
  // draw a plus (data-pcs-compose-plus), + New with the text New after it.
  const label = settings.composeButton === 'compose' ? 'Compose' : settings.composeButton === 'plus-new' ? 'New'
    : settings.composeButton === 'custom' ? settings.composeText.trim() : '';
  root.toggleAttribute('data-pcs-compose-plus', settings.composeButton === 'plus' || settings.composeButton === 'plus-new');
  root.toggleAttribute('data-pcs-compose-label', label !== '');
  if (label) root.style.setProperty('--pcs-compose-label', JSON.stringify(label));
  else root.style.removeProperty('--pcs-compose-label');
  root.toggleAttribute('data-pcs-hide-category-text', settings.hideCategoryText);
  root.toggleAttribute('data-pcs-left-rail', PCS.railEnabledHere(settings, location));
  root.toggleAttribute('data-pcs-rail-apps-button', settings.railAppsButton);
  root.toggleAttribute('data-pcs-large-rail-icons', !settings.smallRailIcons);
  root.toggleAttribute('data-pcs-rail-collapsed', settings.railCollapsed);
  root.toggleAttribute('data-pcs-hide-storage-meter', settings.hideStorageMeter);
  root.toggleAttribute('data-pcs-borderless-checkboxes', settings.borderlessCheckboxes);
  root.toggleAttribute('data-pcs-black-checkboxes', settings.blackCheckboxes);
};
