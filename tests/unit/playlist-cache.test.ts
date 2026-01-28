import { describe, expect, it } from "vitest";
import type { Track } from "@/music/domain/track";
import { buildPlaylistCacheKey, shouldUseCachedPlaylist } from "@/music/ui/playlist-cache";
import type { PlaylistResponse } from "@/music/ui/playlist-response";

const createTrack = (id: string): Track => ({
  id,
  title: id,
  artist: "Noctua",
  streamUrl: `https://example.com/${id}.mp3`,
});

describe("buildPlaylistCacheKey", () => {
  it("normalizes tags to keep a stable key", () => {
    const first = buildPlaylistCacheKey({
      userId: "user-1",
      tags: ["ambient", "lofi"],
      limit: 4,
      knownTrackIds: ["b", "a"],
    });
    const second = buildPlaylistCacheKey({
      userId: "user-1",
      tags: ["lofi", "ambient"],
      limit: 4,
      knownTrackIds: ["a", "b"],
    });

    expect(first).toBe(second);
  });
});

describe("shouldUseCachedPlaylist", () => {
  it("returns true when cached tracks include unseen ids", () => {
    const cached: PlaylistResponse = {
      tracks: [createTrack("a"), createTrack("b")],
      recycled: false,
    };

    expect(shouldUseCachedPlaylist(cached, ["a"])).toBe(true);
  });
});
