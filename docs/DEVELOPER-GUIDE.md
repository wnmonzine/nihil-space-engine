# Developer guide — v1.0.0 validated candidate

Read AGENTS.md, ARCHITECTURE.md, LANGUAGE-COVERAGE.md and the pinned upstream SPEC.md before edits. Native domain, simulation, persistence, builder and telemetry remain authoritative; space_engine.py only parses terminal input, manages temporary files, invokes the native executable and publishes output. src/cli.nihil reads request.json in its working directory and writes a single CLI_RESULT JSON line. The private protocol-v1 request identifies operation (run/save/telemetry), scenario, horizon, source presence/format and output format. The optional input file is checkpoint.input; outputs are checkpoint.output or telemetry.output. No arbitrary user path or shell evaluation in native requests. The CLI adapter uses a separate directory per operation, so no residual file can be mistaken for a new result.

The solar service reuses scenario_queue, load_checkpoint, rebuild_world and save_checkpoint; custom Aster uses the existing Builder and simulation_tick. Telemetry is collected through the existing vehicle_telemetry service. The host adds the versioned export envelope. No copied physics, resource or mission rules in Python. Keep commands deterministic, validate before publishing, and preserve schema/scenario version 1. Changes to protocol require coordinated adapter changes and compatibility review.

## Validation

    export NIHIL_ROOT="$(toolchain/install-nihil.sh)"
    python3 tests/run.py
    python3 tests/cli_integration.py
    NIHIL_O0=1 python3 tests/run.py
    NIHIL_O0=1 python3 tests/cli_integration.py
    python3 -m unittest discover -s benchmarks -p 'test_*.py'
    python3 benchmarks/run.py

The compiler is resolved by toolchain/nihil_compiler.py: NIHILC (explicit command taking SOURCE OUTPUT), then NIHIL_ROOT / --compiler-root (pinned source checkout or release package), then `nihil` on PATH. CI runs the suite on Linux x86_64 (built from source), Linux arm64 and macOS arm64 (pinned release packages), in both compiler modes. Keep Python host code POSIX-portable: no /proc, GNU-only flags or Linux-only paths without a macOS branch.

The previous 70 native probes are unchanged; two new positive native probes exercise CLI validation and live telemetry. Eight black-box integration cases run in each compiler mode. Benchmarks retain all 18 workloads, two scales and both modes. Integration tests compile the native worker once per job and exercise the actual CLI in independent temporary working directories. CI is the source of execution evidence. Do not fabricate timing or publish a release without maintainer approval.
