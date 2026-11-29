# Design patterns

Prefer a working domain over pattern count. Candidate patterns: Factory (validated model creation), Strategy (navigation policy through a concrete abstract-model hierarchy), State (vehicle mode and legal transitions), Command (explicit simulation actions), Repository (concrete indexed tables), Facade (CLI/application boundary), Observer (explicit event queue), Adapter (terminal and persistence). Builder, Composite and Decorator are explored in v0.6.0 for concrete custom-world and navigation use cases. Avoid global Singleton unless justified. Dependency injection may use typed method arguments; do not assume interfaces or generics. SOLID is a design goal: one responsibility per model/service, extension by compatible models, behavioral substitutability, narrow contracts and dependency direction toward domain abstractions. Record tradeoffs and tests for each adopted pattern.

## v0.3.0 implementation (verified by CI)

Strategy: NAV_STRATEGY with ECO_NAV and BOOST_NAV; State: OP_STATE with concrete modes controlling legal transitions; Factory: create_* functions validate and register concrete models. See [Vehicle system](VEHICLE-SYSTEM.md) for contracts and tests. Other candidate patterns remain proposals.

[Validation evidence](https://github.com/wnmonzine/nihil-space-engine/actions/runs/46218268006): all 41 probes passed in each compiler mode. This verifies the implemented pattern behavior within the covered scenarios.

## v0.4.0 implementation (verified by CI)

Command: SIM_COMMAND with four concrete actions; Observer: SIM_OBSERVER with count and mission subscribers; Facade: simulation_start and simulation_tick coordinate services. See [Simulation engine](SIMULATION-ENGINE.md). [Validation evidence](https://github.com/wnmonzine/nihil-space-engine/actions/runs/46219062350): all 51 probes passed in each compiler mode.

## v0.5.0 implementation (verified by CI)

Repository: SAVE_REPOSITORY contract; Adapter: TABLE_REPOSITORY and JSON_REPOSITORY provide native storage mechanisms behind it. Concrete DTOs preserve command payloads and schema versioning. See [Persistence engine](PERSISTENCE-ENGINE.md).

[Validation evidence](https://github.com/wnmonzine/nihil-space-engine/actions/runs/46258393723): 59 probes passed in each compiler mode.

## v0.6.0 implementation (verified by CI)

Builder, Abstract Factory, Template Method, flat Composite, key-based Decorator, Specification, validation Chain of Responsibility, Null Object, replay Memento and explicit Dependency Injection are implemented for custom scenarios. See [Advanced architecture](ADVANCED-ARCHITECTURE.md) for SOLID review, constraints and test mapping.

[Validation evidence](https://github.com/wnmonzine/nihil-space-engine/actions/runs/46259678087): 70 probes passed in each compiler mode. Pattern behavior is verified within the tested scenarios, not a proof of universal SOLID compliance.
