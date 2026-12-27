#!/bin/bash
# Offline code paths only. Read the pinned sources before executing their code.
set -eu
cd "$(dirname "$0")/../.audit"
: "${PYTHON:=python3}"
export PATH="$(dirname "$(command -v bun)"):$PATH"
rm -f probe-state.json
for dir in site base draft; do
  (cd "$dir/tools" && bun install --frozen-lockfile --ignore-scripts)
done
(cd draft/tools/validation && bun install --frozen-lockfile --ignore-scripts)
(cd draft/tools && bun run check --format json >../../validation.json) || echo "Read validation.json for draft findings"
(cd draft/tools && bun run test:outputs >../../outputs.log 2>&1) && echo passed >outputs.status || echo failed >outputs.status
if [ ! -e site/tools/.venv/bin/python ]; then
  "$PYTHON" -m venv site/tools/.venv
  site/tools/.venv/bin/python -m pip install --require-hashes -r site/tools/requirements.txt
fi
mkdir -p profiles
for role in base draft; do
  for pair in '20x A' '20x B' '20x C' 'rev5 B' 'rev5 C' 'rev5 D'; do
    bun "$role/tools/export-profile.ts" ${pair% *} ${pair#* } >"profiles/$role-${pair/ /-}.json"
  done
  build="probe-$role"
  rm -rf "$build"
  mkdir -p "$build"
  tar -C site --exclude=tools/.venv --exclude=tools/node_modules -cf - . | tar -C "$build" -xf -
  ln -s "$PWD/site/tools/.venv" "$build/tools/.venv"
  ln -s "$PWD/site/tools/node_modules" "$build/tools/node_modules"
  cp -R "$role/." "$build/tools/rules/"
  (cd "$build/tools"; bun run scripts/config.ts && bun run build && bun run check:site) >"$role-build.log" 2>&1 && echo passed >"$role-build.status" || echo failed >"$role-build.status"
  if [ "$role" = draft ] && [ "$(cat draft-build.status)" = failed ]; then
    (cd "$build/tools" && bun run scripts/build-markdown.ts) >markdown.log 2>&1 || echo 'Standalone Markdown failed'
  fi
  tail -16 "$role-build.log"
done

node ../scripts/record-probe.mjs
