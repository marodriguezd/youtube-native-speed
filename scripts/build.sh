#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
DIST_DIR="$ROOT_DIR/dist"
TARGET="${1:-all}"

SHARED_FILES=(
  "icons/icon-16.png"
  "icons/icon-32.png"
  "icons/icon-48.png"
  "icons/icon-96.png"
  "icons/icon-128.png"
  "src/shared.js"
  "src/content.js"
  "src/content.css"
  "popup/popup.html"
  "popup/popup.css"
  "popup/popup.js"
)

stage_common() {
  local stage_dir="$1"
  rm -rf "$stage_dir"
  mkdir -p "$stage_dir"
  for rel in "${SHARED_FILES[@]}"; do
    mkdir -p "$stage_dir/$(dirname "$rel")"
    cp "$ROOT_DIR/$rel" "$stage_dir/$rel"
  done
}

build_firefox() {
  local stage_dir="$DIST_DIR/firefox"
  local out_file="$DIST_DIR/yt-native-speed-firefox.xpi"

  # Keep root manifest.json synced with Firefox MV2 manifest for quick about:debugging loads
  cp "$ROOT_DIR/manifests/firefox.json" "$ROOT_DIR/manifest.json"

  stage_common "$stage_dir"
  cp "$ROOT_DIR/manifests/firefox.json" "$stage_dir/manifest.json"

  rm -f "$out_file"
  (cd "$stage_dir" && zip -r -9 -q "$out_file" .)
  echo "Built Firefox/Zen/Floorp: $out_file (unpacked: $stage_dir)"
}

build_chromium() {
  local stage_dir="$DIST_DIR/chromium"
  local out_file="$DIST_DIR/yt-native-speed-chromium.zip"

  stage_common "$stage_dir"
  cp "$ROOT_DIR/manifests/chromium.json" "$stage_dir/manifest.json"

  rm -f "$out_file"
  (cd "$stage_dir" && zip -r -9 -q "$out_file" .)
  echo "Built Chrome/Edge/Brave/Opera: $out_file (unpacked: $stage_dir)"
}

mkdir -p "$DIST_DIR"

case "$TARGET" in
  firefox)
    build_firefox
    ;;
  chromium|chrome)
    build_chromium
    ;;
  all)
    build_firefox
    build_chromium
    ;;
  *)
    echo "Usage: $0 [all|firefox|chromium]" >&2
    exit 1
    ;;
esac

ls -lh "$DIST_DIR"/*.xpi "$DIST_DIR"/*.zip 2>/dev/null || true
