#!/usr/bin/env bash
# One-time network setup. Runtime only reads local files. No npm, Python or image conversion.
set -euo pipefail
cd "$(dirname "$0")/.."
ultra=0
case "${1:-}" in "") ;; --ultra) ultra=1 ;; *) echo "usage: bash toolchain/install-textures.sh [--ultra]" >&2; exit 2;; esac
dest=web/textures
mkdir -p "$dest"
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
valid_image() {
  local file=$1 name=$2 magic
  [[ -s "$file" ]] || return 1
  magic=$(od -An -tx1 -N8 "$file" | tr -d ' \n')
  case "$name" in *.jpg) [[ "$magic" == ffd8ff* ]]; ;; *.png) [[ "$magic" == 89504e470d0a1a0a ]]; ;; *) return 1;; esac
}
# Pin the reviewed CI texture pack, not an unverified upstream digest.
pins=toolchain/texture-pack.sha256
valid_pinned() {
  local file=$1 name=$2 expected actual
  valid_image "$file" "$name" || return 1
  expected=$(awk -v n="$name" '$2 == n {print $1}' "$pins")
  [[ "$expected" =~ ^[0-9a-f]{64}$ ]] || return 1
  actual=$(shasum -a 256 "$file" | awk '{print $1}')
  [[ "$actual" == "$expected" ]]
}
download() {
  local name=$1 url=$2 attempt
  if ! valid_pinned "$dest/$name" "$name"; then
    for attempt in 1 2 3; do
      rm -f "$tmp/$name"
      if curl --fail --location --silent --show-error --retry 2 --max-time 90 --max-filesize 25000000 --proto '=https' --proto-redir '=https' -H 'Cache-Control: no-cache' "$url" -o "$tmp/$name" && valid_pinned "$tmp/$name" "$name"; then
        mv "$tmp/$name" "$dest/$name"
        break
      fi
      echo "Invalid or unavailable pinned image: $name (attempt $attempt/3)" >&2
      if [[ "$attempt" != 3 ]]; then sleep "$attempt"; fi
    done
    valid_pinned "$dest/$name" "$name" || { echo "Unable to install verified image: $name; upstream changes require review" >&2; exit 1; }
  fi
  echo "Installed $name (SHA-256 verified)"
}
download 'sun.jpg' 'https://www.solarsystemscope.com/textures/download/2k_sun.jpg'
download 'mercury.jpg' 'https://www.solarsystemscope.com/textures/download/2k_mercury.jpg'
download 'venus.jpg' 'https://www.solarsystemscope.com/textures/download/2k_venus_atmosphere.jpg'
download 'earth.jpg' 'https://www.solarsystemscope.com/textures/download/2k_earth_daymap.jpg'
download 'mars.jpg' 'https://www.solarsystemscope.com/textures/download/2k_mars.jpg'
download 'jupiter.jpg' 'https://www.solarsystemscope.com/textures/download/2k_jupiter.jpg'
download 'saturn.jpg' 'https://www.solarsystemscope.com/textures/download/2k_saturn.jpg'
download 'uranus.jpg' 'https://www.solarsystemscope.com/textures/download/2k_uranus.jpg'
download 'neptune.jpg' 'https://www.solarsystemscope.com/textures/download/2k_neptune.jpg'
download 'clouds.jpg' 'https://www.solarsystemscope.com/textures/download/2k_earth_clouds.jpg'
download 'night.jpg' 'https://www.solarsystemscope.com/textures/download/2k_earth_nightmap.jpg'
download 'rings.png' 'https://www.solarsystemscope.com/textures/download/2k_saturn_ring_alpha.png'
download 'stars.jpg' 'https://www.solarsystemscope.com/textures/download/2k_stars_milky_way.jpg'
download 'moon.jpg' 'https://svs.gsfc.nasa.gov/vis/a000000/a004700/a004720/lroc_color_poles_1k.jpg'
download 'venus-radar.jpg' 'https://maps.jpl.nasa.gov/tmaps/pix/ven0auu1.jpg'
if [[ "$ultra" == 1 ]]; then
  download 'sun-hi.jpg' 'https://www.solarsystemscope.com/textures/download/8k_sun.jpg'
  download 'mercury-hi.jpg' 'https://www.solarsystemscope.com/textures/download/8k_mercury.jpg'
  download 'mars-hi.jpg' 'https://www.solarsystemscope.com/textures/download/8k_mars.jpg'
  download 'jupiter-hi.jpg' 'https://www.solarsystemscope.com/textures/download/8k_jupiter.jpg'
  download 'saturn-hi.jpg' 'https://www.solarsystemscope.com/textures/download/8k_saturn.jpg'
  download 'moon-hi.jpg' 'https://www.solarsystemscope.com/textures/download/8k_moon.jpg'
  download 'earth-hi.jpg' 'https://www.solarsystemscope.com/textures/download/8k_earth_daymap.jpg'
  download 'venus-hi.jpg' 'https://www.solarsystemscope.com/textures/download/4k_venus_atmosphere.jpg'
fi
# Record installed bytes; each requested asset was checked against the reviewed pins.
(
  cd "$dest"
  shasum -a 256 *.jpg *.png > "$tmp/SHA256SUMS"
)
mv "$tmp/SHA256SUMS" "$dest/SHA256SUMS"
cp docs/TEXTURE-CREDITS.md "$dest/ATTRIBUTION.md"
echo "Texture pack ready. The engine can now run offline."
