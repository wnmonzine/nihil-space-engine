# Nihil Space Engine

An open-source space simulation engine in [Nihil](https://nihil-lang.dev/), exploring native object-oriented programming, data modeling and software architecture.

**Version:** v2.4.0 — Realistic Rendering Engine (release preparation; tag not published). Native Nihil CLI, visual server, tests and benchmarks; Linux (x86_64, arm64) and macOS (Apple Silicon) with Nihil 4.21.0. See [release notes](docs/RELEASE-NOTES-2.4.0.md).

**Live server:** [space.nihil-lang.dev](https://space.nihil-lang.dev/) runs the native Nihil visual server from `main`, including the [Sabiá-1 prototype](https://space.nihil-lang.dev/sabia-1).

[![Nihil OOP validation](https://github.com/wnmonzine/nihil-space-engine/actions/workflows/nihil-ci.yml/badge.svg)](https://github.com/wnmonzine/nihil-space-engine/actions/workflows/nihil-ci.yml)

See [test instructions](tests/README.md) and [validation report](docs/VALIDATION-2.4.0.md). The integrated feature head `a7ea876671772c200f13e0638de6365071d165f4` passed [PR functional CI](https://github.com/wnmonzine/nihil-space-engine/actions/runs/46304313614), [push CI](https://github.com/wnmonzine/nihil-space-engine/actions/runs/46304309147) and [native benchmark CI](https://github.com/wnmonzine/nihil-space-engine/actions/runs/46304313533); merged as `78a7878220647bde8302410d25c337dd49d229db` in PR #24. The PR functional run passed 1,470 checks: 444 native probes (74 × 6), 300 CLI (50 × 6), 404 HTTP (67 × 4 + 68 × 2 with the texture pack), 256 browser (128 × 2), 42 paired browser benchmark checks (21 × 2), and 24 Horizons checks. Native benchmarks passed 32 harness checks and 72 configurations across Linux x86_64 and macOS arm64. Compiler: Nihil 4.20.0, revision `eba21d5e3a80df3fa4ee778c87cb43039e17204f`. These are pre-version-bump results; [feature post-merge CI](https://github.com/wnmonzine/nihil-space-engine/actions/runs/46304688124) and fresh release-preparation CI must pass before publication.

The project uses five modeling principles: abstraction, encapsulation, inheritance, polymorphism and composition. It favors Nihil's native models, methods, typed collections and indexed records over simulated class systems.

## Visual mission control

```bash
bash toolchain/install-textures.sh            # optional one-time online setup
nihil run src/visual_server.nihil            # --port N to change 8760
```

Open http://127.0.0.1:8760, or use the hosted instance at [space.nihil-lang.dev](https://space.nihil-lang.dev/). Three.js (vendored) renders native Nihil HTTP responses; no Python, Node.js or npm. See [Visual engine](docs/VISUAL-ENGINE.md) for architecture, limitations and validation. The [orbital engine](docs/ORBITAL-ENGINE.md) and [Scientific Solar System](docs/SCIENTIFIC-SOLAR-SYSTEM.md) add independent orbital playback, JPL date-based approximate positions, velocities and distances. Select J2000 or Apply date, then Orbit play. The TDB calendar is not UTC; the Moon remains schematic.

In **Solar System → Fleet → Sabiá-1**, select a mission encounter to follow the concept tour from Earth past Mars, Jupiter and Saturn, then north of the ecliptic. For the separate solar sail experiment select **Solar sail · 1 AU**, choose a sail angle, go to deployment at 1 AU and advance orbital time to compare trajectories. Choose **Go to next contact** to aim the articulated 40 cm X-band panel at Earth and send buffered science data. The photovoltaic wings track the Sun while the sail maintains its steering angle. The flight selector also offers the 17 km/s radial cruise.

The local server also serves the [Sabiá-1 communications prototype](docs/sabia-1/README.md) at `/sabia-1` ([hosted](https://space.nihil-lang.dev/sabia-1)). Run its telemetry exchange in nominal and delayed-contact scenarios.

## Command line

Linux (x86_64, arm64) or macOS (Apple Silicon) and the pinned Nihil compiler (`toolchain/nihil-version.txt`, 4.21.0); nothing else:

```bash
nihil src/space_engine.nihil space-engine          # build the CLI once (or: nihil run src/space_engine.nihil …)
./space-engine --help
./space-engine scenarios
./space-engine run --ticks 4
./space-engine interactive
```

`toolchain/install-nihil.sh` downloads and verifies the pinned package if `nihil` is not installed. See the [user guide](docs/USER-GUIDE.md), [developer guide](docs/DEVELOPER-GUIDE.md), [compatibility policy](docs/COMPATIBILITY.md) and [release checklist](docs/RELEASE-CHECKLIST.md). Solar checkpoints retain schema v1; Aster remains in memory.

## Tests and benchmarks

```bash
nihil run tests/run.nihil                 # 74 native probes (NIHIL_O0=1: without optimizations)
nihil run tests/cli_integration.nihil     # the CLI, black-box
nihil run tests/visual_http.nihil         # the visual HTTP server
nihil run tests/browser.nihil             # the page in headless Chrome, over the DevTools protocol
nihil run tests/horizons.nihil            # curl + internet; independent JPL comparison
nihil run benchmarks/run.nihil --quick    # see docs/PERFORMANCE.md
```

## Run the custom scenario

`nihil run src/advanced.nihil` — see [Advanced architecture](docs/ADVANCED-ARCHITECTURE.md).

## Run the persistence engine

`nihil run src/persistence.nihil` — run in a writable scratch directory; see [Persistence engine](docs/PERSISTENCE-ENGINE.md).

## Run the simulation engine

`nihil run src/simulation.nihil` — see [Simulation engine](docs/SIMULATION-ENGINE.md).

## Run the vehicle system

`nihil run src/vehicles.nihil` — see [Vehicle system](docs/VEHICLE-SYSTEM.md).

## Run the universe catalog

`nihil run src/universe.nihil` — see [scientific sources and assumptions](docs/SOLAR-CATALOG.md).

## Run the domain demo

With the compatible Nihil compiler installed: `nihil run src/main.nihil`.

See [Object model](docs/OBJECT-MODEL.md) for behavior and limitations.

## First milestone

- Verify the upstream compiler and record its version.
- Demonstrate each OOP mechanism in isolated executable probes.
- Build a deterministic, terminal-based spacecraft simulation.
- Preserve explicit identity, units, resource invariants and concrete persistence schemas.

## Documentation

- [Architecture](docs/ARCHITECTURE.md)
- [Object-oriented programming](docs/OOP.md)
- [Language coverage](docs/LANGUAGE-COVERAGE.md)
- [Design patterns](docs/DESIGN-PATTERNS.md)
- [Roadmap](ROADMAP.md)
- [Contributing](CONTRIBUTING.md)
- [Agent instructions](AGENTS.md)

## Upstream

[Compiler and examples](https://github.com/nihillang/nihil) · [Language specification](https://github.com/nihillang/nihil/blob/main/SPEC.md)

This is an independent community project, not an official Nihil distribution.

## License

[MIT](LICENSE).

## v1.0.0 validation

[Functional CI](https://github.com/wnmonzine/nihil-space-engine/actions/runs/46261672403): 160/160 checks. [Benchmark CI](https://github.com/wnmonzine/nihil-space-engine/actions/runs/46261672411): 3/3 harness tests, 36/36 configurations, 216 measured samples. See [release notes draft](docs/RELEASE-NOTES-1.0.0.md). Historical v1.0.0 validation; see [published releases](https://github.com/wnmonzine/nihil-space-engine/releases).

## Realistic rendering (v2.4.0)

See [Realistic Rendering](docs/REALISTIC-RENDERING.md) and [texture attribution](docs/TEXTURE-CREDITS.md). Install the optional local texture pack once with `bash toolchain/install-textures.sh`; the renderer works offline thereafter. Add `--ultra` for optional high-resolution maps. The renderer can also run without the pack using procedural fallback. See the validation report for measured FPS and limitations.

## Public demonstration (in preparation)

[Public demo guide](docs/PUBLIC-DEMO.md): GitHub Pages build using native-generated snapshots and the shared renderer. The planned public demo is bounded to daily, radio-pass and mission-encounter samples and ticks 0–4; arbitrary dates and live time remain available in the full local engine. Publication requires Pages activation, approved CI and a successful deployment.
