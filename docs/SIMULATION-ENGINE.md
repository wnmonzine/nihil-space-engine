# Simulation engine — v0.4.0

Status: implemented and merged; [CI verified 102/102 checks](https://github.com/wnmonzine/nihil-space-engine/actions/runs/46219062350). Run `nihil run src/simulation.nihil` with the pinned compatible compiler.

## Fixed tick and deterministic order

SIM_CLOCK advances one simulated second per tick, including empty ticks, from zero. Queue admission requires positive unique command IDs, valid payload, future due tick, nondecreasing schedule, and at most one command per actor per tick. Commands with the same due tick execute in insertion order, not hash iteration order. One actor can move once per tick; different actors can act in the same tick. Unknown or retired actors and missing bindings are rejected during execution and logged. Admission failures do not enter the queue. The queue is append-only and the clock cursor advances after every attempted command, even rejected ones. No real-time clock, random input, threads, orbital propagation, inertia, or autonomous movement: position changes only on accepted movement commands. Navigation speed is the last accepted movement speed until a state transition resets it. Celestial step is static.

## Native patterns

Command: SIM_COMMAND abstract execute contract with MOVE_COMMAND, SCAN_COMMAND, CONTROL_COMMAND and TRANSFER_COMMAND. Payload is private and no mutation API is exposed. Observer: SIM_OBSERVER with synchronous on_event; COUNT_OBSERVER counts events and rejections, MISSION_OBSERVER completes scan missions. The event log stores each command result and subsequent detection events (one per detected body), sequence numbers are one-based, tick and actor IDs are explicit. No reentrant dispatch or concurrent mutation. Custom observers must not modify world collections or dispatch recursively. Facade: simulation_start / simulation_tick orchestrate the existing domain services using explicit typed lists; no global singleton.

SIM_BINDING links a vehicle ID to component IDs. Readiness and ownership are checked in the live domain on every operation. Register scan missions before starting the scenario; mission completes once on an accepted detection by the assigned actor of its target body. The demonstration registers the mission observer explicitly; without it missions do not advance. Mission completion is recorded in snapshots; no separate completion event yet.

## Snapshots and replay

A WORLD_SNAPSHOT at tick zero and after each tick records counts plus a detached canonical string of observable state: clock/cursor, vehicles' identity/state/resources, component IDs/ownership/resources/specs, navigation, celestial properties and mission progress. Stable insertion order, length-prefixed names, units from domain. The state is not a complete restorable save (static subtype metadata, observer internals, binding and queue payloads are not captured). No hash or cryptographic guarantee. It is stored in memory; do not write the variable-length signature to a fixed-width file. Replay reconstructs the same fixture in fresh lists with fresh observers, consumes the same immutable command objects, and compares every snapshot and event signature, including rejected commands, through the chosen tick horizon. This is scenario replay, not a generic persisted command deserializer. No guarantees across different compiler versions or external mutations.

The facade requires caller ownership of collections. Direct low-level API calls and LIST writes can bypass scheduling rules; Nihil lacks private methods and nested records. Register missions, bindings and observers before capturing tick zero. The demonstration is a deterministic model, not a physical simulator. The v0.5.0 persistence milestone remains separate.

## Validation

Preserve 41 previous probes. Add six positive probes (demo, queue, ticks, replay, missions, transfer) and four negative probes (abstract Command/Observer, private clock/command). CI executes both compiler modes.
