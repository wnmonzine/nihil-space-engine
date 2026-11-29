"""Real native HTTP server integration; no mock world or Python HTTP backend."""
import http.client
import json
import socket
import os
from pathlib import Path
import subprocess
import sys
import tempfile
import time
import unittest

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "toolchain"))
import nihil_compiler

class VisualHTTP(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.temp = tempfile.TemporaryDirectory(prefix="nihil-http-")
        cls.addClassCleanup(cls.temp.cleanup)
        cls.binary = Path(cls.temp.name) / "server"
        compiler = nihil_compiler.resolve(os.getenv("NIHIL_ROOT")).command
        subprocess.run([compiler, str(ROOT / "src/visual_server.nihil"), str(cls.binary)],
                       cwd=cls.temp.name, check=True, timeout=120)
        cls.log = open(Path(cls.temp.name) / "server.log", "w+")
        cls.addClassCleanup(cls.log.close)
        # a free port, so the test never reaches another local server (8740 may be taken)
        with socket.socket() as probe:
            probe.bind(("127.0.0.1", 0))
            cls.port = probe.getsockname()[1]
        cls.proc = subprocess.Popen([str(cls.binary), "--port", str(cls.port)], cwd=ROOT,
                                    stdout=cls.log, stderr=cls.log)
        cls.addClassCleanup(cls.stop)
        for _ in range(100):
            if cls.proc.poll() is not None:
                break
            try:
                status, body, _ = cls.request("GET", "/health")
                if status == 200 and json.loads(body).get("service") == "nihil-space-engine-visual" \
                        and cls.proc.poll() is None:
                    return
            except (OSError, ValueError):
                pass
            time.sleep(.05)
        cls.log.seek(0)
        raise RuntimeError("Native server failed to start: " + cls.log.read())

    @classmethod
    def stop(cls):
        if cls.proc.poll() is None:
            cls.proc.terminate()
            try:
                cls.proc.wait(timeout=5)
            except subprocess.TimeoutExpired:
                cls.proc.kill()
                cls.proc.wait()

    @classmethod
    def request(cls, method, path, payload=None, headers=None):
        conn = http.client.HTTPConnection("127.0.0.1", cls.port, timeout=20)
        try:
            conn.request(method, path, body=payload, headers=headers or {})
            response = conn.getresponse()
            return response.status, response.read(), dict(response.getheaders())
        finally:
            conn.close()

    def world(self, scenario="solar", tick=4, protocol=1):
        status, raw, _ = self.request("POST", "/api/world",
            json.dumps(dict(protocol=protocol, scenario=scenario, tick=tick)),
            {"Content-Type": "application/json"})
        return status, json.loads(raw)

    def test_solar(self):
        status, obj = self.world()
        self.assertEqual(status, 200)
        self.assertEqual(obj["schema_version"], 1)
        self.assertEqual((obj["summary"]["tick"], len(obj["bodies"]), len(obj["vehicles"]), len(obj["events"])), (4, 10, 2, 8))
        self.assertEqual([m["completed_tick"] for m in obj["missions"]], [2, 2])
        t = obj["telemetry"][0]
        self.assertEqual((t["vehicle"], t["energy_j"], t["battery_j"], t["fuel_g"]), (1, 90, 17, 19))
        self.assertEqual(t["x_km"], 149600001.0)
        earth = next(b for b in obj["bodies"] if b["name"] == "Earth")
        self.assertEqual(earth["id"], 103)
        self.assertAlmostEqual(earth["radius_km"], 6371.0084)
        self.assertEqual(obj, self.world()[1])

    def test_aster_and_reset(self):
        status, obj = self.world("aster", 2)
        self.assertEqual(status, 200)
        self.assertEqual((len(obj["bodies"]), len(obj["events"]), obj["summary"]["missions"]), (3, 5, 2))
        initial = self.world("solar", 0)[1]
        self.assertEqual((initial["summary"]["tick"], len(initial["events"]), initial["summary"]["missions"]), (0, 0, 0))
        self.assertEqual(initial["telemetry"][0]["energy_j"], 100)

    def test_invalid_requests_and_recovery(self):
        for scenario, tick, protocol in [("invalid", 0, 1), ("solar", -1, 1), ("solar", 1001, 1), ("solar", 0, 2)]:
            self.assertEqual(self.world(scenario, tick, protocol)[0], 400)
        self.assertEqual(self.request("POST", "/api/world", "[{", {"Content-Type":"application/json"})[0], 400)
        self.assertEqual(self.request("GET", "/api/world")[0], 405)
        self.assertEqual(self.world()[0], 200)

    def test_options(self):
        for args, code in ([["--port"], 2], [["--port", "0"], 2], [["--port", "x"], 2], [["--bogus", "1"], 2],
                           [["--root", "/nonexistent"], 2], [["--port", str(self.port)], 1]):
            result = subprocess.run([str(self.binary), *args], cwd=ROOT, capture_output=True, timeout=20)
            self.assertEqual(result.returncode, code, (args, result))
            self.assertIn(b"visual_server:", result.stderr)

    def test_origin_uses_actual_port(self):
        own = f"http://127.0.0.1:{self.port}"
        self.assertEqual(self.request("GET", "/health", headers={"Origin": own})[0], 200)
        other = 8740 if self.port != 8740 else 8741
        self.assertEqual(self.request("GET", "/health", headers={"Origin": f"http://127.0.0.1:{other}"})[0], 403)

    def test_local_only_and_routes(self):
        self.assertEqual(self.request("GET", "/health", headers={"Host":"evil.example"})[0], 403)
        self.assertEqual(self.request("GET", "/health", headers={"Origin":"https://evil.example"})[0], 403)
        self.assertEqual(self.request("GET", "/health", headers={"Upgrade":"websocket"})[0], 400)
        self.assertEqual(self.request("GET", "/../AGENTS.md")[0], 404)
        self.assertEqual(self.request("GET", "/%2e%2e/AGENTS.md")[0], 404)
        status, body, headers = self.request("GET", "/")
        self.assertEqual(status, 200)
        self.assertIn(b"MISSION CONTROL", body)
        self.assertNotIn("access-control-allow-origin", {k.lower():v for k,v in headers.items()})
        self.assertEqual(self.request("GET", "/app.js")[0], 200)
        self.assertEqual(self.request("GET", "/style.css")[0], 200)
        status, body, _ = self.request("GET", "/vendor/three.module.js")
        self.assertEqual(status, 200)
        self.assertIn(b"REVISION = '170'", body)
        self.assertEqual(self.request("GET", "/vendor/OrbitControls.js")[0], 200)
        self.assertEqual(self.request("GET", "/vendor/three.core.js")[0], 404)

if __name__ == "__main__":
    unittest.main(verbosity=2)
