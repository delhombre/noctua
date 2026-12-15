import { describe, expect, it } from "vitest";
import { localCatalog } from "@/infrastructure/catalogs/local-catalog.adapter";

const JAMENDO_TRACK_PAGE = /^https:\/\/www\.jamendo\.com\/track\/\d+$/;
const CREATIVE_COMMONS_DEED = /^https:\/\/creativecommons\.org\/licenses\//;

describe("localCatalog", () => {
  it("serves the tracks shipped with the app", async () => {
    const tracks = await localCatalog.listTracks({ limit: 10, offset: 0, tags: [] });

    expect(tracks.map(({ streamUrl }) => streamUrl)).toEqual([
      "/audio/slow-and-steady.mp3",
      "/audio/liquid-light.mp3",
      "/audio/dybass.mp3",
    ]);
  });

  it("credits every track with its Jamendo page and its Creative Commons licence", async () => {
    const tracks = await localCatalog.listTracks({ limit: 10, offset: 0, tags: [] });

    for (const { credit } of tracks) {
      expect(credit?.trackUrl).toMatch(JAMENDO_TRACK_PAGE);
      expect(credit?.licenseUrl).toMatch(CREATIVE_COMMONS_DEED);
    }
  });

  it("pages like a real catalogue, so the offset the listener keeps never runs away", async () => {
    expect(await localCatalog.listTracks({ limit: 2, offset: 1, tags: [] })).toHaveLength(2);
    expect(await localCatalog.listTracks({ limit: 10, offset: 3, tags: [] })).toEqual([]);
  });
});
