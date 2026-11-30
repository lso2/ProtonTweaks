/*
 * Title and end cards of the demo video: 1920x1080 PNGs with the droplet, the name and one line under it.
 * Globals: none (Node module: renderCards).
 * Doc: docs/notes/tools/store/video-cards.js.md
 */

const { chromium } = require('playwright');
const { brandMark } = require('./brand-mark');

const BACKGROUND = '#16141c';
const PAGE = '<!DOCTYPE html><html><head><style>html,body{margin:0;width:1920px;height:1080px;background:' + BACKGROUND + ';' +
  'font-family:"Inter Display",Inter,sans-serif;color:#fff;display:flex;align-items:center;justify-content:center}' +
  '.lockup{display:flex;align-items:center;gap:56px}.name{font-size:150px;font-weight:700;letter-spacing:-3px;line-height:1}' +
  '.line{font-family:Inter,sans-serif;font-size:46px;color:#c9c5d8;margin-top:28px}' +
  '.note{position:absolute;bottom:56px;left:0;right:0;text-align:center;font-family:Inter,sans-serif;font-size:28px;color:#8f8aa3}' +
  '</style></head><body>';

function card(line, note) {
  return PAGE + '<div class="lockup">' + brandMark(240) + '<div><div class="name">Proton Tweaks</div>' +
    '<div class="line">' + line + '</div></div></div>' + (note ? '<div class="note">' + note + '</div>' : '') + '</body></html>';
}

// Writes title.png and end.png into dir.
async function renderCards(dir) {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  await page.setContent(card('Customize Proton Mail\'s layout and colors'));
  await page.screenshot({ path: dir + '/title.png' });
  await page.setContent(card('By PlexPixel', 'Proton Tweaks is an independent extension and is not affiliated with Proton AG.'));
  await page.screenshot({ path: dir + '/end.png' });
  await browser.close();
}

module.exports = { renderCards };
