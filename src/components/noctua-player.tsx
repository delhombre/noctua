"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Color4Background, createBackgroundSeed } from "@/components/color4bg";
import { MusicToggleButton } from "@/components/noctua/music-toggle-button";
import { PlayPrompt } from "@/components/noctua/play-prompt";
import { PlaybackDock } from "@/components/noctua/playback-dock";
import { TrackInfoPanel } from "@/components/noctua/track-info-panel";
import { TrackProgress } from "@/components/noctua/track-progress";
import { useMediaSession } from "@/components/noctua/use-media-session";
import { useTrackFades } from "@/components/noctua/use-track-fades";
import { getNextIndexOrStay, getPreviousIndexOrStay, getUpcomingTracks } from "@/music/domain/playlist";
import { getPreloadTrack } from "@/music/domain/preload-track";
import { addRecentTrack } from "@/music/domain/recent-tracks";
import type { Track } from "@/music/domain/track";
import { createAudioPlayer } from "@/music/ui/audio-player";
import { toMediaPlaybackState } from "@/music/ui/media-session";
import type { PlaybackStatus } from "@/music/ui/playback-status";
import { mergeTracks, shouldPrefetch } from "@/music/ui/playlist-buffer";
import { getNextRefillDelay, shouldRetryRefill } from "@/music/ui/playlist-refill";
import { parsePlaylistResponse } from "@/music/ui/playlist-response";
import { trimPlaylistWindow } from "@/music/ui/playlist-window";
import { getShortcutAction } from "@/music/ui/shortcuts";
import { getNextSleepMinutes, type SleepTimerState, toSleepTimerMs } from "@/music/ui/sleep-timer";
import { getOrCreateUserId, resolveUserId } from "@/music/ui/user-identity";

