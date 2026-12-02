/*
 * Palette builder for Proton Tweaks.
 * Writes palette-light.css, palette-prominent.css, palette-dark.css, muted-prominent.css and content/rail-duotone.js
 * from Proton's theme colors and the approved Carbon muted palette, with the tone formulas of tools/tone-formulas.js.
 * Run with: node extension/tools/build-palettes.js
 * Globals: none (Node script).
 * Doc: docs/notes/tools/build-palettes.js.md
 */

const fs = require('fs');
const path = require('path');
const { toneCss } = require('./tone-formulas');

const EXT_ROOT = path.resolve(__dirname, '..');

/* ---------- Color math ---------- */

function rgbOf(hex) {
  const h = hex.replace('#', '');
  return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16));
}
function hexOf(rgb) {
  return '#' + rgb.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
}
function hslOf(hex) {
  const [r, g, b] = rgbOf(hex).map(v => v / 255);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  if (max === min) return [0, 0, l];
  const d = max - min;
  const s = d / (1 - Math.abs(2 * l - 1));
  let h;
  if (max === r) h = ((g - b) / d) % 6;
  else if (max === g) h = (b - r) / d + 2;
  else h = (r - g) / d + 4;
  return [(h * 60 + 360) % 360, s, l];
}
function hexOfHsl(h, s, l) {
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;
  const [r, g, b] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x]
    : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
  return hexOf([r, g, b].map(v => (v + m) * 255));
}
function luminance(hex) {
  const lin = v => { const c = v / 255; return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); };
  const [r, g, b] = rgbOf(hex).map(lin);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
// Same saturation and lightness, hue turned by deg.
function rotate(hex, deg) {
  if (deg === 0) return hex;
  const [h, s, l] = hslOf(hex);
  return hexOfHsl((h + deg + 360) % 360, s, l);
}
function scale(hex, k) {
  return hexOf(rgbOf(hex).map(v => v * k));
}
function mix(hex, other, t) {
  const a = rgbOf(hex);
  const b = rgbOf(other);
  return hexOf(a.map((v, i) => v + (b[i] - v) * t));
}
// CIELAB lightness L* (0 to 100) of a color.
function lightness(hex) {
  const y = luminance(hex);
  return 116 * (y > 0.008856 ? Math.cbrt(y) : 7.787 * y + 16 / 116) - 16;
}
// Checkbox border on a color-filled row: darker than the row and lighter than the box. A border between the two
// lightnesses only shows as a ring when it differs in saturation, so it takes the row's hue at 25 points more
// saturation, three quarters of the way from the box's L* to the row's. Picked on the live tab (2026-11-28):
// #4830a6 between #2c2548 and #544785 reads as a ring, the plain midpoint #403667 did not show.
function ringBorder(box, fill) {
  const [h, s] = hslOf(fill);
  const target = lightness(box) + 0.75 * (lightness(fill) - lightness(box));
  const sat = Math.min(1, s + 0.25);
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 40; i++) {
    const mid = (lo + hi) / 2;
    if (lightness(hexOfHsl(h, sat, mid)) < target) lo = mid; else hi = mid;
  }
  return hexOfHsl(h, sat, (lo + hi) / 2);
}
// Checkbox border on a color-filled row of a dark theme: Proton's own hover border color (--field-hover, #6d697d on
// Carbon), 1px like the plain rows. Picked on the live tab (2026-11-28) from a hovered checkbox. The value resolves
// on <html>, where palette-dark.css declares the token, so it follows the Proton theme in use.
const COLORED_ROW_RING = 'var(--field-hover)';
// A box on a near-black read row looks lighter and more saturated than the same box on a color-filled row.
// Picked by eye (2026-11-28): #27223a on #0e0d12 reads like #2c2548 on #544785.
function onDarkSurround(hex) {
  const [h, s, l] = hslOf(hex);
  return hexOfHsl(h, s * 0.81, l * 0.84);
}
function rgba(hex, alpha) {
  return `rgba(${rgbOf(hex).join(', ')}, ${alpha})`;
}
// Muted color: saturation capped at 30%, hue kept, lightness searched so the WCAG luminance is unchanged.
const MUTED_SATURATION = 0.3;
function mute(hex) {
  const [h, s] = hslOf(hex);
  if (s <= MUTED_SATURATION) return hex;
  const target = luminance(hex);
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 40; i++) {
    const mid = (lo + hi) / 2;
    if (luminance(hexOfHsl(h, MUTED_SATURATION, mid)) < target) lo = mid; else hi = mid;
  }
  return hexOfHsl(h, MUTED_SATURATION, (lo + hi) / 2);
}

