/*
 * Project checker for the Proton Tweaks extension.
 * Compares every file under extension/ against the load lists in manifest.json, popup.html and settings.html, and checks
 * file size, header doc pointers, orphaned docs, stray files and the tone formulas (tools/check-tones.js).
 * Run with: node extension/tools/check-project.js
 * Globals: none (Node script).
 * Doc: docs/notes/tools/check-project.js.md
 */

const fs = require('fs');
const path = require('path');
const { checkTones } = require('./check-tones');

// extension/ is loaded by Chrome. docs/ sits next to it in the project folder.
const EXT_ROOT = path.resolve(__dirname, '..');
const PROJECT_ROOT = path.resolve(EXT_ROOT, '..');
const DOCS_DIR = 'docs/notes';
const MAX_BYTES = 30 * 1024;
const DEV_TOOLS = ['tools/check-project.js', 'tools/build-palettes.js',
  // The tone formulas and their check (docs/notes/tools/tone-formulas.js.md).
  'tools/tone-formulas.js', 'tools/check-tones.js',
  // Store screenshots, promo images and demo video (docs/store-media/README.md).
  'tools/store/brand-mark.js', 'tools/store/capture-skeleton.js', 'tools/store/compose.js', 'tools/store/demo-browser.js',
  'tools/store/demo-content.js', 'tools/store/demo-mailbox.js', 'tools/store/promo-images.js', 'tools/store/screen-input.js',
  'tools/store/store-screens.js', 'tools/store/store-video.js', 'tools/store/video-cards.js', 'tools/store/video-edit.js'];
// Shipped with the extension and read by people, not by Chrome.
const PROJECT_FILES = ['LICENSE'];
// GitHub repository files, left out of the store package (docs/store-media/README.md): the README, its changelog and
// the README images.
const REPO_FILES = ['README.md', 'CHANGELOG.md', 'screens/banner.png', 'screens/walkthrough-banner.png',
  'screens/01-inbox.png', 'screens/02-theme.png', 'screens/03-folders.png', 'screens/04-settings-panel.png',
  'screens/05-side-rail.png'];
const IGNORED_DIRS = ['.bak', '.complete', '.run', '_scripts', '.not__current', '.git', 'node_modules', '_to_delete', 'Claude outputs'];
const HEADER_TYPES = ['.js', '.css', '.html'];
const issues = [];

function walk(root, dir, out) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (IGNORED_DIRS.includes(entry.name) || /backup/i.test(entry.name)) continue;
      walk(root, full, out);
    } else {
      out.push(path.relative(root, full).split(path.sep).join('/'));
    }
  }
  return out;
}

const manifest = JSON.parse(fs.readFileSync(path.join(EXT_ROOT, 'manifest.json'), 'utf8'));
const loaded = new Map();
function addLoad(file, source) {
  if (!loaded.has(file)) loaded.set(file, source);
}

addLoad('manifest.json', 'root');
(manifest.content_scripts || []).forEach(cs => {
  (cs.css || []).forEach(f => addLoad(f, 'manifest content_scripts css'));
  (cs.js || []).forEach(f => addLoad(f, 'manifest content_scripts js'));
});
Object.values(manifest.icons || {}).forEach(f => addLoad(f, 'manifest icons'));
const action = manifest.action || {};
Object.values(action.default_icon || {}).forEach(f => addLoad(f, 'manifest action icon'));

// The popup and the settings page, with the scripts, styles and icons each one loads.
const pages = [[action.default_popup, 'manifest action popup'], [(manifest.options_ui || {}).page, 'manifest options_ui']];
pages.filter(([page]) => page).forEach(([page, source]) => {
  addLoad(page, source);
  const html = fs.readFileSync(path.join(EXT_ROOT, page), 'utf8');
  for (const m of html.matchAll(/<script[^>]*\ssrc="([^"]+)"/g)) addLoad(m[1], page + ' script');
  for (const m of html.matchAll(/<link[^>]*\shref="([^"]+)"/g)) addLoad(m[1], page + ' link');
});
DEV_TOOLS.forEach(f => addLoad(f, 'dev tool'));
PROJECT_FILES.forEach(f => addLoad(f, 'project file'));
REPO_FILES.forEach(f => addLoad(f, 'repository file'));

const sources = walk(EXT_ROOT, EXT_ROOT, []);
const docsRoot = path.join(PROJECT_ROOT, DOCS_DIR);
const docs = fs.existsSync(docsRoot) ? walk(docsRoot, docsRoot, []).filter(f => f.endsWith('.md')) : [];

// Files in the project folder outside extension/ and docs/. Store packages (proton-tweaks-<version>.zip) are placed at
// its top level (docs/store-media/README.md).
const PACKAGE = /^proton-tweaks-[\w.-]+\.zip$/;
const extName = path.basename(EXT_ROOT);
walk(PROJECT_ROOT, PROJECT_ROOT, [])
  .filter(f => !f.startsWith(extName + '/') && !f.startsWith('docs/') && !PACKAGE.test(f))
  .forEach(f => issues.push(`stray: ${f} is in the project folder outside ${extName}/ and docs/`));

sources.forEach(f => {
  if (!loaded.has(f)) issues.push(`unlisted: ${extName}/${f} is on disk and nothing loads it`);
});
loaded.forEach((source, f) => {
  if (!fs.existsSync(path.join(EXT_ROOT, f))) issues.push(`missing: ${extName}/${f} is listed in ${source} and not on disk`);
});

sources.forEach(f => {
  const size = fs.statSync(path.join(EXT_ROOT, f)).size;
  // The 30 KB limit applies to text files. Images are exempt.
  if (!f.endsWith('.png') && size > MAX_BYTES) issues.push(`size: ${extName}/${f} is ${size} bytes, over ${MAX_BYTES}`);
  const docPath = `${DOCS_DIR}/${f}.md`;
  if (HEADER_TYPES.includes(path.extname(f))) {
    const head = fs.readFileSync(path.join(EXT_ROOT, f), 'utf8').split('\n').slice(0, 12).join('\n');
    if (!head.includes(`Doc: ${docPath}`)) issues.push(`header: ${extName}/${f} has no "Doc: ${docPath}" line in its first 12 lines`);
  }
  if (f.endsWith('.png')) return;
  if (!fs.existsSync(path.join(PROJECT_ROOT, docPath))) issues.push(`doc: ${docPath} does not exist for ${extName}/${f}`);
});

docs.forEach(d => {
  const source = d.slice(0, -'.md'.length);
  if (!fs.existsSync(path.join(EXT_ROOT, source))) issues.push(`orphan doc: ${DOCS_DIR}/${d} has no source file ${extName}/${source}`);
});

checkTones(EXT_ROOT).forEach(line => issues.push(`tone: ${line}`));

issues.forEach(line => console.log('check-project: ' + line));
console.log(`check-project: ${sources.length} source files, ${docs.length} docs, ${loaded.size} load entries, ${issues.length} issues`);
process.exitCode = issues.length ? 1 : 0;
