/*
 * Single-choice button group for the extension popup.
 * Renders one radio button per option, marks the chosen one, and moves the choice with arrow keys.
 * Used by the density controls and the theme cards.
 * Globals: PCS.renderChoiceGroup.
 * Doc: docs/notes/popup/choice-group.js.md
 */

globalThis.PCS = globalThis.PCS || {};

// buildContent(value, text) returns the button content. Plain text when it is not given.
PCS.renderChoiceGroup = function (container, options, value, onPick, buildContent) {
  container.textContent = '';
  const buttons = options.map(([optionValue, text]) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('role', 'radio');
    button.dataset.value = optionValue;
    button.setAttribute('aria-label', text);
    if (buildContent) button.appendChild(buildContent(optionValue, text));
    else button.textContent = text;
    container.appendChild(button);
    return button;
  });

  // A value that matches no option (Custom density) checks none, and the first button takes the tab stop.
  function mark(chosen) {
    const any = buttons.some(button => button.dataset.value === chosen);
    buttons.forEach((button, index) => {
      const on = button.dataset.value === chosen;
      button.setAttribute('aria-checked', String(on));
      button.tabIndex = on || (!any && index === 0) ? 0 : -1;
    });
  }

  function pick(button) {
    mark(button.dataset.value);
    onPick(button.dataset.value);
  }

  buttons.forEach(button => button.addEventListener('click', () => pick(button)));
  container.onkeydown = event => {
    const index = buttons.indexOf(document.activeElement);
    if (index < 0) return;
    const step = event.key === 'ArrowRight' || event.key === 'ArrowDown' ? 1
      : event.key === 'ArrowLeft' || event.key === 'ArrowUp' ? -1 : 0;
    if (!step) return;
    event.preventDefault();
    const next = buttons[(index + step + buttons.length) % buttons.length];
    pick(next);
    next.focus();
  };

  mark(value);
};
