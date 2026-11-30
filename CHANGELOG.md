# Changelog

## Unreleased Earth and Moon orientation
- Real Moon and IAU orientation: the Moon follows the Meeus/ELP-2000 ephemeris (5–19 km from JPL Horizons) and Earth is its center instead of the Earth–Moon barycenter; every Solar body turns in its IAU WGCCRE frame (pole, node, prime meridian; signed periods for retrograde bodies). tests/horizons.nihil now checks the Moon, Earth's center and the orientation of ten bodies (under 0.2°); probe lunar_math reproduces Meeus example 47.a.
- Earth turns by Greenwich mean sidereal time in scientific mode (sidereal day 86164 s), so day and night fall on the right places; moons are tidally locked with the near side toward their planet (libration in longitude from the eccentric orbit). The scene mapping is now a proper rotation instead of a mirror, which also points the axial tilts (and seasons) the right way. Browser checks: noon and night in Brasília, London and Tokyo, both poles at the solstices, the Moon's near side.

## Unreleased public demo
- Refine mission control layout, navigation, grouped rendering settings and responsive controls; add a bounded native-snapshot public demo build, browser validation and explicit GitHub Pages deployment workflow. Pending CI and publication.

## Unreleased motion corrections
- Cache the verified texture pack in CI by platform and manifest hash, seed misses from the validated PR #25 artifact when available, and verify all pins before saving (pending CI).
- Preserve complete directed axial rotations using native spin periods, animate graphic vehicle displacement from operational telemetry, open Solar at current date and add wall-clock real-time playback. Pending CI.

