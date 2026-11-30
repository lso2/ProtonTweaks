/*
 * Settings store shared by the content scripts and the popup: defaults, section names, and chrome.storage.local
 * reads and writes for settings, the item catalog, cached rail icons and the values Proton pages record.
 * Globals: PCS.SECTION_NAMES, PCS.SIDEBAR_DENSITIES, PCS.MAIL_ROWS, PCS.COMPOSE_BUTTONS, PCS.COMPOSE_TEXT_MAX, PCS.THEMES,
 *          PCS.THEME_PRESETS_MAX, PCS.THEME_PRESET_NAME_MAX, PCS.BRIGHTNESS_LEVELS, PCS.TONE_KEYS, PCS.THEME_KEYS,
 *          PCS.TWO_TONE_PALETTES, PCS.RAIL_ICON_COLORS, PCS.DENSITIES, PCS.DEFAULT_SETTINGS, PCS.densityOf, PCS.cleanPresetName,
 *          PCS.normalizePresets, PCS.themeFields, PCS.themeValuesOf, PCS.normalizeCustomThemes, PCS.normalizeSettings, PCS.loadSettings, PCS.saveSettings, PCS.updateSettings, the keys PCS.SETTINGS_KEY,
 *          CATALOG_KEY, RAIL_ICONS_KEY, PROTON_THEME_KEY, PROTON_DENSITY_KEY, APPS_BUTTON_HOSTS_KEY, MAIL_COLORS_KEY,
 *          THEME_REQUEST_KEY, and PCS.load and save for Catalog, RailIcons, ProtonTheme, ProtonDensity, AppsButtonHosts,
 *          MailColors and ThemeRequest (PCS.loadCatalog, PCS.saveCatalog and so on), and PCS.clearThemeRequest.
 * Doc: docs/notes/shared/settings-store.js.md
 */

globalThis.PCS = globalThis.PCS || {};

PCS.SETTINGS_KEY = 'pcsSettings';
PCS.CATALOG_KEY = 'pcsCatalog';
PCS.RAIL_ICONS_KEY = 'pcsRailIcons';
PCS.PROTON_THEME_KEY = 'pcsProtonTheme';
PCS.PROTON_DENSITY_KEY = 'pcsProtonDensity';
PCS.APPS_BUTTON_HOSTS_KEY = 'pcsAppsButtonHosts';
PCS.MAIL_COLORS_KEY = 'pcsMailColors';
PCS.THEME_REQUEST_KEY = 'pcsThemeRequest';

PCS.SECTION_NAMES = {
  main: 'Mailboxes',
  folders: 'Folders',
  labels: 'Labels',
  views: 'Views'
};

PCS.SIDEBAR_DENSITIES = ['default', 'more', 'extra'];
// Density presets: Proton's own Density, More compact, Extra compact.
PCS.DENSITIES = ['proton', 'more', 'extra'];
// Message row compactness. Default follows the Density select (shared/setting-controls.js, PCS.mailRowsLevel).
PCS.MAIL_ROWS = ['default', 'compact', 'more', 'extra'];
// New message button: Proton's own (named Default), an icon, a large plus, or a text button in the logo bar reading
// + New, Compose or composeText.
PCS.COMPOSE_BUTTONS = ['proton', 'icon', 'plus', 'plus-new', 'compose', 'custom'];
PCS.COMPOSE_TEXT_MAX = 24;
// Saved colors under the popup's sliders: at most 12, names up to 20 characters.
PCS.THEME_PRESETS_MAX = 12;
PCS.THEME_PRESET_NAME_MAX = 20;
// Dark sets: Proton's own theme, Carbon's dark set, the darker set, or pure black (Brightness Black, 2.11.0).
PCS.THEMES = ['default', 'dark', 'darker', 'black'];
// Brightness levels a saved theme can hold (shared/setting-controls.js shows them).
PCS.BRIGHTNESS_LEVELS = ['white', 'light', 'dark', 'darker', 'darkest', 'black'];
// The color settings, and every setting of the popup's Theme tab (a theme's values, with its Brightness level).
PCS.TONE_KEYS = ['themeHue', 'themeSaturation', 'accentBrightness', 'twoTone', 'rowHue', 'rowSaturation', 'bgHue', 'bgSaturation',
  'bgBrightness', 'textBrightness', 'railHue', 'railSaturation', 'railBrightness'];
