import type { PlaylistCacheStore } from "@/music/application/ports/playlist-cache-store";
import { getRedisClient } from "@/music/infra/redis/redis-client";

export const createRedisPlaylistCache = (): PlaylistCacheStore => ({
  get: (_userId, key) => getRedisClient().get(key),
  set: async (_userId, key, value, ttlSeconds) => {
    await getRedisClient().setex(key, ttlSeconds, value);
  },
});
