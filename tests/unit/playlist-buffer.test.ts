import { describe, expect, it } from "vitest";
import type { Track } from "@/music/domain/track";
import { mergeTracks, shouldPrefetch } from "@/music/ui/playlist-buffer";

const createTrack = (id: string): Track => ({
  id,
  title: `Track ${id}`,
  artist: "Noctua",
  streamUrl: `https://example.com/${id}.mp3`,
});

describe("shouldPrefetch", () => {
  it("returns true when remaining tracks are below the threshold", () => {
    expect(shouldPrefetch({ currentIndex: 6, total: 10, threshold: 3 })).toBe(true);
  });

  it("returns false when there is enough buffer", () => {
    expect(shouldPrefetch({ currentIndex: 3, total: 10, threshold: 3 })).toBe(false);
  });
});

describe("mergeTracks", () => {
  it("keeps order and drops duplicates", () => {
    const existing = [createTrack("a"), createTrack("b")];
    const incoming = [createTrack("b"), createTrack("c")];

    const result = mergeTracks(existing, incoming);

    expect(result.map((track) => track.id)).toEqual(["a", "b", "c"]);
  });
});
