import { beforeEach, describe, expect, it } from "vitest";
import type { PlaylistCacheStore } from "@/music/application/ports/playlist-cache-store";
import type { UserTrackCursor } from "@/music/application/ports/user-track-cursor";
import type { UserTrackHistory } from "@/music/application/ports/user-track-history";
import type { UserTrackQueue } from "@/music/application/ports/user-track-queue";
import type { Track } from "@/music/domain/track";

export interface ListenerStores {
  advanceSeconds(seconds: number): void;
  cache: PlaylistCacheStore;
  cursor: UserTrackCursor;
  history: UserTrackHistory;
  queue: UserTrackQueue;
}

export const ttlSeconds = 10;

const track = (id: string): Track => ({
  artist: "Noctua",
  id,
  streamUrl: `https://example.com/${id}.mp3`,
  title: id,
});

/**
 * The behavior every listener-state backend must honor, whether it is Redis
 * (Node and k8s) or a Durable Object (Workers). Run it once per backend.
 */
export const describeListenerStores = (name: string, create: () => ListenerStores) => {
  describe(`listener stores (${name})`, () => {
    let stores: ListenerStores;

    beforeEach(() => {
      stores = create();
    });

    describe("cursor", () => {
      it("starts at zero and advances by the requested increment", async () => {
        expect(await stores.cursor.nextOffset("a", 12)).toBe(0);
        expect(await stores.cursor.nextOffset("a", 12)).toBe(12);
        expect(await stores.cursor.nextOffset("a", 5)).toBe(24);
      });

      it("keeps one cursor per listener", async () => {
        await stores.cursor.nextOffset("a", 12);

        expect(await stores.cursor.nextOffset("b", 12)).toBe(0);
      });

      it("goes back to zero after a reset", async () => {
        await stores.cursor.nextOffset("a", 12);
        await stores.cursor.reset("a");

        expect(await stores.cursor.nextOffset("a", 12)).toBe(0);
      });

      it("serves concurrent calls without losing an increment", async () => {
        const offsets = await Promise.all([1, 2, 3, 4, 5].map(() => stores.cursor.nextOffset("a", 10)));

        expect([...offsets].sort((x, y) => x - y)).toEqual([0, 10, 20, 30, 40]);
      });

      it("forgets the cursor once its ttl has passed", async () => {
        await stores.cursor.nextOffset("a", 12);
        stores.advanceSeconds(ttlSeconds + 1);

        expect(await stores.cursor.nextOffset("a", 12)).toBe(0);
      });

      it("renews the ttl on every call", async () => {
        await stores.cursor.nextOffset("a", 12);
        stores.advanceSeconds(ttlSeconds - 1);
        await stores.cursor.nextOffset("a", 12);
        stores.advanceSeconds(ttlSeconds - 1);

        expect(await stores.cursor.nextOffset("a", 12)).toBe(24);
      });
    });

    describe("history", () => {
      it("is empty for an unknown listener", async () => {
        expect(await stores.history.getSeenTrackIds("a")).toEqual(new Set());
      });

      it("collects distinct ids and ignores empty ones", async () => {
        await stores.history.addSeen("a", ["t1", "", "t2"]);
        await stores.history.addSeen("a", ["t2", "t3"]);

        expect(await stores.history.getSeenTrackIds("a")).toEqual(new Set(["t1", "t2", "t3"]));
      });

      it("keeps one history per listener", async () => {
        await stores.history.addSeen("a", ["t1"]);

        expect(await stores.history.getSeenTrackIds("b")).toEqual(new Set());
      });

      it("forgets the history once its ttl has passed", async () => {
        await stores.history.addSeen("a", ["t1"]);
        stores.advanceSeconds(ttlSeconds + 1);

        expect(await stores.history.getSeenTrackIds("a")).toEqual(new Set());
      });
    });

    describe("queue", () => {
      it("is empty for an unknown listener", async () => {
        expect(await stores.queue.getLength("a")).toBe(0);
        expect(await stores.queue.dequeue("a", 3)).toEqual([]);
      });

      it("hands tracks back first in, first out", async () => {
        await stores.queue.enqueue("a", [track("t1"), track("t2")]);
        await stores.queue.enqueue("a", [track("t3")]);

        expect(await stores.queue.getLength("a")).toBe(3);
        expect(await stores.queue.dequeue("a", 2)).toEqual([track("t1"), track("t2")]);
        expect(await stores.queue.getLength("a")).toBe(1);
        expect(await stores.queue.dequeue("a", 5)).toEqual([track("t3")]);
        expect(await stores.queue.getLength("a")).toBe(0);
      });

      it("returns nothing for a count of zero or less and keeps the queue intact", async () => {
        await stores.queue.enqueue("a", [track("t1")]);

        expect(await stores.queue.dequeue("a", 0)).toEqual([]);
        expect(await stores.queue.dequeue("a", -2)).toEqual([]);
        expect(await stores.queue.getLength("a")).toBe(1);
      });

      it("keeps one queue per listener", async () => {
        await stores.queue.enqueue("a", [track("t1")]);

        expect(await stores.queue.getLength("b")).toBe(0);
      });

      it("forgets the queue once its ttl has passed", async () => {
        await stores.queue.enqueue("a", [track("t1")]);
        stores.advanceSeconds(ttlSeconds + 1);

        expect(await stores.queue.getLength("a")).toBe(0);
      });
    });

    describe("playlist cache", () => {
      it("misses on an unknown key", async () => {
        expect(await stores.cache.get("a", "k")).toBeNull();
      });

      // The caller builds keys that already carry the listener id, so the
      // contract only asks that a key returns what was stored under it.
      it("returns what was stored under the key", async () => {
        await stores.cache.set("a", "noctua:playlist:a:1", "payload", 60);

        expect(await stores.cache.get("a", "noctua:playlist:a:1")).toBe("payload");
        expect(await stores.cache.get("a", "noctua:playlist:a:2")).toBeNull();
      });

      it("expires after its own ttl", async () => {
        await stores.cache.set("a", "k", "payload", 5);
        stores.advanceSeconds(6);

        expect(await stores.cache.get("a", "k")).toBeNull();
      });
    });
  });
};
