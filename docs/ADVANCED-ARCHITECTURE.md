# Advanced architecture — v0.6.0

Status: implemented and merged; [CI verified 140/140 checks](https://github.com/wnmonzine/nihil-space-engine/actions/runs/46259678087). Run `nihil run src/advanced.nihil` with the pinned compiler. The Aster/Nysa/Echo system is fictional, not scientific reference data. Existing Solar System, vehicle, simulation and persistence entry points remain unchanged.

## Patterns and reasons

- Builder: WORLD_BUILDER accepts concrete body, vehicle and mission recipes; stages a single-star catalog in parent-before-child order, a matched fleet, navigation, bindings and objectives, then publishes all lists after validation. Normal rejections leave caller outputs empty.
- Abstract Factory: KIT_FACTORY, ORBITAL_FACTORY and SURFACE_FACTORY create families of compatible platforms and components. The test injects RESEARCH_FACTORY without changing the builder.
- Template Method: KIT_FACTORY.assemble fixes the assembly sequence and delegates platform, thrust, sensor range and reserve to virtual hooks. Assembly is a scratch-world operation, not a standalone transaction.
- Composite: FLEET_NODE, FLEET_GROUP and FLEET_LEAF provide a common energy aggregation contract. A flat ordered parent-ID tree allows nested groups, rejects duplicate leaves and orphan/leaf parents, and sums active vehicle reserves. Insertion order prevents cycles; traversal is bounded.
- Decorator: RESERVE_NAV delegates to an ECO_NAV or BOOST_NAV chosen by key, adding auxiliary battery cost. This is a key-based wrapper, not an arbitrary nested object reference. It can be injected directly into move_vehicle; the v1 persisted MOVE_COMMAND codec still supports only eco/boost.
- Specification: COMMAND_SPEC, FUTURE_SPEC, ACTIVE_ACTOR_SPEC, KIND_SPEC; AND (all rules) and OR (any rule). Chain of Responsibility: ordered validation pipeline stops at first rejection, then delegates queue invariants to enqueue_command. This is a sequential chain, not linked handler fields.
- Null Object: NULL_OBSERVER implements the existing observer contract as a no-op. Mission effects require MISSION_OBSERVER; null must not be substituted when completion is required.
- Memento: RUN_MEMENTO captures the observable event/snapshot history to a tick horizon, and restores that history by independent replay using the supplied recipes, commands and fresh dependencies. It validates the regenerated history before publication. It does not directly reconstruct arbitrary mutable live objects or support undo of external effects. Existing v0.5.0 checkpoint is the persistent memento of scenario version 1.
- Dependency Injection: the custom runner takes typed lists of factories, specifications and observers; no global container, reflection, interface syntax or mutable global state.

## SOLID review

S: separate recipe construction, family assembly, command admission, fleet aggregation, observation and history replay. O: new factory/specification/observer descendants extend the existing contracts; new persisted command kinds still require an explicit codec and schema decision. L: factory families must satisfy the same build contract; test a new family, valid/invalid decorators and null observer. I: focused native abstract model contracts rather than large service interfaces; legacy vehicle/component base contracts retain existing methods. D: the runner depends on abstract factory/specification/observer lists, and the builder uses injected family behavior rather than hard-coded family branching. This is a practical review, not a proof of universal substitutability or SOLID compliance.

## Limits

One root star per custom world, up to 64 bodies/vehicles, 128 missions; IDs and component keys are explicit (four component IDs actor*10 through actor*10+3). Synthetic catalog and serial simulation only. Caller-owned lists and public low-level methods remain trusted boundaries. Factories must honor the assembly contract, rules must be pure, observers must not mutate the world beyond their documented mission effects. Observers are passed by reference and may retain side effects even if a replay comparison fails; use fresh observers. Memento captures a bounded 65535-character observable signature, not a generic live-world save, cryptographic hash, or durable storage. Custom recipes are not added to the persisted scenario-v1 schema; arbitrary scenario persistence is a future schema change. No changes to v1 fixtures, command codecs or previous 59 probes.

## Validation

Seven positive probes (demo, builder, injected family, composite, specs/chain, decorator and memento/null observer) and four negative probes (abstract factory/spec/node and private memento) extend the existing suite. All passed in both compiler modes after the specification probe fix (1af3b807).
