"""Locate the pinned Nihil compiler on Linux or macOS.

Resolution order:
  1. NIHILC: an explicit compiler command taking SOURCE OUTPUT (e.g. nihilc1.sh or nihil).
  2. A compiler root (--compiler-root / NIHIL_ROOT): either a source checkout of the pinned
     revision with build/nihilc1 (Linux x86_64), or an unpacked release package with bin/nihil.
  3. `nihil` on PATH (the official installer or Homebrew).
Packaged compilers report their version; it must match toolchain/nihil-version.txt when strict.
"""
import hashlib
import os
from pathlib import Path
import shutil
import subprocess

TOOLCHAIN = Path(__file__).resolve().parent
PINNED_VERSION = (TOOLCHAIN / "nihil-version.txt").read_text().strip()
PINNED_REVISION = (TOOLCHAIN / "nihil-revision.txt").read_text().strip()

class CompilerError(Exception):
    pass

class Compiler:
    def __init__(self, command, kind, version=None, revision=None, binary=None):
        self.command = str(command)   # invoked as [command, SOURCE, OUTPUT]
        self.kind = kind              # "source-checkout", "package" or "explicit"
        self.version = version
        self.revision = revision
        self.binary = binary          # the compiler executable that is hashed for reports

    def sha256(self):
        if not self.binary or not Path(self.binary).is_file():
            return None
        return hashlib.sha256(Path(self.binary).read_bytes()).hexdigest()

    def metadata(self):
        return {"compiler_kind": self.kind, "compiler_command": self.command,
                "compiler_version": self.version, "compiler_revision": self.revision,
                "compiler_sha256": self.sha256()}

def _package_version(nihil):
    result = subprocess.run([str(nihil), "version"], capture_output=True, text=True, timeout=15)
    words = result.stdout.split()
    if result.returncode or len(words) != 2 or words[0] != "nihil":
        raise CompilerError(f"{nihil} did not report a Nihil version.")
    return words[1]

def _package(nihil, strict):
    nihil = Path(nihil).resolve()
    version = _package_version(nihil)
    if strict and version != PINNED_VERSION:
        raise CompilerError(f"Nihil {version} found at {nihil}; this project pins {PINNED_VERSION} "
                            "(toolchain/nihil-version.txt). Set NIHILC to override.")
    native = nihil.parent.parent / "libexec/nihil/nihilc1-native"
    return Compiler(nihil, "package", version=version, binary=native if native.is_file() else nihil)

def _checkout(root):
    result = subprocess.run(["git", "-C", str(root), "rev-parse", "HEAD"],
                            capture_output=True, text=True, timeout=15)
    if result.returncode or result.stdout.strip() != PINNED_REVISION:
        raise CompilerError("Compiler source revision does not match toolchain/nihil-revision.txt.")
    if not (root / "build/nihilc1").is_file():
        raise CompilerError("Build the pinned compiler first (make build/nihilc1).")
    return Compiler(root / "nihilc1.sh", "source-checkout", revision=PINNED_REVISION,
                    binary=root / "build/nihilc1")

def resolve(compiler_root=None, strict=True):
    explicit = os.environ.get("NIHILC")
    if explicit:
        path = shutil.which(explicit) or explicit
        if Path(path).name == "nihil":                     # a packaged driver: record what it is
            compiler = _package(path, strict=False)
            compiler.kind = "explicit"
            return compiler
        return Compiler(path, "explicit", binary=path)
    if compiler_root:
        root = Path(compiler_root).resolve()
        if (root / "bin/nihil").is_file():
            return _package(root / "bin/nihil", strict)
        if (root / "nihilc1.sh").is_file():
            return _checkout(root)
        raise CompilerError(f"{root} is neither a Nihil source checkout nor a release package.")
    found = shutil.which("nihil")
    if found:
        return _package(found, strict)
    raise CompilerError("Nihil compiler not found: install Nihil " + PINNED_VERSION +
                        " (https://nihil-lang.dev), or set NIHIL_ROOT or NIHILC.")
