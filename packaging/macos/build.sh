#!/usr/bin/env bash
set -euo pipefail

here="$(cd "$(dirname "$0")" && pwd)"
package="$(cd "$here/../.." && pwd)"
out="${1:?usage: build.sh OUTPUT_FOLDER [ENTRY]}"
entry="${2:-shunt.main}"
blood="${BLOOD:-blood}"

[ "$(uname -s)" = Darwin ] || { echo "Shunt.app is built on macOS only" >&2; exit 1; }

mkdir -p "$out"
out="$(cd "$out" && pwd)"
app="$out/Shunt.app"
contents="$app/Contents"
icons="$out/shunt.iconset"
mkdir -p "$contents/MacOS" "$contents/Resources" "$icons"

(cd "$package" && "$blood" build "$entry" --release -o "$contents/MacOS/shunt")

from="$package/packaging/linux/icons"
cp "$from/16.png" "$icons/icon_16x16.png"
cp "$from/32.png" "$icons/icon_16x16@2x.png"
cp "$from/32.png" "$icons/icon_32x32.png"
cp "$from/64.png" "$icons/icon_32x32@2x.png"
cp "$from/128.png" "$icons/icon_128x128.png"
cp "$from/256.png" "$icons/icon_128x128@2x.png"
cp "$from/256.png" "$icons/icon_256x256.png"
iconutil --convert icns --output "$contents/Resources/shunt.icns" "$icons"

cp "$here/Info.plist" "$contents/Info.plist"
plutil -lint "$contents/Info.plist"
codesign --force --sign - "$app"
codesign --verify --strict "$app"
echo "built $app"
