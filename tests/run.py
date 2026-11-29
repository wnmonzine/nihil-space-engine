#!/usr/bin/env python3
"""Compile each probe separately; run only positive probes."""
import os
from pathlib import Path
import re
import subprocess
import sys
import tempfile

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "toolchain"))
import nihil_compiler  # noqa: E402
COMPILER = nihil_compiler.resolve(os.getenv("NIHIL_ROOT")).command
POSITIVE = {
    "examples/oop_smoke.nihil": "oop_smoke",
    "tests/positive/abstraction.nihil": "abstraction",
    "tests/positive/encapsulation.nihil": "encapsulation",
    "tests/positive/inheritance.nihil": "inheritance",
    "tests/positive/polymorphism.nihil": "polymorphism",
    "tests/positive/composition.nihil": "composition",
    "src/main.nihil": "domain_demo",
    "tests/positive/domain_resources.nihil": "domain_resources",
    "tests/positive/domain_lifecycle.nihil": "domain_lifecycle",
    "tests/positive/domain_dispatch.nihil": "domain_dispatch",
    "src/universe.nihil": "universe_demo",
    "tests/positive/universe_geometry.nihil": "universe_geometry",
    "tests/positive/universe_catalog.nihil": "universe_catalog",
    "tests/positive/universe_queries.nihil": "universe_queries",
    "tests/positive/universe_lifecycle.nihil": "universe_lifecycle",
    "tests/positive/universe_dispatch.nihil": "universe_dispatch",
    "src/vehicles.nihil": "vehicle_demo",
    "tests/positive/vehicle_propulsion.nihil": "vehicle_propulsion",
    "tests/positive/vehicle_states.nihil": "vehicle_states",
    "tests/positive/vehicle_transfers.nihil": "vehicle_transfers",
    "tests/positive/vehicle_sensors.nihil": "vehicle_sensors",
    "tests/positive/vehicle_factories.nihil": "vehicle_factories",
    "tests/positive/vehicle_strategy_dispatch.nihil": "vehicle_strategy_dispatch",
    "src/simulation.nihil": "simulation_demo",
    "tests/positive/simulation_queue.nihil": "simulation_queue",
    "tests/positive/simulation_ticks.nihil": "simulation_ticks",
    "tests/positive/simulation_replay.nihil": "simulation_replay",
    "tests/positive/simulation_missions.nihil": "simulation_missions",
    "tests/positive/simulation_transfer.nihil": "simulation_transfer",
    "src/persistence.nihil": "persistence_demo",
    "tests/positive/persistence_roundtrip.nihil": "persistence_roundtrip",
    "tests/positive/persistence_restore.nihil": "persistence_restore",
    "tests/positive/persistence_integrity.nihil": "persistence_integrity",
    "tests/positive/persistence_recovery.nihil": "persistence_recovery",
    "tests/positive/persistence_index.nihil": "persistence_index",
    "tests/positive/persistence_transfer_codec.nihil": "persistence_transfer_codec",
    "src/advanced.nihil": "advanced_demo",
    "tests/positive/architecture_builder.nihil": "architecture_builder",
    "tests/positive/architecture_factory.nihil": "architecture_factory",
    "tests/positive/architecture_composite.nihil": "architecture_composite",
    "tests/positive/architecture_specs.nihil": "architecture_specs",
    "tests/positive/architecture_decorator.nihil": "architecture_decorator",
    "tests/positive/architecture_memento.nihil": "architecture_memento",
    "tests/positive/cli_service.nihil": "cli_service",
    "tests/positive/cli_request.nihil": "cli_request",
}
# Require relevant semantic diagnostics, not merely a failing compiler process.
NEGATIVE = {
    "private_read": r"private",
    "private_write": r"private",
    "child_private": r"private",
    "abstract_instance": r"abstract",
    "abstract_child": r"abstract",
    "override_parameter": r"replac|overrid|parameter|signature",
    "override_return": r"replac|overrid|return|signature",
    "parent_assignment": r"type|assign|model|cannot receive",
    "domain_private_energy": r"private",
    "domain_private_owner": r"private",
    "domain_abstract_entity": r"abstract",
    "domain_abstract_component": r"abstract",
    "universe_abstract": r"abstract",
    "universe_private_mass": r"private",
    "universe_private_position": r"private",
    "vehicle_abstract_strategy": r"abstract",
    "vehicle_abstract_state": r"abstract",
    "vehicle_private_navigation": r"private",
    "simulation_abstract_command": r"abstract",
    "simulation_abstract_observer": r"abstract",
    "simulation_private_clock": r"private",
    "simulation_private_command": r"private",
    "persistence_abstract_repository": r"abstract",
    "architecture_abstract_factory": r"abstract",
    "architecture_abstract_spec": r"abstract",
    "architecture_abstract_node": r"abstract",
    "architecture_private_memento": r"private",
}

def invoke(args, cwd):
    return subprocess.run(args, cwd=cwd, capture_output=True, timeout=90)

def main():
    failures = []
    with tempfile.TemporaryDirectory(prefix="nihil-oop-") as directory:
        work = Path(directory)
        print("Compiler:", COMPILER, "NIHIL_O0:", os.getenv("NIHIL_O0", "0"), flush=True)
        for path, name in POSITIVE.items():
            try:
                binary = work / name
                result = invoke([COMPILER, str(ROOT / path), str(binary)], work)
                if result.returncode or not binary.is_file():
                    raise AssertionError(f"compile failed ({result.returncode}): {result.stderr!r}")
                result = invoke([str(binary)], work)
                expected = (ROOT / "tests" / "expected" / f"{name}.txt").read_bytes()
                if result.returncode or result.stdout != expected or result.stderr:
                    raise AssertionError(f"exit={result.returncode}; expected={expected!r}; stdout={result.stdout!r}; stderr={result.stderr!r}")
                print(f"PASS positive/{name}", flush=True)
            except (OSError, subprocess.TimeoutExpired, AssertionError) as error:
                failures.append(f"positive/{name}: {error}")
        for name, pattern in NEGATIVE.items():
            try:
                binary = work / ("negative_" + name)
                source = ROOT / "tests" / "negative" / f"{name}.nihil"
                result = invoke([COMPILER, str(source), str(binary)], work)
                diagnostic = result.stderr.decode(errors="replace")
                if not (0 < result.returncode < 126) or binary.exists() or not re.search(pattern, diagnostic, re.I):
                    raise AssertionError(f"unexpected rejection: exit={result.returncode}; stderr={diagnostic!r}")
                print(f"PASS negative/{name}: {diagnostic.strip()}", flush=True)
            except (OSError, subprocess.TimeoutExpired, AssertionError) as error:
                failures.append(f"negative/{name}: {error}")
    for failure in failures:
        print("FAIL", failure, file=sys.stderr)
    count = len(POSITIVE) + len(NEGATIVE)
    print(f"{count - len(failures)}/{count} probes passed")
    return bool(failures)

if __name__ == "__main__":
    sys.exit(main())
