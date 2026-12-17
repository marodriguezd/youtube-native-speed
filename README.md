# YouTube Native Speed (Firefox / Zen Browser)

Extensión ligera para Firefox / Zen Browser que desbloquea y amplía el **panel nativo de velocidad de YouTube** (estilo YouTube Premium) sin el límite de `2.00x`, sin banners de upsell y permitiendo editar cualquier velocidad exacta.

## Qué hace

- **Panel 100 % nativo de YouTube:** reemplaza los controles bloqueados dentro de `Velocidad de reproducción` (`.ytp-variable-speed-panel-content` y menú clásico) conservando el diseño exacto de YouTube Premium (slider blanco, botones `−` / `+` con paso configurable de `0.05x`, chips rápidos redondeados).
- **Sin límite de 2x:** slider por defecto de `0.25x` a `4.00x`, ampliable hasta `16.00x` desde el popup.
- **Edición directa de cualquier velocidad:** haz clic en el número grande del centro (p. ej. `2.00x`) para escribir cualquier valor exacto (`2.35`, `3,5`, `5`, `8`, etc.) y pulsa `Enter`.
- **Presets configurables:** por defecto `1,0` (Normal), `1,25`, `1,5`, `2,0`, `3,0`, `4,0`, editables desde el icono de la extensión.
- **Atajos nativos desbloqueados:** `Shift + >` / `Shift + <` (y `<` / `>` en teclado español) suben y bajan velocidad sin quedarse bloqueados en `2x`, con aviso visual estilo YouTube.
- **Rueda del ratón:** gira la rueda sobre el deslizador o el indicador para afinar la velocidad en pasos de `0.05x`.
- **Resistente a SPA, anuncios y mantener pulsado 2x:** recuerda tu velocidad entre vídeos y la restaura automáticamente tras anuncios o cambios de vídeo sin interferir con el *mantener pulsado para 2x* de YouTube.

> **Nota de Gecko (Firefox / Zen):** Firefox silencia automáticamente el audio cuando `playbackRate` está fuera de `0.25x – 4.00x`. La extensión permite igualmente ir hasta `16.00x` y muestra un icono discreto de audio silenciado al salir de ese rango.

## Instalación en Zen Browser (permanente)

Zen Browser compila con `MOZ_REQUIRE_SIGNING = false`, así que puedes instalar `.xpi` locales de forma permanente tras activar una única preferencia:

1. En Zen Browser abre `about:config`, busca `xpinstall.signatures.required` y cámbialo a **`false`** (solo hace falta una vez).
2. Genera el paquete si hiciste cambios (ya viene compilado en `dist/yt-native-speed.xpi`):
   ```bash
   ./scripts/build.sh
   ```
3. Arrastra `dist/yt-native-speed.xpi` a una ventana de Zen Browser, o ábrelo desde `about:addons` → engranaje → **Instalar complemento desde archivo…**.

## Uso en Firefox Release oficial

En Firefox Release estándar (donde Mozilla exige firma):
- **Temporal (pruebas):** `about:debugging` → **Este Firefox** → **Cargar complemento temporal…** → selecciona `manifest.json`.
- **Permanente (sin publicar en la tienda):** firma en modo *unlisted* gratis con `web-ext sign --channel unlisted` usando tus claves API de Mozilla Add-ons Developer Hub.

## Desarrollo y tests

```bash
node tests/test_logic.mjs
./scripts/build.sh
```
