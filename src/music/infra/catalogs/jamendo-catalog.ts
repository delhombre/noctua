import type { MusicCatalogQuery } from "@/music/application/ports/music-catalog";
import type { Track } from "@/music/domain/track";

export interface JamendoTrack {
  artist_name: string;
  audio: string;
  duration?: string | number;
  id: string;
  image?: string;
  name: string;
}

export interface JamendoCatalogOptions {
  clientId: string;
  fetcher?: typeof fetch;
}

interface JamendoTracksResponse {
  results: JamendoTrack[];
}

const toDurationSeconds = (duration?: string | number): number | undefined => {
  if (typeof duration === "number" && Number.isFinite(duration)) {
    return duration;
  }

  if (typeof duration === "string") {
    const parsed = Number.parseInt(duration, 10);

    if (Number.isFinite(parsed)) {
      return parsed;
    }
  }

  return;
};

export const mapJamendoTrack = (track: JamendoTrack): Track => ({
  id: track.id,
  title: track.name,
  artist: track.artist_name,
  streamUrl: track.audio,
  imageUrl: track.image,
  durationSeconds: toDurationSeconds(track.duration),
});

export const createJamendoCatalog = (options: JamendoCatalogOptions) => {
  const fetcher = options.fetcher ?? fetch;

  return {
    listTracks: async ({ tags, limit, offset }: MusicCatalogQuery) => {
      const url = new URL("https://api.jamendo.com/v3.0/tracks/");

      url.searchParams.set("client_id", options.clientId);
      url.searchParams.set("format", "json");
      url.searchParams.set("tags", tags.join("+"));
      url.searchParams.set("limit", String(limit));
      if (typeof offset === "number" && Number.isFinite(offset)) {
        url.searchParams.set("offset", String(Math.max(0, Math.floor(offset))));
      }

      const response = await fetcher(url.toString());

      if (!response.ok) {
        return [];
      }

      const data = (await response.json()) as JamendoTracksResponse;

      return data.results.map(mapJamendoTrack);
    },
  };
};
