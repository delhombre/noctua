import type { Track } from "@/domain/track";

/** The tracks queued for a listener and the one playing. Never mutated: each move returns a new playlist. */
export interface Playlist {
  readonly index: number;
  readonly tracks: readonly Track[];
}

/** Tracks kept behind the current one, so "previous" still works without the list growing forever. */
const TRACKS_KEPT_BEHIND = 2;
/** When this few tracks are left ahead, it is time to fetch more. */
const REFILL_THRESHOLD = 3;

export const createPlaylist = (tracks: readonly Track[]): Playlist => ({ index: 0, tracks });

export const currentTrack = (playlist: Playlist): Track | undefined => playlist.tracks[playlist.index];

export const upcomingTracks = (playlist: Playlist, count: number): readonly Track[] =>
  playlist.tracks.slice(playlist.index + 1, playlist.index + 1 + count);

export const needsMoreTracks = (playlist: Playlist): boolean =>
  playlist.tracks.length - playlist.index - 1 <= REFILL_THRESHOLD;

/** Past the last track, the queue starts over from the oldest track it holds: a repeat beats silence. */
export const skipForward = (playlist: Playlist): Playlist => {
  if (playlist.index + 1 >= playlist.tracks.length) {
    return { index: 0, tracks: playlist.tracks };
  }

  return dropOldTracks({ index: playlist.index + 1, tracks: playlist.tracks });
};

export const skipBack = (playlist: Playlist): Playlist =>
  playlist.index === 0 ? playlist : { index: playlist.index - 1, tracks: playlist.tracks };

export const appendTracks = (playlist: Playlist, incoming: readonly Track[]): Playlist => {
  const held = new Set(playlist.tracks.map(({ id }) => id));
  const fresh = incoming.filter(({ id }) => {
    if (held.has(id)) {
      return false;
    }
    held.add(id);
    return true;
  });

  return fresh.length === 0 ? playlist : { index: playlist.index, tracks: [...playlist.tracks, ...fresh] };
};

const dropOldTracks = (playlist: Playlist): Playlist => {
  const start = Math.max(0, playlist.index - TRACKS_KEPT_BEHIND);
  return start === 0 ? playlist : { index: playlist.index - start, tracks: playlist.tracks.slice(start) };
};
