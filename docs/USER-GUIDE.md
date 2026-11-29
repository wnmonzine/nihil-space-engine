# User guide — v1.0.0 validated candidate

## Requirements

Linux x86_64, Python 3 (standard library only), Git, nasm, binutils and make. Clone this repository and the upstream Nihil repository. Check out the exact revision in toolchain/nihil-revision.txt in the upstream checkout, and run make build/nihilc1 there. Set NIHIL_ROOT to its absolute path, or pass --compiler-root before the CLI subcommand. The CLI compiles src/cli.nihil once per invocation in a temporary directory. For repeat use, build an executable with the pinned compiler's nihilc1.sh and supply --engine /absolute/path/to/binary. This override is for trusted compatible executables; it does not attest their origin. The native protocol version is checked.

    python3 space_engine.py --help
    python3 space_engine.py --version
    python3 space_engine.py scenarios
    python3 space_engine.py --compiler-root /path/to/nihil run --ticks 4
    python3 space_engine.py run --scenario aster --ticks 2
    python3 space_engine.py save world.dat --ticks 1
    python3 space_engine.py load world.dat
    python3 space_engine.py run --from-checkpoint world.dat --ticks 4
    python3 space_engine.py save world-continued.json --from-checkpoint world.dat --ticks 4
    python3 space_engine.py telemetry telemetry.json --from-checkpoint world-continued.json
    python3 space_engine.py interactive

With NIHIL_ROOT set, omit --compiler-root. Scenario IDs: solar (reference Solar System, two vehicles, scan missions), aster (fictional custom example from v0.6.0). The manager lists/selects these built-in scenarios; arbitrary recipes remain available through the native Builder API, not an external CLI recipe format.

Ticks are absolute horizons 0..1000; the default is 4 when no checkpoint is supplied, otherwise its saved tick. A checkpoint restores its full command queue, including future commands; requests earlier than its saved tick are rejected. Commands are the preconfigured deterministic scenario inputs, not an arbitrary live command editor. Save/Load is supported for solar scenario version 1 only. Aster can run and export telemetry, but cannot be persisted by the v1 format. Table and JSON checkpoints are selected by .json extension or explicit --format (save/load) / --source-format (source checkpoint). Paths with spaces are supported. Output directories must exist; existing files are preserved unless --force is supplied. Source and destination must be different. Native writes are staged in temporary directories and host publication is atomic on the destination filesystem; no crash-durability or concurrent writer guarantee.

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

Successful run/save/load/telemetry commands print a JSON summary: protocol, ok, error, scenario, tick, vehicles, bodies, missions, events, snapshots. Telemetry writes schema_version 1, scenario, world_tick and a vehicles array of native TELEMETRY records. Position km, speed km/s, energy/battery joules, fuel grams; ticks in each vehicle record count successful movements, not elapsed world time. JSON is suitable for a future graphical client; no graphical or HTTP server is included. The shell prints JSON summaries too, with help/banner text. Noninteractive status 0 success, 1 operational error, 2 argument error, 130 interrupt. Errors use stderr. Do not use untrusted checkpoint files or binaries: parsing bounds, no authentication and no sandbox remain as documented in PERSISTENCE-ENGINE.md.

See COMPATIBILITY.md for stability boundaries and DEVELOPER-GUIDE.md for development instructions.
