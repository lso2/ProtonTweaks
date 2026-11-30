/*
 * Content script entry point for the app rail.
 * Loads settings and cached icons, keeps the left rail rendered, picks up Proton's icons whenever the
 * applications menu or the right rail shows them, reads the menu once when application icons are missing,
 * and saves the rail's collapsed state from its « and » buttons.
 * Globals: none (runs once, reads PCS.* from shared/*.js and content/rail-*.js, content/app-rail.js).
 * The toned icon filter (content/rail-tone.js) is refreshed after each render, and image icons in Proton's open
 * applications menu are filled from the cache while their files load (content/menu-icons.js).
 * Doc: docs/notes/content/rail-boot.js.md
 */

(async function () {
  // The three reads run together, so the first draw waits for one storage round trip.
  let [settings, icons, appsHosts] = await Promise.all([PCS.loadSettings(), PCS.loadRailIcons(), PCS.loadAppsButtonHosts()]);
  let drawn = false;
  // Application icon files being fetched, so an open menu starts each fetch once.
  const fetching = new Set();
  let iconsJson = JSON.stringify(icons);
  let timer = 0;
  let reading = false;
  let menuReadDone = false;
  let observer = null;

  function mergeIcons(found) {
    const next = Object.assign({}, icons, found);
    const nextJson = JSON.stringify(next);
    if (nextJson === iconsJson) return;
    icons = next;
    iconsJson = nextJson;
    PCS.saveRailIcons(next).catch(err => console.log('[PCS] rail icon save failed:', err.message));
  }

  function setCollapsed(collapsed) {
    PCS.updateSettings(s => { s.railCollapsed = collapsed; })
      .catch(err => console.log('[PCS] rail collapse save failed:', err.message));
  }
  function collapseRail() { setCollapsed(true); }
  function expandRail() { setCollapsed(false); }

  function missingAppIcons() {
    return PCS.RAIL_ITEMS.some(item => item.kind === 'app' && !icons[item.id]);
  }

  function update() {
    timer = 0;
    // An extension reload leaves this script running in open tabs without chrome.* access.
    if (!chrome.runtime || !chrome.runtime.id) {
      if (observer) observer.disconnect();
      return;
    }
    if (!reading && document.querySelector(PCS.PROTON_APPS_MENU + ' a[href] svg')) {
      mergeIcons(PCS.readAppMenuIcons());
      const missing = PCS.readAppMenuImageUrls();
      Object.keys(missing).forEach(id => { if (icons[id] || fetching.has(id)) delete missing[id]; });
      Object.keys(missing).forEach(id => fetching.add(id));
      if (Object.keys(missing).length) PCS.fetchSvgIcons(missing).then(mergeIcons);
    }
    mergeIcons(PCS.readPanelIcons());
    PCS.fillAppMenuImages(icons);
    rememberAppsButton();
    if (!PCS.railEnabledHere(settings, location) || !document.body) return;
    PCS.renderRail(settings, icons, collapseRail, appsButtonHere());
    PCS.applyRailTone(settings);
    PCS.ensureRailExpandButton(expandRail);
    drawn = true;

    if (!menuReadDone && !reading && missingAppIcons() && document.querySelector('.apps-dropdown-button')) {
      reading = true;
      PCS.readAppMenuHidden().then(found => {
        reading = false;
        menuReadDone = true;
        mergeIcons(found);
        PCS.renderRail(settings, icons, collapseRail, appsButtonHere());
        PCS.applyRailTone(settings);
      });
    }
  }

  // The apps slot draws when the catalog marks this application's logo bar as having Proton's applications button,
  // or an earlier visit found one on this site.
  function appsButtonHere() {
    const app = PCS.railAppForUrl(location);
    return (app !== null && app.appsButton === true) || appsHosts.includes(location.host);
  }

  function rememberAppsButton() {
    if (appsHosts.includes(location.host) || !document.querySelector('.logo-container .apps-dropdown-button')) return;
    appsHosts = appsHosts.concat(location.host);
    PCS.saveAppsButtonHosts(appsHosts).catch(err => console.log('[PCS] apps button host save failed:', err.message));
  }

  // The first draw runs in the MutationObserver callback that sees <body>, before the browser paints.
  // Later updates wait 150ms, which keeps the work off Proton's busy DOM updates.
  function schedule() {
    if (!drawn && document.body) {
      update();
      return;
    }
    if (!timer) timer = setTimeout(update, 150);
  }

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== 'local' || !changes[PCS.SETTINGS_KEY]) return;
    settings = PCS.normalizeSettings(changes[PCS.SETTINGS_KEY].newValue);
    update();
  });

  observer = new MutationObserver(schedule);
  observer.observe(document.documentElement, { childList: true, subtree: true });
  schedule();
})();
