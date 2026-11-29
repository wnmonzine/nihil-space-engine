# Roadmap

| Version | Goal | Acceptance criteria |
|---|---|---|
| 0.0.1 | Foundation | Repository documentation and proposed OOP probe |
| 0.0.2 | Compiler validation | Pin compiler; run positive and negative probes; record results |
| 0.1.0 | Domain model | Abstract entity, private state, two concrete vehicle types, component ownership |
| 0.2.0 | Universe | Celestial body catalog and explicit IDs |
| 0.3.0 | Vehicles | Energy, fuel, sensors, validated resource transfers |
| 0.4.0 | Simulation | Deterministic tick, commands, event log, repeatable scenarios |
| 0.5.0 | Persistence | Concrete schemas, keyed lookups, round-trip tests |
| 0.6.0 | Patterns | Introduce patterns only when justified by tests and use cases |
| 0.7.0 | Performance | Repeatable benchmarks with compiler and machine metadata |
| 1.0.0 | Stable | Documented CLI, tested scenarios, compatibility policy |
| 1.1.0 | Native platforms | Linux x86_64/ARM64 and macOS ARM64 |
| 1.2.0 | Visual engine | Three.js, native HTTP, camera, telemetry, missions and integration tests |
| 2.0.0 | Native tooling | Native CLI, tests and benchmark harness |
| 2.1.0 | Native browser tests | DevTools protocol, no npm, focus label regression |
| 2.2.0 | Orbital engine | Independent schematic Kepler motion, rotation and playback |
| 2.3.0 | Scientific Solar System | JPL elements/rates, TDB dates, native vectors/distances, proportional scale, Horizons checks |
| 2.4.0 | Realistic rendering | Licensed local textures, persistent resources, adaptive resolution, paired benchmarks |

Milestones 0.0.1 and 0.0.2 are complete. [Validation evidence](https://github.com/wnmonzine/nihil-space-engine/actions/runs/46214199482). v0.1.0 is complete and merged. [Object model validation](https://github.com/wnmonzine/nihil-space-engine/actions/runs/46216211278). v0.2.0 is complete and merged. [Space universe validation](https://github.com/wnmonzine/nihil-space-engine/actions/runs/46217588144). v0.3.0 is complete and merged. [Vehicle system validation](https://github.com/wnmonzine/nihil-space-engine/actions/runs/46218268006). v0.4.0 is complete and merged. [Simulation engine validation](https://github.com/wnmonzine/nihil-space-engine/actions/runs/46219062350). v0.5.0 is complete and merged. [Persistence engine validation](https://github.com/wnmonzine/nihil-space-engine/actions/runs/46258393723). v0.6.0 is complete and merged. [Advanced architecture validation](https://github.com/wnmonzine/nihil-space-engine/actions/runs/46259678087). v0.7.0 is complete and merged. [Benchmark validation](https://github.com/wnmonzine/nihil-space-engine/actions/runs/46260523899). v1.0.0, v1.1.0, v2.0.0 and v2.1.0 are published releases. Future milestones are proposals, not promises.

Visual engine (v1.2.0) is validated on the three supported platforms. v2.0.0 removes Python entirely: CLI, tests and benchmarks are native Nihil (argv(), Nihil 4.20). v2.1.0 replaces Playwright and npm with a browser test in Nihil over the DevTools protocol: no Python, Node.js or npm anywhere.

The orbital and scientific milestones are implemented and merged: [PR #20](https://github.com/wnmonzine/nihil-space-engine/actions/runs/46282802387), [PR #21](https://github.com/wnmonzine/nihil-space-engine/actions/runs/46289225645). v2.2.0 was not published separately. The scientific approximation is validated at two Horizons epochs only; lunar ephemeris, UTC/TDB conversion and N-body integration remain future work.

Realistic rendering merged in [PR #24](https://github.com/wnmonzine/nihil-space-engine/pull/24); see VALIDATION-2.4.0.md. Physical GPU benchmarks, calibrated scattering and precision lunar ephemeris remain unverified or future work. Publication is separate from integration.
