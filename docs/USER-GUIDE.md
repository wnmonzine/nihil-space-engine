# User guide — v2.4.0

## Requirements

Linux x86_64, Linux arm64 or macOS on Apple Silicon, and the pinned Nihil compiler in toolchain/nihil-version.txt (4.20.0, source revision in toolchain/nihil-revision.txt); no Python or other runtime. If `nihil` is not installed, `toolchain/install-nihil.sh` downloads the official package for the current platform, checks it against toolchain/nihil-packages.sha256 and prints its directory (use its `bin/nihil`). Intel Macs and Windows have no Nihil package. The CLI is the native program src/space_engine.nihil: build it once with `nihil src/space_engine.nihil space-engine`, or run it with `nihil run src/space_engine.nihil COMMAND …` (which compiles it each time). Until v1.x it was `python3 space_engine.py`; the commands, options, output and exit codes are the same.

    ./space-engine --help
    ./space-engine --version
    ./space-engine scenarios
    ./space-engine run --ticks 4
    ./space-engine run --scenario aster --ticks 2
    ./space-engine save world.dat --ticks 1
    ./space-engine load world.dat
    ./space-engine run --from-checkpoint world.dat --ticks 4
    ./space-engine save world-continued.json --from-checkpoint world.dat --ticks 4
    ./space-engine telemetry telemetry.json --from-checkpoint world-continued.json
    ./space-engine interactive

Exit codes: 0 success, 1 a request the engine refused or an I/O error (`error: …` on stderr), 2 invalid usage. Options also take the form `--ticks=4`. Scenario IDs: solar (reference Solar System, two vehicles, scan missions), aster (fictional custom example from v0.6.0). The manager lists/selects these built-in scenarios; arbitrary recipes remain available through the native Builder API, not an external CLI recipe format.

Ticks are absolute horizons 0..1000; the default is 4 when no checkpoint is supplied, otherwise its saved tick. A checkpoint restores its full command queue, including future commands; requests earlier than its saved tick are rejected. Commands are the preconfigured deterministic scenario inputs, not an arbitrary live command editor. Save/Load is supported for solar scenario version 1 only. Aster can run and export telemetry, but cannot be persisted by the v1 format. Table and JSON checkpoints are selected by .json extension or explicit --format (save/load) / --source-format (source checkpoint). Paths with spaces are supported. Output directories must exist; existing files are preserved unless --force is supplied. Source and destination must be different. Every file is written atomically by the runtime (a temporary next to it, synced and renamed); the existence check before a write without --force is not atomic against another writer, and no crash-durability or concurrent writer guarantee is made.

## Interactive shell

    help
    scenarios
    use solar
    step 1
    save world.dat
    step 3
    load world.dat
    status
    step 3
    telemetry "flight telemetry.json"
    use aster
    run 2
    reset
    quit

run TICK sets an absolute horizon; step N advances by N positive ticks. reset or use NAME discards the current loaded input and restarts at zero. The shell keeps selection, horizon and a validated private copy of a loaded checkpoint; native replay reconstructs state on each operation. Errors do not terminate the shell; invalid load preserves the previous selection, horizon and source. Save/load use extension inference in the shell; save/telemetry accept --force. EOF exits. This is a line-oriented shell, not a real-time simulator.

## Output and errors

Successful run/save/load/telemetry commands print a JSON summary: protocol, ok, error, scenario, tick, vehicles, bodies, missions, events, snapshots. Telemetry writes schema_version 1, scenario, world_tick and a vehicles array of native TELEMETRY records. Position km, speed km/s, energy/battery joules, fuel grams; ticks in each vehicle record count successful movements, not elapsed world time. JSON is consumed by the separate native visual server. The shell prints JSON summaries too, with help/banner text. Noninteractive status 0 success, 1 operational error, 2 argument error, 130 interrupt. Errors use stderr. Do not use untrusted checkpoint files or binaries: parsing bounds, no authentication and no sandbox remain as documented in PERSISTENCE-ENGINE.md.

See COMPATIBILITY.md for stability boundaries and DEVELOPER-GUIDE.md for development instructions.

## Realistic rendering

Install the optional pinned local maps once: `bash toolchain/install-textures.sh` (add `--ultra` for optional 4K/8K). After setup the browser makes local requests only. Select Auto or Ultra detail, Adaptive (60 FPS target) or Fixed frame budget, and open GPU / performance for diagnostics. Ultra uses full resolution and a focused high-resolution map when available. Venus radar is false color. Without textures the renderer explicitly uses procedural fallback. See REALISTIC-RENDERING.md and TEXTURE-CREDITS.md.

## Scientific visual mode

    nihil run src/visual_server.nihil

Open http://127.0.0.1:8760. Select Solar System, use Apply date or J2000 and Orbit play; the astronomical clock does not advance operational ticks. Choose Graphic or Real scale, select a body and inspect native positions, velocities and distances. Calendar dates are TDB, not UTC. Earth is the Earth–Moon barycenter and the Moon remains schematic. Reference view restores the existing fixture. See SCIENTIFIC-SOLAR-SYSTEM.md.

## Current date and real-time playback

Solar opens at the current device date (approximate TDB). Now takes a snapshot; Real time follows the device wall clock, independent of operational steps, using UTC + 69.184 s (current leap-second offset; TDB approximated by TT, rounded to native whole seconds). Manual date input remains TDB. J2000 and Reference view retain their original behavior. Live mode can be paused. Graphic vehicle markers magnify native operational displacement logarithmically relative to a stable reference-body anchor; they are not ephemeris trajectories. Real scale still hides them.

A direct date jump snaps to its native phase. Live pause stops further wall-clock requests (a request already in flight may finish). Vehicle graphic reference anchors survive switching scales within a scenario.
