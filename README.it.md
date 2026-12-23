<div align="center">
  <img src="icons/icon-96.png" width="84" height="84" alt="Icona di YouTube Native Speed">

  # YouTube Native Speed

  **Sblocca il pannello nativo della velocità di riproduzione di YouTube (stile Premium) oltre 2x — per Firefox, Zen, Floorp, LibreWolf, Chrome, Edge, Brave, Opera e Vivaldi.**

  [![Release](https://img.shields.io/github/v/release/marodriguezd/youtube-native-speed?style=flat-square)](https://github.com/marodriguezd/youtube-native-speed/releases)
  [![Firefox e Gecko](https://img.shields.io/badge/Firefox_%2F_Zen_%2F_Floorp-MV2-FF7139?style=flat-square&logo=firefox-browser&logoColor=white)](#firefox-e-browser-gecko-zen-floorp-librewolf-waterfox)
  [![Chrome e Chromium](https://img.shields.io/badge/Chrome_%2F_Edge_%2F_Brave_%2F_Opera-MV3-4285F4?style=flat-square&logo=google-chrome&logoColor=white)](#chrome-e-browser-chromium-edge-brave-opera-vivaldi-arc)
  [![Zero dipendenze](https://img.shields.io/badge/dipendenze-zero-2ea44f?style=flat-square)](#sviluppo)
  [![Licenza: GPL-3.0](https://img.shields.io/badge/licenza-GPL--3.0-blue?style=flat-square)](LICENSE)

  [Funzionalità](#funzionalità) · [Perché Native Speed](#perché-youtube-native-speed) · [Installazione](#installazione) · [Controlli e impostazioni](#controlli-e-impostazioni) · [Sviluppo](#sviluppo)

  [English](README.md) · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · **Italiano** · [简体中文](README.zh-CN.md)
</div>

<p align="center">
  <img src="assets/preview.jpg" alt="Pannello nativo YouTube Native Speed a 3.10x dentro il player di YouTube" width="860">
</p>

## Perché YouTube Native Speed

La maggior parte delle estensioni per la velocità aggiunge overlay galleggianti o barre extra sopra il video. YouTube include già uno slider molto pulito nel menu impostazioni — si limita a bloccare gli account gratuiti a `2.00x` inserendo il pulsante promozionale `[P] 3,0` per Premium.

**YouTube Native Speed** potenzia direttamente il pannello nativo **Velocità di riproduzione** di YouTube:

- **Aspetto 100% nativo** — riutilizza il pannello scuro traslucido di YouTube, lo slider bianco (stilizzato in modo identico per Gecko e Blink/WebKit), i pulsanti `−` / `+` e i preset a pillola senza coprire il video.
- **Nessun limite a 2x, nessun avviso Premium** — intervallo predefinito `0.25x – 4.00x` (come YouTube Premium), estendibile fino a `16.00x` dalle impostazioni o scrivendo il valore direttamente.
- **Pacchetti dedicati per entrambi i motori** — fornisce un `.xpi` **Manifest V2** per i browser Gecko (permessi su YouTube attivi subito all'installazione senza approvazioni manuali per dominio) e un `.zip` **Manifest V3** per i browser Chromium, con zero dipendenze, nessun background worker e nessuna telemetria.

## Funzionalità

- **Aggiornamento del pannello nativo (video e Shorts)** — sblocca sia il pannello del player standard (`.ytp-variable-speed-panel-content`) sia il pannello contestuale di YouTube Shorts (`variable-speed-controller-view-model`, adattato ai temi chiaro e scuro), sincronizza il menu ingranaggio e il menu a 3 puntini degli Shorts e supporta in fallback anche il menu velocità classico e lo slider precedente di YouTube.
- **Modifica diretta inline** — fai clic sul numero centrale (`2.00x`) per digitare qualsiasi velocità esatta (`2.35`, `3,5`, `6`, `10`…) e premi `Invio`; le scorciatoie di YouTube sono isolate durante la digitazione.
- **Controllo di precisione** — incremento predefinito di `0.05x` tramite slider, pulsanti `−` / `+` (con ripetizione tenendo premuto) o rotella del mouse sul pannello.
- **Preset personalizzabili** — predefiniti `1,0` (*Normale*), `1,25`, `1,5`, `2,0`, `3,0`, `4,0` su una singola riga; configurabili fino a 8 pulsanti dal popup.
- **Scorciatoie da tastiera sbloccate** — `Shift + >` / `Shift + <` (oltre a `>` / `<` sulle tastiere ISO) superano il limite di `2x` con indicatore visivo nativo sul player.
- **Resistente a SPA e pubblicità** — avvia le nuove sessioni di YouTube a `1x` conservando la velocità scelta tra video e ricaricamenti nella stessa sessione attiva (configurabile per ogni video o globalmente), mantiene sincronizzata la voce del menu principale (`Velocità di riproduzione`), sospende l'applicazione durante gli annunci ripristinandola al termine e rispetta la pressione prolungata 2x (*Speedmaster*).
- **Funziona ovunque su YouTube** — `youtube.com`, `m.youtube.com`, Shorts, dirette e video incorporati (`youtube-nocookie.com`).

> [!NOTE]
> **Comportamento audio oltre 4x (Gecko vs. Chromium):** I browser Chromium (Chrome, Edge, Brave, Opera, Vivaldi) mantengono l'audio attivo su tutto l'intervallo `0.10x – 16.00x`. I browser Gecko (Firefox, Zen, Floorp, LibreWolf) disattivano automaticamente l'audio HTML5 fuori da `0.25x – 4.00x`; su Gecko l'estensione consente comunque di arrivare fino a `16.00x` e mostra una discreta icona di audio disattivato fuori dalla fascia udibile.

## Installazione

Scarica il pacchetto per il tuo browser dall'[ultima Release su GitHub](https://github.com/marodriguezd/youtube-native-speed/releases/latest) (oppure compila entrambi in locale con `./scripts/build.sh`).

### Chrome e browser Chromium (Edge, Brave, Opera, Vivaldi, Arc)

1. Scarica **`yt-native-speed-chromium.zip`** dall'ultima release ed estrailo in una cartella permanente (non eliminare la cartella dopo il caricamento).
2. Apri la pagina delle estensioni del tuo browser:
   - **Chrome / Chromium:** `chrome://extensions`
   - **Microsoft Edge:** `edge://extensions`
   - **Brave:** `brave://extensions`
   - **Opera:** `opera://extensions`
   - **Vivaldi:** `vivaldi://extensions`
   - **Arc:** `arc://extensions`
3. Attiva la **Modalità sviluppatore**.
4. Fai clic su **Carica estensione non pacchettizzata** (*Load unpacked*) e seleziona la cartella estratta contenente `manifest.json` (oppure `dist/chromium` se compilata in locale).
5. Ricarica eventuali schede YouTube aperte e apri l'ingranaggio del player → **Velocità di riproduzione**.

### Firefox e browser Gecko (Zen, Floorp, LibreWolf, Waterfox)

#### Zen Browser, Floorp, LibreWolf, Waterfox, Firefox Developer / Nightly (installazione locale permanente)

Questi browser basati su Gecko supportano l'installazione permanente di pacchetti `.xpi` non firmati tramite `about:config`:

1. Apri `about:config`, cerca `xpinstall.signatures.required` e impostalo su **`false`** *(una sola volta)*.
2. Scarica **`yt-native-speed-firefox.xpi`** dall'ultima release (oppure compilalo in locale con `./scripts/build.sh firefox`).
3. Trascina il file `.xpi` in una scheda del browser — oppure apri `about:addons` → ingranaggio → **Installa componente aggiuntivo da file…** — e fai clic su **Aggiungi**.
4. Ricarica eventuali schede YouTube aperte e apri l'ingranaggio del player → **Velocità di riproduzione**.

#### Firefox Release ufficiale

Firefox Release ufficiale richiede la firma di Mozilla per installazioni permanenti:

- **Caricamento temporaneo (test / sviluppo):** apri `about:debugging#/runtime/this-firefox` → **Carica componente aggiuntivo temporaneo…** → seleziona [`manifest.json`](manifest.json).
- **Installazione personale permanente (*unlisted*):** firma gratuitamente in modalità privata tramite Mozilla Add-ons Developer Hub senza pubblicazione sullo store:
  ```bash
  ./scripts/build.sh firefox
  npx web-ext sign --source-dir dist/firefox --channel unlisted --api-key "$AMO_JWT_ISSUER" --api-secret "$AMO_JWT_SECRET"
  ```

## Controlli e impostazioni

| Azione | Come fare |
| :--- | :--- |
| Regolare la velocità in modo fluido | Trascina lo slider nativo, clicca/tieni premuto `−` o `+`, oppure usa la rotella del mouse sul pannello |
| Inserire qualsiasi velocità esatta (`0.10x – 16.00x`) | Fai clic sul valore centrale (es. `2.00x`), digita un numero (`.` o `,`) e premi `Invio` |
| Cambiare velocità da tastiera | `Shift + >` / `Shift + <` (anche `>` / `<` su tastiere ISO) |
| Personalizzare massimo, passo, preset o opzioni | Fai clic sull'icona **YouTube Native Speed** nella barra del browser |

> [!TIP]
> Se digiti una velocità superiore al massimo configurato per lo slider (ad esempio `5,5` con massimo `4.0`), lo slider si espande temporaneamente fino a `5.5` permettendoti di regolarla subito con precisione.

## Struttura del progetto

```text
.
├── manifest.json            # Manifest Firefox MV2 sincronizzato (per about:debugging)
├── manifests/
│   ├── firefox.json         # Manifest Gecko MV2 (Firefox, Zen, Floorp, LibreWolf, Waterfox)
│   └── chromium.json        # Manifest Chromium MV3 (Chrome, Edge, Brave, Opera, Vivaldi, Arc)
├── icons/                   # Sorgente SVG e icone PNG 16/32/48/96/128 px
├── src/
│   ├── shared.js            # Valori predefiniti, parsing, limiti, rilevamento motore e storage
│   ├── content.js           # Pannello nativo, scorciatoie, gestione SPA/annunci/Speedmaster
│   └── content.css          # Stili nativi del pannello e indicatore bezel (Gecko + WebKit)
├── popup/                   # Popup della barra per controllo live e impostazioni
├── scripts/build.sh         # Genera dist/yt-native-speed-firefox.xpi e dist/yt-native-speed-chromium.zip
└── tests/test_logic.mjs     # Test unitari e DOM simulato per Gecko e Chromium (Node.js)
```

## Sviluppo

Richiede **Node.js** (per i test) e **`zip`** (per generare `.xpi` / `.zip`). Nessun `npm install` richiesto.

```bash
# Controllo sintassi + test unitari e DOM simulato (Gecko + Chromium)
node --check src/shared.js && node --check src/content.js && node --check popup/popup.js
node tests/test_logic.mjs

# Compilare entrambi i pacchetti: Firefox (.xpi) e Chromium (.zip + cartella estratta)
./scripts/build.sh

# Oppure compilare un solo target
./scripts/build.sh firefox
./scripts/build.sh chromium
```
