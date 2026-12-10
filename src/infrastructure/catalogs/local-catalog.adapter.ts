import type { MusicCatalog } from "@/application/ports/music-catalog.port";
import type { Track } from "@/domain/track";

const LOCAL_TRACKS: readonly Track[] = [1, 2, 3].map((number) => ({
  artist: "Noctua",
  id: `local-0${number}`,
  streamUrl: `/audio/noctua-0${number}.mp3`,
  title: `Noctua Session 0${number}`,
}));

/** The three tracks shipped in `public/audio`, played when Jamendo has nothing to give. */
export const localCatalog: MusicCatalog = {
  listTracks: ({ limit, offset }) => Promise.resolve(LOCAL_TRACKS.slice(offset, offset + limit)),
};
