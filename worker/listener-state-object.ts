import { DurableObject } from "cloudflare:workers";
import type { Track } from "../src/music/domain/track";
import {
  createListenerStateCell,
  type ListenerStateStorage,
  type StoredEntry,
} from "../src/music/infra/listener-state/listener-state-cell";

/** One instance per listener id: noctua's per-listener cursor, history, queue and playlist cache. */
export class ListenerStateObject extends DurableObject {
  readonly #cell = createListenerStateCell({
    now: Date.now,
    storage: ((): ListenerStateStorage => {
      const { storage } = this.ctx;

      return {
        keys: () => [...storage.kv.list<StoredEntry<unknown>>()].map(([key]) => key),
        read: <T>(key: string) => storage.kv.get<StoredEntry<T>>(key),
        remove: (key) => {
          storage.kv.delete(key);
        },
        // The alarm write is queued synchronously and held by the output gate,
        // so the promise only carries a failure nobody could act on here.
        scheduleAlarm: (at) => {
          storage.setAlarm(at).catch(() => undefined);
        },
        write: (key, entry) => {
          storage.kv.put(key, entry);
        },
      };
    })(),
  });

  cacheGet(key: string) {
    return this.#cell.cacheGet(key);
  }

  cacheSet(key: string, value: string, ttlMs: number) {
    this.#cell.cacheSet(key, value, ttlMs);
  }

  dequeue(count: number) {
    return this.#cell.dequeue(count);
  }

  enqueue(tracks: Track[], ttlMs: number) {
    this.#cell.enqueue(tracks, ttlMs);
  }

  getSeen() {
    return this.#cell.getSeen();
  }

  markSeen(trackIds: string[], ttlMs: number) {
    this.#cell.markSeen(trackIds, ttlMs);
  }

  nextOffset(increment: number, ttlMs: number) {
    return this.#cell.nextOffset(increment, ttlMs);
  }

  queueLength() {
    return this.#cell.queueLength();
  }

  resetCursor() {
    this.#cell.resetCursor();
  }

  alarm() {
    this.#cell.expire();
  }
}
