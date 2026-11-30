/*
 * Tab bar for the extension popup.
 * Shows the panel of the clicked tab and moves between tabs with ArrowLeft, ArrowRight, Home and End.
 * Globals: PCS.enableTabs.
 * Doc: docs/notes/popup/tabs.js.md
 */

globalThis.PCS = globalThis.PCS || {};

PCS.enableTabs = function (tablist) {
  const tabs = [...tablist.querySelectorAll('[role="tab"]')];

  function select(tab) {
    tabs.forEach(other => {
      const selected = other === tab;
      other.setAttribute('aria-selected', String(selected));
      other.tabIndex = selected ? 0 : -1;
      document.getElementById(other.getAttribute('aria-controls')).hidden = !selected;
    });
  }

  tabs.forEach(tab => tab.addEventListener('click', () => select(tab)));

  tablist.addEventListener('keydown', event => {
    const index = tabs.indexOf(document.activeElement);
    if (index < 0) return;
    let next = null;
    if (event.key === 'ArrowRight') next = tabs[(index + 1) % tabs.length];
    if (event.key === 'ArrowLeft') next = tabs[(index - 1 + tabs.length) % tabs.length];
    if (event.key === 'Home') next = tabs[0];
    if (event.key === 'End') next = tabs[tabs.length - 1];
    if (!next) return;
    event.preventDefault();
    select(next);
    next.focus();
  });
};
