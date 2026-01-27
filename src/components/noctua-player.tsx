"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Color4Background, createBackgroundSeed } from "@/components/color4bg";
import { MusicToggleButton } from "@/components/noctua/music-toggle-button";
import { PlayPrompt } from "@/components/noctua/play-prompt";
import { PlaybackDock } from "@/components/noctua/playback-dock";
import { TrackInfoPanel } from "@/components/noctua/track-info-panel";
import { TrackProgress } from "@/components/noctua/track-progress";
import { getNextIndex, getPreviousIndex, getUpcomingTracks } from "@/music/domain/playlist";
import { getPreloadTrack } from "@/music/domain/preload-track";
import { addRecentTrack } from "@/music/domain/recent-tracks";
import type { Track } from "@/music/domain/track";
import { createAudioPlayer } from "@/music/ui/audio-player";
import type { PlaybackStatus } from "@/music/ui/playback-status";
import { mergeTracks, shouldPrefetch } from "@/music/ui/playlist-buffer";
import { getShortcutAction } from "@/music/ui/shortcuts";
import { getNextSleepMinutes, type SleepTimerState, toSleepTimerMs } from "@/music/ui/sleep-timer";
import { getOrCreateUserId } from "@/music/ui/user-identity";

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
  const [sleepMinutes, setSleepMinutes] = useState<SleepTimerState>(null);
  const [recentTracks, setRecentTracks] = useState<Track[]>([]);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const playerRef = useRef<ReturnType<typeof createAudioPlayer> | null>(null);
  const lastAudioUrlRef = useRef<string | null>(null);
  const preloadAudioRef = useRef<HTMLAudioElement | null>(null);
  const lastPreloadUrlRef = useRef<string | null>(null);
  const userIdRef = useRef<string | null>(null);
  const isFetchingRef = useRef(false);

  const track = playlist[index] ?? playlist[0];
  const audioUrl = track?.streamUrl ?? "";
  const canNavigate = playlist.length > 1;
  const isPlaying = playbackStatus === "playing";
  const upcomingTracks = useMemo(() => getUpcomingTracks(playlist, index, 5), [index, playlist]);
  const lastPlayedTrack = recentTracks[1] ?? null;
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
    if (canNavigate) {
      setShouldAutoplay(true);
      setPlaybackStatus("paused");
      setIndex((current) => getNextIndex(current, playlist.length));
      return;
    }

    setPlaybackStatus("stopped");
  }, [canNavigate, playlist.length]);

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

    userIdRef.current = getOrCreateUserId(window.localStorage);
  }, []);

  useEffect(() => {
    const shouldLoadMore = shouldPrefetch({
      currentIndex: index,
      total: playlist.length,
      threshold: 3,
    });

    if (!shouldLoadMore || isFetchingRef.current) {
      return;
    }

    const userId = userIdRef.current;

    if (!userId) {
      return;
    }

    isFetchingRef.current = true;

    const knownTrackIds = playlist.map((item) => item.id);

    fetch("/api/playlist", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-noctua-user-id": userId,
      },
      body: JSON.stringify({ knownTrackIds, limit: 8 }),
    })
      .then(async (response) => {
        if (!response.ok) {
          return [];
        }

        const payload = (await response.json()) as { tracks?: Track[] };
        return Array.isArray(payload.tracks) ? payload.tracks : [];
      })
      .then((nextTracks) => {
        if (nextTracks.length === 0) {
          return;
        }

        setPlaylist((current) => mergeTracks(current, nextTracks));
      })
      .catch(() => {})
      .finally(() => {
        isFetchingRef.current = false;
      });
  }, [index, playlist]);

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
        key: event.key,
        altKey: event.altKey,
        ctrlKey: event.ctrlKey,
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
        if (canNavigate && isPlaying) {
          setShouldAutoplay(true);
        }
        setIndex((current) => getNextIndex(current, playlist.length));
        return;
      }

      if (action === "prev") {
        if (canNavigate && isPlaying) {
          setShouldAutoplay(true);
        }
        setIndex((current) => getPreviousIndex(current, playlist.length));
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
  }, [canNavigate, handlePause, handlePlay, isPlaying, playlist.length]);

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

  const backgroundSeed = useMemo(
    () => createBackgroundSeed({ index, entropy: backgroundEntropy }),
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
          lastPlayedTrack={lastPlayedTrack ?? undefined}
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
          onBack={() => {
            if (canNavigate && isPlaying) {
              setShouldAutoplay(true);
            }

            setIndex((current) => getPreviousIndex(current, playlist.length));
          }}
          onFocus={() => setIsFocusMode((current) => !current)}
          onForward={() => {
            if (canNavigate && isPlaying) {
              setShouldAutoplay(true);
            }

            setIndex((current) => getNextIndex(current, playlist.length));
          }}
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
