/*
 * Image compositor for the store screenshots: lays captured PNGs (2x captures welcome) out on a 1280x800 canvas.
 * Draws the toolbar popup over the page where Chrome opens it.
 * Globals: none (Node module: composePage, composePopup).
 * Doc: docs/notes/tools/store/compose.js.md
 */

const { chromium } = require('playwright');

const W = 1280;
const H = 800;
const dataUrl = png => 'data:image/png;base64,' + png.toString('base64');

async function render(html) {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: W, height: H } });
  await page.setContent(html);
  await page.waitForFunction(() => [...document.images].every(img => img.complete));
  const png = await page.screenshot();
  await browser.close();
  return png;
}

const FRAME = '<!DOCTYPE html><html><head><style>html,body{margin:0;width:' + W + 'px;height:' + H + 'px;overflow:hidden;background:#000;' +
  'font-family:Inter,system-ui,sans-serif}img{display:block}img.page{width:' + W + 'px;height:' + H + 'px}</style></head><body>';

// The page alone at 1280x800.
function composePage(pagePng) {
  return render(FRAME + '<img class="page" src="' + dataUrl(pagePng) + '" style="position:absolute;inset:0"></body></html>');
}

// The popup hangs from the toolbar's right side, 8px below the page top, with Chrome's rounded corners and shadow.
function composePopup(pagePng, popupPng, popupHeight) {
  return render(FRAME + '<img class="page" src="' + dataUrl(pagePng) + '" style="position:absolute;inset:0">' +
    '<img src="' + dataUrl(popupPng) + '" style="position:absolute;top:8px;right:16px;width:320px;height:' + popupHeight + 'px;' +
    'border-radius:8px;box-shadow:0 12px 40px rgba(0,0,0,.6),0 0 0 1px rgba(255,255,255,.08)"></body></html>');
}

module.exports = { composePage, composePopup };
