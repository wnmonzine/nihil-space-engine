# Language coverage

Pinned source: [upstream specification](https://github.com/nihillang/nihil/blob/bc29d94d85066f239442179a10a6f4abebb2a6ae/SPEC.md), blob d2a86546e9249655e385d5235492c587ea682723. Compiler source revision is in toolchain/nihil-revision.txt. Build stage 1 from source; exact release version label is not assumed.

D = documented; P = implemented probe pending recorded execution; U = unsupported per specification; R = research required.

| Feature | Status | Reference / probe |
|---|---|---|
| Models, constructors, reference semantics | D/P | §20.1–2 / encapsulation |
| Model methods | D/P | §20.6 / smoke |
| Private fields | D/P | §20.7 / encapsulation, private_read, private_write, child_private |
| Single/multilevel inheritance | D/P | §20.8 / inheritance |
| Restricted subtyping | D/P | §20.9 / polymorphism (argument, LIST, ARRAY), parent_assignment |
| Override and dynamic dispatch | D/P | §20.10 / polymorphism, override_parameter, override_return |
| Abstract methods | D/P | §20.11 / abstraction, abstract_instance, abstract_child |
| Composition via keys | D/P | §20.6 / composition (ownership transfer and detach) |
| Indexed fixed-width records | D | §20.3–5 |
| Queries on records and methods | D | §21.1 |
| JSON | D | §21.2, 26 |
| MAP / LIST | D | §22, 28 |
| Optionals / protected calls | D | §5, 25 |
| File inclusion | D | §16 |
| Garbage collection | D | §12.4 |
| Multiple inheritance / fieldless interfaces | U | §20.11 |
| super | U | §20.10 |
| General subtype assignment / mixed array literals | U | §20.9 |
| Nested record fields | U in documented schema | §20.1 |
| Generics, overloads, concurrent simulation | R | No claim of native support |

OOP additions are documented from v4.11. Promote P to verified only with a successful CI run link, source revision and results. MAP subtyping, optional arguments, persistence, full aggregate lifecycle and query dispatch remain follow-up coverage.