## 2.4.0 — realistic rendering engine (release preparation)
- Add adaptive 60 FPS target, render-on-demand, projected-size material/effect LOD, presentation-only interpolation, live GPU diagnostics and paired comparison against the previous PR revision (verified in PR #24).
- Add licensed local observation-derived planetary maps, cloud/night/atmosphere/ring layers, solar lighting, shared texture cache and persistent meshes with geometry LOD. Optional offline pack installer and native browser/HTTP verification. See [validation report](docs/VALIDATION-2.4.0.md) and [release notes](docs/RELEASE-NOTES-2.4.0.md).

## 2.3.0 — scientific solar system
- Preserve scenario, scale and date controls during orbital playback and keep the distance selector stable across updates. Queue a scenario change during an active request. Add native browser regression (PR #23).
- Add JPL Table 1 elements/rates, J2000 TDB calendar, oriented paths, native velocities and distances, real/graphic scales; independent Horizons comparison in CI. Validated in [PR #21](https://github.com/wnmonzine/nihil-space-engine/actions/runs/46289225645) and [main](https://github.com/wnmonzine/nihil-space-engine/actions/runs/46290771493); see release notes for numerical errors and limitations. The CLI and browser identify version 2.3.0.

## 2.2.0 — orbital engine (merged, not released separately)
- Add native schematic Kepler orbital and spin projection, independent orbital clock and 3D paths. Preserve reference API, checkpoints, missions, native tooling and focus labels. Validated in [PR #20](https://github.com/wnmonzine/nihil-space-engine/actions/runs/46282802387). Included in 2.3.0.

## 2.1.0 — no npm, clear focus labels
- The browser test is Nihil: tests/browser.nihil drives a headless Chrome over the DevTools protocol, with a WebSocket client in tests/support/browser.nihil (zero-key masked text frames, Runtime.evaluate, Page.captureScreenshot with base64 decoding, Runtime.exceptionThrown for page errors). Same 21 checks and three screenshots as the Playwright test, now on Linux x86_64 and macOS arm64 (Chrome has no Linux arm64 build).
- Remove web/package.json, web/playwright.config.js and web/tests/: no Node.js or npm left. The visual server's free-port start is shared by the HTTP and browser tests (tests/support/visual_server.nihil).
## 2.0.0 — native Nihil only
- Correct focus labels with transparent 12px screen-space annotations, perspective bounds, frustum culling and collision avoidance. Earth/Mars/Explorer focus regression and screenshots passed on Nihil 4.20.0 before the native tooling migration ([CI](https://github.com/wnmonzine/nihil-space-engine/actions/runs/46277374637)); combined v2.0 validation pending.
- Remove Python: the CLI is the native program src/space_engine.nihil (arguments through argv(), Nihil 4.20). Same commands, options, summary output, telemetry and checkpoint files and exit codes as v1.2.0 (checked byte for byte); invocation changes from `python3 space_engine.py` to `./space-engine` (built with `nihil src/space_engine.nihil space-engine`) or `nihil run src/space_engine.nihil`, hence the major version. `--compiler-root` and `--engine` are gone. The CLI calls cli_world in-process; the worker program src/cli.nihil and its request.json protocol are removed.
- Tests in Nihil: tests/run.nihil (72 probes), tests/cli_integration.nihil (50 black-box checks, the interactive shell included), tests/visual_http.nihil (37 checks over raw HTTP on a port of its own), with tests/support/harness.nihil (compiler resolution, processes with a timeout, temporary directories). toolchain/nihil_compiler.py is gone.
- Benchmarks in Nihil: benchmarks/run.nihil and benchmarks/test_harness.nihil (cases and statistics in benchmarks/cases.nihil); CPU and peak RSS from /usr/bin/time -o on Linux and macOS; report schema 3.
- The interactive shell has no `nihil>` prompt (Nihil cannot tell a terminal from a pipe); loading a missing file there says "Checkpoint file does not exist.".

## 1.2.0 — visual engine (not released on its own; part of 2.0.0)
- Add native local HTTP server, typed world projection and Three.js mission control for Solar and Aster.
- Add camera controls, tick playback, native telemetry, mission and event panels; preserve CLI and benchmarks.
- Add native HTTP integration to all six existing platform/mode jobs and browser smoke test on Linux x86_64. WebSocket not documented by pinned upstream; HTTP only. Merged PR #13.
- Pin Nihil 4.20.0 (revision eba21d5) for argv(). The server takes --port (default 8760; 8740 is often taken) and --root, checks Origin against its real port, and names itself in /health; the HTTP test starts it on a free port and only trusts that process. The Python launcher visual_engine.py is gone: `nihil run src/visual_server.nihil`.
- Vendor three.js 0.170.0 (three.module.js, OrbitControls.js, MIT) in web/vendor/three; npm is only needed for Playwright. Drop the route to three.core.js, which 0.170.0 does not ship.

## 1.1.0 — Linux and macOS
- Pin Nihil 4.19.0 (revision 814471c, package digests in toolchain/nihil-packages.sha256). No source changes were needed. Merged PR #11.
- Run the CLI, tests and benchmarks on Linux x86_64, Linux arm64 and macOS arm64 (Apple Silicon). No Nihil source changes were needed.
- Add toolchain/nihil_compiler.py (NIHILC, NIHIL_ROOT as a source checkout or release package, or `nihil` on PATH, with version check) and toolchain/install-nihil.sh (pinned 4.18.1 package, SHA-256 verified against toolchain/nihil-packages.sha256).
- Benchmarks measure the child with os.wait4 instead of GNU time and read host details on macOS; report schema 2.
- CI matrix: Linux x86_64 (source build), Linux arm64 and macOS arm64 (packages), both compiler modes; benchmarks also on macOS. Merged PR #10.
- [Functional CI](https://github.com/wnmonzine/nihil-space-engine/actions/runs/46264857386): 72 probes and 8 CLI cases per mode on each of the three platforms; [benchmark CI](https://github.com/wnmonzine/nihil-space-engine/actions/runs/46264857336): Linux x86_64 and macOS arm64.

## 1.0.0 — first stable release
- Add unified CLI, built-in scenario selection, interactive replay-based shell, native Save/Load and versioned telemetry export.
- Add structured error handling, overwrite protection and compatibility/user/developer guides.
- Preserve 70 native probes and benchmark suite; add two native probes and eight black-box CLI integration tests per compiler mode. [Functional CI](https://github.com/wnmonzine/nihil-space-engine/actions/runs/46261672403): 160/160; [benchmark CI](https://github.com/wnmonzine/nihil-space-engine/actions/runs/46261672411): 3/3 harness tests, 36/36 configurations. Merged PR #9. No release/tag published.

## 0.7.0 — performance milestone
- Add 18 native benchmark workloads with two scales and paired default/O0 execution.
- Capture measured time, peak RSS, executable/storage sizes and compiler/runner metadata in JSON; add benchmark CI artifact and harness tests.
- Preserve all 70 regression probes unchanged. [Regression CI](https://github.com/wnmonzine/nihil-space-engine/actions/runs/46260523614): 140/140. [Benchmark CI](https://github.com/wnmonzine/nihil-space-engine/actions/runs/46260523899): 3/3 harness tests and 36/36 configurations. Merged PR #8. See docs/PERFORMANCE.md for measured results and limits. No release/tag published.

## 0.6.0 — advanced architecture milestone
- Add staged custom world builder, abstract vehicle families and template assembly.
- Add flat fleet composite, validation specifications/chain, navigation decorator, null observer and replay memento; inject dependencies through abstract typed lists.
- Preserve 59 probes; add seven positive and four negative probes. Initial CI passed 138/140 checks; fixed five missing fleet arguments in specification probes (1af3b807). All 140 checks passed in [CI run 46259678087](https://github.com/wnmonzine/nihil-space-engine/actions/runs/46259678087); merged PR #7. No release/tag published.

## 0.5.0 — persistence engine milestone
- Add native atomic checkpoint tables, keyed hash lookup and JSON adapters.
- Add versioned scenario save/load, persistent events, replay, integrity validation and explicit fallback.
- Preserve 51 probes; add seven positive and one negative probe. All 118 checks passed in [CI run 46258393723](https://github.com/wnmonzine/nihil-space-engine/actions/runs/46258393723); merged PR #6. No release/tag published.

## 0.4.0 — simulation engine milestone
- Add fixed-step simulation clock, scheduled command queue, event dispatch and history, scan missions and detached world snapshots.
- Implement Command, Observer and Facade; deterministic scenario replay.
- Preserve 41 probes and add six positive and four negative probes. All 102 checks passed in [CI run 46219062350](https://github.com/wnmonzine/nihil-space-engine/actions/runs/46219062350); merged PR #5. No release/tag published.

## 0.3.0 — vehicle system milestone
- Add coordinated propulsion, 3D movement, sensor scans, telemetry and same-unit resource transfers.
- Implement native Strategy and State hierarchies and validated factories.
- Preserve previous tests; add seven positive and three negative probes. All 82 checks passed in [CI run 46218268006](https://github.com/wnmonzine/nihil-space-engine/actions/runs/46218268006); merged PR #4. No release/tag published.

## 0.2.0 — space universe milestone
- Add celestial hierarchy, single-star system catalog, 3D FLOAT positions and distances.
- Seed Sun, eight planets and Moon from NASA/JPL reference data; schematic positions only.
- Add native LIST/MAP registry, queries and aggregate probes; preserve previous tests. All 62 checks passed in [CI run 46217588144](https://github.com/wnmonzine/nihil-space-engine/actions/runs/46217588144); merged PR #3. No release/tag published.

## 0.1.0 — object model milestone
- Add native abstract entity and component hierarchies, ships, rovers, batteries, fuel tanks, engines and sensors.
- Add bounded resources, ownership registry, transfer and cascade retirement.
- Add terminal demo and domain regression probes. All 44 checks passed in [CI run 46216211278](https://github.com/wnmonzine/nihil-space-engine/actions/runs/46216211278); merged PR #2. No release/tag published.

## 0.0.2 — compiler validation milestone
- Pin upstream compiler source revision and build stage 1 in Linux CI.
- Add 6 positive and 8 negative native Nihil probes, expected outputs and strict runner.
- Run tests in default and O0 modes through GitHub Actions.
- All 28 checks passed in [CI run 46214199482](https://github.com/wnmonzine/nihil-space-engine/actions/runs/46214199482); merged PR #1. No release/tag published.

## 0.0.1 — 2026-11-28
- Initial project documentation, architecture and language capability matrix.
- Proposed native OOP smoke probe and validation procedure.
- No compiler execution or stable engine release yet.
