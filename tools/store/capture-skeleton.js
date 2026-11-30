/*
 * Demo mailbox capture for the store media, run in a signed-in Proton Mail inbox tab.
 * Builds one HTML file with Proton's CSS and page markup and none of the account's content: two blank message rows
 * and one blank folder and label row stay as templates, every other row, name, address, count and free text goes.
 * Globals: window.pcsDemoCapture (capture, drawer, appsMenu, strings, download).
 * Doc: docs/notes/tools/store/capture-skeleton.js.md
 */

(function () {
  const SYSTEM = /^(inbox|drafts|all-drafts|sent|all-sent|starred|archive|spam|trash|all-mail|almost-all-mail|snoozed|scheduled|outbox|add-folder|add-label|labels-settings|refresh-folder|unread-count|folders|labels)$/;
  const SYSTEM_PATH = /^\/u\/\d+\/(inbox|drafts|all-drafts|sent|all-sent|starred|archive|spam|trash|all-mail|almost-all-mail|snoozed|scheduled)$/;
  const UI_TEXT = /^[A-Za-z][A-Za-z &'’.,!?()/-]{0,48}$/;
  const DROP = 'script, noscript, iframe, img, picture, video, audio, canvas, object, embed, link, meta, style, template, ' +
    'input[type="hidden"], .dropdown, [class*="notifications-container"], .modal-two, [id^="pcs-"], [data-pcs-qs], ' +
    '[data-pcs-qs-menu], [data-pcs-custom-theme], [data-pcs-density-label], [data-pcs-density-item]';
  const SVG_ATTRS = new Set(['viewBox', 'd', 'fill', 'fill-rule', 'clip-rule', 'stroke', 'stroke-width', 'stroke-linecap',
    'stroke-linejoin', 'x', 'y', 'width', 'height', 'rx', 'ry', 'cx', 'cy', 'r', 'points', 'transform', 'xmlns',
    'xmlns:xlink', 'offset', 'stop-color', 'stop-opacity', 'gradientUnits', 'gradientTransform', 'x1', 'y1', 'x2', 'y2',
    'opacity', 'fill-opacity', 'clip-path', 'mask', 'preserveAspectRatio', 'focusable', 'fx', 'fy']);
  const ATTRS = new Set(['class', 'role', 'type', 'data-shortcut-target', 'aria-hidden', 'aria-expanded', 'aria-selected',
    'aria-checked', 'aria-pressed', 'aria-current', 'aria-haspopup', 'tabindex', 'disabled', 'checked', 'lang', 'dir',
    'data-theme-mode', 'data-theme-name', 'data-color', 'data-demo-custom']);
  const result = {};

  function protonCss() {
    const parts = [];
    for (const sheet of document.styleSheets) {
      const owner = sheet.ownerNode;
      if (owner && owner.id && owner.id.startsWith('pcs')) continue;
      if (sheet.href && !sheet.href.startsWith(location.origin)) continue;
      parts.push([...sheet.cssRules].map(rule => rule.cssText).join('\n'));
    }
    return parts.join('\n');
  }

  function zoneTexts(root, selectors) {
    const texts = new Set();
    root.querySelectorAll(selectors).forEach(zone => {
      const walker = document.createTreeWalker(zone, NodeFilter.SHOW_TEXT);
      while (walker.nextNode()) if (walker.currentNode.nodeValue.trim()) texts.add(walker.currentNode.nodeValue.trim().toLowerCase());
    });
    return texts;
  }

  function blank(el) {
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(node => { node.nodeValue = ''; });
  }

  // Free-text tails (message ids, folder and label names) become "x"; Proton's fixed lowercase tails stay.
  function testid(value, el) {
    const cut = value.indexOf(':');
    if (cut < 0) return /^[a-z][a-z0-9-]{0,40}$/i.test(value) ? value : 'x';
    const head = value.slice(0, cut);
    const tail = value.slice(cut + 1);
    if (head === 'message-item' || head === 'sidebar-label' || el.hasAttribute('data-demo-custom')) return head + ':x';
    return head + ':' + (/^[a-z0-9]+(-[a-z0-9]+)*$/.test(tail) ? tail : 'x');
  }

  function cleanTree(root, privateTexts) {
    root.querySelectorAll(DROP).forEach(el => el.remove());
    const refs = new Set();
    root.querySelectorAll('*').forEach(el => {
      for (const attr of el.attributes) {
        const m = attr.value.match(/(?:^#|url\(#)([^)\s]+)/);
        if (m && /href|fill|clip-path|mask|stroke/.test(attr.name)) refs.add(m[1]);
      }
    });
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const text = walker.currentNode.nodeValue.trim();
      if (text && (!UI_TEXT.test(text) || privateTexts.has(text.toLowerCase()))) walker.currentNode.nodeValue = '';
    }
    [root, ...root.querySelectorAll('*')].forEach(el => {
      const svg = el instanceof SVGElement;
      [...el.attributes].forEach(attr => {
        const name = attr.name;
        let keep = ATTRS.has(name) || (svg && SVG_ATTRS.has(name));
        if (name === 'class') el.setAttribute('class', [...el.classList].filter(c => !c.startsWith('pcs-')).join(' '));
        if (name === 'data-testid') { el.setAttribute(name, testid(attr.value, el)); keep = true; }
        if (name === 'id') keep = refs.has(attr.value) || /^select-value/.test(attr.value);
        if (name === 'href' || name === 'xlink:href') {
          if (attr.value.startsWith('#')) keep = true;
          else if (el.tagName === 'A') { el.setAttribute('href', SYSTEM_PATH.test(attr.value) ? attr.value : '#'); keep = true; }
        }
        if (name === 'data-shortcut-target') keep = /^[a-z][a-z -]*$/.test(attr.value);
        if (name === 'style') keep = !/url\(/i.test(attr.value) && !/--pcs/.test(attr.value);
        if (name === 'placeholder') keep = UI_TEXT.test(attr.value) && !privateTexts.has(attr.value.toLowerCase());
        if (!keep) el.removeAttribute(name);
      });
    });
  }

  // Message rows: one unread and one read row stay blank as templates. Custom folders and labels: one blank row each.
  function cutPrivate(body) {
    const rows = [...body.querySelectorAll('[data-testid^="message-item:"]')];
    const unread = rows.find(row => row.matches('.unread, [class*="unread"]'));
    const read = rows.find(row => row !== unread && !row.matches('.unread'));
    rows.forEach(row => { if (row !== unread && row !== read) row.remove(); else blank(row); });
    body.querySelectorAll('[data-testid^="navigation-link:"]').forEach(link => {
      if (!SYSTEM.test(link.getAttribute('data-testid').slice(16))) link.setAttribute('data-demo-custom', '');
    });
    const seen = new Set();
    body.querySelectorAll('[data-demo-custom]').forEach(link => {
      const item = link.closest('li') || link;
      const list = item.parentElement;
      if (seen.has(list)) item.remove();
      else { seen.add(list); blank(item); }
    });
    body.querySelectorAll('[data-testid="navigation-link:unread-count"], [data-testid="heading:userdropdown"], ' +
      '[data-testid="app-used-space"], [data-testid^="category-tab"] .navigation-counter-item').forEach(blank);
  }

  window.pcsDemoCapture = {
    capture() {
      const zones = '[data-testid^="message-item:"], [data-testid="heading:userdropdown"], [data-testid="app-used-space"], ' +
        '[data-testid^="navigation-link:"]';
      const privateTexts = zoneTexts(document, '[data-testid^="message-item:"], [data-testid="heading:userdropdown"]');
      document.querySelectorAll('[data-testid^="navigation-link:"]').forEach(link => {
        if (!SYSTEM.test(link.getAttribute('data-testid').slice(16))) zoneTexts(link.closest('li') || link, '*').forEach(t => privateTexts.add(t));
      });
      const html = document.documentElement.cloneNode(true);
      const body = html.querySelector('body');
      cutPrivate(body);
      cleanTree(html, privateTexts);
      html.querySelector('head').innerHTML = '<meta charset="utf-8"><title>Proton Mail</title>';
      result.html = html;
      result.css = protonCss();
      result.zones = zones;
      result.privateCount = privateTexts.size;
      result.privateTexts = privateTexts;
      return this.summary();
    },
    // The open quick settings panel, cleaned the same way, kept as a template.
    drawer() {
      const panel = document.querySelector('.drawer-app-view.quickSettings');
      if (!panel) return 'no quick settings panel open';
      const copy = panel.cloneNode(true);
      cleanTree(copy, result.privateTexts || new Set());
      result.drawer = copy;
      return this.summary();
    },
    // Proton's applications menu, opened and closed again: its links point at each app's /u/0 address, and image
    // icons (Lumo's SVG file) come along as text, so the demo can serve them at the same paths.
    async appsMenu() {
      const button = document.querySelector('.logo-container .apps-dropdown-button');
      if (!button) return 'no applications button';
      button.click();
      await new Promise(resolve => setTimeout(resolve, 1200));
      const menu = [...document.querySelectorAll('.apps-dropdown')].find(el => el.id !== 'pcs-rail-apps-menu');
      if (!menu) return 'applications menu did not open';
      const copy = menu.cloneNode(true);
      const hrefs = [...menu.querySelectorAll('a')].map(a => new URL(a.href).origin + new URL(a.href).pathname.replace(/\/u\/\d+/, '/u/0'));
      const images = {};
      const slots = [];
      for (const img of copy.querySelectorAll('img[src]')) {
        const src = new URL(img.getAttribute('src'), location.href);
        if (src.origin === location.origin && src.pathname.endsWith('.svg')) images[src.pathname] = await (await fetch(src.href)).text();
        slots.push({ cls: img.className, src: src.pathname });
        const slot = document.createElement('span');
        slot.className = 'demo-img-slot';
        img.replaceWith(slot);
      }
      button.click();
      cleanTree(copy, result.privateTexts || new Set());
      copy.querySelectorAll('a').forEach((a, i) => a.setAttribute('href', hrefs[i]));
      copy.querySelectorAll('.demo-img-slot').forEach((slot, i) => {
        const img = document.createElement('img');
        img.className = slots[i].cls;
        img.setAttribute('src', slots[i].src);
        slot.replaceWith(img);
      });
      result.apps = copy;
      result.appImages = images;
      return this.summary();
    },
    // Every text and placeholder that stayed, for a review before the file leaves the tab.
    strings(from, count) {
      const seen = new Set();
      [result.html, result.drawer, result.apps].filter(Boolean).forEach(root => {
        const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
        while (walker.nextNode()) if (walker.currentNode.nodeValue.trim()) seen.add(walker.currentNode.nodeValue.trim());
        root.querySelectorAll('[placeholder]').forEach(el => seen.add('placeholder=' + el.getAttribute('placeholder')));
      });
      const list = [...seen];
      return list.length + ': ' + list.slice(from, from + count).join(' | ');
    },
    file() {
      let template = result.drawer ? '<template id="demo-drawer">' + result.drawer.outerHTML + '</template>' : '';
      if (result.apps) {
        template += '<template id="demo-apps-menu">' + result.apps.outerHTML + '</template>' +
          '<script type="application/json" id="demo-app-images">' + JSON.stringify(result.appImages).replace(/</g, '\x5cu003c') + '</script>';
      }
      const html = result.html.outerHTML.replace('</head>', '<style id="demo-proton-css">' + result.css + '</style></head>')
        .replace('</body>', template + '</body>');
      return '<!DOCTYPE html>\n' + html;
    },
    summary() {
      const file = this.file();
      return { kb: Math.round(file.length / 1024), cssKb: Math.round(result.css.length / 1024), private: result.privateCount,
        rows: result.html.querySelectorAll('[data-testid^="message-item:"]').length, drawer: !!result.drawer,
        apps: result.apps ? result.apps.querySelectorAll('a').length : 0, appImages: Object.keys(result.appImages || {}),
        width: innerWidth, pcsLeft: (file.match(/pcs-|data-pcs/g) || []).length };
    },
    download() {
      const link = document.createElement('a');
      link.href = URL.createObjectURL(new Blob([this.file()], { type: 'text/html' }));
      link.download = 'proton-demo-skeleton.html';
      link.click();
      return 'download started';
    }
  };
})();
