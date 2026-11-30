/*
 * Instant tooltips for the app rail.
 * Shows a rail control's name in a tooltip drawn like Proton's own the moment the pointer enters it or it gets
 * keyboard focus, for the rail's buttons, its » button and Proton's applications button while it sits in the rail.
 * Globals: none (runs once).
 * Doc: docs/notes/content/rail-tooltip.js.md
 */

(function () {
  const TARGETS = '#pcs-app-rail .pcs-rail-btn, #pcs-app-rail .pcs-rail-apps-slot, #pcs-rail-expand, ' +
    'html[data-pcs-left-rail][data-pcs-rail-apps-button]:not([data-pcs-rail-collapsed]) .logo-container .apps-dropdown-button';
  let tip = null;
  let current = null;
  // A clicked control shows no tooltip again until the pointer leaves it.
  let clicked = null;

  function targetOf(node) {
    return node instanceof Element ? node.closest(TARGETS) : null;
  }

  // The browser's own title tooltip waits about half a second. While the pointer is on a control its title is held
  // in data-pcs-tip-title, and it stays the control's name through aria-label, until the pointer leaves.
  function holdTitle(el) {
    const title = el.getAttribute('title');
    if (title === null) return;
    el.setAttribute('data-pcs-tip-title', title);
    el.removeAttribute('title');
    if (!el.hasAttribute('aria-label')) {
      el.setAttribute('aria-label', title);
      el.setAttribute('data-pcs-tip-label', '');
    }
  }

  function restoreTitle(el) {
    const title = el.getAttribute('data-pcs-tip-title');
    if (title === null) return;
    el.setAttribute('title', title);
    el.removeAttribute('data-pcs-tip-title');
    if (el.hasAttribute('data-pcs-tip-label')) {
      el.removeAttribute('aria-label');
      el.removeAttribute('data-pcs-tip-label');
    }
  }

  function show(el, fromPointer) {
    if (current && current !== el) hide();
    if (fromPointer) holdTitle(el);
    current = el;
    const text = el.getAttribute('aria-label') || el.getAttribute('title');
    // An open menu from the control covers the same place.
    if (!text || el.getAttribute('aria-expanded') === 'true' || !document.body) return;
    if (!tip) {
      tip = document.createElement('div');
      tip.id = 'pcs-rail-tooltip';
      // The control already carries the name for screen readers.
      tip.setAttribute('aria-hidden', 'true');
    }
    tip.textContent = text;
    const rect = el.getBoundingClientRect();
    tip.style.setProperty('--pcs-tip-x', `${rect.right}px`);
    tip.style.setProperty('--pcs-tip-y', `${rect.top + rect.height / 2}px`);
    if (tip.parentNode !== document.body) document.body.appendChild(tip);
  }

  function hide() {
    if (tip) tip.remove();
    if (current) restoreTitle(current);
    current = null;
  }

  document.addEventListener('pointerover', event => {
    const el = targetOf(event.target);
    if (el && el !== current && el !== clicked) show(el, true);
    else if (!el && current) hide();
  }, true);
  document.addEventListener('pointerout', event => {
    const next = targetOf(event.relatedTarget);
    if (current && next !== current) hide();
    if (clicked && next !== clicked) clicked = null;
  }, true);
  document.addEventListener('pointerdown', () => {
    if (!current) return;
    clicked = current;
    hide();
  }, true);
  document.addEventListener('focusin', event => {
    const el = targetOf(event.target);
    if (el && el.matches(':focus-visible')) show(el, false);
  }, true);
  document.addEventListener('focusout', event => {
    if (current && targetOf(event.target) === current) hide();
  }, true);
  document.addEventListener('keydown', event => { if (event.key === 'Escape' && current) hide(); }, true);
  document.addEventListener('scroll', () => { if (current) hide(); }, true);
  window.addEventListener('blur', () => { if (current) hide(); });
})();
