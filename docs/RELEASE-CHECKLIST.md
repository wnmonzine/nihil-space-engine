# Release checklist

- [ ] Bump `SE_VERSION` in src/space_engine.nihil and the expected version in tests/cli_integration.nihil, the CHANGELOG heading and the README status.
- [ ] Write docs/RELEASE-NOTES-X.Y.Z.md with the CI evidence.
- [ ] Functional CI passes on Linux x86_64, Linux arm64 and macOS arm64, both compiler modes.
- [ ] Benchmark CI passes on Linux x86_64 and macOS arm64.
- [ ] Merge the release PR after successful verification.
- [ ] With explicit maintainer approval: tag `vX.Y.Z` on the merge commit and publish the GitHub Release from the notes.

Do not commit generated binaries, checkpoint data or benchmark reports.

History: v1.0.0 (2026-11-29, Linux x86_64, Nihil revision bc29d94); v1.1.0 (Linux and macOS, Nihil 4.19.0); v2.0.0 (native Nihil only, visual engine, Nihil 4.20.0); v2.1.0 (browser test in Nihil, no npm; focus labels).
