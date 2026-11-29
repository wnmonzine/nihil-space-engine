# Language coverage

Source: [upstream SPEC.md](https://github.com/nihillang/nihil/blob/main/SPEC.md), retrieved 2026-11-28; blob SHA d2a86546e9249655e385d5235492c587ea682723. README blob 2da1028b1190b755da91a67099fce9930979fbda. Compiler version not yet pinned or executed.

D = documented; P = probe proposed; U = unsupported per specification; R = research required. No row currently means execution verified.

| Feature | Status | Reference |
|---|---|---|
| Models, constructors, reference semantics | D/P | §20.1–2 |
| Model methods | D/P | §20.6 |
| Private fields | D/P | §20.7 |
| Single/multilevel inheritance | D/P | §20.8 |
| Restricted subtyping | D/P | §20.9 |
| Override and dynamic dispatch | D/P | §20.10 |
| Abstract methods | D/P | §20.11 |
| Composition via keys | D/P | §20.6 |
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

OOP additions are documented from v4.11; queries with model methods from v4.12. Select an actual compatible release and verify all probes before promoting D/P to tested.