PCS.THEME_KEYS = PCS.TONE_KEYS.concat(['twoTonePalette', 'mutedColor', 'mutedText', 'colorUnreadRows', 'unreadRowStrength',
  'borderlessCheckboxes', 'blackCheckboxes', 'railIconColors']);
// Two tone palettes: the icons a fixed turn from the main hue, or Monokai's cyan icons, green links and orange counters.
PCS.TWO_TONE_PALETTES = ['shift', 'monokai'];
// Side Rail icon colors (2.12.0): Proton's own, one solid color from the theme (content/rail-tone.js), or the per-app
// Monokai colors (rail-monokai.css).
PCS.RAIL_ICON_COLORS = ['default', 'solid', 'monokai'];

PCS.DEFAULT_SETTINGS = {
  sectionOrder: ['main', 'folders', 'labels', 'views'],
  hiddenSections: [],
  hiddenItems: [],
  theme: 'default',
  // Hue shift in degrees, and Saturation from 0 to 100 (null: Muted color decides).
  themeHue: 0,
  themeSaturation: null,
  // Accent lightness from 0 to 100, 50 unchanged (lets Hue reach light colors such as yellow), and Two tone, which
  // turns icons and the logo to a second hue next to the main one.
  accentBrightness: 50,
  twoTone: false,
  // What Two tone does: 'shift' or 'monokai' (PCS.TWO_TONE_PALETTES). The Monokai theme sets 'monokai'.
  twoTonePalette: 'shift',
  // Unread row Hue and Saturation (null: follow the Color sliders). Their Brightness is unreadRowStrength.
  rowHue: null,
  rowSaturation: null,
  // Background Hue and Saturation (null: follow the Color sliders) and Brightness (50 unchanged).
  bgHue: null,
  bgSaturation: null,
  bgBrightness: 50,
  // Text brightness from 0 to 100, 50 unchanged.
  textBrightness: 50,
  // Side Rail Solid color: Hue and Saturation (null: follow the Color sliders) and Brightness (50 unchanged).
  railHue: null,
  railSaturation: null,
  railBrightness: 50,
  // The unsaved theme values a theme pick replaced (PCS.themeValuesOf), for the Custom tile and the popup's Custom card.
  themeCustomLast: null,
  // Saved colors: [{ name, hue, saturation, accentBrightness, strength }]. Strength is the unread row strength.
  themePresets: [],
  // Saved themes: [{ name, values }], values holding every theme setting and the Brightness level.
  customThemes: [],
  // The theme last picked or saved: a built-in id (shared/theme-schemes.js) or 'custom:' plus a saved theme's name.
  activeTheme: 'default',
  mutedColor: true,
  mutedText: false,
  colorUnreadRows: true,
  // Unread row color strength: 0 no color, 50 the palette's color, 100 twice its chroma.
  unreadRowStrength: 50,
  // Density preset (shared/setting-controls.js, PCS.DENSITY_PRESETS): 'proton', 'more' or 'extra'.
  density: 'more',
  sidebarDensity: 'more',
  compactHeaders: true,
  compactMail: true,
  mailRows: 'default',
  composeButton: 'plus-new',
  composeText: '',
  hideCategoryText: false,
  // Category tabs in custom folder and label views (content/folder-categories.js, 2.11.0).
  folderCategories: true,
  // Proton's side panel placed inside the mail list, under the toolbar and category tabs (content/panel-inside.js).
  panelInside: true,
  borderlessCheckboxes: true,
  // Unchecked message checkboxes filled black (2.11.0).
  blackCheckboxes: false,
  hideStorageMeter: false,
  compactHeader: true,
  leftRail: true,
  railIconColors: 'solid',
  // Rail icons are large unless Small icons is on (2.11.0; Large icons, off by default, before).
  smallRailIcons: false,
  railCollapsed: false,
  railItems: PCS.RAIL_DEFAULT_ITEMS.slice(),
  railOrder: PCS.RAIL_DEFAULT_ORDER.slice(),
  railPanelsOnTop: false,
  railAppsLabel: false,
  railPanesLabel: false,
  railSameTab: true,
  // With Icon colors Monokai: the popup's switches and slider handles in Monokai colors, muted ones (2.12.0).
  railPopupColors: true,
  railPopupMuted: true,
  railAppsButton: true,
  railApps: PCS.RAIL_ITEMS.filter(item => item.kind === 'app').map(item => item.id)
};

