#!/usr/bin/env bash
# Recompute the traversable cells from the project geometry before replaying the route.
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p tests/walk
../node_modules/.bin/esbuild bake-paths.js qa/controls.js qa/cross.js --bundle --platform=node --outdir=tests/walk --out-extension:.js=.cjs
node tests/walk/bake-paths.cjs
node tests/walk/qa/controls.cjs
node tests/walk/qa/cross.cjs
