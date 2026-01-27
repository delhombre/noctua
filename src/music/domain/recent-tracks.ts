import type { Track } from "@/music/domain/track";

export const addRecentTrack = (recent: Track[], track: Track, limit = 5): Track[] => {
  const withoutCurrent = recent.filter((item) => item.id !== track.id);
  return [track, ...withoutCurrent].slice(0, limit);
};
