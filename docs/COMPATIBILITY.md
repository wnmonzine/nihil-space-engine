# Compatibility policy — v1.0.0 validated candidate

This policy takes effect if the candidate passes validation and the maintainer approves release. Semantic versioning applies to the documented public CLI subcommands/options, noninteractive exit codes, scenario identifiers, telemetry schema and checkpoint schema/scenario version. Patch versions fix compatible defects; minor versions add backwards-compatible features; breaking public changes require a major version and migration notes. Consumers should tolerate additive JSON fields, not changes to existing field meanings. Exact native JSON whitespace and diagnostic wording are not public contracts. Internal models, method signatures, worker protocol and benchmark timing are not stable public API.

Checkpoint schema 1 and scenario 1 retain their current meaning and deterministic initial fixture. Existing compatible v0.5.0+ solar checkpoints are intended to remain loadable; new schema or fixture versions require explicit migration or retained readers, never silent reinterpretation. Unknown versions are rejected. No arbitrary custom-world persistence, automatic migration, concurrent transactions, malicious-input protection, real orbital physics or GUI support is promised.

Supported targets are Linux x86_64, Linux arm64 and macOS arm64 (Apple Silicon) with Python 3 and Nihil 4.19.0 (toolchain/nihil-version.txt; source revision in toolchain/nihil-revision.txt; release package digests in toolchain/nihil-packages.sha256). Linux x86_64 is verified with a compiler built from source, the other two with the official release packages. Intel Macs, Windows and other compiler versions are unverified. Moving checkpoint files between platforms is not verified. The compiler is a separately developed upstream project, not bundled or certified by this repository. Record compiler revision and binary digest in CI. The precompiled --engine escape hatch is for trusted compatible binaries and is not a verification of toolchain provenance.

The v0.7.0 baseline in PERFORMANCE.md is historical, not a latency SLA or cross-machine comparison. Keep the regression and benchmark workflows passing; investigate measured changes on comparable hardware. The maintainer must approve any tag or GitHub Release after validation. Do not label a candidate stable solely because implementation is committed.

## Visual engine candidate

The new local HTTP schema 1 is additive and pending validation. It has no public remote-service or WebSocket compatibility promise. Existing CLI and checkpoint schemas remain intact. See VISUAL-ENGINE.md.
