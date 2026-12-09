"use client";

import { type RefObject, useEffect } from "react";
import { getTrackVolume } from "@/music/ui/track-fade";

/**
 * Fades each track in over its first moment and out over its last seconds, so tracks follow
 * each other without a cut. The volume is computed from the playback position, not the clock:
 * `timeupdate` keeps it right in a background tab, and animation frames only smooth it while the
 * page is visible. Volume is read-only on iOS Safari, where playback simply stays as it was.
 */
export function useTrackFades(audioRef: RefObject<HTMLAudioElement | null>) {
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) {
      return;
    }

    let frame: number | null = null;

    const applyVolume = () => {
      const durationSeconds = Number.isFinite(audio.duration) ? audio.duration : undefined;
      audio.volume = getTrackVolume({ currentSeconds: audio.currentTime, durationSeconds });
    };

    const step = () => {
      frame = null;
      if (audio.paused) {
        return;
      }

      applyVolume();
      frame = requestAnimationFrame(step);
    };

    const startFrames = () => {
      if (frame === null) {
        frame = requestAnimationFrame(step);
      }
    };

    const stopFrames = () => {
      if (frame !== null) {
        cancelAnimationFrame(frame);
        frame = null;
      }
    };

    audio.addEventListener("timeupdate", applyVolume);
    audio.addEventListener("emptied", applyVolume);
    audio.addEventListener("playing", startFrames);
    audio.addEventListener("pause", stopFrames);

    return () => {
      audio.removeEventListener("timeupdate", applyVolume);
      audio.removeEventListener("emptied", applyVolume);
      audio.removeEventListener("playing", startFrames);
      audio.removeEventListener("pause", stopFrames);
      stopFrames();
    };
  }, [audioRef]);
}
