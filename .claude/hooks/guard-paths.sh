#!/usr/bin/env bash
# PreToolUse(Edit|Write|MultiEdit): block edits to generated or sensitive files.
# Craft harness guardrail. Exit 2 = block + tell Claude why.
set -euo pipefail

input="$(cat)"
file="$(printf '%s' "$input" | node -e 'const fs=require("fs");try{const j=JSON.parse(fs.readFileSync(0,"utf8"));process.stdout.write(String((j.tool_input&&j.tool_input.file_path)||""))}catch{process.stdout.write("")}')"
[ -n "$file" ] || exit 0

base="$(basename "$file")"
[ "$base" = ".env.example" ] && exit 0   # template is safe to edit

deny() { echo "BLOCKED: $1" >&2; exit 2; }

case "$file" in
  */migrations/*) deny "'$file' is a generated Payload migration. Create one with: pnpm --filter www payload:migrate:create <name>, do not hand-edit." ;;
  *payload-types.ts) deny "'$file' is generated. Regenerate with: pnpm --filter www payload:generate, do not hand-edit." ;;
  *secret*.yaml|*secret*.yml|*Secret*.yaml|*Secret*.yml) deny "'$file' looks like a Kubernetes Secret. Manage secrets out-of-band, not via an agent edit." ;;
esac

case "$base" in
  .env|.env.*) deny "'$file' holds secrets and is not edited by the agent. Edit it yourself, or use .env.example." ;;
esac

exit 0
