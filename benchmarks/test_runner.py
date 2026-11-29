import subprocess
import unittest
from run import CASES, expected, summarize, validate_output

class RunnerTests(unittest.TestCase):
    def test_checksums(self):
        self.assertEqual(expected("int", 4), 10)
        self.assertEqual(expected("float", 4), 10)
        self.assertEqual(expected("native_queries", 4), 12)
        self.assertEqual(expected("mixed_dispatch", 3), 32 * 23)
        self.assertEqual(expected("simulation", 4), 15)
        self.assertEqual(expected("hash_cold_index", 128), 128 * 129 // 2)
        self.assertEqual(expected("hash_cold_index", 128), expected("linear_lookup", 128))
        for name, (_, _, sizes, _, _) in CASES.items():
            for n in sizes:
                self.assertGreater(expected(name, n), 0)

    def test_invalid_output(self):
        validate_output(subprocess.CompletedProcess([], 0, b"10\n", b""), 10)
        for result in (subprocess.CompletedProcess([], 1, b"10\n", b""),
                       subprocess.CompletedProcess([], 0, b"9\n", b""),
                       subprocess.CompletedProcess([], 0, b"10\n", b"error")):
            with self.assertRaises(RuntimeError):
                validate_output(result, 10)

    def test_summary(self):
        samples = [{"wall_seconds": n, "user_seconds": n, "system_seconds": n, "peak_rss_kib": n}
                   for n in (3, 1, 2)]
        self.assertEqual(summarize(samples)["wall_seconds"], {"min": 1, "median": 2, "max": 3})

if __name__ == "__main__":
    unittest.main()
