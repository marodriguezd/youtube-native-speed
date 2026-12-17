<div align="center">
  <img src="icons/icon-96.png" width="84" height="84" alt="YouTube Native Speed icon">

  # YouTube Native Speed

  **Unlock YouTube's native Premium-style playback speed panel beyond 2x — for Firefox, Zen, Floorp, Chrome, Edge, Brave, and Opera.**

  [![Release](https://img.shields.io/github/v/release/marodriguezd/youtube-native-speed?style=flat-square)](https://github.com/marodriguezd/youtube-native-speed/releases)
  [![Firefox / Zen / Floorp](https://img.shields.io/badge/Firefox_%2F_Zen_%2F_Floorp-MV2-FF7139?style=flat-square&logo=firefox-browser&logoColor=white)](#firefox-zen-browser-floorp-librewolf)
  [![Chrome / Edge / Brave / Opera](https://img.shields.io/badge/Chrome_%2F_Edge_%2F_Brave_%2F_Opera-MV3-4285F4?style=flat-square&logo=google-chrome&logoColor=white)](#chrome-edge-brave-opera-vivaldi)
  [![Zero Dependencies](https://img.shields.io/badge/dependencies-zero-2ea44f?style=flat-square)](#development)
  [![License: MIT](https://img.shields.io/badge/license-MIT-blue?style=flat-square)](LICENSE)

  [Features](#features) · [Why Native Speed](#why-youtube-native-speed) · [Installation](#installation) · [Controls & Settings](#controls--settings) · [Development](#development)

  *Leer en español: [README.es.md](README.es.md)*
</div>

<p align="center">
  <img src="assets/preview.jpg" alt="YouTube Native Speed unlocked panel running at 3.10x inside YouTube's native player" width="860">
</p>

## Why YouTube Native Speed

Most speed extensions inject floating badges or extra toolbars on top of the video. YouTube already ships a great playback speed slider — it just caps free accounts at `2.00x` and puts a `[P] 3.0` Premium upsell button in the way.

**YouTube Native Speed** upgrades YouTube's own **Playback speed** panel in place:

- **Looks and feels 100% native** — reuses YouTube's dark-glass panel styling, white progress slider (styled for both Gecko and Blink/WebKit), `−` / `+` increment buttons, and pill presets without covering the video.
- **No 2x cap, no upsell prompts** — defaults to `0.25x – 4.00x` (like YouTube Premium) and scales up to `16.00x` via settings or direct typing.
- **Native builds for both engines** — ships a **Manifest V2** `.xpi` for Gecko browsers (so YouTube permissions are granted immediately on install without manual host approval) and a **Manifest V3** `.zip` for Chromium browsers, with zero dependencies, no background worker, and no telemetry.

## Features

- **Native panel upgrade** — unlocks `.ytp-variable-speed-panel-content` (and falls back cleanly to YouTube's classic speed menu and slider).
- **Direct inline speed editing** — click the large speed readout (`2.00x`) to type any exact rate (`2.35`, `3,5`, `6`, `10`…) and press `Enter`; video hotkeys are isolated while typing.
- **Precision controls** — `0.05x` default step via slider, `−` / `+` buttons (with hold-to-repeat), or mouse wheel scroll over the panel.
- **Custom preset chips** — defaults to `1.0` (*Normal*), `1.25`, `1.5`, `2.0`, `3.0`, `4.0` in a single row; customize up to 8 chips from the toolbar popup.
- **Unlocked native shortcuts** — `Shift + >` / `Shift + <` (and `<` / `>` on Spanish ISO keyboards) step past `2x` with a native-style player bezel readout.
- **Resilient across YouTube SPA & ads** — remembers your chosen speed across videos and reloads, updates the main settings menu row (`Playback speed`), pauses enforcement during ads and restores your speed afterward, and respects hold-to-2x (*Speedmaster*).
- **Works everywhere YouTube plays** — `youtube.com`, `m.youtube.com`, Shorts, live streams, and `youtube-nocookie.com` embeds.

> [!NOTE]
> **Audio behavior above 4x (Gecko vs Chromium):** Chromium browsers (Chrome, Edge, Brave, Opera) keep audio playing across `0.10x – 16.00x`. Gecko browsers (Firefox, Zen, Floorp, LibreWolf) automatically mute HTML5 audio outside `0.25x – 4.00x`; on Gecko, YouTube Native Speed still lets you go up to `16.00x` and displays a subtle muted-speaker indicator when outside the audible range.

## Installation

### Chrome, Edge, Brave, Opera, Vivaldi

1. Download `yt-native-speed-chromium.zip` from the [latest GitHub Release](https://github.com/marodriguezd/youtube-native-speed/releases/latest) and extract it to a permanent folder (or build locally with `./scripts/build.sh chromium` and use `dist/chromium`).
2. Open your browser's extensions page:
   - **Chrome / Vivaldi:** `chrome://extensions`
   - **Edge:** `edge://extensions`
   - **Brave:** `brave://extensions`
   - **Opera:** `opera://extensions`
3. Enable **Developer mode**.
4. Click **Load unpacked** and select the extracted folder (containing `manifest.json`).
5. Reload any open YouTube tab and open the player gear → **Playback speed**.

### Firefox, Zen Browser, Floorp, LibreWolf

#### Zen Browser, Floorp, LibreWolf, Waterfox, Firefox Developer / Nightly (permanent local install)

These Gecko builds respect `xpinstall.signatures.required = false` for permanent unsigned `.xpi` installation:

1. Open `about:config`, search for `xpinstall.signatures.required`, and set it to **`false`** *(one-time setup)*.
2. Download `yt-native-speed-firefox.xpi` from the [latest GitHub Release](https://github.com/marodriguezd/youtube-native-speed/releases/latest) (or build locally with `./scripts/build.sh firefox`).
3. Drag and drop the `.xpi` file onto a browser tab (or open `about:addons` → gear icon → **Install Add-on From File…**) and click **Add**.
4. Reload any open YouTube tab and open the player gear → **Playback speed**.

#### Standard Firefox Release

Stock Firefox Release requires Mozilla-signed add-ons for permanent installation:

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
| Type any exact speed (`0.10x – 16.00x`) | Click the centered speed readout (e.g., `2.00x`), type a value (`.` or `,`), press `Enter` |
| Step speed via keyboard | `Shift + >` / `Shift + <` (also `>` / `<` on `es` keyboards) |
| Configure max speed, step, presets, or toggles | Click the **YouTube Native Speed** icon in the browser toolbar |

> [!TIP]
> If you type a rate higher than your configured slider maximum (for example `5.5` while the slider max is `4.0`), the slider temporarily expands to `5.5` so you can still fine-tune it immediately.

## Project Structure

```text
.
├── manifest.json            # Synced Firefox MV2 manifest (for quick about:debugging loads)
├── manifests/
│   ├── firefox.json         # Gecko MV2 manifest (Firefox, Zen, Floorp, LibreWolf)
│   └── chromium.json        # Chromium MV3 manifest (Chrome, Edge, Brave, Opera, Vivaldi)
├── icons/                   # SVG source and 16/32/48/96/128px PNG icons
├── src/
│   ├── shared.js            # Defaults, parsing, clamping, engine detection, storage helpers
│   ├── content.js           # Native panel takeover, shortcuts, SPA/ad/Speedmaster logic
│   └── content.css          # Native YouTube dark-glass panel & bezel styling (Gecko + WebKit)
├── popup/                   # Toolbar popup for live speed control and settings
├── scripts/build.sh         # Builds dist/yt-native-speed-firefox.xpi & dist/yt-native-speed-chromium.zip
└── tests/test_logic.mjs     # Unit & simulated YouTube DOM tests for Gecko and Chromium (Node.js)
```

## Development

Requires **Node.js** (for tests) and **`zip`** (to package `.xpi` / `.zip`). No `npm install` needed.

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
