# Five modeling principles

The conventional four OOP pillars plus composition are the project's five principles.

| Principle | Nihil mechanism | Acceptance test |
|---|---|---|
| Abstraction | Abstract model method with `{ ... : example; }` | Concrete implementations dispatch; direct abstract construction fails |
| Encapsulation | Underscore-prefixed private fields | Valid methods mutate; external private field access fails |
| Inheritance | `CHILD = @[PARENT; ...];` | Child inherits parent fields and methods |
| Polymorphism | Override plus parent-typed parameter or LIST | Two child models execute distinct behavior through same call |
| Composition | Owner IDs and separate typed component collections | Components belong to one owner and are updated/removed by lifecycle policy |

Private fields can be set by constructors and serialized; privacy is compile-time, not a security boundary. Use validated factories and explicit persistence rules. Children cannot access parent private fields directly. Composition is a design technique, not a separate Nihil syntax feature.
