# noctua

A night music player. It plays calm Creative Commons music from Jamendo (three bundled tracks
when Jamendo has nothing) behind an ambient, slowly shifting background.

TanStack Start on Cloudflare Workers. The Worker holds no state: it reads a page of the Jamendo
catalogue for the browser, and each browser keeps its own listening history. Moved out of the
`brunodogbase.tech` monorepo on 2026-12-09 with its history.

```bash
pnpm install
cp .dev.vars.example .dev.vars   # add a Jamendo client id, or leave it empty for the local tracks
pnpm dev                         # http://localhost:3004
pnpm lint && pnpm check-types && pnpm test
```

Deploy by hand: `pnpm build:staging` (or `build:production`), then `pnpm run deploy`.

`CLAUDE.md` holds the conventions and the layers.

## Credits

- Music: Creative Commons tracks from [Jamendo](https://www.jamendo.com), credited on each track.
- The play button is Skiper UI's "Music toggle btn" ([skiper25](https://skiper-ui.com/v1/skiper25)),
  used under its free licence, which asks for attribution.
