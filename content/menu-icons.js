/*
 * Image icons in Proton's applications menu.
 * Proton draws Lumo's tile as an SVG file it requests each time the menu opens. While that file has not loaded, the
 * tile shows the same SVG from the rail's icon cache (pcsRailIcons), so the tile is never blank.
 * Globals: PCS.fillAppMenuImages.
 * Doc: docs/notes/content/menu-icons.js.md
 */

globalThis.PCS = globalThis.PCS || {};

// icons is { itemId: svgMarkup } from PCS.loadRailIcons. Called by content/rail-boot.js on each page change.
PCS.fillAppMenuImages = function (icons) {
  document.querySelectorAll(PCS.PROTON_APPS_MENU + ' a[href] img[src]').forEach(img => {
    if (img.complete && img.naturalWidth > 0) return;
    const item = PCS.railAppForUrl(new URL(img.closest('a').getAttribute('href'), location.href));
    if (!item || !icons[item.id] || img.src.startsWith('data:')) return;
    img.src = 'data:image/svg+xml,' + encodeURIComponent(icons[item.id]);
  });
};
