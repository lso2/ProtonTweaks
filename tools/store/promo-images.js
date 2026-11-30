/*
 * Banner and promo images for the store listing and the video channel, the same set as the Claude Folders listing:
 * banner 1920x287, featured 1920x1080, marquee tile 1400x560, small tile 440x280, walkthrough banner 1280x720 and
 * YouTube banner 2048x1152. Built from the 2x captures tools/store/store-screens.js leaves in its raw folder.
 * Globals: none (Node script: node promo-images.js <raw folder> <out folder>).
 * Doc: docs/notes/tools/store/promo-images.js.md
 */

const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const { brandMark } = require('./brand-mark');

const [rawDir, outDir] = process.argv.slice(2);
const NAME = 'Proton Tweaks';
const LINE = 'Customize Proton Mail\'s layout and colors';
const img = file => 'data:image/png;base64,' + fs.readFileSync(path.join(rawDir, file)).toString('base64');

const STYLE = '<style>*{box-sizing:border-box}html,body{margin:0;overflow:hidden;background:#16141c;color:#fff;' +
  'font-family:Inter,sans-serif}.name{font-family:"Inter Display",Inter,sans-serif;font-weight:700;line-height:1}' +
  '.line{color:#c9c5d8}.lockup{display:flex;align-items:center}' +
  '.frame{position:absolute;overflow:hidden;border-radius:16px;background:#0f0e13;box-shadow:0 24px 64px rgba(0,0,0,.55)}' +
  '.frame img{display:block;width:100%;height:auto}</style>';

// A window onto a 2x capture. crop.base is the capture's width in CSS pixels (1280 for the page, 320 for the popup),
// crop.scale its size in the frame, and crop.x and crop.y the CSS pixel at the frame's top left corner.
function frame(style, file, crop) {
  const scale = crop.scale || 1;
  return '<div class="frame" style="' + style + '"><img src="' + img(file) + '" style="width:' + ((crop.base || 1280) * scale) + 'px;' +
    'margin-left:' + (-(crop.x || 0) * scale) + 'px;margin-top:' + (-(crop.y || 0) * scale) + 'px"></div>';
}

function lockup(mark, nameSize, lineSize, gap, extra) {
  return '<div class="lockup" style="gap:' + gap + 'px">' + brandMark(mark) + '<div><div class="name" style="font-size:' +
    nameSize + 'px;letter-spacing:' + (-nameSize / 50) + 'px">' + NAME + '</div>' + (extra || '') +
    '<div class="line" style="font-size:' + lineSize + 'px;margin-top:' + Math.round(lineSize * 0.55) + 'px">' + LINE + '</div></div></div>';
}

const IMAGES = {
  'banner.png': [1920, 287, '<div style="height:287px;display:flex;align-items:center;justify-content:center">' +
    lockup(140, 96, 34, 40) + '</div>'],

  'featured.png': [1920, 1080, '<div style="position:absolute;top:80px;left:0;right:0;display:flex;justify-content:center">' +
    lockup(150, 110, 38, 44) + '</div>' +
    frame('left:80px;top:330px;width:620px;height:690px', 'popup-layout.png', { base: 320, scale: 1.9375 }) +
    frame('left:740px;top:330px;width:1100px;height:690px', 'folders.png', { scale: 0.86, x: 0 })],

  'marquee-promo-tile.png': [1400, 560, '<div style="position:absolute;left:80px;top:0;height:560px;width:600px;display:flex;' +
    'flex-direction:column;justify-content:center">' + brandMark(110) +
    '<div class="name" style="font-size:84px;letter-spacing:-1.7px;margin-top:36px">' + NAME + '</div>' +
    '<div class="line" style="font-size:30px;margin-top:20px;line-height:1.35">Customize Proton Mail\'s<br>layout and colors</div></div>' +
    frame('left:700px;top:96px;width:760px;height:520px', 'rail.png', { scale: 0.82, x: 0, y: 0 })],

  'small-promo-tile.png': [440, 280, '<div style="position:absolute;top:26px;left:0;right:0;display:flex;justify-content:center">' +
    '<div class="lockup" style="gap:14px">' + brandMark(52) + '<div><div class="name" style="font-size:36px;letter-spacing:-.6px">' + NAME +
    '</div><div class="line" style="font-size:12.5px;margin-top:6px">' + LINE + '</div></div></div></div>' +
    frame('left:24px;top:112px;width:392px;height:200px;border-radius:10px', 'after.png', { scale: 0.42 })],

  'walkthrough-banner.png': [1280, 720, '<div style="position:absolute;left:96px;top:0;height:720px;width:640px;display:flex;' +
    'flex-direction:column;justify-content:center">' + brandMark(120) +
    '<div class="name" style="font-size:92px;letter-spacing:-1.8px;margin-top:40px">' + NAME + '</div>' +
    '<div class="name" style="font-size:56px;margin-top:22px;font-weight:600">Walkthrough</div>' +
    '<div class="line" style="font-size:28px;margin-top:30px;line-height:1.4">A tour of every setting</div></div>' +
    frame('left:790px;top:70px;width:400px;height:580px', 'popup-theme.png', { base: 320, scale: 1.25 })],

  'youtube-banner.png': [2048, 1152, '<div style="position:absolute;top:0;left:0;right:0;height:1152px;display:flex;' +
    'align-items:center;justify-content:center">' + lockup(130, 100, 36, 40) + '</div>' +
    frame('left:70px;top:420px;width:300px;height:312px', 'after.png', { scale: 0.62, x: 0, y: 0 }) +
    frame('left:1678px;top:420px;width:300px;height:312px', 'popup-theme.png', { base: 320, scale: 0.9375 })]
};

(async () => {
  fs.mkdirSync(outDir, { recursive: true });
  const browser = await chromium.launch();
  for (const [file, [width, height, body]] of Object.entries(IMAGES)) {
    const page = await browser.newPage({ viewport: { width, height } });
    await page.setContent('<!DOCTYPE html><html><head>' + STYLE + '</head><body style="width:' + width + 'px;height:' + height +
      'px;position:relative">' + body + '</body></html>');
    await page.waitForFunction(() => [...document.images].every(i => i.complete));
    await page.screenshot({ path: path.join(outDir, file) });
    await page.close();
  }
  await browser.close();
  console.log('promo-images:', Object.keys(IMAGES).length, 'images in', outDir);
})().catch(err => { console.log('promo-images failed:', err.message); process.exit(1); });
