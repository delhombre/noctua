import { z } from "zod";
import type { CatalogQuery, MusicCatalog } from "@/application/ports/music-catalog.port";
import type { Track, TrackCredit } from "@/domain/track";

const JAMENDO_TRACKS_URL = "https://api.jamendo.com/v3.0/tracks/";

const jamendoTrackSchema = z.object({
  artist_name: z.string(),
  audio: z.url(),
  id: z.string(),
  image: z.string().optional(),
  license_ccurl: z.string().optional(),
  name: z.string(),
  shareurl: z.string().optional(),
});

const jamendoAnswerSchema = z.object({ results: z.array(jamendoTrackSchema) });

type JamendoTrack = z.infer<typeof jamendoTrackSchema>;

export interface JamendoCatalogOptions {
  readonly clientId: string;
  readonly fetcher?: typeof fetch;
}

/** The Jamendo API (https://developer.jamendo.com/v3.0/tracks) as a music catalogue. */
export function createJamendoCatalog(options: JamendoCatalogOptions): MusicCatalog {
  const fetcher = options.fetcher ?? fetch;

  return {
    listTracks: async (query) => {
      try {
        const response = await fetcher(buildTracksUrl(options.clientId, query));
        if (!response.ok) {
          console.error(`Jamendo answered ${response.status}`);
          return [];
        }

        const answer = jamendoAnswerSchema.safeParse(await response.json());
        if (!answer.success) {
          console.error("Jamendo answered in an unexpected shape");
          return [];
        }

        return answer.data.results.map(toTrack);
      } catch (error) {
        console.error("Jamendo could not be reached", error);
        return [];
      }
    },
  };
}

function buildTracksUrl(clientId: string, query: CatalogQuery): string {
  const url = new URL(JAMENDO_TRACKS_URL);
  url.searchParams.set("client_id", clientId);
  url.searchParams.set("format", "json");
  // Any of the tags; tracks matching more of them come first.
  url.searchParams.set("fuzzytags", query.tags.join("+"));
  url.searchParams.set("limit", String(query.limit));
  url.searchParams.set("offset", String(query.offset));
  // mp32 is the good-quality VBR stream; the default, mp31, is 96 kb/s.
  url.searchParams.set("audioformat", "mp32");
  url.searchParams.set("imagesize", "300");
  return url.toString();
}

function toTrack(track: JamendoTrack): Track {
  const credit: TrackCredit = {
    ...(track.license_ccurl ? { licenseUrl: track.license_ccurl } : {}),
    ...(track.shareurl ? { trackUrl: track.shareurl } : {}),
  };

  return {
    artist: track.artist_name,
    id: track.id,
    streamUrl: track.audio,
    title: track.name,
    ...(track.image ? { imageUrl: track.image } : {}),
    ...(Object.keys(credit).length > 0 ? { credit } : {}),
  };
}
