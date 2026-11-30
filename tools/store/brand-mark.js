/*
 * The Proton Tweaks droplet as SVG markup for the store images and video cards, at any size.
 * Redrawn on the 128-unit grid of extension/icons/icon-128.png with its colors (docs/notes/manifest.json.md).
 * Globals: none (Node module: brandMark).
 * Doc: docs/notes/tools/store/brand-mark.js.md
 */

// A circle of radius 42 centered at (64, 82), with tangent lines up to the tip at (64, 10).
const BODY = 'M64 10 L98.1 57.5 A42 42 0 1 1 29.9 57.5 Z';
const RIGHT = 'M64 10 L98.1 57.5 A42 42 0 0 1 64 124 Z';
const HIGHLIGHT = 'M44.5 83.5 C44.5 93 50 101 59 104';

function brandMark(size) {
  return '<svg xmlns="http://www.w3.org/2000/svg" width="' + size + '" height="' + size + '" viewBox="0 0 128 128">' +
    '<defs><linearGradient id="pt-body" x1="0.2" y1="0" x2="0.8" y2="1">' +
    '<stop offset="0" stop-color="#9a8fd0"/><stop offset="1" stop-color="#6959a6"/></linearGradient>' +
    '<linearGradient id="pt-right" x1="0" y1="0" x2="0" y2="1">' +
    '<stop offset="0" stop-color="#d8d3ef"/><stop offset="1" stop-color="#a59cd0"/></linearGradient></defs>' +
    '<path d="' + BODY + '" fill="url(#pt-body)"/>' +
    '<path d="' + RIGHT + '" fill="url(#pt-right)" opacity="0.6"/>' +
    '<path d="' + HIGHLIGHT + '" fill="none" stroke="#fff" stroke-width="6.5" stroke-linecap="round"/></svg>';
}

module.exports = { brandMark };
