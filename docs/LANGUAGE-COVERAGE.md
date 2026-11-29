# Language coverage

Pinned source: [upstream specification](https://github.com/nihillang/nihil/blob/bc29d94d85066f239442179a10a6f4abebb2a6ae/SPEC.md), blob d2a86546e9249655e385d5235492c587ea682723. Compiler source revision is in toolchain/nihil-revision.txt. Build stage 1 from source; exact release version label is not assumed.

D = documented; V = verified by executed probe; U = unsupported per specification; R = research required.

| Feature | Status | Reference / probe |
|---|---|---|
| Models, constructors, reference semantics | D/V | §20.1–2 / encapsulation |
| Model methods | D/V | §20.6 / smoke |
| Private fields | D/V | §20.7 / encapsulation, private_read, private_write, child_private |
| Single/multilevel inheritance | D/V | §20.8 / inheritance |
| Restricted subtyping | D/V | §20.9 / polymorphism (argument, LIST, ARRAY), parent_assignment |
| Override and dynamic dispatch | D/V | §20.10 / polymorphism, override_parameter, override_return |
| Abstract methods | D/V | §20.11 / abstraction, abstract_instance, abstract_child |
| Composition via keys | D/V | §20.6 / composition (ownership transfer and detach) |
| Indexed fixed-width records | D/V | §20.3–5 |
| Queries on records and methods | D/V | §21.1 |
| JSON | D/V | §21.2, 26 |
| MAP / LIST | D/V | §22, 28 |
| Optionals / protected calls | D/V | §5, 25 |
| File inclusion | D/V | §16 |
| Garbage collection | D | §12.4 |
| Multiple inheritance / fieldless interfaces | U | §20.11 |
| super | U | §20.10 |
| General subtype assignment / mixed array literals | U | §20.9 |
| Nested record fields | U in documented schema | §20.1 |
| Generics, overloads, concurrent simulation | R | No claim of native support |

OOP additions are documented from v4.11. Verification: [CI run 46214199482](https://github.com/wnmonzine/nihil-space-engine/actions/runs/46214199482), commit aebbe2493776940d67c19ac302793c95ed83fa8c, Linux x86_64, 14/14 default and 14/14 O0. Compiler SHA-256: 6b8edb745fa7c44de1e0d3334cb912bc65bbc7131d0ffd5eeeb130ab637b92df. MAP subtyping, optional arguments, persistence, full aggregate lifecycle and query dispatch remain follow-up coverage.

## v0.1.0 domain coverage (verified)

[CI run 46216211278](https://github.com/wnmonzine/nihil-space-engine/actions/runs/46216211278) verified 22/22 probes in each mode (44/44 total), commit 4c18808ae410b2b32a529320c900b86747ce632c, pinned compiler revision bc29d94d85066f239442179a10a6f4abebb2a6ae, Linux x86_64. Both jobs reported compiler SHA-256 6b8edb745fa7c44de1e0d3334cb912bc65bbc7131d0ffd5eeeb130ab637b92df.

Additional probes exercise multi-level abstract dispatch, file inclusion, typed LIST ownership and lifecycle, resource invariants and domain-specific compile-time errors. Full physical deletion, persistence and MAP subtyping remain unverified.

## v0.2.0 universe coverage (verified)

New probes cover FLOAT geometry, physical bounds, MAP index lookup, LIST of abstract bodies, optional query first, method-based count/where/sort/sum and polymorphic dispatch across celestial and vehicle entities. MAP values are integer slots, not subtype records. [CI run 46217588144](https://github.com/wnmonzine/nihil-space-engine/actions/runs/46217588144) verified 31/31 probes in each mode (62/62 total), commit 6be32bf35109d13408c837ac59f5ef22cfefaedb, pinned compiler revision bc29d94d85066f239442179a10a6f4abebb2a6ae, Linux x86_64. Both jobs reported compiler SHA-256 6b8edb745fa7c44de1e0d3334cb912bc65bbc7131d0ffd5eeeb130ab637b92df. Scientific reference accuracy and orbital propagation are not established by these software probes.

## v0.3.0 vehicle coverage (verified)

New probes cover virtual component capabilities, abstract Strategy and State contracts, typed LIST dispatch, factories and coordinated resource operations. See VEHICLE-SYSTEM.md. [CI run 46218268006](https://github.com/wnmonzine/nihil-space-engine/actions/runs/46218268006) verified 41/41 probes in each mode (82/82 total), commit 78e3f9600cd5aa487ada768da4421bd70da0baa6, pinned compiler revision bc29d94d85066f239442179a10a6f4abebb2a6ae, Linux x86_64. Both jobs reported compiler SHA-256 6b8edb745fa7c44de1e0d3334cb912bc65bbc7131d0ffd5eeeb130ab637b92df. Verification is limited to tested serial operations and illustrative movement rules.

## v0.4.0 simulation coverage (verified)

New probes exercise abstract void observer methods, Command dispatch with typed LIST parameters, reference-based observer state, immutable-by-API input records and deterministic history. [CI run 46219062350](https://github.com/wnmonzine/nihil-space-engine/actions/runs/46219062350) verified 51/51 probes in each mode (102/102 total), commit fbb43d97e0e982820273013ab4a5edcbe0e37ff3, pinned compiler revision bc29d94d85066f239442179a10a6f4abebb2a6ae, Linux x86_64. Both jobs reported compiler SHA-256 6b8edb745fa7c44de1e0d3334cb912bc65bbc7131d0ffd5eeeb130ab637b92df. Replay verification covers fresh fixture worlds and in-memory commands, not persisted state or arbitrary external mutations.

## v0.5.0 persistence coverage (verified)

Probes cover fixed-width tables, primary keys, on-disk hash indexes, JSON conversion, protected calls, and concrete DTO projection from polymorphic commands. See PERSISTENCE-ENGINE.md. [CI run 46258393723](https://github.com/wnmonzine/nihil-space-engine/actions/runs/46258393723) verified 59/59 probes in each mode (118/118 total), commit e4618b90db178af00af37f8ab2975542e4a79e55, pinned compiler revision bc29d94d85066f239442179a10a6f4abebb2a6ae, Linux x86_64. Both jobs reported compiler SHA-256 6b8edb745fa7c44de1e0d3334cb912bc65bbc7131d0ffd5eeeb130ab637b92df. Verification covers the versioned fixture, single-writer checkpoints and explicit fallback; not arbitrary worlds, concurrent writes or crash durability.

## v0.6.0 advanced architecture coverage (verified)

New probes exercise inherited template methods invoking virtual hooks, custom descendants, abstract typed dependency lists, parent-ID composite, strategy delegation and replay mementos. See ADVANCED-ARCHITECTURE.md. [CI run 46259678087](https://github.com/wnmonzine/nihil-space-engine/actions/runs/46259678087) verified 70/70 probes in each mode (140/140 total), commit 1af3b807d4a470206b1f8c24676a817e8d479d5e, pinned compiler revision bc29d94d85066f239442179a10a6f4abebb2a6ae, Linux x86_64. Both jobs reported compiler SHA-256 6b8edb745fa7c44de1e0d3334cb912bc65bbc7131d0ffd5eeeb130ab637b92df. Verification is limited to the covered contracts and scenarios.

## v0.7.0 performance coverage (verified)

Benchmarks exercise previously validated native models, typed collections, numeric types, queries, indexed persistence, JSON and simulation at two scales. See PERFORMANCE.md. Timing and memory measurements are external, not native profiling features. [Benchmark CI](https://github.com/wnmonzine/nihil-space-engine/actions/runs/46260523899) verified 36 paired configurations and 216 measured samples; [regression CI](https://github.com/wnmonzine/nihil-space-engine/actions/runs/46260523614) verified 140/140 checks. Compiler source revision bc29d94d85066f239442179a10a6f4abebb2a6ae, binary SHA-256 6b8edb745fa7c44de1e0d3334cb912bc65bbc7131d0ffd5eeeb130ab637b92df. The measurements are specific to this Linux runner and workload.

## v1.0.0 CLI coverage (verified)

The CLI service reuses native OOP, typed LISTs, JSON records, protected calls, checkpoint restoration and telemetry. Two native probes and eight black-box integration cases per compiler mode are configured. Python handles argv, terminal lines and atomic output publication only. Verified [160/160 checks](https://github.com/wnmonzine/nihil-space-engine/actions/runs/46261672403) on Linux x86_64, PR head b2754c40ae057bc30f717f4ae89da28a8b2ff2ac, pinned compiler bc29d94d85066f239442179a10a6f4abebb2a6ae, SHA-256 6b8edb745fa7c44de1e0d3334cb912bc65bbc7131d0ffd5eeeb130ab637b92df.

## v1.2.0 native networking

HTTP/TCP is documented in [pinned SPEC.md §23](https://github.com/nihillang/nihil/blob/814471ca023428abaef90f035131eb3e9e73669d/SPEC.md). The native server and integration probes exercise listen, accept, receive, respond, HTTP parsing and protected calls on Linux and macOS. WebSocket is not documented in the pinned specification; no implementation or verification claim. [CI](https://github.com/wnmonzine/nihil-space-engine/actions/runs/46270656360) passed on Linux x86_64, Linux arm64 and macOS arm64. Since Nihil 4.20 the server takes --port and --root through argv() (std:env.nihil).

## v2.0.0 native tooling

The CLI (src/space_engine.nihil), the test runners (tests/*.nihil, tests/support/harness.nihil) and the benchmark harness (benchmarks/run.nihil) are native Nihil, with argv() from std:env.nihil (Nihil 4.20), processes with a timeout (`start`, `done`, `kill`, `... ms`), raw TCP clients (`connect`, `send`, `read`) for the HTTP tests, directories and files (`make_dir`, `list`, `is_file`, `size`, `remove`, `@>>`) and JSON as text (`json`, `json_items`, `json_quote`). The CLI's output, checkpoint and telemetry files match v1.2.0 byte for byte. No Python remains.

## v2.3.0 scientific projection

Nihil 4.20.0, revision eba21d5e3a80df3fa4ee778c87cb43039e17204f. FLOAT arithmetic, explicit INT/FLOAT conversions, std:math sqrt, native bounded trigonometric series, Newton iteration, concrete DTOs, typed LISTs and native JSON were exercised by orbital/scientific probes and HTTP tests. No built-in sin/cos or precision ephemeris API is claimed. [PR #21 functional CI](https://github.com/wnmonzine/nihil-space-engine/actions/runs/46289225645): 1,264 checks (74 native probes, 50 CLI and 62 HTTP checks per platform/mode across six jobs; 62 browser checks each on Linux x86_64 and macOS arm64; 24 Horizons checks, including 16 position/velocity comparisons and eight epoch counts). [Benchmark CI](https://github.com/wnmonzine/nihil-space-engine/actions/runs/46289225654): 32 harness checks and 72 configurations across Linux x86_64 and macOS arm64. [Post-merge main CI](https://github.com/wnmonzine/nihil-space-engine/actions/runs/46290771493) passed. These results apply to scientific integration commit `1f3ba1973c4c15e6c2d10be7af45b56239a0944f` and its tested PR head; the release version bump is subject to a fresh CI run.

## v2.4.0 graphical boundary

Native binary file reads and HTTP responses serve a fixed texture allowlist and local manifest; native browser and paired benchmark runners use the existing CDP transport. JavaScript/Three.js handles rendering only. No new native orbital algorithms or compiler features are claimed. The integrated feature head `a7ea876671772c200f13e0638de6365071d165f4` passed [PR functional CI](https://github.com/wnmonzine/nihil-space-engine/actions/runs/46304313614), [push CI](https://github.com/wnmonzine/nihil-space-engine/actions/runs/46304309147) and [native benchmark CI](https://github.com/wnmonzine/nihil-space-engine/actions/runs/46304313533); merged as `78a7878220647bde8302410d25c337dd49d229db` in PR #24. The PR functional run passed 1,470 checks: 444 native probes (74 × 6), 300 CLI (50 × 6), 404 HTTP (67 × 4 + 68 × 2 with the texture pack), 256 browser (128 × 2), 42 paired browser benchmark checks (21 × 2), and 24 Horizons checks. Native benchmarks passed 32 harness checks and 72 configurations across Linux x86_64 and macOS arm64. Compiler: Nihil 4.20.0, revision `eba21d5e3a80df3fa4ee778c87cb43039e17204f`. These are pre-version-bump results; [feature post-merge CI](https://github.com/wnmonzine/nihil-space-engine/actions/runs/46304688124) and fresh release-preparation CI must pass before publication.