// Density for a store written before 2.11.0: the preset whose sidebar density, Compact header rows and Compact mail
// rows it held, or More compact with Compact mail rows on and Proton's own otherwise. A store with none of them is new.
PCS.densityOf = function (src) {
  if (!('sidebarDensity' in src) && !('compactMail' in src)) return PCS.DEFAULT_SETTINGS.density;
  const headers = src.compactHeaders !== false;
  const mail = src.compactMail === true;
  if (src.sidebarDensity === 'extra' && headers && mail) return 'extra';
  if (src.sidebarDensity === 'default' && !headers && !mail) return 'proton';
  return mail ? 'more' : 'proton';
};

// Control characters are dropped and spaces trimmed. Empty means no name.
PCS.cleanPresetName = function (name) {
  return typeof name === 'string' ? name.replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, PCS.THEME_PRESET_NAME_MAX) : '';
};

// Keeps well-formed saved colors with a name, the first of each name, up to PCS.THEME_PRESETS_MAX.
PCS.normalizePresets = function (raw) {
  const out = [];
  (Array.isArray(raw) ? raw : []).forEach(p => {
    const name = p && PCS.cleanPresetName(p.name);
    if (!name || !Number.isFinite(p.hue) || out.some(q => q.name === name) || out.length >= PCS.THEME_PRESETS_MAX) return;
    const percent = value => (Number.isFinite(value) ? Math.max(0, Math.min(100, Math.round(value))) : null);
    out.push({ name, hue: Math.max(-180, Math.min(180, Math.round(p.hue))), saturation: percent(p.saturation),
      accentBrightness: percent(p.accentBrightness), strength: percent(p.strength) });
  });
  return out;
};

// The Theme tab's settings from src, normalized. Used for the settings object and for each saved theme's values.
PCS.themeFields = function (src) {
  const clamp = (value, min, max, fallback) => Number.isFinite(value) ? Math.max(min, Math.min(max, Math.round(value))) : fallback;
  return {
    themeHue: clamp(src.themeHue, -180, 180, 0),
    themeSaturation: clamp(src.themeSaturation, 0, 100, null),
    accentBrightness: clamp(src.accentBrightness, 0, 100, 50),
    twoTone: src.twoTone === true,
    twoTonePalette: PCS.TWO_TONE_PALETTES.includes(src.twoTonePalette) ? src.twoTonePalette : 'shift',
    rowHue: clamp(src.rowHue, -180, 180, null),
    rowSaturation: clamp(src.rowSaturation, 0, 100, null),
    // Side Rail Solid sliders (2.12.0): null Hue and Saturation follow the Color sliders, Brightness 50 is no change.
    railHue: clamp(src.railHue, -180, 180, null),
    railSaturation: clamp(src.railSaturation, 0, 100, null),
    railBrightness: clamp(src.railBrightness, 0, 100, 50),
    bgHue: clamp(src.bgHue, -180, 180, null),
    bgSaturation: clamp(src.bgSaturation, 0, 100, null),
    bgBrightness: clamp(src.bgBrightness, 0, 100, 50),
    textBrightness: clamp(src.textBrightness, 0, 100, 50),
    // Up to 2.7.0 these were mutedPurple and unreadTint.
    mutedColor: typeof src.mutedColor === 'boolean' ? src.mutedColor : src.mutedPurple !== false,
    mutedText: src.mutedText === true,
    colorUnreadRows: typeof src.colorUnreadRows === 'boolean' ? src.colorUnreadRows
      : (typeof src.unreadTint === 'boolean' ? src.unreadTint : PCS.DEFAULT_SETTINGS.colorUnreadRows),
    unreadRowStrength: clamp(src.unreadRowStrength, 0, 100, 50),
    borderlessCheckboxes: typeof src.borderlessCheckboxes === 'boolean' ? src.borderlessCheckboxes : PCS.DEFAULT_SETTINGS.borderlessCheckboxes,
    blackCheckboxes: src.blackCheckboxes === true,
    // Side Rail Icon colors (2.12.0). Solid was named Theme in the first build. It replaced Muted color icons
    // (mutedRailIcons, off meant Proton's colors) and Monokai Side Rail icons. A store on the Monokai palette reads as
    // Monokai, the Monokai theme's value.
    railIconColors: PCS.RAIL_ICON_COLORS.includes(src.railIconColors) ? src.railIconColors
      : src.railIconColors === 'theme' ? 'solid' : src.railMonokaiColors === true ? 'monokai'
      : src.mutedRailIcons === false ? 'default' : src.twoTone === true && src.twoTonePalette === 'monokai' ? 'monokai' : 'solid'
  };
};

