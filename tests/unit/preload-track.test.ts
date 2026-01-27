import { describe, expect, it } from "vitest";
import { getPreloadTrack } from "@/music/domain/preload-track";

const createTrack = (id: string) =>
  ({
    id,
    title: `Track ${id}`,
    artist: "Noctua",
    streamUrl: `https://example.com/${id}.mp3`,
  }) as const;

describe("getPreloadTrack", () => {
  it("returns the next track when available", () => {
    const tracks = [createTrack("one"), createTrack("two")];

    const next = getPreloadTrack(tracks, 0);

    expect(next).toBe(tracks[1]);
  });
});
