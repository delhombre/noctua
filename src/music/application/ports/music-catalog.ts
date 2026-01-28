import type { Track } from "@/music/domain/track";

export type MusicCatalogQuery = {
  tags: string[];
  limit: number;
  offset?: number;
};

export type MusicCatalog = {
  listTracks(query: MusicCatalogQuery): Promise<Track[]>;
};
