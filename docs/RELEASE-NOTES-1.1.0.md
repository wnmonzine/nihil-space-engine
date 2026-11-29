# Nihil Space Engine 1.1.0 — Linux and macOS

The engine, its CLI, tests and benchmarks now run on Linux x86_64, Linux arm64 and macOS on Apple Silicon, with Nihil 4.19.0. The native Nihil code is unchanged: the same 72 probes pass on every platform. Only the Python host tooling and CI assumed Linux x86_64.

## Highlights

- Supported platforms: Linux x86_64, Linux arm64, macOS arm64.
- Pinned compiler Nihil 4.19.0 (revision 814471ca023428abaef90f035131eb3e9e73669d).
- `toolchain/install-nihil.sh` downloads the official Nihil package for the host and verifies it against `toolchain/nihil-packages.sha256`.
- The compiler is found through `NIHILC`, `NIHIL_ROOT` / `--compiler-root` (source checkout or release package) or `nihil` on PATH; a different installed version is refused.
- Benchmarks measure each workload with `os.wait4` instead of GNU time. The report schema is now 2 (compiler kind, version, revision and digest in the metadata).

## Getting started

    export NIHIL_ROOT="$(toolchain/install-nihil.sh)"   # or install Nihil 4.19.0 and skip this
    python3 space_engine.py --help
    python3 space_engine.py interactive

See USER-GUIDE.md.

## Validation

[Functional CI](https://github.com/wnmonzine/nihil-space-engine/actions/runs/46264857386): 72 native probes and eight CLI integration cases per compiler mode, on Linux x86_64 (compiler built from source), Linux arm64 and macOS arm64 (release packages). [Benchmark CI](https://github.com/wnmonzine/nihil-space-engine/actions/runs/46264857336): three harness tests and all paired configurations on Linux x86_64 and macOS arm64. Merged PRs #10 and #11.

## Compatibility

No changes to the CLI, scenarios, checkpoint schema/scenario 1 or telemetry schema. Benchmark reports change from schema 1 to 2; benchmark output is not public API. Intel Macs and Windows are unsupported (no Nihil package). Moving checkpoint files between platforms is not verified.

MIT license. Independent community project, not an official Nihil distribution.
