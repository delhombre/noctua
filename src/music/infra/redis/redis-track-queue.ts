import type { UserTrackQueue } from "@/music/application/ports/user-track-queue";
import type { Track } from "@/music/domain/track";
import { getRedisClient } from "@/music/infra/redis/redis-client";

export interface RedisTrackQueueOptions {
  prefix?: string;
  ttlSeconds?: number;
}

const defaultPrefix = "noctua:user";
const defaultTtlSeconds = 60 * 60 * 24 * 7;

const toQueueKey = (prefix: string, userId: string) => `${prefix}:${userId}:queue`;

const serializeTrack = (track: Track) => JSON.stringify(track);

const parseTrack = (value: string): Track | null => {
  try {
    return JSON.parse(value) as Track;
  } catch {
    return null;
  }
};

export const createRedisTrackQueue = (options: RedisTrackQueueOptions = {}): UserTrackQueue => {
  const prefix = options.prefix ?? defaultPrefix;
  const ttlSeconds = options.ttlSeconds ?? defaultTtlSeconds;

  return {
    dequeue: async (userId, count) => {
      if (count <= 0) {
        return [];
      }

      const redis = getRedisClient();
      const key = toQueueKey(prefix, userId);
      const pipeline = redis.pipeline();
      pipeline.lrange(key, 0, count - 1);
      pipeline.ltrim(key, count, -1);
      const result = await pipeline.exec();
      const raw = (result?.[0]?.[1] as string[]) ?? [];

      return raw.map(parseTrack).filter((track): track is Track => track !== null);
    },
    enqueue: async (userId, tracks) => {
      if (tracks.length === 0) {
        return;
      }

      const redis = getRedisClient();
      const key = toQueueKey(prefix, userId);
      const payload = tracks.map(serializeTrack);

      const pipeline = redis.pipeline();
      pipeline.rpush(key, ...payload);
      pipeline.expire(key, ttlSeconds);
      await pipeline.exec();
    },
    getLength: (userId) => {
      const redis = getRedisClient();
      return redis.llen(toQueueKey(prefix, userId));
    },
  };
};
