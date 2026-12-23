# Free Store Submission Kit — Native Speed for YouTube

Everything needed to publish **Native Speed for YouTube** on the **free (0 €)** browser extension stores:

| Store | Cost | Package to upload | Submission Dashboard |
| :--- | :--- | :--- | :--- |
| **Firefox Add-ons (AMO)** *(Firefox, Zen, Floorp, LibreWolf)* | **Free** | `dist/yt-native-speed-firefox.xpi` | https://addons.mozilla.org/developers/addon/submit/distribution |
| **Microsoft Edge Add-ons** *(Edge / Chromium)* | **Free** | `dist/yt-native-speed-chromium.zip` | https://partner.microsoft.com/dashboard/microsoftedge/ |
| **Opera Add-ons** *(Opera / Chromium)* | **Free** | `dist/yt-native-speed-chromium.zip` | https://addons.opera.com/developer/ |

> Build fresh packages anytime with `./scripts/build.sh` and validate the Firefox package with `npx web-ext lint --source-dir dist/firefox` (verified **0 errors, 0 warnings**).

---

## Visual Assets (`store-assets/`)

| Asset | Dimensions | Use |
| :--- | :--- | :--- |
| `store-icon-128.png` | 128×128 PNG | AMO & Opera store icon |
| `store-icon-300.png` | 300×300 PNG | Microsoft Edge Add-ons store logo |
| `promo-small-440x280.png` | 440×280 PNG (RGB) | Edge Add-ons & Opera small promotional tile |
| `promo-marquee-1400x560.png` | 1400×560 PNG (RGB) | Featured marquee banner (optional) |
| `screenshot-1-panel-310x.png` | 1280×800 PNG (RGB) | Screenshot 1 — Native speed panel unlocked at 3.10x |
| `screenshot-2-inline-550x.png` | 1280×800 PNG (RGB) | Screenshot 2 — Inline custom speed editing at 5.50x |
| `screenshot-3-menu-sync.png` | 1280×800 PNG (RGB) | Screenshot 3 — Main YouTube settings menu row synced |
| `screenshot-4-popup.png` | 1280×800 PNG (RGB) | Screenshot 4 — Toolbar popup & custom settings |

---

## Store Metadata (Copy & Paste)

- **Name:** `Native Speed for YouTube`
- **License:** `GNU General Public License v3.0` (`GPL-3.0-only`)
- **Homepage / Source Code:** `https://github.com/marodriguezd/youtube-native-speed`
- **Support URL:** `https://github.com/marodriguezd/youtube-native-speed/issues`
- **Privacy Policy URL:** `https://github.com/marodriguezd/youtube-native-speed/blob/main/PRIVACY.md`
- **Categories:**
  - **AMO:** `Photos, Music & Videos` (primary), `Appearance` or `Other` (optional secondary)
  - **Edge Add-ons:** `Photos` / `Entertainment` or `Productivity`
  - **Opera Add-ons:** `Music & Videos`
- **Tags / Keywords:** `youtube`, `playback speed`, `video speed`, `speed controller`, `slider`, `4x`, `shortcuts`

### Short Summary (English — 116 chars)

```text
Unlock YouTube's native playback speed slider beyond 2x with inline editing, custom presets, and unlocked shortcuts.
```

### Short Summary (Spanish — 119 chars)

```text
Desbloquea el panel nativo de velocidad de YouTube más allá de 2x con edición directa, presets y atajos sin límite.
```

### Detailed Description (English)

```text
Native Speed for YouTube upgrades YouTube's built-in Playback speed panel directly inside the player's gear menu — giving you a clean, native Premium-style experience without floating overlays blocking your video.

KEY FEATURES
• Native YouTube UI (Watch & Shorts): upgrades both the standard player's gear menu and YouTube Shorts' native speed sheet (light & dark theme), keeping YouTube's slider, − / + buttons (0.05x steps with hold-to-repeat), and single-row pill presets.
• Beyond 2x (up to 16x): defaults to 0.25x – 4.00x (like YouTube Premium) and scales up to 16.00x via settings or direct typing.
• Direct Inline Speed Editing: click the centered speed readout (e.g. 2.00x) to type any exact rate (2.35, 3.5, 6, 10...) and press Enter.
• Customizable Presets: defaults to 1.0 (Normal), 1.25, 1.5, 2.0, 3.0, 4.0; configure up to 8 presets from the toolbar popup.
• Unlocked Keyboard Shortcuts: Shift + > and Shift + < step past 2x with a crisp native-style player notification.
• Mouse Wheel Control: scroll over the speed panel to fine-tune playback speed.
• SPA & Ad Resilient: starts new YouTube sessions cleanly at 1x while keeping your chosen speed within the active session (or per-video / always via settings), updates the main Playback speed menu row, restores speed after ads, and respects hold-to-2x.
• Privacy First & Open Source: zero tracking, zero external network requests, zero background scripts, licensed under GNU GPL-3.0.

Note for Firefox / Gecko browsers: Gecko automatically mutes HTML5 audio outside 0.25x – 4.00x. The extension still allows speeds up to 16.00x and shows a subtle muted-speaker indicator when outside the audible range.

Disclaimer: Independent open-source project, not affiliated with or endorsed by YouTube or Google.
```

