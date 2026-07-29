import type { Track } from "@/music/domain/track";

export interface PlaylistResponse {
  recycled: boolean;
  tracks: Track[];
}

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null;

export const parsePlaylistResponse = (payload: unknown): PlaylistResponse => {
  if (!isRecord(payload)) {
    return { recycled: false, tracks: [] };
  }

  const tracks = Array.isArray(payload.tracks) ? (payload.tracks as Track[]) : [];
  const recycled = payload.recycled === true;

  return { recycled, tracks };
};
