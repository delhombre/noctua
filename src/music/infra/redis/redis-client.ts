import Redis from "ioredis";
import { env } from "@/env";

let client: Redis | null = null;

export const getRedisClient = () => {
  if (!client) {
    client = new Redis(env.REDIS_URL, {
      maxRetriesPerRequest: 2,
      enableAutoPipelining: true,
    });
  }

  return client;
};
