import { describe, expect, it } from "vitest";
import type { MusicCatalog } from "@/music/application/ports/music-catalog";
import { listFeaturedTracks } from "@/music/application/use-cases/list-featured-tracks";
import type { Track } from "@/music/domain/track";

describe("listFeaturedTracks", () => {
  it("returns tracks from catalog limited to the requested count when shuffle is false", async () => {
    const tracks: Track[] = [
      {
        artist: "Noctua",
        id: "t-1",
        streamUrl: "https://example.com/track-1.mp3",
        title: "Drift",
      },
      {
        artist: "Noctua",
        id: "t-2",
        streamUrl: "https://example.com/track-2.mp3",
        title: "Pulse",
      },
      {
        artist: "Noctua",
        id: "t-3",
        streamUrl: "https://example.com/track-3.mp3",
        title: "Calm",
      },
    ];

    const catalog: MusicCatalog = {
      listTracks() {
        return Promise.resolve(tracks);
      },
    };

    const result = await listFeaturedTracks(catalog, {
      limit: 2,
      shuffle: false,
      tags: ["ambient"],
    });

    expect(result).toEqual([tracks[0], tracks[1]]);
  });
});
