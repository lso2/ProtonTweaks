/*
 * Monokai colors on the popup's controls.
 * While Side Rail Icon colors is Monokai with Include popup colors on, switches and slider handles step through a
 * repeating Monokai order in page order, each kind counted on its own from red, in the muted or the bright set. Switch
 * knobs are white with a darker edge. popup.css and popup-theme.css read the variables.
 * Globals: PCS.applyMonokaiControls.
 * Doc: docs/notes/popup/monokai-controls.js.md
 */

globalThis.PCS = globalThis.PCS || {};

(function () {
  // Monokai's colors, and the dimmer set Muted colors uses (picked by hand for the popup).
  const BRIGHT = { red: '#f92672', purple: '#ae81ff', green: '#a6e22e', blue: '#66d9ef', orange: '#fd971f' };
  const MUTED = { red: '#c62962', purple: '#745e9c', green: '#8fbe31', blue: '#5fa8b6', orange: '#cb7e24' };
  const ORDER = ['red', 'purple', 'green', 'blue', 'red', 'purple', 'orange', 'blue', 'green'];
  const KNOB = '#ffffff';
  // Variables per control kind, each a function of the control's color.
  const KINDS = [
    ['.pcs-switch', {
      '--pcs-switch-on': color => color,
      '--pcs-switch-knob': () => KNOB,
      // The knob's edge: the track color darker at half opacity. The -1px shift keeps the bordered knob centered.
      '--pcs-switch-knob-border': color => `1px solid oklch(from ${color} calc(l - 0.35) c h / 0.5)`,
      '--pcs-switch-knob-shift': () => '-1px'
    }],
    ['.pcs-range', {
      '--pcs-slider-on': color => color,
      '--pcs-slider-hover': color => `oklch(from ${color} calc(l + 0.06) c h)`
    }]
  ];
  let active = false;
  let colors = BRIGHT;

  function paint() {
    KINDS.forEach(([selector, vars]) => {
      document.querySelectorAll(selector).forEach((control, i) => {
        const color = colors[ORDER[i % ORDER.length]];
        Object.entries(vars).forEach(([name, value]) => {
          if (active) control.style.setProperty(name, value(color));
          else control.style.removeProperty(name);
        });
      });
    });
  }

  // Lists redraw their rows on changes; new controls take their place in the order.
  const observer = new MutationObserver(() => paint());

  // Called by popup/popup-boot.js after every render of the controls.
  PCS.applyMonokaiControls = function (settings) {
    active = settings.railIconColors === 'monokai' && settings.railPopupColors;
    colors = settings.railPopupMuted ? MUTED : BRIGHT;
    paint();
    if (active) observer.observe(document.body, { childList: true, subtree: true });
    else observer.disconnect();
  };
})();
