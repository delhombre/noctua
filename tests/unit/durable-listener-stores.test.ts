import { expect, it } from "vitest";
import {
  createDurablePlaylistCache,
  createDurableTrackCursor,
  createDurableTrackHistory,
  createDurableTrackQueue,
  type ListenerStateNamespace,
  type ListenerStateStub,
  namespaceFromBinding,
} from "@/music/infra/listener-state/durable-listener-stores";
import {
  createListenerStateCell,
  type ListenerStateStorage,
  type StoredEntry,
} from "@/music/infra/listener-state/listener-state-cell";
import { describeListenerStores, ttlSeconds } from "./listener-state-contract";

const createFakeNamespace = (clock: { now: number }) => {
  const cells = new Map<string, ReturnType<typeof createListenerStateCell>>();

  const cellFor = (listenerId: string) => {
    let cell = cells.get(listenerId);

    if (!cell) {
      const entries = new Map<string, StoredEntry<unknown>>();
      const storage: ListenerStateStorage = {
        keys: () => [...entries.keys()],
        read: <T>(key: string) => structuredClone(entries.get(key)) as StoredEntry<T> | undefined,
        remove: (key) => {
          entries.delete(key);
        },
        scheduleAlarm: () => undefined,
        write: (key, entry) => {
          entries.set(key, structuredClone(entry));
        },
      };
      cell = createListenerStateCell({ now: () => clock.now, storage });
      cells.set(listenerId, cell);
    }

    return cell;
  };

  // A Durable Object stub answers asynchronously, one call at a time.
  const stubFor = (listenerId: string): ListenerStateStub => {
    const cell = cellFor(listenerId);

    return {
      cacheGet: async (key) => cell.cacheGet(key),
      cacheSet: async (key, value, ttlMs) => cell.cacheSet(key, value, ttlMs),
      dequeue: async (count) => cell.dequeue(count),
      enqueue: async (tracks, ttlMs) => cell.enqueue(tracks, ttlMs),
      getSeen: async () => cell.getSeen(),
      markSeen: async (ids, ttlMs) => cell.markSeen(ids, ttlMs),
      nextOffset: async (increment, ttlMs) => cell.nextOffset(increment, ttlMs),
      queueLength: async () => cell.queueLength(),
      resetCursor: async () => cell.resetCursor(),
    };
  };

  const namespace: ListenerStateNamespace = { get: stubFor };
  return namespace;
};

describeListenerStores("durable object", () => {
  const clock = { now: 1_000_000 };
  const namespace = createFakeNamespace(clock);

  return {
    advanceSeconds: (seconds) => {
      clock.now += seconds * 1000;
    },
    cache: createDurablePlaylistCache(namespace),
    cursor: createDurableTrackCursor(namespace, { ttlSeconds }),
    history: createDurableTrackHistory(namespace, { ttlSeconds }),
    queue: createDurableTrackQueue(namespace, { ttlSeconds }),
  };
});

it("resolves a listener to the Durable Object named after its id", () => {
  const ids: string[] = [];
  const stub = {} as ListenerStateStub;
  const namespace = namespaceFromBinding({
    get: (id) => {
      ids.push(`get:${String(id)}`);
      return stub;
    },
    idFromName: (name) => `id-of-${name}`,
  });

  expect(namespace.get("listener-1")).toBe(stub);
  expect(ids).toEqual(["get:id-of-listener-1"]);
});
