/*
 * Chromium with the demo mailbox, shared by the store screenshot and video scripts.
 * Serves the captured Proton Mail page (tools/store/capture-skeleton.js) at mail.proton.me with the made-up content filled
 * in by tools/store/demo-mailbox.js, with or without Proton Tweaks loaded, and Inter fonts in place of Proton's font files.
 * Globals: none (Node module: launchDemo, setSettings, openPopup).
 * Doc: docs/notes/tools/store/demo-browser.js.md
 */

const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const STORE = __dirname;
const EXTENSION = path.join(STORE, '..', '..');
const INTER_STATIC = '/usr/share/fonts/opentype/inter/Inter-';
const DEMO_URL = 'https://mail.proton.me/u/0/inbox';

// skeleton: path of the captured page. fonts: folder of @fontsource-variable/inter's woff2 files.
function routeMail(context, { skeleton, fonts, density }) {
  const page = fs.readFileSync(skeleton, 'utf8').replace('</body>',
    '<script>window.PCS_DEMO_DENSITY = ' + JSON.stringify(density || 'comfortable') + ';</script>' +
    '<script src="/demo/demo-content.js"></script><script src="/demo/demo-mailbox.js"></script></body>');
  // Icons Proton's applications menu draws from SVG files (Lumo), captured as { path: markup }.
  const images = JSON.parse((page.match(/<script type="application\/json" id="demo-app-images">([^<]*)<\/script>/) || [])[1] || '{}');
  return context.route('https://mail.proton.me/**', route => {
    const url = new URL(route.request().url());
    const file = url.pathname;
    if (images[file]) return route.fulfill({ status: 200, contentType: 'image/svg+xml', body: images[file] });
    if (file.startsWith('/demo/')) return route.fulfill({ path: path.join(STORE, path.basename(file)), contentType: 'text/javascript' });
    if (file.startsWith('/assets/static/InterVariable-Italic')) return route.fulfill({ path: path.join(fonts, 'inter-latin-wght-italic.woff2'), contentType: 'font/woff2' });
    if (file.startsWith('/assets/static/InterVariable')) return route.fulfill({ path: path.join(fonts, 'inter-latin-wght-normal.woff2'), contentType: 'font/woff2' });
    const weight = file.match(/^\/assets\/static\/Inter-(\w+)\./);
    if (weight) return route.fulfill({ path: INTER_STATIC + weight[1] + '.otf', contentType: 'font/otf' });
    if (file.startsWith('/assets/') || file.startsWith('/api/')) return route.fulfill({ status: 404, body: '' });
    return route.fulfill({ status: 200, contentType: 'text/html', body: page });
  });
}

async function extensionId(context) {
  const page = await context.newPage();
  await page.goto('chrome://extensions/');
  const id = await page.evaluate(() => document.querySelector('extensions-manager').shadowRoot
    .querySelector('extensions-item-list').shadowRoot.querySelector('extensions-item').id);
  await page.close();
  return id;
}

// options: { extension, headless, viewport, scale, args, ignoreDefaultArgs, profile, skeleton, fonts, density }
async function launchDemo(options) {
  const args = ['--force-dark-mode', '--hide-crash-restore-bubble', '--no-first-run', '--no-default-browser-check'].concat(options.args || []);
  if (options.extension) args.push('--disable-extensions-except=' + EXTENSION, '--load-extension=' + EXTENSION);
  const context = await chromium.launchPersistentContext(options.profile || fs.mkdtempSync('/tmp/pcs-demo-'), {
    headless: options.headless !== false, channel: 'chromium', colorScheme: 'dark', args,
    ignoreDefaultArgs: options.ignoreDefaultArgs,
    viewport: options.viewport === null ? null : (options.viewport || { width: 1280, height: 800 }),
    deviceScaleFactor: options.viewport === null ? undefined : (options.scale || 1)
  });
  await routeMail(context, options);
  const id = options.extension ? await extensionId(context) : null;
  const page = context.pages()[0] || await context.newPage();
  return { context, page, id, url: DEMO_URL };
}

// Replaces Proton Tweaks' stored settings (chrome.storage.local) through its popup page.
async function setSettings(demo, settings, extra) {
  const popup = await demo.context.newPage();
  await popup.goto('chrome-extension://' + demo.id + '/popup.html');
  await popup.evaluate(([s, e]) => chrome.storage.local.set(Object.assign({ pcsSettings: s }, e || {})), [settings, extra]);
  await popup.close();
}

// The popup page at the toolbar popup's width, ready for a screenshot or clicks.
async function openPopup(demo, height) {
  const popup = await demo.context.newPage();
  await popup.setViewportSize({ width: 320, height: height || 600 });
  await popup.goto('chrome-extension://' + demo.id + '/popup.html');
  await popup.waitForTimeout(300);
  return popup;
}

module.exports = { launchDemo, setSettings, openPopup, DEMO_URL };
