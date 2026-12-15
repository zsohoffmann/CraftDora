#!/bin/bash
# CraftDora Studio for macOS – builds CraftDora.app (universal: Apple silicon + Intel) and a DMG.
# © 2026 Zsolt Hoffmann – zsolthoffmann.com. Licensed under the GNU GPL v3 (see LICENSE).
# Usage (on a Mac with the Xcode Command Line Tools):  bash desktop/macos/build.sh
# Output: desktop/macos/build/CraftDora.app and desktop/macos/build/CraftDora-mac.dmg
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
ROOT="$(cd "$HERE/../.." && pwd)"
VERSION="${CRAFTDORA_VERSION:-2.0}"
OUT="$HERE/build"
APP="$OUT/CraftDora.app"

echo "▸ Building the web studio…"
python3 "$ROOT/web/build.py"

rm -rf "$OUT"
mkdir -p "$APP/Contents/MacOS" "$APP/Contents/Resources"

echo "▸ Compiling (arm64 + x86_64)…"
SDK="$(xcrun --show-sdk-path --sdk macosx)"
for arch in arm64 x86_64; do
  xcrun swiftc -O -parse-as-library -target "$arch-apple-macos12.0" -sdk "$SDK" \
    -o "$OUT/CraftDora-$arch" "$HERE/CraftDoraStudio.swift"
done
lipo -create "$OUT/CraftDora-arm64" "$OUT/CraftDora-x86_64" -output "$APP/Contents/MacOS/CraftDora"
rm "$OUT/CraftDora-arm64" "$OUT/CraftDora-x86_64"

echo "▸ Resources…"
cp "$ROOT/docs/index.html" "$APP/Contents/Resources/index.html"
if ! iconutil -c icns "$ROOT/icon/AppIcon.iconset" -o "$APP/Contents/Resources/AppIcon.icns" 2>/dev/null; then
  cp "$ROOT/icon/AppIcon.icns" "$APP/Contents/Resources/AppIcon.icns"
fi
cp "$ROOT/LICENSE" "$ROOT/THIRD_PARTY_NOTICES.txt" "$APP/Contents/Resources/"
for lang in en hu; do
  mkdir -p "$APP/Contents/Resources/$lang.lproj"
  printf '/* CraftDora */\n' > "$APP/Contents/Resources/$lang.lproj/Localizable.strings"
done

cat > "$APP/Contents/Info.plist" <<PLIST
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>CFBundleExecutable</key><string>CraftDora</string>
  <key>CFBundleIdentifier</key><string>com.zsolthoffmann.craftdora.studio</string>
  <key>CFBundleName</key><string>CraftDora</string>
  <key>CFBundleDisplayName</key><string>CraftDora</string>
  <key>CFBundlePackageType</key><string>APPL</string>
  <key>CFBundleShortVersionString</key><string>$VERSION</string>
  <key>CFBundleVersion</key><string>$VERSION</string>
  <key>CFBundleDevelopmentRegion</key><string>en</string>
  <key>CFBundleLocalizations</key>
  <array><string>en</string><string>hu</string></array>
  <key>NSHumanReadableCopyright</key><string>© 2026 Zsolt Hoffmann · zsolthoffmann.com</string>
  <key>LSMinimumSystemVersion</key><string>12.0</string>
  <key>LSApplicationCategoryType</key><string>public.app-category.graphics-design</string>
  <key>NSHighResolutionCapable</key><true/>
  <key>NSPrincipalClass</key><string>NSApplication</string>
  <key>CFBundleIconFile</key><string>AppIcon</string>
</dict>
</plist>
PLIST

echo "▸ Signing (ad hoc)…"
codesign --force --deep --sign - "$APP"

echo "▸ Creating the DMG…"
STAGE="$OUT/dmg"
mkdir -p "$STAGE"
cp -R "$APP" "$STAGE/"
ln -s /Applications "$STAGE/Applications"
hdiutil create -volname "CraftDora" -srcfolder "$STAGE" -ov -format UDZO "$OUT/CraftDora-mac.dmg" >/dev/null
rm -rf "$STAGE"
echo "✓ Done: $OUT/CraftDora-mac.dmg"
