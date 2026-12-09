import { useEffect } from "react";
import type { Track } from "@/domain/track";

/** Downloads the next track once it is given, so it begins without a wait when its turn comes. */
export function usePreloadedTrack(track: Track | undefined) {
  useEffect(() => {
    if (!track) {
      return;
    }

    const preload = new Audio();
    preload.preload = "auto";
    preload.src = track.streamUrl;

    return () => {
      preload.removeAttribute("src");
      preload.load();
    };
  }, [track]);
}
