# Design patterns

Prefer a working domain over pattern count. Candidate patterns: Factory (validated model creation), Strategy (navigation policy through a concrete abstract-model hierarchy), State (vehicle mode and legal transitions), Command (explicit simulation actions), Repository (concrete indexed tables), Facade (CLI/application boundary), Observer (explicit event queue), Adapter (terminal and persistence). Builder, Composite and Decorator are deferred until use cases demonstrate value. Avoid global Singleton unless justified. Dependency injection may use typed method arguments; do not assume interfaces or generics. SOLID is a design goal: one responsibility per model/service, extension by compatible models, behavioral substitutability, narrow contracts and dependency direction toward domain abstractions. Record tradeoffs and tests for each adopted pattern.

## v0.3.0 implementation (pending CI)

Strategy: NAV_STRATEGY with ECO_NAV and BOOST_NAV; State: OP_STATE with concrete modes controlling legal transitions; Factory: create_* functions validate and register concrete models. See [Vehicle system](VEHICLE-SYSTEM.md) for contracts and tests. Other candidate patterns remain proposals.
