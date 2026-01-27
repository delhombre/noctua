import type { MusicCatalog } from "@/music/application/ports/music-catalog";
import type { UserTrackHistory } from "@/music/application/ports/user-track-history";
import type { UserTrackQueue } from "@/music/application/ports/user-track-queue";
import type { Track } from "@/music/domain/track";

export type FetchNextTracksInput = {
  userId: string;
  tags: string[];
  limit: number;
  batchSize?: number;
};

const filterUnseen = (tracks: Track[], seen: Set<string>): Track[] => tracks.filter((track) => !seen.has(track.id));

export async function fetchNextTracks(
  catalog: MusicCatalog,
  queue: UserTrackQueue,
  history: UserTrackHistory,
  input: FetchNextTracksInput
): Promise<Track[]> {
  const batchSize = input.batchSize ?? Math.max(input.limit * 2, 12);

  const queueLength = await queue.getLength(input.userId);

  if (queueLength < input.limit) {
    const seenIds = await history.getSeenTrackIds(input.userId);
    const fetched = await catalog.listTracks({ tags: input.tags, limit: batchSize });
    const filtered = filterUnseen(fetched, seenIds);

    if (filtered.length > 0) {
      await queue.enqueue(input.userId, filtered);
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
