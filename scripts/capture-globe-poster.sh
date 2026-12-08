#!/usr/bin/env bash
set -euo pipefail

# Captures the live cobe globe at its start rotation into the static poster that
# TravelGlobe shows before cobe loads, under reduced motion and without WebGL.
# Needs a running dev server (`pnpm dev`), agent-browser and ImageMagick.

BASE_URL="${BASE_URL:-http://localhost:3000}"
SIZE_PX=440
QUALITY="${QUALITY:-75}"

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
OUT="${OUT:-$ROOT/public/home/globe.webp}"
WORK="$(mktemp -d)"
SESSION="globe-poster-$$"
trap 'agent-browser --session "$SESSION" close >/dev/null 2>&1 || true; rm -rf "$WORK"' EXIT

# Runs before the app: keeps the WebGL buffer readable, renders at 2x like a
# retina screen, and holds every animation frame so phi stays at its start value.
cat >"$WORK/freeze.js" <<'JS'
Object.defineProperty(window, "devicePixelRatio", { get: () => 2 });
window.requestAnimationFrame = () => 0;
const getContext = HTMLCanvasElement.prototype.getContext;
HTMLCanvasElement.prototype.getContext = function (type, options) {
  return getContext.call(this, type, { ...options, preserveDrawingBuffer: true });
};
JS

agent-browser --session "$SESSION" \
  --args "--use-angle=swiftshader,--enable-unsafe-swiftshader,--ignore-gpu-blocklist" \
  --init-script "$WORK/freeze.js" \
  open "$BASE_URL/fr" >/dev/null

# cobe draws once on creation and again when its land texture loads, both at the start phi.
agent-browser --session "$SESSION" eval "
  (async () => {
    const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
    const canvas = document.querySelector('canvas[aria-hidden]');
    // Hydration can restore the scroll position, so keep the globe in view until cobe mounts.
    for (let i = 0; i < 200 && canvas.width !== ${SIZE_PX} * 2; i++) {
      canvas.parentElement.style.width = '${SIZE_PX}px';
      canvas.parentElement.scrollIntoView({ block: 'center' });
      await sleep(100);
    }
    if (canvas.width !== ${SIZE_PX} * 2) throw new Error('globe did not mount, is WebGL available?');
    await sleep(3000);
    return canvas.toDataURL('image/png');
  })()
" | tr -d '"\n' | sed 's/^data:image\/png;base64,//' | base64 -d >"$WORK/globe.png"

magick "$WORK/globe.png" -strip -quality "$QUALITY" -define webp:alpha-quality=80 "$OUT"
echo "$OUT $(magick identify -format '%wx%h' "$OUT") $(stat -c %s "$OUT") bytes"
