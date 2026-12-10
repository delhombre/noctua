import { seekRatioForKey } from "@/presentation/seek-keys";

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

const formatTime = (value: number) => {
  if (!Number.isFinite(value) || value < 0) {
    return "0:00";
  }

  const totalSeconds = Math.floor(value);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  if (hours > 0) {
    return `${hours}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  }

  return `${minutes}:${String(seconds).padStart(2, "0")}`;
};

export interface TrackProgressProps {
  readonly currentTime: number;
  readonly duration: number;
  readonly isFocusMode: boolean;
  readonly onSeek: (ratio: number) => void;
  readonly onToggleFocus: () => void;
}

/**
 * The position in the track, as a slider. Fill and thumb move by transform only, with a short
 * linear glide between the four position updates a second; the hit area is taller than the line.
 */
export function TrackProgress({ currentTime, duration, isFocusMode, onSeek, onToggleFocus }: TrackProgressProps) {
  const isSeekable = duration > 0;
  const progress = isSeekable ? clamp(currentTime / duration, 0, 1) : 0;
  const formattedCurrent = formatTime(currentTime);
  const formattedDuration = isSeekable ? formatTime(duration) : "-:--";
  const glide = "transition-transform duration-300 ease-linear motion-reduce:transition-none";

  return (
    <div className="fixed bottom-[calc(env(safe-area-inset-bottom)+80px)] left-1/2 z-10 w-[min(86vw,420px)] -translate-x-1/2 sm:bottom-24">
      <div
        aria-disabled={!isSeekable}
        aria-label="Position in track"
        aria-valuemax={isSeekable ? Math.round(duration) : 0}
        aria-valuemin={0}
        aria-valuenow={Math.round(currentTime)}
        aria-valuetext={`${formattedCurrent} of ${formattedDuration}`}
        className={`group relative flex h-6 items-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-white/40 ${isSeekable ? "cursor-pointer" : "cursor-default"}`}
        onClick={(event) => {
          if (!isSeekable) {
            return;
          }
          const rect = event.currentTarget.getBoundingClientRect();
          onSeek(clamp((event.clientX - rect.left) / rect.width, 0, 1));
        }}
        onKeyDown={(event) => {
          const ratio = seekRatioForKey(event.key, progress);
          if (!isSeekable || ratio === undefined) {
            return;
          }
          // The arrows also skip tracks on the page: here they move within the track only.
          event.preventDefault();
          event.stopPropagation();
          onSeek(ratio);
        }}
        role="slider"
        tabIndex={0}
      >
        <div className="relative h-0.75 w-full overflow-hidden rounded-full bg-white/12">
          <div
            className={`absolute inset-0 origin-left rounded-full bg-content-emphasis/80 ${glide}`}
            style={{ transform: `scaleX(${progress})` }}
          />
        </div>
        <div
          className={`pointer-events-none absolute inset-0 ${glide}`}
          style={{ transform: `translateX(${progress * 100}%)` }}
        >
          <div
            className={`absolute top-1/2 left-0 size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-content-emphasis shadow-[0_0_10px_rgba(255,255,255,0.5)] transition-[scale,opacity] duration-150 ease-out group-hover:scale-125 group-focus-visible:scale-125 ${
              isSeekable ? "opacity-100" : "opacity-0"
            }`}
          />
        </div>
      </div>
      <div className="noctua-text-contrast mt-1.5 flex items-center justify-between font-medium text-2xs text-content-default/50 tabular-nums">
        <span>{formattedCurrent}</span>
        {isFocusMode ? (
          <button
            className="noctua-pressable relative rounded-full border border-white/10 px-3 py-1 text-[10px] text-content-default/60 uppercase tracking-[0.2em] outline-none after:absolute after:-inset-3 after:content-[''] hover:text-content-emphasis focus-visible:ring-2 focus-visible:ring-white/40"
            onClick={onToggleFocus}
            type="button"
          >
            Exit focus
          </button>
        ) : null}
        <span>{formattedDuration}</span>
      </div>
    </div>
  );
}
