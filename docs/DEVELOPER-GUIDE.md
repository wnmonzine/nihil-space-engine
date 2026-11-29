# Developer guide — v2.4.0

Read AGENTS.md, ARCHITECTURE.md, LANGUAGE-COVERAGE.md and the pinned upstream SPEC.md before edits. Simulation, CLI, HTTP server and test runners are native Nihil; Three.js and JavaScript implement the presentation layer. src/space_engine.nihil is the CLI: it reads its arguments with argv() (std:env.nihil, Nihil 4.20), validates them like an argument parser (exit 2), checks output paths (no overwrite without --force, source and output must differ, parent directory must exist, symlinks refused), and calls cli_world in src/application/cli_service.nihil in-process, with a CLI_REQUEST record (protocol 1) and the checkpoint path. Checkpoints are written atomically by the runtime (@>>). The interactive shell keeps the selected scenario, tick and a copy of a loaded checkpoint (in $TMPDIR, removed on exit) and rebuilds the world for every command; it splits lines like a shell (quotes, backslash). There is no worker process or request file any more.

The solar service reuses scenario_queue, load_checkpoint, rebuild_world and save_checkpoint; custom Aster uses the existing Builder and simulation_tick. Telemetry is collected through the existing vehicle_telemetry service. The CLI adds the versioned export envelope. Keep commands deterministic, validate before publishing, and preserve schema/scenario version 1. Changes to protocol require coordinated adapter changes and compatibility review.

## Validation

    nihil run tests/run.nihil
    nihil run tests/cli_integration.nihil
    nihil run tests/visual_http.nihil
    nihil run tests/horizons.nihil                # curl and internet required for independent JPL check
    nihil run tests/browser.nihil                 # needs Google Chrome (CHROME=path)
    NIHIL_O0=1 nihil run tests/run.nihil          # and the others, without optimizations
    nihil run benchmarks/test_harness.nihil
    nihil run benchmarks/run.nihil --quick

Run them from the repository root. tests/support/harness.nihil resolves the compiler the programs test with: NIHILC (an explicit command taking SOURCE OUTPUT), then NIHIL_ROOT (a pinned source checkout with nihilc1.sh, or a release package with bin/nihil), then `nihil` on PATH; a packaged compiler must report the pinned version. It also runs child processes with a timeout (start, done, kill) and makes temporary directories. CI compiles each test program with the pinned compiler and runs it on Linux x86_64 (built from source), Linux arm64 and macOS arm64 (pinned release packages), in both compiler modes. Keep the tools portable: /proc only through what the runtime provides on both systems, no GNU-only flags without a macOS branch.

The current suite includes 74 probes, 50 CLI and 67 HTTP checks per platform/mode (68 with installed texture pack); browser tests run on Linux x86_64 and macOS arm64, and independent Horizons checks run on Linux x86_64 in default mode. Benchmarks retain all 18 workloads, two scales and both modes. Integration tests compile the native CLI once and exercise it as a black box, one temporary working directory per case. CI is the source of execution evidence. Do not fabricate timing or publish a release without maintainer approval.

For graphics validation install the pinned maps with `bash toolchain/install-textures.sh --ultra`. CI prepares the baseline from revision 6c882c917585aa6cf66d9addaf19353f4a048482 under build/render-baseline, then executes `nihil run tests/render_performance.nihil`. Follow the exact preparation steps in .github/workflows/nihil-ci.yml; no npm required. See VALIDATION-2.4.0.md for results and limits.
