# Compatibility policy — v2.4.0

This policy covers published versions and validated public interfaces. Semantic versioning applies to the documented public CLI subcommands/options, noninteractive exit codes, scenario identifiers, telemetry schema and checkpoint schema/scenario version. Patch versions fix compatible defects; minor versions add backwards-compatible features; breaking public changes require a major version and migration notes. Consumers should tolerate additive JSON fields, not changes to existing field meanings. Exact native JSON whitespace and diagnostic wording are not public contracts. Internal models, method signatures, worker protocol and benchmark timing are not stable public API.

Checkpoint schema 1 and scenario 1 retain their current meaning and deterministic initial fixture. Existing compatible v0.5.0+ solar checkpoints are intended to remain loadable; new schema or fixture versions require explicit migration or retained readers, never silent reinterpretation. Unknown versions are rejected. No arbitrary custom-world persistence, automatic migration, concurrent transactions, malicious-input protection, precision ephemerides or gravitational trajectory accuracy is promised.

Supported targets are Linux x86_64, Linux arm64 and macOS arm64 (Apple Silicon) with Nihil 4.20.0 (toolchain/nihil-version.txt; source revision in toolchain/nihil-revision.txt; release package digests in toolchain/nihil-packages.sha256). Linux x86_64 is verified with a compiler built from source, the other two with the official release packages. Intel Macs, Windows and other compiler versions are unverified. Moving checkpoint files between platforms is not verified. The compiler is a separately developed upstream project, not bundled or certified by this repository. Record compiler revision and binary digest in CI. The pre-v2.0 --engine escape hatch was removed with the native CLI.

The v0.7.0 baseline in PERFORMANCE.md is historical, not a latency SLA or cross-machine comparison. Keep the regression and benchmark workflows passing; investigate measured changes on comparable hardware. The maintainer must approve any tag or GitHub Release after validation. Do not label a candidate stable solely because implementation is committed.

## Visual engine

The local HTTP schema 1 is additive and validated on the three supported platforms. The server options --port and --root and the /health service name are part of it. It has no public remote-service or WebSocket compatibility promise. Existing CLI and checkpoint schemas remain intact. See VISUAL-ENGINE.md.

## v2.0.0

The CLI is a native program: `python3 space_engine.py ARGS` becomes `./space-engine ARGS` (built with `nihil src/space_engine.nihil space-engine`) or `nihil run src/space_engine.nihil ARGS`. Commands, options, summary output, telemetry and checkpoint files and exit codes are unchanged (checked byte for byte against v1.2.0); `--compiler-root` and `--engine` are gone, since there is no separate compiler step. `load` of a missing file in the interactive shell now reports "Checkpoint file does not exist." like the one-shot command. The interactive shell prints no `nihil>` prompt (Nihil cannot tell a terminal from a pipe). Benchmark reports move to schema 3. This is a major version for the changed invocation.

## v2.3.0

Additive POST /api/orbital-world and /api/scientific-world endpoints preserve /api/world and checkpoint schema 1. Scientific time is signed elapsed seconds from J2000 TDB, within 1800–2050; schematic time remains nonnegative. No UTC conversion or accuracy guarantee outside measured epochs. No operational mission or spacecraft dynamics are changed by the astronomical clock.

## v2.4.0

Local allowlisted texture routes and manifest are additive. Existing API protocol/schema 1, checkpoint/scenario 1 and CLI commands are preserved. Version output changes to 2.4.0. Textures have independent licenses; optional setup requires internet or an offline copy. Rendering diagnostics and quality controls are not stable API, no FPS SLA. Scientific precision and time-scale limitations remain unchanged.