// A theme's values: every Theme tab setting and its Brightness level (null keeps the level in use).
PCS.themeValuesOf = function (src) {
  return Object.assign(PCS.themeFields(src), { brightness: PCS.BRIGHTNESS_LEVELS.includes(src.brightness) ? src.brightness : null });
};

// Keeps well-formed saved themes with a name, the first of each name, up to PCS.THEME_PRESETS_MAX.
PCS.normalizeCustomThemes = function (raw) {
  const out = [];
  (Array.isArray(raw) ? raw : []).forEach(t => {
    const name = t && PCS.cleanPresetName(t.name);
    if (!name || !t.values || typeof t.values !== 'object' || out.some(q => q.name === name) || out.length >= PCS.THEME_PRESETS_MAX) return;
    out.push({ name, values: PCS.themeValuesOf(t.values) });
  });
  return out;
};

PCS.normalizeSettings = function (raw) {
  const src = raw && typeof raw === 'object' ? raw : {};
  // themeCustomLast up to 2.9.0 was { hue, saturation }. It now holds a theme's values (PCS.themeValuesOf).
  const last = src.themeCustomLast && typeof src.themeCustomLast === 'object' ? src.themeCustomLast : null;
  const lastValues = last && PCS.themeValuesOf(Number.isFinite(last.hue)
    ? Object.assign(PCS.themeFields(src), { themeHue: last.hue, themeSaturation: last.saturation }) : last);
  // Up to 2.7.0 the darker set was darkBackgrounds (up to 2.2.0 part of mutedTheme). Off meant Proton's own theme.
  const storedDarker = typeof src.darkBackgrounds === 'boolean' ? src.darkBackgrounds : src.mutedTheme === true;
  // Rail items missing from a stored order go to the end in default order. A stored order still equal to an earlier
  // default is read as no order: the catalog order up to 2.11.1, and 2.8.2 to 2.8.6 with Contacts before the Calendar
  // side panel.
  const railIds = PCS.RAIL_ITEMS.map(item => item.id);
  const oldDefaults = [railIds.join(','), railIds.join(',').replace('panel-calendar,panel-contacts', 'panel-contacts,panel-calendar')];
  const storedOrder = Array.isArray(src.railOrder) && !oldDefaults.includes(src.railOrder.join(',')) ? src.railOrder : [];
  const railOrder = [...new Set(storedOrder.filter(id => railIds.includes(id)))];
  PCS.RAIL_DEFAULT_ORDER.forEach(id => { if (!railOrder.includes(id)) railOrder.push(id); });
  const known = PCS.DEFAULT_SETTINGS.sectionOrder;
  const order = Array.isArray(src.sectionOrder) ? src.sectionOrder.filter(id => known.includes(id)) : [];
  // Sections missing from a stored order go to the end in default order.
  known.forEach(id => { if (!order.includes(id)) order.push(id); });
  return {
    sectionOrder: [...new Set(order)],
    hiddenSections: Array.isArray(src.hiddenSections) ? src.hiddenSections.filter(id => known.includes(id)) : [],
    hiddenItems: Array.isArray(src.hiddenItems) ? src.hiddenItems.filter(id => typeof id === 'string') : [],
    theme: PCS.THEMES.includes(src.theme) ? src.theme : (storedDarker ? 'darker' : 'default'),
    ...PCS.themeFields(src),
    themeCustomLast: lastValues,
    themePresets: PCS.normalizePresets(src.themePresets),
    customThemes: PCS.normalizeCustomThemes(src.customThemes),
    activeTheme: typeof src.activeTheme === 'string' && src.activeTheme.length <= 40 ? src.activeTheme : 'default',
    // 2.1.0 to 2.8.7 named More compact 'compact'. 2.0.0 stored compactSidebar, where false meant Proton's density.
    // 2.11.0 stores Density. Earlier stores read it from the values the preset set then, sidebar density included.
    density: PCS.DENSITIES.includes(src.density) ? src.density : PCS.densityOf(src),
    sidebarDensity: PCS.SIDEBAR_DENSITIES.includes(src.sidebarDensity) ? src.sidebarDensity
      : (src.compactSidebar === false ? 'default' : 'more'),
    // 2.1.0 to 2.3.0 stored this switch as compactMore, when it covered only the More row.
    compactHeaders: typeof src.compactHeaders === 'boolean' ? src.compactHeaders : src.compactMore !== false,
    compactMail: typeof src.compactMail === 'boolean' ? src.compactMail : PCS.DEFAULT_SETTINGS.compactMail,
    // 2.10.0 added Mail rows. Earlier stores read as Default, which keeps their compactMail look.
    mailRows: PCS.MAIL_ROWS.includes(src.mailRows) ? src.mailRows : 'default',
    // 2.9.0 replaced the composeIcon switch (false meant Proton's own button, true the icon). A store with neither
    // takes the default, + New since 2.11.0.
    composeButton: PCS.COMPOSE_BUTTONS.includes(src.composeButton) ? src.composeButton
      : src.composeIcon === false ? 'proton' : src.composeIcon === true ? 'icon' : PCS.DEFAULT_SETTINGS.composeButton,
    // Control characters are dropped, since the text becomes a CSS string in content/page-flags.js.
    composeText: typeof src.composeText === 'string'
      ? src.composeText.replace(/[\u0000-\u001f\u007f]/g, '').slice(0, PCS.COMPOSE_TEXT_MAX) : '',
    hideCategoryText: src.hideCategoryText === true,
    folderCategories: src.folderCategories !== false,
    panelInside: src.panelInside !== false,
    hideStorageMeter: src.hideStorageMeter === true,
    compactHeader: src.compactHeader !== false,
    leftRail: src.leftRail !== false,
    smallRailIcons: src.smallRailIcons === true,
    railCollapsed: src.railCollapsed === true,
    // 2.10.0 turned Mail on by default. Stores written before it carry no themeHue and get Mail added.
    railItems: Array.isArray(src.railItems)
      ? PCS.RAIL_ITEMS.map(item => item.id)
        .filter(id => src.railItems.includes(id) || (id === 'mail' && !('themeHue' in src)))
      : PCS.DEFAULT_SETTINGS.railItems.slice(),
    railOrder: railOrder,
    railPanelsOnTop: src.railPanelsOnTop === true,
    // 2.9.0 turned the Apps label off by default and added the apps button. Earlier stores hold the old default.
    railAppsLabel: typeof src.railAppsButton === 'boolean' ? src.railAppsLabel === true : false,
    railPanesLabel: src.railPanesLabel === true,
    railSameTab: src.railSameTab !== false,
    railPopupColors: src.railPopupColors !== false,
    railPopupMuted: src.railPopupMuted !== false,
    railAppsButton: src.railAppsButton !== false,
    // Proton applications whose pages show the rail. Kept in catalog order.
    railApps: Array.isArray(src.railApps)
      ? PCS.DEFAULT_SETTINGS.railApps.filter(id => src.railApps.includes(id))
      : PCS.DEFAULT_SETTINGS.railApps.slice()
  };
};

