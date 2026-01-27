import { describe, expect, it } from "vitest";
import { getUpcomingTracks } from "@/music/domain/playlist";

const tracks = [
  { id: "t1", title: "One", artist: "Noctua", streamUrl: "one" },
  { id: "t2", title: "Two", artist: "Noctua", streamUrl: "two" },
  { id: "t3", title: "Three", artist: "Noctua", streamUrl: "three" },
];

describe("getUpcomingTracks", () => {
  it("returns the next tracks without including the current one", () => {
    const upcoming = getUpcomingTracks(tracks, 1, 5);

    expect(upcoming.map((track) => track.id)).toEqual(["t3", "t1"]);
  });

  it("returns an empty list when there is only one track", () => {
    const upcoming = getUpcomingTracks([tracks[0]], 0, 5);

    expect(upcoming).toEqual([]);
  });
});
