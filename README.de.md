<div align="center">
  <img src="icons/icon-96.png" width="84" height="84" alt="YouTube Native Speed Symbol">

  # YouTube Native Speed

  **Schalte das native YouTube-Geschwindigkeitsmenü (im Premium-Stil) über 2x hinaus frei — für Firefox, Zen, Floorp, LibreWolf, Chrome, Edge, Brave, Opera und Vivaldi.**

  [![Release](https://img.shields.io/github/v/release/marodriguezd/youtube-native-speed?style=flat-square)](https://github.com/marodriguezd/youtube-native-speed/releases)
  [![Firefox & Gecko](https://img.shields.io/badge/Firefox_%2F_Zen_%2F_Floorp-MV2-FF7139?style=flat-square&logo=firefox-browser&logoColor=white)](#firefox--gecko-browser-zen-floorp-librewolf-waterfox)
  [![Chrome & Chromium](https://img.shields.io/badge/Chrome_%2F_Edge_%2F_Brave_%2F_Opera-MV3-4285F4?style=flat-square&logo=google-chrome&logoColor=white)](#chrome--chromium-browser-edge-brave-opera-vivaldi-arc)
  [![Keine Abhängigkeiten](https://img.shields.io/badge/Abh%C3%A4ngigkeiten-keine-2ea44f?style=flat-square)](#entwicklung)
  [![Lizenz: GPL-3.0](https://img.shields.io/badge/Lizenz-GPL--3.0-blue?style=flat-square)](LICENSE)

  [Funktionen](#funktionen) · [Warum Native Speed](#warum-youtube-native-speed) · [Installation](#installation) · [Bedienung & Einstellungen](#bedienung--einstellungen) · [Entwicklung](#entwicklung)

  [English](README.md) · [Español](README.es.md) · [Français](README.fr.md) · **Deutsch** · [Italiano](README.it.md) · [简体中文](README.zh-CN.md)
</div>

<p align="center">
  <img src="assets/preview.jpg" alt="Freigeschaltetes YouTube Native Speed Panel bei 3.10x im nativen YouTube-Player" width="860">
</p>

## Warum YouTube Native Speed

Die meisten Geschwindigkeitserweiterungen blenden schwebende Overlays oder zusätzliche Leisten über dem Video ein. YouTube bringt bereits einen sauberen Geschwindigkeitsregler im Einstellungsmenü mit — beschränkt kostenlose Konten aber auf `2.00x` und platziert dort einen `[P] 3,0` Premium-Hinweis.

**YouTube Native Speed** wertet YouTubes eigenes Menü **Wiedergabegeschwindigkeit** direkt an Ort und Stelle auf:

- **100 % natives Design** — übernimmt YouTubes halbtransparentes dunkles Panel, den weißen Schieberegler (identisch gestylt für Gecko und Blink/WebKit), die `−` / `+`-Tasten und die Schnellwahl-Buttons, ohne das Video zu verdecken.
- **Kein 2x-Limit, keine Premium-Werbung** — standardmäßig `0.25x – 4.00x` (wie bei YouTube Premium) und per Einstellungen oder Direkteingabe bis `16.00x` erweiterbar.
- **Eigene Builds für beide Browser-Engines** — liefert ein **Manifest-V2**-`.xpi` für Gecko-Browser (YouTube-Berechtigungen sind sofort nach der Installation aktiv, ohne manuelle Host-Freigabe) und ein **Manifest-V3**-`.zip` für Chromium-Browser, ohne Abhängigkeiten, ohne Background-Worker und ohne Telemetrie.

## Funktionen

- **Natives Panel freigeschaltet (Videos & Shorts)** — erweitert sowohl das reguläre Player-Panel (`.ytp-variable-speed-panel-content`) als auch das Kontext-Panel in YouTube Shorts (`variable-speed-controller-view-model`, passend zum hellen und dunklen Design), synchronisiert Zahnrad- und Shorts-Dreipunktmenü und unterstützt als Fallback auch das klassische Geschwindigkeitsmenü samt Regler.
- **Direkte Zahleneingabe** — klicke auf die große Anzeige in der Mitte (`2.00x`), gib eine beliebige Geschwindigkeit ein (`2.35`, `3,5`, `6`, `10`…) und bestätige mit `Enter`; YouTube-Tastenkürzel werden während der Eingabe blockiert.
- **Feinsteuerung** — standardmäßige `0.05x`-Schritte per Schieberegler, `−` / `+`-Tasten (mit Gedrückthalten) oder Mausrad über dem Panel.
- **Anpassbare Presets** — standardmäßig `1,0` (*Normal*), `1,25`, `1,5`, `2,0`, `3,0`, `4,0` in einer Zeile; bis zu 8 Werte im Popup frei konfigurierbar.
- **Tastenkürzel ohne 2x-Sperre** — `Shift + >` / `Shift + <` (sowie `>` / `<` auf ISO-Tastaturen) überschreiten `2x` mit nativer Einblendung im Player.
- **Stabil bei SPA-Wechseln & Werbung** — startet neue YouTube-Sitzungen bei `1x` und merkt sich deine Geschwindigkeit über Videos und Neuladen innerhalb der aktiven Sitzung (optional pro Video zurücksetzen oder global merken), aktualisiert die Hauptmenü-Zeile (`Wiedergabegeschwindigkeit`), pausiert während Werbung und stellt deine Geschwindigkeit danach wieder her und respektiert *Gedrückthalten für 2x* (*Speedmaster*).
- **Überall auf YouTube nutzbar** — `youtube.com`, `m.youtube.com`, Shorts, Livestreams und `youtube-nocookie.com`-Einbettungen.

> [!NOTE]
> **Audioverhalten über 4x (Gecko vs. Chromium):** Chromium-Browser (Chrome, Edge, Brave, Opera, Vivaldi) geben den Ton im gesamten Bereich `0.10x – 16.00x` wieder. Gecko-Browser (Firefox, Zen, Floorp, LibreWolf) schalten HTML5-Audio außerhalb von `0.25x – 4.00x` automatisch stumm; unter Gecko lässt dich YouTube Native Speed trotzdem bis `16.00x` gehen und blendet außerhalb des hörbaren Bereichs ein dezentes Stummschalt-Symbol ein.

## Installation

Lade das passende Paket für deine Browser-Engine aus dem [aktuellen GitHub Release](https://github.com/marodriguezd/youtube-native-speed/releases/latest) herunter (oder baue beide lokal mit `./scripts/build.sh`).

### Chrome & Chromium-Browser (Edge, Brave, Opera, Vivaldi, Arc)

1. Lade **`yt-native-speed-chromium.zip`** aus dem neuesten Release herunter und entpacke das Archiv in einen dauerhaften Ordner (diesen Ordner nach dem Laden nicht löschen).
2. Öffne die Erweiterungsseite deines Browsers:
   - **Chrome / Chromium:** `chrome://extensions`
   - **Microsoft Edge:** `edge://extensions`
   - **Brave:** `brave://extensions`
   - **Opera:** `opera://extensions`
   - **Vivaldi:** `vivaldi://extensions`
   - **Arc:** `arc://extensions`
3. Aktiviere den **Entwicklermodus**.
4. Klicke auf **Entpackte Erweiterung laden** (*Load unpacked*) und wähle den entpackten Ordner mit der `manifest.json` aus (oder `dist/chromium` bei lokalem Build).
5. Lade offene YouTube-Tabs neu und öffne im Player das Zahnrad → **Wiedergabegeschwindigkeit**.

### Firefox & Gecko-Browser (Zen, Floorp, LibreWolf, Waterfox)

#### Zen Browser, Floorp, LibreWolf, Waterfox, Firefox Developer / Nightly (dauerhafte lokale Installation)

Diese Gecko-Browser erlauben die dauerhafte Installation unsignierter `.xpi`-Dateien über `about:config`:

1. Öffne `about:config`, suche nach `xpinstall.signatures.required` und setze den Wert auf **`false`** *(einmalig)*.
2. Lade **`yt-native-speed-firefox.xpi`** aus dem neuesten Release herunter (oder baue sie lokal mit `./scripts/build.sh firefox`).
3. Ziehe die `.xpi`-Datei in einen Browser-Tab — oder öffne `about:addons` → Zahnrad → **Add-on aus Datei installieren…** — und klicke auf **Hinzufügen**.
4. Lade offene YouTube-Tabs neu und öffne im Player das Zahnrad → **Wiedergabegeschwindigkeit**.

#### Reguläres Firefox Release

Das reguläre Firefox Release verlangt für dauerhafte Installationen eine Mozilla-Signatur:

- **Temporär laden (Test / Entwicklung):** öffne `about:debugging#/runtime/this-firefox` → **Temporäres Add-on laden…** → wähle [`manifest.json`](manifest.json).
- **Dauerhafte persönliche Installation (*unlisted*):** kostenlos und privat über den Mozilla Add-ons Developer Hub signieren (ohne Veröffentlichung im Store):
  ```bash
  ./scripts/build.sh firefox
  npx web-ext sign --source-dir dist/firefox --channel unlisted --api-key "$AMO_JWT_ISSUER" --api-secret "$AMO_JWT_SECRET"
  ```

## Bedienung & Einstellungen

| Aktion | Ausführung |
| :--- | :--- |
| Geschwindigkeit stufenlos regeln | Nativen Schieberegler ziehen, `−` / `+` klicken oder gedrückt halten, oder Mausrad über dem Panel drehen |
| Beliebige exakte Geschwindigkeit (`0.10x – 16.00x`) | Auf die mittige Anzeige klicken (z. B. `2.00x`), Wert eingeben (`.` oder `,`) und `Enter` drücken |
| Geschwindigkeit per Tastatur ändern | `Shift + >` / `Shift + <` (sowie `>` / `<` auf ISO-Tastaturen) |
| Maximum, Schrittweite, Presets oder Optionen ändern | Auf das **YouTube Native Speed**-Symbol in der Symbolleiste klicken |

> [!TIP]
> Wenn du einen Wert oberhalb des konfigurierten Slider-Maximums eingibst (z. B. `5,5` bei einem Maximum von `4.0`), erweitert sich der Schieberegler vorübergehend auf `5.5`, damit du sofort weiter feinjustieren kannst.

## Projektstruktur

```text
.
├── manifest.json            # Synchronisiertes Firefox-MV2-Manifest (für about:debugging)
├── manifests/
│   ├── firefox.json         # Gecko-MV2-Manifest (Firefox, Zen, Floorp, LibreWolf, Waterfox)
│   └── chromium.json        # Chromium-MV3-Manifest (Chrome, Edge, Brave, Opera, Vivaldi, Arc)
├── icons/                   # SVG-Quelle und PNG-Icons (16/32/48/96/128 px)
├── src/
│   ├── shared.js            # Standardwerte, Parsing, Grenzen, Engine-Erkennung & Storage
│   ├── content.js           # Natives Panel, Tastenkürzel, SPA-/Werbe-/Speedmaster-Logik
│   └── content.css          # Natives YouTube-Panel- & Bezel-Styling (Gecko + WebKit)
├── popup/                   # Toolbar-Popup für Live-Steuerung und Einstellungen
├── scripts/build.sh         # Erzeugt dist/yt-native-speed-firefox.xpi & dist/yt-native-speed-chromium.zip
└── tests/test_logic.mjs     # Unit- & DOM-Tests für Gecko und Chromium (Node.js)
```

## Entwicklung

Benötigt **Node.js** (für Tests) und **`zip`** (zum Packen von `.xpi` / `.zip`). Kein `npm install` nötig.

```bash
# Syntaxprüfung + Unit- & simulierte DOM-Tests (Gecko + Chromium)
node --check src/shared.js && node --check src/content.js && node --check popup/popup.js
node tests/test_logic.mjs

# Beide Pakete bauen: Firefox (.xpi) und Chromium (.zip + entpackt)
./scripts/build.sh

# Oder ein einzelnes Ziel bauen
./scripts/build.sh firefox
./scripts/build.sh chromium
```
