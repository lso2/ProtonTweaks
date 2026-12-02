/*
 * Rail icon tone for a custom accent or the Side Rail Solid color.
 * Writes filter#pcs-rail-duotone-tone into the rail's defs: the active muted duotone filter (--pcs-rail-filter) with
 * each step of its scale turned by the rail hue, Saturation and Brightness through PCS.toneHex, the same OKLab turn
 * the --pcs-tone-icon formula gives the logo and --pcs-tone the accents (tools/tone-formulas.js). app-rail.css uses
 * it under data-pcs-custom-color or data-pcs-rail-tone.
 * Globals: PCS.applyRailTone.
 * Doc: docs/notes/content/rail-tone.js.md
 */

globalThis.PCS = globalThis.PCS || {};

(function () {
  const TONE_ID = 'pcs-rail-duotone-tone';
  let lastSignature = '';

  const toHex = values => '#' + values.map(v => Math.round(Math.max(0, Math.min(1, v)) * 255)
    .toString(16).padStart(2, '0')).join('');

  // Called after every rail render and settings change. The rail rebuild drops the toned filter with its defs.
  PCS.applyRailTone = function (settings) {
    const rail = document.getElementById('pcs-app-rail');
    const defs = rail && rail.querySelector('.pcs-rail-defs');
    if (!defs) return;
    const tone = PCS.themeTone(settings);
    const old = defs.querySelector('#' + TONE_ID);
    if (!tone.custom && !tone.railSet) {
      if (old) old.remove();
      lastSignature = '';
      return;
    }
    const match = /#([\w-]+)/.exec(getComputedStyle(rail).getPropertyValue('--pcs-rail-filter'));
    const base = match && defs.querySelector('#' + match[1]);
    if (!base) return;
    // The rail tone is the icon tone unless the Side Rail Solid sliders are set (PCS.themeTone).
    const k = tone.railFactor !== null ? tone.railFactor : 1;
    const rad = tone.railHue * Math.PI / 180;
    const signature = [match[1], tone.railHue, k, tone.railShift].join('|');
    if (old && signature === lastSignature) return;
    lastSignature = signature;

    const funcs = ['feFuncR', 'feFuncG', 'feFuncB'].map(name => base.querySelector(name));
    const scales = funcs.map(func => func.getAttribute('tableValues').trim().split(/\s+/).map(Number));
    const toned = scales[0].map((_, i) => {
      const hex = PCS.toneHex(toHex([scales[0][i], scales[1][i], scales[2][i]]), Math.cos(rad) * k, Math.sin(rad) * k,
        tone.railShift);
      return [1, 3, 5].map(at => (parseInt(hex.slice(at, at + 2), 16) / 255).toFixed(3));
    });
    const filter = base.cloneNode(true);
    filter.id = TONE_ID;
    filter.querySelectorAll('feFuncR, feFuncG, feFuncB').forEach((func, channel) => {
      func.setAttribute('tableValues', toned.map(step => step[channel]).join(' '));
    });
    if (old) old.replaceWith(filter);
    else defs.appendChild(filter);
  };
})();
