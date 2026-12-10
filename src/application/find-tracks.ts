import type { MusicCatalog } from "@/application/ports/music-catalog.port";
import { NIGHT_MOOD_TAGS } from "@/domain/listening-mood";
import type { Track } from "@/domain/track";

export interface FindTracksDeps {
  readonly catalog: MusicCatalog;
  /** Played when the catalogue has nothing: no key, an outage, an empty answer. */
  readonly fallback: MusicCatalog;
}

export interface TrackPage {
  readonly limit: number;
  readonly offset: number;
}

export interface FoundTracks {
  /** Where to read next time. */
  readonly nextOffset: number;
  readonly tracks: readonly Track[];
}

/** One page of music for the listener, read from the catalogue at a position the listener keeps. */
export async function findTracks(deps: FindTracksDeps, page: TrackPage): Promise<FoundTracks> {
  const query = { limit: page.limit, tags: NIGHT_MOOD_TAGS };

  const atOffset = await deps.catalog.listTracks({ ...query, offset: page.offset });
  if (atOffset.length > 0) {
    return { nextOffset: page.offset + atOffset.length, tracks: atOffset };
  }

  if (page.offset > 0) {
    const fromStart = await deps.catalog.listTracks({ ...query, offset: 0 });
    if (fromStart.length > 0) {
      return { nextOffset: fromStart.length, tracks: fromStart };
    }
  }

  return { nextOffset: page.offset, tracks: await deps.fallback.listTracks({ ...query, offset: 0 }) };
}
