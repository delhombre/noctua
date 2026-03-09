import type { MusicCatalog } from "@/music/application/ports/music-catalog";
import type { UserTrackCursor } from "@/music/application/ports/user-track-cursor";
import type { UserTrackHistory } from "@/music/application/ports/user-track-history";
import type { UserTrackQueue } from "@/music/application/ports/user-track-queue";
import type { Track } from "@/music/domain/track";

export interface FetchNextTracksWithMetaInput {
  batchSize?: number;
  limit: number;
  tags: string[];
  userId: string;
}

export interface FetchNextTracksWithMetaDeps {
  catalog: MusicCatalog;
  cursor?: UserTrackCursor;
  history: UserTrackHistory;
  queue: UserTrackQueue;
}

export interface FetchNextTracksWithMetaResult {
  recycled: boolean;
  tracks: Track[];
}

const filterUnseen = (tracks: Track[], seen: Set<string>): Track[] => tracks.filter((track) => !seen.has(track.id));

export const fetchNextTracksWithMeta = async (
  deps: FetchNextTracksWithMetaDeps,
  input: FetchNextTracksWithMetaInput
): Promise<FetchNextTracksWithMetaResult> => {
  const { catalog, queue, history, cursor } = deps;
  const batchSize = input.batchSize ?? Math.max(input.limit * 2, 12);
  let recycled = false;

  const queueLength = await queue.getLength(input.userId);

  if (queueLength < input.limit) {
    const seenIds = await history.getSeenTrackIds(input.userId);
    const offset = cursor ? await cursor.nextOffset(input.userId, batchSize) : undefined;
    let fetched = await catalog.listTracks({ tags: input.tags, limit: batchSize, offset });
    let filtered = filterUnseen(fetched, seenIds);

    if (filtered.length === 0 && cursor) {
      await cursor.reset(input.userId);
      fetched = await catalog.listTracks({ tags: input.tags, limit: batchSize, offset: 0 });
      filtered = filterUnseen(fetched, seenIds);
    }

    if (filtered.length === 0 && fetched.length > 0) {
      recycled = true;
    }

    const toEnqueue = filtered.length > 0 ? filtered : fetched;

    if (toEnqueue.length > 0) {
      await queue.enqueue(input.userId, toEnqueue);
    }
  }

  const tracks = await queue.dequeue(input.userId, input.limit);

  if (tracks.length > 0) {
    await history.addSeen(
      input.userId,
      tracks.map((track) => track.id)
    );
  }

  return { tracks, recycled };
};
