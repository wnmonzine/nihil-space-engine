#!/usr/bin/env python3
"""Terminal adapter. Simulation, validation and serialization are native Nihil."""
import argparse
import json
import os
from pathlib import Path
import shlex
import shutil
import subprocess
import sys
import tempfile

ROOT = Path(__file__).resolve().parent
VERSION = "1.0.0"
PROTOCOL = 1
SCENARIOS = {"solar": "Solar System (reference catalog, scenario v1 checkpoint)",
             "aster": "Aster System (fictional, in-memory only)"}
FORMATS = ("table", "json")
ERRORS = {
    "invalid_request": "Invalid request or unsupported scenario/format.",
    "invalid_checkpoint": "Invalid, missing or incompatible checkpoint.",
    "cannot_rewind_checkpoint": "Requested tick precedes the saved tick.",
    "scenario_failed": "The native engine could not build or run the scenario.",
    "save_failed": "The native checkpoint could not be written.",
    "telemetry_failed": "Vehicle telemetry is unavailable.",
    "native_error": "The native engine rejected the request or encountered an I/O error.",
}

class CliError(Exception):
    pass

def ticks(value):
    try:
        n = int(value)
    except ValueError:
        raise argparse.ArgumentTypeError("ticks must be an integer") from None
    if not 0 <= n <= 1000:
        raise argparse.ArgumentTypeError("ticks must be in 0..1000")
    return n

def positive_ticks(value):
    n = ticks(value)
    if n == 0:
        raise argparse.ArgumentTypeError("step must be positive")
    return n

def format_for(path, explicit=None):
    return explicit or ("json" if Path(path).suffix.lower() == ".json" else "table")

def json_read(path):
    return json.loads(path.read_text(encoding="utf-8"))

def atomic_publish(source, destination, force=False):
    """Publish only a complete staged file, on the destination filesystem."""
    destination = Path(destination).absolute()
    if not destination.parent.is_dir():
        raise CliError(f"Output directory does not exist: {destination.parent}")
    if destination.is_symlink() or (destination.exists() and not destination.is_file()):
        raise CliError("Output must be a regular file, not a symlink or directory.")
    if destination.exists() and not force:
        raise CliError(f"Output exists: {destination} (use --force to replace)")
    fd, name = tempfile.mkstemp(prefix=".nihil-space-", dir=destination.parent)
    os.close(fd)
    staged = Path(name)
    try:
        shutil.copyfile(source, staged)
        if force:
            os.replace(staged, destination)
        else:
            try:
                os.link(staged, destination)
            except FileExistsError:
                raise CliError(f"Output exists: {destination}") from None
    finally:
        staged.unlink(missing_ok=True)

