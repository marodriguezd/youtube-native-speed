<div align="center">
  <img src="icons/icon-96.png" width="84" height="84" alt="Icône YouTube Native Speed">

  # YouTube Native Speed

  **Débloquez le panneau natif de vitesse de lecture YouTube (style Premium) au-delà de 2x — pour Firefox, Zen, Floorp, LibreWolf, Chrome, Edge, Brave, Opera et Vivaldi.**

  [![Release](https://img.shields.io/github/v/release/marodriguezd/youtube-native-speed?style=flat-square)](https://github.com/marodriguezd/youtube-native-speed/releases)
  [![Firefox et Gecko](https://img.shields.io/badge/Firefox_%2F_Zen_%2F_Floorp-MV2-FF7139?style=flat-square&logo=firefox-browser&logoColor=white)](#firefox-et-navigateurs-gecko-zen-floorp-librewolf-waterfox)
  [![Chrome et Chromium](https://img.shields.io/badge/Chrome_%2F_Edge_%2F_Brave_%2F_Opera-MV3-4285F4?style=flat-square&logo=google-chrome&logoColor=white)](#chrome-et-navigateurs-chromium-edge-brave-opera-vivaldi-arc)
  [![Zéro dépendance](https://img.shields.io/badge/d%C3%A9pendances-z%C3%A9ro-2ea44f?style=flat-square)](#développement)
  [![Licence : GPL-3.0](https://img.shields.io/badge/licence-GPL--3.0-blue?style=flat-square)](LICENSE)

  [Fonctionnalités](#fonctionnalités) · [Pourquoi Native Speed](#pourquoi-youtube-native-speed) · [Installation](#installation) · [Contrôles et réglages](#contrôles-et-réglages) · [Développement](#développement)

  [English](README.md) · [Español](README.es.md) · **Français** · [Deutsch](README.de.md) · [Italiano](README.it.md) · [简体中文](README.zh-CN.md)
</div>

<p align="center">
  <img src="assets/preview.jpg" alt="Panneau natif YouTube Native Speed à 3.10x dans le lecteur YouTube" width="860">
</p>

## Pourquoi YouTube Native Speed

La plupart des extensions de vitesse injectent des badges flottants ou des barres supplémentaires par-dessus la vidéo. YouTube propose déjà un curseur de vitesse très soigné dans son menu — il limite simplement les comptes gratuits à `2.00x` et affiche un bouton promotionnel `[P] 3,0` vers Premium.

**YouTube Native Speed** améliore directement le panneau natif **Vitesse de lecture** de YouTube :

- **Apparence 100 % native** — reprend le panneau sombre translucide de YouTube, le curseur blanc (stylisé à l'identique sur Gecko et Blink/WebKit), les boutons `−` / `+` et les boutons de préréglage sans jamais recouvrir la vidéo.
- **Sans limite 2x ni incitation Premium** — plage par défaut de `0.25x – 4.00x` (comme YouTube Premium), extensible jusqu'à `16.00x` dans les réglages ou par saisie directe.
- **Paquets dédiés pour chaque moteur** — fournit un `.xpi` **Manifest V2** pour Gecko (autorisations sur YouTube accordées immédiatement sans validation manuelle par domaine) et un `.zip` **Manifest V3** pour Chromium, sans dépendances, sans *background worker* et sans télémétrie.

## Fonctionnalités

- **Mise à niveau du panneau natif (vidéos et Shorts)** — débloque à la fois le panneau du lecteur standard (`.ytp-variable-speed-panel-content`) et le panneau contextuel de YouTube Shorts (`variable-speed-controller-view-model`, adapté aux thèmes clair et sombre), synchronise la roue dentée et le menu 3 points des Shorts, et prend également en charge le menu classique et l'ancien curseur de YouTube.
- **Saisie directe de la vitesse** — cliquez sur l'indicateur central (`2.00x`) pour saisir n'importe quelle valeur exacte (`2.35`, `3,5`, `6`, `10`…) puis appuyez sur `Entrée` ; les raccourcis clavier de YouTube sont isolés pendant la saisie.
- **Contrôle de précision** — pas par défaut de `0.05x` via le curseur, les boutons `−` / `+` (avec répétition en maintenant appuyé) ou la molette de la souris sur le panneau.
- **Préréglages personnalisables** — `1,0` (*Normal*), `1,25`, `1,5`, `2,0`, `3,0`, `4,0` par défaut sur une seule ligne ; jusqu'à 8 raccourcis configurables depuis la fenêtre popup.
- **Raccourcis clavier débloqués** — `Shift + >` / `Shift + <` (ainsi que `>` / `<` sur claviers ISO) dépassent la limite de `2x` avec un indicateur visuel natif sur le lecteur.
- **Résistant à la navigation SPA et aux publicités** — démarre chaque nouvelle session YouTube à `1x` tout en conservant votre vitesse entre vidéos et rechargements dans la session active (configurable par vidéo ou globalement), synchronise la ligne du menu principal (`Vitesse de lecture`), suspend le forçage pendant les publicités avant de rétablir votre vitesse et respecte l'appui long 2x (*Speedmaster*).
- **Fonctionne partout sur YouTube** — `youtube.com`, `m.youtube.com`, Shorts, directs et lecteurs intégrés (`youtube-nocookie.com`).

> [!NOTE]
> **Comportement audio au-delà de 4x (Gecko vs Chromium) :** Les navigateurs Chromium (Chrome, Edge, Brave, Opera, Vivaldi) conservent le son sur toute la plage `0.10x – 16.00x`. Les navigateurs Gecko (Firefox, Zen, Floorp, LibreWolf) coupent automatiquement l'audio HTML5 en dehors de `0.25x – 4.00x` ; sur Gecko, l'extension permet tout de même de monter jusqu'à `16.00x` et affiche une discrète icône de son coupé hors de la plage audible.

## Installation

Téléchargez le paquet adapté à votre navigateur depuis la [dernière Release GitHub](https://github.com/marodriguezd/youtube-native-speed/releases/latest) (ou compilez les deux localement avec `./scripts/build.sh`).

### Chrome et navigateurs Chromium (Edge, Brave, Opera, Vivaldi, Arc)

1. Téléchargez **`yt-native-speed-chromium.zip`** depuis la dernière release et extrayez-le dans un dossier permanent (ne supprimez pas ce dossier après le chargement).
2. Ouvrez la page des extensions de votre navigateur :
   - **Chrome / Chromium :** `chrome://extensions`
   - **Microsoft Edge :** `edge://extensions`
   - **Brave :** `brave://extensions`
   - **Opera :** `opera://extensions`
   - **Vivaldi :** `vivaldi://extensions`
   - **Arc :** `arc://extensions`
3. Activez le **Mode développeur**.
4. Cliquez sur **Charger l'extension non empaquetée** (*Load unpacked*) et sélectionnez le dossier extrait contenant `manifest.json` (ou `dist/chromium` si compilé localement).
5. Rechargez vos onglets YouTube ouverts puis ouvrez l'icône d'engrenage → **Vitesse de lecture**.

### Firefox et navigateurs Gecko (Zen, Floorp, LibreWolf, Waterfox)

#### Zen Browser, Floorp, LibreWolf, Waterfox, Firefox Developer / Nightly (installation locale permanente)

Ces navigateurs basés sur Gecko prennent en charge l'installation permanente de fichiers `.xpi` non signés via `about:config` :

1. Ouvrez `about:config`, recherchez `xpinstall.signatures.required` et passez la valeur à **`false`** *(une seule fois)*.
2. Téléchargez **`yt-native-speed-firefox.xpi`** depuis la dernière release (ou compilez-le avec `./scripts/build.sh firefox`).
3. Glissez-déposez le fichier `.xpi` dans un onglet — ou ouvrez `about:addons` → roue dentée → **Installer un module depuis un fichier…** — puis cliquez sur **Ajouter**.
4. Rechargez vos onglets YouTube ouverts puis ouvrez l'icône d'engrenage → **Vitesse de lecture**.

#### Firefox Release officiel

Firefox Release officiel exige une signature Mozilla pour toute installation permanente :

- **Chargement temporaire (tests / développement) :** ouvrez `about:debugging#/runtime/this-firefox` → **Charger un module complémentaire temporaire…** → sélectionnez [`manifest.json`](manifest.json).
- **Installation personnelle permanente (*unlisted*) :** signez gratuitement en privé via Mozilla Add-ons Developer Hub sans publication publique :
  ```bash
  ./scripts/build.sh firefox
  npx web-ext sign --source-dir dist/firefox --channel unlisted --api-key "$AMO_JWT_ISSUER" --api-secret "$AMO_JWT_SECRET"
  ```

## Contrôles et réglages

| Action | Méthode |
| :--- | :--- |
| Ajuster la vitesse en douceur | Faites glisser le curseur natif, cliquez/maintenez `−` ou `+`, ou utilisez la molette sur le panneau |
| Saisir une vitesse exacte (`0.10x – 16.00x`) | Cliquez sur la valeur centrale (ex. `2.00x`), tapez un nombre (`.` ou `,`) puis appuyez sur `Entrée` |
| Modifier la vitesse au clavier | `Shift + >` / `Shift + <` (ainsi que `>` / `<` sur claviers ISO) |
| Configurer le maximum, le pas, les préréglages ou les options | Cliquez sur l'icône **YouTube Native Speed** dans la barre d'outils |

> [!TIP]
> Si vous saisissez une vitesse supérieure au maximum configuré pour le curseur (par exemple `5,5` pour un maximum de `4.0`), le curseur s'étend dynamiquement jusqu'à `5.5` afin que vous puissiez ajuster finement sans délai.

## Structure du projet

```text
.
├── manifest.json            # Manifeste Firefox MV2 synchronisé (pour about:debugging)
├── manifests/
│   ├── firefox.json         # Manifeste Gecko MV2 (Firefox, Zen, Floorp, LibreWolf, Waterfox)
│   └── chromium.json        # Manifeste Chromium MV3 (Chrome, Edge, Brave, Opera, Vivaldi, Arc)
├── icons/                   # Source SVG et icônes PNG 16/32/48/96/128 px
├── src/
│   ├── shared.js            # Valeurs par défaut, parsing, bornes, détection moteur et stockage
│   ├── content.js           # Panneau natif, raccourcis, gestion SPA/pubs/Speedmaster
│   └── content.css          # Styles natifs du panneau et indicateur bezel (Gecko + WebKit)
├── popup/                   # Popup de barre d'outils pour contrôle en direct et paramètres
├── scripts/build.sh         # Génère dist/yt-native-speed-firefox.xpi et dist/yt-native-speed-chromium.zip
└── tests/test_logic.mjs     # Tests unitaires et DOM simulé pour Gecko et Chromium (Node.js)
```

## Développement

Nécessite **Node.js** (pour les tests) et **`zip`** (pour générer `.xpi` / `.zip`). Aucun `npm install` requis.

```bash
# Vérification syntaxique + tests unitaires et DOM simulé (Gecko + Chromium)
node --check src/shared.js && node --check src/content.js && node --check popup/popup.js
node tests/test_logic.mjs

# Compiler les deux paquets : Firefox (.xpi) et Chromium (.zip + dossier décompressé)
./scripts/build.sh

# Ou compiler une seule cible
./scripts/build.sh firefox
./scripts/build.sh chromium
```
