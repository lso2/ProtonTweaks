/*
 * Theme cards for the extension popup.
 * Renders the built-in and saved themes (shared/theme-schemes.js) as live preview cards like Proton's theme picker,
 * each drawn with its own color, row and background settings at its Brightness level, plus a Custom card for unsaved
 * settings. Saved themes have a remove button. Colors come from palette-*.css and its tone formulas.
 * Globals: PCS.renderThemeCards.
 * Doc: docs/notes/popup/theme-cards.js.md
 */

globalThis.PCS = globalThis.PCS || {};

(function () {
  // Sidebar, mail list and row line colors of each Proton theme (mail.proton.me 5.0.143.7): .ui-prominent or
  // background-norm for the sidebar, the read row background for the list, border-norm or interaction-weak for lines.
  const PROTON_THEMES = {
    Carbon: { side: '#16141c', main: '#292733', line: '#4a4658' },
    Monokai: { side: '#16141c', main: '#1e2130', line: '#34384e' },
    Ebony: { side: '#000000', main: '#0e0d12', line: '#525b6c' },
    Proton: { side: '#1b1340', main: '#ffffff', line: '#d1cfcd' },
    Snow: { side: '#ffffff', main: '#f8f8f6', line: '#d1cfcd' },
    Ivory: { side: '#ffffff', main: '#f5f5f5', line: '#b7b5b4' },
    Legacy: { side: '#505061', main: '#ffffff', line: '#ced2df' },
    Classic: { side: '#1c223d', main: '#ffffff', line: '#d0d3da' }
  };
  // The extension's sets: background-norm, background-weak and border-norm of theme-dark.css, theme-darker.css and
  // theme-black.css, the same roles as Carbon's entry above.
  const SET_COLORS = {
    dark: { side: '#121118', main: '#24222c', line: '#3f3c4a' },
    darker: { side: '#0f0e13', main: '#1e1d24', line: '#34323c' },
    black: { side: '#000000', main: '#141414', line: '#2a2a2a' }
  };
  const DARK_THEMES = ['Carbon', 'Monokai', 'Ebony'];
  // Middle step of the muted rail icon scale, dark and light (content/rail-duotone.js).
  const ICON_BASE = { dark: '#8174b4', light: '#6658a3' };
  // Middles of the Monokai violet and green scales (content/rail-monokai.js): Mail and Calendar in rail-monokai.css.
  const MONOKAI_MAIL = '#8f79b4';
  const MONOKAI_CALENDAR = '#b4e358';
  // Tone variables a card sets for itself. 'initial' keeps the popup's own values from reaching the card.
  const CARD_VARS = ['--pcs-tc', '--pcs-ts', '--pcs-ic', '--pcs-is', '--pcs-rc', '--pcs-rs', '--pcs-bc', '--pcs-bs', '--pcs-tl', '--pcs-bl',
    '--pcs-tx-dim', '--pcs-tx-up', '--pcs-unread-mix', '--pcs-unread-boost'];

  function preview(values, level, protonTheme) {
    const pick = PCS.brightnessPick(level, protonTheme.name);
    // The Proton theme in use previews its own colors at its own level.
    const protonName = level === PCS.brightnessOf(protonTheme.name, { theme: 'default' }) ? protonTheme.name : pick.protonTheme;
    const mode = DARK_THEMES.includes(protonName) || pick.theme !== 'default' ? 'dark' : 'light';
    const colors = SET_COLORS[pick.theme] || PROTON_THEMES[protonName] || PROTON_THEMES.Carbon;
    const tone = PCS.themeTone(values);
    const art = document.createElement('span');
    art.className = 'pcs-theme-art';
    art.setAttribute('data-pcs-preview', '');
    art.setAttribute('data-theme-name', protonName);
    art.setAttribute('data-theme-mode', mode);
    if (pick.theme !== 'default') art.setAttribute('data-pcs-theme', pick.theme);
    art.toggleAttribute('data-pcs-muted-color', values.mutedColor || tone.custom);
    art.toggleAttribute('data-pcs-color-unread-rows', values.colorUnreadRows);
    const vars = PCS.toneVars(tone);
    const strength = values.unreadRowStrength;
    vars['--pcs-unread-mix'] = strength < 50 ? `${strength * 2}%` : '';
    vars['--pcs-unread-boost'] = strength > 50 ? (1 + (strength - 50) / 50).toFixed(2) : '';
    CARD_VARS.forEach(name => art.style.setProperty(name, vars[name] || 'initial'));
    art.style.setProperty('--pcs-tp-side', colors.side);
    art.style.setProperty('--pcs-tp-main', colors.main);
    art.style.setProperty('--pcs-tp-line', colors.line);
    // The rail icon color, turned the way content/rail-tone.js turns the rail's icons.
    const k = tone.railFactor !== null ? tone.railFactor : 1;
    const rad = tone.railHue * Math.PI / 180;
    art.style.setProperty('--pcs-tp-icon', tone.custom || tone.railSet
      ? PCS.toneHex(ICON_BASE[mode], Math.cos(rad) * k, Math.sin(rad) * k, tone.railShift) : ICON_BASE[mode]);
    PCS.setMarkup(art, '<span class="pcs-tp-rail"><span class="pcs-tp-icon"></span><span class="pcs-tp-icon"></span></span>' +
      '<span class="pcs-tp-side"><span class="pcs-tp-accent"></span><span class="pcs-tp-line"></span>' +
      '<span class="pcs-tp-line pcs-tp-short"></span></span><span class="pcs-tp-main">' +
      '<span class="pcs-tp-row pcs-tp-unread"></span><span class="pcs-tp-row"></span>' +
      '<span class="pcs-tp-row pcs-tp-unread"></span></span>');
    // The Monokai rail (Icon colors Monokai): Mail in violet, Calendar in green (rail-monokai.css).
    if (values.railIconColors === 'monokai') {
      const icons = art.querySelectorAll('.pcs-tp-icon');
      icons[0].style.background = MONOKAI_MAIL;
      icons[1].style.background = MONOKAI_CALENDAR;
    }
    return art;
  }

  function content(values, text, level, protonTheme) {
    const name = document.createElement('span');
    name.className = 'pcs-theme-name';
    name.textContent = text;
    const card = document.createDocumentFragment();
    card.append(preview(values, values.brightness || level, protonTheme), name);
    return card;
  }

  // handlers: onPick(theme) for a theme card, onCustom(values) for the Custom card, onRemove(theme) for a saved one.
  PCS.renderThemeCards = function (container, settings, protonTheme, handlers) {
    const level = PCS.popupBrightness(settings);
    const themes = PCS.themeList(settings);
    const matched = PCS.matchingTheme(settings, level);
    // Custom shows the settings in use when no theme matches them, or the unsaved settings a theme pick replaced.
    const last = settings.themeCustomLast;
    const lastUnsaved = last && !themes.some(theme => PCS.themeMatches(theme.values, last, last.brightness || level));
    const custom = !matched ? PCS.themeSnapshot(settings, level) : (lastUnsaved ? last : null);
    const entries = themes.map(theme => ({ id: theme.id, name: theme.name, values: theme.values, theme }));
    if (custom) entries.push({ id: 'custom', name: 'Custom', values: custom, theme: null });

    PCS.renderChoiceGroup(container, entries.map(entry => [entry.id, entry.name]), matched ? matched.id : 'custom',
      id => {
        const entry = entries.find(e => e.id === id);
        if (entry.theme) handlers.onPick(entry.theme);
        else if (matched) handlers.onCustom(entry.values);
      },
      (id, text) => content(entries.find(e => e.id === id).values, text, level, protonTheme));

    // Each card sits in a wrapper, which holds the remove button of a saved theme next to its card.
    entries.forEach(entry => {
      const button = container.querySelector(`[data-value="${CSS.escape(entry.id)}"]`);
      const wrap = document.createElement('span');
      wrap.className = 'pcs-theme-card';
      button.replaceWith(wrap);
      wrap.appendChild(button);
      if (!entry.theme || entry.theme.builtIn) return;
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.className = 'pcs-theme-remove';
      remove.setAttribute('aria-label', 'Remove ' + entry.name);
      PCS.setMarkup(remove, PCS.ICONS.xmark);
      remove.addEventListener('click', () => handlers.onRemove(entry.theme));
      wrap.appendChild(remove);
    });
  };
})();
