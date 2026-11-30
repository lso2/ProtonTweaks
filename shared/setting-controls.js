/*
 * Setting controls shared by the popup and the Proton quick settings panel.
 * Lists every switch, multiple-choice setting and density preset with its label and group, and how it reads and
 * writes the settings object, so both places show the same controls with the same names.
 * Globals: PCS.SETTING_CHOICES, PCS.SETTING_SWITCHES, PCS.DENSITY_PRESETS, PCS.DENSITY_CUSTOM,
 *          PCS.PROTON_DENSITY_LABELS, PCS.densityPreset, PCS.applyDensityPreset, PCS.mailRowsLevel,
 *          PCS.BRIGHTNESS, PCS.brightnessOf, PCS.brightnessPick.
 * Doc: docs/notes/shared/setting-controls.js.md
 */

globalThis.PCS = globalThis.PCS || {};

PCS.SETTING_CHOICES = [
  {
    id: 'compose-button', group: 'sidebar', label: 'New message button',
    options: [['proton', 'Default'], ['icon', 'Icon'], ['plus', 'Plus'], ['plus-new', '+ New'], ['compose', 'Compose'],
      ['custom', 'Custom']],
    read: s => s.composeButton,
    write: (s, value) => { s.composeButton = value; }
  },
  {
    id: 'mail-rows', group: 'layout', label: 'Mail rows',
    options: [['default', 'Default'], ['compact', 'Compact'], ['more', 'More compact'], ['extra', 'Extra compact']],
    read: s => s.mailRows,
    write: (s, value) => { s.mailRows = value; }
  },
  {
    id: 'sidebar-density', group: 'layout', label: 'Sidebar density',
    options: [['default', 'Default'], ['more', 'More compact'], ['extra', 'Extra compact']],
    read: s => s.sidebarDensity,
    write: (s, value) => { s.sidebarDensity = value; }
  },
  {
    id: 'rail-icon-colors', group: 'rail', label: 'Icon colors',
    options: [['default', 'Default'], ['solid', 'Solid'], ['monokai', 'Monokai']],
    read: s => s.railIconColors,
    write: (s, value) => { s.railIconColors = value; }
  }
];

PCS.SETTING_SWITCHES = [
  // Theme tab groups: color (Color section), unread and rows (Unread mail rows section, above and below its sliders),
  // text (Text section).
  { id: 'muted-color', group: 'color', label: 'Muted color', read: s => s.mutedColor, write: (s, on) => { s.mutedColor = on; } },
  { id: 'two-tone', group: 'twotone', label: 'Two tone', read: s => s.twoTone, write: (s, on) => { s.twoTone = on; } },
  { id: 'muted-text', group: 'text', label: 'Muted text', read: s => s.mutedText, write: (s, on) => { s.mutedText = on; } },
  { id: 'color-unread-rows', group: 'unread', label: 'Color unread rows', read: s => s.colorUnreadRows, write: (s, on) => { s.colorUnreadRows = on; } },
  { id: 'borderless-checkboxes', group: 'rows', label: 'Borderless checkboxes', read: s => s.borderlessCheckboxes, write: (s, on) => { s.borderlessCheckboxes = on; } },
  { id: 'black-checkboxes', group: 'rows', label: 'Black checkboxes', read: s => s.blackCheckboxes, write: (s, on) => { s.blackCheckboxes = on; } },
  { id: 'compact-headers', group: 'layout', label: 'Compact header rows', read: s => s.compactHeaders, write: (s, on) => { s.compactHeaders = on; } },
  { id: 'compact-mail', group: 'layout', label: 'Compact mail rows', read: s => s.compactMail, write: (s, on) => { s.compactMail = on; } },
  { id: 'compact-header', group: 'header', label: 'Compact header', read: s => s.compactHeader, write: (s, on) => { s.compactHeader = on; } },
  { id: 'hide-storage-meter', group: 'layout', label: 'Hide storage meter', read: s => s.hideStorageMeter, write: (s, on) => { s.hideStorageMeter = on; } },
  { id: 'hide-category-text', group: 'layout', label: 'Hide category tab text', read: s => s.hideCategoryText, write: (s, on) => { s.hideCategoryText = on; } },
  { id: 'folder-categories', group: 'layout', label: 'Category tabs in folders', read: s => s.folderCategories, write: (s, on) => { s.folderCategories = on; } },
  { id: 'panel-inside', group: 'layout', label: 'Side panels inside the mail list', read: s => s.panelInside, write: (s, on) => { s.panelInside = on; } },
  { id: 'rail-popup-colors', group: 'railicons', label: 'Include popup colors', read: s => s.railPopupColors, write: (s, on) => { s.railPopupColors = on; } },
  { id: 'rail-popup-muted', group: 'railicons', label: 'Muted colors', read: s => s.railPopupMuted, write: (s, on) => { s.railPopupMuted = on; } },
  { id: 'left-rail', group: 'rail', label: 'Apps on the left', read: s => s.leftRail, write: (s, on) => { s.leftRail = on; } },
  { id: 'rail-apps-button', group: 'rail', label: 'Apps button in the rail', read: s => s.railAppsButton, write: (s, on) => { s.railAppsButton = on; } },
  { id: 'small-rail-icons', group: 'rail', label: 'Small icons', read: s => s.smallRailIcons, write: (s, on) => { s.smallRailIcons = on; } },
  { id: 'rail-panels-top', group: 'rail', label: 'Side panels at the top', read: s => s.railPanelsOnTop, write: (s, on) => { s.railPanelsOnTop = on; } },
  { id: 'rail-apps-label', group: 'rail', label: 'Apps label', read: s => s.railAppsLabel, write: (s, on) => { s.railAppsLabel = on; } },
  { id: 'rail-panes-label', group: 'rail', label: 'Panes label', read: s => s.railPanesLabel, write: (s, on) => { s.railPanesLabel = on; } },
  { id: 'rail-same-tab', group: 'rail', label: 'Open apps in the same tab', read: s => s.railSameTab, write: (s, on) => { s.railSameTab = on; } }
];

