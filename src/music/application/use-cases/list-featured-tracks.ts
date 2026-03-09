import type { MusicCatalog } from "@/music/application/ports/music-catalog";
import type { Track } from "@/music/domain/track";

export interface ListFeaturedTracksInput {
  limit: number;
  shuffle?: boolean;
  tags: string[];
}

export type RandomSource = () => number;

export async function listFeaturedTracks(
  catalog: MusicCatalog,
  input: ListFeaturedTracksInput,
  random: RandomSource = Math.random
): Promise<Track[]> {
  const tracks = await catalog.listTracks({
    tags: input.tags,
    limit: input.limit,
  });

  if (input.shuffle) {
    const shuffled = [...tracks];

    for (let i = shuffled.length - 1; i > 0; i -= 1) {
      const index = Math.floor(random() * (i + 1));
      [shuffled[i], shuffled[index]] = [shuffled[index], shuffled[i]];
    }

    return shuffled.slice(0, input.limit);
  }

  return tracks.slice(0, input.limit);
}
