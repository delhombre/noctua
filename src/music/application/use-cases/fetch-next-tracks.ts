import type { MusicCatalog } from "@/music/application/ports/music-catalog";
import type { UserTrackCursor } from "@/music/application/ports/user-track-cursor";
import type { UserTrackHistory } from "@/music/application/ports/user-track-history";
import type { UserTrackQueue } from "@/music/application/ports/user-track-queue";
import type { Track } from "@/music/domain/track";

export interface FetchNextTracksInput {
  batchSize?: number;
  limit: number;
  tags: string[];
  userId: string;
}

export interface FetchNextTracksDeps {
  catalog: MusicCatalog;
  cursor?: UserTrackCursor;
  history: UserTrackHistory;
  queue: UserTrackQueue;
}

const filterUnseen = (tracks: Track[], seen: Set<string>): Track[] => tracks.filter((track) => !seen.has(track.id));

export async function fetchNextTracks(deps: FetchNextTracksDeps, input: FetchNextTracksInput): Promise<Track[]> {
  const { catalog, queue, history, cursor } = deps;
  const batchSize = input.batchSize ?? Math.max(input.limit * 2, 12);

  const queueLength = await queue.getLength(input.userId);

  if (queueLength < input.limit) {
    const seenIds = await history.getSeenTrackIds(input.userId);
    const offset = cursor ? await cursor.nextOffset(input.userId, batchSize) : undefined;
    let fetched = await catalog.listTracks({ limit: batchSize, offset, tags: input.tags });
    let filtered = filterUnseen(fetched, seenIds);

    if (filtered.length === 0 && cursor) {
      await cursor.reset(input.userId);
      fetched = await catalog.listTracks({ limit: batchSize, offset: 0, tags: input.tags });
      filtered = filterUnseen(fetched, seenIds);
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

  return tracks;
}
