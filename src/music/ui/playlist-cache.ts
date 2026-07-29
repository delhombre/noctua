import type { Track } from "@/music/domain/track";
import type { PlaylistResponse } from "@/music/ui/playlist-response";

export interface PlaylistCacheKeyInput {
  knownTrackIds: string[];
  limit: number;
  tags: string[];
  userId: string;
}

// The comparator is spelled out because this list feeds a cache-key hash, so the
// order has to stay exactly what a bare .sort() produced: comparison by UTF-16
// code unit. localeCompare would reorder under some locales and silently
// invalidate every existing key.
const compareByCodeUnit = (a: string, b: string) => {
  if (a < b) {
    return -1;
  }
  return a > b ? 1 : 0;
};

const normalizeList = (values: string[]) =>
  values
    .map((value) => value.trim())
    .filter((value) => value.length > 0)
    .sort(compareByCodeUnit);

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
