<div align="center">
  <img src="icons/icon-96.png" width="84" height="84" alt="Icono de YouTube Native Speed">

  # YouTube Native Speed

  **Desbloquea el panel nativo de velocidad de YouTube (estilo Premium) más allá de 2x — con edición directa inline, presets configurables y cero overlays flotantes.**

  [![Release](https://img.shields.io/github/v/release/marodriguezd/youtube-native-speed?style=flat-square)](https://github.com/marodriguezd/youtube-native-speed/releases)
  [![Firefox / Zen](https://img.shields.io/badge/Firefox_%2F_Zen-Gecko_%E2%89%A5_109-FF7139?style=flat-square&logo=firefox-browser&logoColor=white)](https://github.com/marodriguezd/youtube-native-speed/releases)
  [![Sin dependencias](https://img.shields.io/badge/dependencias-cero-2ea44f?style=flat-square)](#desarrollo)
  [![Licencia: MIT](https://img.shields.io/badge/licencia-MIT-blue?style=flat-square)](LICENSE)

  [Funciones](#funciones) · [Por qué usarla](#por-qué-youtube-native-speed) · [Instalación](#instalación) · [Controles y ajustes](#controles-y-ajustes) · [Desarrollo](#desarrollo)

  *Read in English: [README.md](README.md)*
</div>

<p align="center">
  <img src="assets/preview.jpg" alt="Panel nativo de YouTube Native Speed a 3.10x dentro del reproductor de YouTube" width="860">
</p>

## Por qué YouTube Native Speed

La mayoría de extensiones de velocidad añaden recuadros flotantes o barras encima del vídeo. YouTube ya incluye un panel de velocidad muy limpio — simplemente limita las cuentas gratuitas a `2.00x` y coloca el botón de upsell `[P] 3,0` para Premium.

**YouTube Native Speed** mejora directamente el menú nativo **Velocidad de reproducción** de YouTube:

- **Aspecto 100 % nativo** — mantiene exactamente el panel oscuro translúcido de YouTube, la barra blanca del slider, los botones `−` / `+` y los chips redondeados, sin tapar el vídeo.
- **Sin tope de 2x ni avisos de Premium** — slider de `0.25x` a `4.00x` por defecto (como YouTube Premium), ampliable hasta `16.00x` desde ajustes o escribiendo el valor directamente.
- **Cero fricción en Firefox / Zen** — usa Manifest V2 para que los permisos sobre YouTube queden activos al instante tras instalarla (sin aprobar dominios a mano en el icono del puzle), sin proceso en segundo plano ni telemetría.

## Funciones

- **Panel nativo desbloqueado** — actualiza `.ytp-variable-speed-panel-content` y cubre también el menú clásico y slider de respaldo de YouTube.
- **Edición directa de cualquier velocidad** — haz clic en el número grande del centro (`2.00x`) para escribir cualquier velocidad exacta (`2.35`, `3,5`, `6`, `10`…) y pulsa `Enter`; los atajos de YouTube quedan aislados mientras escribes.
- **Control fino** — paso por defecto de `0.05x` mediante slider, botones `−` / `+` (con repetición al mantener pulsado) o rueda del ratón sobre el panel.
- **Chips rápidos personalizables** — por defecto `1,0` (*Normal*), `1,25`, `1,5`, `2,0`, `3,0`, `4,0` en una sola fila; configurables hasta 8 botones desde el popup.
- **Atajos nativos sin límite** — `Shift + >` / `Shift + <` (y `>` / `<` en teclado español) superan el límite de `2x` con aviso visual estilo YouTube.
- **Resistente a SPA y anuncios** — recuerda tu velocidad entre vídeos y recargas, sincroniza la fila principal (`Velocidad de reproducción`), no interfiere con anuncios (restaura tu velocidad al terminar) ni con el *mantener pulsado para 2x* (*Speedmaster*).
- **Compatible en todo YouTube** — `youtube.com`, `m.youtube.com`, Shorts, directos y vídeos incrustados (`youtube-nocookie.com`).

> [!NOTE]
> **Límite de audio en Firefox / Gecko:** Gecko silencia automáticamente el audio HTML5 cuando `playbackRate` baja de `0.25x` o supera `4.00x`. La extensión permite igualmente moverse entre `0.10x` y `16.00x` y muestra un icono discreto de altavoz silenciado al salir del rango audible.

## Instalación

### Zen Browser (instalación local permanente)

Zen Browser se compila con `MOZ_REQUIRE_SIGNING = false`, permitiendo instalar paquetes `.xpi` sin firmar de forma permanente:

1. Abre `about:config`, busca `xpinstall.signatures.required` y cámbialo a **`false`** *(solo hace falta una vez)*.
2. Descarga `yt-native-speed.xpi` desde la [última Release en GitHub](https://github.com/marodriguezd/youtube-native-speed/releases/latest) (o compílalo localmente con `./scripts/build.sh`).
3. Arrastra el archivo `.xpi` a una pestaña de Zen (o desde `about:addons` → engranaje → **Instalar complemento desde archivo…**) y pulsa **Añadir**.
4. Recarga cualquier pestaña de YouTube y abre el engranaje → **Velocidad de reproducción**.

### Firefox Release oficial

En Firefox Release oficial Mozilla exige firma para instalaciones permanentes:

- **Carga temporal (pruebas / desarrollo):** abre `about:debugging#/runtime/this-firefox` → **Cargar complemento temporal…** → selecciona [`manifest.json`](manifest.json).
- **Instalación personal permanente (*unlisted*):** fírmala gratis en modo privado mediante Mozilla Add-ons Developer Hub sin publicarla en la tienda:
  ```bash
  npx web-ext sign --channel unlisted --api-key "$AMO_JWT_ISSUER" --api-secret "$AMO_JWT_SECRET"
  ```

## Controles y ajustes

| Acción | Cómo hacerlo |
| :--- | :--- |
| Ajustar velocidad con precisión | Arrastra el slider nativo, pulsa/mantén `−` o `+`, o gira la rueda del ratón sobre el panel |
| Escribir cualquier velocidad (`0.10x – 16.00x`) | Haz clic en el número central (ej. `2.00x`), escribe el valor (`.` o `,`) y pulsa `Enter` |
| Subir o bajar por teclado | `Shift + >` / `Shift + <` (también `>` / `<` en teclado `es`) |
| Cambiar máximo, paso, presets o preferencias | Abre el icono de **YouTube Native Speed** en la barra de herramientas |

> [!TIP]
> Si escribes una velocidad mayor al máximo del slider (por ejemplo `5,5` con el máximo configurado en `4.0`), el slider se amplía temporalmente hasta `5.5` para que puedas afinarlo al instante.

## Estructura del proyecto

```text
.
├── manifest.json          # Manifiesto WebExtension Firefox/Zen (MV2)
├── icons/                 # Icono SVG y PNGs 48/96 px
├── src/
│   ├── shared.js          # Valores por defecto, parseo, límites, formato y storage
│   ├── content.js         # Panel nativo, atajos, resiliencia SPA/anuncios/Speedmaster
│   └── content.css        # Estilos nativos del panel y aviso bezel
├── popup/                 # Popup de barra para control en directo y ajustes
├── scripts/build.sh       # Empaqueta dist/yt-native-speed.xpi
└── tests/test_logic.mjs   # Tests unitarios y de DOM simulado (Node.js)
```

## Desarrollo

Solo necesita **Node.js** (para ejecutar los tests) y **`zip`** (para generar el `.xpi`). Sin `npm install`.

```bash
# Comprobación de sintaxis + tests unitarios y de DOM simulado
node --check src/shared.js && node --check src/content.js && node --check popup/popup.js
node tests/test_logic.mjs

# Empaquetar dist/yt-native-speed.xpi
./scripts/build.sh
```
