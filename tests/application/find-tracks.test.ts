import { describe, expect, it } from "vitest";
import { findTracks } from "@/application/find-tracks";
import type { CatalogQuery, MusicCatalog } from "@/application/ports/music-catalog.port";
import type { Track } from "@/domain/track";

const track = (id: string): Track => ({ artist: "Artist", id, streamUrl: `https://example.com/${id}.mp3`, title: id });

/** A catalogue of `size` tracks that records every query it receives. */
const catalogOf = (size: number) => {
  const all = Array.from({ length: size }, (_, index) => track(`t${index}`));
  const queries: CatalogQuery[] = [];
  const catalog: MusicCatalog = {
    listTracks: (query) => {
      queries.push(query);
      return Promise.resolve(all.slice(query.offset, query.offset + query.limit));
    },
  };
  return { catalog, queries };
};

const fallback: MusicCatalog = { listTracks: () => Promise.resolve([track("local")]) };

describe("findTracks", () => {
  it("reads a page of the catalogue for the night mood and says where the next one starts", async () => {
    const { catalog, queries } = catalogOf(100);

    const result = await findTracks({ catalog, fallback }, { limit: 10, offset: 40 });

    expect(result.tracks.map(({ id }) => id)).toEqual(Array.from({ length: 10 }, (_, index) => `t${40 + index}`));
    expect(result.nextOffset).toBe(50);
    expect(queries[0]?.tags).toEqual(["relaxation", "ambient", "lofi"]);
  });

  it("wraps to the start when the offset is past the end of the catalogue", async () => {
    const { catalog } = catalogOf(5);

    const result = await findTracks({ catalog, fallback }, { limit: 10, offset: 300 });

    expect(result.tracks).toHaveLength(5);
    expect(result.nextOffset).toBe(5);
  });

  it("plays the local tracks when the catalogue has nothing, and retries the same place next time", async () => {
    const { catalog } = catalogOf(0);

    const result = await findTracks({ catalog, fallback }, { limit: 10, offset: 30 });

    expect(result.tracks.map(({ id }) => id)).toEqual(["local"]);
    expect(result.nextOffset).toBe(30);
  });
});
