<div align="center">
  <img src="icons/icon-96.png" width="84" height="84" alt="YouTube Native Speed icon">

  # YouTube Native Speed

  **Unlock YouTube's native Premium-style playback speed panel beyond 2x — with inline custom editing, configurable presets, and zero floating overlays.**

  [![Release](https://img.shields.io/github/v/release/marodriguezd/youtube-native-speed?style=flat-square)](https://github.com/marodriguezd/youtube-native-speed/releases)
  [![Firefox / Zen](https://img.shields.io/badge/Firefox_%2F_Zen-Gecko_%E2%89%A5_109-FF7139?style=flat-square&logo=firefox-browser&logoColor=white)](https://github.com/marodriguezd/youtube-native-speed/releases)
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

- **Looks and feels 100% native** — reuses YouTube's dark-glass panel styling, white progress slider, `−` / `+` increment buttons, and pill presets without covering the video.
- **No 2x cap, no upsell prompts** — defaults to `0.25x – 4.00x` (like YouTube Premium) and scales up to `16.00x` via settings or direct typing.
- **Zero friction on Firefox / Zen** — built with Manifest V2 so `content_scripts` permissions apply to YouTube immediately on install without manual host approval, with no background script and no telemetry.

## Features

- **Native panel upgrade** — unlocks `.ytp-variable-speed-panel-content` (and falls back cleanly to YouTube's classic speed menu and slider).
- **Direct inline speed editing** — click the large speed readout (`2.00x`) to type any exact rate (`2.35`, `3,5`, `6`, `10`…) and press `Enter`; video hotkeys are isolated while typing.
- **Precision controls** — `0.05x` default step via slider, `−` / `+` buttons (with hold-to-repeat), or mouse wheel scroll over the panel.
- **Custom preset chips** — defaults to `1.0` (*Normal*), `1.25`, `1.5`, `2.0`, `3.0`, `4.0` in a single row; customize up to 8 chips from the toolbar popup.
- **Unlocked native shortcuts** — `Shift + >` / `Shift + <` (and `<` / `>` on Spanish ISO keyboards) step past `2x` with a native-style player bezel readout.
- **Resilient across YouTube SPA & ads** — remembers your chosen speed across videos and reloads, updates the main settings menu row (`Playback speed`), pauses enforcement during ads and restores your speed afterward, and respects hold-to-2x (*Speedmaster*).
- **Works everywhere YouTube plays** — `youtube.com`, `m.youtube.com`, Shorts, live streams, and `youtube-nocookie.com` embeds.

> [!NOTE]
> **Firefox / Gecko audio limit:** Gecko automatically mutes HTML5 audio when `playbackRate` is below `0.25x` or above `4.00x`. YouTube Native Speed still lets you go anywhere from `0.10x` to `16.00x` and displays a subtle muted-speaker indicator next to the readout whenever you leave the audible range.

## Installation

### Zen Browser (permanent local install)

Zen Browser builds with `MOZ_REQUIRE_SIGNING = false`, allowing permanent installation of unsigned `.xpi` packages:

1. Open `about:config`, search for `xpinstall.signatures.required`, and set it to **`false`** *(one-time setup)*.
2. Download `yt-native-speed.xpi` from the [latest GitHub Release](https://github.com/marodriguezd/youtube-native-speed/releases/latest) (or build it locally with `./scripts/build.sh`).
3. Drag and drop the `.xpi` file onto any Zen tab (or open `about:addons` → gear icon → **Install Add-on From File…**) and click **Add**.
4. Reload any open YouTube tab and open the player gear → **Playback speed**.

### Standard Firefox Release

Stock Firefox Release requires Mozilla-signed add-ons for permanent installation:

- **Temporary load (testing / development):** open `about:debugging#/runtime/this-firefox` → **Load Temporary Add-on…** → select [`manifest.json`](manifest.json).
- **Permanent personal install (unlisted):** sign locally for free via Mozilla Add-ons Developer Hub without publishing publicly:
  ```bash
  npx web-ext sign --channel unlisted --api-key "$AMO_JWT_ISSUER" --api-secret "$AMO_JWT_SECRET"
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
├── manifest.json          # Firefox/Zen WebExtension manifest (MV2)
├── icons/                 # SVG source and 48/96px PNG icons
├── src/
│   ├── shared.js          # Defaults, parsing, clamping, formatting, storage helpers
│   ├── content.js         # Native panel takeover, shortcuts, SPA/ad/Speedmaster logic
│   └── content.css        # Native YouTube dark-glass panel & bezel styling
├── popup/                 # Toolbar popup for live speed control and settings
├── scripts/build.sh       # Packages dist/yt-native-speed.xpi
└── tests/test_logic.mjs   # Unit and simulated YouTube DOM tests (Node.js)
```

## Development

Requires **Node.js** (for tests) and **`zip`** (to package the `.xpi`). No `npm install` needed.

```bash
# Syntax check + unit & simulated DOM tests
node --check src/shared.js && node --check src/content.js && node --check popup/popup.js
node tests/test_logic.mjs

# Build dist/yt-native-speed.xpi
./scripts/build.sh
```
