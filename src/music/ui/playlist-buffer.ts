import type { Track } from "@/music/domain/track";

export interface PrefetchInput {
  currentIndex: number;
  threshold: number;
  total: number;
}

export const shouldPrefetch = ({ currentIndex, total, threshold }: PrefetchInput): boolean => {
  if (total <= 0) {
    return false;
  }

  const remaining = total - currentIndex - 1;
  return remaining <= threshold;
};

export const mergeTracks = (existing: Track[], incoming: Track[]): Track[] => {
  if (incoming.length === 0) {
    return existing;
  }

  const seen = new Set(existing.map((track) => track.id));
  const merged = [...existing];

  for (const track of incoming) {
    if (seen.has(track.id)) {
      continue;
    }

    seen.add(track.id);
    merged.push(track);
  }

  return merged;
};
