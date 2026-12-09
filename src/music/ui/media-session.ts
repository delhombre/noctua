import type { Track } from "@/music/domain/track";

const fallbackArtwork = { sizes: "180x180", src: "/apple-touch-icon.png", type: "image/png" };

/** What the lock screen, the notification shade and the media keys show for a track. */
export const toMediaMetadataInit = (track: Track): MediaMetadataInit => ({
  album: "Noctua",
  artist: track.artist,
  artwork: track.imageUrl ? [{ sizes: "300x300", src: track.imageUrl }] : [fallbackArtwork],
  title: track.title,
});
