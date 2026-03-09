export interface AudioLike {
  currentTime: number;
  load?: () => void;
  muted: boolean;
  pause: () => void;
  play: () => Promise<void> | void;
  src: string;
}

export const createAudioPlayer = (_audio: AudioLike) => ({
  setSource: (source: string, options: { autoplay: boolean }) => {
    _audio.pause();
    _audio.currentTime = 0;
    _audio.src = source;
    _audio.load?.();

    if (options.autoplay) {
      _audio.play();
    }
  },
  play: () => {
    _audio.play();
  },
  pause: () => {
    _audio.pause();
  },
  stop: () => {
    _audio.pause();
    _audio.currentTime = 0;
  },
  setMuted: (muted: boolean) => {
    _audio.muted = muted;
  },
});
