import type { Track } from "@/domain/track";

export interface CatalogQuery {
  readonly limit: number;
  readonly offset: number;
  /** Tracks matching more of these tags come first; any one of them is enough. */
  readonly tags: readonly string[];
}

/** A source of playable tracks. Returns an empty list when it has nothing or cannot be reached. */
export interface MusicCatalog {
  listTracks(query: CatalogQuery): Promise<readonly Track[]>;
}
