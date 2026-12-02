/*
 * Tone values for the color settings: accent Hue, Saturation and Brightness, Two tone, unread row Hue and Saturation,
 * background Hue, Saturation and Brightness, text brightness, and the Side Rail Solid color. Turns them into the CSS
 * variables the tone formulas read (tools/tone-formulas.js), and repeats the accent turn in JavaScript for colors CSS
 * cannot reach (the rail icons' filter in content/rail-tone.js).
 * Globals: PCS.TWO_TONE_TURN, PCS.MONOKAI_ICON_TURN, PCS.themeTone, PCS.toneVars, PCS.toneHex.
 * Doc: docs/notes/shared/tone-math.js.md
 */

globalThis.PCS = globalThis.PCS || {};

(function () {
  // Degrees between the main hue and the icons' hue with Two tone on.
  PCS.TWO_TONE_TURN = 50;
  // Monokai palette: the icons' turn from the muted purple (OKLab hue 291) to Monokai's cyan #66d9ef (hue 212).
  PCS.MONOKAI_ICON_TURN = -80;
  // Saturation 33 is the muted palette's own chroma (factor 1), 79 Proton's own (#6d4aff).
  const SATURATION_STEP = 0.03;
  // Proton's logo starts at Proton's own chroma, so its factor is the accent's divided by this one, which keeps the
  // logo at the accents' chroma and inside the sRGB range the accents stay in.
  const PROTON_FACTOR = 2.37;
  // OKLab lightness change at Brightness 0 or 100. The accent needs room for light hues such as yellow.
  const ACCENT_SHIFT = 0.4;
  const BACKGROUND_SHIFT = 0.12;
  // Text brightness 0 mixes text 55% of the way into its background, 100 mixes it 60% toward black or white.
  const TEXT_DIM = 55;
  const TEXT_UP = 60;

  // custom: the accent differs from the palette (data-pcs-custom-color). neutral: backgrounds or text differ.
  // A custom color uses the muted tokens as its base, so Muted color decides the chroma only while Saturation is Auto.
  PCS.themeTone = function (s) {
    const custom = s.themeHue !== 0 || s.themeSaturation !== null || s.accentBrightness !== 50 || s.twoTone;
    const factor = s.themeSaturation !== null ? s.themeSaturation * SATURATION_STEP
      : (custom && !s.mutedColor ? PROTON_FACTOR : null);
    // Monokai's icons stay at the muted chroma: its cyan at the rail icons' lightness leaves sRGB above that.
    const monokai = s.twoTone && s.twoTonePalette === 'monokai';
    const iconFactor = monokai ? 1 : factor;
    const logoFactor = (iconFactor !== null ? iconFactor : 1) / PROTON_FACTOR;
    const rowHue = s.rowHue !== null ? s.rowHue : s.themeHue;
    const rowFactor = s.rowSaturation !== null ? s.rowSaturation * SATURATION_STEP : factor;
    const rowSet = s.rowHue !== null || s.rowSaturation !== null;
    const bgHue = s.bgHue !== null ? s.bgHue : s.themeHue;
    const bgSaturation = s.bgSaturation !== null ? s.bgSaturation : s.themeSaturation;
    const backFactor = bgSaturation !== null ? bgSaturation * SATURATION_STEP : null;
    const bgShift = (s.bgBrightness - 50) / 50 * BACKGROUND_SHIFT;
    const text = s.textBrightness - 50;
    const neutral = bgHue !== 0 || backFactor !== null || bgShift !== 0 || text !== 0;
    const accentShift = (s.accentBrightness - 50) / 50 * ACCENT_SHIFT;
    const iconHue = !s.twoTone ? s.themeHue : s.twoTonePalette === 'monokai' ? PCS.MONOKAI_ICON_TURN : s.themeHue + PCS.TWO_TONE_TURN;
    // Side Rail Solid sliders: any of the three set gives the rail its own color (content/rail-tone.js), with Auto Hue
    // and Saturation from the Color sliders. Otherwise the rail takes the icon color.
    const railSet = s.railIconColors === 'solid' && (s.railHue !== null || s.railSaturation !== null || s.railBrightness !== 50);
    const railHue = !railSet ? iconHue : s.railHue !== null ? s.railHue : s.themeHue;
    const railFactor = !railSet ? iconFactor : s.railSaturation !== null ? s.railSaturation * SATURATION_STEP : factor;
    const railShift = !railSet ? accentShift : (s.railBrightness - 50) / 50 * ACCENT_SHIFT;
    return {
      custom, neutral, hue: s.themeHue, factor, iconFactor, logoFactor, accentShift,
      iconHue, railSet, railHue, railFactor, railShift, rowHue, rowFactor, rowSet, bgHue, backFactor, bgShift,
      textDim: text < 0 ? -text / 50 * TEXT_DIM : 0, textUp: text > 0 ? text / 50 * TEXT_UP : 0
    };
  };

  // The custom properties the tone formulas read, from PCS.themeTone. An empty string means unset (no change).
  // --pcs-tc/ts accent turn, --pcs-ic/is logo turn by the icon hue, --pcs-rc/rs unread row turn, --pcs-bc/bs background
  // turn: cosine and sine of the hue times the Saturation factor. --pcs-tl and --pcs-bl lightness shifts, --pcs-tx-dim and --pcs-tx-up text mixes.
  PCS.toneVars = function (tone) {
    const out = {};
    const turn = (prefix, hue, factor, on) => {
      const rad = hue * Math.PI / 180;
      const k = factor !== null ? factor : 1;
      out[`--pcs-${prefix}c`] = on ? (Math.cos(rad) * k).toFixed(4) : '';
      out[`--pcs-${prefix}s`] = on ? (Math.sin(rad) * k).toFixed(4) : '';
    };
    turn('t', tone.hue, tone.factor, tone.custom);
    turn('i', tone.iconHue, tone.logoFactor, tone.custom);
    turn('r', tone.rowHue, tone.rowFactor, tone.custom || tone.rowSet);
    turn('b', tone.bgHue, tone.backFactor, tone.custom || tone.neutral);
    out['--pcs-tl'] = tone.accentShift ? tone.accentShift.toFixed(4) : '';
    out['--pcs-bl'] = tone.bgShift ? tone.bgShift.toFixed(4) : '';
    out['--pcs-tx-dim'] = tone.textDim ? tone.textDim.toFixed(1) + '%' : '';
    out['--pcs-tx-up'] = tone.textUp ? tone.textUp.toFixed(1) + '%' : '';
    return out;
  };

  // sRGB and OKLab (Björn Ottosson's matrices), the space Chrome uses for oklab(from ...).
  const toLinear = c => (c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
  const toGamma = c => (c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.055);

  function hexToOklab(hex) {
    const n = parseInt(hex.slice(1), 16);
    const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map(v => toLinear(v / 255));
    const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
    const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
    const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
    return [0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s,
      1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s,
      0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s];
  }

  function oklabToHex([L, A, B]) {
    const l = Math.pow(L + 0.3963377774 * A + 0.2158037573 * B, 3);
    const m = Math.pow(L - 0.1055613458 * A - 0.0638541728 * B, 3);
    const s = Math.pow(L - 0.0894841775 * A - 1.2914855480 * B, 3);
    const rgb = [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
      -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
      -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s];
    return '#' + rgb.map(c => Math.round(Math.max(0, Math.min(1, toGamma(Math.max(0, c)))) * 255)
      .toString(16).padStart(2, '0')).join('');
  }

  // The --pcs-tone formula's turn of a #rrggbb color: a and b rotated by cos and sin (already scaled by the Saturation
  // factor), lightness shifted and kept between 0 and 1. Out-of-gamut results are clipped per channel, as Chrome does.
  PCS.toneHex = function (hex, cos, sin, shift) {
    const [L, A, B] = hexToOklab(hex);
    return oklabToHex([Math.max(0, Math.min(1, L + shift)), A * cos - B * sin, A * sin + B * cos]);
  };
})();
