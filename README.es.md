<div align="center">
  <img src="icons/icon-96.png" width="84" height="84" alt="Icono de YouTube Native Speed">

  # YouTube Native Speed

  **Desbloquea el panel nativo de velocidad de YouTube (estilo Premium) más allá de 2x — para Firefox, Zen, Floorp, LibreWolf, Chrome, Edge, Brave, Opera y Vivaldi.**

  [![Release](https://img.shields.io/github/v/release/marodriguezd/youtube-native-speed?style=flat-square)](https://github.com/marodriguezd/youtube-native-speed/releases)
  [![Firefox y Gecko](https://img.shields.io/badge/Firefox_%2F_Zen_%2F_Floorp-MV2-FF7139?style=flat-square&logo=firefox-browser&logoColor=white)](#firefox-y-navegadores-gecko-zen-floorp-librewolf-waterfox)
  [![Chrome y Chromium](https://img.shields.io/badge/Chrome_%2F_Edge_%2F_Brave_%2F_Opera-MV3-4285F4?style=flat-square&logo=google-chrome&logoColor=white)](#chrome-y-navegadores-chromium-edge-brave-opera-vivaldi-arc)
  [![Sin dependencias](https://img.shields.io/badge/dependencias-cero-2ea44f?style=flat-square)](#desarrollo)
  [![Licencia: GPL-3.0](https://img.shields.io/badge/licencia-GPL--3.0-blue?style=flat-square)](LICENSE)

  [Funciones](#funciones) · [Por qué usarla](#por-qué-youtube-native-speed) · [Instalación](#instalación) · [Controles y ajustes](#controles-y-ajustes) · [Desarrollo](#desarrollo)

  [English](README.md) · **Español** · [Français](README.fr.md) · [Deutsch](README.de.md) · [Italiano](README.it.md) · [简体中文](README.zh-CN.md)
</div>

<p align="center">
  <img src="assets/preview.jpg" alt="Panel nativo de YouTube Native Speed a 3.10x dentro del reproductor de YouTube" width="860">
</p>

## Por qué YouTube Native Speed

La mayoría de extensiones de velocidad añaden recuadros flotantes o barras encima del vídeo. YouTube ya incluye un panel de velocidad muy limpio — simplemente limita las cuentas gratuitas a `2.00x` y coloca el botón de upsell `[P] 3,0` para Premium.

**YouTube Native Speed** mejora directamente el menú nativo **Velocidad de reproducción** de YouTube:

- **Aspecto 100 % nativo** — reutiliza el diseño oscuro translúcido de YouTube, la barra blanca del slider (estilizada igual para Gecko y Blink/WebKit), los botones `−` / `+` y los chips redondeados, sin tapar el vídeo.
- **Sin tope de 2x ni avisos de Premium** — rango por defecto de `0.25x – 4.00x` (como YouTube Premium), ampliable hasta `16.00x` desde ajustes o escribiendo el valor directamente.
- **Paquetes dedicados para ambos motores** — incluye un `.xpi` en **Manifest V2** para navegadores Gecko (con permisos sobre YouTube activos al instante sin aprobar hosts a mano) y un `.zip` en **Manifest V3** para navegadores Chromium, sin dependencias, sin *background worker* ni telemetría.

## Funciones

- **Panel nativo desbloqueado (vídeos y Shorts)** — actualiza tanto el panel del reproductor estándar (`.ytp-variable-speed-panel-content`) como el panel flotante de YouTube Shorts (`variable-speed-controller-view-model`, adaptado a tema claro y oscuro), sincroniza el engranaje y el menú de 3 puntos de Shorts, y cubre también el menú clásico y el slider de respaldo de YouTube.
- **Edición directa de cualquier velocidad** — haz clic sobre el indicador central (`2.00x`) para escribir cualquier velocidad exacta (`2.35`, `3,5`, `6`, `10`…) y pulsa `Enter`; los atajos de teclado de YouTube quedan aislados mientras escribes.
- **Control de precisión** — paso por defecto de `0.05x` mediante slider, botones `−` / `+` (con repetición al mantener pulsado) o rueda del ratón sobre el panel.
- **Chips rápidos personalizables** — por defecto `1,0` (*Normal*), `1,25`, `1,5`, `2,0`, `3,0`, `4,0` en una sola fila; configura hasta 8 presets desde el popup.
- **Atajos de teclado sin límite** — `Shift + >` / `Shift + <` (y `>` / `<` en teclados ISO en español) superan el límite de `2x` con aviso visual estilo YouTube.
- **Resistente a SPA y anuncios** — empieza cada sesión nueva de YouTube a `1x` y recuerda tu velocidad entre vídeos y recargas dentro de la misma sesión activa (configurable a reiniciar en cada vídeo o recordar siempre), sincroniza la fila principal (`Velocidad de reproducción`), pausa el ajuste durante anuncios restaurando tu velocidad al terminar y respeta el *mantener pulsado para 2x* (*Speedmaster*).
- **Funciona en todo YouTube** — `youtube.com`, `m.youtube.com`, Shorts, directos y vídeos incrustados (`youtube-nocookie.com`).

> [!NOTE]
> **Comportamiento del audio por encima de 4x (Gecko vs. Chromium):** Los navegadores Chromium (Chrome, Edge, Brave, Opera, Vivaldi) mantienen el audio audible en todo el rango `0.10x – 16.00x`. Los navegadores Gecko (Firefox, Zen, Floorp, LibreWolf) silencian automáticamente el audio HTML5 fuera de `0.25x – 4.00x`; en Gecko, la extensión permite igualmente subir hasta `16.00x` y muestra un icono discreto de altavoz silenciado al salir del rango audible.

## Instalación

Descarga el paquete correspondiente a tu navegador desde la [última Release en GitHub](https://github.com/marodriguezd/youtube-native-speed/releases/latest) (o compila ambos localmente con `./scripts/build.sh`).

### Chrome y navegadores Chromium (Edge, Brave, Opera, Vivaldi, Arc)

1. Descarga **`yt-native-speed-chromium.zip`** desde la última release y descomprímelo en una carpeta permanente (no borres la carpeta tras cargarla).
2. Abre la página de extensiones de tu navegador:
   - **Chrome / Chromium:** `chrome://extensions`
   - **Microsoft Edge:** `edge://extensions`
   - **Brave:** `brave://extensions`
   - **Opera:** `opera://extensions`
   - **Vivaldi:** `vivaldi://extensions`
   - **Arc:** `arc://extensions`
3. Activa el **Modo de desarrollador**.
4. Pulsa **Cargar descomprimida** (*Load unpacked*) y selecciona la carpeta extraída que contiene `manifest.json` (o `dist/chromium` si compilaste en local).
5. Recarga cualquier pestaña abierta de YouTube y abre el engranaje → **Velocidad de reproducción**.

### Firefox y navegadores Gecko (Zen, Floorp, LibreWolf, Waterfox)

#### Zen Browser, Floorp, LibreWolf, Waterfox, Firefox Developer / Nightly (instalación local permanente)

Estos navegadores basados en Gecko admiten instalación permanente de paquetes `.xpi` sin firmar mediante `about:config`:

1. Abre `about:config`, busca `xpinstall.signatures.required` y cámbialo a **`false`** *(solo hace falta una vez)*.
2. Descarga **`yt-native-speed-firefox.xpi`** desde la última release (o compílalo en local con `./scripts/build.sh firefox`).
3. Arrastra el archivo `.xpi` a una pestaña del navegador — o abre `about:addons` → engranaje → **Instalar complemento desde archivo…** — y pulsa **Añadir**.
4. Recarga cualquier pestaña abierta de YouTube y abre el engranaje → **Velocidad de reproducción**.

#### Firefox Release oficial

En Firefox Release oficial Mozilla exige firma para instalaciones permanentes:

- **Carga temporal (pruebas / desarrollo):** abre `about:debugging#/runtime/this-firefox` → **Cargar complemento temporal…** → selecciona [`manifest.json`](manifest.json).
- **Instalación personal permanente (*unlisted*):** fírmala gratis en modo privado mediante Mozilla Add-ons Developer Hub sin publicarla en la tienda:
  ```bash
  ./scripts/build.sh firefox
  npx web-ext sign --source-dir dist/firefox --channel unlisted --api-key "$AMO_JWT_ISSUER" --api-secret "$AMO_JWT_SECRET"
  ```

## Controles y ajustes

| Acción | Cómo hacerlo |
| :--- | :--- |
| Ajustar velocidad suavemente | Arrastra el slider nativo, pulsa/mantén `−` o `+`, o gira la rueda del ratón sobre el panel |
| Escribir cualquier velocidad exacta (`0.10x – 16.00x`) | Haz clic en el número central (ej. `2.00x`), escribe un valor (`.` o `,`) y pulsa `Enter` |
| Subir o bajar por teclado | `Shift + >` / `Shift + <` (también `>` / `<` en teclados ISO) |
| Personalizar máximo, paso, presets o preferencias | Pulsa el icono de **YouTube Native Speed** en la barra del navegador |

> [!TIP]
> Si escribes una velocidad mayor al máximo configurado en el slider (por ejemplo `5,5` cuando el máximo es `4.0`), el slider se amplía dinámicamente hasta `5.5` para que puedas afinarla al instante.

## Estructura del proyecto

```text
.
├── manifest.json            # Manifiesto Firefox MV2 sincronizado (para cargas rápidas en about:debugging)
├── manifests/
│   ├── firefox.json         # Manifiesto Gecko MV2 (Firefox, Zen, Floorp, LibreWolf, Waterfox)
│   └── chromium.json        # Manifiesto Chromium MV3 (Chrome, Edge, Brave, Opera, Vivaldi, Arc)
├── icons/                   # Icono SVG y PNGs 16/32/48/96/128 px
├── src/
│   ├── shared.js            # Valores por defecto, parseo, límites, detección de motor y storage
│   ├── content.js           # Panel nativo, atajos, gestión de SPA/anuncios/Speedmaster
│   └── content.css          # Estilos nativos del panel y aviso bezel (Gecko + WebKit)
├── popup/                   # Popup de barra para control en directo y ajustes
├── scripts/build.sh         # Genera dist/yt-native-speed-firefox.xpi y dist/yt-native-speed-chromium.zip
└── tests/test_logic.mjs     # Tests unitarios y de DOM simulado para Gecko y Chromium (Node.js)
```

## Desarrollo

Requiere **Node.js** (para los tests) y **`zip`** (para empaquetar `.xpi` / `.zip`). No necesita `npm install`.

```bash
# Comprobación de sintaxis + tests unitarios y de DOM simulado (Gecko + Chromium)
node --check src/shared.js && node --check src/content.js && node --check popup/popup.js
node tests/test_logic.mjs

# Compilar ambos paquetes: Firefox (.xpi) y Chromium (.zip + descomprimido)
./scripts/build.sh

# O compilar un único objetivo
./scripts/build.sh firefox
./scripts/build.sh chromium
```