export function NoctuaPlayer({ tracks }: { tracks: Track[] }) {
  const [playlist, setPlaylist] = useState(tracks);
  const [index, setIndex] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [playbackStatus, setPlaybackStatus] = useState<PlaybackStatus>("stopped");
  const [shouldAutoplay, setShouldAutoplay] = useState(false);
  const [isRandomBackground, setIsRandomBackground] = useState(false);
  const [isFocusMode, setIsFocusMode] = useState(false);
  const [backgroundEntropy, setBackgroundEntropy] = useState(() => Math.floor(Math.random() * 10_000));
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isBuffering, setIsBuffering] = useState(false);
  const [isRecycled, setIsRecycled] = useState(false);
  const [sleepMinutes, setSleepMinutes] = useState<SleepTimerState>(null);
  const [_recentTracks, setRecentTracks] = useState<Track[]>([]);
  const [userId, setUserId] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const playerRef = useRef<ReturnType<typeof createAudioPlayer> | null>(null);
  const lastAudioUrlRef = useRef<string | null>(null);
  const preloadAudioRef = useRef<HTMLAudioElement | null>(null);
  const lastPreloadUrlRef = useRef<string | null>(null);
  const isFetchingRef = useRef(false);
  const lastRefillAttemptAtRef = useRef(0);
  const refillDelayRef = useRef(4000);
  const refillMaxDelay = 30_000;
  const playlistHistoryLimit = 2;

  const track = playlist[index] ?? playlist[0];
  const audioUrl = track?.streamUrl ?? "";
  const canNavigate = playlist.length > 1;
  const isPlaying = playbackStatus === "playing";
  const upcomingTracks = useMemo(() => getUpcomingTracks(playlist, index, 5), [index, playlist]);
  const ensurePlayer = useCallback(() => {
    if (playerRef.current || typeof Audio === "undefined") {
      return;
    }

    const audio = new Audio();
    audio.preload = "auto";
    audioRef.current = audio;
    playerRef.current = createAudioPlayer(audio);
  }, []);

  const handlePlay = useCallback(() => {
    ensurePlayer();
    playerRef.current?.play();
    setPlaybackStatus("playing");
  }, [ensurePlayer]);

  const handlePause = useCallback(() => {
    ensurePlayer();
    playerRef.current?.pause();
    setPlaybackStatus("paused");
    setIsBuffering(false);
  }, [ensurePlayer]);

  const handleEnd = useCallback(() => {
    if (!canNavigate) {
      setPlaybackStatus("stopped");
      return;
    }

    setIndex((current) => {
      const next = getNextIndexOrStay(current, playlist.length);

      if (next === current) {
        setShouldAutoplay(false);
        setPlaybackStatus("stopped");
        return current;
      }

      setShouldAutoplay(true);
      setPlaybackStatus("paused");
      return next;
    });
  }, [canNavigate, playlist.length]);

  const goToNext = useCallback(() => {
    setIndex((current) => {
      const next = getNextIndexOrStay(current, playlist.length);

      if (next !== current && canNavigate && isPlaying) {
        setShouldAutoplay(true);
      }

      return next;
    });
  }, [canNavigate, isPlaying, playlist.length]);

  const goToPrevious = useCallback(() => {
    setIndex((current) => {
      const prev = getPreviousIndexOrStay(current, playlist.length);

      if (prev !== current && canNavigate && isPlaying) {
        setShouldAutoplay(true);
      }

      return prev;
    });
  }, [canNavigate, isPlaying, playlist.length]);

  useEffect(() => {
    ensurePlayer();
    const audio = audioRef.current;
    if (!audio) {
      return;
    }

    return () => {
      audio.pause();
      audio.src = "";
    };
  }, [ensurePlayer]);

  useEffect(() => {
    ensurePlayer();
    const audio = audioRef.current;
    if (!audio) {
      return;
    }

    const handleAudioPlay = () => {
      setPlaybackStatus("playing");
      setIsBuffering(false);
    };
    // The OS can pause the element on its own (a call, headphones unplugged): follow it, so the
    // lock screen never shows a Pause button for audio that is already paused.
    const handleAudioPause = () => setPlaybackStatus((current) => (current === "stopped" ? current : "paused"));
    const handleEnded = () => handleEnd();
    const handleTimeUpdate = () => setCurrentTime(audio.currentTime);
    const handleDurationChange = () => {
      const nextDuration = Number.isFinite(audio.duration) ? audio.duration : 0;
      setDuration(nextDuration);
    };
    const handleEmptied = () => {
      setCurrentTime(0);
      setDuration(0);
      setIsBuffering(false);
    };
    const handleLoadStart = () => setIsBuffering(true);
    const handleCanPlay = () => setIsBuffering(false);
    const handleWaiting = () => setIsBuffering(true);
    const handleStalled = () => setIsBuffering(true);
    const handleError = () => setIsBuffering(false);

    audio.addEventListener("play", handleAudioPlay);
    audio.addEventListener("pause", handleAudioPause);
    audio.addEventListener("ended", handleEnded);
    audio.addEventListener("timeupdate", handleTimeUpdate);
    audio.addEventListener("durationchange", handleDurationChange);
    audio.addEventListener("loadedmetadata", handleDurationChange);
    audio.addEventListener("loadstart", handleLoadStart);
    audio.addEventListener("canplay", handleCanPlay);
    audio.addEventListener("waiting", handleWaiting);
    audio.addEventListener("stalled", handleStalled);
    audio.addEventListener("error", handleError);
    audio.addEventListener("emptied", handleEmptied);

    return () => {
      audio.removeEventListener("play", handleAudioPlay);
      audio.removeEventListener("pause", handleAudioPause);
      audio.removeEventListener("ended", handleEnded);
      audio.removeEventListener("timeupdate", handleTimeUpdate);
      audio.removeEventListener("durationchange", handleDurationChange);
      audio.removeEventListener("loadedmetadata", handleDurationChange);
      audio.removeEventListener("loadstart", handleLoadStart);
      audio.removeEventListener("canplay", handleCanPlay);
      audio.removeEventListener("waiting", handleWaiting);
      audio.removeEventListener("stalled", handleStalled);
      audio.removeEventListener("error", handleError);
      audio.removeEventListener("emptied", handleEmptied);
    };
  }, [handleEnd, ensurePlayer]);

  useEffect(() => {
    ensurePlayer();
    if (!playerRef.current) {
      return;
    }

    playerRef.current.setMuted(isMuted);
  }, [isMuted, ensurePlayer]);

  useEffect(() => {
    ensurePlayer();
    if (!(playerRef.current && audioUrl)) {
      return;
    }

    if (lastAudioUrlRef.current === audioUrl) {
      return;
    }

    lastAudioUrlRef.current = audioUrl;
    setCurrentTime(0);
    setDuration(0);
    setIsBuffering(true);
    playerRef.current.setSource(audioUrl, { autoplay: false });
  }, [audioUrl, ensurePlayer]);

  useEffect(() => {
    ensurePlayer();
    if (!(playerRef.current && audioUrl && shouldAutoplay)) {
      return;
    }

    setShouldAutoplay(false);
    playerRef.current.play();
  }, [audioUrl, ensurePlayer, shouldAutoplay]);

  useEffect(() => {
    if (!track) {
      return;
    }

    setRecentTracks((current) => addRecentTrack(current, track, 6));
  }, [track]);

  useEffect(() => {
    if (playlist.length === 0) {
      return;
    }

    const trimmed = trimPlaylistWindow({
      index,
      keepHistory: playlistHistoryLimit,
      playlist,
    });

    if (trimmed.playlist.length === playlist.length && trimmed.index === index) {
      return;
    }

    setPlaylist(trimmed.playlist);
    setIndex(trimmed.index);
  }, [index, playlist]);

  useEffect(() => {
    const nextTrack = getPreloadTrack(playlist, index);
    if (!nextTrack?.streamUrl || typeof Audio === "undefined") {
      return;
    }

    if (lastPreloadUrlRef.current === nextTrack.streamUrl) {
      return;
    }

    const audio = preloadAudioRef.current ?? new Audio();
    audio.preload = "auto";
    audio.src = nextTrack.streamUrl;
    audio.load();
    preloadAudioRef.current = audio;
    lastPreloadUrlRef.current = nextTrack.streamUrl;
  }, [index, playlist]);

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    setUserId(getOrCreateUserId(window.localStorage));
  }, []);

  const requestRefill = useCallback(() => {
    if (isFetchingRef.current) {
      return;
    }

    if (typeof window === "undefined") {
      return;
    }

    const resolvedUserId = resolveUserId(window.localStorage, userId, setUserId);
    if (!resolvedUserId) {
      return;
    }

    isFetchingRef.current = true;
    lastRefillAttemptAtRef.current = Date.now();

    const knownTrackIds = playlist.map((item) => item.id);

    fetch("/api/playlist", {
      body: JSON.stringify({ knownTrackIds, limit: 8 }),
      headers: {
        "content-type": "application/json",
        "x-noctua-user-id": resolvedUserId,
      },
      method: "POST",
    })
      .then((response) => {
        if (!response.ok) {
          return null;
        }

        return response.json();
      })
      .then((payload) => {
        const parsed = parsePlaylistResponse(payload);
        const shouldBackoff = parsed.recycled || parsed.tracks.length === 0;

        refillDelayRef.current = getNextRefillDelay({
          baseDelayMs: 4000,
          currentDelayMs: refillDelayRef.current,
          maxDelayMs: refillMaxDelay,
          shouldBackoff,
        });

        setIsRecycled(parsed.recycled);

        if (parsed.tracks.length === 0) {
          return;
        }

        setPlaylist((current) => mergeTracks(current, parsed.tracks));
      })
      .catch(() => {
        refillDelayRef.current = getNextRefillDelay({
          baseDelayMs: 4000,
          currentDelayMs: refillDelayRef.current,
          maxDelayMs: refillMaxDelay,
          shouldBackoff: true,
        });
      })
      .finally(() => {
        isFetchingRef.current = false;
      });
  }, [playlist, userId]);

  useEffect(() => {
    const shouldLoadMore = shouldPrefetch({
      currentIndex: index,
      threshold: 3,
      total: playlist.length,
    });

    if (!shouldLoadMore) {
      return;
    }

    requestRefill();
  }, [index, playlist.length, requestRefill]);

  useEffect(() => {
    if (!userId) {
      return;
    }

    const minTracks = 2;

    const intervalId = window.setInterval(() => {
      if (
        shouldRetryRefill({
          isFetching: isFetchingRef.current,
          lastAttemptAt: lastRefillAttemptAtRef.current,
          min: minTracks,
          now: Date.now(),
          retryAfterMs: refillDelayRef.current,
          total: playlist.length,
        })
      ) {
        requestRefill();
      }
    }, 1000);

    return () => window.clearInterval(intervalId);
  }, [playlist.length, requestRefill, userId]);

  useEffect(() => {
    if (!sleepMinutes) {
      return;
    }

    const timeoutId = window.setTimeout(() => {
      setSleepMinutes(null);
      setShouldAutoplay(false);
      setPlaybackStatus("stopped");
      setIsBuffering(false);
      ensurePlayer();
      playerRef.current?.stop();
    }, toSleepTimerMs(sleepMinutes));

    return () => window.clearTimeout(timeoutId);
  }, [ensurePlayer, sleepMinutes]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const action = getShortcutAction({
        altKey: event.altKey,
        ctrlKey: event.ctrlKey,
        key: event.key,
        metaKey: event.metaKey,
        shiftKey: event.shiftKey,
        targetTag: (event.target as HTMLElement | null)?.tagName,
      });

      if (!action) {
        return;
      }

      event.preventDefault();

      if (action === "toggle-play") {
        if (isPlaying) {
          handlePause();
        } else {
          handlePlay();
        }
        return;
      }

      if (action === "next") {
        goToNext();
        return;
      }

      if (action === "prev") {
        goToPrevious();
        return;
      }

      if (action === "mute") {
        setIsMuted((current) => !current);
        return;
      }

      if (action === "focus") {
        setIsFocusMode((current) => !current);
        return;
      }

      if (action === "sleep") {
        setSleepMinutes((current) => getNextSleepMinutes(current));
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [goToNext, goToPrevious, handlePause, handlePlay, isPlaying]);

  const handleSeek = useCallback(
    (ratio: number) => {
      ensurePlayer();
      const audio = audioRef.current;
      if (!(audio && Number.isFinite(audio.duration)) || audio.duration <= 0) {
        return;
      }

      const nextTime = Math.max(0, Math.min(audio.duration * ratio, audio.duration));
      audio.currentTime = nextTime;
      setCurrentTime(nextTime);
    },
    [ensurePlayer]
  );

  // Must stay below the effects that call ensurePlayer(): the fades bind to the element they create.
  useTrackFades(audioRef);
  useMediaSession({
    onNext: goToNext,
    onPause: handlePause,
    onPlay: handlePlay,
    onPrevious: goToPrevious,
    playbackState: toMediaPlaybackState(playbackStatus),
    track,
  });

  const backgroundSeed = useMemo(
    () => createBackgroundSeed({ entropy: backgroundEntropy, index }),
    [backgroundEntropy, index]
  );

  if (!track) {
    return null;
  }

  return (
    <div className="flex size-full flex-col items-center justify-center">
      <Color4Background isActive={isRandomBackground} seed={backgroundSeed} />
      {isFocusMode ? null : (
        <TrackInfoPanel
          isBuffering={isBuffering}
          isRecycled={isRecycled}
          playbackStatus={playbackStatus}
          track={track}
          upcomingTracks={upcomingTracks}
        />
      )}
      <PlayPrompt isBackgroundActive={isRandomBackground} />
      <div className="translate-y-8 sm:translate-y-0">
        <MusicToggleButton isLoading={isBuffering} isPlaying={isPlaying} onPause={handlePause} onPlay={handlePlay} />
      </div>
      <TrackProgress
        currentTime={currentTime}
        duration={duration}
        isFocusMode={isFocusMode}
        isPlaying={isPlaying}
        onSeek={handleSeek}
        onToggleFocus={() => setIsFocusMode((current) => !current)}
      />
      {isFocusMode ? null : (
        <PlaybackDock
          canNavigate={canNavigate}
          isFocusMode={isFocusMode}
          isMuted={isMuted}
          isPlaying={isPlaying}
          isRandomBackground={isRandomBackground}
          onBack={goToPrevious}
          onFocus={() => setIsFocusMode((current) => !current)}
          onForward={goToNext}
          onStop={() => {
            setShouldAutoplay(false);
            setPlaybackStatus("stopped");
            ensurePlayer();
            playerRef.current?.stop();
          }}
          onToggleMute={() => setIsMuted((current) => !current)}
          onToggleRandomBackground={() => {
            setIsRandomBackground((current) => !current);
            setBackgroundEntropy(Math.floor(Math.random() * 10_000));
          }}
          onToggleSleep={() => setSleepMinutes((current) => getNextSleepMinutes(current))}
          sleepMinutes={sleepMinutes}
        />
      )}
    </div>
  );
}
