import { describe, expect, it } from "vitest";
import type { MusicCatalog } from "@/music/application/ports/music-catalog";
import { loadFeaturedTracks } from "@/music/application/use-cases/load-featured-tracks";

const makeCatalog = (ids: string[]): MusicCatalog => ({
  listTracks: () =>
    Promise.resolve(
      ids.map((id) => ({
        artist: "Noctua",
        id,
        streamUrl: `https://example.com/${id}.mp3`,
        title: `Track ${id}`,
      }))
    ),
});

describe("loadFeaturedTracks", () => {
  it("returns primary tracks when available", async () => {
    const primary = makeCatalog(["primary-1"]);
    const fallback = makeCatalog(["fallback-1"]);

    const result = await loadFeaturedTracks(primary, fallback, {
      limit: 1,
      shuffle: false,
      tags: ["ambient"],
    });

    expect(result[0]?.id).toBe("primary-1");
  });

  it("returns fallback tracks when primary is empty", async () => {
    const primary = makeCatalog([]);
    const fallback = makeCatalog(["fallback-1"]);

    const result = await loadFeaturedTracks(primary, fallback, {
      limit: 1,
      shuffle: false,
      tags: ["ambient"],
    });

    expect(result[0]?.id).toBe("fallback-1");
  });
});
