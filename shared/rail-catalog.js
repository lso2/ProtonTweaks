/*
 * App rail catalog shared by the content scripts and the popup.
 * Lists every Proton application from the Proton applications menu and every side panel from Proton's
 * right rail, in that order, with the items the rail shows by default and their default order.
 * Globals: PCS.RAIL_ITEMS, PCS.RAIL_DEFAULT_ITEMS, PCS.RAIL_DEFAULT_ORDER, PCS.railAppUrl, PCS.railAppForUrl,
 *          PCS.railEnabledHere.
 * Doc: docs/notes/shared/rail-catalog.js.md
 */

globalThis.PCS = globalThis.PCS || {};

// kind 'app' opens the application. kind 'panel' clicks the matching button in Proton's hidden right rail.
// muted redraws part of an icon for Muted color icons: dropFills removes Proton's shapes with those fills, reshape
// swaps one shape's outline (its d attribute) and overlay is drawn on top. Calendar's body fills its date corner
// in Proton's own shading, with a large white 31 bottom left in round strokes like the Sheets plus.
// iconFrom draws another item's icon (and its muted redraw). iconScale shrinks an icon whose shapes fill its whole
// box: Proton's app logos fill 78% of theirs (28 of 36 units). mutedLift brightens a logo before the duotone scale.
// appsButton marks applications whose logo bar has Proton's applications button, measured on each site, so the
// rail's apps slot draws at first paint.
PCS.RAIL_ITEMS = [
  { id: 'mail', kind: 'app', name: 'Mail', host: 'mail.proton.me', path: '/', fallback: 'envelope', appsButton: true },
  { id: 'calendar', kind: 'app', name: 'Calendar', host: 'calendar.proton.me', path: '', fallback: 'calendar-days',
    appsButton: true,
    muted: {
      dropFills: ['#B8D7FF', '#8F69FF'],
      reshape: {
        from: 'M23.643 10H4v16.119A2.88 2.88 0 0 0 6.881 29H17l5.251-7.877A3.411 3.411 0 0 1 25.41 19H26v-6.643A2.357 2.357 0 0 0 23.643 10Z',
        to: 'M23.643 10H4v16.119A2.88 2.88 0 0 0 6.881 29H29.12A2.88 2.88 0 0 0 32 26.12V19H26v-6.643A2.357 2.357 0 0 0 23.643 10Z'
      },
      overlay: '<path fill="none" stroke="#FFFFFF" stroke-opacity="0.75" stroke-width="2.4" stroke-linecap="round" ' +
        'stroke-linejoin="round" ' +
        'd="M7.5 18.3H12.5L9.8 21.6C11.8 21.6 12.9 22.8 12.9 24.3C12.9 26 11.6 27 10.1 27C9 27 8 26.5 7.5 25.7' +
        'M16 19.6L18.2 18.3V27"/>'
    } },
  { id: 'vpn', kind: 'app', name: 'VPN', host: 'account.proton.me', path: '/vpn', fallback: 'shield-halved', appsButton: true },
  { id: 'drive', kind: 'app', name: 'Drive', host: 'drive.proton.me', path: '', fallback: 'hard-drive', appsButton: true },
  { id: 'docs', kind: 'app', name: 'Docs', host: 'docs.proton.me', path: '', fallback: 'file-lines', appsButton: true },
  { id: 'sheets', kind: 'app', name: 'Sheets', host: 'sheets.proton.me', path: '', fallback: 'table' },
  { id: 'pass', kind: 'app', name: 'Pass', host: 'pass.proton.me', path: '', fallback: 'key' },
  { id: 'wallet', kind: 'app', name: 'Wallet', host: 'wallet.proton.me', path: '', fallback: 'wallet', appsButton: true },
  { id: 'lumo', kind: 'app', name: 'Lumo', host: 'lumo.proton.me', path: '', fallback: 'robot',
    // The cat's purples are darker than the other logos: x1.65 brings its mean luminance to theirs (0.6).
    mutedLift: 1.65,
    // Proton's cat without the tag hanging from its collar (the tag and its center). The viewBox centers the head and
    // collar with their width at 78% of the box, the share Proton's other app logos fill.
    trim: {
      dropPaths: ['M99.2254 182.728', 'M99.2334 164.57'],
      viewBox: '0 -12 199 199'
    }
  },
  { id: 'meet', kind: 'app', name: 'Meet', host: 'meet.proton.me', path: '', fallback: 'video' },
  { id: 'panel-calendar', kind: 'panel', name: 'Calendar side panel', testid: 'calendar-drawer-app-button:calendar-icon', fallback: 'calendar-check',
    iconFrom: 'calendar' },
  { id: 'panel-contacts', kind: 'panel', name: 'Contacts', testid: 'contacts-drawer-app-button:contacts-icon', fallback: 'address-book' },
  { id: 'panel-security', kind: 'panel', name: 'Security center', testid: 'security-center-drawer-app-button:security-center-icon', fallback: 'user-shield',
    iconScale: 0.79 },
  { id: 'panel-vpn', kind: 'panel', name: 'VPN side panel', testid: 'vpn-drawer-app-button:vpn-icon', fallback: 'shield-halved' },
  { id: 'panel-referral', kind: 'panel', name: 'Referral', testid: 'referral-drawer-app-button:referral-icon', fallback: 'gift',
    iconScale: 0.77 }
];

PCS.RAIL_DEFAULT_ITEMS = ['mail', 'calendar', 'drive', 'docs', 'sheets', 'vpn', 'pass',
  'panel-calendar', 'panel-contacts', 'panel-security', 'panel-vpn', 'panel-referral'];

// Default rail order (2.12.0): the catalog order with Pass directly above VPN. The catalog keeps Proton's menu order.
PCS.RAIL_DEFAULT_ORDER = ['mail', 'calendar', 'pass', 'vpn', 'drive', 'docs', 'sheets', 'wallet', 'lumo', 'meet',
  'panel-calendar', 'panel-contacts', 'panel-security', 'panel-vpn', 'panel-referral'];

// Proton links carry the signed-in account index, as in https://drive.proton.me/u/1.
PCS.railAppUrl = function (item, pathname) {
  const match = /\/u\/(\d+)/.exec(pathname);
  const account = match ? match[1] : '0';
  return `https://${item.host}/u/${account}${item.path}`;
};

// The application a URL belongs to (a URL object or location): same host, and for an application with a path
// (VPN on account.proton.me) that path segment. Null for other pages, such as Proton's account settings.
PCS.railAppForUrl = function (url) {
  return PCS.RAIL_ITEMS.find(item => item.kind === 'app' && item.host === url.host &&
    (item.path === '' || item.path === '/' || (url.pathname + '/').includes(item.path + '/'))) || null;
};

// The rail shows when Apps on the left is on and the current application is in settings.railApps.
PCS.railEnabledHere = function (settings, url) {
  const app = PCS.railAppForUrl(url);
  return settings.leftRail && app !== null && settings.railApps.includes(app.id);
};
