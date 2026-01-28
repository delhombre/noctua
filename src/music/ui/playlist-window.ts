import type { Track } from "@/music/domain/track";

export type PlaylistWindowInput = {
  playlist: Track[];
  index: number;
  keepHistory: number;
};

export type PlaylistWindowResult = {
  playlist: Track[];
  index: number;
};

export const trimPlaylistWindow = ({ playlist, index, keepHistory }: PlaylistWindowInput): PlaylistWindowResult => {
  if (playlist.length === 0) {
    return { playlist, index: 0 };
  }

  const safeHistory = Math.max(0, Math.floor(keepHistory));
  const clampedIndex = Math.min(Math.max(0, Math.floor(index)), playlist.length - 1);

  if (clampedIndex <= safeHistory) {
    return { playlist, index: clampedIndex };
  }

  const start = clampedIndex - safeHistory;
  const trimmed = playlist.slice(start);

  return {
    playlist: trimmed,
    index: clampedIndex - start,
  };
};