class Engine:
    def __init__(self, work, compiler_root=None, binary=None):
        self.work = Path(work)
        self.binary = Path(binary).resolve() if binary else self.work / "engine"
        if binary:
            if not self.binary.is_file():
                raise CliError("Engine executable does not exist.")
            return
        if not compiler_root:
            raise CliError("Set --compiler-root or NIHIL_ROOT to the pinned upstream checkout.")
        upstream = Path(compiler_root).resolve()
        revision = (ROOT / "toolchain/nihil-revision.txt").read_text().strip()
        result = subprocess.run(["git", "-C", str(upstream), "rev-parse", "HEAD"],
                                capture_output=True, text=True, timeout=15)
        if result.returncode or result.stdout.strip() != revision:
            raise CliError("Compiler source revision does not match toolchain/nihil-revision.txt.")
        compiler = upstream / "nihilc1.sh"
        if not compiler.is_file() or not (upstream / "build/nihilc1").is_file():
            raise CliError("Build the pinned compiler first (make build/nihilc1).")
        result = subprocess.run([str(compiler), str(ROOT / "src/cli.nihil"), str(self.binary)],
                                cwd=self.work, capture_output=True, timeout=90)
        if result.returncode or not self.binary.is_file():
            raise CliError("Native compilation failed: " + result.stderr.decode(errors="replace").strip())

    def call(self, operation="run", scenario="solar", horizon=0, source=None,
             source_format=None, destination=None, output_format=None, force=False):
        if operation == "save" and scenario != "solar":
            raise CliError("Save/Load supports only the solar scenario (schema v1).")
        if source is not None and scenario != "solar":
            raise CliError("Checkpoints support only the solar scenario.")
        if destination is not None:
            target = Path(destination)
            if source is not None and target.resolve() == Path(source).resolve():
                raise CliError("Source and output paths must be different.")
            if target.is_symlink() or (target.exists() and not target.is_file()):
                raise CliError("Output must be a regular file.")
            if target.exists() and not force:
                raise CliError(f"Output exists: {target} (use --force to replace)")
        with tempfile.TemporaryDirectory(prefix="request-", dir=self.work) as directory:
            cwd = Path(directory)
            if source is not None:
                source = Path(source)
                if not source.is_file():
                    raise CliError("Checkpoint file does not exist.")
                shutil.copyfile(source, cwd / "checkpoint.input")
            request = {"protocol": PROTOCOL, "operation": operation, "scenario": scenario,
                       "horizon": horizon, "has_source": source is not None,
                       "source_format": source_format or "", "output_format": output_format or ""}
            (cwd / "request.json").write_text(json.dumps(request), encoding="utf-8")
            result = subprocess.run([str(self.binary)], cwd=cwd, capture_output=True, timeout=120)
            if result.returncode or result.stderr:
                raise CliError(f"Native engine failed (exit {result.returncode}): "
                               + result.stderr.decode(errors="replace").strip())
            try:
                response = json.loads(result.stdout)
            except (ValueError, UnicodeError):
                raise CliError("Invalid native response.") from None
            if not isinstance(response, dict) or response.get("protocol") != PROTOCOL:
                raise CliError("Incompatible native protocol.")
            if response.get("ok") is not True:
                code = response.get("error")
                raise CliError(ERRORS.get(code, "Unknown native error.") if isinstance(code, str)
                               else "Unknown native error.")
            if response.get("scenario") != scenario or any(
                type(response.get(k)) is not int or response[k] < 0
                for k in ("tick", "vehicles", "bodies", "missions", "events", "snapshots")
            ) or response["tick"] > 1000 or response["snapshots"] != response["tick"] + 1:
                raise CliError("Invalid native summary.")
            if operation == "save":
                atomic_publish(cwd / "checkpoint.output", destination, force)
            elif operation == "telemetry":
                vehicles = json_read(cwd / "telemetry.output")
                if not isinstance(vehicles, list) or len(vehicles) != response["vehicles"]:
                    raise CliError("Invalid telemetry response.")
                export = {"schema_version": 1, "scenario": scenario, "world_tick": response["tick"],
                          "vehicles": vehicles}
                output = cwd / "export.json"
                output.write_text(json.dumps(export, indent=2, allow_nan=False) + "\n", encoding="utf-8")
                atomic_publish(output, destination, force)
            return response

def print_summary(result):
    print(json.dumps(result, sort_keys=True))

def parser():
    p = argparse.ArgumentParser(description="Nihil Space Engine — deterministic scenario CLI")
    p.add_argument("--version", action="version", version=VERSION)
    p.add_argument("--compiler-root", default=os.getenv("NIHIL_ROOT"))
    p.add_argument("--engine", help="Use a precompiled compatible native CLI executable")
    sub = p.add_subparsers(dest="command", required=True)
    sub.add_parser("scenarios", help="List built-in scenarios")
    sub.add_parser("interactive", help="Open the interactive shell")
    for name in ("run", "save", "telemetry"):
        s = sub.add_parser(name)
        s.add_argument("--scenario", choices=SCENARIOS, default="solar")
        s.add_argument("--ticks", type=ticks, default=None, help="Absolute tick horizon; default 4 (saved tick with source)")
        s.add_argument("--from-checkpoint", type=Path)
        s.add_argument("--source-format", choices=FORMATS)
        if name != "run":
            s.add_argument("path", type=Path)
            s.add_argument("--force", action="store_true")
        if name == "save":
            s.add_argument("--format", choices=FORMATS)
    load = sub.add_parser("load", help="Validate and reconstruct a solar checkpoint")
    load.add_argument("path", type=Path)
    load.add_argument("--format", choices=FORMATS)
    return p

