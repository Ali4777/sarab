#!/usr/bin/env bash
# Sarab build — creates two packages in dist/:
#   Sarab-vX.Y.Z.zip                      → for GitHub / manual install (folder "Sarab" inside)
#   Sarab-vX.Y.Z-chrome-web-store.zip     → for the Chrome Web Store (manifest.json at the zip root)
set -euo pipefail
cd "$(dirname "$0")/.."
V=$(node -p "require('./manifest.json').version")
FILES="manifest.json background.js i18n.js lib content stubs rules popup dashboard blocked icons _locales LICENSE README.md"
rm -rf dist && mkdir -p dist/Sarab
cp -r $FILES dist/Sarab/
rm -f dist/Sarab/icons/1024.png
rm -rf dist/Sarab/icons/source
(cd dist && zip -qr "Sarab-v$V.zip" Sarab)
(cd dist/Sarab && zip -qr "../Sarab-v$V-chrome-web-store.zip" .)
echo "Built dist/Sarab-v$V.zip and dist/Sarab-v$V-chrome-web-store.zip"
