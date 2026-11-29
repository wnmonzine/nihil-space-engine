# Release checklist

- [ ] Bump `SE_VERSION` in src/space_engine.nihil and the expected version in tests/cli_integration.nihil, the CHANGELOG heading and the README status.
- [ ] Write docs/RELEASE-NOTES-X.Y.Z.md with the CI evidence.
- [ ] Check UI version, pinned asset hashes and attribution, browser regression and paired render benchmark, Horizons and offline asset pack when applicable.
- [ ] Record exact validated head; after merge confirm main CI before publishing.
- [ ] Functional CI passes on Linux x86_64, Linux arm64 and macOS arm64, both compiler modes.
- [ ] Benchmark CI passes on Linux x86_64 and macOS arm64.
- [ ] Merge the release PR after successful verification.
- [ ] With explicit maintainer approval: tag `vX.Y.Z` on the merge commit and publish the GitHub Release from the notes.

Do not commit generated binaries, checkpoint data or benchmark reports.

History: v1.0.0 (2026-11-29, Linux x86_64, Nihil revision bc29d94); v1.1.0 (Linux and macOS, Nihil 4.19.0); v2.0.0 (native Nihil only, visual engine, Nihil 4.20.0); v2.1.0 (browser test in Nihil, no npm; focus labels).

## v2.4.0 preparation

Version and notes prepared in release branch; previous feature CI passed (PR #24). Fresh version-bump CI and merge validation still required. Tag and release are not published. See VALIDATION-2.4.0.md.
