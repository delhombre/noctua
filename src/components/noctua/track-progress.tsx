import { cn } from "@craft/utils";
import { motion } from "motion/react";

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

export function TrackProgress({
  currentTime,
  duration,
  isPlaying,
  isFocusMode = false,
  onSeek,
  onToggleFocus,
}: {
  currentTime: number;
  duration: number;
  isPlaying: boolean;
  isFocusMode?: boolean;
  onSeek?: (ratio: number) => void;
  onToggleFocus?: () => void;
}) {
  const progress = duration > 0 ? clamp(currentTime / duration, 0, 1) : 0;
  const progressPercent = `${(progress * 100).toFixed(2)}%`;
  const formattedCurrent = formatTime(currentTime);
  const formattedDuration = duration > 0 ? formatTime(duration) : "—:—";

  return (
    <div className="fixed bottom-[calc(env(safe-area-inset-bottom)+78px)] left-1/2 z-10 w-[min(86vw,420px)] -translate-x-1/2 sm:bottom-24">
      <div className="relative">
        <div
          aria-label="Track progress"
          aria-valuemax={duration || undefined}
          aria-valuemin={0}
          aria-valuenow={duration ? currentTime : undefined}
          aria-valuetext={`${formattedCurrent} of ${formattedDuration}`}
          className={cn(
            "group relative flex h-3 items-center",
            onSeek && duration > 0 ? "cursor-pointer" : "cursor-default"
          )}
          onClick={(event) => {
            if (!onSeek || duration <= 0) {
              return;
            }

            const rect = event.currentTarget.getBoundingClientRect();
            const ratio = (event.clientX - rect.left) / rect.width;
            onSeek(clamp(ratio, 0, 1));
          }}
          onKeyDown={(event) => {
            if (!onSeek || duration <= 0) {
              return;
            }

            if (event.key === "ArrowLeft") {
              event.preventDefault();
              onSeek(clamp(progress - 0.05, 0, 1));
            }

            if (event.key === "ArrowRight") {
              event.preventDefault();
              onSeek(clamp(progress + 0.05, 0, 1));
            }
          }}
          role="slider"
          tabIndex={0}
        >
          <div className="relative h-[3px] w-full rounded-full bg-linear-to-r from-white/25 via-white/10 to-white/5 ring-1 ring-white/10 backdrop-blur-sm">
            <motion.div
              animate={{ width: progressPercent, opacity: duration > 0 ? 1 : 0.35 }}
              className="absolute inset-y-0 left-0 rounded-full bg-linear-to-r from-content-emphasis/80 via-content-emphasis/60 to-content-emphasis/10 shadow-[0_0_16px_rgba(255,255,255,0.35)]"
              transition={{ type: "spring", stiffness: 120, damping: 20 }}
            />
          </div>
          <motion.div
            animate={{
              left: `calc(${progressPercent} - 4px)`,
              scale: isPlaying ? 1 : 0.9,
              opacity: duration > 0 ? 1 : 0.4,
            }}
            className="absolute top-1/2 size-2 -translate-y-1/2 rounded-full bg-content-emphasis shadow-[0_0_12px_rgba(255,255,255,0.65)]"
            transition={{ type: "spring", stiffness: 120, damping: 20 }}
          />
          <div className="pointer-events-none absolute inset-0 rounded-full bg-linear-to-r from-transparent via-white/5 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
        </div>
        <div className="noctua-text-contrast mt-2 flex items-center justify-between font-medium text-[10px] text-content-muted/80">
          <span className="tabular-nums">{formattedCurrent}</span>
          <div className="flex items-center gap-2">
            {isFocusMode && onToggleFocus ? (
              <button
                className="rounded-full border border-white/10 px-2 py-0.5 text-[9px] text-content-muted/70 uppercase tracking-[0.2em] transition hover:text-content-emphasis"
                onClick={onToggleFocus}
                type="button"
              >
                Focus
              </button>
            ) : null}
            <span className="tabular-nums">{formattedDuration}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
