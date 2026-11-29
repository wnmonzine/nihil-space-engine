#!/usr/bin/env python3
"""Build and launch the local native HTTP server; no Python request handling."""
import argparse
import os
from pathlib import Path
import subprocess
import sys
import tempfile

ROOT = Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT / "toolchain"))
import nihil_compiler

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--compiler-root", default=os.getenv("NIHIL_ROOT"))
    parser.add_argument("--engine", type=Path, help="trusted precompiled visual server")
    args = parser.parse_args()
    web = ROOT / "web"
    if not (web / "node_modules/three/build/three.module.js").is_file():
        parser.error("Install frontend dependencies: npm --prefix web install --ignore-scripts")
    try:
        with tempfile.TemporaryDirectory(prefix="nihil-visual-") as temp:
            binary = args.engine.resolve() if args.engine else Path(temp) / "visual-server"
            if not args.engine:
                compiler = nihil_compiler.resolve(args.compiler_root)
                subprocess.run([compiler.command, str(ROOT / "src/visual_server.nihil"), str(binary)],
                               cwd=temp, check=True, timeout=120)
            print("Open http://127.0.0.1:8740 (Ctrl+C to stop)", flush=True)
            return subprocess.call([str(binary)], cwd=web)
    except KeyboardInterrupt:
        return 130
    except (OSError, subprocess.SubprocessError, nihil_compiler.CompilerError) as exc:
        print(f"error: {exc}", file=sys.stderr)
        return 1

if __name__ == "__main__":
    sys.exit(main())