PCS.loadSettings = async function () {
  const stored = await chrome.storage.local.get(PCS.SETTINGS_KEY);
  return PCS.normalizeSettings(stored[PCS.SETTINGS_KEY]);
};

PCS.saveSettings = async function (settings) {
  await chrome.storage.local.set({ [PCS.SETTINGS_KEY]: PCS.normalizeSettings(settings) });
};

// Applies edit(settings) to freshly loaded settings and saves them. The popup, Proton's quick settings
// panel and the app rail all write through here, so a change made in one place is never overwritten
// by a stale copy held in another. Returns the saved settings.
PCS.updateSettings = async function (edit) {
  const latest = await PCS.loadSettings();
  edit(latest);
  const saved = PCS.normalizeSettings(latest);
  await chrome.storage.local.set({ [PCS.SETTINGS_KEY]: saved });
  return saved;
};

PCS.loadCatalog = async function () {
  const stored = await chrome.storage.local.get(PCS.CATALOG_KEY);
  const src = stored[PCS.CATALOG_KEY] || {};
  const catalog = {};
  Object.keys(PCS.SECTION_NAMES).forEach(id => { catalog[id] = Array.isArray(src[id]) ? src[id] : []; });
  return catalog;
};

PCS.saveCatalog = async function (catalog) {
  await chrome.storage.local.set({ [PCS.CATALOG_KEY]: catalog });
};

