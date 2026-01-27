export type StopableSound = { stop?: () => void } | null;

export const shouldCleanupSoundOnTrackChange = (_params: { previousAudioUrl?: string; nextAudioUrl?: string }) => {
  if (!(_params.previousAudioUrl && _params.nextAudioUrl)) {
    return false;
  }

  return _params.previousAudioUrl !== _params.nextAudioUrl;
};

export const shouldPauseOnNavigation = (_params: { canNavigate: boolean; isPlaying: boolean }) =>
  _params.canNavigate && _params.isPlaying;

export const shouldStopPreviousSound = (params: {
  isPlaying: boolean;
  previousSound: StopableSound;
  nextSound: StopableSound;
}) => {
  if (!(params.previousSound && params.nextSound)) {
    return false;
  }

  return params.previousSound !== params.nextSound;
};
