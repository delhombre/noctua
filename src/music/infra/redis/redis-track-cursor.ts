import type { UserTrackCursor } from "@/music/application/ports/user-track-cursor";
import { getRedisClient } from "@/music/infra/redis/redis-client";

export interface RedisTrackCursorOptions {
  prefix?: string;
  ttlSeconds?: number;
}

const defaultPrefix = "noctua:user";
const defaultTtlSeconds = 60 * 60 * 24 * 7;

const toCursorKey = (prefix: string, userId: string) => `${prefix}:${userId}:offset`;

export const createRedisTrackCursor = (options: RedisTrackCursorOptions = {}): UserTrackCursor => {
  const prefix = options.prefix ?? defaultPrefix;
  const ttlSeconds = options.ttlSeconds ?? defaultTtlSeconds;

  return {
    nextOffset: async (userId, increment) => {
      const redis = getRedisClient();
      const key = toCursorKey(prefix, userId);
      const nextValue = await redis.incrby(key, increment);
      await redis.expire(key, ttlSeconds);
      return Math.max(0, nextValue - increment);
    },
    reset: async (userId) => {
      const redis = getRedisClient();
      await redis.del(toCursorKey(prefix, userId));
    },
  };
};
