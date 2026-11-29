# OOP validation (v0.3.0)

The v0.3.0 suite compiles 23 positive probes and 18 isolated negative probes (41 per mode, 82 total). Expanded suite pending CI; the following results refer to earlier milestones. New probes cover celestial catalog, geometry, queries, registry lifecycle, cross-hierarchy dispatch and CLI. All 62 checks passed in [CI run 46217588144](https://github.com/wnmonzine/nihil-space-engine/actions/runs/46217588144); historical v0.1.0 results follow. Positive binaries must exit zero, emit exact expected stdout and no stderr. Negative probes must fail compilation with relevant stderr and produce no executable. Each test runs in a temporary directory, with a 90-second per-process timeout. A diagnostic mismatch is a failure, not an automatic pass.

Linux x86_64 setup: clone https://github.com/nihillang/nihil, check out the exact commit in toolchain/nihil-revision.txt, install nasm, binutils and make, run make build/nihilc1, then set NIHILC to the absolute path of upstream nihilc1.sh. Run from this repository:

    NIHILC=/absolute/path/nihil/nihilc1.sh python3 tests/run.py
    NIHIL_O0=1 NIHILC=/absolute/path/nihil/nihilc1.sh python3 tests/run.py

The GitHub workflow performs these steps in two jobs, logging the source revision and compiler binary SHA-256. Python is orchestration only; all domain probes are native Nihil. The original composition probe verifies transfer/detach. New domain probes verify logical retirement, cascade retirement, transfer, rejected mutations and resource boundaries. The expanded suite passed 44/44 checks in [CI run 46216211278](https://github.com/wnmonzine/nihil-space-engine/actions/runs/46216211278), 22 in each mode. Historical results below refer to v0.0.2 only. [CI run 46214199482](https://github.com/wnmonzine/nihil-space-engine/actions/runs/46214199482) verified all 14 probes in each mode (28/28 total) against the pinned compiler revision. Both jobs built the same compiler SHA-256.
