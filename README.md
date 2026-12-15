<p align="center">
  <img src="public/favicon.svg" width="72" height="72" alt="">
</p>

<h1 align="center">noctua</h1>

<p align="center">
  A night music player. Calm Creative Commons music, one button, nothing else on the screen.
  <br>
  <a href="https://noctua.brunodogbase.tech"><strong>noctua.brunodogbase.tech</strong></a>
</p>

<p align="center">
  <img src="docs/listening.webp" alt="noctua playing a track at night, with the queue on the side">
</p>

Press play and the music finds you: Jamendo's calm Creative Commons catalogue, picked for the
hour, faded in and out, every track credited. Your listening history stays in your browser.

<p align="center">
  <img src="docs/phone.webp" width="720" alt="noctua on a phone">
</p>

<details>
<summary><strong>Under the hood</strong></summary>

<br>

TanStack Start on a stateless Cloudflare Worker, in clean architecture:

```mermaid
flowchart LR
  routes[routes] --> application
  routes --> infrastructure
  presentation --> application
  infrastructure --> application
  application --> domain
```

- `domain`: tracks, the playlist, the listening history, licences. Pure TypeScript.
- `application`: the `MusicCatalog` port and the use case that finds tracks.
- `infrastructure`: the Jamendo catalogue, and three bundled tracks when Jamendo has nothing.
- `presentation`: React, one hook per concern (audio, fades, lock screen, sleep timer).

</details>

<details>
<summary><strong>Run it locally</strong></summary>

<br>

```bash
pnpm install
cp .dev.vars.example .dev.vars   # a Jamendo client id, or nothing for the bundled tracks
pnpm dev                         # http://localhost:3004
pnpm lint && pnpm check-types && pnpm test
```

</details>

## Credits

- Music from [Jamendo](https://www.jamendo.com), under Creative Commons, credited on each track.
  Bundled: [Slow and Steady](https://www.jamendo.com/track/2037612) by Moonwalk (CC BY 3.0),
  [Liquid Light](https://www.jamendo.com/track/838195) by Zoltan Percsich (CC BY-SA 3.0),
  [Dybass](https://www.jamendo.com/track/1257130) by bog (CC BY-SA 3.0).
- Play button: Skiper UI's [Music toggle btn](https://skiper-ui.com/v1/skiper25).
