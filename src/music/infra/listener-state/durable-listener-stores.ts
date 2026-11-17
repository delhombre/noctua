import type { PlaylistCacheStore } from "@/music/application/ports/playlist-cache-store";
import type { UserTrackCursor } from "@/music/application/ports/user-track-cursor";
import type { UserTrackHistory } from "@/music/application/ports/user-track-history";
import type { UserTrackQueue } from "@/music/application/ports/user-track-queue";
import type { Track } from "@/music/domain/track";

/** What a listener's Durable Object answers to. Every call is a network hop, so there is no chatty API here. */
export interface ListenerStateStub {
  cacheGet(key: string): Promise<string | null>;
  cacheSet(key: string, value: string, ttlMs: number): Promise<void>;
  dequeue(count: number): Promise<Track[]>;
  enqueue(tracks: Track[], ttlMs: number): Promise<void>;
  getSeen(): Promise<string[]>;
  markSeen(trackIds: string[], ttlMs: number): Promise<void>;
  nextOffset(increment: number, ttlMs: number): Promise<number>;
  queueLength(): Promise<number>;
  resetCursor(): Promise<void>;
}

/** One Durable Object instance per listener id. */
export interface ListenerStateNamespace {
  get(listenerId: string): ListenerStateStub;
}

/** The slice of a Workers `DurableObjectNamespace` this adapter relies on. */
export interface DurableObjectBinding<Stub> {
  get(id: unknown): Stub;
  idFromName(name: string): unknown;
}

export const namespaceFromBinding = (binding: DurableObjectBinding<ListenerStateStub>): ListenerStateNamespace => ({
  get: (listenerId) => binding.get(binding.idFromName(listenerId)),
});

export interface DurableStoreOptions {
  ttlSeconds?: number;
}

const toMs = (seconds: number) => seconds * 1000;

const defaultCursorTtlSeconds = 60 * 60 * 24 * 7;
const defaultHistoryTtlSeconds = 60 * 60 * 24 * 30;
const defaultQueueTtlSeconds = 60 * 60 * 24 * 7;

export const createDurableTrackCursor = (
  namespace: ListenerStateNamespace,
  options: DurableStoreOptions = {}
): UserTrackCursor => {
  const ttlMs = toMs(options.ttlSeconds ?? defaultCursorTtlSeconds);

  return {
    nextOffset: (userId, increment) => namespace.get(userId).nextOffset(increment, ttlMs),
    reset: (userId) => namespace.get(userId).resetCursor(),
  };
};

export const createDurableTrackHistory = (
  namespace: ListenerStateNamespace,
  options: DurableStoreOptions = {}
): UserTrackHistory => {
  const ttlMs = toMs(options.ttlSeconds ?? defaultHistoryTtlSeconds);

  return {
    addSeen: async (userId, trackIds) => {
      const ids = trackIds.filter((id) => id.length > 0);

      if (ids.length === 0) {
        return;
      }

      await namespace.get(userId).markSeen(ids, ttlMs);
    },
    getSeenTrackIds: async (userId) => new Set(await namespace.get(userId).getSeen()),
  };
};

export const createDurableTrackQueue = (
  namespace: ListenerStateNamespace,
  options: DurableStoreOptions = {}
): UserTrackQueue => {
  const ttlMs = toMs(options.ttlSeconds ?? defaultQueueTtlSeconds);

  return {
    dequeue: async (userId, count) => {
      if (count <= 0) {
        return [];
      }

      return await namespace.get(userId).dequeue(count);
    },
    enqueue: async (userId, tracks) => {
      if (tracks.length === 0) {
        return;
      }

      await namespace.get(userId).enqueue(tracks, ttlMs);
    },
    getLength: (userId) => namespace.get(userId).queueLength(),
  };
};

export const createDurablePlaylistCache = (namespace: ListenerStateNamespace): PlaylistCacheStore => ({
  get: (userId, key) => namespace.get(userId).cacheGet(key),
  set: (userId, key, value, ttlSeconds) => namespace.get(userId).cacheSet(key, value, toMs(ttlSeconds)),
});
