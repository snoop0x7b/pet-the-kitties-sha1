#!/usr/bin/env bash
# Extracts the site's photos from the Pet the Kitties deck into images/,
# resized for the web and stripped of metadata.
# Usage: tools/extract-images.sh <path-to-pptx>
set -euo pipefail

if [[ $# -ne 1 || ! -f "$1" ]]; then
  echo "Usage: $0 <path-to-pptx>" >&2
  exit 1
fi

DECK="$1"
OUT="$(cd "$(dirname "$0")/.." && pwd)/site/images"
COMMONS_URL="https://commons.wikimedia.org/wiki/Special:FilePath/SarahMclachlanJLC2005.jpg"

# deck media file : site file name [: degrees to rotate]
MAPPING="
image17:intro
image3:millions
image1:sad-cat
image5:alley
image15:experience
image2:trio-1
image12:trio-2
image8:trio-3
image10:house-cats-1
image6:house-cats-2
image23:house-cats-3
image19:house-cats-4
image16:house-cats-5
image18:house-cats-6:90
image4:big-cats-1
image14:big-cats-2
image13:big-cats-3
image20:big-cats-4
image22:big-cats-5
image9:the-ask
image21:nairobi-map
image25:nairobi-1
image24:nairobi-2
image26:brazil-map
image11:thanks
"

WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT

# Long edge capped at 1600px; -strip removes EXIF (including any GPS data).
web_jpeg() {
  local in="$1" out="$2" rotate="${3:-0}"
  magick "$in" -auto-orient -rotate "$rotate" -resize '1600x1600>' -strip -quality 82 "$out"
}

unzip -q "$DECK" 'ppt/media/*' -d "$WORK"
mkdir -p "$OUT"

while IFS=: read -r source dest rotate; do
  [[ -z "$source" ]] && continue
  web_jpeg "$WORK/ppt/media/$source.jpg" "$OUT/$dest.jpg" "${rotate:-0}"
done <<< "$MAPPING"

curl -fsSL -A "pet-the-kitties-image-script" -o "$WORK/commons.jpg" "$COMMONS_URL"
web_jpeg "$WORK/commons.jpg" "$OUT/dollar-a-day.jpg"

echo "Wrote $(ls "$OUT" | wc -l) images to $OUT"
