# Nihil Space Engine 2.3.0 — Scientific Solar System

This version includes the previously merged schematic orbital engine (2.2.0, not separately released) and adds a date-based scientific projection.

## Highlights
- Preserve scenario, scale and date controls during orbital playback and keep the distance selector stable across updates. Queue a scenario change during an active request. Add native browser regression (PR #23).
- Native Nihil Kepler propagation, six JPL Table 1 orbital elements and secular rates, oriented trajectories and J2000 TDB dates (1800–2050).
- Native instantaneous position and velocity vectors, heliocentric/primary distances and 45 pairwise distances.
- Independent orbital clock, graphic and proportional real scales, camera focus and transparent collision-aware labels.
- No new runtime dependencies; CLI, server, test runners and benchmarks are Nihil. Vendored Three.js renders native state. Chrome is used for browser tests; curl is used only for online Horizons tests.
- Existing operational tick, reference world, CLI/HTTP schemas, missions, telemetry and solar checkpoints are retained.

## Validation

[PR #21 functional CI](https://github.com/wnmonzine/nihil-space-engine/actions/runs/46289225645): 1,264 checks (74 native probes, 50 CLI and 62 HTTP checks per platform/mode across six jobs; 62 browser checks each on Linux x86_64 and macOS arm64; 24 Horizons checks, including 16 position/velocity comparisons and eight epoch counts). [Benchmark CI](https://github.com/wnmonzine/nihil-space-engine/actions/runs/46289225654): 32 harness checks and 72 configurations across Linux x86_64 and macOS arm64. [Post-merge main CI](https://github.com/wnmonzine/nihil-space-engine/actions/runs/46290771493) passed. These results apply to scientific integration commit `1f3ba1973c4c15e6c2d10be7af45b56239a0944f` and its tested PR head; the release version bump is subject to a fresh CI run.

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

The table reports Euclidean vector errors against Horizons for two TDB epochs, not guarantees across the full interval. Earth's coordinates represent the Earth–Moon barycenter, giant planets represent system barycenters, and the Moon remains schematic. No precision lunar ephemeris, UTC/TDB conversion or N-body dynamics. Details and reproduction commands: [Scientific Solar System](SCIENTIFIC-SOLAR-SYSTEM.md).

## Run

With pinned Nihil 4.20.0 (revision eba21d5e3a80df3fa4ee778c87cb43039e17204f):

```sh
nihil run src/space_engine.nihil --version
nihil run src/visual_server.nihil
```

Open http://127.0.0.1:8760; select Solar System, apply a TDB date or J2000, choose scale and Orbit play. Supported Linux x86_64, Linux arm64, macOS arm64. MIT license; independent community project, not an official Nihil or NASA distribution.
