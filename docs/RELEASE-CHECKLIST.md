# v1.0.0 release checklist

- [x] Candidate CLI, scenario selection, interactive shell, save/load and telemetry export implemented.
- [x] Compatibility, user and developer guides prepared.
- [x] Previous 70 probes and benchmark suite preserved.
- [x] Both compiler modes pass all 72 native probes (144 checks).
- [x] Both modes pass eight CLI integration cases (16 checks).
- [x] Benchmark runner passes three harness tests and all 36 paired configurations; report artifact available.
- [x] Review actual logs, record compiler revision/digest and benchmark evidence, correct failures.
- [x] Merge reviewed candidate only after successful verification.
- [ ] Obtain explicit maintainer approval for tag and GitHub Release.

Do not commit generated binaries, checkpoint data or benchmark reports. Release status remains candidate until evidence and approval are recorded.

Evidence: [functional CI](https://github.com/wnmonzine/nihil-space-engine/actions/runs/46261672403), [benchmark CI](https://github.com/wnmonzine/nihil-space-engine/actions/runs/46261672411), merge af94f10849cdb09f52fdbdd7bdec6be95906c954. No fixes required. Publication remains unauthorized.
