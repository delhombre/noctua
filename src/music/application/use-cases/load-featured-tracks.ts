import type { MusicCatalog } from "@/music/application/ports/music-catalog";
import type { ListFeaturedTracksInput } from "@/music/application/use-cases/list-featured-tracks";
import { listFeaturedTracks } from "@/music/application/use-cases/list-featured-tracks";
import type { Track } from "@/music/domain/track";

export async function loadFeaturedTracks(
  primaryCatalog: MusicCatalog,
  fallbackCatalog: MusicCatalog,
  input: ListFeaturedTracksInput
): Promise<Track[]> {
  const primary = await listFeaturedTracks(primaryCatalog, input);

  if (primary.length > 0) {
    return primary;
  }

  return listFeaturedTracks(fallbackCatalog, input);
}
