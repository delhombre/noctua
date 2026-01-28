import { describe, expect, it } from "vitest";
import type { Track } from "@/music/domain/track";
import { parsePlaylistResponse } from "@/music/ui/playlist-response";

const createTrack = (id: string): Track => ({
  id,
  title: id,
  artist: "Noctua",
  streamUrl: `https://example.com/${id}.mp3`,
});

describe("parsePlaylistResponse", () => {
  it("extracts tracks and recycled flag", () => {
    const result = parsePlaylistResponse({
      tracks: [createTrack("one")],
      recycled: true,
    });

    expect(result.recycled).toBe(true);
    expect(result.tracks.map((track) => track.id)).toEqual(["one"]);
  });
});
