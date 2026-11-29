# Visual Space Engine — v1.2.0

Three.js 0.170.0 renders native engine state in a local browser; the HTTP server is native Nihil (no Python, no Node.js at runtime) and the browser applies no simulation rules. Verified on Linux x86_64, Linux arm64 and macOS arm64 ([CI](https://github.com/wnmonzine/nihil-space-engine/actions/runs/46270656360) of PR #13; port, launcher and vendoring changes in the following PR).

## Run

With the pinned Nihil compiler (Nihil 4.20.0, see README.md), from the repository root:

    nihil run src/visual_server.nihil                 # http://127.0.0.1:8760
    nihil run src/visual_server.nihil --port 8800     # another port
    nihil run src/visual_server.nihil --root path/to/web

Open the printed address; stop with Ctrl+C. Options come from `argv()` (Nihil 4.20): `--port N` (loopback, default 8760) and `--root DIR` (the `web/` directory, default `web`). A port in use is reported and the server exits with code 1; an invalid option exits with code 2. Three.js is vendored in `web/vendor/three/` (unchanged files of the npm package, MIT, digests in `SHA256SUMS`), so the page needs neither a CDN nor npm. Node.js and npm are only needed for the Playwright browser test.

## Architecture and transport

The pinned upstream SPEC.md §23 (revision 814471ca023428abaef90f035131eb3e9e73669d) documents TCP listen/accept/receive/respond and HTTP parsing. It does not document a WebSocket implementation. This milestone implements native HTTP rather than inventing WebSocket syntax or implementing an untested frame protocol. WebSocket upgrade is explicitly rejected. Native networking passes on all three supported platforms.

GET /health returns the service name (nihil-space-engine-visual), transport and schema version. GET /, /style.css, /app.js and two fixed vendor module paths (/vendor/three.module.js, /vendor/OrbitControls.js) serve only whitelisted files under --root. POST /api/world accepts application/json with protocol:1, scenario:"solar" or "aster", tick:0..1000. Response schema 1 has summary, bodies, vehicles, telemetry, missions and events, all projected from a freshly reconstructed native world. DTOs are concrete and use explicit km/kg/K/m/s²/J/g units. The request is read-only and stateless. The browser sends only selected scenario and absolute tick. Native cli_world, existing vehicle telemetry, mission observers, commands and event records remain authoritative. No game physics, resource updates or mission decisions occur in JS. Reset and play/pause/step/jump are client controls; each tick requests native reconstruction. No arbitrary command editor or persistent browser world, no Save/Load UI in this milestone. The previous CLI still supports solar checkpoints.

The 3D catalog includes all native bodies and fleet members; procedural materials and vehicle meshes are illustrative. Log-compressed distances, exaggerated radii, moon offsets and vehicle marker positions are display-only; inspection shows original native coordinates. Orbit rings are illustrative guides, not trajectories. No orbital propagation, terrain, real spacecraft models or live ephemeris. OrbitControls provides camera pan/zoom/orbit and focus on clicked/catalog objects. Visual rendering failure is reported while native telemetry remains accessible. The event table and mission states reflect the returned native records.

Local security: bind loopback only, reject nonlocal Host and any Origin other than this server's own address and port, no CORS, no arbitrary paths or filesystem-write API, no shell execution, no mutable server session. Request body length checked after native receive; native receive is not a hardened bounded public HTTP parser. The native server handles one connection at a time with runtime read deadline; no TLS, authentication, public deployment or hostile-local-client guarantees. Never expose it through a tunnel/proxy to untrusted users.

## Validation

Existing native probes, CLI cases and benchmark workflow retained. tests/visual_http.py compiles the actual native server, starts it on a free port (so it never talks to another local server) and tests the options, the Origin check against the real port, the vendored modules, both worlds, determinism, reset, telemetry, mission progress, malformed input, local host/origin protection and route isolation. Run in each existing platform/mode job. Browser smoke test (Linux x86_64 default mode; also passes on macOS) installs Playwright, builds and starts the actual native server on port 8760, checks WebGL canvas, controls, camera buttons, native telemetry, events and mission status. No claim of visual fidelity. The CLI version string and corresponding existing assertion advance to 1.2.0; all prior behaviors remain tested.

Successful Chromium runs capture three real 1600px-wide screenshots (Solar overview, Solar vehicle inspector, Aster overview) from the native server and upload them as a CI artifact. Screenshots are not generated assets or committed runtime files.

## Focus labels

Scene names use transparent HTML screen-space annotations (12 CSS px), not fixed-size 3D sprites. The camera culls off-frustum spheres, projects conservative object bounds with perspective extrema and places labels outside objects, UI and other visible annotations. Focus shows only the selected annotation when there is room; the catalog and inspector remain available at every zoom. The browser regression requires visible labels at ordinary Earth, Mars and Explorer focus, fixed size or safe hiding at close zoom, and cleanup on scenario change. The original fix passed both browser tests with Nihil 4.19.0 (814471ca023428abaef90f035131eb3e9e73669d), [CI 46276509118](https://github.com/wnmonzine/nihil-space-engine/actions/runs/46276509118); five screenshots are in [artifact 15316052840](https://github.com/wnmonzine/nihil-space-engine/actions/runs/46276509118/artifacts/15316052840). This change is rendering-only. Reconciliation preserves the main branch's native launch, vendored assets and Nihil 4.20.0 (eba21d5e3a80df3fa4ee778c87cb43039e17204f); combined validation pending. Failure screenshots are uploaded for diagnosis.
