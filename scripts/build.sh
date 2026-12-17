#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
DIST_DIR="$ROOT_DIR/dist"
OUT_XPI="$DIST_DIR/yt-native-speed.xpi"

mkdir -p "$DIST_DIR"
rm -f "$OUT_XPI"

cd "$ROOT_DIR"
zip -r -9 "$OUT_XPI" \
  manifest.json \
  icons/icon-48.png \
  icons/icon-96.png \
  src/shared.js \
  src/content.js \
  src/content.css \
  popup/popup.html \
  popup/popup.css \
  popup/popup.js

echo "Built: $OUT_XPI"
ls -lh "$OUT_XPI"
