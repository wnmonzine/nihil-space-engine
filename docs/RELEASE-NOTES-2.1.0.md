# Nihil Space Engine 2.1.0 — no npm, clear focus labels

The last dependency outside Nihil is gone: the browser test now drives Chrome itself, from Nihil, over the DevTools protocol. And the 3D view's labels no longer cover the planets when the camera focuses on one.

## Highlights

- **Browser test in Nihil** (`tests/browser.nihil`, `tests/support/browser.nihil`): a WebSocket client and the Chrome DevTools protocol written in Nihil (page scripts, mouse wheel, full-page screenshots with base64 decoding, page exceptions including those during load). 37 checks and five screenshots, on Linux x86_64 and macOS arm64 (Google Chrome has no Linux arm64 build). `CHROME=path` chooses the browser.
- **No Node.js or npm**: `web/package.json`, the Playwright configuration and its test are removed. The project needs only Nihil 4.20.0 (and Chrome for the browser test).
- **Focus labels** (PR #14): scene names are small transparent HTML annotations (12 px) placed outside objects and the UI, at any zoom, instead of fixed-size 3D sprites that grew over the planets.

## Validation

[Functional CI](https://github.com/wnmonzine/nihil-space-engine/actions/runs/46280554180): 72/72 probes, 50/50 CLI and 37/37 HTTP checks on Linux x86_64, Linux arm64 and macOS arm64, default and O0; 37/37 browser checks on Linux x86_64 and macOS arm64. [Benchmark CI](https://github.com/wnmonzine/nihil-space-engine/actions/runs/46280554153): 16/16 harness checks and 36/36 configurations. Merged PRs #14 and #18.

## Compatibility

No change to the CLI, scenarios, checkpoint, telemetry or HTTP schemas. The browser test uses the Chrome installed on the system instead of a pinned Chromium, so the browser version varies.

MIT license. Independent community project, not an official Nihil distribution.
