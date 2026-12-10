# CLAUDE.md: noctua

A night music player: calm Creative Commons music from Jamendo (three local tracks as fallback)
behind an ambient player. TanStack Start on Cloudflare Workers. It left the `brunodogbase.tech`
monorepo on 2026-12-09 with its full history, and was rebuilt from Next.js the same day.

This file is the harness's cheapest **feedforward guide**, loaded every session. Keep it tight.

## The craft harness

`Agent = Model + Harness`. The harness here = **guides** (this file, the agents, the skills)
+ **sensors** (Biome/Ultracite, `tsc`, Vitest, the architecture test, git hooks). Write code
so the sensors pass first try.

| Agent (`.claude/agents/`) | Use it to |
|---|---|
| `senior-architect` | Design boundaries/layers/ports **before** building something non-trivial |
| `senior-engineer` | Implement / change production code (prod-ready, test-backed) |
| `test-writer` | Write failing tests first (TDD) or a safety net before refactoring |
| `refactor-specialist` | Restructure without changing behaviour (needs green tests first) |
| `senior-code-reviewer` | Review a diff/branch/PR before merge (the local PR gate) |
| `senior-devops-sre` | CI/CD, deploys, env/secrets, incidents |
| `tech-writer` | READMEs, ADRs, docs, changelogs, PR descriptions |

Local PR workflow: `senior-architect` (if needed), `senior-engineer` implements test-first,
`/craft-review` runs `senior-code-reviewer` on the branch diff, fix blocking findings,
Conventional Commit, open the PR.

## Layers (`tests/architecture` enforces them)

- `src/domain`: tracks, the playlist, the listening history, licences. Pure, no package.
- `src/application`: the `MusicCatalog` port, the `findTracks` use case, the request schema (Zod).
- `src/infrastructure`: the Jamendo and local catalogues; `composition.server.ts` is the only
  file that reads the Worker's variables.
- `src/presentation`: React components and one hook per concern (audio, playback, playlist,
  fades, lock screen, shortcuts, sleep timer).
- `src/routes`: TanStack routes and server functions, the composition root that wires them.

## Conventions (non-negotiable)

- **The Worker holds no state.** History lives in the browser (`localStorage`). Add server state
  only for a feature that cannot work without it.
- **TDD on logic that matters** (playlist rules, catalogue paging, mapping, fades).
- **TypeScript strict**: `unknown` over `any`; Zod at the edges (Jamendo's answer, the server
  function's input); no `@ts-ignore`.
- **Names are contracts**: verb+object functions, at most 2 positional args, no boolean flags; ban
  `Manager/Helper/Utils/Data`; suffix by role (`*.adapter.ts`, `*.port.ts`).
- **Never use em-dashes**: the `—` character (U+2014) must not appear anywhere we produce.
- **Lint/format**: Biome + Ultracite only (ESLint is banned). Minimal blast radius on every change.

## Commands

```bash
pnpm dev                 # http://localhost:3004, secrets from .dev.vars
pnpm lint | check-types | test
pnpm build:staging && pnpm run deploy      # by hand, if CI is down; or build:production
```

## Guardrails

- `.github/workflows/ci.yaml` validates every pull request, ships each merge on main to
  `noctua-staging`, and ships `noctua-prod` only when Bruno runs the workflow by hand ("Run
  workflow" on main). The CI budget is one minute. The Cloudflare token lives in the GitHub
  environments `staging` and `production`, never in the repo. A hand deploy from a Mac still works.
- The only secret is `JAMENDO_CLIENT_ID`, set on the Worker and in `.dev.vars` (`.dev.vars.example`).
- Jamendo's API is free for non-commercial use only: no ads, no paywall without their licence.
- Work on a feature branch; never push WIP to `main`. The hooks enforce this.
