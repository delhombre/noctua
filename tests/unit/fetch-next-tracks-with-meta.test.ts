import { describe, expect, it, vi } from "vitest";
import type { MusicCatalog } from "@/music/application/ports/music-catalog";
import type { UserTrackHistory } from "@/music/application/ports/user-track-history";
import type { UserTrackQueue } from "@/music/application/ports/user-track-queue";
import { fetchNextTracksWithMeta } from "@/music/application/use-cases/fetch-next-tracks-with-meta";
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

describe("fetchNextTracksWithMeta", () => {
  it("marks recycled when all fetched tracks are already seen", async () => {
    const { queue } = createQueue();
    const { history } = createHistory(["one", "two"]);
    const catalog: MusicCatalog = {
      listTracks: vi.fn().mockResolvedValue([createTrack("one"), createTrack("two")]),
    };

    const result = await fetchNextTracksWithMeta(
      {
        catalog,
        history,
        queue,
      },
      {
        batchSize: 2,
        limit: 2,
        tags: ["ambient"],
        userId: "user-1",
      }
    );

    expect(result.recycled).toBe(true);
  });
});
