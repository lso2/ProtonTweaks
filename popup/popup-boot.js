/*
 * Popup entry point.
 * Loads settings and the item catalog, renders every tab's controls, saves each change to chrome.storage.local,
 * where the content scripts and Proton's quick settings panel pick it up, and shows changes made there.
 * Globals: none (runs once, reads PCS.* from shared/*.js and popup/*.js).
 * Doc: docs/notes/popup/popup-boot.js.md
 */

(async function () {
  const settings = await PCS.loadSettings();
  let protonTheme = await PCS.loadProtonTheme();
  let protonDensity = await PCS.loadProtonDensity();
  let catalog = await PCS.loadCatalog();
  const expandedIds = new Set();
  const sidebarDensity = PCS.SETTING_CHOICES.find(c => c.id === 'sidebar-density');
  const composeButton = PCS.SETTING_CHOICES.find(c => c.id === 'compose-button');
  const railIconColors = PCS.SETTING_CHOICES.find(c => c.id === 'rail-icon-colors');
  const composeText = document.getElementById('pcs-compose-text');
  let composeTimer = 0;
  // Settings the list views read. Only the popup changes them, so the lists redraw only on an outside change to them.
  const LIST_KEYS = ['railItems', 'railOrder', 'railApps', 'sectionOrder', 'hiddenSections', 'hiddenItems'];

  // The edit applies here first, so a preset picked in the popup updates its fine-tuning controls at once,
  // and the storage change that follows matches what is shown.
  function save(edit) {
    edit(settings);
    Object.assign(settings, PCS.normalizeSettings(settings));
    renderControls();
    PCS.updateSettings(edit)
      .then(saved => { Object.assign(settings, saved); })
      .catch(err => console.log('[PCS] settings save failed:', err.message));
  }

  function setMember(list, id, member) {
    const without = list.filter(x => x !== id);
    return member ? without.concat(id) : without;
  }

  // Redraws a radio group and puts focus back on the same choice when it had focus.
  function keepFocus(container, render) {
    const focused = container.contains(document.activeElement) ? document.activeElement.dataset.value : null;
    render();
    const again = focused && container.querySelector(`[data-value="${focused}"]`);
    if (again) again.focus();
  }

  // A theme pick keeps unsaved settings for the Custom card. A theme with a Brightness level sets it, and a theme
  // without one leaves Black for Dark, since Black belongs to Midnight's look.
  function applyTheme(values, id) {
    const level = PCS.popupBrightness(settings);
    const unsaved = PCS.matchingTheme(settings, level) ? null : PCS.themeSnapshot(settings, level);
    const target = values.brightness || (level === 'black' ? 'dark' : null);
    const theme = target ? PCS.requestBrightness(target) : null;
    save(s => {
      if (unsaved) s.themeCustomLast = unsaved;
      PCS.applyTheme(s, values);
      if (theme !== null) s.theme = theme;
      s.activeTheme = id;
    });
  }

  const themeHandlers = {
    onPick: theme => applyTheme(theme.values, theme.id),
    onCustom: values => applyTheme(values, 'custom'),
    onRemove: theme => save(s => { s.customThemes = s.customThemes.filter(t => t.name !== theme.name); })
  };

  function renderThemeCards() {
    const cards = document.getElementById('pcs-theme-cards');
    keepFocus(cards, () => PCS.renderThemeCards(cards, settings, protonTheme, themeHandlers));
  }

  function renderBrightness() {
    PCS.renderBrightness(document.getElementById('pcs-brightness-slot'), settings, protonTheme, save);
  }

  // Density presets first, then the sidebar part of the fine tuning. The switches follow in the layout card.
  function renderDensity() {
    const presets = document.getElementById('pcs-density-preset');
    const options = PCS.DENSITY_PRESETS.map(p => [p.id,
      p.id === 'proton' ? PCS.PROTON_DENSITY_LABELS[protonDensity] || 'Default' : p.label]);
    keepFocus(presets, () => PCS.renderChoiceGroup(presets, options, PCS.densityPreset(settings),
      id => save(s => PCS.applyDensityPreset(s, id))));
    const sidebar = document.getElementById('pcs-density');
    keepFocus(sidebar, () => PCS.renderChoiceGroup(sidebar, sidebarDensity.options, sidebarDensity.read(settings),
      value => save(s => sidebarDensity.write(s, value))));
  }

  function renderRailIconColors() {
    const group = document.getElementById('pcs-rail-icon-colors');
    keepFocus(group, () => PCS.renderChoiceGroup(group, railIconColors.options, railIconColors.read(settings),
      value => save(s => railIconColors.write(s, value))));
    // Include popup colors shows with Monokai, Muted colors while popup colors are included.
    const rowOf = id => { const input = document.getElementById(id); return input && input.closest('.pcs-row'); };
    const include = rowOf('pcs-rail-popup-colors');
    const muted = rowOf('pcs-rail-popup-muted');
    if (include) include.hidden = settings.railIconColors !== 'monokai';
    if (muted) muted.hidden = settings.railIconColors !== 'monokai' || !settings.railPopupColors;
  }

  // Icon and Plus show the glyph the button draws, with their names as the accessible names.
  const COMPOSE_GLYPHS = { icon: 'penToSquare', plus: 'plus' };
  function composeContent(value, text) {
    if (!COMPOSE_GLYPHS[value]) return document.createTextNode(text);
    const glyph = document.createElement('span');
    glyph.className = 'pcs-seg-glyph';
    PCS.setMarkup(glyph, PCS.ICONS[COMPOSE_GLYPHS[value]]);
    return glyph;
  }

  // New message button choice, and its text field while Custom is chosen. Typing saves 300ms after the last key.
  function renderCompose() {
    const group = document.getElementById('pcs-compose');
    keepFocus(group, () => PCS.renderChoiceGroup(group, composeButton.options, composeButton.read(settings),
      value => save(s => composeButton.write(s, value)), composeContent));
    composeText.hidden = settings.composeButton !== 'custom';
    if (document.activeElement !== composeText) composeText.value = settings.composeText;
  }
  composeText.maxLength = PCS.COMPOSE_TEXT_MAX;
  composeText.addEventListener('input', () => {
    clearTimeout(composeTimer);
    const text = composeText.value;
    composeTimer = setTimeout(() => save(s => { s.composeText = text; }), 300);
  });

  function syncSwitches() {
    PCS.SETTING_SWITCHES.forEach(control => {
      const input = document.getElementById('pcs-' + control.id);
      if (input) input.checked = control.read(settings);
    });
  }

  function renderControls() {
    renderBrightness();
    renderThemeCards();
    renderDensity();
    renderCompose();
    renderRailIconColors();
    syncSwitches();
    PCS.applyMonokaiControls(settings);
    PCS.renderThemeSave(document.getElementById('pcs-theme-save'), settings, save);
    PCS.renderThemeSliders(sliderSlots, settings, save);
    PCS.renderThemePresets(document.getElementById('pcs-theme-presets'), settings, save);
    PCS.renderUnreadStrength(settings, save);
  }

  function onSwitch(control, on) {
    save(s => control.write(s, on));
  }

  PCS.enableTabs(document.getElementById('pcs-tabs'));
  const sliderSlots = {
    color: document.getElementById('pcs-color-sliders'),
    rows: document.getElementById('pcs-row-sliders'),
    background: document.getElementById('pcs-background-sliders'),
    text: document.getElementById('pcs-text-sliders'),
    rail: document.getElementById('pcs-rail-sliders')
  };
  PCS.renderSwitchList(document.getElementById('pcs-switches-twotone'), 'twotone', settings, onSwitch);
  PCS.renderSwitchList(document.getElementById('pcs-switches-color'), 'color', settings, onSwitch);
  PCS.renderSwitchList(document.getElementById('pcs-switches-unread'), 'unread', settings, onSwitch);
  PCS.renderSwitchList(document.getElementById('pcs-switches-rows'), 'rows', settings, onSwitch);
  PCS.renderSwitchList(document.getElementById('pcs-switches-text'), 'text', settings, onSwitch);
  PCS.renderSwitchList(document.getElementById('pcs-switches-layout'), 'layout', settings, onSwitch);
  PCS.renderSwitchList(document.getElementById('pcs-switches-header'), 'header', settings, onSwitch);
  PCS.renderSwitchList(document.getElementById('pcs-switches-railicons'), 'railicons', settings, onSwitch);
  PCS.renderSwitchList(document.getElementById('pcs-switches-rail'), 'rail', settings, onSwitch);
  renderControls();

  const railApps = document.getElementById('pcs-rail-apps');
  const railPanels = document.getElementById('pcs-rail-panels');
  const railPages = document.getElementById('pcs-rail-pages');
  function renderRailLists() {
    PCS.renderRailList(railApps, railPanels, settings,
      (id, on) => save(s => { s.railItems = setMember(s.railItems, id, on); }));
    PCS.renderRailAppsList(railPages, settings,
      (id, on) => save(s => { s.railApps = setMember(s.railApps, id, on); }));
  }
  // railOrder holds both groups. A reorder in one list keeps the other group's order.
  function saveRailOrder(kind, groupOrder) {
    save(s => {
      const other = s.railOrder.filter(id => (PCS.RAIL_ITEMS.find(item => item.id === id) || {}).kind !== kind);
      s.railOrder = kind === 'app' ? groupOrder.concat(other) : other.concat(groupOrder);
    });
  }
  renderRailLists();
  PCS.enableReorder(railApps, order => saveRailOrder('app', order));
  PCS.enableReorder(railPanels, order => saveRailOrder('panel', order));

  const sectionsEl = document.getElementById('pcs-sections');
  const sectionHandlers = {
    onSectionToggle(id, visible) {
      save(s => { s.hiddenSections = setMember(s.hiddenSections, id, !visible); });
    },
    onItemToggle(itemId, visible) {
      save(s => { s.hiddenItems = setMember(s.hiddenItems, itemId, !visible); });
    }
  };
  function renderSections() {
    PCS.renderSectionList(sectionsEl, settings, catalog, expandedIds, sectionHandlers);
  }
  PCS.enableReorder(sectionsEl, order => save(s => { s.sectionOrder = order; }));

  // Changes made in Proton's quick settings panel or by the app rail, items Proton Mail renders into the
  // catalog, and Proton's theme and density as the content scripts record them.
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== 'local') return;
    if (changes[PCS.SETTINGS_KEY]) {
      const next = PCS.normalizeSettings(changes[PCS.SETTINGS_KEY].newValue);
      if (JSON.stringify(next) !== JSON.stringify(settings)) {
        const listsChanged = LIST_KEYS.some(key => JSON.stringify(next[key]) !== JSON.stringify(settings[key]));
        Object.assign(settings, next);
        renderControls();
        if (listsChanged) {
          renderRailLists();
          renderSections();
        }
      }
    }
    if (changes[PCS.CATALOG_KEY]) PCS.loadCatalog().then(next => { catalog = next; renderSections(); });
    if (changes[PCS.PROTON_THEME_KEY]) PCS.loadProtonTheme().then(next => { protonTheme = next; renderBrightness(); renderThemeCards(); });
    if (changes[PCS.PROTON_DENSITY_KEY]) PCS.loadProtonDensity().then(next => { protonDensity = next; renderDensity(); });
  });

  renderSections();
})();
