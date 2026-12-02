/*
 * App rail renderer.
 * Builds the compact left rail (nav#pcs-app-rail, outside Proton's React root) from the enabled rail items,
 * in Proton's own icon colors or in the theme's muted color with their shading kept. Applications sit at the top and
 * side panels at the bottom above the « button, or swapped, each group under an optional label. Rebuilds on changes.
 * Globals: PCS.renderRail, PCS.railIconElement, PCS.railAppLink.
 * Doc: docs/notes/content/app-rail.js.md
 */

globalThis.PCS = globalThis.PCS || {};

(function () {
  // Proton's applications button icon (16x16, mail.proton.me 5.0.143.7, 2026-11-28).
  const PROTON_APPS_GLYPH = '<svg class="pcs-rail-apps-glyph" viewBox="0 0 16 16" aria-hidden="true">' +
    '<path fill-rule="evenodd" clip-rule="evenodd" d="M5.333 2.667H4c-.736 0-1.333.597-1.333 1.333v1.333c0 .737.597 1.334 1.333 1.334h1.333c.737 0 1.334-.597 1.334-1.334V4c0-.736-.597-1.333-1.334-1.333ZM4 2a2 2 0 0 0-2 2v1.333a2 2 0 0 0 2 2h1.333a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H4Zm8 .667h-1.333c-.737 0-1.334.597-1.334 1.333v1.333c0 .737.597 1.334 1.334 1.334H12c.736 0 1.333-.597 1.333-1.334V4c0-.736-.597-1.333-1.333-1.333ZM10.667 2a2 2 0 0 0-2 2v1.333a2 2 0 0 0 2 2H12a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2h-1.333ZM12 9.333h-1.333c-.737 0-1.334.597-1.334 1.334V12c0 .736.597 1.333 1.334 1.333H12c.736 0 1.333-.597 1.333-1.333v-1.333c0-.737-.597-1.334-1.333-1.334Zm-1.333-.666a2 2 0 0 0-2 2V12a2 2 0 0 0 2 2H12a2 2 0 0 0 2-2v-1.333a2 2 0 0 0-2-2h-1.333Zm-5.334.666H4c-.736 0-1.333.597-1.333 1.334V12c0 .736.597 1.333 1.333 1.333h1.333c.737 0 1.334-.597 1.334-1.333v-1.333c0-.737-.597-1.334-1.334-1.334ZM4 8.667a2 2 0 0 0-2 2V12a2 2 0 0 0 2 2h1.333a2 2 0 0 0 2-2v-1.333a2 2 0 0 0-2-2H4Z"/></svg>';

  let lastSignature = '';

  function svgUri(markup) {
    return 'url("data:image/svg+xml,' + encodeURIComponent(markup) + '")';
  }

  function duotoneDefs() {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', 'pcs-rail-defs');
    svg.setAttribute('aria-hidden', 'true');
    PCS.setMarkup(svg, PCS.RAIL_DUOTONE_FILTERS + PCS.RAIL_MONOKAI_FILTERS);
    return svg;
  }

  // Applies the catalog's muted redraw: removes Proton's shapes with a fill in dropFills, swaps the outline
  // reshape.from for reshape.to, and inserts overlay as the last shape inside the <svg>.
  // trim: shapes to drop (by the start of their path data) and a new viewBox, for every color version.
  function trimmedMarkup(item, markup) {
    const trim = item.trim;
    if (!trim) return markup;
    let out = markup;
    (trim.dropPaths || []).forEach(start => {
      const at = out.indexOf(`d="${start}`);
      if (at < 0) return;
      const open = out.lastIndexOf('<path', at);
      const tagEnd = out.indexOf('>', at);
      // <path .../> ends at its own tag. <path ...></path> ends after the closing tag.
      const end = out[tagEnd - 1] === '/' ? tagEnd + 1 : out.indexOf('</path>', tagEnd) + '</path>'.length;
      out = out.slice(0, open) + out.slice(end);
    });
    if (trim.viewBox) out = out.replace(/viewBox="[^"]*"/, `viewBox="${trim.viewBox}"`);
    return out;
  }

  function mutedMarkup(item, markup) {
    const redraw = item.muted;
    if (!redraw) return markup;
    let out = markup;
    (redraw.dropFills || []).forEach(fill => {
      out = out.replace(new RegExp(`<path[^>]*\\sfill="${fill}"[^>]*>(</path>)?`, 'gi'), '');
    });
    if (redraw.reshape) out = out.replace(`d="${redraw.reshape.from}"`, `d="${redraw.reshape.to}"`);
    if (redraw.overlay) out = out.replace(/<\/svg>\s*$/, redraw.overlay + '</svg>');
    return out;
  }

  // An application's icon: Proton's in its colors or muted, or the fallback glyph. Also used by content/rail-apps-menu.js.
  function iconElement(item, icons, muted) {
    const source = item.iconFrom ? PCS.RAIL_ITEMS.find(other => other.id === item.iconFrom) : item;
    // Fallback glyphs are single-color, so they render as a mask in the rail icon color.
    if (!icons[source.id]) {
      const span = document.createElement('span');
      span.className = 'pcs-rail-mask';
      span.style.setProperty('--pcs-icon', svgUri(PCS.railFallbackSvg(item.fallback)));
      return span;
    }
    const img = document.createElement('img');
    img.className = muted ? 'pcs-rail-img pcs-rail-duotone' : 'pcs-rail-img';
    img.alt = '';
    const markup = trimmedMarkup(source, icons[source.id]);
    img.src = 'data:image/svg+xml,' + encodeURIComponent(muted ? mutedMarkup(source, markup) : markup);
    if (item.iconScale) img.style.setProperty('--pcs-icon-scale', String(item.iconScale));
    if (muted && source.mutedLift) img.style.setProperty('--pcs-icon-lift', `brightness(${source.mutedLift})`);
    return img;
  }

  PCS.railIconElement = iconElement;

  // A link to an application. sameTab: the link opens in this tab. The current application always does.
  // Also used by content/rail-apps-menu.js.
  PCS.railAppLink = function (item, sameTab) {
    const el = document.createElement('a');
    el.href = PCS.railAppUrl(item, location.pathname);
    const here = PCS.railAppForUrl(location);
    if (!sameTab && !(here && here.id === item.id)) {
      el.target = '_blank';
      el.rel = 'noopener';
    }
    return el;
  };

  function itemElement(item, icons, muted, sameTab) {
    let el;
    if (item.kind === 'app') {
      el = PCS.railAppLink(item, sameTab);
    } else {
      el = document.createElement('button');
      el.type = 'button';
      el.addEventListener('click', () => {
        const source = document.querySelector(`[data-testid="${item.testid}"]`);
        if (source) source.click();
      });
      if (PCS.panelHasNotification(item)) {
        const dot = document.createElement('span');
        dot.className = 'pcs-rail-dot';
        el.appendChild(dot);
      }
    }
    // The name shows in content/rail-tooltip.js's tooltip, so there is no title with the browser's delayed one.
    el.className = 'pcs-rail-btn';
    el.setAttribute('aria-label', item.name);
    el.dataset.pcsRailItem = item.id;
    el.prepend(iconElement(item, icons, muted));
    return el;
  }

  // Small label above a group's icons, so it reads as Proton's apps or side panels.
  function groupLabel(text) {
    const label = document.createElement('div');
    label.className = 'pcs-rail-label';
    label.textContent = text;
    label.setAttribute('aria-hidden', 'true');
    return label;
  }

  // onCollapse is called by the « button at the bottom of the rail.
  PCS.renderRail = function (settings, icons, onCollapse, appsButtonHere) {
    if (!document.body) return;
    let rail = document.getElementById('pcs-app-rail');
    if (!rail) {
      rail = document.createElement('nav');
      rail.id = 'pcs-app-rail';
      // Proton's sidebar is a .ui-prominent area. The class gives the rail the sidebar's colors in every theme.
      rail.className = 'ui-prominent';
      rail.setAttribute('aria-label', 'Proton apps');
      lastSignature = '';
    }
    if (rail.parentNode !== document.body) document.body.appendChild(rail);

    // Enabled items in the stored order. One group is placed at the top, the other at the bottom above the « button.
    const items = settings.railOrder.map(id => PCS.RAIL_ITEMS.find(item => item.id === id))
      .filter(item => item && settings.railItems.includes(item.id));
    const apps = items.filter(item => item.kind === 'app');
    // With Icon colors on Solid or Monokai, the icons are drawn through the duotone scales. On Default, Proton's colors
    // are unchanged.
    const muted = settings.railIconColors !== 'default';
    // A side panel shows only where Proton offers it (its button is in Proton's right rail on this page).
    const panels = items.filter(item => item.kind === 'panel' && document.querySelector(`[data-testid="${item.testid}"]`));
    const appsOnTop = !settings.railPanelsOnTop;
    // On sites where Proton's logo bar has an applications button, the button is placed in the rail's top slot
    // (app-rail.css). With appsButtonHere read from the catalog and earlier visits, the slot is in place before the
    // button is rendered.
    const appsButton = settings.railAppsButton &&
      (appsButtonHere || !!document.querySelector('.logo-container .apps-dropdown-button'));
    const signature = JSON.stringify([
      muted, appsButton,
      settings.railPanelsOnTop, settings.railAppsLabel, settings.railPanesLabel, settings.railSameTab,
      panels.map(item => item.id),
      items.map(item => [item.id, icons[item.iconFrom || item.id] ? icons[item.iconFrom || item.id].length : 0,
        item.kind === 'panel' && PCS.panelHasNotification(item)]),
      location.pathname.split('/').slice(0, 3).join('/')
    ]);
    if (signature === lastSignature) return;
    lastSignature = signature;

    rail.textContent = '';
    rail.appendChild(duotoneDefs());
    if (appsButton) {
      // A copy of Proton's glyph shows until Proton's own button, placed over it, has rendered. Where Proton hides its
      // button (its small-window layout), the slot opens content/rail-apps-menu.js.
      const slot = document.createElement('button');
      slot.type = 'button';
      slot.className = 'pcs-rail-apps-slot';
      slot.setAttribute('aria-label', 'Proton applications');
      slot.setAttribute('aria-haspopup', 'dialog');
      slot.setAttribute('aria-expanded', 'false');
      PCS.setMarkup(slot, PROTON_APPS_GLYPH);
      rail.appendChild(slot);
    }
    const bottom = document.createElement('div');
    bottom.className = 'pcs-rail-bottom';
    const appsGroup = appsOnTop ? rail : bottom;
    const panelsGroup = appsOnTop ? bottom : rail;
    // Each group starts with its label (APPS and PANES are off by default), then its items.
    const addPanels = () => {
      if (panels.length && settings.railPanesLabel) panelsGroup.appendChild(groupLabel('Panes'));
      panels.forEach(item => panelsGroup.appendChild(itemElement(item, icons, muted, settings.railSameTab)));
    };
    const addApps = () => {
      if (apps.length && settings.railAppsLabel) appsGroup.appendChild(groupLabel('Apps'));
      apps.forEach(item => appsGroup.appendChild(itemElement(item, icons, muted, settings.railSameTab)));
    };
    if (appsOnTop) { addApps(); addPanels(); } else { addPanels(); addApps(); }
    bottom.appendChild(PCS.railCollapseButton(onCollapse));
    rail.appendChild(bottom);
  };
})();
