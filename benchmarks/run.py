#!/usr/bin/env python3
"""Run deterministic native workloads; measure entire child processes on Linux or macOS."""
import argparse
import json
import os
from pathlib import Path
import platform
import shutil
import statistics
import subprocess
import sys
import tempfile
import threading
import time

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "toolchain"))
import nihil_compiler  # noqa: E402
MODES = ("default", "O0")
# name: (module, function, sizes, unit, fixture)
CASES = {
    "int": ("collections", "bench_int", (100000, 1000000), "iterations", None),
    "float": ("collections", "bench_float", (100000, 1000000), "iterations", None),
    "list": ("collections", "bench_list", (10000, 100000), "items", None),
    "array": ("collections", "bench_array", (10000, 100000), "items", None),
    "map": ("collections", "bench_map", (10000, 100000), "items", None),
    "allocation": ("objects", "bench_allocate", (1000, 10000), "objects", None),
    "concrete_dispatch": ("objects", "bench_concrete", (1000, 10000), "objects", None),
    "polymorphic_dispatch": ("objects", "bench_polymorphic", (1000, 10000), "objects", None),
    "mixed_dispatch": ("objects", "bench_mixed", (1000, 10000), "objects", None),
    "native_queries": ("storage", "bench_queries", (1000, 10000), "records", None),
    "table_roundtrip": ("storage", "bench_table_roundtrip", (1000, 10000), "records", None),
    "json_roundtrip": ("storage", "bench_json", (1000, 10000), "records", None),
    "linear_lookup": ("storage", "bench_linear", (128, 1024), "records", "table"),
    "hash_cold_index": ("storage", "bench_index", (128, 1024), "records", "table"),
    "hash_warm_index": ("storage", "bench_index", (128, 1024), "records", "index"),
    "simulation": ("engine", "bench_simulation", (16, 128), "ticks", None),
    "replay": ("engine", "bench_replay", (16, 128), "ticks", None),
    "checkpoint_roundtrip": ("engine", "bench_checkpoint", (4, 32), "ticks", None),
}

