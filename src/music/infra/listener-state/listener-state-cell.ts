import type { Track } from "@/music/domain/track";

export interface StoredEntry<T> {
  expiresAt: number;
  value: T;
}

/** The synchronous key/value surface a Durable Object's SQLite storage offers. */
export interface ListenerStateStorage {
  keys(): string[];
  read<T>(key: string): StoredEntry<T> | undefined;
  remove(key: string): void;
  scheduleAlarm(at: number): void;
  write<T>(key: string, entry: StoredEntry<T>): void;
}

export interface ListenerStateCellDeps {
  now(): number;
  storage: ListenerStateStorage;
}

const cursorKey = "cursor";
const historyKey = "seen";
const queueKey = "queue";
const cachePrefix = "cache:";

/**
 * Everything noctua keeps for one listener. Methods are synchronous on purpose:
 * a Durable Object runs one request at a time and its storage calls do not
 * yield, so each method is atomic without any locking. Expiry is stored with
 * each entry and checked on read, an alarm only reclaims the space.
 */
export const createListenerStateCell = ({ now, storage }: ListenerStateCellDeps) => {
  const readLive = <T>(key: string): T | undefined => {
    const entry = storage.read<T>(key);

    if (!entry) {
      return;
    }

    if (entry.expiresAt <= now()) {
      storage.remove(key);
      return;
    }

    return entry.value;
  };

  const armAlarm = () => {
    let earliest: number | undefined;

    for (const key of storage.keys()) {
      const entry = storage.read<unknown>(key);

      if (entry && (earliest === undefined || entry.expiresAt < earliest)) {
        earliest = entry.expiresAt;
      }
    }

    if (earliest !== undefined) {
      storage.scheduleAlarm(earliest);
    }
  };

  const writeWithTtl = <T>(key: string, value: T, ttlMs: number) => {
    storage.write(key, { expiresAt: now() + ttlMs, value });
    armAlarm();
  };

  return {
    cacheGet: (key: string): string | null => readLive<string>(`${cachePrefix}${key}`) ?? null,
    cacheSet: (key: string, value: string, ttlMs: number): void => {
      writeWithTtl(`${cachePrefix}${key}`, value, ttlMs);
    },
    dequeue: (count: number): Track[] => {
      if (count <= 0) {
        return [];
      }

      const queue = readLive<Track[]>(queueKey);

      if (!queue) {
        return [];
      }

      const taken = queue.slice(0, count);
      const rest = queue.slice(count);
      const entry = storage.read<Track[]>(queueKey);

      if (rest.length === 0) {
        storage.remove(queueKey);
      } else if (entry) {
        // Redis LTRIM leaves the key's ttl alone, so does this.
        storage.write(queueKey, { expiresAt: entry.expiresAt, value: rest });
      }

      armAlarm();
      return taken;
    },
    enqueue: (tracks: Track[], ttlMs: number): void => {
      if (tracks.length === 0) {
        return;
      }

      writeWithTtl(queueKey, [...(readLive<Track[]>(queueKey) ?? []), ...tracks], ttlMs);
    },
    expire: (): void => {
      for (const key of storage.keys()) {
        readLive<unknown>(key);
      }

      armAlarm();
    },
    getSeen: (): string[] => readLive<string[]>(historyKey) ?? [],
    markSeen: (trackIds: string[], ttlMs: number): void => {
      const ids = trackIds.filter((id) => id.length > 0);

      if (ids.length === 0) {
        return;
      }

      writeWithTtl(historyKey, [...new Set([...(readLive<string[]>(historyKey) ?? []), ...ids])], ttlMs);
    },
    nextOffset: (increment: number, ttlMs: number): number => {
      const next = (readLive<number>(cursorKey) ?? 0) + increment;

      writeWithTtl(cursorKey, next, ttlMs);
      return Math.max(0, next - increment);
    },
    queueLength: (): number => readLive<Track[]>(queueKey)?.length ?? 0,
    resetCursor: (): void => {
      storage.remove(cursorKey);
    },
  };
};

export type ListenerStateCell = ReturnType<typeof createListenerStateCell>;
