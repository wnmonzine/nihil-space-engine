# Public demo (GitHub Pages)

The full engine remains native Nihil on loopback. GitHub Pages cannot execute its HTTP server. The public demo uses the same UI, Three.js renderer, textures and **native-generated** JSON snapshots, not a second orbital implementation. The build invokes the native server for both scenarios at ticks 0–4 and Solar at J2000 plus five concept-tour epochs, seven radio-pass openings and eight daily snapshots starting at the build date (approximate TDB). The browser combines independent operational and orbital data as already validated by native tests. The demo shows its epoch and limits, disables real-time/arbitrary dates and never claims native live HTTP. Camera, selection, graphic/real scale, LOD, daily playback, reference and J2000 remain available. Use the full local engine for unrestricted supported time and ticks.

## Build and validate

Install pinned Nihil 4.20.0 and textures, then run `bash toolchain/build-demo.sh`. The resulting build/public-demo directory is generated, not committed. The native browser smoke test runs against this artifact; functional CI includes it on Linux x86_64. All image hashes and attribution are checked before packaging. The static site contains no server, credentials or compiler executable. Public demo assets retain their separate licenses. Relative paths support the repository subdirectory.

## Publish after approval

1. Merge only after functional and benchmark CI are green.
2. Repository Settings → Pages → Build and deployment → Source: GitHub Actions. Maintainer permission required.
3. Actions → Publish public demo → Run workflow (main). The workflow builds and smoke-tests the artifact before the Pages deployment job.
4. Verify the deployment URL and browser behavior. Expected URL: https://wnmonzine.github.io/nihil-space-engine/ (not confirmed live until deployment succeeds).

Publication is manually triggered; no automatic deployment from PRs. Re-run on main to refresh the build epoch. The GitHub Pages setting and workflow dispatch require repository permissions; never use a personal token in source code. The local server's loopback-only security policy remains unchanged.

Responsive smoke tests emulate desktop 1600×1000, tablet 768×1024, mobile 390×844 and compact mobile 320×700 using Chrome CDP, plus expanded rendering settings. Full-page and viewport PNGs are uploaded with browser screenshots. Tests check horizontal bounds and visible controls; this is not a substitute for inspecting the actual screenshots or physical-device testing. Demo playback stops at the last published day.

Visual review of revision 460cfcfc, artifact 15329766345 (SHA-256 c7940355fe4333e231e7f2706d1f6f48c607cbda6ea0d07e9c5fded02406f36c), found the three-column desktop layout readable but the long inspector stretching the workspace; mobile catalog navigation required excessive scrolling. Subsequent changes cap desktop sidebar height, add quick navigation anchors on smaller screens and remove camera backdrop blur. New screenshots and CI must confirm the revised design. Physical devices remain untested.
