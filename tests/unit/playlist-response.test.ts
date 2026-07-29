import { describe, expect, it } from "vitest";
import type { Track } from "@/music/domain/track";
import { parsePlaylistResponse } from "@/music/ui/playlist-response";

const createTrack = (id: string): Track => ({
  artist: "Noctua",
  id,
  streamUrl: `https://example.com/${id}.mp3`,
  title: id,
});

describe("parsePlaylistResponse", () => {
  it("extracts tracks and recycled flag", () => {
    const result = parsePlaylistResponse({
      recycled: true,
      tracks: [createTrack("one")],
    });

    expect(result.recycled).toBe(true);
    expect(result.tracks.map((track) => track.id)).toEqual(["one"]);
  });
});
