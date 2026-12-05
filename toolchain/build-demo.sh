#!/usr/bin/env bash
# Build a static public demonstration from the actual native Nihil HTTP service.
set -euo pipefail
cd "$(dirname "$0")/.."
out=build/public-demo
mkdir -p build "$out/vendor" "$out/textures"
compiler=${NIHILC:-nihil}
"$compiler" src/visual_server.nihil build/demo-export-server
port=${DEMO_PORT:-18760}
base="http://127.0.0.1:$port"
build/demo-export-server --port "$port" >build/demo-server.log 2>&1 &
pid=$!
trap 'kill "$pid" 2>/dev/null || true; wait "$pid" 2>/dev/null || true' EXIT
ready=0
for attempt in {1..100}; do
  kill -0 "$pid" 2>/dev/null || { cat build/demo-server.log; exit 1; }
  if curl -fsS "$base/health" 2>/dev/null | grep -q '"service":"nihil-space-engine-visual"'; then ready=1; break; fi
  sleep .1
done
test "$ready" = 1
# J2000 Unix epoch, approximate current TDB seconds, same conversion as UI.
epoch=$(($(date +%s)-946728000+69))
test "$epoch" -ge 0 && test "$((epoch+7*86400))" -le 1609415999
request() {
  local endpoint=$1 payload=$2 response
  response=$(curl -fsS --max-time 30 -H 'Content-Type: application/json' -d "$payload" "$base/api/$endpoint")
  # Parse JSON structurally; native serialization may include whitespace.
  if ! printf '%s' "$response" | jq -e '.schema_version == 1 and .summary.ok == true and (.bodies | type == "array") and (.vehicles | type == "array")' >/dev/null; then
    printf 'Invalid native response (%s, %s): %.400s\n' "$endpoint" "$payload" "$response" >&2
    return 1
  fi
  printf '%s' "$response"
}
{
  printf 'globalThis.NIHIL_DEMO={"epoch":%s,"worlds":{' "$epoch"
  for scenario in solar aster; do
    [[ "$scenario" == solar ]] || printf ','
    printf '"%s":[' "$scenario"
    for tick in {0..4}; do
      [[ "$tick" == 0 ]] || printf ','
      request world "{\"protocol\":1,\"scenario\":\"$scenario\",\"tick\":$tick}"
    done
    printf ']'
  done
  printf '},"orbits":{'
  first=1
  samples=(0 "$epoch")
  for encounter in 852033600 873028800 1041422400 1199188800 1325419200; do
    samples+=("$encounter" "$((encounter+23*3600))")
  done
  for day in {0..6}; do
    samples+=("$((epoch+day*86400+23*3600))" "$((epoch+(day+1)*86400))")
  done
  for seconds in "${samples[@]}"; do
    [[ "$first" == 1 ]] || printf ','
    first=0
    printf '"%s":' "$seconds"
    request scientific-world "{\"protocol\":1,\"scenario\":\"solar\",\"tick\":0,\"orbit_seconds\":$seconds}"
  done
  printf '}};\n'
} > "$out/demo-data.js"
# Asset paths are relative to the Pages project subdirectory.
sed 's|<script type="module" src="./app.js">|<script src="./demo-data.js"></script><script type="module" src="./app.js">|' web/index.html > "$out/index.html"
cp web/sabia-1.glb web/style.css web/app.js web/realistic.js web/render-budget.js web/solar-sail.js web/sail-deployment.js "$out/"
cp web/vendor/three/three.module.js web/vendor/three/OrbitControls.js "$out/vendor/"
cp -R web/vendor/three "$out/vendor/"
cp -R web/vendor/three/loaders web/vendor/three/utils "$out/vendor/"
# Avoid serving stale files from previous builds; the manifest below is authoritative.
cp web/texture-credits.txt "$out/texture-credits"
cp LICENSE "$out/LICENSE"
# Public pack must pass the exact pinned manifest; no unverified images published.
(cd web/textures && shasum -a 256 -c ../../toolchain/texture-pack.sha256)
while read -r digest name; do cp "web/textures/$name" "$out/textures/$name"; done < toolchain/texture-pack.sha256
cp web/textures/ATTRIBUTION.md web/textures/SHA256SUMS "$out/textures/"
curl -fsS "$base/textures/manifest.json" > "$out/textures/manifest.json"
touch "$out/.nojekyll"
echo "Static demo ready: $out (native epoch $epoch, ticks 0–4, ${#samples[@]} scientific samples)"
