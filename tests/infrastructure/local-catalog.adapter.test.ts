import { describe, expect, it } from "vitest";
import { localCatalog } from "@/infrastructure/catalogs/local-catalog.adapter";

describe("localCatalog", () => {
  it("serves the tracks shipped with the app", async () => {
    const tracks = await localCatalog.listTracks({ limit: 10, offset: 0, tags: [] });

    expect(tracks.map(({ streamUrl }) => streamUrl)).toEqual([
      "/audio/noctua-01.mp3",
      "/audio/noctua-02.mp3",
      "/audio/noctua-03.mp3",
    ]);
  });

  it("pages like a real catalogue, so the offset the listener keeps never runs away", async () => {
    expect(await localCatalog.listTracks({ limit: 2, offset: 1, tags: [] })).toHaveLength(2);
    expect(await localCatalog.listTracks({ limit: 10, offset: 3, tags: [] })).toEqual([]);
  });
});
