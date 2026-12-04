# Visual Space Engine — v2.4.0

Three.js 0.170.0 renders native engine state in a local browser; the HTTP server is native Nihil (no Python, no Node.js at runtime) and the browser applies no simulation rules. Verified on Linux x86_64, Linux arm64 and macOS arm64 ([CI](https://github.com/wnmonzine/nihil-space-engine/actions/runs/46270656360) of PR #13; port, launcher and vendoring changes in the following PR).

## Run

With the pinned Nihil compiler (Nihil 4.21.0, see README.md), from the repository root:

    nihil run src/visual_server.nihil                 # http://127.0.0.1:8760
    nihil run src/visual_server.nihil --port 8800     # another port
    nihil run src/visual_server.nihil --root path/to/web

Open the printed address; stop with Ctrl+C. Options come from `argv()` (Nihil 4.20): `--port N` (loopback, default 8760) and `--root DIR` (the `web/` directory, default `web`). A port in use is reported and the server exits with code 1; an invalid option exits with code 2. Three.js is vendored in `web/vendor/three/` (unchanged files of the npm package, MIT, digests in `SHA256SUMS`), so the page needs neither a CDN nor npm. Nothing in the project needs Node.js or npm (since v2.1.0 the browser test is Nihil too).

## Architecture and transport

The pinned upstream SPEC.md §23 documents TCP listen/accept/receive/respond and HTTP parsing. Section 29 adds cooperative tasks in Nihil 4.21.0 (revision `5bb7cb9856b172546f296bd2cc881cadfc910d99`). Eight handlers share the listening socket. When one waits for network I/O, another can run. CPU work and synchronous file I/O still run in one thread. It does not document a WebSocket implementation. This milestone implements native HTTP rather than inventing WebSocket syntax or implementing an untested frame protocol. WebSocket upgrade is explicitly rejected. Native networking passes on all three supported platforms.

GET /sabia-1 serves the [mission communications prototype](sabia-1/README.md). It uses the adjacent concept artwork shipped with the repository and makes read-only requests to GET /api/sabia-1.

GET /health returns the service name (nihil-space-engine-visual), transport and schema version. GET /, /style.css, /app.js and two fixed vendor module paths (/vendor/three.module.js, /vendor/OrbitControls.js) serve only whitelisted files under --root. POST /api/world accepts application/json with protocol:1, scenario:"solar" or "aster", tick:0..1000. Response schema 1 has summary, bodies, vehicles, telemetry, missions and events, all projected from a freshly reconstructed native world. DTOs are concrete and use explicit km/kg/K/m/s²/J/g units. The request is read-only and stateless. Reference requests send scenario and absolute tick; orbital requests add independent elapsed seconds, with a signed J2000 offset in scientific mode. Native cli_world, existing vehicle telemetry, mission observers, commands and event records remain authoritative. No game physics, resource updates or mission decisions occur in JS. Reset and play/pause/step/jump are client controls; each tick requests native reconstruction. No arbitrary command editor or persistent browser world, no Save/Load UI in this milestone. The previous CLI still supports solar checkpoints.

The 3D catalog includes all native bodies and fleet members; procedural materials and vehicle meshes are illustrative. Log-compressed distances, exaggerated radii, moon offsets and vehicle marker positions are display-only; inspection shows original native coordinates. Reference mode uses illustrative rings; schematic and scientific modes render native orbit path samples. No terrain, real spacecraft models or precision live ephemeris. OrbitControls provides camera pan/zoom/orbit and focus on clicked/catalog objects. Visual rendering failure is reported while native telemetry remains accessible. The event table and mission states reflect the returned native records.

Local security: bind loopback only, reject nonlocal Host and any Origin other than this server's own address and port, no CORS, no arbitrary paths or filesystem-write API, no shell execution, no mutable server session. Request body length checked after native receive; native receive is not a hardened bounded public HTTP parser. Each active connection retains the runtime read deadline; no TLS, authentication, public deployment or hostile-local-client guarantees. Never expose it through a tunnel/proxy to untrusted users.

## Validation

Existing native probes, CLI cases and benchmark workflow retained. tests/visual_http.nihil compiles the actual native server, starts it on a free port (so it never talks to another local server) and tests the options, the Origin check against the real port, the vendored modules, both worlds, determinism, reset, telemetry, mission progress, malformed input, local host/origin protection and route isolation. Run in each existing platform/mode job. Browser test (tests/browser.nihil, default mode on Linux x86_64 and macOS arm64; Google Chrome has no Linux arm64 build): Nihil starts the actual native server on a free port and a headless Chrome, and drives the page over the DevTools protocol through its own WebSocket client (tests/support/browser.nihil: Runtime.evaluate, Page.captureScreenshot, Runtime.exceptionThrown events). It checks the WebGL canvas, catalog, inspector, camera buttons, step/jump/reset, scenario switch, playback, native telemetry, events and mission status, and that the page throws no exception (load included): 62 checks per supported browser job at PR #21. CHROME=path chooses the browser. No claim of visual fidelity. The CLI and browser identify v2.3.0; the previous API and CLI behaviors remain tested.

Successful runs capture eight real 1600px-wide full-page screenshots in build/screenshots/ (Solar overview, Solar vehicle inspector, Aster overview, Earth focus, Mars focus, orbital day one, scientific J2000, real-scale Earth) from the native server and upload them as a CI artifact. Screenshots are not generated assets or committed runtime files.

## Focus labels

Scene names use transparent HTML screen-space annotations (12 CSS px), not fixed-size 3D sprites. The camera culls off-frustum spheres, projects conservative object bounds with perspective extrema and places labels outside objects, UI and other visible annotations. Focus shows only the selected annotation when there is room; the catalog and inspector remain available at every zoom. The browser regression (tests/browser.nihil since v2.1.0; it was a Playwright test in PR #14) requires visible labels at ordinary Earth, Mars and Explorer focus, fixed size or safe hiding at close zoom, and cleanup on scenario change. The fix passed both browser tests with Nihil 4.20.0 (eba21d5e3a80df3fa4ee778c87cb43039e17204f), [CI 46277374637](https://github.com/wnmonzine/nihil-space-engine/actions/runs/46277374637); five screenshots are in [artifact 15316847383](https://github.com/wnmonzine/nihil-space-engine/actions/runs/46277374637/artifacts/15316847383). This change is rendering-only. The v2.0 reconciliation retains native Nihil CLI, test runners and benchmark harness; combined validation passed in subsequent CI. Screenshots are uploaded on successful browser runs.

## Orbital mode (v2.2.0)

See [Orbital engine](ORBITAL-ENGINE.md) for the separate native Kepler projection, independent clock, display transforms and limits. Reference mode retains the static fixture and all operational semantics. [Verified CI](https://github.com/wnmonzine/nihil-space-engine/actions/runs/46282802387).

## Scientific mode

See [Scientific Solar System](SCIENTIFIC-SOLAR-SYSTEM.md) for date selection, TDB time scale, real/graphic scale, barycenter and lunar limitations. [Verified CI](https://github.com/wnmonzine/nihil-space-engine/actions/runs/46289225645).

[PR #21 functional CI](https://github.com/wnmonzine/nihil-space-engine/actions/runs/46289225645): 1,264 checks (74 native probes, 50 CLI and 62 HTTP checks per platform/mode across six jobs; 62 browser checks each on Linux x86_64 and macOS arm64; 24 Horizons checks, including 16 position/velocity comparisons and eight epoch counts). [Benchmark CI](https://github.com/wnmonzine/nihil-space-engine/actions/runs/46289225654): 32 harness checks and 72 configurations across Linux x86_64 and macOS arm64. [Post-merge main CI](https://github.com/wnmonzine/nihil-space-engine/actions/runs/46290771493) passed. These results apply to scientific integration commit `1f3ba1973c4c15e6c2d10be7af45b56239a0944f` and its tested PR head; the release version bump is subject to a fresh CI run.

## Realistic rendering

See [Realistic Rendering](REALISTIC-RENDERING.md) for offline asset setup, caching, geometry LOD, visual approximations and credits. See [validation report](VALIDATION-2.4.0.md) for graphical and scientific CI results.