/* ---------- Source colors ---------- */

// Approved muted palette on Carbon (dark), in Proton's purple hue. Other theme colors turn these by hue.
const CARBON_MUTED = {
  norm: '#6959a6', norm1: '#7567ad', norm2: '#8174b4', norm3: '#8d81bb', minor1: '#262235', minor2: '#1b1825',
  primary: '#877ab8', primary1: '#9388bf', primary2: '#9f95c6', primary3: '#aba2cd',
  primaryMinor1: '#2c283e', primaryMinor2: '#1f1c2c',
  link: '#a297ce', linkHover: '#b1a8d6', linkActive: '#c1bade',
  rowFill: '#544785', rowBox: '#2c2548', rowBoxHover: '#352d58'
};
// Approved Color unread rows on Carbon with Muted color off (Proton's own purple).
const CARBON_ROWS = {
  accent: '#6d4aff', fill: '#573bcc', box: '#2e1f6c', boxHover: '#36257e', check: '#8a6eff', checkHover: '#967dff'
};
// Approved muted rail icon scale for luminance 0, 0.2, 0.4, 0.6, 0.8, 1.
const CARBON_DUOTONE = ['#16131f', '#2c2548', '#4f4382', '#6959a6', '#a59cd0', '#ffffff'];
// The same scale for rails drawn light (Snow, Ivory). The Carbon scale reads too dark on white.
// Picked on the live tab (2026-11-28) from three lighter candidates. Luminance 0.4 lands near the light muted norm.
const LIGHT_DUOTONE = ['#403470', '#5c4d9c', '#7565b8', '#9083c8', '#c8bfe7', '#ffffff'];
const PURPLE_HUE = hslOf('#6d4aff')[0];

