"use client";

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
import { nextRefillDelay } from "@/presentation/refill-backoff";

export type LoadTracks = (page: TrackPageRequest) => Promise<FoundTracks>;

const PAGE_SIZE = 10;

/**
 * The listener's queue: starts from the tracks the page was rendered with, fetches the next page
 * before the queue runs dry, and leaves out what this browser has already heard.
 */
export function usePlaylist(initial: FoundTracks, loadTracks: LoadTracks) {
  const [playlist, setPlaylist] = useState<Playlist>(() => createPlaylist(initial.tracks));
  const [attempt, setAttempt] = useState(0);
  const playlistRef = useRef(playlist);
  playlistRef.current = playlist;
  const nextOffsetRef = useRef(initial.nextOffset);
  const heardRef = useRef<HeardTracks>([]);
  const isLoadingRef = useRef(false);
  const retryAtRef = useRef(0);
  const delayRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    heardRef.current = readHeardTracks(window.localStorage);
  }, []);

  const wantsMore = needsMoreTracks(playlist);

  // biome-ignore lint/correctness/useExhaustiveDependencies: `attempt` re-runs the effect once a request settles, even when the queue did not change.
  useEffect(() => {
    if (!wantsMore || isLoadingRef.current) {
      return;
    }

    const wait = retryAtRef.current - Date.now();
    if (wait > 0) {
      const timeoutId = window.setTimeout(() => setAttempt((count) => count + 1), wait);
      return () => window.clearTimeout(timeoutId);
    }

    isLoadingRef.current = true;
    loadTracks({ limit: PAGE_SIZE, offset: nextOffsetRef.current })
      .then((found) => {
        nextOffsetRef.current = found.nextOffset;
        const queued = chooseTracksToQueue(found.tracks, heardRef.current);
        if (appendTracks(playlistRef.current, queued) === playlistRef.current) {
          scheduleRetry();
          return;
        }
        delayRef.current = undefined;
        setPlaylist((current) => appendTracks(current, queued));
      })
      .catch(scheduleRetry)
      .finally(() => {
        isLoadingRef.current = false;
        setAttempt((count) => count + 1);
      });

    function scheduleRetry() {
      delayRef.current = nextRefillDelay(delayRef.current);
      retryAtRef.current = Date.now() + delayRef.current;
    }
  }, [attempt, loadTracks, wantsMore]);

  const markHeard = useCallback((id: TrackId) => {
    heardRef.current = rememberHeard(heardRef.current, id);
    writeHeardTracks(window.localStorage, heardRef.current);
  }, []);

  const goToNext = useCallback(() => setPlaylist(skipForward), []);
  const goToPrevious = useCallback(() => setPlaylist(skipBack), []);

  return {
    canNavigate: playlist.tracks.length > 1,
    goToNext,
    goToPrevious,
    markHeard,
    nextTrack: upcomingTracks(playlist, 1)[0],
    track: currentTrack(playlist),
    upcoming: upcomingTracks(playlist, 5),
  };
}