// Proton's own icon markup per rail item id, read from the page by content/rail-harvest.js.
PCS.loadRailIcons = async function () {
  const stored = await chrome.storage.local.get(PCS.RAIL_ICONS_KEY);
  const src = stored[PCS.RAIL_ICONS_KEY];
  return src && typeof src === 'object' ? src : {};
};

PCS.saveRailIcons = async function (icons) {
  await chrome.storage.local.set({ [PCS.RAIL_ICONS_KEY]: icons });
};

// Proton's current theme ({ name, mode } from data-theme-name and data-theme-mode on <html>), recorded by
// content/proton-theme.js so the popup previews show it. Carbon until a Proton Mail tab has been open.
PCS.loadProtonTheme = async function () {
  const stored = await chrome.storage.local.get(PCS.PROTON_THEME_KEY);
  const src = stored[PCS.PROTON_THEME_KEY];
  return src && typeof src.name === 'string' && (src.mode === 'dark' || src.mode === 'light')
    ? { name: src.name, mode: src.mode } : { name: 'Carbon', mode: 'dark' };
};

PCS.saveProtonTheme = async function (theme) {
  await chrome.storage.local.set({ [PCS.PROTON_THEME_KEY]: theme });
};

// Proton's own Density setting ('comfortable' or 'compact'), or null before a Proton Mail page has recorded it.
PCS.loadProtonDensity = async function () {
  const stored = await chrome.storage.local.get(PCS.PROTON_DENSITY_KEY);
  const value = stored[PCS.PROTON_DENSITY_KEY];
  return value === 'comfortable' || value === 'compact' ? value : null;
};

PCS.saveProtonDensity = async function (density) {
  await chrome.storage.local.set({ [PCS.PROTON_DENSITY_KEY]: density });
};

// Hosts where Proton's applications button has been seen, so the rail can hold its slot from the first paint.
PCS.loadAppsButtonHosts = async function () {
  const stored = await chrome.storage.local.get(PCS.APPS_BUTTON_HOSTS_KEY);
  const hosts = stored[PCS.APPS_BUTTON_HOSTS_KEY];
  return Array.isArray(hosts) ? hosts.filter(host => typeof host === 'string') : [];
};

PCS.saveAppsButtonHosts = async function (hosts) {
  await chrome.storage.local.set({ [PCS.APPS_BUTTON_HOSTS_KEY]: hosts });
};

// Proton Mail's resolved theme colors ({ dark, name, vars } with vars as { '--name': 'value' }), recorded by
// content/mail-colors.js for the Docs home pages. Null before a Proton Mail tab has recorded them.
PCS.loadMailColors = async function () {
  const stored = await chrome.storage.local.get(PCS.MAIL_COLORS_KEY);
  const src = stored[PCS.MAIL_COLORS_KEY];
  return src && typeof src.dark === 'boolean' && typeof src.name === 'string' && src.vars && typeof src.vars === 'object'
    ? { dark: src.dark, name: src.name, vars: src.vars } : null;
};

PCS.saveMailColors = async function (colors) {
  await chrome.storage.local.set({ [PCS.MAIL_COLORS_KEY]: colors });
};

// A Proton theme the popup's Brightness asked for ({ name, at } with at in ms), carried out and cleared by
// content/theme-request.js in a Proton Mail tab. Null when there is none.
PCS.loadThemeRequest = async function () {
  const stored = await chrome.storage.local.get(PCS.THEME_REQUEST_KEY);
  const src = stored[PCS.THEME_REQUEST_KEY];
  return src && typeof src.name === 'string' && Number.isFinite(src.at) ? { name: src.name, at: src.at } : null;
};

PCS.saveThemeRequest = async function (request) {
  await chrome.storage.local.set({ [PCS.THEME_REQUEST_KEY]: request });
};

PCS.clearThemeRequest = async function () {
  await chrome.storage.local.remove(PCS.THEME_REQUEST_KEY);
};
