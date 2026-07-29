export interface AudioLike {
  currentTime: number;
  load?: () => void;
  muted: boolean;
  pause: () => void;
  play: () => Promise<void> | void;
  src: string;
}

export const createAudioPlayer = (_audio: AudioLike) => ({
  pause: () => {
    _audio.pause();
  },
  play: () => {
    _audio.play();
  },
  setMuted: (muted: boolean) => {
    _audio.muted = muted;
  },
  setSource: (source: string, options: { autoplay: boolean }) => {
    _audio.pause();
    _audio.currentTime = 0;
    _audio.src = source;
    _audio.load?.();

    if (options.autoplay) {
      _audio.play();
    }
  },
  stop: () => {
    _audio.pause();
    _audio.currentTime = 0;
  },
});
