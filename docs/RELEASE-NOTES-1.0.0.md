# Nihil Space Engine 1.0.0 — draft release notes

Publication pending explicit maintainer approval. No tag or GitHub Release created.

The first validated candidate brings together native Nihil object modeling, celestial catalogs, spacecraft and rover systems, deterministic simulation, event-driven missions, versioned persistence, extensible architecture, and reproducible benchmarks. A unified Python standard-library terminal adapter delegates all domain operations to native Nihil.

## Highlights

- Unified CLI: help, version, scenarios, run, interactive, save, load, telemetry.
- Solar and fictional Aster scenarios, deterministic stepping and replay.
- Native table and JSON solar checkpoints with validated resume, explicit overwrite protection and structured error handling.
- Versioned telemetry JSON for external clients.
- 17 documented design patterns and explicit dependency injection, with tested scope.
- User and developer guides, compatibility policy and reproducible performance suite.

## Validation

[Functional CI](https://github.com/wnmonzine/nihil-space-engine/actions/runs/46261672403): 72 native probes and eight black-box integration tests per mode, 160/160 total. [Benchmark CI](https://github.com/wnmonzine/nihil-space-engine/actions/runs/46261672411): three harness tests, 36 paired configurations, 216 measured samples. Compiler revision bc29d94d85066f239442179a10a6f4abebb2a6ae. PR #9 merged without corrective code changes. Different CPUs between historical benchmark runs preclude causal speed comparisons; see PERFORMANCE.md.

## Getting started

Build the pinned upstream compiler on Linux x86_64, set NIHIL_ROOT to its checkout, and run python3 space_engine.py --help or python3 space_engine.py interactive. See USER-GUIDE.md.

## Compatibility and limits

Solar schema/scenario 1 retained; Aster is in-memory only. Built-in commands are predefined, shell state is reconstructed by replay, not a live command editor. No arbitrary world persistence, physical orbital simulation, GUI, HTTP server, concurrency or malicious-input sandbox. Linux x86_64 and pinned compiler supported; other environments unverified. Python 3 required for unified CLI. Public compatibility policy takes effect upon approved publication.

MIT license. Independent community project, not an official Nihil distribution.
