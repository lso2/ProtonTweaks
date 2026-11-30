/*
 * Duotone filters for the per-app Monokai rail icon colors (Monokai Two tone palette or Monokai Side Rail icons).
 * Same six-step luminance scale as content/rail-duotone.js, in Monokai green, blue, pink, purple, an orange, the
 * Monokai Two tone teal and a muted violet.
 * rail-monokai.css assigns them to rail items. content/app-rail.js adds them to the rail's defs.
 * Globals: PCS.RAIL_MONOKAI_FILTERS.
 * Doc: docs/notes/content/rail-monokai.js.md
 */

globalThis.PCS = globalThis.PCS || {};

PCS.RAIL_MONOKAI_FILTERS =
  '<filter id="pcs-rail-monokai-green" color-interpolation-filters="sRGB">' +
    '<feColorMatrix type="matrix" values="0.2126 0.7152 0.0722 0 0 0.2126 0.7152 0.0722 0 0 0.2126 0.7152 0.0722 0 0 0 0 0 1 0"/>' +
    '<feComponentTransfer><feFuncR type="table" tableValues="0.063 0.199 0.433 0.602 0.806 1"/>' +
    '<feFuncG type="table" tableValues="0.096 0.289 0.607 0.834 0.944 1"/>' +
    '<feFuncB type="table" tableValues="0.014 0.009 0.014 0.066 0.622 1"/>' +
    '</feComponentTransfer></filter>' +
  '<filter id="pcs-rail-monokai-blue" color-interpolation-filters="sRGB">' +
    '<feColorMatrix type="matrix" values="0.2126 0.7152 0.0722 0 0 0.2126 0.7152 0.0722 0 0 0.2126 0.7152 0.0722 0 0 0 0 0 1 0"/>' +
    '<feComponentTransfer><feFuncR type="table" tableValues="0.034 0.068 0.2 0.344 0.7 1"/>' +
    '<feFuncG type="table" tableValues="0.094 0.281 0.586 0.8 0.921 1"/>' +
    '<feFuncB type="table" tableValues="0.106 0.319 0.655 0.885 0.967 1"/>' +
    '</feComponentTransfer></filter>' +
  '<filter id="pcs-rail-monokai-pink" color-interpolation-filters="sRGB">' +
    '<feColorMatrix type="matrix" values="0.2126 0.7152 0.0722 0 0 0.2126 0.7152 0.0722 0 0 0.2126 0.7152 0.0722 0 0 0 0 0 1 0"/>' +
    '<feComponentTransfer><feFuncR type="table" tableValues="0.13 0.361 0.712 0.944 0.999 1"/>' +
    '<feFuncG type="table" tableValues="0.055 0.131 0.289 0.424 0.735 1"/>' +
    '<feFuncB type="table" tableValues="0.096 0.267 0.539 0.726 0.871 1"/>' +
    '</feComponentTransfer></filter>' +
  '<filter id="pcs-rail-monokai-purple" color-interpolation-filters="sRGB">' +
    '<feColorMatrix type="matrix" values="0.2126 0.7152 0.0722 0 0 0.2126 0.7152 0.0722 0 0 0.2126 0.7152 0.0722 0 0 0 0 0 1 0"/>' +
    '<feComponentTransfer><feFuncR type="table" tableValues="0.092 0.239 0.473 0.634 0.816 1"/>' +
    '<feFuncG type="table" tableValues="0.068 0.159 0.325 0.456 0.739 1"/>' +
    '<feFuncB type="table" tableValues="0.14 0.377 0.724 0.946 0.999 1"/>' +
    '</feComponentTransfer></filter>' +
  '<filter id="pcs-rail-monokai-orange" color-interpolation-filters="sRGB">' +
    '<feColorMatrix type="matrix" values="0.2126 0.7152 0.0722 0 0 0.2126 0.7152 0.0722 0 0 0.2126 0.7152 0.0722 0 0 0 0 0 1 0"/>' +
    '<feComponentTransfer><feFuncR type="table" tableValues="0.124 0.306 0.574 0.749 0.906 1"/>' +
    '<feFuncG type="table" tableValues="0.068 0.143 0.277 0.384 0.69 1"/>' +
    '<feFuncB type="table" tableValues="0.038 0.041 0.083 0.157 0.576 1"/>' +
    '</feComponentTransfer></filter>' +
  '<filter id="pcs-rail-monokai-teal" color-interpolation-filters="sRGB">' +
    '<feColorMatrix type="matrix" values="0.2126 0.7152 0.0722 0 0 0.2126 0.7152 0.0722 0 0 0.2126 0.7152 0.0722 0 0 0 0 0 1 0"/>' +
    '<feComponentTransfer><feFuncR type="table" tableValues="0.027 0 0 0 0.412 1"/>' +
    '<feFuncG type="table" tableValues="0.094 0.2 0.361 0.471 0.694 1"/>' +
    '<feFuncB type="table" tableValues="0.11 0.239 0.427 0.557 0.753 1"/>' +
    '</feComponentTransfer></filter>' +
  '<filter id="pcs-rail-monokai-violet" color-interpolation-filters="sRGB">' +
    '<feColorMatrix type="matrix" values="0.2126 0.7152 0.0722 0 0 0.2126 0.7152 0.0722 0 0 0.2126 0.7152 0.0722 0 0 0 0 0 1 0"/>' +
    '<feComponentTransfer><feFuncR type="table" tableValues="0.09 0.19 0.345 0.45 0.672 1"/>' +
    '<feFuncG type="table" tableValues="0.074 0.141 0.255 0.341 0.606 1"/>' +
    '<feFuncB type="table" tableValues="0.117 0.266 0.479 0.615 0.792 1"/>' +
    '</feComponentTransfer></filter>';
