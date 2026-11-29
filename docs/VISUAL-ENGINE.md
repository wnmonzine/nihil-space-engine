# Visual Space Engine — v1.2.0 candidate

Status: implementation pending CI. Three.js 0.170.0 renders native engine state in a local browser; no Python HTTP backend and no client-side simulation rules. The launcher only resolves the existing pinned Nihil 4.19.0 compiler, compiles the server and starts it in web/. Supported target candidates: macOS ARM64, Linux ARM64 and Linux x86_64. Do not claim cross-platform network support before the new tests pass.

## Run

Install Python 3, Node.js/npm and the pinned Nihil compiler as described in README.md. From the repository root:

    export NIHIL_ROOT="$(toolchain/install-nihil.sh)"
    npm --prefix web install --ignore-scripts --no-audit --no-fund
    python3 visual_engine.py

Open http://127.0.0.1:8740. Stop with Ctrl+C. Three.js is served locally from node_modules; runtime does not need a CDN. Dependencies are pinned by exact direct versions; npm resolves the test dependencies at install time. The native executable can also be compiled with the pinned compiler and started from web/ directly. Fixed port 8740 must be free.

## Architecture and transport

The pinned upstream SPEC.md §23 (revision 814471ca023428abaef90f035131eb3e9e73669d) documents TCP listen/accept/receive/respond and HTTP parsing. It does not document a WebSocket implementation. This milestone implements native HTTP rather than inventing WebSocket syntax or implementing an untested frame protocol. WebSocket upgrade is explicitly rejected. Native networking across all platforms remains pending CI; if the runtime lacks it on a target, report the failure rather than silently switching to another backend.

GET /health returns transport and schema version. GET /, /style.css, /app.js and three fixed vendor module paths serve only whitelisted files. POST /api/world accepts application/json with protocol:1, scenario:"solar" or "aster", tick:0..1000. Response schema 1 has summary, bodies, vehicles, telemetry, missions and events, all projected from a freshly reconstructed native world. DTOs are concrete and use explicit km/kg/K/m/s²/J/g units. The request is read-only and stateless. The browser sends only selected scenario and absolute tick. Native cli_world, existing vehicle telemetry, mission observers, commands and event records remain authoritative. No game physics, resource updates or mission decisions occur in JS. Reset and play/pause/step/jump are client controls; each tick requests native reconstruction. No arbitrary command editor or persistent browser world, no Save/Load UI in this milestone. The previous CLI still supports solar checkpoints.

The 3D catalog includes all native bodies and fleet members; procedural materials and vehicle meshes are illustrative. Log-compressed distances, exaggerated radii, moon offsets and vehicle marker positions are display-only; inspection shows original native coordinates. Orbit rings are illustrative guides, not trajectories. No orbital propagation, terrain, real spacecraft models or live ephemeris. OrbitControls provides camera pan/zoom/orbit and focus on clicked/catalog objects. Visual rendering failure is reported while native telemetry remains accessible. The event table and mission states reflect the returned native records.

Local security: bind loopback only, reject nonlocal Host and foreign Origin, no CORS, no arbitrary paths or filesystem-write API, no shell execution, no mutable server session. Request body length checked after native receive; native receive is not a hardened bounded public HTTP parser. The native server handles one connection at a time with runtime read deadline; no TLS, authentication, public deployment or hostile-local-client guarantees. Never expose it through a tunnel/proxy to untrusted users.

## Validation

Existing native probes, CLI cases and benchmark workflow retained. tests/visual_http.py compiles and starts the actual native server and tests both worlds, determinism, reset, telemetry, mission progress, malformed input, local host/origin protection and route isolation. Run in each existing platform/mode job. Browser smoke test (Linux x86_64 default mode) installs pinned Three.js and Playwright, starts the actual native server, checks WebGL canvas, controls, camera buttons, native telemetry, events and mission status. No claim of visual fidelity or platform verification before results. The CLI version string and corresponding existing assertion advance to 1.2.0; all prior behaviors remain tested.

Successful Chromium runs capture three real 1600px-wide screenshots (Solar overview, Solar vehicle inspector, Aster overview) from the native server and upload them as a CI artifact. Screenshots are not generated assets or committed runtime files.

## Focus label correction (pending validation)

Scene names are now transparent HTML screen-space annotations (12 CSS px), not fixed-size 3D sprites. The camera projects conservative geometry bounds every frame; labels are positioned outside all projected object bounds and other visible annotations, or hidden if no safe position exists. Focus shows only the selected annotation when there is room; the catalog and inspector remain available at every zoom. This affects rendering only, not native coordinates or simulation. A browser regression exercises Earth, Mars and Explorer focus, zoom, tick changes and scenario switching, and saves real focus screenshots for review. Compiler unchanged: Nihil 4.19.0 (814471ca023428abaef90f035131eb3e9e73669d).

The follow-up projection fix culls off-frustum geometry before near-plane handling, uses perspective sphere extrema (actual planet radius, conservative ring/vehicle bounds), and searches alternate nearby label positions. The initial regression exposed a missing Earth label; the strict normal-focus visibility check is retained. Failure screenshots are also uploaded for diagnosis. Pending CI.
