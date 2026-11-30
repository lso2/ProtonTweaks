/*
 * Edits the demo video from tools/store/store-video.js's raw take: a ripple at every click, captions in the band under
 * the browser window, a title card before and an end card after (tools/store/video-cards.js), joined with short fades,
 * as H.264 1920x1080.
 * Globals: none (Node script: node video-edit.js <folder with raw.mp4, captions.json and clicks.json> <output .mp4>).
 * Doc: docs/notes/tools/store/video-edit.js.md
 */

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const { renderCards } = require('./video-cards');

const [dir, output] = process.argv.slice(2);
const FONT = '/usr/share/fonts/opentype/inter/Inter-SemiBold.otf';
const TITLE = 3.5;
const END = 4.5;
const FADE = 0.6;
// The browser window ends at y 999, which leaves an 81px band for the captions.
const BAND_TOP = 999;
const CAPTION_FADE = 0.3;
// Click ripple: a white ring that grows from RING_FROM to RING_TO pixels across RIPPLE seconds and fades out.
const RIPPLE = 0.5;
const RIPPLE_SIZE = 120;
const RING_FROM = 8;
const RING_TO = 50;

function duration(file) {
  return Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file]).toString());
}

function captionFilters(captions) {
  return captions.map((c, i) => {
    const file = path.join(dir, 'caption-' + i + '.txt');
    fs.writeFileSync(file, c.text);
    const s = c.start.toFixed(2);
    const e = c.end.toFixed(2);
    const alpha = 'if(lt(t,' + s + '+' + CAPTION_FADE + '),(t-' + s + ')/' + CAPTION_FADE + ',if(gt(t,' + e + '-' + CAPTION_FADE + '),(' + e + '-t)/' +
      CAPTION_FADE + ',1))';
    return "drawtext=fontfile='" + FONT + "':textfile='" + file + "':fontsize=36:fontcolor=white:x=(w-text_w)/2:y=" +
      BAND_TOP + '+(h-' + BAND_TOP + '-text_h)/2:enable=\'between(t,' + s + ',' + e + ")':alpha='" + alpha + "'";
  }).join(',');
}

// One ripple clip from a transparent color source (geq draws the ring), split once per click, shifted to the click's
// time and laid over the take at the click's position. Returns the filter lines and the label of the last output.
function rippleFilters(clicks, from) {
  if (!clicks.length) return { lines: [], label: from };
  const c = RIPPLE_SIZE / 2;
  const radius = RING_FROM + '+' + (RING_TO - RING_FROM) + '*T/' + RIPPLE;
  const distance = 'hypot(X-' + c + ',Y-' + c + ')';
  const alpha = '255*pow(1-T/' + RIPPLE + ',1.3)*min(1,0.9*max(0,1-abs(' + distance + '-(' + radius + '))/3)+0.3*lte(' +
    distance + ',' + radius + '))';
  const lines = ['color=c=white@0:s=' + RIPPLE_SIZE + 'x' + RIPPLE_SIZE + ':r=30:d=' + RIPPLE + ",format=rgba,geq=r=255:g=255:b=255:a='" +
    alpha + "',split=" + clicks.length + clicks.map((click, i) => '[rp' + i + ']').join('')];
  let label = from;
  clicks.forEach((click, i) => {
    const t = click.time.toFixed(3);
    lines.push('[rp' + i + ']setpts=PTS-STARTPTS+' + t + '/TB[rs' + i + ']');
    lines.push('[' + label + '][rs' + i + ']overlay=x=' + Math.round(click.x - c) + ':y=' + Math.round(click.y - c) +
      ":eof_action=pass:enable='between(t," + t + ',' + (click.time + RIPPLE).toFixed(3) + ")'[rv" + i + ']');
    label = 'rv' + i;
  });
  return { lines, label };
}

(async () => {
  await renderCards(dir);
  const captions = JSON.parse(fs.readFileSync(path.join(dir, 'captions.json'), 'utf8'));
  const raw = path.join(dir, 'raw.mp4');
  const main = duration(raw);
  const clicksFile = path.join(dir, 'clicks.json');
  const clicks = fs.existsSync(clicksFile) ? JSON.parse(fs.readFileSync(clicksFile, 'utf8')) : [];
  const ripples = rippleFilters(clicks, 'take');
  const script = [
    '[0:v]fps=30,format=yuv420p,settb=AVTB[title]',
    '[1:v]fps=30,format=yuv420p[take]'
  ].concat(ripples.lines, [
    '[' + ripples.label + ']' + captionFilters(captions) + ',settb=AVTB[main]',
    '[2:v]fps=30,format=yuv420p,settb=AVTB[end]',
    '[title][main]xfade=transition=fade:duration=' + FADE + ':offset=' + (TITLE - FADE) + '[first]',
    '[first][end]xfade=transition=fade:duration=' + FADE + ':offset=' + (TITLE - FADE + main - FADE).toFixed(2) + '[out]'
  ]).join(';\n');
  const scriptFile = path.join(dir, 'filter.txt');
  fs.writeFileSync(scriptFile, script);
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-loop', '1', '-t', String(TITLE), '-i', path.join(dir, 'title.png'), '-i', raw,
    '-loop', '1', '-t', String(END), '-i', path.join(dir, 'end.png'), '-filter_complex_script', scriptFile, '-map', '[out]',
    '-c:v', 'libx264', '-preset', 'slow', '-crf', '20', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', output]);
  console.log('video-edit:', output, (TITLE + main + END - 2 * FADE).toFixed(1) + 's,', clicks.length, 'click ripples');
})().catch(err => { console.log('video-edit failed:', err.message); process.exit(1); });
