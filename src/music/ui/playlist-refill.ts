export interface RefillRetryInput {
  isFetching: boolean;
  lastAttemptAt: number;
  min: number;
  now: number;
  retryAfterMs: number;
  total: number;
}

export const shouldRetryRefill = ({
  total,
  min,
  isFetching,
  lastAttemptAt,
  now,
  retryAfterMs,
}: RefillRetryInput): boolean => {
  if (isFetching) {
    return false;
  }

  if (total >= min) {
    return false;
  }

  return now - lastAttemptAt >= retryAfterMs;
};

export interface RefillMergeInput<T extends { id: string }> {
  expanded?: { tracks: T[]; recycled: boolean };
  limit: number;
  primary: { tracks: T[]; recycled: boolean };
}

export interface RefillMergeResult<T extends { id: string }> {
  recycled: boolean;
  tracks: T[];
}

export interface RefillBackoffInput {
  baseDelayMs: number;
  currentDelayMs: number;
  maxDelayMs: number;
  shouldBackoff: boolean;
}

export const getNextRefillDelay = (input: RefillBackoffInput): number => {
  const base = Math.max(0, Math.floor(input.baseDelayMs));
  const max = Math.max(base, Math.floor(input.maxDelayMs));

  if (!input.shouldBackoff) {
    return base;
  }

  const current = Math.max(base, Math.floor(input.currentDelayMs));
  const next = Math.ceil(current * 1.5);
  return Math.min(next, max);
};

const pushUnique = <T extends { id: string }>(input: T[], seen: Set<string>, output: T[], limit: number) => {
  for (const track of input) {
    if (output.length >= limit) {
      return;
    }

    if (seen.has(track.id)) {
      continue;
    }

    seen.add(track.id);
    output.push(track);
  }
};

export const combineRefillResults = <T extends { id: string }>(input: RefillMergeInput<T>): RefillMergeResult<T> => {
  const limit = Math.max(0, Math.floor(input.limit));
  const expanded = input.expanded;
  const expandedRecycled = expanded?.recycled ?? false;

  if (limit === 0) {
    return {
      tracks: [],
      recycled: input.primary.recycled || expandedRecycled,
    };
  }

  if (input.primary.recycled && expanded?.tracks.length) {
    const tracks: T[] = [];
    const seen = new Set<string>();

    pushUnique(expanded.tracks, seen, tracks, limit);

    let usedPrimary = false;
    if (tracks.length < limit) {
      const before = tracks.length;
      pushUnique(input.primary.tracks, seen, tracks, limit);
      usedPrimary = tracks.length > before;
    }

    return {
      tracks,
      recycled: expandedRecycled || usedPrimary,
    };
  }

  const tracks: T[] = [];
  const seen = new Set<string>();

  pushUnique(input.primary.tracks, seen, tracks, limit);
  if (expanded?.tracks.length) {
    pushUnique(expanded.tracks, seen, tracks, limit);
  }

  return {
    tracks,
    recycled: input.primary.recycled || expandedRecycled,
  };
};
