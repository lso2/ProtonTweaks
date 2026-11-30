/*
 * Records the demo video's raw take: a headed dark Chromium on a virtual 1920x1080 screen (Xvfb), Proton Tweaks
 * pinned in the toolbar with its default settings, and a pointer that tours the features through the popup, Proton's
 * settings panel and the settings page. Writes raw.mp4 (ffmpeg x11grab), captions.json ({ text, start, end } in
 * seconds) and clicks.json ({ time, x, y } of every press) for tools/store/video-edit.js.
 * Globals: none (Node script: node store-video.js <skeleton.html> <inter woff2 folder> <out folder>).
 * Doc: docs/notes/tools/store/store-video.js.md
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { spawn, execFileSync } = require('child_process');
const { launchDemo, setSettings } = require('./demo-browser');
const { createInput } = require('./screen-input');

const [skeleton, fonts, outDir] = process.argv.slice(2);
const DISPLAY = ':99';
const SCALE = 1.5;
const PORT = 9335;
// Proton Tweaks' toolbar button with the window at 1280x666 (1920x999 pixels): measured on a screenshot of the screen.
const TOOLBAR_ICON = { x: 1695, y: 95 };

// Chrome names an unpacked extension after its folder's real path.
function extensionId(folder) {
  const hex = crypto.createHash('sha256').update(fs.realpathSync(folder)).digest('hex').slice(0, 32);
  return [...hex].map(c => String.fromCharCode(97 + parseInt(c, 16))).join('');
}

// An item of the open Proton Tweaks select menu in Proton's settings panel.
const menuItem = (page, text) => page.locator('[data-pcs-qs-menu] button').filter({ hasText: new RegExp('^\\s*' + text + '\\s*$') });

// A screen already answering on DISPLAY is reused. A socket file alone can outlive its Xvfb.
async function startScreen() {
  try {
    execFileSync('xdotool', ['getdisplaygeometry'], { env: Object.assign({}, process.env, { DISPLAY }), stdio: 'ignore' });
    return null;
  } catch (err) {
    console.log('store-video: no screen on ' + DISPLAY + ', starting Xvfb');
  }
  const xvfb = spawn('Xvfb', [DISPLAY, '-screen', '0', '1920x1080x24', '-nolisten', 'tcp'], { stdio: 'ignore' });
  await new Promise(resolve => setTimeout(resolve, 800));
  return xvfb;
}

function startRecording(file) {
  const ffmpeg = spawn('ffmpeg', ['-y', '-f', 'x11grab', '-video_size', '1920x1080', '-framerate', '30', '-draw_mouse', '1',
    '-i', DISPLAY + '.0', '-c:v', 'libx264', '-preset', 'ultrafast', '-crf', '14', '-pix_fmt', 'yuv420p', file],
    { stdio: ['pipe', 'ignore', 'ignore'] });
  return { started: Date.now(), stop: () => new Promise(resolve => { ffmpeg.on('close', resolve); ffmpeg.stdin.write('q'); }) };
}

// Spots on the screen where the pointer rests while a change shows, so the eye follows it. Screen pixels with the
// window at 1280x666 and scale 1.5, measured on frames of the 2.12.0 take. dx and dy limit the drift: the rail spot is
// page x 46, right of the rail buttons (x 4 to 44), and the sidebar spot is page x 292, in the padding right of its links,
// so neither hovers a link and Chrome shows no address bubble.
const SPOT = {
  rows: { x: 960, y: 400 },
  sidebar: { x: 438, y: 600, dx: 2, dy: 60 },
  rail: { x: 69, y: 430, dx: 0, dy: 40 },
  header: { x: 760, y: 175 },
  tabs: { x: 700, y: 253 },
  checkboxes: { x: 492, y: 362 },
  panel: { x: 1700, y: 560 }
};
// A caption stays at least this long, enough to read it.
const MIN_CAPTION = 3200;

// The recorded tour. caption(text) starts the next caption once the current one has had MIN_CAPTION.
async function scenes(demo, input, caption) {
  const page = demo.page;
  const { sleep, between } = input;
  const at = selector => input.pagePoint(page, selector);
  const folderLink = name => page.evaluate(n => 'a[href="/u/0/' + PCS_DEMO.folderIds[PCS_DEMO.folders.indexOf(n)] + '"]', name);

  // Waits ms while the pointer glides toward spot and drifts there, so the frame never looks frozen.
  async function hold(ms, spot) {
    const end = Date.now() + ms;
    const dx = spot && spot.dx !== undefined ? spot.dx : 16;
    const dy = spot && spot.dy !== undefined ? spot.dy : 10;
    if (spot) {
      await input.moveTo(spot.x + between(-dx, dx), spot.y + between(-dy, dy), { ms: Math.min(900, Math.max(400, ms * 0.4)), exact: true });
    }
    // Drift stays within dx and dy of the spot, or near where the pointer is when there is no spot.
    const center = spot ? { x: spot.x, y: spot.y } : input.at();
    while (end - Date.now() > 900) {
      await input.moveTo(center.x + between(-dx, dx), center.y + between(-dy, dy), { ms: between(450, 650), exact: true });
      await sleep(between(120, 260));
    }
    const left = end - Date.now();
    if (left > 0) await sleep(left);
  }

  async function openPopup() {
    await input.click(TOOLBAR_ICON);
    await sleep(800);
    return input.popup();
  }

  // Scrolls Proton's settings panel with the wheel until the selector's element is in view.
  async function revealInPanel(selector) {
    for (let tick = 0; tick < 30; tick++) {
      const box = await page.locator(selector).first().boundingBox();
      const height = await page.evaluate(() => innerHeight);
      if (box && box.y + box.height < height - 30) return;
      await input.wheel(true, 1);
      await sleep(between(60, 100));
    }
  }

  // Drags a popup slider to about value, holds on spot while the change shows, and puts it back with its Reset button.
  async function tryRange(popup, id, value, spot) {
    await input.drag(await popup.point('range', id), await popup.point('range', id, value), { ms: 800 });
    await hold(1800, spot);
    await input.click(await popup.point('css', '.pcs-slider-row:has(#' + id + ') .pcs-mini-btn'));
    await hold(700);
  }

  // Types a name in the saved colors field and saves the color in use under it.
  async function saveColor(popup, name) {
    await input.click(await popup.point('id', 'pcs-preset-name'));
    await sleep(250);
    await input.type(name);
    await sleep(350);
    await input.click(await popup.point('button', 'Save', null, '#pcs-theme-presets'));
    await hold(1100);
  }

  // Clicks a popup button or switch, then holds on spot while the change shows.
  async function press(popup, kind, text, scope, ms, spot) {
    await input.click(await popup.point(kind, text, null, scope));
    await hold(ms, spot);
  }

  await sleep(400);
  await caption('Proton Mail with Proton Tweaks');
  await hold(2600, SPOT.rows);
  await caption('Muted colors, More compact rows and Proton apps on the left');
  await hold(1400, SPOT.sidebar);
  await hold(1600, SPOT.rail);

  await caption('Open Proton Tweaks from the toolbar');
  let popup = await openPopup();
  await hold(1400);

  await caption('Pick a New message button: Compose');
  await press(popup, 'tab', 'Sidebar', null, 700);
  await input.moveTo(...Object.values(await popup.point('button', 'Icon', null, '#pcs-compose')));
  await sleep(400);
  await input.click(await popup.point('button', 'Compose', null, '#pcs-compose'));
  await hold(2000, await at('[data-testid="sidebar:compose"]'));

  await caption('Built-in themes recolor all of Proton Mail');
  await press(popup, 'tab', 'Theme', null, 700);
  await press(popup, 'button', 'Starlight', '#pcs-theme-cards', 2000, SPOT.rows);
  await press(popup, 'button', 'Lagoon', '#pcs-theme-cards', 2000, SPOT.rows);
  await caption('Monokai colors each rail app and the popup\'s controls');
  await press(popup, 'button', 'Monokai', '#pcs-theme-cards', 1800, SPOT.rail);
  await hold(1600, await popup.point('range', 'pcs-saturation'));
  await caption('Shadow is gray, and Midnight adds Black brightness');
  await press(popup, 'button', 'Shadow', '#pcs-theme-cards', 1900, SPOT.rows);
  await press(popup, 'button', 'Midnight', '#pcs-theme-cards', 2100, SPOT.rows);
  await press(popup, 'button', 'Default', '#pcs-theme-cards', 1000);

  await caption('Your own color: Hue -65, Saturation 21');
  await popup.setRange('pcs-hue', -65, { ms: 1100 });
  await sleep(300);
  await popup.setRange('pcs-saturation', 21, { ms: 700 });
  await hold(1700, SPOT.rows);
  await caption('Name it Teal and save it');
  await saveColor(popup, 'Teal');

  await caption('Blue: Hue -39, Saturation 40');
  await popup.setRange('pcs-hue', -39, { ms: 700 });
  await sleep(300);
  await popup.setRange('pcs-saturation', 40, { ms: 700 });
  await hold(1600, SPOT.rows);
  await saveColor(popup, 'Blue');

  await caption('Red: Hue 67, Saturation 56, unread rows at Brightness 37');
  await popup.setRange('pcs-hue', 67, { ms: 1000 });
  await sleep(300);
  await popup.setRange('pcs-saturation', 56, { ms: 700 });
  await sleep(400);
  await popup.setRange('pcs-unread-strength', 37, { ms: 700 });
  await hold(1700, SPOT.rows);
  await saveColor(popup, 'Red');

  await caption('A saved color brings back its unread row brightness too');
  for (const name of ['Teal', 'Blue', 'Red']) {
    await press(popup, 'button', name, '#pcs-theme-presets .pcs-presets', 1700, SPOT.rows);
  }

  await caption('The Default theme brings back the muted look');
  await press(popup, 'button', 'Default', '#pcs-theme-cards', 2000, SPOT.rows);

  await caption('Unread rows have their own Saturation');
  await tryRange(popup, 'pcs-row-saturation', 12, SPOT.rows);
  await caption('Black checkboxes');
  await press(popup, 'id', 'pcs-black-checkboxes', null, 1900, SPOT.checkboxes);
  await press(popup, 'id', 'pcs-black-checkboxes', null, 800);
  await caption('Background and Text brightness');
  await tryRange(popup, 'pcs-bg-brightness', 20, SPOT.rows);
  await tryRange(popup, 'pcs-text-brightness', 25, SPOT.rows);

  await caption('Density for the mail list');
  await press(popup, 'tab', 'Layout', null, 700);
  await press(popup, 'button', 'Extra compact', '#pcs-density-preset', 1900, SPOT.rows);
  await press(popup, 'button', 'More compact', '#pcs-density-preset', 1000, SPOT.rows);
  await caption('Sidebar density for the sidebar');
  await press(popup, 'button', 'Extra compact', '#pcs-density', 1900, SPOT.sidebar);
  await press(popup, 'button', 'More compact', '#pcs-density', 1000, SPOT.sidebar);
  await caption('Compact header puts the toolbar in one row');
  await press(popup, 'id', 'pcs-compact-header', null, 1900, SPOT.header);
  await press(popup, 'id', 'pcs-compact-header', null, 1500, SPOT.header);
  popup.close();
  input.key('Escape');
  await sleep(400);

  await caption('Category tabs in folders');
  await input.click(await at(await folderLink('Work')));
  await page.waitForSelector('#pcs-folder-categories [data-pcs-category="primary"]');
  await hold(1500, SPOT.tabs);
  for (const category of ['primary', 'updates']) {
    await input.click(await at('#pcs-folder-categories [data-pcs-category="' + category + '"]'));
    await hold(1600, SPOT.rows);
  }
  await input.click(await at('[data-testid="navigation-link:inbox"]'));
  await page.waitForSelector('[data-testid="categories-tabs"]');
  await hold(900);

  await caption('Side panels open inside the mail list');
  await input.click(await at('[data-testid="settings-drawer-app-button:settings-icon"]'));
  await page.waitForSelector('#pcs-qs-mail-rows');
  await hold(2200, SPOT.panel);
  await caption('Mail rows and Brightness in Proton\'s settings panel');
  await input.click(await at('#pcs-qs-mail-rows'));
  await sleep(700);
  await input.click(await at(menuItem(page, 'Compact')));
  await hold(1900, SPOT.rows);
  await input.click(await at('#pcs-qs-mail-rows'));
  await sleep(600);
  await input.click(await at(menuItem(page, 'Default')));
  await hold(1000, SPOT.rows);
  await input.moveTo(1700, 760);
  await revealInPanel('#pcs-qs-brightness');
  await sleep(500);
  await input.click(await at('#pcs-qs-brightness'));
  await sleep(700);
  await input.click(await at(menuItem(page, 'Darker')));
  await hold(1900, SPOT.rows);
  await input.click(await at('#pcs-qs-brightness'));
  await sleep(600);
  await input.click(await at(menuItem(page, 'Dark')));
  await hold(1000, SPOT.rows);
  await input.click(await at('[data-testid="drawer-app-header:close"]'));
  await hold(900);

  await caption('Reorder or hide sidebar sections');
  popup = await openPopup();
  await press(popup, 'tab', 'Sidebar', null, 700);
  await input.click(await popup.point('css', '[aria-label="Move Labels"]'));
  await sleep(300);
  input.key('Up');
  await hold(1900, SPOT.sidebar);
  await press(popup, 'css', '[aria-label="Show Views"]', null, 1800, SPOT.sidebar);
  await press(popup, 'css', '[aria-label="Show Views"]', null, 1000);

  await caption('Icon colors: Monokai gives each rail app its own color');
  await press(popup, 'tab', 'Side Rail', null, 700);
  await press(popup, 'button', 'Monokai', '#pcs-rail-icon-colors', 2200, SPOT.rail);
  await caption('The popup\'s switches and sliders follow, muted or bright');
  await press(popup, 'id', 'pcs-rail-popup-muted', null, 2000);
  await press(popup, 'id', 'pcs-rail-popup-muted', null, 1300);
  await caption('Solid is one color with its own Hue, Saturation and Brightness');
  await press(popup, 'button', 'Solid', '#pcs-rail-icon-colors', 900);
  await tryRange(popup, 'pcs-rail-hue', 110, SPOT.rail);
  await caption('Default shows Proton\'s own icon colors');
  await press(popup, 'button', 'Default', '#pcs-rail-icon-colors', 2100, SPOT.rail);
  await press(popup, 'button', 'Solid', '#pcs-rail-icon-colors', 900);

  await caption('Side Rail: smaller icons and side panels at the top');
  await press(popup, 'id', 'pcs-small-rail-icons', null, 1900, SPOT.rail);
  await press(popup, 'id', 'pcs-rail-panels-top', null, 1900, SPOT.rail);
  await press(popup, 'id', 'pcs-rail-panels-top', null, 700);
  await press(popup, 'id', 'pcs-small-rail-icons', null, 1000);

  await caption('Choose the Proton apps that show the rail');
  await press(popup, 'tab', 'Apps', null, 900);
  await hold(1600, await popup.point('id', 'pcs-rail-app-drive'));
  popup.close();
  input.key('Escape');
  await sleep(400);

  await caption('Import, export or reset on the settings page');
  popup = await openPopup();
  const opened = demo.context.waitForEvent('page');
  await input.click(await popup.point('id', 'pcs-open-settings'));
  const settingsPage = await opened;
  popup.close();
  await settingsPage.waitForLoadState('load');
  await hold(900);
  await hold(1300, await input.pagePoint(settingsPage, '#st-export'));
  await hold(1200, await input.pagePoint(settingsPage, '#st-reset'));
  await input.click(await input.pagePoint(settingsPage, '.st-nav[data-page="about"]'));
  await hold(2000);
  input.key('ctrl+w');
  await sleep(500);

  await caption('Every change applies live, with no reload');
  await hold(3200, { x: 1150, y: 620 });
}

(async () => {
  fs.mkdirSync(outDir, { recursive: true });
  const xvfb = await startScreen();
  Object.assign(process.env, { DISPLAY, XCURSOR_THEME: 'Adwaita', XCURSOR_SIZE: '36' });
  const profile = fs.mkdtempSync('/tmp/pcs-video-');
  fs.mkdirSync(path.join(profile, 'Default'));
  fs.writeFileSync(path.join(profile, 'Default', 'Preferences'),
    JSON.stringify({ extensions: { pinned_extensions: [extensionId(path.join(__dirname, '..', '..'))] } }));
  const demo = await launchDemo({ extension: true, headless: false, viewport: null, profile, skeleton, fonts,
    ignoreDefaultArgs: ['--enable-automation'],
    args: ['--window-position=0,0', '--window-size=1280,666', '--force-device-scale-factor=' + SCALE,
      '--enable-features=WebUIDarkMode', '--remote-debugging-port=' + PORT] });
  // An empty store is Proton Tweaks' first run: every setting at its default.
  await setSettings(demo, {});
  const page = demo.page;
  await page.bringToFront();
  await page.goto(demo.url);
  // Fallback glyphs (.pcs-rail-mask) show until the rail has read Proton's icons from the applications menu.
  await page.waitForFunction(() => !document.querySelector('#pcs-app-rail .pcs-rail-mask'), null, { timeout: 10000 })
    .catch(() => console.log('store-video: rail still shows fallback icons'));
  await page.waitForTimeout(3500);
  const input = createInput({ scale: SCALE, port: PORT, seed: 11 });
  await input.moveTo(1150, 640);

  const recording = startRecording(path.join(outDir, 'raw.mp4'));
  const captions = [];
  let shownAt = 0;
  // The next caption waits until the current one has had MIN_CAPTION, with the pointer drifting meanwhile.
  const caption = async text => {
    while (shownAt && shownAt + MIN_CAPTION - Date.now() > 700) {
      const here = input.at();
      await input.moveTo(here.x + input.between(-14, 14), here.y + input.between(-9, 9), { ms: 500, exact: true });
    }
    const rest = shownAt + MIN_CAPTION - Date.now();
    if (shownAt && rest > 0) await input.sleep(rest);
    shownAt = Date.now();
    const now = (shownAt - recording.started) / 1000;
    if (captions.length) captions[captions.length - 1].end = now;
    captions.push({ text, start: now, end: now });
  };
  try {
    await scenes(demo, input, caption);
  } finally {
    captions[captions.length - 1].end = (Date.now() - recording.started) / 1000;
    await recording.stop();
  }
  // ffmpeg's first frame comes a moment after it starts. That lag, the clock time less the video's length, moves the
  // captions onto the video's own times.
  const lag = captions[captions.length - 1].end - Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries',
    'format=duration', '-of', 'csv=p=0', path.join(outDir, 'raw.mp4')]).toString());
  captions.forEach(c => { c.start = Math.max(0, c.start - lag); c.end = Math.max(0, c.end - lag); });

  fs.writeFileSync(path.join(outDir, 'captions.json'), JSON.stringify(captions, null, 1));
  const clicks = input.clicks.map(c => ({ time: (c.time - recording.started) / 1000 - lag, x: c.x, y: c.y }))
    .filter(c => c.time >= 0);
  fs.writeFileSync(path.join(outDir, 'clicks.json'), JSON.stringify(clicks, null, 1));
  await demo.context.close();
  if (xvfb) xvfb.kill();
  console.log('store-video: raw take', captions[captions.length - 1].end.toFixed(1) + 's, ' + captions.length + ' captions, ' +
    clicks.length + ' clicks, lag ' + lag.toFixed(2) + 's');
})().catch(err => { console.log('store-video failed:', err.message); process.exit(1); });
