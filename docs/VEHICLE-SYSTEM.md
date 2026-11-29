# Vehicle system — v0.3.0

Status: implemented and merged; [CI verified 82/82 checks](https://github.com/wnmonzine/nihil-space-engine/actions/runs/46218268006). Run `nihil run src/vehicles.nihil` with the pinned compatible compiler. Prior demos remain unchanged.

## Architecture and patterns

- Strategy: NAV_STRATEGY is abstract; ECO_NAV and BOOST_NAV override distance, auxiliary energy, fuel and minimum thrust. A parent-typed parameter selects behavior by native dispatch.
- State: OP_STATE is abstract; IDLE_STATE, MOVING_STATE, DAMAGED_STATE and DEPLETED_STATE own legal transitions. A private mode in NAVIGATION is mapped to a concrete state at each transition (stateless State objects). Only a successful move changes coordinates and increments ticks.
- Factory: create_ship/rover/engine/battery/tank/sensor/navigation validate and register concrete objects. They return BOOL, leaving collections unchanged on ordinary rejection. Existing low-level constructors and registry API remain available.
- Composition: FLIGHT_KIT contains component IDs. Each operation checks the live registry, type and ownership. COMPONENT virtual hooks expose resource operations, thrust and range without downcasting; default unsupported hooks reject operations.

## Units and rules

One successful movement represents one simulated second. It consumes the vehicle's own reserve (ship 10 J, rover 3 J), plus auxiliary battery and fuel: ECO 2 J/1 g, max 2 km, minimum 5 N; BOOST 6 J/4 g, max 10 km, minimum 20 N. These are illustrative game rules, not Newtonian propulsion. The requested endpoint must be valid and within the policy limit; no pathfinding, collision, terrain or orbital dynamics. Both kinds of vehicle use the same illustrative coordinate frame. Position is in km; speed is distance traveled per successful second (scalar, not velocity vector); stops, damage and depletion set speed to zero. NAVIGATION stores the system ID supplied by the caller; no global system registry enforces existence yet.

All three reserves and engine capability are preflighted before mutation. Insufficient resources change idle/moving to depleted without moving or consuming anything. Invalid configuration does not change mode. Built-in operations run serially; defensive compensation handles a rejected commit. Custom overrides must preserve the same deterministic contracts; no concurrent mutation or transactional storage. Recover requires readiness for the chosen strategy. Repair is a simulated command, not a repair-resource model. A retired vehicle cannot operate.

Transfers conserve integer units within the same component kind and require both owners active. Scans use center distance (not surface distance or line of sight), active bodies in the same system, range meters converted to km, and cost one auxiliary joule even with zero hits. Scans are blocked when damaged/depleted; output LIST must be empty at entry. Telemetry returns a detached concrete snapshot with an available flag and current coordinates, speed, mode, ticks and three reserves; it is not a historical event log.

Low-level methods, constructors and caller-owned LISTs are public in Nihil; callers must use the service API rather than bypass it. This is not a security boundary. No claim of physical realism or verification beyond the tests.

## Tests

The original 31 probes remain. New tests cover propulsion preflight and 3D movement, mode transitions/recovery, same-unit resource transfers, sensor filtering and energy, factory validation, strategy dispatch including rover and weak-engine rejection, terminal output, and compile-time rejection of abstract strategies/states and private navigation writes.
