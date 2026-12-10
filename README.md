# noctua

A night music player. It pulls tracks from Jamendo (falling back to bundled local tracks)
and plays them behind an ambient, slowly shifting background.

Next.js 16, run on Cloudflare Workers through vinext. Moved out of the
`brunodogbase.tech` monorepo on 2026-12-09 with its history.

```bash
pnpm install
pnpm dev            # http://localhost:3004
pnpm test
```

See `.env.example` for the environment variables and `CLAUDE.md` for conventions.