class Session:
    """Keep scenario selection and validated input only, not a second engine."""
    def __init__(self, engine):
        self.engine = engine
        self.scenario = "solar"
        self.tick = 0
        self.source = None
        self.source_format = None
        self.loaded = engine.work / "session.checkpoint"

    def select(self, scenario):
        if scenario not in SCENARIOS:
            raise CliError("Unknown scenario. Use scenarios.")
        self.scenario, self.tick, self.source, self.source_format = scenario, 0, None, None

    def run(self, horizon, operation="run", destination=None, output_format=None, force=False):
        if not 0 <= horizon <= 1000:
            raise CliError("Tick horizon must be in 0..1000.")
        result = self.engine.call(operation, self.scenario, horizon, self.source,
                                  self.source_format, destination, output_format, force)
        self.tick = result["tick"]
        return result

    def load(self, path):
        candidate = self.engine.work / "session.candidate"
        try:
            shutil.copyfile(path, candidate)
            fmt = format_for(path)
            result = self.engine.call("run", "solar", -1, candidate, fmt)
            candidate.replace(self.loaded)
        finally:
            candidate.unlink(missing_ok=True)
        self.scenario, self.tick, self.source, self.source_format = "solar", result["tick"], self.loaded, fmt
        return result

    def command(self, words):
        if not words:
            return True
        op, *args = words
        if op in ("quit", "exit") and not args:
            return False
        if op == "help" and not args:
            print("scenarios | use NAME | status | run TICK | step N | reset | "
                  "save PATH [--force] | load PATH | telemetry PATH [--force] | quit")
        elif op == "scenarios" and not args:
            print(json.dumps(SCENARIOS, sort_keys=True))
        elif op == "use" and len(args) == 1:
            self.select(args[0])
            print_summary(self.run(0))
        elif op == "reset" and not args:
            self.select(self.scenario)
            print_summary(self.run(0))
        elif op == "status" and not args:
            print_summary(self.run(self.tick))
        elif op == "run" and len(args) == 1:
            print_summary(self.run(ticks(args[0])))
        elif op == "step" and len(args) == 1:
            print_summary(self.run(self.tick + positive_ticks(args[0])))
        elif op == "load" and len(args) == 1:
            print_summary(self.load(Path(args[0])))
        elif op in ("save", "telemetry") and (len(args) == 1 or len(args) == 2 and args[1] == "--force"):
            path = Path(args[0])
            print_summary(self.run(self.tick, op, path, format_for(path), len(args) == 2))
        else:
            raise CliError("Invalid command. Use help.")
        return True

def interactive(engine):
    session = Session(engine)
    print("Nihil Space Engine " + VERSION + " — type help or quit")
    while True:
        try:
            line = input("nihil> " if sys.stdin.isatty() else "")
        except EOFError:
            return 0
        try:
            if not session.command(shlex.split(line)):
                return 0
        except (CliError, OSError, ValueError, argparse.ArgumentTypeError, subprocess.TimeoutExpired) as error:
            print(f"error: {error}", file=sys.stderr)

def main(argv=None):
    args = parser().parse_args(argv)
    if args.command == "scenarios":
        print(json.dumps(SCENARIOS, sort_keys=True))
        return 0
    try:
        with tempfile.TemporaryDirectory(prefix="nihil-space-") as directory:
            engine = Engine(directory, args.compiler_root, args.engine)
            if args.command == "interactive":
                return interactive(engine)
            if args.command == "load":
                result = engine.call("run", "solar", -1, args.path, format_for(args.path, args.format))
            else:
                source = args.from_checkpoint
                horizon = args.ticks if args.ticks is not None else (-1 if source else 4)
                result = engine.call(args.command, args.scenario, horizon, source,
                                     format_for(source, args.source_format) if source else None,
                                     getattr(args, "path", None),
                                     format_for(args.path, getattr(args, "format", None)) if args.command == "save" else None,
                                     getattr(args, "force", False))
            print_summary(result)
            return 0
    except KeyboardInterrupt:
        print("error: interrupted", file=sys.stderr)
        return 130
    except (CliError, OSError, ValueError, subprocess.TimeoutExpired) as error:
        print(f"error: {error}", file=sys.stderr)
        return 1

if __name__ == "__main__":
    sys.exit(main())
