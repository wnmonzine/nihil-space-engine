# Validation report — Realistic Rendering Engine 2.4.0

The integrated feature head `a7ea876671772c200f13e0638de6365071d165f4` passed [PR functional CI](https://github.com/wnmonzine/nihil-space-engine/actions/runs/46304313614), [push CI](https://github.com/wnmonzine/nihil-space-engine/actions/runs/46304309147) and [native benchmark CI](https://github.com/wnmonzine/nihil-space-engine/actions/runs/46304313533); merged as `78a7878220647bde8302410d25c337dd49d229db` in PR #24. The PR functional run passed 1,470 checks: 444 native probes (74 × 6), 300 CLI (50 × 6), 404 HTTP (67 × 4 + 68 × 2 with the texture pack), 256 browser (128 × 2), 42 paired browser benchmark checks (21 × 2), and 24 Horizons checks. Native benchmarks passed 32 harness checks and 72 configurations across Linux x86_64 and macOS arm64. Compiler: Nihil 4.20.0, revision `eba21d5e3a80df3fa4ee778c87cb43039e17204f`. These are pre-version-bump results; [feature post-merge CI](https://github.com/wnmonzine/nihil-space-engine/actions/runs/46304688124) and fresh release-preparation CI must pass before publication.

## Scientific comparison

Native heliocentric geometric J2000 ecliptic ICRF vectors in km and km/s; JDs 2451545.0 and 2460000.5 TDB; targets 1–8 barycenters. Euclidean error, not scalar speed. From PR #24 logs; 24/24 including eight epoch counts.

| JPL target | Position error J2000 (km) | Position error 2023-02-25 (km) | Velocity vector error J2000 (m/s) | Velocity vector error 2023-02-25 (m/s) |
|---|---:|---:|---:|---:|
| Mercury | 1029.69 | 1077.23 | 0.172 | 0.718 |
| Venus | 8112.32 | 6698.38 | 1.302 | 1.359 |
| Earth–Moon barycenter | 2006.19 | 14537.14 | 0.643 | 1.402 |
| Mars | 8193.14 | 14233.67 | 2.340 | 1.070 |
| Jupiter system | 1149744.86 | 923914.45 | 14.621 | 7.580 |
| Saturn system | 3848252.69 | 2576308.70 | 19.287 | 10.679 |
| Uranus system | 1077768.56 | 1563633.12 | 15.531 | 15.937 |
| Neptune system | 1099195.27 | 1229884.85 | 16.113 | 15.822 |

The approximations are not guaranteed across 1800–2050. Earth is EMB, Moon schematic, no UTC conversion or N-body integration. See SCIENTIFIC-SOLAR-SYSTEM.md.

## Rendering comparison

Actual baseline 6c882c917585aa6cf66d9addaf19353f4a048482; same runner per triplet, same Chrome/SwiftShader flags, pinned maps, 1600 × 1000 page, J2000 Earth focus, 3600 s orbital rate, warmup and six-second sampling. Gain calculated from unrounded log values.

| Runner / workflow | Previous RAF FPS | Optimized fixed RAF FPS | Optimized adaptive RAF FPS | Fixed gain | Adaptive gain |
|---|---:|---:|---:|---:|---:|
| Linux x86_64 / PR | 11.80 | 14.79 | 15.58 | 25.3% | 32.0% |
| macOS arm64 / PR | 10.88 | 13.72 | 15.95 | 26.1% | 46.6% |
| Linux x86_64 / push | 9.84 | 11.18 | 12.56 | 13.6% | 27.7% |
| macOS arm64 / push | 17.03 | 20.78 | 25.71 | 22.0% | 51.0% |

| Runner / workflow | Mean frame ms (previous / fixed / adaptive) | Drawn FPS (fixed / adaptive) | Samples (previous / fixed / adaptive) | Native orbital seconds at end (previous / fixed / adaptive) | Adaptive canvas |
|---|---|---|---|---|---|
| Linux / PR | 84.72 / 67.60 / 64.18 | 12.79 / 12.92 | 72 / 89 / 94 | 23400 / 18000 / 18000 | 569 × 317 |
| macOS / PR | 91.92 / 72.89 / 62.71 | 11.05 / 6.89 | 66 / 83 / 97 | 19800 / 18000 / 19800 | 569 × 317 |
| Linux / push | 101.66 / 89.46 / 79.60 | 10.31 / 12.19 | 60 / 68 / 76 | 21600 / 15300 / 17100 | 724 × 404 |
| macOS / push | 58.74 / 48.13 / 38.89 | 13.12 / 30.49 | 103 / 125 / 156 | 20700 / 20700 / 21600 | 569 × 317 |

All previous and fixed canvases were 1035 × 578. Drawn FPS is a rolling diagnostic, not necessarily measured over the exact same window as independent RAF cadence; previous drawn FPS and triangle counts were not instrumented. Request progress differs, so this is a paired workload comparison, not an identical count of native requests or proof of increased throughput. All runs used SwiftShader CPU rendering, not a physical GPU. Six-second samples are short; neither a guaranteed 60 FPS nor a GPU FPS gain is established.

| Runner / workflow | Estimated map bytes (previous / fixed / adaptive) | GPU texture handles (previous / fixed / adaptive) |
|---|---|---|
| Linux / PR | 138379269 / 145369779 / 144670728 | 25 / 28 / 27 |
| macOS / PR | 138379269 / 145369779 / 145369779 | 25 / 28 / 28 |
| Linux / push | 138379269 / 144670728 / 144670728 | 25 / 27 / 27 |
| macOS / push | 138379269 / 145369779 / 145369779 | 25 / 28 / 28 |

23 geometries in every paired configuration; 20 previous and 19 optimized draw calls; 52,836 fixed and 50,580 adaptive triangles. Zero reported shader/GL errors. Estimated memory increases from 131.97 MiB to 137.97–138.63 MiB because variants are cached; not a VRAM measurement. End-of-browser regression metrics: 23 assets available, 15 baseline maps loaded, zero decode failures, 12 instances built, 146752179 estimated bytes (~139.95 MiB), 23 geometries, 19 draw calls, 50,580 triangles, no shader/GL errors. Linux PR: 35 GPU texture handles, 55.69 ms mean RAF interval; macOS PR: 36 handles, 102.63 ms; both 120 intervals. These are separate regression snapshots, not the paired benchmark.

Evidence: [Linux PR log](https://github.com/wnmonzine/nihil-space-engine/actions/runs/46304313614/job/141476070659), [macOS PR log](https://github.com/wnmonzine/nihil-space-engine/actions/runs/46304313614/job/141476070645), [Linux push log](https://github.com/wnmonzine/nihil-space-engine/actions/runs/46304309147/job/141476057171), [macOS push log](https://github.com/wnmonzine/nihil-space-engine/actions/runs/46304309147/job/141476057144).

## Artifacts

| CI artifact | Size (bytes) | GitHub SHA-256 |
|---|---:|---|
| [Linux screenshots and metrics](https://github.com/wnmonzine/nihil-space-engine/actions/runs/46304313614/artifacts/15327263026) | 11313425 | `3c51714481460453b46804683dc1f973ad0992f72d79460e4cefde6ea87911f2` |
| [macOS screenshots and metrics](https://github.com/wnmonzine/nihil-space-engine/actions/runs/46304313614/artifacts/15326979104) | 10377940 | `007e5d39dae95877a78cda90a113b53281cca74865922e5724646a92ed35b8b8` |
| [Offline texture pack](https://github.com/wnmonzine/nihil-space-engine/actions/runs/46304313614/artifacts/15327601402) | 57523154 | `4c92aa15b087218c5098633ca7e2eb8a54003f93baa85dae0af77ecc1a82236b` |
| [Horizons original response archive](https://github.com/wnmonzine/nihil-space-engine/actions/runs/46304313614/artifacts/15327427380) | 16662 | `53a971521cdbeb718152561f8173920bfa78bfa8a00d70301a541a6097ba46eb` |

Digests are GitHub artifact metadata, not locally recomputed in this release-preparation session. CI retention is 30 days; download assets before expiry or regenerate the pinned texture pack. Browser CI captures ten bodies, Venus radar, Earth Ultra and performance view, plus previous regressions. Ultra Earth decode/release tested; other high-resolution files are not individually GPU-tested.

## Earlier failures and fixes

Initial PR #24 browser tests failed because the lazy radar map was counted before selection and focused LOD did not reach maximum. Fixed in a5393421; then push download failed on invalid sun.jpg, despite PR CI succeeding. Pinned hashes and bounded retries added in 6c882c91, all three workflows subsequently passed. Adaptive performance revision a7ea8766 passed all three workflows. No failures were waived. All 23 assets are pinned in toolchain/texture-pack.sha256; setup-only network access. See TEXTURE-CREDITS.md. Prior optical quality observations are not a new visual inspection in this session.
