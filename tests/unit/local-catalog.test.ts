import { describe, expect, it } from "vitest";
import { createLocalCatalog, localTracks } from "@/music/infra/catalogs/local-catalog";

describe("createLocalCatalog", () => {
  it("returns local tracks up to the limit", async () => {
    const catalog = createLocalCatalog();

    const tracks = await catalog.listTracks({
      limit: 2,
      tags: [],
    });

    expect(localTracks.length).toBe(3);
    expect(tracks).toEqual(localTracks.slice(0, 2));
  });
});
