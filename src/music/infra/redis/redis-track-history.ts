import type { UserTrackHistory } from "@/music/application/ports/user-track-history";
import { getRedisClient } from "@/music/infra/redis/redis-client";

export interface RedisTrackHistoryOptions {
  prefix?: string;
  ttlSeconds?: number;
}

const defaultPrefix = "noctua:user";
const defaultTtlSeconds = 60 * 60 * 24 * 30;

const toHistoryKey = (prefix: string, userId: string) => `${prefix}:${userId}:seen`;

export const createRedisTrackHistory = (options: RedisTrackHistoryOptions = {}): UserTrackHistory => {
  const prefix = options.prefix ?? defaultPrefix;
  const ttlSeconds = options.ttlSeconds ?? defaultTtlSeconds;

  return {
    getSeenTrackIds: async (userId) => {
      const redis = getRedisClient();
      const ids = await redis.smembers(toHistoryKey(prefix, userId));
      return new Set(ids);
    },
    addSeen: async (userId, trackIds) => {
      const ids = trackIds.filter((id) => id.length > 0);

      if (ids.length === 0) {
        return;
      }

      const redis = getRedisClient();
      const key = toHistoryKey(prefix, userId);
      const pipeline = redis.pipeline();
      pipeline.sadd(key, ...ids);
      pipeline.expire(key, ttlSeconds);
      await pipeline.exec();
    },
  };
};
