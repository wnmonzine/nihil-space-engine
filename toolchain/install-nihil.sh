#!/bin/sh
# Install the pinned Nihil release package for this platform into DIR (default: .nihil-toolchain)
# and verify it against toolchain/nihil-packages.sha256. Prints the compiler root; then use
#   NIHIL_ROOT=<printed path> nihil run tests/run.nihil      (or <printed path>/bin/nihil directly)
# Supported: Linux x86_64, Linux arm64, macOS arm64 (Apple Silicon).
set -eu

here=$(cd "$(dirname "$0")" && pwd)
version=$(cat "$here/nihil-version.txt")
dest=${1:-"$here/../.nihil-toolchain"}

case "$(uname -s)-$(uname -m)" in
    Linux-x86_64)               platform=linux-x86_64 ;;
    Linux-aarch64|Linux-arm64)  platform=linux-arm64 ;;
    Darwin-arm64)               platform=macos-arm64 ;;
    *) echo "install-nihil: no Nihil $version package for $(uname -s) $(uname -m)" >&2; exit 1 ;;
esac

package="nihil-$platform.tar.gz"
expected=$(awk -v p="$package" '$2 == p { print $1 }' "$here/nihil-packages.sha256")
[ -n "$expected" ] || { echo "install-nihil: $package is not pinned" >&2; exit 1; }

mkdir -p "$dest"
dest=$(cd "$dest" && pwd)
root="$dest/nihil-$version"
if [ ! -x "$root/bin/nihil" ]; then
    download="$dest/$package"
    curl -fsSL --retry 3 -o "$download" \
        "https://github.com/nihillang/nihil/releases/download/v$version/$package"
    if command -v sha256sum >/dev/null 2>&1; then
        actual=$(sha256sum "$download" | awk '{ print $1 }')
    else
        actual=$(shasum -a 256 "$download" | awk '{ print $1 }')
    fi
    if [ "$actual" != "$expected" ]; then
        rm -f "$download"
        echo "install-nihil: checksum mismatch for $package" >&2
        exit 1
    fi
    tar -xzf "$download" -C "$dest"
    rm -f "$download"
fi

[ "$("$root/bin/nihil" version)" = "nihil $version" ] || { echo "install-nihil: unexpected version" >&2; exit 1; }
echo "$root"
