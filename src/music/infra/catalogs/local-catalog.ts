import type { MusicCatalog, MusicCatalogQuery } from "@/music/application/ports/music-catalog";
import type { Track } from "@/music/domain/track";

export const localTracks: Track[] = [
  {
    artist: "Noctua",
    id: "local-01",
    streamUrl: "/audio/noctua-01.mp3",
    title: "Noctua Session 01",
  },
  {
    artist: "Noctua",
    id: "local-02",
    streamUrl: "/audio/noctua-02.mp3",
    title: "Noctua Session 02",
  },
  {
    artist: "Noctua",
    id: "local-03",
    streamUrl: "/audio/noctua-03.mp3",
    title: "Noctua Session 03",
  },
];

export const createLocalCatalog = (): MusicCatalog => ({
  listTracks: ({ limit, offset }: MusicCatalogQuery) => {
    const start = Math.max(0, offset ?? 0);
    return Promise.resolve(localTracks.slice(start, start + limit));
  },
});