// Proton theme colors from mail.proton.me 5.0.143.7 (2026-11-28), :root/.ui-standard blocks.
// light: interaction-norm family, ring alpha of focus-ring, selected row and selected icon colors.
// dark: interaction-norm, -major-2 and -major-3 on dark backgrounds (the theme's own, or its .ui-prominent block).
const THEMES = {
  Proton: {
    light: { norm: '#6d4aff', major1: '#6243e6', major2: '#573bcc', major3: '#4c34b3', minor1: '#e2dbff', minor2: '#f0edff',
      ring: 0.2, selected: '#6243e6', selectedIcon: '#4c34b3' },
    prominent: true
  },
  Snow: {
    light: { norm: '#6d4aff', major1: '#6243e6', major2: '#573bcc', major3: '#4c34b3', minor1: '#e2dbff', minor2: '#f0edff',
      ring: 0.2, selected: '#6d4aff', selectedIcon: '#573bcc' }
  },
  Classic: {
    light: { norm: '#657ee4', major1: '#5b71cd', major2: '#5165b6', major3: '#4758a0', minor1: '#e0e5fa', minor2: '#f0f2fc',
      ring: 0.2, selected: '#657ee4', selectedIcon: '#5165b6' },
    dark: { norm: '#657ee4', major2: '#8498e9', major3: '#93a5ec' },
    prominent: true, filter: 'classic'
  },
  Legacy: {
    light: { norm: '#9397cd', major1: '#8c8fc3', major2: '#8488b9', major3: '#7d80ae', minor1: '#c9cbe6', minor2: '#dfe0f0',
      ring: 0.2, selected: '#9397cd', selectedIcon: '#8488b9' },
    // Legacy has no dark block. Its dark majors are its norm mixed toward white.
    dark: { norm: '#9397cd', major2: mix('#9397cd', '#ffffff', 0.16), major3: mix('#9397cd', '#ffffff', 0.24) },
    prominent: true, filter: 'legacy'
  },
  Ivory: {
    light: { norm: '#4630a6', major1: '#3f2b95', major2: '#382685', major3: '#312274', minor1: '#dad6ed', minor2: '#edeaf6',
      ring: 0.75, selected: '#4630a6', selectedIcon: '#382685' }
  },
  Monokai: { dark: { norm: '#e53265', major2: '#ea5b84', major3: '#ed7093' }, filter: 'monokai' },
  Ebony: { dark: { norm: '#0073ff', major2: '#338fff', major3: '#4d9dff' }, filter: 'ebony' }
};
// Proton's .ui-prominent neutrals in the two light themes with a saturated sidebar (Muted color mutes them).
const PROMINENT_NEUTRALS = {
  Proton: {
    'background-norm': '#1b1340', 'background-weak': '#271c57', 'background-strong': '#38277a',
    'border-norm': '#413085', 'border-weak': '#3c2b80',
    'text-weak': '#b3a3f5', 'text-hint': '#8067e4', 'text-disabled': '#5940bf', 'text-invert': '#1b1340',
    'field-norm': '#9282d4', 'field-hover': '#7c5cff', 'field-disabled': '#38277a',
    'interaction-weak': '#4c34b2', 'interaction-weak-major-1': '#5e48ba', 'interaction-weak-major-2': '#705dc1',
    'interaction-weak-major-3': '#8271c9', 'interaction-weak-minor-1': '#171035', 'interaction-weak-minor-2': '#0f0a24',
    'interaction-default-hover': ['#4a368f', 0.3], 'interaction-default-active': ['#4a398f', 0.5]
  },
  Classic: {
    'background-norm': '#1c223d', 'background-weak': '#272f4f', 'background-strong': '#2d3657',
    'border-norm': '#353e60', 'border-weak': '#2d3657',
    'text-weak': '#949bb9', 'text-hint': '#565f84', 'text-disabled': '#444e72', 'text-invert': '#1c223d',
    'field-norm': '#565f84', 'field-hover': '#949bb9', 'field-disabled': '#353e60',
    'interaction-weak': '#353e60', 'interaction-weak-major-1': '#495170', 'interaction-weak-major-2': '#5d6580',
    'interaction-weak-major-3': '#727890', 'interaction-weak-minor-1': '#10131d', 'interaction-weak-minor-2': '#0b0c13',
    'interaction-default-hover': ['#444e72', 0.3], 'interaction-default-active': ['#444e72', 0.4]
  }
};

/* ---------- Token sets ---------- */

const SOFT_WHITE = '#f0eff4';

function hueTurn(theme) {
  return theme && theme.dark ? hslOf(theme.dark.norm)[0] - PURPLE_HUE : 0;
}

function darkMuted(turn) {
  const m = {};
  Object.keys(CARBON_MUTED).forEach(k => { m[k] = rotate(CARBON_MUTED[k], turn); });
  return m;
}

// Tokens on dark backgrounds. theme undefined means Proton's purple (Carbon, Proton, Snow, Ivory).
function darkTokens(theme) {
  const turn = hueTurn(theme);
  const m = darkMuted(turn);
  const own = theme ? {
    accent: theme.dark.norm, fill: scale(theme.dark.norm, 0.8), box: scale(theme.dark.norm, 0.422),
    boxHover: scale(theme.dark.norm, 0.495), check: theme.dark.major2, checkHover: theme.dark.major3
  } : CARBON_ROWS;
  const rows = (fill, box, boxHover, check, checkHover) => ({
    fill, text: SOFT_WHITE, box, 'box-hover': boxHover, border: COLORED_ROW_RING, check, 'check-hover': checkHover,
    mark: SOFT_WHITE
  });
  return {
    mc: {
      norm: m.norm, 'norm-1': m.norm1, 'norm-2': m.norm2, 'norm-3': m.norm3, 'norm-minor-1': m.minor1, 'norm-minor-2': m.minor2,
      primary: m.primary, 'primary-1': m.primary1, 'primary-2': m.primary2, 'primary-3': m.primary3,
      'primary-minor-1': m.primaryMinor1, 'primary-minor-2': m.primaryMinor2,
      link: m.link, 'link-hover': m.linkHover, 'link-active': m.linkActive, ring: rgba(m.norm, 0.35),
      selected: m.norm, 'selected-icon': m.primary, 'cat-fg': m.norm3, 'cat-bg': m.minor1
    },
    mrow: rows(m.rowFill, m.rowBox, m.rowBoxHover, m.norm2, m.norm3),
    sel: rows(own.fill, own.box, own.boxHover, own.check, own.checkHover),
    msel: rows(m.rowFill, m.rowBox, m.rowBoxHover, m.norm2, m.norm3),
    plain: { box: onDarkSurround(own.box), 'box-hover': onDarkSurround(own.boxHover) },
    mplain: { box: onDarkSurround(m.rowBox), 'box-hover': onDarkSurround(m.rowBoxHover) },
    accent: own.accent
  };
}

