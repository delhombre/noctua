export type PlaybackStatus = "paused" | "playing" | "stopped";

export const getPlaybackStatusLabel = (status: PlaybackStatus) => {
  switch (status) {
    case "paused":
      return "Paused";
    case "stopped":
      return "Stopped";
    default:
      return "Now playing";
  }
};
