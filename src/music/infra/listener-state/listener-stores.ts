import type { PlaylistCacheStore } from "@/music/application/ports/playlist-cache-store";
import type { UserTrackCursor } from "@/music/application/ports/user-track-cursor";
import type { UserTrackHistory } from "@/music/application/ports/user-track-history";
import type { UserTrackQueue } from "@/music/application/ports/user-track-queue";
import {
  createDurablePlaylistCache,
  createDurableTrackCursor,
  createDurableTrackHistory,
  createDurableTrackQueue,
  type ListenerStateNamespace,
} from "@/music/infra/listener-state/durable-listener-stores";
import { createRedisPlaylistCache } from "@/music/infra/redis/redis-playlist-cache-store";
import { createRedisTrackCursor } from "@/music/infra/redis/redis-track-cursor";
import { createRedisTrackHistory } from "@/music/infra/redis/redis-track-history";
import { createRedisTrackQueue } from "@/music/infra/redis/redis-track-queue";

export interface ListenerStores {
  cache: PlaylistCacheStore;
  cursor: UserTrackCursor;
  history: UserTrackHistory;
  queue: UserTrackQueue;
}

declare global {
  var __noctuaListenerState: ListenerStateNamespace | undefined;
}

/**
 * The Workers entry hands over its Durable Object namespace here before it
 * serves a request. Nothing provides it on Node and k8s, which keep Redis.
 * The namespace goes through globalThis rather than an import of
 * `cloudflare:workers`, so `next build` never sees a Workers-only module.
 */
export const provideListenerState = (namespace: ListenerStateNamespace | undefined): void => {
  globalThis.__noctuaListenerState = namespace;
};

export const createListenerStores = (): ListenerStores => {
  const namespace = globalThis.__noctuaListenerState;

  if (namespace) {
    return {
      cache: createDurablePlaylistCache(namespace),
      cursor: createDurableTrackCursor(namespace),
      history: createDurableTrackHistory(namespace),
      queue: createDurableTrackQueue(namespace),
    };
  }

  return {
    cache: createRedisPlaylistCache(),
    cursor: createRedisTrackCursor(),
    history: createRedisTrackHistory(),
    queue: createRedisTrackQueue(),
  };
};
