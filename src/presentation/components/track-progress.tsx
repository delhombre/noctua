import { type PointerEvent, useEffect, useRef, useState } from "react";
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

/** A jump bigger than this (a new track, a seek) is shown at once rather than swept across. */
const GLIDE_LIMIT = 0.1;

const ratioAt = (event: PointerEvent<HTMLDivElement>) => {
  const rect = event.currentTarget.getBoundingClientRect();
  return clamp((event.clientX - rect.left) / rect.width, 0, 1);
};

/**
 * The position in the track, as a slider. Fill and thumb move by transform only, with a short
 * linear glide between the four position updates a second. A finger or a mouse can scrub: the
 * thumb follows it, and the track seeks once on release. The hit area is 44 px tall.
 */
export function TrackProgress({ currentTime, duration, isFocusMode, onSeek, onToggleFocus }: TrackProgressProps) {
  const [dragRatio, setDragRatio] = useState<number | null>(null);
  const exitFocusRef = useRef<HTMLButtonElement>(null);
  const isSeekable = duration > 0;
  const playedRatio = isSeekable ? clamp(currentTime / duration, 0, 1) : 0;
  const progress = dragRatio ?? playedRatio;
  // The last position on screen, kept after each commit so a render can tell a glide from a jump.
  const shownProgressRef = useRef(progress);
  const isJump = Math.abs(progress - shownProgressRef.current) > GLIDE_LIMIT;
  useEffect(() => {
    shownProgressRef.current = progress;
  }, [progress]);
  const formattedCurrent = formatTime(dragRatio === null ? currentTime : dragRatio * duration);
  const formattedDuration = isSeekable ? formatTime(duration) : "-:--";
  const glide =
    dragRatio === null && !isJump ? "transition-transform duration-300 ease-linear motion-reduce:transition-none" : "";

  // Focus mode hides the dock: keyboard focus lands on the way back out instead of on the page.
  useEffect(() => {
    if (isFocusMode && document.activeElement === document.body) {
      exitFocusRef.current?.focus();
    }
  }, [isFocusMode]);

  return (
    <div className="fixed bottom-[calc(env(safe-area-inset-bottom)+72px)] left-1/2 z-10 w-[min(86vw,420px)] -translate-x-1/2 sm:bottom-22">
      <div
        aria-disabled={!isSeekable}
        aria-label="Position in track"
        aria-valuemax={isSeekable ? Math.round(duration) : 0}
        aria-valuemin={0}
        aria-valuenow={isSeekable ? Math.round(progress * duration) : 0}
        aria-valuetext={`${formattedCurrent} of ${formattedDuration}`}
        className={`group relative flex h-11 touch-none items-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-white/40 ${isSeekable ? "cursor-pointer" : "cursor-default"}`}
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
        onPointerCancel={() => setDragRatio(null)}
        onPointerDown={(event) => {
          if (!isSeekable) {
            return;
          }
          event.currentTarget.setPointerCapture(event.pointerId);
          setDragRatio(ratioAt(event));
        }}
        onPointerMove={(event) => {
          if (dragRatio !== null) {
            setDragRatio(ratioAt(event));
          }
        }}
        onPointerUp={(event) => {
          if (dragRatio === null) {
            return;
          }
          onSeek(ratioAt(event));
          setDragRatio(null);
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
            className={`absolute top-1/2 left-0 size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-content-emphasis shadow-[0_0_10px_rgba(255,255,255,0.5)] transition-[scale,opacity] duration-150 ease-out group-hover:scale-125 group-focus-visible:scale-125 group-active:scale-125 ${
              isSeekable ? "opacity-100" : "opacity-0"
            }`}
          />
        </div>
      </div>
      <div className="noctua-text-contrast mt-1.5 flex items-center justify-between font-medium text-2xs text-content-default/50 tabular-nums">
        <span>{formattedCurrent}</span>
        {isFocusMode ? (
          <button
            className="noctua-pressable relative rounded-full border border-white/10 px-3 py-1 text-[10px] text-content-default/60 uppercase tracking-[0.2em] outline-none after:absolute after:-inset-x-3 after:-inset-y-2 after:content-[''] hover:text-content-emphasis focus-visible:ring-2 focus-visible:ring-white/40"
            onClick={onToggleFocus}
            ref={exitFocusRef}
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
