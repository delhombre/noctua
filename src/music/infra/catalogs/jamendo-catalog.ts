import type { MusicCatalogQuery } from "@/music/application/ports/music-catalog";
import type { Track, TrackCredit } from "@/music/domain/track";

export interface JamendoTrack {
  artist_name: string;
  audio: string;
  duration?: string | number;
  id: string;
  image?: string;
  license_ccurl?: string;
  name: string;
  shareurl?: string;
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
};

const toCredit = (track: JamendoTrack): TrackCredit | undefined => {
  const credit: TrackCredit = {
    ...(track.license_ccurl ? { licenseUrl: track.license_ccurl } : {}),
    ...(track.shareurl ? { trackUrl: track.shareurl } : {}),
  };

  return Object.keys(credit).length > 0 ? credit : undefined;
};

export const mapJamendoTrack = (track: JamendoTrack): Track => ({
  artist: track.artist_name,
  credit: toCredit(track),
  durationSeconds: toDurationSeconds(track.duration),
  id: track.id,
  imageUrl: track.image,
  streamUrl: track.audio,
  title: track.name,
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
      // mp32 is Jamendo's good-quality VBR stream; the default mp31 is 96 kb/s.
      url.searchParams.set("audioformat", "mp32");
      url.searchParams.set("imagesize", "300");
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
