import type { Track } from "@/music/domain/track";

export interface MusicCatalogQuery {
  limit: number;
  offset?: number;
  tags: string[];
}

export interface MusicCatalog {
  listTracks(query: MusicCatalogQuery): Promise<Track[]>;
}
