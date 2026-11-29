"""Black-box CLI integration against the actual pinned Nihil executable."""
import json
import os
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "toolchain"))
import nihil_compiler  # noqa: E402
CLI = ROOT / "space_engine.py"

class Integration(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.temp = tempfile.TemporaryDirectory(prefix="nihil-cli-tests-")
        cls.addClassCleanup(cls.temp.cleanup)
        cls.work = Path(cls.temp.name)
        cls.binary = cls.work / "engine"
        compiler = nihil_compiler.resolve(os.getenv("NIHIL_ROOT")).command
        result = subprocess.run([compiler, str(ROOT / "src/cli.nihil"), str(cls.binary)],
                                cwd=cls.work, capture_output=True, timeout=90)
        if result.returncode or not cls.binary.is_file():
            raise RuntimeError(f"native CLI compile failed: {result.stderr!r}")

    def setUp(self):
        self.directory = tempfile.TemporaryDirectory(dir=self.work)
        self.addCleanup(self.directory.cleanup)
        self.cwd = Path(self.directory.name)

    def invoke(self, *args, stdin=None, code=0):
        result = subprocess.run([sys.executable, str(CLI), "--engine", str(self.binary), *args],
                                cwd=self.cwd, text=True, input=stdin, capture_output=True, timeout=150)
        self.assertEqual(result.returncode, code, result)
        if code == 0 and args[0] != "interactive":
            self.assertEqual(result.stderr, "")
        return result

    def summary(self, *args):
        value = json.loads(self.invoke(*args).stdout)
        self.assertTrue(value["ok"])
        return value

    def test_discovery(self):
        self.assertEqual(self.invoke("--version").stdout.strip(), "1.0.0")
        self.assertIn("interactive", self.invoke("--help").stdout)
        self.assertEqual(set(json.loads(self.invoke("scenarios").stdout)), {"solar", "aster"})

    def test_solar_and_aster(self):
        solar = self.summary("run", "--ticks", "4")
        self.assertEqual((solar["tick"], solar["vehicles"], solar["bodies"], solar["missions"], solar["events"]), (4, 2, 10, 2, 8))
        aster = self.summary("run", "--scenario", "aster", "--ticks", "2")
        self.assertEqual((aster["tick"], aster["vehicles"], aster["bodies"], aster["missions"], aster["events"]), (2, 2, 3, 2, 5))
        self.assertEqual(self.summary("run", "--ticks", "4"), solar)

    def test_checkpoints_resume_both_formats(self):
        expected = self.summary("run", "--ticks", "4")
        for suffix in ("dat", "json"):
            path = f"save.{suffix}"
            saved = self.summary("save", path, "--ticks", "1")
            self.assertEqual(self.summary("load", path), saved)
            self.assertEqual(self.summary("run", "--from-checkpoint", path, "--ticks", "4"), expected)
            other = f"continued.{suffix}"
            self.assertEqual(self.summary("save", other, "--from-checkpoint", path, "--ticks", "4"), expected)
            self.assertEqual(self.summary("load", other), expected)

    def test_telemetry(self):
        self.summary("telemetry", "telemetry.json", "--ticks", "4")
        obj = json.loads((self.cwd / "telemetry.json").read_text())
        self.assertEqual((obj["schema_version"], obj["scenario"], obj["world_tick"]), (1, "solar", 4))
        self.assertEqual(len(obj["vehicles"]), 2)
        v = obj["vehicles"][0]
        self.assertEqual((v["vehicle"], v["energy_j"], v["battery_j"], v["fuel_g"], v["mode"]), (1, 90, 17, 19, "idle"))
        self.assertEqual(v["x_km"], 149600001.0)
        self.summary("telemetry", "aster.json", "--scenario", "aster", "--ticks", "2")
        self.assertEqual(json.loads((self.cwd / "aster.json").read_text())["scenario"], "aster")

    def test_invalid_input_and_recovery(self):
        self.invoke("run", "--ticks", "-1", code=2)
        self.invoke("run", "--ticks", "1001", code=2)
        self.invoke("run", "--scenario", "unknown", code=2)
        self.invoke("save", "bad.dat", "--scenario", "aster", code=1)
        self.assertFalse((self.cwd / "bad.dat").exists())
        self.invoke("load", "missing.dat", code=1)
        (self.cwd / "invalid.json").write_text("[{")
        self.invoke("load", "invalid.json", code=1)
        self.summary("save", "good.dat", "--ticks", "2")
        self.invoke("run", "--from-checkpoint", "good.dat", "--ticks", "1", code=1)
        self.assertEqual(self.summary("load", "good.dat")["tick"], 2)

    def test_overwrite_protection(self):
        target = self.cwd / "out.json"
        target.write_text("keep")
        self.invoke("save", str(target), code=1)
        self.assertEqual(target.read_text(), "keep")
        self.invoke("telemetry", str(target), code=1)
        self.assertEqual(target.read_text(), "keep")
        self.summary("save", str(target), "--ticks", "2", "--force")
        self.assertEqual(self.summary("load", str(target))["tick"], 2)
        self.invoke("save", str(target), "--from-checkpoint", str(target), "--force", code=1)
        self.assertEqual(self.summary("load", str(target))["tick"], 2)

    def test_interactive(self):
        result = self.invoke("interactive", stdin="help\nuse solar\nstep 1\nsave session.dat\nstep 3\nload session.dat\nload missing.dat\nstatus\nstep 3\ntelemetry 'with spaces.json'\nuse aster\nstep 2\nquit\n")
        rows = [json.loads(line) for line in result.stdout.splitlines() if line.startswith("{")]
        self.assertEqual([x["tick"] for x in rows], [0, 1, 1, 4, 1, 1, 4, 4, 0, 2])
        self.assertIn("error:", result.stderr)
        self.assertEqual(rows[-1]["scenario"], "aster")
        self.assertEqual(json.loads((self.cwd / "with spaces.json").read_text())["world_tick"], 4)

    def test_native_protocol_error(self):
        (self.cwd / "request.json").write_text("[{")
        result = subprocess.run([str(self.binary)], cwd=self.cwd, capture_output=True, text=True, timeout=90)
        self.assertEqual(result.returncode, 0, result)
        self.assertEqual(result.stderr, "")
        self.assertEqual(json.loads(result.stdout)["error"], "native_error")
        (self.cwd / "request.json").write_text('{"protocol": 99}')
        result = subprocess.run([str(self.binary)], cwd=self.cwd, capture_output=True, text=True, timeout=90)
        self.assertEqual(result.returncode, 0, result)
        self.assertEqual(json.loads(result.stdout)["error"], "invalid_request")

if __name__ == "__main__":
    unittest.main(verbosity=2)
