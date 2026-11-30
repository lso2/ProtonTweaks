/*
 * Import/Export page of the settings page.
 * Export downloads the saved settings as a JSON file, Import reads one back into chrome.storage.local (through
 * PCS.saveSettings, which normalizes it), and Reset, after a second click, saves the default settings.
 * Globals: none (runs once, reads PCS.* from shared/settings-store.js).
 * Doc: docs/notes/settings/import-export.js.md
 */

(function () {
  // Reset waits this long for its second click.
  const RESET_WAIT = 5000;
  const exportButton = document.getElementById('st-export');
  const importButton = document.getElementById('st-import');
  const fileInput = document.getElementById('st-import-file');
  const importStatus = document.getElementById('st-import-status');
  const resetButton = document.getElementById('st-reset');
  const resetStatus = document.getElementById('st-reset-status');
  const resetLabel = resetButton.lastChild;
  let resetTimer = 0;

  exportButton.addEventListener('click', async () => {
    const settings = await PCS.loadSettings();
    const data = { app: 'Proton Tweaks', version: chrome.runtime.getManifest().version,
      exported: new Date().toISOString(), settings };
    const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `proton-tweaks-settings-${data.exported.slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });

  // The settings object of an exported file, of a copy of chrome.storage.local, or a bare settings object.
  function settingsFrom(data) {
    if (!data || typeof data !== 'object' || Array.isArray(data)) return null;
    if (data.settings && typeof data.settings === 'object') return data.settings;
    if (data[PCS.SETTINGS_KEY] && typeof data[PCS.SETTINGS_KEY] === 'object') return data[PCS.SETTINGS_KEY];
    const known = Object.keys(PCS.DEFAULT_SETTINGS);
    return Object.keys(data).some(key => known.includes(key)) ? data : null;
  }

  importButton.addEventListener('click', () => fileInput.click());
  fileInput.addEventListener('change', async () => {
    const file = fileInput.files[0];
    fileInput.value = '';
    if (!file) return;
    let data;
    try {
      data = JSON.parse(await file.text());
    } catch (err) {
      importStatus.textContent = `${file.name} is not a JSON file: ${err.message}`;
      return;
    }
    const found = settingsFrom(data);
    if (!found) {
      importStatus.textContent = `${file.name} holds no Proton Tweaks settings.`;
      return;
    }
    try {
      await PCS.saveSettings(found);
      importStatus.textContent = `Imported the settings from ${file.name}.`;
    } catch (err) {
      console.log('[PCS] settings import save failed:', err.message);
      importStatus.textContent = `Saving the settings failed: ${err.message}`;
    }
  });

  function disarm() {
    clearTimeout(resetTimer);
    resetTimer = 0;
    resetButton.classList.remove('st-btn-armed');
    resetLabel.textContent = 'Reset all settings';
  }

  resetButton.addEventListener('click', async () => {
    if (!resetTimer) {
      resetButton.classList.add('st-btn-armed');
      resetLabel.textContent = 'Click again to reset';
      resetStatus.textContent = '';
      resetTimer = setTimeout(disarm, RESET_WAIT);
      return;
    }
    disarm();
    try {
      await PCS.saveSettings(PCS.DEFAULT_SETTINGS);
      resetStatus.textContent = 'Every setting is back to its default.';
    } catch (err) {
      console.log('[PCS] settings reset save failed:', err.message);
      resetStatus.textContent = `Saving the default settings failed: ${err.message}`;
    }
  });
})();
