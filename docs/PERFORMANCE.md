# Performance & benchmarks — v0.7.0

Status: implemented, measured and merged. The 70 existing Nihil probes and their CI workflow are unchanged. Workload code is native Nihil; Python is only the external compiler/process harness. No production optimization is assumed or applied without measurements.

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

## Recorded results — 2026-11-29

[Benchmark run](https://github.com/wnmonzine/nihil-space-engine/actions/runs/46260523899), [regression run](https://github.com/wnmonzine/nihil-space-engine/actions/runs/46260523614), PR #8 head 835b75b53ca22d76f676a2fb316883be65bc7fdb, report checkout commit 09a0db335723dbaffa7e476894c390166b42699b. All 140 regression checks, three harness tests and 36 paired configurations passed. Artifact [15309792301](https://github.com/wnmonzine/nihil-space-engine/actions/runs/46260523899/artifacts/15309792301), ZIP SHA-256 b4bc51f18a9b375ac2f091b48ce2df33c5c67a8c73b53ace76ae988cf9e6a308, expires 2026-12-29. Reviewed 216 measured samples; checksums match and summaries independently recomputed. AMD EPYC 7763, 4 logical CPUs, 16367500 kB RAM, Linux x86_64, Python 3.12.3, pinned compiler bc29d94d85066f239442179a10a6f4abebb2a6ae, compiler SHA-256 6b8edb745fa7c44de1e0d3334cb912bc65bbc7131d0ffd5eeeb130ab637b92df.

Median wall time in ms (default / O0), peak RSS median in KiB (default / O0), largest workload per case:

| Case | Size | Wall ms | RSS KiB |
|---|---:|---:|---:|
| int | 1000000 | 2.061 / 4.313 | 264 / 264 |
| float | 1000000 | 5.037 / 5.605 | 264 / 264 |
| list | 100000 | 3.806 / 3.776 | 2432 / 2432 |
| array | 100000 | 2.118 / 2.026 | 896 / 896 |
| map | 100000 | 9.439 / 11.720 | 4608 / 4608 |
| allocation | 10000 | 2.962 / 2.732 | 1536 / 1536 |
| concrete_dispatch | 10000 | 3.441 / 3.463 | 1536 / 1536 |
| polymorphic_dispatch | 10000 | 3.829 / 3.127 | 1536 / 1536 |
| mixed_dispatch | 10000 | 3.301 / 3.336 | 1536 / 1536 |
| native_queries | 10000 | 3.879 / 2.945 | 1536 / 1664 |
| table_roundtrip | 10000 | 7.348 / 8.243 | 2432 / 2688 |
| json_roundtrip | 10000 | 29.120 / 38.338 | 12928 / 13056 |
| linear_lookup | 1024 | 2.061 / 2.408 | 384 / 640 |
| hash_cold_index | 1024 | 3.317 / 2.877 | 640 / 768 |
| hash_warm_index | 1024 | 2.736 / 5.771 | 640 / 640 |
| simulation | 128 | 22.015 / 24.707 | 20224 / 20224 |
| replay | 128 | 31.130 / 34.502 | 20224 / 20224 |
| checkpoint_roundtrip | 32 | 31.807 / 40.511 | 21588 / 21456 |

Default had a lower median in 21 of 36 configurations and smaller executable size in all 36. At 1M iterations INT default was 2.09x faster than O0 and 2.44x faster than the FLOAT default workload; not a general claim about arithmetic. At 10k rows JSON roundtrip took 3.96x the wall time and 5.32x the peak RSS of the default native table roundtrip, despite different storage semantics. At 1024 records the linear baseline was faster than indexed access, which includes file I/O; no crossover established. At 128 ticks default simulation median was 22.015 ms and replay 31.130 ms; the mostly idle scenario does not measure a fully active fleet. The 32-tick checkpoint occupied 3147456 bytes. Prioritize compact checkpoint schemas, larger lookup workloads, and longer repeated runs before optimization. Only three measurements per mode on a shared runner; overlapping ranges and startup dominate many microbenchmarks. No statistically significant speedup, heap allocation rate, or universal language comparison is claimed. No production optimization applied.
