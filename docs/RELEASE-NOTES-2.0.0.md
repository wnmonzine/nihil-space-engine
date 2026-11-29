# Nihil Space Engine 2.0.0 — native Nihil only

Everything in the project is now Nihil: the command line, the visual mission control's server, the tests and the benchmarks. Python is gone. It runs on Linux x86_64, Linux arm64 and macOS on Apple Silicon with Nihil 4.20.0, whose new `argv()` lets a Nihil program read its command line.

## Highlights

- **Native CLI** (`src/space_engine.nihil`): the same commands, options, summary output, checkpoint and telemetry files and exit codes as before, checked byte for byte against the Python version.
- **Visual mission control**: Three.js renders the native engine in a local browser, served by a native Nihil HTTP server (`nihil run src/visual_server.nihil`, `--port`, default 8760). Three.js 0.170.0 is vendored, so the page needs neither a CDN nor npm.
- **Tests in Nihil**: 72 probes, 50 CLI checks (the interactive shell included) and 37 HTTP checks over raw TCP, in both compiler modes on the three platforms.
- **Benchmarks in Nihil**: 18 workloads at two scales, both modes; CPU and peak memory from `/usr/bin/time` on Linux and macOS (report schema 3).

## Breaking changes

- `python3 space_engine.py ARGS` becomes `./space-engine ARGS` (build it once with `nihil src/space_engine.nihil space-engine`) or `nihil run src/space_engine.nihil ARGS`.
- `--compiler-root` and `--engine` are removed: there is no separate compile step.
- The interactive shell prints no `nihil>` prompt.
- Benchmark reports use schema 3.

## Getting started

    nihil src/space_engine.nihil space-engine
    ./space-engine run --ticks 4
    ./space-engine interactive
    nihil run src/visual_server.nihil          # open http://127.0.0.1:8760

`toolchain/install-nihil.sh` installs the pinned Nihil 4.20.0 if needed. See USER-GUIDE.md and VISUAL-ENGINE.md.

## Validation

[Functional CI](https://github.com/wnmonzine/nihil-space-engine/actions/runs/46277177612): 72/72 probes, 50/50 CLI and 37/37 HTTP checks on Linux x86_64 (compiler built from source), Linux arm64 and macOS arm64, default and O0; Playwright browser test on Linux x86_64. [Benchmark CI](https://github.com/wnmonzine/nihil-space-engine/actions/runs/46277177590): 16/16 harness checks and 36/36 configurations on Linux x86_64 and macOS arm64. Merged PRs #13, #15 and #16.

## Known limits

The browser test still uses Playwright through npm (development only). Intel Macs and Windows are unsupported (no Nihil package). Checkpoint files moved between platforms are not verified. 3D labels can cover objects in the focused view.

MIT license. Independent community project, not an official Nihil distribution.
