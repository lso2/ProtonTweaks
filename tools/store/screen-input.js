/*
 * Pointer, keyboard and popup access for the recorded demo video (tools/store/store-video.js).
 * Moves the visible X cursor with xdotool along curved, human-timed paths, clicks, drags, types and scrolls, and finds
 * elements in the page and in the toolbar popup, which it reaches through Chrome's DevTools port. Positions are
 * screen pixels. Randomness is seeded, so a take repeats its motion. Every press is kept in clicks for the click ripples
 * that tools/store/video-edit.js draws.
 * Globals: none (Node module: createInput).
 * Doc: docs/notes/tools/store/screen-input.js.md
 */

const { execFileSync } = require('child_process');

// Runs inside the popup. Finds a tab, button, switch, slider value, id or selector, optionally inside the scope
// selector, and returns its center in popup CSS pixels plus the window position (screenX, screenY), with off: -1 when
// its scroll area must scroll up to show it, 1 for down, 0 when shown, and that area's visible box. Null when absent.
const FIND = `(kind, text, value, scope) => {
  const root = scope ? document.querySelector(scope) : document;
  const shown = el => el && el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden';
  let el = null;
  if (kind === 'id' || kind === 'range') el = document.getElementById(text);
  if (kind === 'css') el = [...root.querySelectorAll(text)].find(shown);
  if (kind === 'tab') el = [...root.querySelectorAll('[role="tab"]')].find(e => e.textContent.trim() === text);
  if (kind === 'button') el = [...root.querySelectorAll('button')].filter(shown)
    .find(e => e.textContent.trim() === text || (!e.textContent.trim() && e.getAttribute('aria-label') === text));
  if (kind === 'switch') {
    const row = [...root.querySelectorAll('label.pcs-row')].filter(shown)
      .find(r => r.querySelector('.pcs-row-name').textContent.trim() === text);
    el = row && row.querySelector('.pcs-switch');
  }
  if (!shown(el)) return null;
  let area = el.parentElement;
  while (area && !(area.scrollHeight > area.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(area).overflowY))) area = area.parentElement;
  const scroller = area || document.scrollingElement;
  const box = area ? area.getBoundingClientRect() : { left: 0, top: 0, right: innerWidth, bottom: innerHeight };
  const r = el.getBoundingClientRect();
  const margin = 28;
  // An element near an edge counts as cut off only while the area can still scroll toward it.
  const canUp = scroller.scrollTop > 0;
  const canDown = scroller.scrollTop + scroller.clientHeight < scroller.scrollHeight - 1;
  const off = r.top < box.top + margin && canUp ? -1 : (r.bottom > box.bottom - margin && canDown ? 1 : 0);
  let x = r.left + r.width / 2;
  if (kind === 'range') {
    const thumb = 14;
    const v = value === undefined || value === null ? Number(el.value) : value;
    x = r.left + thumb / 2 + (v - Number(el.min)) / (Number(el.max) - Number(el.min)) * (r.width - thumb);
  }
  return { x: screenX + x, y: screenY + r.top + r.height / 2, off, current: el.value,
    box: { left: screenX + box.left, top: screenY + box.top, right: screenX + box.right, bottom: screenY + box.bottom } };
}`;

