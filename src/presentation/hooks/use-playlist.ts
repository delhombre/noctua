import { useCallback, useEffect, useRef, useState } from "react";
import type { FoundTracks } from "@/application/find-tracks";
import type { TrackPageRequest } from "@/application/track-page-request";
import { chooseTracksToQueue, type HeardTracks, rememberHeard } from "@/domain/listening-history";
import {
  appendTracks,
  createPlaylist,
  currentTrack,
  needsMoreTracks,
  type Playlist,
  skipBack,
  skipForward,
  upcomingTracks,
} from "@/domain/playlist";
import type { TrackId } from "@/domain/track";
import { readHeardTracks, writeHeardTracks } from "@/presentation/heard-tracks-storage";
import {
  type RefillOutcome,
  recordRefill,
  startRefillSchedule,
  waitBeforeRefill,
} from "@/presentation/refill-schedule";

export type LoadTracks = (page: TrackPageRequest) => Promise<FoundTracks>;

const PAGE_SIZE = 10;

/** One move through the queue. `turn` changes on every move, also when it lands on the same track. */
interface QueueState {
  readonly playlist: Playlist;
  readonly turn: number;
}

/**
 * The listener's queue: starts from the tracks the page was rendered with, fetches the next page
 * before the queue runs dry, and leaves out what this browser has already heard.
 */
export function usePlaylist(initial: FoundTracks, loadTracks: LoadTracks) {
  const [queue, setQueue] = useState<QueueState>(() => ({ playlist: createPlaylist(initial.tracks), turn: 0 }));
  const [attempt, setAttempt] = useState(0);
  const playlistRef = useRef(queue.playlist);
  playlistRef.current = queue.playlist;
  const scheduleRef = useRef(startRefillSchedule(initial.nextOffset));
  const heardRef = useRef<HeardTracks>([]);
  const isLoadingRef = useRef(false);

  // The history lives in this browser only, so the first page is sorted once it can be read.
  useEffect(() => {
    heardRef.current = readHeardTracks(window.localStorage);
    setQueue((current) =>
      current.turn === 0
        ? { playlist: createPlaylist(chooseTracksToQueue(current.playlist.tracks, heardRef.current)), turn: 0 }
        : current
    );
  }, []);

  const wantsMore = needsMoreTracks(queue.playlist);

  // biome-ignore lint/correctness/useExhaustiveDependencies: `attempt` re-runs the effect once a request settles or a wait ends, even when the queue did not change.
  useEffect(() => {
    if (!wantsMore || isLoadingRef.current) {
      return;
    }

    const wait = waitBeforeRefill(scheduleRef.current, Date.now());
    if (wait > 0) {
      const timeoutId = window.setTimeout(() => setAttempt((count) => count + 1), wait);
      return () => window.clearTimeout(timeoutId);
    }

    const settle = (outcome: RefillOutcome) => {
      scheduleRef.current = recordRefill(scheduleRef.current, outcome, Date.now());
    };

    isLoadingRef.current = true;
    loadTracks({ limit: PAGE_SIZE, offset: scheduleRef.current.offset })
      .then((found) => {
        const queued = chooseTracksToQueue(found.tracks, heardRef.current);
        const grown = appendTracks(playlistRef.current, queued);
        settle({ kind: grown === playlistRef.current ? "nothing-new" : "added", nextOffset: found.nextOffset });
        setQueue((current) => ({ playlist: appendTracks(current.playlist, queued), turn: current.turn }));
      })
      .catch(() => settle({ kind: "failed" }))
      .finally(() => {
        isLoadingRef.current = false;
        setAttempt((count) => count + 1);
      });
  }, [attempt, loadTracks, wantsMore]);

  const markHeard = useCallback((id: TrackId) => {
    heardRef.current = rememberHeard(heardRef.current, id);
    writeHeardTracks(window.localStorage, heardRef.current);
  }, []);

  const move = useCallback((step: (playlist: Playlist) => Playlist) => {
    setQueue((current) => ({ playlist: step(current.playlist), turn: current.turn + 1 }));
  }, []);
  const goToNext = useCallback(() => move(skipForward), [move]);
  const goToPrevious = useCallback(() => move(skipBack), [move]);

  return {
    canNavigate: queue.playlist.tracks.length > 1,
    goToNext,
    goToPrevious,
    markHeard,
    nextTrack: upcomingTracks(queue.playlist, 1)[0],
    track: currentTrack(queue.playlist),
    turn: queue.turn,
    upcoming: upcomingTracks(queue.playlist, 5),
  };
}
