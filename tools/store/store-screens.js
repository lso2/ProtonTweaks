/*
 * Chrome Web Store screenshots of Proton Tweaks on the demo mailbox (tools/store/demo-browser.js): five 1280x800 PNGs.
 * Each scene is captured at 2x into the raw folder, which tools/store/promo-images.js reuses, then laid out by compose.js.
 * Every scene keeps the default muted colors.
 * Globals: none (Node script: node store-screens.js <skeleton.html> <inter woff2 folder> <out folder> <raw folder>).
 * Doc: docs/notes/tools/store/store-screens.js.md
 */

const fs = require('fs');
const path = require('path');
const { launchDemo, setSettings, openPopup } = require('./demo-browser');
const { composePage, composePopup } = require('./compose');

const [skeleton, fonts, outDir, rawDir] = process.argv.slice(2);
const SCALE = 2;
const POPUP_HEIGHT = 600;
const ALL_RAIL_ITEMS = ['mail', 'calendar', 'pass', 'vpn', 'drive', 'docs', 'sheets', 'wallet', 'lumo', 'meet',
  'panel-calendar', 'panel-contacts', 'panel-security', 'panel-vpn', 'panel-referral'];

const save = (name, png) => fs.writeFileSync(path.join(rawDir, name), png);

// address: a path on mail.proton.me, the Inbox when left out.
async function mailPage(demo, settings, prepare, address) {
  await setSettings(demo, settings);
  await demo.page.goto(address ? 'https://mail.proton.me' + address : demo.url);
  await demo.page.waitForSelector('#pcs-app-rail', { timeout: 5000 });
  // Fallback glyphs (.pcs-rail-mask) show until the rail has read Proton's icons from the applications menu.
  await demo.page.waitForFunction(() => !document.querySelector('#pcs-app-rail .pcs-rail-mask'), null, { timeout: 10000 })
    .catch(() => console.log('store-screens: rail still shows fallback icons on', address || 'the Inbox'));
  await demo.page.waitForTimeout(1500);
  if (prepare) await prepare(demo.page);
  return demo.page.screenshot();
}

// Chrome sizes the popup to its content, up to 600px tall.
async function popupTab(demo, tab) {
  const popup = await openPopup(demo, POPUP_HEIGHT);
  await popup.click('[role="tab"]:text-is("' + tab + '")');
  await popup.waitForTimeout(250);
  await popup.setViewportSize({ width: 320, height: 200 });
  const height = Math.min(POPUP_HEIGHT, await popup.evaluate(() => document.documentElement.scrollHeight));
  await popup.setViewportSize({ width: 320, height });
  await popup.waitForTimeout(100);
  const png = await popup.screenshot();
  await popup.close();
  return { png, height };
}

async function hoverRail(page, name) {
  await page.hover('#pcs-app-rail .pcs-rail-btn[aria-label="' + name + '"]');
  await page.waitForTimeout(150);
}

// Opens Proton's settings panel, which Side panels inside the mail list places under the toolbar and tabs.
async function openSettingsPanel(page) {
  await page.click('[data-testid="settings-drawer-app-button:settings-icon"]');
  await page.waitForSelector('#pcs-qs-mail-rows', { timeout: 5000 });
  await page.waitForTimeout(500);
}

(async () => {
  fs.mkdirSync(outDir, { recursive: true });
  fs.mkdirSync(rawDir, { recursive: true });
  const viewport = { width: 1280, height: 800 };

  const demo = await launchDemo({ extension: true, viewport, scale: SCALE, skeleton, fonts });
  const shot = (name, png) => { save(name, png); return png; };

  // 1. Proton Tweaks' defaults: muted colors, More compact, large rail icons, + New.
  const after = shot('after.png', await mailPage(demo, {}));
  fs.writeFileSync(path.join(outDir, '01-inbox.png'), await composePage(after));

  // 2. Theme tab with the theme cards over the default look.
  const themePopup = await popupTab(demo, 'Theme');
  shot('popup-theme.png', themePopup.png);
  fs.writeFileSync(path.join(outDir, '02-theme.png'), await composePopup(after, themePopup.png, themePopup.height));

  // 3. A folder with category tabs and Proton's settings panel inside the mail list.
  const work = await demo.page.evaluate(() => '/u/0/' + PCS_DEMO.folderIds[0]);
  const folders = shot('folders.png', await mailPage(demo, {}, openSettingsPanel, work));
  fs.writeFileSync(path.join(outDir, '03-folders.png'), await composePage(folders));

  // 4. Proton's settings panel scrolled to the Theme card with the Brightness menu open.
  const panel = shot('settings-panel.png', await mailPage(demo, {}, async page => {
    await openSettingsPanel(page);
    await page.evaluate(() => document.querySelector('#pcs-qs-brightness').closest('.drawerAppSection').scrollIntoView({ block: 'end' }));
    await page.waitForTimeout(200);
    await page.click('#pcs-qs-brightness');
    await page.waitForTimeout(300);
  }));
  fs.writeFileSync(path.join(outDir, '04-settings-panel.png'), await composePage(panel));

  // 5. Side Rail tab: every application, side panels at the top, the Drive tooltip.
  const rail = shot('rail.png', await mailPage(demo, { railPanelsOnTop: true, railItems: ALL_RAIL_ITEMS },
    page => hoverRail(page, 'Drive')));
  const railPopup = await popupTab(demo, 'Side Rail');
  shot('popup-rail.png', railPopup.png);
  fs.writeFileSync(path.join(outDir, '05-side-rail.png'), await composePopup(rail, railPopup.png, railPopup.height));

  // The Layout tab for the featured image (tools/store/promo-images.js).
  await setSettings(demo, {});
  shot('popup-layout.png', (await popupTab(demo, 'Layout')).png);

  await demo.context.close();
  console.log('store-screens: 5 screenshots in', outDir);
})().catch(err => { console.log('store-screens failed:', err.message); process.exit(1); });