def expected(name, n):
    if name in ("concrete_dispatch", "polymorphic_dispatch"):
        return 32 * n * 10
    if name == "mixed_dispatch":
        return 32 * ((n - n // 2) * 10 + (n // 2) * 3)
    if name == "native_queries":
        k = n // 2
        return k * (k + 1) + 2 * k + k
    if name in ("linear_lookup", "hash_cold_index", "hash_warm_index"):
        return sum((i * 17) % n + 1 for i in range(128))
    if name in ("simulation", "replay", "checkpoint_roundtrip"):
        if n < 4:
            raise ValueError("engine benchmarks require at least four ticks")
        return n + 11
    return n * (n + 1) // 2

def validate_output(result, checksum):
    if result.returncode or result.stderr or result.stdout != f"{checksum}\n".encode():
        raise RuntimeError(f"invalid benchmark result: exit={result.returncode}, "
                           f"expected={checksum}, stdout={result.stdout!r}, stderr={result.stderr!r}")

def compile_case(source_root, compiler, module, function, n, mode, directory):
    directory.mkdir()
    source = source_root / "benchmarks" / "entry.nihil"
    source.write_text(f'@ "workloads/{module}.nihil";\n{{ >> {function}({n}); >> "\\n"; }}\n')
    binary = directory / "workload"
    env = dict(os.environ, NIHIL_O0="1" if mode == "O0" else "0")
    start = time.perf_counter_ns()
    result = subprocess.run([str(compiler), str(source), str(binary)], cwd=directory,
                            env=env, capture_output=True, timeout=90)
    elapsed = time.perf_counter_ns() - start
    if result.returncode or not binary.is_file():
        raise RuntimeError(f"compile failed ({module}/{function}/{mode}/{n}): {result.stderr!r}")
    return binary, elapsed / 1e9

def prepare_fixture(source_root, compiler, n, mode, directory, kind):
    function = "bench_index_setup" if kind == "index" else "bench_table_write"
    binary, _ = compile_case(source_root, compiler, "storage", function, n, mode, directory)
    result = subprocess.run([str(binary)], cwd=directory, capture_output=True, timeout=90)
    validate_output(result, n)
    if not (directory / "bench.dat").is_file():
        raise RuntimeError("missing table fixture")
    if kind == "index" and not (directory / "bench.dat.nihil-idx").is_file():
        raise RuntimeError("native index was not created")
    if kind == "table" and (directory / "bench.dat.nihil-idx").exists():
        raise RuntimeError("cold fixture unexpectedly indexed")

def measured_run(binary, directory, timeout):
    """Run binary once; return its CompletedProcess and its own rusage (os.wait4, POSIX)."""
    out, err = directory / "stdout.txt", directory / "stderr.txt"
    with open(out, "wb") as stdout, open(err, "wb") as stderr:
        process = subprocess.Popen([str(binary)], cwd=directory, stdout=stdout, stderr=stderr)
        expired = threading.Event()
        timer = threading.Timer(timeout, lambda: (expired.set(), process.kill()))
        timer.start()
        try:
            _, status, usage = os.wait4(process.pid, 0)
        finally:
            timer.cancel()
    process.returncode = os.waitstatus_to_exitcode(status)
    if expired.is_set():
        raise subprocess.TimeoutExpired([str(binary)], timeout)
    result = subprocess.CompletedProcess([str(binary)], process.returncode,
                                         out.read_bytes(), err.read_bytes())
    out.unlink()
    err.unlink()
    return result, usage

def host_hardware():
    if sys.platform == "darwin":
        def sysctl(name):
            result = subprocess.run(["sysctl", "-n", name], capture_output=True, text=True)
            return result.stdout.strip() or "unknown"
        memory = sysctl("hw.memsize")
        return sysctl("machdep.cpu.brand_string"), (f"{int(memory) // 1024} kB" if memory.isdigit() else memory)
    def field(path, key):
        try:
            lines = Path(path).read_text().splitlines()
        except OSError:
            return "unknown"
        return next((line.split(":", 1)[1].strip() for line in lines if line.startswith(key)), "unknown")
    return field("/proc/cpuinfo", "model name"), field("/proc/meminfo", "MemTotal:")

def timed_sample(binary, directory, checksum, fixture=None):
    directory.mkdir()
    if fixture:
        # copy2 preserves timestamps; copy data and cache together. The index
        # may still be revalidated/rebuilt by the runtime; see methodology.
        for path in fixture.glob("bench.dat*"):
            if path.is_file() and (path.name == "bench.dat" or path.name.endswith(".nihil-idx")):
                shutil.copy2(path, directory / path.name)
    start = time.perf_counter_ns()
    result, usage = measured_run(binary, directory, 120)
    wall = (time.perf_counter_ns() - start) / 1e9
    validate_output(result, checksum)
    # ru_maxrss is in KiB on Linux and in bytes on macOS
    rss = usage.ru_maxrss // 1024 if sys.platform == "darwin" else usage.ru_maxrss
    user, system = usage.ru_utime, usage.ru_stime
    storage = {p.name: p.stat().st_size for p in directory.iterdir()
               if p.is_file() and (p.suffix == ".dat" or p.name.endswith(".nihil-idx"))}
    return {"wall_seconds": wall, "user_seconds": float(user), "system_seconds": float(system),
            "peak_rss_kib": int(rss), "checksum": checksum, "storage_bytes": storage}

def summarize(samples):
    return {key: {"min": min(values), "median": statistics.median(values), "max": max(values)}
            for key in ("wall_seconds", "user_seconds", "system_seconds", "peak_rss_kib")
            for values in [[s[key] for s in samples]]}

def git_revision(directory):
    return subprocess.check_output(["git", "-C", str(directory), "rev-parse", "HEAD"], text=True).strip()

def metadata(compiler):
    cpu, mem = host_hardware()
    return {"project_commit": git_revision(ROOT), "pinned_version": nihil_compiler.PINNED_VERSION,
            "pinned_revision": nihil_compiler.PINNED_REVISION, **compiler.metadata(),
            "platform": platform.platform(), "machine": platform.machine(), "cpu": cpu,
            "logical_cpus": os.cpu_count(), "memory_total": mem, "python": platform.python_version(),
            "process_accounting": "os.wait4 rusage of the workload process",
            "github_run_id": os.getenv("GITHUB_RUN_ID"), "github_run_attempt": os.getenv("GITHUB_RUN_ATTEMPT"),
            "runner_image": os.getenv("ImageVersion"), "utc": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())}

def execute(args):
    resolved = nihil_compiler.resolve(args.compiler_root)
    compiler = resolved.command
    report = {"schema_version": 2, "metadata": metadata(resolved),
              "settings": {"warmups": args.warmups, "repeats": args.repeats, "quick": args.quick,
                           "modes": {"default": "NIHIL_O0=0", "O0": "NIHIL_O0=1"}},
              "results": []}
    selected = args.case or list(CASES)
    with tempfile.TemporaryDirectory(prefix="nihil-bench-") as temp:
        work = Path(temp)
        source_root = work / "source"
        shutil.copytree(ROOT / "src", source_root / "src")
        shutil.copytree(ROOT / "benchmarks/workloads", source_root / "benchmarks/workloads")
        for name in selected:
            module, function, sizes, unit, fixture_kind = CASES[name]
            for n in sizes[:1] if args.quick else sizes:
                case = work / f"{name}-{n}"
                case.mkdir()
                runs = {}
                for mode in MODES:
                    binary, compile_seconds = compile_case(source_root, compiler, module, function, n, mode, case / mode)
                    fixture = None
                    if fixture_kind:
                        fixture = case / f"{mode}-fixture"
                        prepare_fixture(source_root, compiler, n, mode, fixture, fixture_kind)
                    runs[mode] = {"binary": binary, "compile_seconds": compile_seconds,
                                  "fixture": fixture, "samples": []}
                # Alternate mode order between repetitions; never run concurrently.
                for i in range(args.warmups + args.repeats):
                    for mode in MODES if i % 2 == 0 else reversed(MODES):
                        run = runs[mode]
                        sample = timed_sample(run["binary"], case / f"{mode}-sample-{i}",
                                              expected(name, n), run["fixture"])
                        if i >= args.warmups:
                            run["samples"].append(sample)
                entry = {"case": name, "size": n, "size_unit": unit, "expected_checksum": expected(name, n), "modes": {}}
                for mode, run in runs.items():
                    entry["modes"][mode] = {"compile_seconds": run["compile_seconds"],
                                             "binary_bytes": run["binary"].stat().st_size,
                                             "samples": run["samples"], "summary": summarize(run["samples"])}
                default = entry["modes"]["default"]["summary"]["wall_seconds"]["median"]
                o0 = entry["modes"]["O0"]["summary"]["wall_seconds"]["median"]
                entry["O0_over_default_wall_ratio"] = o0 / default if default > 0 else None
                report["results"].append(entry)
                print(f"PASS benchmark/{name}/{n}: default={default:.6f}s O0={o0:.6f}s", flush=True)
    args.output.parent.mkdir(parents=True, exist_ok=True)
    temporary = args.output.with_suffix(args.output.suffix + ".tmp")
    temporary.write_text(json.dumps(report, indent=2, allow_nan=False) + "\n")
    temporary.replace(args.output)
    print(f"{len(report['results'])} benchmark configurations passed; report: {args.output}", flush=True)

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--compiler-root", type=Path, default=os.getenv("NIHIL_ROOT"),
                        help="pinned source checkout or release package (default: NIHILC, NIHIL_ROOT or nihil on PATH)")
    parser.add_argument("--output", type=Path, default=ROOT / "build/benchmarks/report.json")
    parser.add_argument("--repeats", type=int, default=3)
    parser.add_argument("--warmups", type=int, default=1)
    parser.add_argument("--quick", action="store_true", help="only the smaller size of each case")
    parser.add_argument("--case", choices=CASES, action="append")
    args = parser.parse_args()
    if not 1 <= args.repeats <= 20 or not 0 <= args.warmups <= 5:
        parser.error("repeats must be 1..20 and warmups 0..5")
    if args.case and len(set(args.case)) != len(args.case):
        parser.error("duplicate case")
    execute(args)

if __name__ == "__main__":
    main()