// Tokens on a light Proton theme: the theme's own colors, and their muted versions.
function lightTokens(t) {
  const set = c => ({
    norm: c(t.norm), 'norm-1': c(t.major1), 'norm-2': c(t.major2), 'norm-3': c(t.major3),
    'norm-minor-1': c(t.minor1), 'norm-minor-2': c(t.minor2),
    primary: c(t.norm), 'primary-1': c(t.major1), 'primary-2': c(t.major2), 'primary-3': c(t.major3),
    'primary-minor-1': c(t.minor1), 'primary-minor-2': c(t.minor2),
    link: c(t.norm), 'link-hover': c(t.major1), 'link-active': c(t.major2), ring: rgba(c(t.norm), t.ring),
    selected: c(t.selected), 'selected-icon': c(t.selectedIcon), 'cat-fg': c(t.norm), 'cat-bg': c(t.minor1)
  });
  // Unread rows get a light tint with the theme's text. Checked rows keep a strong fill with a light box.
  const rows = c => ({
    fill: c(t.minor1), text: 'var(--text-norm)', box: '#ffffff', 'box-hover': c(t.minor2),
    border: rgba(c(t.norm), 0.55), check: c(t.norm), 'check-hover': c(t.major1), mark: '#ffffff'
  });
  const sel = c => ({
    fill: c(t.selected), text: '#ffffff', box: mix(c(t.selected), '#000000', 0.45), 'box-hover': mix(c(t.selected), '#000000', 0.35),
    border: ringBorder(mix(c(t.selected), '#000000', 0.45), c(t.selected)), check: c(t.minor1), 'check-hover': c(t.minor2),
    mark: c(t.selected)
  });
  const same = c => c;
  return {
    mc: set(mute),
    mrow: rows(mute), sel: sel(same), msel: sel(mute),
    plain: { box: mix(t.minor1, '#ffffff', 0.3), 'box-hover': t.minor1 },
    mplain: { box: mix(mute(t.minor1), '#ffffff', 0.3), 'box-hover': mute(t.minor1) },
    accent: t.norm
  };
}

function filterUrl(theme) {
  return theme && theme.filter ? `url(#pcs-rail-duotone-${theme.filter})` : 'url(#pcs-rail-duotone)';
}
// Light themes in Proton's purple get the light scale. Classic and Legacy draw the rail in their dark sidebar color.
function lightFilterUrl(theme) {
  return theme && theme.filter ? filterUrl(theme) : 'url(#pcs-rail-duotone-light)';
}

/* ---------- CSS output ---------- */

