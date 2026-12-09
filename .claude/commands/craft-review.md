---
description: Local PR review: senior-code-reviewer audits the current branch against its base
argument-hint: "[base-branch, default: main]"
allowed-tools: Bash(git:*)
---
Run a local pull-request review of the current branch.

Current branch: !`git rev-parse --abbrev-ref HEAD`
Requested base: $1

Use the **senior-code-reviewer** agent to review this branch's diff against its base
(use `$1` if provided, otherwise `main`). Instruct it to:

1. Gather the diff: `git diff $(git merge-base HEAD <base>)...HEAD` (and read surrounding code as needed).
2. Run `pnpm check-types` / targeted `pnpm --filter <pkg> test` when it strengthens a finding.
3. Produce its structured review: verdict (APPROVE / APPROVE WITH NITS / REQUEST CHANGES) plus
   🔴 Blocking / 🟠 Major / 🟡 Minor findings, each with `file:line`, why it matters, and the fix,
   grounded in the Knowledge vault craft standards.

Then report back to me: the verdict and the top 3 actions to take before merge.
