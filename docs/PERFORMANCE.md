# Performance & benchmarks — v0.7.0

Status: implemented; pending CI. No measured performance claim until the workflow produces a report. The 70 existing Nihil probes and their CI workflow are unchanged. Workload code is native Nihil; Python is only the external compiler/process harness. No production optimization is assumed or applied without measurements.

## Reproduce

Linux x86_64, GNU time (/usr/bin/time), Python 3, Git, nasm, binutils and make. Build the exact upstream revision in toolchain/nihil-revision.txt following tests/README.md, then run:

    python3 -m unittest discover -s benchmarks -p 'test_*.py'
    python3 benchmarks/run.py --compiler-root /absolute/path/to/nihil
    python3 benchmarks/run.py --compiler-root /absolute/path/to/nihil --quick --repeats 1 --warmups 0

Use --case NAME (repeatable) to isolate workloads, --output PATH for the report. The default output is build/benchmarks/report.json. The harness checks the upstream Git revision and records the compiler binary SHA-256, project commit, OS, CPU, logical CPU count, total memory, Python and runner metadata. Build and workload binaries, fixture files and samples are temporary; do not commit generated data. GitHub Actions runs the benchmarks on PRs and manual dispatch and uploads the JSON artifact. Existing regression CI remains independent.

## Workloads

| Case | Scale | Measured work |
|---|---|---|
| int / float | 100k, 1M iterations | Same exact integer-valued recurrence in INT and FLOAT, with final conversion for FLOAT; not general floating-point performance |
| list / array / map | 10k, 100k items | Populate sequential values, then sum; ARRAY fixed size, LIST grows, MAP preallocated and keyed |
| allocation | 1k, 10k objects | Retained concrete ships in LIST plus ID checksum |
| concrete_dispatch / polymorphic_dispatch | 1k, 10k objects | Same SHIP instances, 32 passes of step_cost, static receiver type changes; does not assert that compiler devirtualizes concrete calls |
| mixed_dispatch | 1k, 10k objects | Alternating ships and rovers, 32 passes |
| native_queries | 1k, 10k records | Create records, filter active, descending sort, aggregate and count |
| table_roundtrip | 1k, 10k records | Create narrow typed rows, atomic write, read and sum |
| json_roundtrip | 1k, 10k records | Create narrow typed rows, native JSON encode/decode in memory and sum |
| linear_lookup | 128, 1024 records | Read table once, full scan for each of 128 identical deterministic keys |
| hash_cold_index / hash_warm_index | 128, 1024 records | Native on-disk keyed lookup for 128 keys; fixture prepared outside measurement, with absent or prebuilt index |
| simulation | 16, 128 ticks | Construct scenario, execute ticks including idle ticks, capture history |
| replay | 16, 128 ticks | Two independent runs and full history comparison |
| checkpoint_roundtrip | 4, 32 ticks | Scenario run, actual native checkpoint save/load including replay validation |

All checksums are independently computed by Python and checked for every warmup and measured sample; nonzero exit or unexpected stderr/stdout aborts the run. Engine replay also checks equality internally. Benchmarks use two scales (quick mode uses only the smaller). The 18 workloads give 36 configurations, each compiled in both modes. Default one warmup and three measured samples per mode: 216 measured processes plus 72 warmups, excluding compilation/setup. Three Python unit tests check the harness logic. These are separate from the 140 existing functional checks.

## Methodology and limits

The same runner compiles each workload twice using NIHIL_O0=0 and NIHIL_O0=1. Record compile elapsed time and binary bytes separately. Each sample runs in an isolated temporary directory; modes alternate in order between repetitions and never execute concurrently. Wall time uses a monotonic host clock around GNU time and the child, including process startup, setup performed inside the workload, and exit. GNU time reports child user/system CPU seconds and maximum resident set size (KiB on Linux), not heap allocations or total allocated bytes. Very short samples may be dominated by startup and CPU-time/RSS resolution. JSON includes raw samples and min/median/max, file bytes, and O0/default median wall-time ratio (above 1 means default faster in that sample set). Do not subtract one workload's time from another and claim an isolated dispatch or allocation cost.

Indexed fixtures are created separately by the native program, copied before each measured sample (including sidecar for prebuilt index). The runtime may validate or rebuild a copied index; warm means pre-existing index, not guaranteed cache hit. Cold means no index file, not a cold OS page cache. Neither disk caches nor CPU frequency are controlled; linear baseline loads once and scans in memory, whereas keyed lookup includes disk/runtime I/O, so this is an end-to-end access-pattern comparison, not a pure algorithm comparison. GitHub-hosted runners are shared and results vary; no absolute speed thresholds or cross-machine speed claims. Report raw samples with hardware/compiler metadata; investigate bottlenecks before changing production code. No memory profiler, allocation counter, durability benchmark or statistical significance claim.

Report schema version 1: metadata, settings, results (case, size/unit, expected checksum, modes with compile time, executable size, samples and summaries, ratio). Generated report is published only after all configurations complete correctly. The benchmark workflow is an additional correctness check; timing itself does not gate success.
