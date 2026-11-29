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
download() {
  local name=$1 url=$2
  if ! valid_image "$dest/$name" "$name"; then
    curl --fail --location --silent --show-error --retry 2 --max-time 90 --max-filesize 25000000 --proto '=https' --proto-redir '=https' "$url" -o "$tmp/$name"
    valid_image "$tmp/$name" "$name" || { echo "Invalid image: $name" >&2; exit 1; }
    mv "$tmp/$name" "$dest/$name"
  fi
  echo "Installed $name"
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
# Record actual downloaded bytes; these are audit hashes, not pre-pinned upstream hashes.
(
  cd "$dest"
  shasum -a 256 *.jpg *.png > "$tmp/SHA256SUMS"
)
mv "$tmp/SHA256SUMS" "$dest/SHA256SUMS"
cp docs/TEXTURE-CREDITS.md "$dest/ATTRIBUTION.md"
echo "Texture pack ready. The engine can now run offline."
