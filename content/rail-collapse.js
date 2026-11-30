/*
 * Collapse and expand controls for the app rail.
 * Builds the « button at the bottom of the left rail and keeps the » button that brings the rail back,
 * both drawn with the double-chevron path of Proton's sidebar collapse button.
 * Globals: PCS.railCollapseButton, PCS.ensureRailExpandButton.
 * Doc: docs/notes/content/rail-collapse.js.md
 */

globalThis.PCS = globalThis.PCS || {};

(function () {
  // Proton's sidebar collapse icon (16x16, read from .sidebar-collapse-button on 2026-11-28). It is drawn here
  // directly: the rail is built before Proton renders its sidebar, so there is nothing to copy at that point.
  const PROTON_CHEVRONS_LEFT = 'M7.776 3.831a.5.5 0 0 0-.75-.661L3.175 7.537a.7.7 0 0 0 0 .926l3.85 4.367a.5.5 0 1 0 ' +
    '.75-.661L4.1 8l3.676-4.169Zm5.1 0a.5.5 0 0 0-.75-.661l-3.85 4.367a.7.7 0 0 0 0 .926l3.85 4.367a.5.5 0 0 0 ' +
    '.75-.661L9.202 8l3.676-4.169Z';

  function chevronIcon() {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 16 16');
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('fill-rule', 'evenodd');
    path.setAttribute('d', PROTON_CHEVRONS_LEFT);
    svg.appendChild(path);
    return svg;
  }

  function control(className, label, onClick) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = className;
    button.setAttribute('aria-label', label);
    const icon = chevronIcon();
    icon.setAttribute('aria-hidden', 'true');
    icon.classList.add('pcs-rail-chevron');
    button.appendChild(icon);
    button.addEventListener('click', onClick);
    return button;
  }

  PCS.railCollapseButton = function (onCollapse) {
    return control('pcs-rail-btn pcs-rail-collapse', 'Hide app rail', onCollapse);
  };

  // The » button is shown by app-rail.css only while the rail is collapsed.
  PCS.ensureRailExpandButton = function (onExpand) {
    if (!document.body) return;
    let button = document.getElementById('pcs-rail-expand');
    if (!button) {
      button = control('pcs-rail-expand ui-prominent', 'Show app rail', onExpand);
      button.id = 'pcs-rail-expand';
    }
    if (button.parentNode !== document.body) document.body.appendChild(button);
  };
})();
