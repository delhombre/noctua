import { vi } from "vitest";
import { createRedisPlaylistCache } from "@/music/infra/redis/redis-playlist-cache-store";
import { createRedisTrackCursor } from "@/music/infra/redis/redis-track-cursor";
import { createRedisTrackHistory } from "@/music/infra/redis/redis-track-history";
import { createRedisTrackQueue } from "@/music/infra/redis/redis-track-queue";
import { describeListenerStores, ttlSeconds } from "./listener-state-contract";

const clock = { now: 0 };

interface Slot {
  expiresAt: number;
  value: string | string[] | Set<string>;
}

/** Just enough of ioredis for the adapters, with Redis' expiry and empty-key rules. */
const createFakeRedis = () => {
  const slots = new Map<string, Slot>();

  const live = (key: string) => {
    const slot = slots.get(key);

    if (slot && slot.expiresAt <= clock.now) {
      slots.delete(key);
      return;
    }

    return slot;
  };

  const list = (key: string) => (live(key)?.value as string[] | undefined) ?? [];
  const setOf = (key: string) => (live(key)?.value as Set<string> | undefined) ?? new Set<string>();
  const keepTtl = (key: string) => live(key)?.expiresAt ?? Number.POSITIVE_INFINITY;

  const commands = {
    del: (key: string) => Promise.resolve(slots.delete(key)),
    expire: (key: string, seconds: number) => {
      const slot = live(key);

      if (slot) {
        slot.expiresAt = clock.now + seconds * 1000;
      }

      return Promise.resolve(slot ? 1 : 0);
    },
    get: async (key: string) => (live(key)?.value as string | undefined) ?? null,
    incrby: (key: string, increment: number) => {
      const next = Number(live(key)?.value ?? 0) + increment;
      slots.set(key, { expiresAt: keepTtl(key), value: String(next) });
      return Promise.resolve(next);
    },
    llen: async (key: string) => list(key).length,
    lrange: (key: string, start: number, stop: number) => list(key).slice(start, stop + 1),
    ltrim: (key: string, start: number) => {
      const rest = list(key).slice(start);

      if (rest.length === 0) {
        slots.delete(key);
      } else {
        slots.set(key, { expiresAt: keepTtl(key), value: rest });
      }
    },
    rpush: (key: string, ...values: string[]) => {
      slots.set(key, { expiresAt: keepTtl(key), value: [...list(key), ...values] });
    },
    sadd: (key: string, ...members: string[]) => {
      slots.set(key, { expiresAt: keepTtl(key), value: new Set([...setOf(key), ...members]) });
    },
    setex: (key: string, seconds: number, value: string) => {
      slots.set(key, { expiresAt: clock.now + seconds * 1000, value });
      return Promise.resolve("OK");
    },
    smembers: async (key: string) => [...setOf(key)],
  };

  const pipeline = () => {
    const steps: (() => unknown)[] = [];
    const chain = {
      exec: async () => steps.map((step) => [null, step()]),
      expire: (key: string, seconds: number) => {
        steps.push(() => {
          const slot = live(key);

          if (slot) {
            slot.expiresAt = clock.now + seconds * 1000;
          }
        });
        return chain;
      },
      lrange: (key: string, start: number, stop: number) => {
        steps.push(() => commands.lrange(key, start, stop));
        return chain;
      },
      ltrim: (key: string, start: number) => {
        steps.push(() => commands.ltrim(key, start));
        return chain;
      },
      rpush: (key: string, ...values: string[]) => {
        steps.push(() => commands.rpush(key, ...values));
        return chain;
      },
      sadd: (key: string, ...members: string[]) => {
        steps.push(() => commands.sadd(key, ...members));
        return chain;
      },
    };
    return chain;
  };

  return { ...commands, pipeline };
};

let redis = createFakeRedis();

vi.mock("@/music/infra/redis/redis-client", () => ({
  getRedisClient: () => redis,
}));

describeListenerStores("redis", () => {
  clock.now = 0;
  redis = createFakeRedis();

  return {
    advanceSeconds: (seconds) => {
      clock.now += seconds * 1000;
    },
    cache: createRedisPlaylistCache(),
    cursor: createRedisTrackCursor({ ttlSeconds }),
    history: createRedisTrackHistory({ ttlSeconds }),
    queue: createRedisTrackQueue({ ttlSeconds }),
  };
});
