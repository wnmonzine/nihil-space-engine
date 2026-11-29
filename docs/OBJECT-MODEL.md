# Object model — v0.1.0

Status: implemented and merged; [CI verified 44/44 checks](https://github.com/wnmonzine/nihil-space-engine/actions/runs/46216211278). All source modules are native Nihil.

## Hierarchies

- SPACE_ENTITY (abstract kind/step) → SPACE_VEHICLE (abstract step_cost) → SHIP, ROVER.
- COMPONENT (abstract kind/valid_spec) → ENGINE, SENSOR, RESOURCE_COMPONENT (abstract kind) → BATTERY, FUEL_TANK.

Vehicle energy is the independent traction/propulsion reserve in joules. Battery energy is a separate auxiliary reserve in joules; fuel tank amount is grams. Engine thrust (newtons) and sensor range (meters) are static specifications. There is no automatic fuel or battery coupling yet. Each ship step costs 10 J, each rover step costs 3 J; these are deterministic example rules, not a physical model.

## Lifecycle and invariants

The registry owns two caller-provided typed LISTs, one for vehicles and one for components. Identity is immutable through public getters, positive, unique within each list (separate ID namespaces). Registration checks active state, name length, resource bounds, component specification and active ownership. Transfer requires both registered active owners and matching current ownership. Removing a component retires it and clears its owner. Removing a vehicle cascades retirement to all currently owned components, preserving transferred components. Tombstones retain IDs and references; no ID reuse or physical deletion. A retired object rejects resource mutation. Runtime garbage collection is independent of logical retirement.

Nihil constructors can initialize private fields and methods have no private visibility. Callers must use registry operations for lifecycle changes and treat its LISTs as owned by the application. Direct low-level calls or direct LIST writes can violate registry invariants; this is not a security boundary. Child-specific crew/wheel counts are illustrative metadata, not validated physical constraints. No persistent store or concurrency yet.

## Run

With a compatible installed compiler, from repository root:

    nihil run src/main.nihil

For the pinned upstream source compiler:

    /absolute/path/nihil/nihilc1.sh src/main.nihil /tmp/nihil-space-engine
    /tmp/nihil-space-engine

Tests cover domain dispatch, resource boundaries, duplicate/invalid IDs, transfer, cascade retirement, and compile-time rejection of private writes/abstract construction. See tests/run.nihil. Previous v0.0.2 probes remain in the suite.