// Small fast seeded generator (mulberry32).
function seeded(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Minimum-jerk position along a reach for time t in 0..1.
const minJerk = t => t * t * t * (10 - 15 * t + 6 * t * t);

function cubic(p0, p1, p2, p3, s) {
  const u = 1 - s;
  return u * u * u * p0 + 3 * u * u * s * p1 + 3 * u * s * s * p2 + s * s * s * p3;
}

function createInput({ scale, port, seed }) {
  let at = { x: 960, y: 540 };
  // { time (ms since the epoch), x, y } of every mouse press.
  const clicks = [];
  const random = seeded(seed || 7);
  const between = (low, high) => low + (high - low) * random();
  const xdo = (...args) => execFileSync('xdotool', args.map(String));
  const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
  const FRAME = 1000 / 60;

  // Time for a reach of this many pixels: Fitts' law with a 30px target, kept between 220 and 650ms.
  const reachTime = distance => Math.min(650, Math.max(220, 140 + 90 * Math.log2(1 + distance / 30))) * between(0.9, 1.1);

  // One reach from where the pointer is to (x, y) along a cubic curve bowed to one side, timed by minimum jerk.
  async function reach(x, y, ms, bowShare) {
    const from = Object.assign({}, at);
    const dx = x - from.x;
    const dy = y - from.y;
    const distance = Math.hypot(dx, dy);
    if (distance < 1) return;
    const nx = -dy / distance;
    const ny = dx / distance;
    const bow = distance * bowShare * (random() < 0.5 ? -1 : 1);
    const c1 = { x: from.x + dx * 0.3 + nx * bow, y: from.y + dy * 0.3 + ny * bow };
    const c2 = { x: from.x + dx * 0.72 + nx * bow * 0.55, y: from.y + dy * 0.72 + ny * bow * 0.55 };
    const steps = Math.max(4, Math.round(ms / FRAME));
    const start = Date.now();
    let last = null;
    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      const s = minJerk(t);
      const shake = i < steps ? Math.sin(Math.PI * t) * 0.7 : 0;
      const px = Math.round(cubic(from.x, c1.x, c2.x, x, s) + between(-shake, shake));
      const py = Math.round(cubic(from.y, c1.y, c2.y, y, s) + between(-shake, shake));
      if (!last || last.x !== px || last.y !== py) xdo('mousemove', px, py);
      last = { x: px, y: py };
      const wait = start + i * (ms / steps) - Date.now();
      if (wait > 0) await sleep(wait);
    }
    at = { x, y };
  }

  // A natural pointer move. Long reaches land a little past the target and come back in a short correction.
  // options: { ms } fixes the main reach's time, { exact: true } skips the overshoot.
  async function moveTo(x, y, options) {
    const opts = options || {};
    x = Math.round(x);
    y = Math.round(y);
    const distance = Math.hypot(x - at.x, y - at.y);
    if (distance < 1) return;
    const ms = opts.ms || reachTime(distance);
    if (distance > 260 && !opts.exact) {
      const past = Math.min(22, distance * between(0.02, 0.035));
      const ux = (x - at.x) / distance;
      const uy = (y - at.y) / distance;
      const side = between(-0.35, 0.35);
      await reach(x + (ux - uy * side) * past, y + (uy + ux * side) * past, ms, between(0.05, 0.11));
      await sleep(between(30, 70));
      await reach(x, y, between(110, 160), between(0, 0.08));
    } else {
      await reach(x, y, ms, between(0.03, 0.1));
    }
  }

  async function click(point, options) {
    await moveTo(point.x, point.y, options);
    await sleep(between(70, 140));
    clicks.push({ time: Date.now(), x: at.x, y: at.y });
    xdo('mousedown', 1);
    await sleep(between(55, 95));
    xdo('mouseup', 1);
  }

  // Press on from, move to to with the button held (same curve and timing, no overshoot), release.
  async function drag(from, to, options) {
    await moveTo(from.x, from.y);
    await sleep(between(90, 160));
    clicks.push({ time: Date.now(), x: at.x, y: at.y });
    xdo('mousedown', 1);
    await sleep(between(60, 110));
    const distance = Math.hypot(to.x - from.x, to.y - from.y);
    await reach(Math.round(to.x), Math.round(to.y), (options && options.ms) || reachTime(distance) * 1.6, between(0.01, 0.03));
    await sleep(between(80, 140));
    xdo('mouseup', 1);
  }

  async function wheel(down, times) {
    for (let i = 0; i < times; i++) {
      xdo('click', down ? 5 : 4);
      await sleep(between(60, 110));
    }
  }

  async function type(text) {
    for (const ch of text) {
      xdo('type', '--delay', 0, ch);
      await sleep(between(70, 170));
    }
  }

  // Center of a page element (a selector or a Playwright locator). The page's top edge is the browser window's top plus
  // its toolbar height.
  async function pagePoint(page, target) {
    const box = await (typeof target === 'string' ? page.locator(target) : target).first().boundingBox();
    const top = await page.evaluate(() => screenY + outerHeight - innerHeight);
    const left = await page.evaluate(() => screenX);
    return { x: (left + box.x + box.width / 2) * scale, y: (top + box.y + box.height / 2) * scale };
  }

  // The open toolbar popup, through the DevTools target whose address is the extension's popup page.
  async function popup() {
    const targets = await (await fetch('http://127.0.0.1:' + port + '/json/list')).json();
    const target = targets.find(t => t.type === 'page' && t.url.includes('/popup.html'));
    if (!target) throw new Error('toolbar popup is not open');
    const socket = new WebSocket(target.webSocketDebuggerUrl);
    await new Promise((resolve, reject) => { socket.onopen = resolve; socket.onerror = reject; });
    let next = 0;
    const evaluate = expression => new Promise(resolve => {
      const id = ++next;
      socket.addEventListener('message', function reply(message) {
        const data = JSON.parse(message.data);
        if (data.id !== id) return;
        socket.removeEventListener('message', reply);
        resolve(data.result && data.result.result ? data.result.result.value : null);
      });
      socket.send(JSON.stringify({ id, method: 'Runtime.evaluate', params: { expression, returnByValue: true } }));
    });
    const find = (kind, text, value, scope) => evaluate('(' + FIND + ')(' + [kind, text, value, scope]
      .map(v => JSON.stringify(v === undefined ? null : v)).join(', ') + ')');

    // Scrolls the popup with the wheel until the element is in view, then returns its center in screen pixels.
    async function point(kind, text, value, scope) {
      let p = await find(kind, text, value, scope);
      for (let tick = 0; p && p.off !== 0 && tick < 40; tick++) {
        const box = { left: p.box.left * scale, top: p.box.top * scale, right: p.box.right * scale, bottom: p.box.bottom * scale };
        if (at.x < box.left + 20 || at.x > box.right - 20 || at.y < box.top + 20 || at.y > box.bottom - 20) {
          await moveTo(Math.min(box.right - 60, Math.max(box.left + 60, at.x)), (box.top + box.bottom) / 2 + between(-60, 60));
        }
        xdo('click', p.off > 0 ? 5 : 4);
        await sleep(between(90, 130));
        p = await find(kind, text, value, scope);
        if (p && p.off === 0) {
          await sleep(260);
          p = await find(kind, text, value, scope);
        }
      }
      if (!p) throw new Error('popup has no ' + kind + ' ' + text);
      return { x: p.x * scale, y: p.y * scale };
    }

    // Drags a slider to about value, then steps it with the arrow keys to exactly value.
    async function setRange(id, value, options) {
      const from = await point('range', id);
      const to = await point('range', id, value);
      await drag(from, to, options);
      await sleep(between(150, 250));
      let current = Number((await find('range', id)).current);
      for (let i = 0; i < 40 && current !== value; i++) {
        xdo('key', current < value ? 'Right' : 'Left');
        await sleep(between(70, 110));
        current = Number((await find('range', id)).current);
      }
      return current;
    }

    return { point, setRange, evaluate, close: () => socket.close() };
  }

  return { moveTo, click, drag, wheel, type, pagePoint, popup, sleep, between, clicks,
    at: () => Object.assign({}, at),
    key: name => xdo('key', name) };
}

module.exports = { createInput };
