# Proton Tweaks

![Brave](https://img.shields.io/badge/Brave-1.81%2B-ff5500.svg?logo=brave&logoColor=white)
![Chrome](https://img.shields.io/badge/Chrome-139%2B-4285F4.svg?logo=googlechrome&logoColor=white)
![Chromium](https://img.shields.io/badge/Chromium-139%2B-569bda.svg?logo=chromium&logoColor=white)
![Firefox](https://img.shields.io/badge/Firefox-142%2B-FF7139.svg?logo=firefoxbrowser&logoColor=white)
![Proton Mail](https://img.shields.io/badge/Proton_Mail-5.0%2B-6d4aff.svg?logo=protonmail&logoColor=white)
![License](https://img.shields.io/badge/License-Proprietary-orange.svg)

A browser extension for Chrome and Firefox that customizes Proton Mail's layout and colors and adds a rail of Proton's apps on the left. Every setting applies live from the toolbar popup or from Proton's own settings panel. Settings are stored in your browser, with no account and no data collection.

See [CHANGELOG.md](CHANGELOG.md) for release notes.

## Download

Install the [Extension](https://chromewebstore.google.com/detail/proton-tweaks/dpfgmnjpghkacpfconkkpapnmolmlpfn) from the Chrome Web Store.

[![Chrome Web Store](https://img.shields.io/badge/Chrome_Web_Store-2b79d9?style=for-the-badge&logo=chromewebstore&logoColor=white)](https://chromewebstore.google.com/detail/proton-tweaks/dpfgmnjpghkacpfconkkpapnmolmlpfn)

![Proton Tweaks Banner](screens/banner.png)

![Proton Mail with Proton Tweaks](screens/01-inbox.png)

## Summary

Proton Tweaks reworks Proton Mail's look and layout with:

- **Themes**: Default, Starlight, Lagoon, Monokai, Shadow, and Midnight, with live preview cards and your own saved themes
- **Brightness**: White, Light, Dark, Darker, Darkest, or Black, with pure black backgrounds at Black
- **Color Controls**: Hue, Saturation, and Brightness for the accents, borders, checkboxes, rail icons, and the Proton Mail logo
- **Saved Colors**: Save your own color schemes
- **Unread Mail Rows**: Colored unread rows with their own Hue, Saturation, and Brightness
- **Density**: Proton's density, More compact, or Extra compact
- **Compact Header**: The select box, folder name, Unread, Filter, and page arrows in one row
- **Category Tabs in Folders**: Primary, Social, Promotions, and the other category tabs in folder and label views
- **Side Panels Inside the Mail List**: Calendar, Contacts, and the other side panels
- **Sidebar Sections**: Mailboxes, Folders, Labels, and Views in any order, with any section or item hidden
- **New Message Button**: + New, Proton's button, icon, plus, Compose, or your own text
- **Side Rail**: Proton's apps and side panels in a rail on the left, in Mail and in Proton's other web apps
- **Icon Colors**: Proton's own icon colors, one solid color, or a Monokai color for each app
- **Proton Settings Panel**: Brightness, Mail rows, Custom theme tile, and main switches in Proton's own settings panel
- **Import/Export**: Every setting, saved theme, and saved color in one JSON file
- **Private**: One permission (`storage`), no analytics, no account, and nothing loaded from outside proton.me

## Walkthrough Video

View the walkthrough video on YouTube:
[![Proton Tweaks Walkthrough Video](screens/walkthrough-banner.png)](https://www.youtube.com/watch?v=vMjmebDOE0A)

## Contents

<details>
<summary><a href="#installation">Installation</a></summary>

- [Step 1: Download Extension](#step-1-download-extension)
- [Step 2: Load in Chrome](#step-2-load-in-chrome)
- [Step 3: Load in Firefox](#step-3-load-in-firefox)
- [Step 4: Open the Popup](#step-4-open-the-popup)

</details>

<details>
<summary><a href="#usage">Usage</a></summary>

- [Toolbar Popup](#toolbar-popup)
- [Themes](#themes)
- [Color](#color)
- [Unread Mail Rows](#unread-mail-rows)
- [Background and Text](#background-and-text)
- [Layout](#layout)
- [Sidebar](#sidebar)
- [Side Rail](#side-rail)
- [Apps](#apps)
- [Proton's Settings Panel](#protons-settings-panel)
- [Settings Page](#settings-page)

</details>

<details>
<summary><a href="#data-storage">Data Storage</a></summary>

- [Privacy & Security](#privacy--security)

</details>

<details>
<summary><a href="#file-format">File Format</a></summary>

- [Exported Settings](#exported-settings)

</details>

[Browser Compatibility](#browser-compatibility)

<details>
<summary><a href="#troubleshooting">Troubleshooting</a></summary>

- [Settings do not show on an open Proton tab](#settings-do-not-show-on-an-open-proton-tab)
- [The side rail is missing in a Proton app](#the-side-rail-is-missing-in-a-proton-app)
- [Brightness does not switch Proton's theme](#brightness-does-not-switch-protons-theme)
- [The popup previews show Carbon](#the-popup-previews-show-carbon)
- [The Docs home pages are light](#the-docs-home-pages-are-light)
- [Import shows "no Proton Tweaks settings"](#import-shows-no-proton-tweaks-settings)
- [Proton's own logo colors in Firefox 142 to 154](#protons-own-logo-colors-in-firefox-142-to-154)

</details>

[Contributing](#contributing) · [Author](#author) · [License](#license) · [Support This Project](#support-this-project)

## Installation

### Step 1: Download Extension

Install the [Extension](https://chromewebstore.google.com/detail/proton-tweaks/dpfgmnjpghkacpfconkkpapnmolmlpfn) from the Chrome Web Store.

[![Chrome Web Store](https://img.shields.io/badge/Chrome_Web_Store-2b79d9?style=for-the-badge&logo=chromewebstore&logoColor=white)](https://chromewebstore.google.com/detail/proton-tweaks/dpfgmnjpghkacpfconkkpapnmolmlpfn)

Manual Install:

```bash
git clone https://github.com/lso2/protontweaks.git
```

Or download and extract the ZIP file.

### Step 2: Load in Chrome

1. Open Chrome and navigate to `chrome://extensions/`
2. Enable **Developer mode** (toggle in top-right corner)
3. Click **Load unpacked**
4. Select the cloned or extracted folder with `manifest.json`
5. The extension icon (droplet) is in the puzzle piece menu until it is pinned to the toolbar

### Step 3: Load in Firefox

1. Open Firefox and navigate to `about:debugging#/runtime/this-firefox`
2. Click **Load Temporary Add-on** and select `manifest.json` in the cloned or extracted folder
3. The extension icon (droplet) appears in the puzzle piece menu until it is pinned to the toolbar. Temporary add-ons are removed when Firefox closes

### Step 4: Open the Popup

1. Open Proton Mail at [mail.proton.me](https://mail.proton.me), and reload any Proton tab that was open before the install
2. Click the droplet icon to open the popup
3. Pick a theme on the **Theme** tab. Every change applies to Proton Mail live

## Usage

### Toolbar Popup

![The popup's Theme tab over Proton Mail](screens/02-theme.png)

- Click the droplet icon for the popup, with the **Theme**, **Layout**, **Sidebar**, **Side Rail**, and **Apps** tabs
- A change made in the popup shows in Proton's settings panel, and a change made there shows in the popup
- Click the gear at the top right for the settings page
- The footer shows the version, **GitHub**, and **Buy me a coffee**

### Themes

- Click a preview card for **Default**, **Starlight**, **Lagoon**, **Monokai**, **Shadow**, or **Midnight**
- **Brightness**: White, Light, Dark, Darker, Darkest, or Black. Black has pure black backgrounds
- Type a name under the cards and click **Save** to store every Theme tab setting, the Brightness level, and the Side Rail icon colors as your own theme
- After changing a saved theme's settings, click **Update** to write the changes into it
- Click the **Custom** card to return to the unsaved settings a theme pick replaced
- Click the remove button on a saved theme's card to delete it. Up to 12 themes can be saved

### Color

- **Hue**, **Saturation**, and **Brightness** for the accents, borders, checkboxes, rail icons, and the Proton Mail logo. Click **Reset** beside a slider for its default value
- **Muted color**: a softer dark theme, on by default
- **Two tone**: the rail icons and the logo in a second hue, with a Monokai palette in the Monokai theme
- **Saved colors**: type a name and click **Save** to store the Hue, Saturation, Brightness, and unread row brightness in use. Click a saved color to switch back to it. Up to 12 colors can be saved

### Unread Mail Rows

- **Color unread rows**: unread rows filled with the theme color, on by default
- **Hue**, **Saturation**, and **Brightness** for the unread rows. On **Auto**, their Hue and Saturation match the Color sliders
- **Borderless checkboxes** (on by default) and **Black checkboxes** for the message checkboxes

### Background and Text

- **Background**: Hue, Saturation, and Brightness for Proton's backgrounds
- **Text**: Brightness for the text, and **Muted text** for softer text colors

### Layout

![Category tabs in a folder, with More compact density in Proton's settings panel](screens/03-folders.png)

- **Density**: Proton's own density, **More compact** (the default), or **Extra compact**. The same 2 extra choices are in Proton's own Density menu
- **Compact header**: the select box, folder name, Unread, Filter, and page arrows in one row
- **Sidebar density**: Default, More compact, or Extra compact
- **Compact header rows** and **Compact mail rows**: 2 separate switches. Each Density choice sets both
- **Hide storage meter** in Mail and in Proton's other web apps
- **Hide category tab text**
- **Category tabs in folders**: Primary, Social, Promotions, and the other category tabs in folder and label views, on by default
- **Side panels inside the mail list**: Calendar, Contacts, and the other side panels under the toolbar and tabs, on by default

### Sidebar

- **New message button**: **Default** (Proton's button), **Icon**, **Plus**, **+ New** (the default), **Compose**, or **Custom** with your own text of up to 24 characters
- **Sections**: drag **Mailboxes**, **Folders**, **Labels**, and **Views** into any order
- Switch off any section, or any folder, label, or view in it, to hide it from the sidebar

### Side Rail

![The Side Rail tab with Solid icon colors, and the rail's tooltip on Drive](screens/05-side-rail.png)

- **Icon colors**: **Default** for Proton's own icon colors, **Solid** (the default) for one color with its own Hue, Saturation, and Brightness, or **Monokai** for a Monokai color on each app
- With **Monokai**: **Include popup colors** for Monokai colors on the popup's switches and slider handles, and **Muted colors** for softer ones, both on by default
- **Apps on the left**, **Apps button in the rail**, **Small icons**, **Side panels at the top**, **Apps label**, **Panes label**, and **Open apps in the same tab**
- **Applications** and **Side panels**: drag to reorder, and switch each one on or off
- Hovering over a rail icon shows its name with no delay
- Click **«** at the bottom of the rail to collapse it, and **»** to show it again
- In Proton's narrow-window layout, clicking the rail's applications button opens a menu of Proton's apps

### Apps

- **Show the app rail on**: a switch for each Proton web app (Mail, Calendar, VPN, Drive, Docs, Sheets, Pass, Wallet, Lumo, and Meet), all on by default
- Hue and Saturation apply to Proton's colors and logo in those apps too
- On account.proton.me, the rail appears on the VPN pages only
- The Docs home pages (Recents, Documents, Spreadsheets, and Trash) have Mail's dark theme while Proton Mail is dark. Open documents and spreadsheets are unchanged
- The Calendar side panel in Mail has Mail's colors

### Proton's Settings Panel

![Brightness in Proton's settings panel](screens/04-settings-panel.png)

Clicking Proton Mail's gear icon opens Proton's settings panel. Proton Tweaks adds these rows to Proton's own cards:

- **Theme**: **Brightness**, **Custom** tile with the popup's color settings, **Muted color**, and **Color unread rows**
- **Density**: More compact and Extra compact in Proton's own Density menu
- **Mail rows**: Default, Compact, More compact, or Extra compact
- **Compact header** and **Apps on the left** at the end of the layout card

### Settings Page

- Open the settings page with the gear in the popup, or with **Options** on the extension icon's right-click menu
- **Import/Export**: click **Export settings** to save every setting, saved theme, and saved color to a JSON file, or **Import settings** to replace the settings in use with an exported file
- **Reset all settings**: click it, then click again within 5 seconds, to return every setting to its default and delete the saved themes and saved colors
- **About**: the version, **Buy me a coffee**, and plexpixel.com

## Data Storage

All settings are stored locally in the browser's extension storage (`chrome.storage.local`):

```
chrome.storage.local
├── pcsSettings          # Every setting, saved theme, and saved color
├── pcsCatalog           # Proton Mail's sidebar items, for the Sidebar tab
├── pcsRailIcons         # Proton's app and side panel icons, for the side rail
├── pcsProtonTheme       # Proton's theme in use, for the popup previews
├── pcsProtonDensity     # Proton's own Density, for the Layout tab
├── pcsAppsButtonHosts   # Proton apps with an applications button
├── pcsMailColors        # Proton Mail's theme colors, for the Docs home pages
└── pcsThemeRequest      # A Brightness pick not yet applied in a Proton Mail tab
```

### Privacy & Security

- **No cloud sync**: All settings are stored in your browser
- **No accounts**: No login or registration required
- **No telemetry**: No analytics and no data collection. Nothing is loaded from outside proton.me
- **One permission**: `storage`, for the settings
- **Proton pages only**: The content scripts run on Proton's web apps at proton.me and nowhere else
- **Portable**: Export every setting to a file and import it in another browser

## File Format

### Exported Settings

The exported file is named `proton-tweaks-settings-YYYY-MM-DD.json`. With every setting at its default:

```json
{
  "app": "Proton Tweaks",
  "version": "2.12.2",
  "exported": "2026-11-30T15:45:00.000Z",
  "settings": {
    "sectionOrder": ["main", "folders", "labels", "views"],
    "hiddenSections": [],
    "hiddenItems": [],
    "theme": "default",
    "themeHue": 0,
    "themeSaturation": null,
    "accentBrightness": 50,
    "twoTone": false,
    "twoTonePalette": "shift",
    "rowHue": null,
    "rowSaturation": null,
    "railHue": null,
    "railSaturation": null,
    "railBrightness": 50,
    "bgHue": null,
    "bgSaturation": null,
    "bgBrightness": 50,
    "textBrightness": 50,
    "mutedColor": true,
    "mutedText": false,
    "colorUnreadRows": true,
    "unreadRowStrength": 50,
    "borderlessCheckboxes": true,
    "blackCheckboxes": false,
    "railIconColors": "solid",
    "themeCustomLast": null,
    "themePresets": [],
    "customThemes": [],
    "activeTheme": "default",
    "density": "more",
    "sidebarDensity": "more",
    "compactHeaders": true,
    "compactMail": true,
    "mailRows": "default",
    "composeButton": "plus-new",
    "composeText": "",
    "hideCategoryText": false,
    "folderCategories": true,
    "panelInside": true,
    "hideStorageMeter": false,
    "compactHeader": true,
    "leftRail": true,
    "smallRailIcons": false,
    "railCollapsed": false,
    "railItems": ["mail", "calendar", "drive", "docs", "sheets", "vpn", "pass",
      "panel-calendar", "panel-contacts", "panel-security", "panel-vpn", "panel-referral"],
    "railOrder": ["mail", "calendar", "pass", "vpn", "drive", "docs", "sheets", "wallet", "lumo", "meet",
      "panel-calendar", "panel-contacts", "panel-security", "panel-vpn", "panel-referral"],
    "railPanelsOnTop": false,
    "railAppsLabel": false,
    "railPanesLabel": false,
    "railSameTab": true,
    "railPopupColors": true,
    "railPopupMuted": true,
    "railAppsButton": true,
    "railApps": ["mail", "calendar", "vpn", "drive", "docs", "sheets", "pass", "wallet", "lumo", "meet"]
  }
}
```

- Hue values are -180 to 180 degrees. Saturation and Brightness values are 0 to 100, with 50 as no change for Brightness and `null` as Auto
- Files for **Import settings**: an exported file, a copy of `chrome.storage.local` with its `pcsSettings` key, or a bare settings object
- On import, missing values are set to their defaults, and numbers are limited to their ranges

## Browser Compatibility

| Browser | Supported | Notes |
|---------|-----------|-------|
| Chrome | 139+ | Full support |
| Edge | 139+ | Full support |
| Brave | 1.81+ | Full support |
| Opera | 123+ | Full support |
| Firefox | 142+ | The logo color needs 155+ |
| Safari | No | No Safari build |

Chrome and Firefox load the same folder. Every color setting is relative color CSS (`oklab(from ...)`), with its formula written out in full from `tools/tone-formulas.js`.

## Troubleshooting

### Settings do not show on an open Proton tab
- The extension's scripts are added only to Proton pages loaded after the extension was installed or reloaded
- Reload the Proton tab

### The side rail is missing in a Proton app
- Turn on **Apps on the left** on the Side Rail tab
- Turn on the app's switch on the Apps tab
- On account.proton.me, the rail appears on the VPN pages only
- A collapsed rail shows only **»** at the bottom left. Click it to show the rail again

### Brightness does not switch Proton's theme
- White, Light, and Dark are Proton's own themes, switched in a visible Proton Mail tab
- Open or switch to a Proton Mail tab within 10 minutes of the pick. After 10 minutes, the pick is dropped

### The popup previews show Carbon
- The theme previews are drawn in Proton's theme as recorded in a Proton Mail tab, and in Carbon until a Proton Mail tab has been open
- Open Proton Mail once

### The Docs home pages are light
- The Docs home pages are dark only while Proton Mail has a dark theme
- Mail's colors are recorded in a Proton Mail tab. Open Proton Mail once, then reload the Docs page

### Import shows "no Proton Tweaks settings"
- The file must be a Proton Tweaks export, a copy of `chrome.storage.local` with its `pcsSettings` key, or a settings object
- For a file that is not JSON, the parse error appears under **Import settings**

### Proton's own logo colors in Firefox 142 to 154
- Proton's logo is toned through CSS `attr()` with a type, first shipped in Firefox 155
- Firefox 142 to 154 shows Proton's own logo colors, and every other color setting applies

## Contributing

1. Open an [issue](https://github.com/lso2/protontweaks/issues) for a bug or a feature request
2. Name the Proton page and the steps that show the bug
3. Add the version from the popup footer and a screenshot

Pull requests are not accepted under the [license](#license).

## Author

[PlexPixel](https://plexpixel.com)

## License

Copyright (c) 2026 PlexPixel. All rights reserved.

Proton Tweaks is proprietary software. The full terms are in [LICENSE](LICENSE). The license grants personal use of the unmodified extension as PlexPixel distributes it. It forbids copying, redistribution, modification, cloning, AI-generated copies, and use as AI training data. Sections 6 and 7 of the license disclaim any warranty and limit liability.

Third-party parts are under their own licenses: the Font Awesome Free 7.3.1 icons (CC BY 4.0).

Proton Tweaks is an independent extension and is not affiliated with or endorsed by Proton AG. Proton, Proton Mail, and the Proton app names are trademarks of Proton AG.

Permission requests: [GitHub](https://github.com/lso2/protontweaks/issues)

---

## Support This Project

If Proton Tweaks has improved your Proton Mail, consider supporting its development!

☕ **[Buy me a coffee](https://plexpixel.com/donate)**

**Donations are used for:**
- Continued development
- New features
- Faster bug fixes and updates
- Better documentation

---

**⭐ If you liked Proton Tweaks, please star the repository!**