# Architecture

Status: v0.1.0 verified; v0.2.0 universe verified; v0.3.0 vehicle system verified; v0.4.0 simulation engine verified; v0.5.0 persistence engine verified; v0.6.0 advanced architecture verified by CI. See [Object model](OBJECT-MODEL.md). The first engine is a deterministic CLI, not a physics-accurate simulator.

## Layers
- Domain: models and invariants; no terminal or file I/O in resource methods.
- Simulation: fixed integer ticks and ordered updates; explicit scenario input.
- Application: commands, scenario orchestration, reporting.
- Infrastructure: concrete typed table repositories and terminal adapter.

## Domain model
SPACE_ENTITY (abstract kind/step contract) -> SPACE_VEHICLE -> SHIP / ROVER. SPACE_ENTITY -> CELESTIAL_BODY -> STAR / PLANET / MOON is the new celestial branch. SOLAR_SYSTEM, POSITION3, a typed LIST and an ID-to-slot MAP compose a system catalog. See [Solar catalog](SOLAR-CATALOG.md). COMPONENT (abstract kind/valid_spec contract) -> ENGINE / BATTERY / SENSOR / FUEL_TANK. A vehicle owns components via a typed collection managed by simulation/application code and explicit owner IDs, not nested record fields. Records currently support primitive fields, so model ownership is represented using keys and typed collections. Avoid pretending that a key alone enforces lifecycle: creation, transfer and removal rules belong to the owning service.

Use integer IDs and explicit units (ticks, joules, grams, meters); use FLOAT for continuous quantities only when necessary. Fuel and energy never go below zero or exceed capacity. Each tick processes entities in a documented stable order. Polymorphic LISTs use abstract model types and concrete instances. Abstract globals are not allowed. Parent-typed serialization loses descendant fields: persist concrete model tables and a type registry if needed.

## Planned source layout
src/domain, src/simulation, src/application, src/infrastructure, tests, examples, benchmarks. Create modules when implemented, not as empty placeholders.

## Vehicle subsystem

NAVIGATION and FLIGHT_KIT compose registered vehicles with live component IDs; vehicle_system coordinates atomic preflight/commit of built-in resources, scans and telemetry. NAV_STRATEGY and OP_STATE are native abstract models; factories register validated concrete instances. See [Vehicle system](VEHICLE-SYSTEM.md).

## Simulation layer

SIM_CLOCK and an ordered typed Command LIST coordinate the domain; a synchronous Observer dispatcher maintains event history and scan missions. WORLD_SNAPSHOT captures detached observable state, and fresh scenario runs compare snapshots/events for replay. See [Simulation engine](SIMULATION-ENGINE.md).

## Infrastructure

SAVE_REPOSITORY with native table and JSON adapters stores versioned scenario checkpoints; application persistence validates complete deterministic replay and restores fresh world collections. See [Persistence engine](PERSISTENCE-ENGINE.md).

## Extension layer

src/architecture contains staged builders, injected family factories, command specifications, fleet composite, navigation decorator and custom replay. It depends on existing domain and simulation services without changing scenario-v1 persistence. See [Advanced architecture](ADVANCED-ARCHITECTURE.md).

## Benchmark layer

Native workloads in benchmarks/workloads depend on existing domain and infrastructure. The native harness (benchmarks/run.nihil) compiles and measures each process on Linux or macOS, verifies checksums and writes a versioned JSON report. Verified by benchmark CI (36 configurations, both modes); no changes to production paths; see [Performance](PERFORMANCE.md).

## Unified terminal boundary (v1.0.0 onward)

src/space_engine.nihil is the native CLI (arguments through argv(), Nihil 4.20); it calls src/application/cli_service.nihil in-process for native simulation, validated checkpoint restoration and telemetry, and reconstructs the deterministic world for every request. See [Developer guide](DEVELOPER-GUIDE.md). Since v2.0.0 the project has no Python: CLI, visual server, tests and benchmarks are Nihil.

## Visual boundary (v1.2.0 onward)

Native src/visual_server.nihil serves local static assets and read-only world JSON from visual_service.nihil, which delegates to existing CLI world reconstruction. Three.js is presentation only; the server is started directly with `nihil run src/visual_server.nihil` (options from argv()). See [Visual engine](VISUAL-ENGINE.md).

## Orbital projection (v2.2.0)

src/domain/orbits.nihil implements bounded Kepler propagation and rotation; src/application/orbital_service.nihil projects a separate immutable orbital state and relative path vertices from the reference world. No mutation of simulation, mission or checkpoint state. The native visual server exposes an additive endpoint; browser renders the returned geometry. Verified with Nihil 4.20.0 in [PR #20](https://github.com/wnmonzine/nihil-space-engine/actions/runs/46282802387).

## Scientific projection (v2.3.0)

The additive scientific endpoint uses native scientific_orbits.nihil and scientific_service.nihil; independent TDB clock, no mutation of operational state. See [Scientific Solar System](SCIENTIFIC-SOLAR-SYSTEM.md). Verified in [PR #21](https://github.com/wnmonzine/nihil-space-engine/actions/runs/46289225645).

## Rendering resources (v2.4.0)

web/realistic.js manages shared rendering resources, LOD and presentation shaders; app.js updates stable object roots from native data. The native server serves only explicitly allowed local image assets. No orbital or mission calculation changes. See REALISTIC-RENDERING.md.

web/render-budget.js manages resolution, frame cadence and renderer identification. Stable scene roots interpolate only between received states; authoritative native coordinates remain unchanged. Render-on-demand invalidates on camera, asset and world changes. The optional asset installer is a setup script, not a runtime service. See VALIDATION-2.4.0.md.

## Static public demo boundary

The demo builder exports native visual HTTP responses at build time; the browser selects precomputed records and combines independent operational and orbital projections. No duplicate physics implementation or public native server is introduced. See PUBLIC-DEMO.md.
