/*
 * Room for the New message text button beside Proton's logo, for compose-button.css.
 * Measures the space between the end of Proton's logo in the logo bar and the end of the button's slot, and writes
 * it to --pcs-compose-room on <html>, so the button fits there and Proton's logo keeps its full size.
 * Globals: none (runs once).
 * Doc: docs/notes/content/compose-room.js.md
 */

(function () {
  const root = document.documentElement;
  // Space kept between the logo and the button.
  const GAP = 8;
  let watched = null;

  function measure() {
    const bar = document.querySelector('.sidebar:not(.sidebar--collapsed) .logo-container');
    const logo = bar && bar.querySelector(':scope > a svg');
    const slot = bar && bar.nextElementSibling;
    if (!logo || !slot) return;
    const slotEnd = slot.getBoundingClientRect().right - parseFloat(getComputedStyle(slot).paddingInlineEnd);
    const value = Math.max(0, Math.floor(slotEnd - logo.getBoundingClientRect().right - GAP)) + 'px';
    if (root.style.getPropertyValue('--pcs-compose-room') !== value) root.style.setProperty('--pcs-compose-room', value);
  }

  const resize = new ResizeObserver(measure);

  // Proton renders the logo bar after the page starts and may replace it, so the watched node follows the page.
  function check() {
    const bar = document.querySelector('.sidebar:not(.sidebar--collapsed) .logo-container');
    if (bar === watched) return;
    resize.disconnect();
    watched = bar;
    if (bar) resize.observe(bar);
  }

  new MutationObserver(check).observe(root, { childList: true, subtree: true });
  window.addEventListener('resize', measure);
  check();
})();
