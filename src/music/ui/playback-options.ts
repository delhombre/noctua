export type PlaybackOptions = {
  html5: boolean;
  format?: string[];
};

const remoteUrlRegex = /^https?:\/\//i;
const isRemoteUrl = (audioUrl: string) => remoteUrlRegex.test(audioUrl);

export const resolvePlaybackOptions = (audioUrl: string): PlaybackOptions => ({
  html5: isRemoteUrl(audioUrl),
  format: isRemoteUrl(audioUrl) ? ["mp3"] : undefined,
});
