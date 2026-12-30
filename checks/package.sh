#!/bin/sh
# Exercise what a consumer receives, including the executable and declarations.
set -eu
cd "$(dirname "$0")/.."
work=$(mktemp -d)
trap 'rm -rf -- "$work"' EXIT
npm pack --ignore-scripts --pack-destination "$work" --silent
cp checks/installed.mjs checks/consumer.mts "$work/"
cd "$work"
npm install --offline --no-audit --no-fund --ignore-scripts --no-save --package-lock=false ./labpaste-tsv-*.tgz
node installed.mjs
if [ "${1:-}" = "--types" ]; then
  npm exec --yes --ignore-scripts --package=typescript@5.9.3 -- tsc --strict --noEmit --module NodeNext --target ES2022 consumer.mts
fi
