#!/usr/bin/env bash
set -euo pipefail

GRADE="${GRADE:-b}"

case "$GRADE" in
  a) SATURATION_PERCENT=95 RED_GAIN=1.02 BLUE_GAIN=0.97 CONTRAST_SOFTENING=1 BLACK_POINT="#0e0b08" WHITE_POINT="#fffcf7" ;;
  b) SATURATION_PERCENT=90 RED_GAIN=1.04 BLUE_GAIN=0.93 CONTRAST_SOFTENING=2 BLACK_POINT="#1a140f" WHITE_POINT="#fdf6ea" ;;
  c) SATURATION_PERCENT=82 RED_GAIN=1.06 BLUE_GAIN=0.88 CONTRAST_SOFTENING=3 BLACK_POINT="#271e16" WHITE_POINT="#f8eddb" ;;
  *) echo "unknown GRADE: $GRADE (expected a, b or c)" >&2; exit 1 ;;
esac

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
SRC_DIR="$ROOT/public/gallery"
OUT_DIR="${OUT_DIR:-$ROOT/public/home}"
mkdir -p "$OUT_DIR"

PHOTOS=(
  "IMG_7796.compressed.jpeg:great-blue-hole.webp"
  "IMG_7570.compressed.jpeg:volcan-fuego.webp"
  "IMG_9380.compressed.jpeg:vallee-de-cocora.webp"
  "IMG_8310.compressed.jpeg:lencois-maranhenses.webp"
)

for entry in "${PHOTOS[@]}"; do
  src="${entry%%:*}"
  out="${entry##*:}"
  magick "$SRC_DIR/$src" \
    -auto-orient -resize '1400x1050>' -colorspace sRGB \
    -modulate "100,$SATURATION_PERCENT,100" \
    -channel R -evaluate multiply "$RED_GAIN" \
    -channel B -evaluate multiply "$BLUE_GAIN" +channel \
    +sigmoidal-contrast "${CONTRAST_SOFTENING}x50%" \
    +level-colors "$BLACK_POINT,$WHITE_POINT" \
    -strip -quality 78 "$OUT_DIR/$out"
  echo "$OUT_DIR/$out $(magick identify -format '%wx%h' "$OUT_DIR/$out")"
done
