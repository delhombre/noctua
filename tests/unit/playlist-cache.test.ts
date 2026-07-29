import { describe, expect, it } from "vitest";
import type { Track } from "@/music/domain/track";
import { buildPlaylistCacheKey, shouldUseCachedPlaylist } from "@/music/ui/playlist-cache";
import type { PlaylistResponse } from "@/music/ui/playlist-response";

const createTrack = (id: string): Track => ({
  artist: "Noctua",
  id,
  streamUrl: `https://example.com/${id}.mp3`,
  title: id,
});

describe("buildPlaylistCacheKey", () => {
  it("normalizes tags to keep a stable key", () => {
    const first = buildPlaylistCacheKey({
      knownTrackIds: ["b", "a"],
      limit: 4,
      tags: ["ambient", "lofi"],
      userId: "user-1",
    });
    const second = buildPlaylistCacheKey({
      knownTrackIds: ["a", "b"],
      limit: 4,
      tags: ["lofi", "ambient"],
      userId: "user-1",
    });

    expect(first).toBe(second);
  });
});

describe("shouldUseCachedPlaylist", () => {
  it("returns true when cached tracks include unseen ids", () => {
    const cached: PlaylistResponse = {
      recycled: false,
      tracks: [createTrack("a"), createTrack("b")],
    };

    expect(shouldUseCachedPlaylist(cached, ["a"])).toBe(true);
  });
});
