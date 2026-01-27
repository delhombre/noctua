"use client";

import { motion } from "motion/react";
import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import useSound from "use-sound";
import { Color4Background } from "@/components/color4bg";
import { getNextIndex, getPreviousIndex, getUpcomingTracks } from "@/music/domain/playlist";
import type { Track } from "@/music/domain/track";
import {
  type StopableSound,
  shouldCleanupSoundOnTrackChange,
  shouldPauseOnNavigation,
  shouldStopPreviousSound,
} from "@/music/ui/playback-guard";
import { resolvePlaybackOptions } from "@/music/ui/playback-options";
import { getPlaybackStatusLabel, type PlaybackStatus } from "@/music/ui/playback-status";

const barsCount = 5;
const getRandomHeights = () => Array.from({ length: barsCount }, () => Math.random() * 0.8 + 0.2);

export function NoctuaPlayer({ tracks }: { tracks: Track[] }) {
  const [index, setIndex] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [playbackStatus, setPlaybackStatus] = useState<PlaybackStatus>("stopped");
  const [shouldAutoplay, setShouldAutoplay] = useState(false);
  const [isRandomBackground, setIsRandomBackground] = useState(false);
  const [backgroundSeed, setBackgroundSeed] = useState(() => Math.floor(Math.random() * 10_000));
  const previousSoundRef = useRef<StopableSound>(null);
  const previousAudioUrlRef = useRef<string | null>(null);

  const track = tracks[index] ?? tracks[0];
  const audioUrl = track?.streamUrl ?? "";
  const hasTracks = tracks.length > 0;
  const canNavigate = tracks.length > 1;
  const isPlaying = playbackStatus === "playing";
  const upcomingTracks = useMemo(() => getUpcomingTracks(tracks, index, 5), [index, tracks]);

  const [play, { pause, stop, sound }] = useSound(audioUrl, {
    loop: true,
    onplay: () => setPlaybackStatus("playing"),
    onend: () => {
      if (canNavigate) {
        setShouldAutoplay(true);
        setPlaybackStatus("paused");
        setIndex((current) => getNextIndex(current, tracks.length));
      } else {
        setPlaybackStatus("stopped");
      }
    },
    onpause: () => setPlaybackStatus("paused"),
    onstop: () => setPlaybackStatus("stopped"),
    soundEnabled: hasTracks,
    ...resolvePlaybackOptions(audioUrl),
  });

  useEffect(() => {
    const nextSound = sound ?? null;
    const previousSound = previousSoundRef.current;

    if (shouldStopPreviousSound({ isPlaying, previousSound, nextSound })) {
      previousSound?.stop?.();
    }

    previousSoundRef.current = nextSound;
  }, [isPlaying, sound]);

  useEffect(() => {
    const previousAudioUrl = previousAudioUrlRef.current ?? undefined;
    const nextAudioUrl = audioUrl || undefined;
    const previousSound = previousSoundRef.current;

    if (shouldCleanupSoundOnTrackChange({ previousAudioUrl, nextAudioUrl })) {
      previousSound?.stop?.();
    }

    previousAudioUrlRef.current = nextAudioUrl ?? null;
  }, [audioUrl]);

  useEffect(() => {
    if (!sound) {
      return;
    }

    sound.mute?.(isMuted);
  }, [isMuted, sound]);

  useEffect(() => {
    if (!shouldAutoplay) {
      return;
    }

    setShouldAutoplay(false);
    play();
  }, [play, shouldAutoplay]);

  useEffect(() => {
    if (!isRandomBackground) {
      return;
    }

    setBackgroundSeed(Math.floor(Math.random() * 10_000));
  }, [isRandomBackground]);

  if (!track) {
    return null;
  }

  return (
    <div className="flex size-full flex-col items-center justify-center">
      <Color4Background isActive={isRandomBackground} seed={backgroundSeed} />
      <div className="absolute top-8 right-8 flex flex-col items-end gap-3 text-content-emphasis">
        <div className="flex items-center gap-3 rounded-2xl border border-white/5 bg-bg-subtle/70 p-3 backdrop-blur">
          {track.imageUrl ? (
            <Image
              alt={track.title}
              className="size-12 rounded-xl object-cover"
              height={48}
              src={track.imageUrl}
              width={48}
            />
          ) : (
            <div className="flex size-12 items-center justify-center rounded-xl bg-bg-default/30 text-content-muted text-xs">
              NOCTUA
            </div>
          )}
          <div className="flex flex-col text-right">
            <span className="text-content-muted text-xs uppercase tracking-[0.05em]">
              {getPlaybackStatusLabel(playbackStatus)}
            </span>
            <span className="font-medium text-sm">{track.title}</span>
            <span className="text-content-muted text-xs">{track.artist}</span>
          </div>
        </div>
        {upcomingTracks.length > 0 ? (
          <div className="flex flex-col gap-2 text-right">
            {upcomingTracks.map((upcoming) => (
              <motion.div
                animate={{ opacity: 1, y: 0 }}
                className="flex items-center justify-between gap-2 rounded-xl border border-white/5 bg-bg-default/20 px-3 py-2 text-content-muted"
                initial={{ opacity: 0, y: 8 }}
                key={upcoming.id}
                layout
                transition={{ duration: 0.35, ease: "easeOut" }}
              >
                {upcoming.imageUrl ? (
                  <Image
                    alt={upcoming.title}
                    className="size-7 rounded-lg object-cover"
                    height={28}
                    src={upcoming.imageUrl}
                    width={28}
                  />
                ) : (
                  <div className="flex size-7 items-center justify-center rounded-lg bg-bg-default/40 text-[9px] text-content-muted">
                    NOCTUA
                  </div>
                )}
                <div className="flex flex-col text-right">
                  <span className="wrap-break-word max-w-28 text-[10px] text-content-muted/70 uppercase tracking-[0.05em]">
                    {upcoming.title}
                  </span>
                  <span className="wrap-break-word max-w-28 text-[10px] text-content-muted/40 uppercase tracking-[0.05em]">
                    {upcoming.artist}
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        ) : null}
      </div>
      <div className="absolute top-[20%] grid content-start justify-items-center gap-6 py-20 text-center text-content-muted">
        <span
          className={`after:-translate-x-1/2 relative max-w-[12ch] text-xs uppercase leading-tight opacity-60 after:absolute after:top-full after:left-1/2 after:h-16 after:w-px after:bg-linear-to-b after:from-bg-default after:to-content-emphasis after:content-[''] ${
            isRandomBackground ? "mix-blend-screen" : ""
          }`}
        >
          Click to play the music
        </span>
      </div>
      <MusicToggleButton isPlaying={isPlaying} onPause={() => pause()} onPlay={() => play()} />
      <PlaybackDock
        canNavigate={canNavigate}
        isMuted={isMuted}
        isPlaying={isPlaying}
        isRandomBackground={isRandomBackground}
        onBack={() => {
          if (shouldPauseOnNavigation({ canNavigate, isPlaying })) {
            stop();
            setShouldAutoplay(true);
          }

          setIndex((current) => getPreviousIndex(current, tracks.length));
        }}
        onForward={() => {
          if (shouldPauseOnNavigation({ canNavigate, isPlaying })) {
            stop();
            setShouldAutoplay(true);
          }

          setIndex((current) => getNextIndex(current, tracks.length));
        }}
        onStop={() => {
          setShouldAutoplay(false);
          setPlaybackStatus("stopped");
          stop();
        }}
        onToggleMute={() => setIsMuted((current) => !current)}
        onToggleRandomBackground={() => {
          setIsRandomBackground((current) => !current);
          setBackgroundSeed(Math.floor(Math.random() * 10_000));
        }}
      />
    </div>
  );
}

export function MusicToggleButton({
  isPlaying,
  onPause,
  onPlay,
}: {
  isPlaying: boolean;
  onPause: () => void;
  onPlay: () => void;
}) {
  const [heights, setHeights] = useState(getRandomHeights());

  useEffect(() => {
    if (isPlaying) {
      const waveformIntervalId = setInterval(() => {
        setHeights(getRandomHeights());
      }, 100);

      return () => {
        clearInterval(waveformIntervalId);
      };
    }

    setHeights(Array.from({ length: barsCount }, () => 0.1));
  }, [isPlaying]);

  const handleClick = () => {
    if (isPlaying) {
      onPause();
      return;
    }

    onPlay();
  };

  return (
    <motion.div
      className="cursor-pointer rounded-full bg-bg-inverted p-2"
      initial={{ padding: "14px 14px" }}
      key="audio"
      onClick={handleClick}
      transition={{ duration: 1, bounce: 0.6, type: "spring" }}
      whileHover={{ padding: "18px 22px" }}
      whileTap={{ padding: "18px 22px" }}
    >
      <motion.div
        animate={{
          opacity: 1,
          filter: "blur(0px)",
        }}
        className="flex h-[18px] w-full items-center gap-1 rounded-full"
        exit={{ opacity: 0, filter: "blur(4px)" }}
        initial={{ opacity: 0, filter: "blur(4px)" }}
        transition={{ type: "spring", bounce: 0.35 }}
      >
        {heights.map((height, index) => (
          <motion.div
            animate={{
              height: Math.max(4, height * 14),
            }}
            className="w-px rounded-full bg-bg-default"
            initial={{ height: 1 }}
            key={`bar-${index + 1}`}
            transition={{
              type: "spring",
              stiffness: 300,
              damping: 10,
            }}
          />
        ))}
      </motion.div>
    </motion.div>
  );
}

function PlaybackDock({
  canNavigate,
  isMuted,
  isRandomBackground,
  isPlaying,
  onBack,
  onForward,
  onStop,
  onToggleMute,
  onToggleRandomBackground,
}: {
  canNavigate: boolean;
  isMuted: boolean;
  isRandomBackground: boolean;
  isPlaying: boolean;
  onBack: () => void;
  onForward: () => void;
  onStop: () => void;
  onToggleMute: () => void;
  onToggleRandomBackground: () => void;
}) {
  return (
    <div className="-translate-x-1/2 fixed bottom-6 left-1/2 z-10 flex items-center gap-2 rounded-full border border-white/5 bg-bg-subtle/70 px-3 py-2 text-content-emphasis shadow-lg backdrop-blur">
      <button
        className="group flex size-10 cursor-pointer items-center justify-center rounded-full bg-bg-default/20 transition hover:bg-bg-default/35 disabled:cursor-not-allowed disabled:opacity-40"
        disabled={!canNavigate}
        onClick={onBack}
        type="button"
      >
        <ArrowGlyph direction="left" />
      </button>
      <button
        className="flex size-10 cursor-pointer items-center justify-center rounded-full bg-bg-default/20 transition hover:bg-bg-default/35 disabled:cursor-not-allowed"
        disabled={!isPlaying}
        onClick={onStop}
        type="button"
      >
        <motion.div transition={{ type: "spring", stiffness: 220, damping: 16 }} whileHover={{ scale: 1.05 }}>
          <svg aria-hidden="true" className="size-4" viewBox="0 0 24 24">
            <rect fill="currentColor" height="12" rx="2" width="12" x="6" y="6" />
          </svg>
        </motion.div>
      </button>
      <button
        className="group flex size-10 cursor-pointer items-center justify-center rounded-full bg-bg-default/20 transition hover:bg-bg-default/35 disabled:cursor-not-allowed disabled:opacity-40"
        disabled={!canNavigate}
        onClick={onForward}
        type="button"
      >
        <ArrowGlyph direction="right" />
      </button>
      <button
        className="flex size-10 cursor-pointer items-center justify-center rounded-full bg-bg-default/20 transition hover:bg-bg-default/35"
        onClick={onToggleMute}
        type="button"
      >
        <VolumeGlyph isMuted={isMuted} />
      </button>
      <button
        className="flex size-10 cursor-pointer items-center justify-center rounded-full bg-bg-default/20 transition hover:bg-bg-default/35"
        onClick={onToggleRandomBackground}
        type="button"
      >
        <ThemeGlyph isActive={isRandomBackground} />
      </button>
    </div>
  );
}

function ArrowGlyph({ direction }: { direction: "left" | "right" }) {
  return (
    <div
      className={`group flex size-full cursor-pointer items-center justify-center ${
        direction === "left" ? "-scale-x-100" : ""
      }`}
    >
      <div className="relative grid cursor-pointer items-center justify-center">
        <svg
          aria-hidden="true"
          className="size-4 transition-all duration-500 ease-out group-hover:translate-x-0.25"
          fill="none"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
          viewBox="0 0 24 24"
        >
          <path d="M9 6l6 6-6 6" />
        </svg>
        <div className="absolute right-[6px] h-[2px] w-2.5 origin-right scale-x-0 rounded-[1px] bg-current transition-all duration-300 ease-out group-hover:right-[5px] group-hover:scale-x-100" />
      </div>
    </div>
  );
}

function ThemeGlyph({ isActive }: { isActive: boolean }) {
  return (
    <svg aria-hidden="true" className="size-4" viewBox="0 0 24 24">
      <circle cx="12" cy="12" fill="none" r="9" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="12" cy="12" fill="currentColor" opacity={isActive ? 0.9 : 0.4} r="4" />
    </svg>
  );
}

function VolumeGlyph({ isMuted }: { isMuted: boolean }) {
  return (
    <motion.div
      animate={{ rotate: isMuted ? [0, -15, 5, -2, 0] : 0 }}
      className="relative flex size-5 items-center justify-center"
      initial={false}
      transition={{ duration: 0.35, ease: "easeOut" }}
    >
      <svg aria-hidden="true" className="size-4" viewBox="0 0 24 24">
        <path
          d="M12.5 5.5a1 1 0 0 0-1.7-.7L7.6 8H5a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.6l3.2 3.2a1 1 0 0 0 1.7-.7v-13Z"
          fill="currentColor"
        />
        <motion.path
          animate={{ opacity: isMuted ? 0 : 1 }}
          d="M16 9a4 4 0 0 1 0 6"
          fill="none"
          stroke="currentColor"
          strokeLinecap="round"
          strokeWidth="2"
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="-rotate-45 overflow-hidden">
          <motion.div
            animate={{ scaleY: isMuted ? 1 : 0 }}
            className="h-[18px] w-fit rounded-full"
            style={{ transformOrigin: "top" }}
            transition={{
              duration: isMuted ? 0.18 : 0.08,
              ease: "easeInOut",
            }}
          >
            <div className="flex h-full w-[3.5px] items-center justify-center rounded-full bg-bg-default">
              <div className="h-full w-[1.5px] rounded-full bg-content-emphasis" />
            </div>
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
}
