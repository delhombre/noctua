"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Color4Background, createBackgroundSeed } from "@/components/color4bg";
import { MusicToggleButton } from "@/components/noctua/music-toggle-button";
import { PlayPrompt } from "@/components/noctua/play-prompt";
import { PlaybackDock } from "@/components/noctua/playback-dock";
import { TrackInfoPanel } from "@/components/noctua/track-info-panel";
import { getNextIndex, getPreviousIndex, getUpcomingTracks } from "@/music/domain/playlist";
import type { Track } from "@/music/domain/track";
import { createAudioPlayer } from "@/music/ui/audio-player";
import type { PlaybackStatus } from "@/music/ui/playback-status";

export function NoctuaPlayer({ tracks }: { tracks: Track[] }) {
  const [index, setIndex] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [playbackStatus, setPlaybackStatus] = useState<PlaybackStatus>("stopped");
  const [shouldAutoplay, setShouldAutoplay] = useState(false);
  const [isRandomBackground, setIsRandomBackground] = useState(false);
  const [backgroundEntropy, setBackgroundEntropy] = useState(() => Math.floor(Math.random() * 10_000));
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const playerRef = useRef<ReturnType<typeof createAudioPlayer> | null>(null);
  const lastAudioUrlRef = useRef<string | null>(null);

  const track = tracks[index] ?? tracks[0];
  const audioUrl = track?.streamUrl ?? "";
  const canNavigate = tracks.length > 1;
  const isPlaying = playbackStatus === "playing";
  const upcomingTracks = useMemo(() => getUpcomingTracks(tracks, index, 5), [index, tracks]);
  const ensurePlayer = useCallback(() => {
    if (playerRef.current || typeof Audio === "undefined") {
      return;
    }

    const audio = new Audio();
    audio.preload = "auto";
    audioRef.current = audio;
    playerRef.current = createAudioPlayer(audio);
  }, []);

  const handleEnd = useCallback(() => {
    if (canNavigate) {
      setShouldAutoplay(true);
      setPlaybackStatus("paused");
      setIndex((current) => getNextIndex(current, tracks.length));
      return;
    }

    setPlaybackStatus("stopped");
  }, [canNavigate, tracks.length]);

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

    const handlePlay = () => setPlaybackStatus("playing");
    const handleEnded = () => handleEnd();

    audio.addEventListener("play", handlePlay);
    audio.addEventListener("ended", handleEnded);

    return () => {
      audio.removeEventListener("play", handlePlay);
      audio.removeEventListener("ended", handleEnded);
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

  const handlePlay = useCallback(() => {
    ensurePlayer();
    playerRef.current?.play();
    setPlaybackStatus("playing");
  }, [ensurePlayer]);

  const handlePause = useCallback(() => {
    ensurePlayer();
    playerRef.current?.pause();
    setPlaybackStatus("paused");
  }, [ensurePlayer]);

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
      <TrackInfoPanel playbackStatus={playbackStatus} track={track} upcomingTracks={upcomingTracks} />
      <PlayPrompt isBackgroundActive={isRandomBackground} />
      <div className="translate-y-8 sm:translate-y-0">
        <MusicToggleButton isPlaying={isPlaying} onPause={handlePause} onPlay={handlePlay} />
      </div>
      <PlaybackDock
        canNavigate={canNavigate}
        isMuted={isMuted}
        isPlaying={isPlaying}
        isRandomBackground={isRandomBackground}
        onBack={() => {
          if (canNavigate && isPlaying) {
            setShouldAutoplay(true);
          }

          setIndex((current) => getPreviousIndex(current, tracks.length));
        }}
        onForward={() => {
          if (canNavigate && isPlaying) {
            setShouldAutoplay(true);
          }

          setIndex((current) => getNextIndex(current, tracks.length));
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
      />
    </div>
  );
}
