# Nihil Space Engine 2.4.0 — Realistic Rendering Engine

Release preparation; publication requires fresh CI, merge and explicit maintainer approval. Includes the 2.2 orbital and 2.3 scientific milestones and playback fixes (not published separately at preparation time).

## Highlights

- Local, separately licensed observation-derived maps: ten celestial bodies, Earth cloud/night layers, Saturn rings, Milky Way, Venus false-color radar. 15 standard and eight optional high-resolution assets, pinned SHA-256 and bounded retry installer. Offline after setup; procedural fallback without maps.
- Persistent objects, shared geometries, cached textures, projected-size LOD of meshes/maps/effects, solar lighting and illustrative atmosphere. Ultra uses one focused high-resolution map. No calibrated physical atmosphere or shadow maps.
- Adaptive 60 FPS target, fixed resolution option, idle render-on-demand, visual interpolation and live GPU diagnostics. Native physics, data schemas, operational clocks and Claude's playback fixes preserved.
- Native Nihil CLI/server/tests/benchmarks; vendored Three.js presentation, no npm or Python runtime. Supported Linux x86_64, Linux arm64 and macOS arm64 with pinned Nihil 4.20.0.

## Installation

```sh
bash toolchain/install-textures.sh          # optional, once online
# bash toolchain/install-textures.sh --ultra
nihil run src/space_engine.nihil --version
nihil run src/visual_server.nihil
```

Open http://127.0.0.1:8760. See [user guide](USER-GUIDE.md), [texture credits](TEXTURE-CREDITS.md), [rendering guide](REALISTIC-RENDERING.md). Code MIT; images retain their respective licenses/attributions. Keep SHA256SUMS and ATTRIBUTION.md with any redistributed pack.

## Validation

The integrated feature head `a7ea876671772c200f13e0638de6365071d165f4` passed [PR functional CI](https://github.com/wnmonzine/nihil-space-engine/actions/runs/46304313614), [push CI](https://github.com/wnmonzine/nihil-space-engine/actions/runs/46304309147) and [native benchmark CI](https://github.com/wnmonzine/nihil-space-engine/actions/runs/46304313533); merged as `78a7878220647bde8302410d25c337dd49d229db` in PR #24. The PR functional run passed 1,470 checks: 444 native probes (74 × 6), 300 CLI (50 × 6), 404 HTTP (67 × 4 + 68 × 2 with the texture pack), 256 browser (128 × 2), 42 paired browser benchmark checks (21 × 2), and 24 Horizons checks. Native benchmarks passed 32 harness checks and 72 configurations across Linux x86_64 and macOS arm64. Compiler: Nihil 4.20.0, revision `eba21d5e3a80df3fa4ee778c87cb43039e17204f`. These are pre-version-bump results; [feature post-merge CI](https://github.com/wnmonzine/nihil-space-engine/actions/runs/46304688124) and fresh release-preparation CI must pass before publication.

| Runner / workflow | Previous RAF FPS | Optimized fixed RAF FPS | Optimized adaptive RAF FPS | Fixed gain | Adaptive gain |
|---|---:|---:|---:|---:|---:|
| Linux x86_64 / PR | 11.80 | 14.79 | 15.58 | 25.3% | 32.0% |
| macOS arm64 / PR | 10.88 | 13.72 | 15.95 | 26.1% | 46.6% |
| Linux x86_64 / push | 9.84 | 11.18 | 12.56 | 13.6% | 27.7% |
| macOS arm64 / push | 17.03 | 20.78 | 25.71 | 22.0% | 51.0% |

RAF cadence improved in these four short software-rendered comparisons; drawn FPS and native request throughput differ, adaptive resolution reduces pixel count. Actual VRAM and physical GPU performance were not measured, 60 FPS not guaranteed. Full metrics, 16 scientific comparisons, resource counts, limitations and artifact links: [validation report](VALIDATION-2.4.0.md). Ultra Earth tested in browser; remaining high-resolution files are not individually GPU-tested.

| CI artifact | Size (bytes) | GitHub SHA-256 |
|---|---:|---|
| [Linux screenshots and metrics](https://github.com/wnmonzine/nihil-space-engine/actions/runs/46304313614/artifacts/15327263026) | 11313425 | `3c51714481460453b46804683dc1f973ad0992f72d79460e4cefde6ea87911f2` |
| [macOS screenshots and metrics](https://github.com/wnmonzine/nihil-space-engine/actions/runs/46304313614/artifacts/15326979104) | 10377940 | `007e5d39dae95877a78cda90a113b53281cca74865922e5724646a92ed35b8b8` |
| [Offline texture pack](https://github.com/wnmonzine/nihil-space-engine/actions/runs/46304313614/artifacts/15327601402) | 57523154 | `4c92aa15b087218c5098633ca7e2eb8a54003f93baa85dae0af77ecc1a82236b` |
| [Horizons original response archive](https://github.com/wnmonzine/nihil-space-engine/actions/runs/46304313614/artifacts/15327427380) | 16662 | `53a971521cdbeb718152561f8173920bfa78bfa8a00d70301a541a6097ba46eb` |

Digests are GitHub artifact metadata, not locally recomputed in this release-preparation session. CI retention is 30 days; download assets before expiry or regenerate the pinned texture pack. Browser CI captures ten bodies, Venus radar, Earth Ultra and performance view, plus previous regressions. Ultra Earth decode/release tested; other high-resolution files are not individually GPU-tested.

Independent community project; no NASA/JPL/USGS or Nihil endorsement. Scientific mode uses approximate JPL elements in TDB, Earth–Moon barycenter and schematic Moon, not precision ephemerides.
