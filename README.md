# Nihil Space Engine

An open-source space simulation engine in [Nihil](https://nihil-lang.dev/), exploring native object-oriented programming, data modeling and software architecture.

**Status:** v2.1.0 — native Nihil only, no npm: CLI, visual server, tests and benchmarks; Linux (x86_64, arm64) and macOS (Apple Silicon) with Nihil 4.20.0.

[![Nihil OOP validation](https://github.com/wnmonzine/nihil-space-engine/actions/workflows/nihil-ci.yml/badge.svg)](https://github.com/wnmonzine/nihil-space-engine/actions/workflows/nihil-ci.yml)

See [test instructions](tests/README.md) for the pinned compiler and validation suite. [Regression CI](https://github.com/wnmonzine/nihil-space-engine/actions/runs/46260523614): 140/140 checks passed (70 default, 70 O0). [Benchmark CI](https://github.com/wnmonzine/nihil-space-engine/actions/runs/46260523899): 3/3 harness tests, 36/36 paired configurations and 216 measured samples.

The project uses five modeling principles: abstraction, encapsulation, inheritance, polymorphism and composition. It favors Nihil's native models, methods, typed collections and indexed records over simulated class systems.

## Visual mission control

```bash
nihil run src/visual_server.nihil            # --port N to change 8760
```

Open http://127.0.0.1:8760. Three.js (vendored) renders native Nihil HTTP responses; no Python, Node.js or npm. See [Visual engine](docs/VISUAL-ENGINE.md) for architecture, limitations and validation. The v2.2.0 candidate adds [native orbital motion](docs/ORBITAL-ENGINE.md) (merged PR #20). The v2.3.0 candidate adds the [Scientific Solar System](docs/SCIENTIFIC-SOLAR-SYSTEM.md) with JPL date-based positions (pending CI).

## Command line

Linux (x86_64, arm64) or macOS (Apple Silicon) and the pinned Nihil compiler (`toolchain/nihil-version.txt`, 4.20.0); nothing else:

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
nihil run tests/run.nihil                 # 72 native probes (NIHIL_O0=1: without optimizations)
nihil run tests/cli_integration.nihil     # the CLI, black-box
nihil run tests/visual_http.nihil         # the visual HTTP server
nihil run tests/browser.nihil             # the page in headless Chrome, over the DevTools protocol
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

[Functional CI](https://github.com/wnmonzine/nihil-space-engine/actions/runs/46261672403): 160/160 checks. [Benchmark CI](https://github.com/wnmonzine/nihil-space-engine/actions/runs/46261672411): 3/3 harness tests, 36/36 configurations, 216 measured samples. See [release notes draft](docs/RELEASE-NOTES-1.0.0.md). No tag or release published.
