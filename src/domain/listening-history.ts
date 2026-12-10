import type { Track, TrackId } from "@/domain/track";

/** Ids of the tracks a listener has heard, oldest first. */
export type HeardTracks = readonly TrackId[];

/** Enough to avoid repeats over many evenings, small enough for localStorage. */
const HEARD_LIMIT = 500;

export const rememberHeard = (heard: HeardTracks, id: TrackId): HeardTracks =>
  [...heard.filter((heardId) => heardId !== id), id].slice(-HEARD_LIMIT);

/**
 * The tracks of a fresh page worth queueing: those not heard yet. When every one was heard (a small
 * catalogue, or the local fallback), they are queued again: a repeat is better than silence.
 */
export const chooseTracksToQueue = (page: readonly Track[], heard: HeardTracks): readonly Track[] => {
  const heardIds = new Set(heard);
  const fresh = page.filter(({ id }) => !heardIds.has(id));

  return fresh.length > 0 ? fresh : page;
};
