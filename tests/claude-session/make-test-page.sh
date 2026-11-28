#!/bin/sh
# Make a local test copy of horse-turns.html for the Claude-session tests:
# three.js from a local node_modules instead of the CDN, plus test hooks on window.horse
# (hairU, upd = updateHorse). Serves it on http://localhost:8765/index.html
#   npm i --prefix /tmp three@0.170.0 playwright-core
set -e
mkdir -p /tmp/t && ln -sfn /tmp/node_modules /tmp/t/node_modules
sed 's#https://cdn.jsdelivr.net/npm/three@0.170.0/#/node_modules/three/#g; s#window.horse = {#window.horse = { hairU, upd: updateHorse,#' \
  "$(dirname "$0")/../../horse-turns.html" > /tmp/t/index.html
cd /tmp/t && python3 -m http.server 8765
