#!/usr/bin/env bash
# bootstrap.sh — install knip into this tools dir so the dead-code detector can run.
#
# This tooling ships IN the wiki repo (tools/deadcode/). The Night Watch clones
# the wiki fresh every run, so the detector travels with the instructions and
# needs no cross-node file transfer. knip is not committed (node_modules is
# gitignored); this script installs it on first use.
#
# Usage (from the freshly cloned wiki):
#   bash tools/deadcode/bootstrap.sh
#   node tools/deadcode/check-deadcode.mjs --repo <astryx-checkout> --reporter json
set -euo pipefail
TOOLS="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
if [ ! -x "$TOOLS/node_modules/.bin/knip" ]; then
  echo "[bootstrap] installing knip into $TOOLS ..."
  ( cd "$TOOLS" && npm install --no-audit --no-fund --silent )
fi
echo "[bootstrap] ready: $TOOLS"
