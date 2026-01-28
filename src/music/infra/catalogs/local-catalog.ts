import type { MusicCatalog, MusicCatalogQuery } from "@/music/application/ports/music-catalog";
import type { Track } from "@/music/domain/track";

export const localTracks: Track[] = [
  {
    id: "local-01",
    title: "Noctua Session 01",
    artist: "Noctua",
    streamUrl: "/audio/noctua-01.mp3",
  },
  {
    id: "local-02",
    title: "Noctua Session 02",
    artist: "Noctua",
    streamUrl: "/audio/noctua-02.mp3",
  },
  {
    id: "local-03",
    title: "Noctua Session 03",
    artist: "Noctua",
    streamUrl: "/audio/noctua-03.mp3",
  },
];

export const createLocalCatalog = (): MusicCatalog => ({
  listTracks: ({ limit, offset }: MusicCatalogQuery) => {
    const start = Math.max(0, offset ?? 0);
    return Promise.resolve(localTracks.slice(start, start + limit));
  },
});
