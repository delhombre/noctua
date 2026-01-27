import type { Track } from "@/music/domain/track";

export const getPreloadTrack = (tracks: Track[], index: number): Track | null => {
  if (tracks.length < 2) {
    return null;
  }

  const nextIndex = (index + 1) % tracks.length;
  return tracks[nextIndex] ?? null;
};
