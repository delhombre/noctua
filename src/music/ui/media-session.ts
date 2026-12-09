import type { Track } from "@/music/domain/track";
import type { PlaybackStatus } from "@/music/ui/playback-status";

const fallbackArtwork = { sizes: "180x180", src: "/apple-touch-icon.png", type: "image/png" };

/** What the lock screen, the notification shade and the media keys show for a track. */
export const toMediaMetadataInit = (track: Track): MediaMetadataInit => ({
  album: "Noctua",
  artist: track.artist,
  artwork: track.imageUrl ? [{ sizes: "300x300", src: track.imageUrl }] : [fallbackArtwork],
  title: track.title,
});

/** The player's status as the OS media controls understand it; a stopped player shows no controls. */
export const toMediaPlaybackState = (status: PlaybackStatus): MediaSessionPlaybackState => {
  switch (status) {
    case "playing":
      return "playing";
    case "paused":
      return "paused";
    case "stopped":
      return "none";
    default: {
      const unhandled: never = status;
      return unhandled;
    }
  }
};
