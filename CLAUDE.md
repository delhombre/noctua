# CLAUDE.md: noctua

A night music player: a Jamendo catalogue (local tracks as fallback) behind an ambient
player. Next.js 16 run on Cloudflare Workers through vinext. It left the
`brunodogbase.tech` monorepo on 2026-12-09 with its full history.

## Conventions (non-negotiable)

- **Clean architecture**: `src/music/domain` never imports `infra` or an SDK. Catalogues sit
  behind a port (`src/music/application`), adapters live in `src/music/infra`.
- **TDD on logic that matters** (tagging, catalogue fallback, playlist rules).
- **TypeScript strict**: `unknown` over `any`, Zod at the edges, no `@ts-ignore`.
- **Never use em-dashes** (U+2014) anywhere: code, copy, comments, commits, PRs, docs.
- **Lint/format**: Biome + Ultracite only.

## Commands

```bash
pnpm dev                 # Next dev server on :3004
pnpm dev:vinext          # vinext dev server on :3001
pnpm lint | check-types | test
pnpm build:vinext && pnpm deploy:vinext   # deploy to Cloudflare, by hand
```

## Guardrails

- No workflow deploys: CI only validates. Production is the `noctua-prod` Worker.
- Secrets live in Cloudflare Worker secrets, never in the repo or logs (`.env.example` lists them).
- Work on a feature branch; never push WIP to `main`.

Specialist agents are in `.claude/agents/`; `/craft-review` reviews a branch before merge.
