import { describe, expect, it, vi } from "vitest";
import type { MusicCatalog } from "@/music/application/ports/music-catalog";
import type { UserTrackCursor } from "@/music/application/ports/user-track-cursor";
import type { UserTrackHistory } from "@/music/application/ports/user-track-history";
import type { UserTrackQueue } from "@/music/application/ports/user-track-queue";
import { fetchNextTracks } from "@/music/application/use-cases/fetch-next-tracks";
import type { Track } from "@/music/domain/track";

const createTrack = (id: string): Track => ({
  artist: "Noctua",
  id,
  streamUrl: `https://example.com/${id}.mp3`,
  title: `Track ${id}`,
});

const createQueue = (initial: Track[] = []) => {
  const items = [...initial];

  const queue: UserTrackQueue = {
    dequeue: (_userId, count) => Promise.resolve(items.splice(0, count)),
    enqueue: (_userId, tracks) => {
      items.push(...tracks);
      return Promise.resolve();
    },
    getLength: (_userId) => Promise.resolve(items.length),
  };

  return { items, queue };
};

const createHistory = (initial: string[] = []) => {
  const seen = new Set(initial);

  const history: UserTrackHistory = {
    addSeen: (_userId, trackIds) => {
      for (const id of trackIds) {
        seen.add(id);
      }

      return Promise.resolve();
    },
    getSeenTrackIds: () => Promise.resolve(new Set(seen)),
  };

  return { history, seen };
};

describe("fetchNextTracks", () => {
  it("returns tracks from the queue without calling the catalog", async () => {
    const { queue, items } = createQueue([createTrack("a"), createTrack("b"), createTrack("c")]);
    const { history, seen } = createHistory();
    const catalog: MusicCatalog = {
      listTracks: vi.fn().mockResolvedValue([]),
    };

    const result = await fetchNextTracks(
      {
        catalog,
        history,
        queue,
      },
      {
        limit: 2,
        tags: ["relax"],
        userId: "user-1",
      }
    );

    expect(result.map((track) => track.id)).toEqual(["a", "b"]);
    expect(items.map((track) => track.id)).toEqual(["c"]);
    expect(seen.has("a")).toBe(true);
    expect(seen.has("b")).toBe(true);
    expect(catalog.listTracks).not.toHaveBeenCalled();
  });

  it("refills from the catalog and filters seen tracks", async () => {
    const { queue } = createQueue();
    const { history, seen } = createHistory(["track-2"]);
    const catalog: MusicCatalog = {
      listTracks: vi.fn().mockResolvedValue([createTrack("track-1"), createTrack("track-2"), createTrack("track-3")]),
    };

    const result = await fetchNextTracks(
      {
        catalog,
        history,
        queue,
      },
      {
        batchSize: 3,
        limit: 2,
        tags: ["ambient"],
        userId: "user-2",
      }
    );

    expect(result.map((track) => track.id)).toEqual(["track-1", "track-3"]);
    expect(seen.has("track-1")).toBe(true);
    expect(seen.has("track-3")).toBe(true);
    expect(catalog.listTracks).toHaveBeenCalledOnce();
  });

  it("uses the cursor offset when provided", async () => {
    const { queue } = createQueue();
    const { history } = createHistory();
    const catalog: MusicCatalog = {
      listTracks: vi.fn().mockResolvedValue([createTrack("one"), createTrack("two")]),
    };
    const cursor: UserTrackCursor = {
      nextOffset: vi.fn().mockResolvedValue(12),
      reset: vi.fn().mockResolvedValue(undefined),
    };

    await fetchNextTracks(
      {
        catalog,
        cursor,
        history,
        queue,
      },
      {
        batchSize: 2,
        limit: 2,
        tags: ["lofi"],
        userId: "user-3",
      }
    );

    expect(catalog.listTracks).toHaveBeenCalledWith({ limit: 2, offset: 12, tags: ["lofi"] });
  });

  it("falls back to fetched tracks when all are seen", async () => {
    const { queue } = createQueue();
    const { history } = createHistory(["one", "two"]);
    const catalog: MusicCatalog = {
      listTracks: vi.fn().mockResolvedValue([createTrack("one"), createTrack("two")]),
    };

    const result = await fetchNextTracks(
      {
        catalog,
        history,
        queue,
      },
      {
        batchSize: 2,
        limit: 2,
        tags: ["chill"],
        userId: "user-4",
      }
    );

    expect(result.map((track) => track.id)).toEqual(["one", "two"]);
  });
});
