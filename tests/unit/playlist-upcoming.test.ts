import { describe, expect, it } from "vitest";
import { getUpcomingTracks } from "@/music/domain/playlist";

const tracks = [
  { artist: "Noctua", id: "t1", streamUrl: "one", title: "One" },
  { artist: "Noctua", id: "t2", streamUrl: "two", title: "Two" },
  { artist: "Noctua", id: "t3", streamUrl: "three", title: "Three" },
];

describe("getUpcomingTracks", () => {
  it("returns the next tracks without including the current one", () => {
    const upcoming = getUpcomingTracks(tracks, 1, 5);

    expect(upcoming.map((track) => track.id)).toEqual(["t3"]);
  });

  it("returns an empty list when there is only one track", () => {
    const upcoming = getUpcomingTracks([tracks[0]], 0, 5);

    expect(upcoming).toEqual([]);
  });
});
