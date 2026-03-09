import type { Track } from "@/music/domain/track";
import type { PlaylistResponse } from "@/music/ui/playlist-response";

export interface PlaylistCacheKeyInput {
  knownTrackIds: string[];
  limit: number;
  tags: string[];
  userId: string;
}

const normalizeList = (values: string[]) =>
  values
    .map((value) => value.trim())
    .filter((value) => value.length > 0)
    .sort();

const hashValues = (values: string[]) => {
  let hash = 0;
  const mod = 1_000_000_007;

  for (const value of values) {
    for (let index = 0; index < value.length; index += 1) {
      hash = (hash * 31 + value.charCodeAt(index)) % mod;
    }
  }

  return hash.toString(36);
};

export const buildPlaylistCacheKey = ({ userId, tags, limit, knownTrackIds }: PlaylistCacheKeyInput) => {
  const tagKey = normalizeList(tags).join(".");
  const ids = normalizeList(knownTrackIds);
  const idsHash = hashValues(ids);

  return `noctua:playlist:${userId}:${tagKey}:${limit}:${ids.length}:${idsHash}`;
};

export const shouldUseCachedPlaylist = (cached: PlaylistResponse | null, knownTrackIds: string[]) => {
  if (!cached || cached.tracks.length === 0) {
    return false;
  }

  const known = new Set(knownTrackIds);
  return cached.tracks.some((track: Track) => !known.has(track.id));
};
