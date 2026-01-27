import { describe, expect, it } from "vitest";
import { addRecentTrack } from "@/music/domain/recent-tracks";

const createTrack = (id: string) =>
  ({
    id,
    title: `Track ${id}`,
    artist: "Noctua",
    streamUrl: `https://example.com/${id}.mp3`,
  }) as const;

describe("addRecentTrack", () => {
  it("adds a track to an empty list", () => {
    const track = createTrack("one");

    const result = addRecentTrack([], track);

    expect(result).toEqual([track]);
  });

  it("moves an existing track to the front", () => {
    const trackOne = createTrack("one");
    const trackTwo = createTrack("two");

    const result = addRecentTrack([trackOne, trackTwo], trackTwo);

    expect(result).toEqual([trackTwo, trackOne]);
  });
});
