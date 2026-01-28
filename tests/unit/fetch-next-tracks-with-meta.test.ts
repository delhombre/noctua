import { describe, expect, it, vi } from "vitest";
import type { MusicCatalog } from "@/music/application/ports/music-catalog";
import type { UserTrackHistory } from "@/music/application/ports/user-track-history";
import type { UserTrackQueue } from "@/music/application/ports/user-track-queue";
import { fetchNextTracksWithMeta } from "@/music/application/use-cases/fetch-next-tracks-with-meta";
import type { Track } from "@/music/domain/track";

const createTrack = (id: string): Track => ({
  id,
  title: `Track ${id}`,
  artist: "Noctua",
  streamUrl: `https://example.com/${id}.mp3`,
});

const createQueue = (initial: Track[] = []) => {
  const items = [...initial];

  const queue: UserTrackQueue = {
    getLength: (_userId) => Promise.resolve(items.length),
    enqueue: (_userId, tracks) => {
      items.push(...tracks);
      return Promise.resolve();
    },
    dequeue: (_userId, count) => Promise.resolve(items.splice(0, count)),
  };

  return { items, queue };
};

const createHistory = (initial: string[] = []) => {
  const seen = new Set(initial);

  const history: UserTrackHistory = {
    getSeenTrackIds: () => Promise.resolve(new Set(seen)),
    addSeen: (_userId, trackIds) => {
      for (const id of trackIds) {
        seen.add(id);
      }

      return Promise.resolve();
    },
  };

  return { seen, history };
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
        queue,
        history,
      },
      {
        userId: "user-1",
        tags: ["ambient"],
        limit: 2,
        batchSize: 2,
      }
    );

    expect(result.recycled).toBe(true);
  });
});
