import { describe, expect, it } from "vitest";
import type { Track } from "@/music/domain/track";
import { trimPlaylistWindow } from "@/music/ui/playlist-window";

const createTrack = (id: string): Track => ({
  artist: "Noctua",
  id,
  streamUrl: `https://example.com/${id}.mp3`,
  title: id,
});

describe("trimPlaylistWindow", () => {
  it("keeps only a small history and updates the index", () => {
    const playlist = ["a", "b", "c", "d", "e"].map(createTrack);

    const result = trimPlaylistWindow({
      index: 4,
      keepHistory: 1,
      playlist,
    });

    expect(result.playlist.map((track) => track.id)).toEqual(["d", "e"]);
    expect(result.index).toBe(1);
  });
});
