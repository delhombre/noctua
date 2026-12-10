/** Each bar keeps its own pace, so together they never move in step. */
const BARS = [
  { delay: 0, duration: 820 },
  { delay: -360, duration: 640 },
  { delay: -180, duration: 1040 },
  { delay: -540, duration: 720 },
  { delay: -90, duration: 900 },
];

export interface MusicToggleButtonProps {
  readonly isLoading: boolean;
  readonly isPlaying: boolean;
  readonly onPause: () => void;
  readonly onPlay: () => void;
}

/**
 * The one primary control. Paused, it shows a play triangle; playing, five level bars that move in
 * CSS alone. Both glyphs stay mounted and cross-fade, so the swap animates in both directions.
 */
export function MusicToggleButton({ isLoading, isPlaying, onPause, onPlay }: MusicToggleButtonProps) {
  const swap =
    "absolute inset-0 m-auto transition-[opacity,scale,filter] duration-200 ease-[cubic-bezier(0.25,0.1,0,1)]";
  const shown = "scale-100 opacity-100 blur-none";
  const hidden = "scale-30 opacity-0 blur-[3px]";

  return (
    <button
      aria-keyshortcuts="Space"
      aria-label={isPlaying ? "Pause" : "Play"}
      className="noctua-pressable relative flex size-16 cursor-pointer items-center justify-center rounded-full bg-bg-inverted text-bg-default shadow-[0_0_0_1px_rgba(255,255,255,0.08),0_12px_40px_rgba(255,255,255,0.08)] outline-none hover:shadow-[0_0_0_1px_rgba(255,255,255,0.12),0_12px_48px_rgba(255,255,255,0.16)] focus-visible:ring-2 focus-visible:ring-white/50 focus-visible:ring-offset-4 focus-visible:ring-offset-bg-default"
      data-playing={isPlaying && !isLoading}
      onClick={isPlaying ? onPause : onPlay}
      onMouseDown={(event) => event.preventDefault()}
      type="button"
    >
      <svg
        aria-hidden="true"
        className={`${swap} size-5 translate-x-px ${isPlaying ? hidden : shown}`}
        viewBox="0 0 24 24"
      >
        <path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5Z" fill="currentColor" />
      </svg>
      <span
        aria-hidden="true"
        className={`${swap} flex h-5 w-5 items-center justify-between ${isPlaying ? shown : hidden}`}
      >
        {BARS.map(({ delay, duration }) => (
          <span
            className="noctua-bar h-full w-0.5 rounded-full bg-current"
            key={delay}
            style={{ animationDelay: `${delay}ms`, animationDuration: `${duration}ms` }}
          />
        ))}
      </span>
    </button>
  );
}
