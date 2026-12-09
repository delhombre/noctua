const clampUnit = (value: number) => Math.min(1, Math.max(0, value));

/** Equal-power curve: the loudness drops evenly to the ear instead of falling off a cliff. */
const equalPower = (progress: number) => Math.sin((clampUnit(progress) * Math.PI) / 2);

/**
 * Volume for the last seconds of a track, so it ends on a fade instead of a cut.
 * A track shorter than twice the fade keeps its full volume.
 */
export const getFadeOutVolume = (params: {
  durationSeconds?: number | undefined;
  fadeSeconds: number;
  remainingSeconds: number;
}): number => {
  const { durationSeconds, fadeSeconds, remainingSeconds } = params;

  if (fadeSeconds <= 0 || remainingSeconds >= fadeSeconds) {
    return 1;
  }

  if (durationSeconds !== undefined && durationSeconds < fadeSeconds * 2) {
    return 1;
  }

  return equalPower(remainingSeconds / fadeSeconds);
};

/** Volume for the first moments of a track, so it enters on a fade. */
export const getFadeInVolume = (params: { elapsedMs: number; fadeMs: number }): number => {
  if (params.fadeMs <= 0) {
    return 1;
  }

  return equalPower(params.elapsedMs / params.fadeMs);
};

const fadeInMs = 1200;
const fadeOutSeconds = 3;

/** Volume at a playback position: a short fade in at the start, a longer fade out at the end. */
export const getTrackVolume = (params: { currentSeconds: number; durationSeconds?: number | undefined }): number => {
  const { currentSeconds, durationSeconds } = params;
  const fadeIn = getFadeInVolume({ elapsedMs: currentSeconds * 1000, fadeMs: fadeInMs });

  if (durationSeconds === undefined) {
    return fadeIn;
  }

  const fadeOut = getFadeOutVolume({
    durationSeconds,
    fadeSeconds: fadeOutSeconds,
    remainingSeconds: durationSeconds - currentSeconds,
  });

  return Math.min(fadeIn, fadeOut);
};

/** True while the volume is moving: the first moment or the last seconds of the track. */
export const isInFadeWindow = (params: { currentSeconds: number; durationSeconds?: number | undefined }): boolean => {
  const volume = getTrackVolume(params);
  return volume > 0 && volume < 1;
};
