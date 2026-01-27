import { describe, expect, it } from "vitest";
import type { MusicCatalog } from "@/music/application/ports/music-catalog";
import { listFeaturedTracks } from "@/music/application/use-cases/list-featured-tracks";
import type { Track } from "@/music/domain/track";

describe("listFeaturedTracks", () => {
  it("returns tracks from catalog limited to the requested count when shuffle is false", async () => {
    const tracks: Track[] = [
      {
        id: "t-1",
        title: "Drift",
        artist: "Noctua",
        streamUrl: "https://example.com/track-1.mp3",
      },
      {
        id: "t-2",
        title: "Pulse",
        artist: "Noctua",
        streamUrl: "https://example.com/track-2.mp3",
      },
      {
        id: "t-3",
        title: "Calm",
        artist: "Noctua",
        streamUrl: "https://example.com/track-3.mp3",
      },
    ];

    const catalog: MusicCatalog = {
      listTracks() {
        return Promise.resolve(tracks);
      },
    };

    const result = await listFeaturedTracks(catalog, {
      tags: ["ambient"],
      limit: 2,
      shuffle: false,
    });

    expect(result).toEqual([tracks[0], tracks[1]]);
  });
});
