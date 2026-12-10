import type { PlaybackStatus } from "@/presentation/playback-status";

/** Long enough to buffer the start of the next track on a slow line, short enough not to waste data. */
const PRELOAD_LEAD_SECONDS = 30;

/** True once the next track is worth downloading: music is playing and the current track ends soon. */
export const isNextTrackDue = (playback: { currentTime: number; duration: number; status: PlaybackStatus }): boolean =>
  playback.status === "playing" &&
  playback.duration > 0 &&
  playback.duration - playback.currentTime <= PRELOAD_LEAD_SECONDS;
