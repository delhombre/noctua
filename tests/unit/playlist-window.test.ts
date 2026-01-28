import { describe, expect, it } from "vitest";
import type { Track } from "@/music/domain/track";
import { trimPlaylistWindow } from "@/music/ui/playlist-window";

const createTrack = (id: string): Track => ({
  id,
  title: id,
  artist: "Noctua",
  streamUrl: `https://example.com/${id}.mp3`,
});

describe("trimPlaylistWindow", () => {
  it("keeps only a small history and updates the index", () => {
    const playlist = ["a", "b", "c", "d", "e"].map(createTrack);

    const result = trimPlaylistWindow({
      playlist,
      index: 4,
      keepHistory: 1,
    });

    expect(result.playlist.map((track) => track.id)).toEqual(["d", "e"]);
    expect(result.index).toBe(1);
  });
});
