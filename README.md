<div align="center">
  <img src="icons/icon-96.png" width="84" height="84" alt="YouTube Native Speed icon">

  # YouTube Native Speed

  **Unlock YouTube's native Premium-style playback speed panel beyond 2x — for Firefox, Zen, Floorp, LibreWolf, Chrome, Edge, Brave, Opera, and Vivaldi.**

  [![Release](https://img.shields.io/github/v/release/marodriguezd/youtube-native-speed?style=flat-square)](https://github.com/marodriguezd/youtube-native-speed/releases)
  [![Firefox & Gecko](https://img.shields.io/badge/Firefox_%2F_Zen_%2F_Floorp-MV2-FF7139?style=flat-square&logo=firefox-browser&logoColor=white)](#firefox--gecko-browsers-zen-floorp-librewolf-waterfox)
  [![Chrome & Chromium](https://img.shields.io/badge/Chrome_%2F_Edge_%2F_Brave_%2F_Opera-MV3-4285F4?style=flat-square&logo=google-chrome&logoColor=white)](#chrome--chromium-browsers-edge-brave-opera-vivaldi-arc)
  [![Zero Dependencies](https://img.shields.io/badge/dependencies-zero-2ea44f?style=flat-square)](#development)
  [![License: GPL-3.0](https://img.shields.io/badge/license-GPL--3.0-blue?style=flat-square)](LICENSE)

  [Features](#features) · [Why Native Speed](#why-youtube-native-speed) · [Installation](#installation) · [Controls & Settings](#controls--settings) · [Development](#development)

  **English** · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Italiano](README.it.md) · [简体中文](README.zh-CN.md)
</div>

<p align="center">
  <img src="assets/preview.jpg" alt="YouTube Native Speed unlocked panel running at 3.10x inside YouTube's native player" width="860">
</p>

## Why YouTube Native Speed

Most playback speed extensions inject floating overlays or extra toolbars on top of the video. YouTube already ships a clean speed slider inside its settings menu — it simply caps free accounts at `2.00x` and places a `[P] 3.0` Premium upsell button in the way.

**YouTube Native Speed** upgrades YouTube's own **Playback speed** panel in place:

- **100% native look and feel** — reuses YouTube's dark-glass panel styling, white progress slider (styled identically for both Gecko and Blink/WebKit), `−` / `+` buttons, and pill presets without obscuring the video.
- **No 2x cap, no Premium upsell** — defaults to `0.25x – 4.00x` (matching YouTube Premium) and scales smoothly up to `16.00x` via settings or direct inline typing.
- **Dedicated builds for both browser engines** — ships a **Manifest V2** `.xpi` for Gecko browsers (granting YouTube host access immediately on install with no manual host approval) and a **Manifest V3** `.zip` for Chromium browsers, with zero dependencies, no background worker, and no telemetry.

## Features

- **Native panel upgrade (Watch & Shorts)** — unlocks both the standard player panel (`.ytp-variable-speed-panel-content`) and YouTube Shorts' contextual speed sheet (`variable-speed-controller-view-model`, adapting to light/dark themes), syncs both the gear menu and Shorts' 3-dot overflow menu, and falls back cleanly to YouTube's classic speed menu and slider.
- **Direct inline speed editing** — click the centered speed readout (`2.00x`) to type any exact rate (`2.35`, `3,5`, `6`, `10`…) and press `Enter`; YouTube's keyboard hotkeys are isolated while typing.
- **Precision controls** — `0.05x` default step via slider, `−` / `+` buttons (with hold-to-repeat), or mouse wheel scroll over the panel.
- **Customizable preset chips** — defaults to `1.0` (*Normal*), `1.25`, `1.5`, `2.0`, `3.0`, `4.0` in a single row; configure up to 8 presets from the toolbar popup.
- **Unlocked keyboard shortcuts** — `Shift + >` / `Shift + <` (as well as `>` / `<` on ISO layouts) step past `2x` with a native-style player bezel indicator.
- **Resilient across YouTube SPA & ads** — starts new YouTube sessions at `1x` while preserving your chosen speed across videos and reloads within the active session (configurable to reset every video or remember globally), keeps the main settings menu row (`Playback speed`) in sync, pauses enforcement during ads and restores your speed afterward, and respects hold-to-2x (*Speedmaster*).
- **Works everywhere YouTube plays** — `youtube.com`, `m.youtube.com`, Shorts, live streams, and `youtube-nocookie.com` embeds.

> [!NOTE]
> **Audio behavior above 4x (Gecko vs. Chromium):** Chromium-based browsers (Chrome, Edge, Brave, Opera, Vivaldi) keep audio audible across `0.10x – 16.00x`. Gecko-based browsers (Firefox, Zen, Floorp, LibreWolf) automatically mute HTML5 audio outside `0.25x – 4.00x`; on Gecko, YouTube Native Speed still lets you go up to `16.00x` and shows a subtle muted-speaker badge whenever you leave the audible range.

## Installation

Download the package for your browser engine from the [latest GitHub Release](https://github.com/marodriguezd/youtube-native-speed/releases/latest) (or build both locally with `./scripts/build.sh`).

### Chrome & Chromium Browsers (Edge, Brave, Opera, Vivaldi, Arc)

1. Download **`yt-native-speed-chromium.zip`** from the latest release and extract it to a permanent folder (do not delete the folder after loading).
2. Open your browser's extensions page:
   - **Chrome / Chromium:** `chrome://extensions`
   - **Microsoft Edge:** `edge://extensions`
   - **Brave:** `brave://extensions`
   - **Opera:** `opera://extensions`
   - **Vivaldi:** `vivaldi://extensions`
   - **Arc:** `arc://extensions`
3. Enable **Developer mode** (top-right or left sidebar depending on the browser).
4. Click **Load unpacked** and select the extracted folder containing `manifest.json` (or `dist/chromium` if built locally).
5. Reload any open YouTube tab and open the player gear → **Playback speed**.

### Firefox & Gecko Browsers (Zen, Floorp, LibreWolf, Waterfox)

#### Zen Browser, Floorp, LibreWolf, Waterfox, Firefox Developer / Nightly (permanent local install)

These Gecko-based browsers support permanent installation of unsigned `.xpi` packages via `about:config`:

1. Open `about:config`, search for `xpinstall.signatures.required`, and set it to **`false`** *(one-time setup)*.
2. Download **`yt-native-speed-firefox.xpi`** from the latest release (or build it locally with `./scripts/build.sh firefox`).
3. Drag and drop the `.xpi` file onto a browser tab — or open `about:addons` → gear icon → **Install Add-on From File…** — and click **Add**.
4. Reload any open YouTube tab and open the player gear → **Playback speed**.

#### Standard Firefox Release

Stock Firefox Release enforces Mozilla add-on signing for permanent installations:

- **Temporary load (testing / development):** open `about:debugging#/runtime/this-firefox` → **Load Temporary Add-on…** → select [`manifest.json`](manifest.json).
- **Permanent personal install (unlisted):** sign locally for free via Mozilla Add-ons Developer Hub without publishing publicly:
  ```bash
  ./scripts/build.sh firefox
  npx web-ext sign --source-dir dist/firefox --channel unlisted --api-key "$AMO_JWT_ISSUER" --api-secret "$AMO_JWT_SECRET"
  ```

## Controls & Settings

| Action | How |
| :--- | :--- |
| Adjust speed smoothly | Drag the native slider, click/hold `−` or `+`, or scroll the mouse wheel over the panel |
| Enter any exact speed (`0.10x – 16.00x`) | Click the centered speed readout (e.g., `2.00x`), type a number (`.` or `,`), press `Enter` |
| Step speed via keyboard | `Shift + >` / `Shift + <` (also `>` / `<` on ISO keyboards) |
| Customize max speed, step, presets, or toggles | Click the **YouTube Native Speed** icon in the browser toolbar |

> [!TIP]
> If you type a speed higher than your configured slider maximum (for example `5.5` while the slider max is `4.0`), the slider dynamically expands to `5.5` so you can fine-tune it right away.

## Project Structure

```text
.
├── manifest.json            # Synced Firefox MV2 manifest (for quick about:debugging loads)
├── manifests/
│   ├── firefox.json         # Gecko MV2 manifest (Firefox, Zen, Floorp, LibreWolf, Waterfox)
│   └── chromium.json        # Chromium MV3 manifest (Chrome, Edge, Brave, Opera, Vivaldi, Arc)
├── icons/                   # SVG source and 16/32/48/96/128px PNG icons
├── src/
│   ├── shared.js            # Defaults, parsing, clamping, engine detection, storage helpers
│   ├── content.js           # Native panel upgrade, shortcuts, SPA/ad/Speedmaster handling
│   └── content.css          # Native YouTube dark-glass panel & bezel styling (Gecko + WebKit)
├── popup/                   # Toolbar popup for live speed control and settings
├── scripts/build.sh         # Builds dist/yt-native-speed-firefox.xpi & dist/yt-native-speed-chromium.zip
└── tests/test_logic.mjs     # Unit & simulated YouTube DOM tests for Gecko and Chromium (Node.js)
```

## Development

Requires **Node.js** (to run tests) and **`zip`** (to package `.xpi` / `.zip`). No `npm install` needed.

```bash
# Syntax check + unit & simulated DOM tests (Gecko + Chromium)
node --check src/shared.js && node --check src/content.js && node --check popup/popup.js
node tests/test_logic.mjs

# Build both Firefox (.xpi) and Chromium (.zip + unpacked) packages
./scripts/build.sh

# Or build a single target
./scripts/build.sh firefox
./scripts/build.sh chromium
```
