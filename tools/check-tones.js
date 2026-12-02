/*
 * Tone formula check for Proton Tweaks.
 * In the extension's CSS and content/theme-tone.js, each formula of tools/tone-formulas.js is written out in full.
 * The module replaces every exact written-out formula with a marker, then reports each tone variable still read in
 * the text. Such a read is a copy that differs from its formula. tools/check-project.js runs the module.
 * Globals: none (Node module: checkTones, collapseTones).
 * Doc: docs/notes/tools/check-tones.js.md
 */

'use strict';

const fs = require('fs');
const path = require('path');
const { TONE_FORMULAS } = require('./tone-formulas');

const NAMES = Object.keys(TONE_FORMULAS);
// The extension's own variables the formulas read (--pcs-tl, --pcs-tc and the rest).
const TONE_VARS = [...new Set(Object.values(TONE_FORMULAS).join(' ').match(/--pcs-[\w-]+/g))];
const SKIPPED_DIRS = ['tools', 'screens', '.git', '.bak', '.complete', '.run', '_scripts', '.not__current',
  'node_modules', '_to_delete', 'Claude outputs'];

// The index where `after` follows a complete argument that starts at text[start], or -1. The argument ends at the
// first point outside its own parentheses where `after` begins, and must close every parenthesis it opens.
function argumentEnd(text, start, after) {
  let depth = 0;
  for (let i = start; i < text.length; i++) {
    if (depth === 0 && text.startsWith(after, i)) return i;
    if (text[i] === '(') depth++;
    else if (text[i] === ')' && --depth < 0) return -1;
  }
  return -1;
}

// Replaces each written-out formula in text with mark(name, color), innermost first.
function collapseTones(text, mark) {
  for (;;) {
    let found = null;
    for (const name of NAMES) {
      const [before, after] = TONE_FORMULAS[name];
      for (let i = text.lastIndexOf(before); i >= 0; i = i ? text.lastIndexOf(before, i - 1) : -1) {
        const end = argumentEnd(text, i + before.length, after);
        if (end >= 0 && (!found || i > found.at)) {
          found = { at: i, end: end + after.length, name, color: text.slice(i + before.length, end) };
          break;
        }
      }
    }
    if (!found) return text;
    text = text.slice(0, found.at) + mark(found.name, found.color) + text.slice(found.end);
  }
}

// Returns one line per tone variable read outside a written-out formula, for every .css and .js file of extension/.
function checkTones(extRoot) {
  const issues = [];
  (function walk(rel) {
    for (const entry of fs.readdirSync(path.join(extRoot, rel), { withFileTypes: true })) {
      const file = rel ? `${rel}/${entry.name}` : entry.name;
      if (entry.isDirectory()) {
        if (!SKIPPED_DIRS.includes(entry.name) && !/backup/i.test(entry.name)) walk(file);
        continue;
      }
      if (!/\.(css|js)$/.test(file)) continue;
      const rest = collapseTones(fs.readFileSync(path.join(extRoot, file), 'utf8'), name => `[${name}]`);
      rest.split('\n').forEach((line, n) => TONE_VARS.forEach(name => {
        // The exact name: --pcs-ic must not match --pcs-icon-scale.
        if (new RegExp(`var\\(\\s*${name}\\s*[,)]`).test(line)) {
          issues.push(`${file}:${n + 1} reads ${name} outside a tone formula of tools/tone-formulas.js`);
        }
      }));
    }
  })('');
  return issues;
}

module.exports = { checkTones, collapseTones };
