"use client";

import { useEffect } from "react";
import { getTrackVolume, isInFadeWindow } from "@/presentation/track-fade";

/**
 * Fades each track in over its first moment and out over its last seconds, so tracks follow
 * each other without a cut. The volume is computed from the playback position, not the clock:
 * `timeupdate` (about four times a second, also in a background tab) always sets it, and inside a
 * fade animation frames smooth the ramp while the page is visible. Volume is read-only on iOS
 * Safari, where playback simply stays as it was.
 */
export function useTrackFades(audio: HTMLAudioElement | null) {
  useEffect(() => {
    if (!audio) {
      return;
    }

    let frame: number | null = null;

    const readPosition = () => ({
      currentSeconds: audio.currentTime,
      durationSeconds: Number.isFinite(audio.duration) ? audio.duration : undefined,
    });

    const applyVolume = () => {
      const position = readPosition();
      audio.volume = getTrackVolume(position);
      if (frame === null && !audio.paused && isInFadeWindow(position)) {
        frame = requestAnimationFrame(step);
      }
    };

    const step = () => {
      frame = null;
      applyVolume();
    };

    const stopFrames = () => {
      if (frame !== null) {
        cancelAnimationFrame(frame);
        frame = null;
      }
    };

    audio.addEventListener("timeupdate", applyVolume);
    audio.addEventListener("emptied", applyVolume);
    audio.addEventListener("playing", applyVolume);
    audio.addEventListener("pause", stopFrames);

    return () => {
      audio.removeEventListener("timeupdate", applyVolume);
      audio.removeEventListener("emptied", applyVolume);
      audio.removeEventListener("playing", applyVolume);
      audio.removeEventListener("pause", stopFrames);
      stopFrames();
    };
  }, [audio]);
}
