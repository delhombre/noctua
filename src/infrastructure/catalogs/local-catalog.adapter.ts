import type { MusicCatalog } from "@/application/ports/music-catalog.port";
import type { Track } from "@/domain/track";

/**
 * Three Creative Commons tracks from Jamendo, shipped in `public/audio` and credited like the
 * catalogue's own: their licences ask for the artist and the licence to be named.
 */
const LOCAL_TRACKS: readonly Track[] = [
  {
    artist: "Moonwalk",
    credit: {
      licenseUrl: "https://creativecommons.org/licenses/by/3.0/",
      trackUrl: "https://www.jamendo.com/track/2037612",
    },
    id: "local-slow-and-steady",
    streamUrl: "/audio/slow-and-steady.mp3",
    title: "Slow and Steady",
  },
  {
    artist: "Zoltan Percsich",
    credit: {
      licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/",
      trackUrl: "https://www.jamendo.com/track/838195",
    },
    id: "local-liquid-light",
    streamUrl: "/audio/liquid-light.mp3",
    title: "Liquid Light",
  },
  {
    artist: "bog",
    credit: {
      licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/",
      trackUrl: "https://www.jamendo.com/track/1257130",
    },
    id: "local-dybass",
    streamUrl: "/audio/dybass.mp3",
    title: "Dybass",
  },
];

/** The tracks shipped with the app, played when Jamendo has nothing to give. */
export const localCatalog: MusicCatalog = {
  listTracks: ({ limit, offset }) => Promise.resolve(LOCAL_TRACKS.slice(offset, offset + limit)),
};
