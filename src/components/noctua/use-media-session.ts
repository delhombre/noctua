"use client";

import { useEffect } from "react";
import type { Track } from "@/music/domain/track";
import { toMediaMetadataInit } from "@/music/ui/media-session";

interface MediaSessionControls {
  onNext: () => void;
  onPause: () => void;
  onPlay: () => void;
  onPrevious: () => void;
  playbackState: MediaSessionPlaybackState;
  track: Track | undefined;
}

const actions: MediaSessionAction[] = ["play", "pause", "nexttrack", "previoustrack"];

/** Puts the current track on the lock screen and wires the media keys to the player. */
export function useMediaSession({ onNext, onPause, onPlay, onPrevious, playbackState, track }: MediaSessionControls) {
  useEffect(() => {
    if (!(track && "mediaSession" in navigator) || typeof MediaMetadata === "undefined") {
      return;
    }

    navigator.mediaSession.metadata = new MediaMetadata(toMediaMetadataInit(track));
  }, [track]);

  useEffect(() => {
    if (!("mediaSession" in navigator)) {
      return;
    }

    navigator.mediaSession.playbackState = playbackState;
  }, [playbackState]);

  useEffect(() => {
    if (!("mediaSession" in navigator)) {
      return;
    }

    const handlers: [MediaSessionAction, MediaSessionActionHandler][] = [
      ["play", onPlay],
      ["pause", onPause],
      ["nexttrack", onNext],
      ["previoustrack", onPrevious],
    ];

    for (const [action, handler] of handlers) {
      try {
        navigator.mediaSession.setActionHandler(action, handler);
      } catch {
        // Some browsers reject actions they do not support; the others still work.
      }
    }

    return () => {
      for (const action of actions) {
        try {
          navigator.mediaSession.setActionHandler(action, null);
        } catch {
          // Same as above.
        }
      }
    };
  }, [onNext, onPause, onPlay, onPrevious]);
}
