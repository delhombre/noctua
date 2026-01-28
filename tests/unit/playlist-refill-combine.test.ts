import { describe, expect, it } from "vitest";
import type { Track } from "@/music/domain/track";
import { combineRefillResults } from "@/music/ui/playlist-refill";

const createTrack = (id: string): Track => ({
  id,
  title: id,
  artist: "Noctua",
  streamUrl: `https://example.com/${id}.mp3`,
});

describe("combineRefillResults", () => {
  it("replaces recycled tracks with expanded ones when possible", () => {
    const result = combineRefillResults({
      primary: { tracks: [createTrack("a"), createTrack("b")], recycled: true },
      expanded: { tracks: [createTrack("c"), createTrack("d")], recycled: false },
      limit: 2,
    });

    expect(result.tracks.map((track) => track.id)).toEqual(["c", "d"]);
    expect(result.recycled).toBe(false);
  });
});
