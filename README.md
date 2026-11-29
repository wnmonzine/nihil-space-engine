# Nihil Space Engine

An open-source space simulation engine in [Nihil](https://nihil-lang.dev/), exploring native object-oriented programming, data modeling and software architecture.

**Status:** v1.2.0 visual engine candidate — pending CI. v1.1.0 supports Linux (x86_64, arm64) and macOS (Apple Silicon) with Nihil 4.19.0.

[![Nihil OOP validation](https://github.com/wnmonzine/nihil-space-engine/actions/workflows/nihil-ci.yml/badge.svg)](https://github.com/wnmonzine/nihil-space-engine/actions/workflows/nihil-ci.yml)

See [test instructions](tests/README.md) for the pinned compiler and validation suite. [Regression CI](https://github.com/wnmonzine/nihil-space-engine/actions/runs/46260523614): 140/140 checks passed (70 default, 70 O0). [Benchmark CI](https://github.com/wnmonzine/nihil-space-engine/actions/runs/46260523899): 3/3 harness tests, 36/36 paired configurations and 216 measured samples.

The project uses five modeling principles: abstraction, encapsulation, inheritance, polymorphism and composition. It favors Nihil's native models, methods, typed collections and indexed records over simulated class systems.

## Visual mission control (candidate)

```bash
export NIHIL_ROOT="$(toolchain/install-nihil.sh)"
npm --prefix web install --ignore-scripts --no-audit --no-fund
python3 visual_engine.py
```

Open http://127.0.0.1:8740. Three.js renders native Nihil HTTP responses; no Python web server. See [Visual engine](docs/VISUAL-ENGINE.md) for architecture, limitations and validation.

## Unified CLI

Linux (x86_64, arm64) or macOS (Apple Silicon), Python 3 and the pinned Nihil compiler (`toolchain/nihil-version.txt`):

```bash
export NIHIL_ROOT="$(toolchain/install-nihil.sh)"   # downloads and verifies the pinned package
python3 space_engine.py --help
python3 space_engine.py scenarios
python3 space_engine.py run --ticks 4
python3 space_engine.py interactive
```

See the [user guide](docs/USER-GUIDE.md), [developer guide](docs/DEVELOPER-GUIDE.md), [compatibility policy](docs/COMPATIBILITY.md) and [release checklist](docs/RELEASE-CHECKLIST.md). The Python standard-library adapter delegates simulation and persistence to native Nihil. Solar checkpoints retain schema v1; Aster remains in memory.

## Run performance benchmarks

`python3 benchmarks/run.py` (with `NIHIL_ROOT` set) — see [methodology and report schema](docs/PERFORMANCE.md).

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
