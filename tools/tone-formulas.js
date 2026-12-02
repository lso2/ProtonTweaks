/*
 * Tone formulas for Proton Tweaks.
 * The Theme tab's 5 color formulas as CSS text. In each, a color's OKLab a and b are rotated by a hue and scaled by a
 * Saturation factor, from the cosine and sine values set by content/page-flags.js and the popup (shared/tone-math.js).
 * The extension's CSS and content/theme-tone.js have them written out in full. tools/build-palettes.js writes the
 * palettes from here, and tools/check-tones.js checks every written-out copy against them.
 * Globals: none (Node module: TONE_FORMULAS, toneCss).
 * Doc: docs/notes/tools/tone-formulas.js.md
 */

'use strict';

// Each formula as the CSS text before and after the color it tones. With the tone variables unset, the color is
// unchanged. With hundreds of copies in the palette files, the text has no optional spaces.
const TONE_FORMULAS = {
  // Accents. In OKLab the hue of near-grey colors is preserved. In Chrome the OKLCH hue of a near-grey color is
  // missing, and a hue shift there is lost. Lightness shifts (--pcs-tl, --pcs-bl) are clamped between 0 and 1.
  '--pcs-tone': ['oklab(from ',
    ' clamp(0,l + var(--pcs-tl,0),1) calc(a*var(--pcs-tc,1) - b*var(--pcs-ts,0))' +
    ' calc(a*var(--pcs-ts,0) + b*var(--pcs-tc,1)))'],
  // Unread rows have their own Hue and Saturation, equal to the accent's on Auto. Their strength is set by the
  // Unread mail rows Brightness alone.
  '--pcs-tone-row': ['oklab(from ',
    ' l calc(a*var(--pcs-rc,1) - b*var(--pcs-rs,0)) calc(a*var(--pcs-rs,0) + b*var(--pcs-rc,1)))'],
  // Proton's logo: the accent turn by the icon hue. With Two tone on, the icon hue is offset from the main hue. The
  // rail icons have the same turn in content/rail-tone.js.
  '--pcs-tone-icon': ['oklab(from ',
    ' clamp(0,l + var(--pcs-tl,0),1) calc(a*var(--pcs-ic,1) - b*var(--pcs-is,0))' +
    ' calc(a*var(--pcs-is,0) + b*var(--pcs-ic,1)))'],
  // Theme neutrals: backgrounds, borders and fields.
  '--pcs-tone-back': ['oklab(from ',
    ' clamp(0,l + var(--pcs-bl,0),1) calc(a*var(--pcs-bc,1) - b*var(--pcs-bs,0))' +
    ' calc(a*var(--pcs-bs,0) + b*var(--pcs-bc,1)))'],
  // Text has the background hue, mixed toward the background behind it (dimmer, at most 55% of the way, for
  // readability) or toward black or white, whichever is farther from that background (brighter).
  '--pcs-tone-text': ['color-mix(in oklab,color-mix(in oklab,oklab(from ',
    ' l calc(a*var(--pcs-bc,1) - b*var(--pcs-bs,0)) calc(a*var(--pcs-bs,0) + b*var(--pcs-bc,1))),' +
    'var(--background-norm) var(--pcs-tx-dim,0%)),' +
    'oklch(from var(--background-norm) clamp(0,(0.6 - l)*1000,1) 0 0) var(--pcs-tx-up,0%))']
};

// The CSS of one formula applied to color, such as toneCss('--pcs-tone-back', '#1b1340').
function toneCss(name, color) {
  const [before, after] = TONE_FORMULAS[name];
  return before + color + after;
}

module.exports = { TONE_FORMULAS, toneCss };