// Muted tokens take the --pcs-tone formula and theme neutrals the --pcs-tone-back formula (tools/tone-formulas.js),
// which turn them by the Hue and Saturation sliders. Unset, the color is the fixed value.
function tone(value) {
  return /^(#|rgba?\()/.test(value) ? toneCss('--pcs-tone', value) : value;
}

function toneBack(value) {
  return /^(#|rgba?\()/.test(value) ? toneCss('--pcs-tone-back', value) : value;
}

// Unread row colors take Hue and Saturation but not the accent Brightness (2.10.0); text takes Text brightness.
function toneRow(value) {
  return /^(#|rgba?\()/.test(value) ? toneCss('--pcs-tone-row', value) : value;
}

function toneText(value) {
  return /^(#|rgba?\()/.test(value) ? toneCss('--pcs-tone-text', value) : value;
}

function block(selector, tokens, filter) {
  const lines = [];
  const group = (prefix, obj, toned) => Object.keys(obj).forEach(k => lines.push(`  --pcs-${prefix}-${k}: ${toned ? toned(obj[k]) : obj[k]};`));
  group('mc', tokens.mc, tone);
  if (tokens.mrow) {
    // Color unread rows always use the muted row colors, with Muted color on or off (2.10.0).
    group('mrow', tokens.mrow, toneRow);
    // Checked rows keep Proton's own fill and text, so only their checkbox tokens are written.
    const box = set => { const { fill, text, ...rest } = set; return rest; };
    group('sel', box(tokens.sel));
    group('msel', box(tokens.msel), tone);
    group('plain', tokens.plain);
    group('mplain', tokens.mplain, toneRow);
  }
  if (tokens.accent) lines.push(`  --pcs-theme-accent: ${tokens.accent};`);
  if (filter) lines.push(`  --pcs-rail-filter: ${filter};`);
  return `${selector} {\n${lines.join('\n')}\n}\n`;
}

function header(name, lines) {
  return ['/*', ` * ${name}`, ...lines.map(l => ` * ${l}`),
    ' * Generated by tools/build-palettes.js. Edit the colors there and run it.',
    ` * Doc: docs/notes/${name}.md`, ' */', ''].join('\n');
}

// Proton nests its mail area (.ui-standard) inside .content.ui-prominent, so a token block written for <html> also
// matches each .ui-standard under it, as Proton's own :root, .ui-standard rules do. Without that, the mail area
// inherits the dark tokens of a light theme's prominent sidebar.
function standard(...conditions) {
  return `:where(${conditions.map(c => `${c}, ${c} .ui-standard`).join(', ')})`;
}

function lightCss() {
  const out = [header('palette-light.css', [
    'Color tokens (--pcs-mc-*, mrow, sel, msel, plain, mplain) on light Proton themes.',
    'Theme rules follow the default rule. palette-prominent.css loads next, then palette-dark.css, which replaces',
    'them on dark backgrounds.',
    'The popup sets data-pcs-preview and the same attributes on its theme previews.',
    'Globals: none. Proton sets data-theme-name on <html>.'])];
  out.push('/* Default: Proton (also used before Proton names its theme). */');
  out.push(block(':where(:root, .ui-standard, [data-pcs-preview])', lightTokens(THEMES.Proton.light), lightFilterUrl()));
  ['Snow', 'Classic', 'Legacy', 'Ivory'].forEach(name => {
    out.push(block(standard(`[data-theme-name="${name}"]`), lightTokens(THEMES[name].light), lightFilterUrl(THEMES[name])));
  });
  return out.join('\n');
}

function lightProminentCss() {
  const out = [header('palette-prominent.css', [
    'Color tokens (--pcs-mc-*) of the sidebars Proton draws dark inside a light theme (.ui-prominent).',
    'The app rail carries .ui-prominent too. Loads after palette-light.css and before palette-dark.css.',
    'Globals: none. Proton sets data-theme-name on <html>.'])];
  Object.keys(THEMES).filter(name => THEMES[name].prominent).forEach(name => {
    const dark = darkTokens(THEMES[name].dark && THEMES[name]);
    out.push(block(`:where([data-theme-name="${name}"] .ui-prominent)`, { mc: dark.mc, accent: dark.accent },
      filterUrl(THEMES[name].filter && THEMES[name])));
  });
  return out.join('\n');
}

function darkCss() {
  const out = [header('palette-dark.css', [
    'Color tokens on dark backgrounds: dark Proton themes, and any theme with the Dark or Darker card.',
    'Loads after palette-light.css and palette-prominent.css. Same names as there. Carbon values are the approved',
    'muted palette.',
    'Globals: none. Proton sets data-theme-mode and data-theme-name, content/page-flags.js sets data-pcs-theme.'])];
  out.push('/* Proton\'s purple: Carbon, and Proton, Snow and Ivory with Dark or Darker. */');
  out.push(block(standard('[data-theme-mode="dark"]', '[data-pcs-theme]'), darkTokens(), filterUrl()));
  ['Monokai', 'Ebony'].forEach(name => {
    out.push(block(standard(`[data-theme-name="${name}"]`), darkTokens(THEMES[name]), filterUrl(THEMES[name])));
  });
  ['Classic', 'Legacy'].forEach(name => {
    out.push(block(standard(`[data-theme-name="${name}"][data-pcs-theme]`), darkTokens(THEMES[name]), filterUrl(THEMES[name])));
  });
  return out.join('\n');
}

function prominentCss() {
  const out = [header('muted-prominent.css', [
    'Muted color for the saturated sidebars of Proton\'s Proton and Classic themes (their .ui-prominent area)',
    'while the Default theme card is chosen. Saturation capped at 30% at the same luminance.',
    'Globals: none. The attributes are set by Proton and content/page-flags.js.'])];
  Object.keys(PROMINENT_NEUTRALS).forEach(name => {
    const vars = PROMINENT_NEUTRALS[name];
    const lines = Object.keys(vars).map(k => {
      const v = vars[k];
      const value = Array.isArray(v) ? rgba(mute(v[0]), v[1]) : mute(v);
      return `  --${k}: ${/^text-(norm|weak|hint|disabled)$/.test(k) ? toneText(value) : toneBack(value)} !important;`;
    });
    // Conditions inside :where keep this at one class of specificity, so muted-text.css wins for text.
    out.push(`:where([data-pcs-muted-color][data-theme-name="${name}"]:not([data-pcs-theme])) .ui-prominent {\n${lines.join('\n')}\n}\n`);
  });
  return out.join('\n');
}

function duotoneJs() {
  const ids = [['', 0, CARBON_DUOTONE], ['light', 0, LIGHT_DUOTONE]].concat(Object.keys(THEMES).filter(n => THEMES[n].filter)
    .map(n => [THEMES[n].filter, hueTurn(THEMES[n]), CARBON_DUOTONE]));
  const filters = ids.map(([id, turn, scale]) => {
    const table = scale.map(c => rgbOf(rotate(c, turn)).map(v => +(v / 255).toFixed(3)));
    const values = i => table.map(rgb => rgb[i]).join(' ');
    return `  '<filter id="pcs-rail-duotone${id ? '-' + id : ''}" color-interpolation-filters="sRGB">' +\n` +
      `    '<feColorMatrix type="matrix" values="0.2126 0.7152 0.0722 0 0 0.2126 0.7152 0.0722 0 0 0.2126 0.7152 0.0722 0 0 0 0 0 1 0"/>' +\n` +
      `    '<feComponentTransfer><feFuncR type="table" tableValues="${values(0)}"/>' +\n` +
      `    '<feFuncG type="table" tableValues="${values(1)}"/>' +\n` +
      `    '<feFuncB type="table" tableValues="${values(2)}"/>' +\n` +
      `    '</feComponentTransfer></filter>'`;
  });
  return ['/*', ' * Duotone filters for muted rail icons, one per Proton theme color.',
    ' * Each maps icon luminance onto a six-step muted scale in that color, with a lighter scale for light rails.',
    ' * palette-*.css picks one per theme.',
    ' * Generated by tools/build-palettes.js. Edit the colors there and run it.',
    ' * Globals: PCS.RAIL_DUOTONE_FILTERS.', ' * Doc: docs/notes/content/rail-duotone.js.md', ' */', '',
    'globalThis.PCS = globalThis.PCS || {};', '',
    'PCS.RAIL_DUOTONE_FILTERS =', filters.join(' +\n') + ';', ''].join('\n');
}

const outputs = {
  'palette-light.css': lightCss(),
  'palette-prominent.css': lightProminentCss(),
  'palette-dark.css': darkCss(),
  'muted-prominent.css': prominentCss(),
  'content/rail-duotone.js': duotoneJs()
};
Object.keys(outputs).forEach(file => {
  fs.writeFileSync(path.join(EXT_ROOT, file), outputs[file]);
  console.log(`build-palettes: wrote ${file} (${Buffer.byteLength(outputs[file])} bytes)`);
});
