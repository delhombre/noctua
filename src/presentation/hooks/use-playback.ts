import { useCallback, useEffect, useRef, useState } from "react";
import type { Track } from "@/domain/track";
import type { PlaybackStatus } from "@/presentation/playback-status";

export interface Playback {
  readonly currentTime: number;
  readonly duration: number;
  readonly isBuffering: boolean;
  readonly isMuted: boolean;
  pause(): void;
  play(): void;
  seek(ratio: number): void;
  readonly status: PlaybackStatus;
  stop(): void;
  toggleMute(): void;
}

export interface PlaybackSource {
  readonly audio: HTMLAudioElement | null;
  readonly onEnded: () => void;
  readonly track: Track | undefined;
  /** Changes on every move through the queue, so a queue of one track still plays again. */
  readonly turn: number;
}

/**
 * Plays `track` on the audio element and reports what the element does. The listener's intent
 * ("keep playing") survives a change of track, so the next one starts on its own after `ended`
 * or a skip. The status follows the element's own events, so a pause made by the OS shows too.
 */
export function usePlayback({ audio, onEnded, track, turn }: PlaybackSource): Playback {
  const [status, setStatus] = useState<PlaybackStatus>("stopped");
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isBuffering, setIsBuffering] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const wantsToPlayRef = useRef(false);
  const onEndedRef = useRef(onEnded);
  onEndedRef.current = onEnded;

  useEffect(() => {
    if (!audio) {
      return;
    }

    const listeners: [keyof HTMLMediaElementEventMap, () => void][] = [
      ["playing", () => setStatus("playing")],
      ["pause", () => setStatus((current) => (current === "stopped" ? current : "paused"))],
      ["ended", () => onEndedRef.current()],
      ["timeupdate", () => setCurrentTime(audio.currentTime)],
      ["durationchange", () => setDuration(Number.isFinite(audio.duration) ? audio.duration : 0)],
      ["waiting", () => setIsBuffering(true)],
      ["loadstart", () => setIsBuffering(true)],
      ["canplay", () => setIsBuffering(false)],
      ["playing", () => setIsBuffering(false)],
      ["error", () => setIsBuffering(false)],
    ];

    for (const [event, listener] of listeners) {
      audio.addEventListener(event, listener);
    }
    return () => {
      for (const [event, listener] of listeners) {
        audio.removeEventListener(event, listener);
      }
    };
  }, [audio]);

  const startPlaying = useCallback((element: HTMLAudioElement) => {
    element.play().catch((error: unknown) => {
      // A newer source interrupted this play (a quick skip): the next play call owns the outcome.
      if (error instanceof DOMException && error.name === "AbortError") {
        return;
      }
      // Blocked by the browser or unplayable: show it paused and do not retry on the next track.
      wantsToPlayRef.current = false;
      setStatus("paused");
    });
  }, []);

  // biome-ignore lint/correctness/useExhaustiveDependencies: `turn` reloads the source when the queue lands on the same track again.
  useEffect(() => {
    if (!(audio && track)) {
      return;
    }

    audio.src = track.streamUrl;
    setCurrentTime(0);
    setDuration(0);
    if (wantsToPlayRef.current) {
      startPlaying(audio);
    }
  }, [audio, startPlaying, track, turn]);

  const play = useCallback(() => {
    if (!audio) {
      return;
    }
    wantsToPlayRef.current = true;
    startPlaying(audio);
  }, [audio, startPlaying]);

  const pause = useCallback(() => {
    wantsToPlayRef.current = false;
    audio?.pause();
  }, [audio]);

  const stop = useCallback(() => {
    wantsToPlayRef.current = false;
    setStatus("stopped");
    if (audio) {
      audio.pause();
      audio.currentTime = 0;
    }
  }, [audio]);

  const seek = useCallback(
    (ratio: number) => {
      if (!(audio && Number.isFinite(audio.duration)) || audio.duration <= 0) {
        return;
      }
      audio.currentTime = Math.min(Math.max(ratio, 0), 1) * audio.duration;
    },
    [audio]
  );

  const toggleMute = useCallback(() => {
    if (!audio) {
      return;
    }
    audio.muted = !audio.muted;
    setIsMuted(audio.muted);
  }, [audio]);

  return { currentTime, duration, isBuffering, isMuted, pause, play, seek, status, stop, toggleMute };
}