### Detailed Description (Spanish)

```text
Native Speed for YouTube mejora directamente el panel nativo «Velocidad de reproducción» dentro del engranaje de YouTube — ofreciendo una experiencia limpia estilo Premium sin recuadros flotantes que tapen el vídeo.

FUNCIONES PRINCIPALES
• Interfaz 100 % nativa (vídeos y Shorts): mejora tanto el panel del engranaje en vídeos normales como el panel flotante de YouTube Shorts (en tema claro y oscuro), conservando el slider, los botones − / + (pasos de 0.05x con repetición al mantener) y los chips rápidos en una sola fila.
• Sin límite de 2x (hasta 16x): rango por defecto de 0.25x – 4.00x (como YouTube Premium), ampliable hasta 16.00x desde el popup o escribiendo directamente.
• Edición directa inline: haz clic sobre el número central (p. ej. 2.00x) para escribir cualquier velocidad exacta (2,35, 3.5, 6, 10...) y pulsa Enter.
• Presets configurables: por defecto 1,0 (Normal), 1,25, 1,5, 2,0, 3,0, 4,0; configura hasta 8 accesos rápidos desde el icono de la barra.
• Atajos sin tope: Shift + > y Shift + < superan 2x con aviso visual nativo en el reproductor.
• Rueda del ratón: gira la rueda sobre el panel para afinar la velocidad.
• Resistente a SPA y anuncios: empieza las sesiones nuevas de YouTube a 1x y conserva tu velocidad durante la sesión activa (configurable a «cada vídeo» o «siempre»), sincroniza el menú principal, restaura tras anuncios y respeta el mantener pulsado para 2x.
• Privacidad y código abierto: cero rastreo, cero peticiones externas, sin scripts en segundo plano y licencia GNU GPL-3.0.

Nota para Firefox / Gecko: el motor Gecko silencia automáticamente el audio HTML5 fuera de 0.25x – 4.00x. La extensión permite igualmente llegar hasta 16.00x mostrando un icono discreto de audio silenciado.
```

---

## Permission Justifications & Reviewer Notes (AMO / Edge / Opera)

### Single Purpose Statement
```text
Unlocks and enhances YouTube's native video playback speed controls beyond the default 2x cap without adding floating overlays.
```

### Permission Justifications
- **`storage`:** Stores the user's local extension settings (slider max, step size, custom presets, toggles, and last chosen playback speed) locally in `storage.local`.
- **`activeTab`:** Used only when the user clicks the browser toolbar icon to read and update the playback rate of the active YouTube tab from the popup.
- **Content script hosts (`https://www.youtube.com/*`, `https://m.youtube.com/*`, `https://www.youtube-nocookie.com/*`):** Required exclusively to upgrade YouTube's native playback speed settings panel and handle playback speed shortcuts on YouTube video pages.

### Notes for Reviewers
```text
- Source code is plain, unminified vanilla JavaScript and CSS with zero external dependencies and no build bundler.
- No remote code is fetched or executed, and no user data is collected or transmitted (`data_collection_permissions.required: ["none"]`).
- To test: open any YouTube video, click Settings (gear icon) -> Playback speed, click 3.0 or 4.0, click the centered speed readout (e.g. "3.00x") to type a custom rate like "5.5" and press Enter, or press Shift + > / Shift + < to step speed beyond 2x.
```

---

## Quick Step-by-Step per Free Store

### 1. Firefox Add-ons (AMO — Free)
1. Sign in at https://addons.mozilla.org/developers/addon/submit/distribution.
2. Select **On this site** (public listing on AMO).
3. Upload `dist/yt-native-speed-firefox.xpi`.
4. When asked *"Do you need to submit source code?"*, select **No** (the package contains plain unminified vanilla JS/CSS).
5. Paste the metadata & descriptions above, choose **GNU General Public License v3.0**, upload the 4 `1280×800` screenshots, and submit!

### 2. Microsoft Edge Add-ons (Free)
1. Sign in with a Microsoft account at https://partner.microsoft.com/dashboard/microsoftedge/ and register as an individual developer (free).
2. Click **Create new extension** and upload `dist/yt-native-speed-chromium.zip`.
3. Under **Properties**, paste the privacy policy URL and source URL.
4. Under **Store listings**, upload `store-icon-300.png` (logo), `promo-small-440x280.png` (small tile), and the 4 `1280×800` screenshots, plus the English (and optional Spanish) copy.
5. Under **Certification notes**, paste the *Notes for Reviewers* above and click **Publish**.

### 3. Opera Add-ons (Free)
1. Sign in at https://addons.opera.com/developer/.
2. Click **Upload** → select `dist/yt-native-speed-chromium.zip`.
3. Fill in the name, summary, description, GPL-3.0 license, privacy policy URL, `store-icon-128.png`, and `1280×800` screenshots, then submit for moderation.
