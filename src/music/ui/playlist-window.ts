import type { Track } from "@/music/domain/track";

export interface PlaylistWindowInput {
  index: number;
  keepHistory: number;
  playlist: Track[];
}

export interface PlaylistWindowResult {
  index: number;
  playlist: Track[];
}

export const trimPlaylistWindow = ({ playlist, index, keepHistory }: PlaylistWindowInput): PlaylistWindowResult => {
  if (playlist.length === 0) {
    return { index: 0, playlist };
  }

  const safeHistory = Math.max(0, Math.floor(keepHistory));
  const clampedIndex = Math.min(Math.max(0, Math.floor(index)), playlist.length - 1);

  if (clampedIndex <= safeHistory) {
    return { index: clampedIndex, playlist };
  }

  const start = clampedIndex - safeHistory;
  const trimmed = playlist.slice(start);

  return {
    index: clampedIndex - start,
    playlist: trimmed,
  };
};
