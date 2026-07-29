import { describe, expect, it } from "vitest";
import type { Track } from "@/music/domain/track";
import { combineRefillResults } from "@/music/ui/playlist-refill";

const createTrack = (id: string): Track => ({
  artist: "Noctua",
  id,
  streamUrl: `https://example.com/${id}.mp3`,
  title: id,
});

describe("combineRefillResults", () => {
  it("replaces recycled tracks with expanded ones when possible", () => {
    const result = combineRefillResults({
      expanded: { recycled: false, tracks: [createTrack("c"), createTrack("d")] },
      limit: 2,
      primary: { recycled: true, tracks: [createTrack("a"), createTrack("b")] },
    });

    expect(result.tracks.map((track) => track.id)).toEqual(["c", "d"]);
    expect(result.recycled).toBe(false);
  });
});