// Density presets, stored in settings.density. Proton's Density menu lists More compact and Extra compact after its
// own Comfortable and Compact, which use the proton values. Each preset sets the two fine-tuning switches, which stay
// adjustable. Sidebar density is its own choice (2.11.0; the presets set it up to 2.10.0).
PCS.DENSITY_PRESETS = [
  { id: 'proton', values: { compactHeaders: false, compactMail: false } },
  { id: 'more', label: 'More compact', values: { compactHeaders: true, compactMail: true } },
  { id: 'extra', label: 'Extra compact', values: { compactHeaders: true, compactMail: true } }
];
// Fine tuning that matches no preset.
PCS.DENSITY_CUSTOM = { id: 'custom', label: 'Custom' };
// Proton's own Density values, as content/proton-density.js records them from Proton's page.
PCS.PROTON_DENSITY_LABELS = { comfortable: 'Comfortable', compact: 'Compact' };

// The chosen preset, or Custom while a fine-tuning switch differs from it.
PCS.densityPreset = function (settings) {
  const preset = PCS.DENSITY_PRESETS.find(p => p.id === settings.density);
  return preset && Object.keys(preset.values).every(key => settings[key] === preset.values[key])
    ? preset.id : PCS.DENSITY_CUSTOM.id;
};

PCS.applyDensityPreset = function (settings, id) {
  settings.density = id;
  Object.assign(settings, PCS.DENSITY_PRESETS.find(p => p.id === id).values);
};

// The message row compactness in use: 'compact', 'more', 'extra', or null for Proton's own Density.
// Default follows the Density select: Extra compact gives extra, More compact and fine tuning with Compact mail rows
// give more, Proton's Comfortable and Compact give Proton's own rows.
PCS.mailRowsLevel = function (settings) {
  if (settings.mailRows !== 'default') return settings.mailRows;
  if (PCS.densityPreset(settings) === 'extra') return 'extra';
  return settings.compactMail ? 'more' : null;
};

// Brightness, in the popup and Proton's quick settings panel: Proton's theme picks White, Light and Dark, the
// extension's Dark, Darker and Black sets (settings.theme) give Darker, Darkest and Black.
PCS.BRIGHTNESS = [['white', 'White'], ['light', 'Light'], ['dark', 'Dark'], ['darker', 'Darker'], ['darkest', 'Darkest'],
  ['black', 'Black']];
(function () {
  // Proton's themes by color family: the light and dark theme Brightness picks within the family in use.
  const FAMILIES = [
    { themes: ['Proton', 'Snow', 'Carbon', 'Ivory'], light: 'Proton', dark: 'Carbon' },
    { themes: ['Classic', 'Ebony'], light: 'Classic', dark: 'Ebony' },
    { themes: ['Legacy'], light: 'Legacy', dark: 'Carbon' },
    { themes: ['Monokai'], light: 'Proton', dark: 'Monokai' }
  ];
  const DARK_THEMES = ['Carbon', 'Monokai', 'Ebony'];

  // themeName is Proton's data-theme-name.
  PCS.brightnessOf = function (themeName, settings) {
    if (settings.theme === 'dark') return 'darker';
    if (settings.theme === 'darker') return 'darkest';
    if (settings.theme === 'black') return 'black';
    return themeName === 'Snow' ? 'white' : DARK_THEMES.includes(themeName) ? 'dark' : 'light';
  };

  // The settings.theme value and the Proton theme a Brightness choice needs, from the theme in use.
  PCS.brightnessPick = function (value, themeName) {
    const family = FAMILIES.find(f => f.themes.includes(themeName)) || FAMILIES[0];
    return {
      theme: value === 'darker' ? 'dark' : value === 'darkest' ? 'darker' : value === 'black' ? 'black' : 'default',
      protonTheme: value === 'white' ? 'Snow' : value === 'light' ? family.light : family.dark
    };
  };
})();
