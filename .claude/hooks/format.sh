#!/usr/bin/env bash
# PostToolUse(Edit|Write|MultiEdit): auto-format the edited file with Biome.
# Craft harness: live computational sensor. Never blocks; best-effort.
set -euo pipefail

input="$(cat)"
file="$(printf '%s' "$input" | node -e 'const fs=require("fs");try{const j=JSON.parse(fs.readFileSync(0,"utf8"));process.stdout.write(String((j.tool_input&&j.tool_input.file_path)||""))}catch{process.stdout.write("")}')"
[ -n "$file" ] || exit 0

case "$file" in
  *.ts|*.tsx|*.js|*.jsx|*.mjs|*.cjs|*.json|*.jsonc|*.css) ;;
  *) exit 0 ;;
esac
[ -f "$file" ] || exit 0

root="${CLAUDE_PROJECT_DIR:-$(pwd)}"
biome="$root/node_modules/.bin/biome"
if [ -x "$biome" ]; then
  "$biome" check --write --no-errors-on-unmatched --files-ignore-unknown=true "$file" >/dev/null 2>&1 || true
fi
exit 0
