import { motion } from "motion/react";

export function PlaybackDock({
  canNavigate,
  isFocusMode,
  isMuted,
  isRandomBackground,
  isPlaying,
  sleepMinutes,
  onBack,
  onFocus,
  onForward,
  onStop,
  onToggleSleep,
  onToggleMute,
  onToggleRandomBackground,
}: {
  canNavigate: boolean;
  isFocusMode: boolean;
  isMuted: boolean;
  isRandomBackground: boolean;
  isPlaying: boolean;
  sleepMinutes: number | null;
  onBack: () => void;
  onFocus: () => void;
  onForward: () => void;
  onStop: () => void;
  onToggleSleep: () => void;
  onToggleMute: () => void;
  onToggleRandomBackground: () => void;
}) {
  return (
    <div className="-translate-x-1/2 fixed bottom-[calc(env(safe-area-inset-bottom)+12px)] left-1/2 z-10 flex items-center gap-1.5 rounded-full border border-white/5 bg-bg-subtle/70 px-2.5 py-2 text-content-emphasis shadow-lg backdrop-blur sm:bottom-6 sm:gap-2 sm:px-3">
      <motion.button
        className="group flex size-9 cursor-pointer items-center justify-center rounded-full bg-bg-default/20 transition hover:bg-bg-default/35 disabled:cursor-not-allowed disabled:opacity-40 sm:size-10"
        disabled={!canNavigate}
        onClick={onBack}
        transition={{ type: "spring", stiffness: 320, damping: 22 }}
        type="button"
        whileHover={canNavigate ? { scale: 1.04 } : undefined}
        whileTap={canNavigate ? { scale: 0.96 } : undefined}
      >
        <ArrowGlyph direction="left" />
      </motion.button>
      <motion.button
        className="group flex size-9 cursor-pointer items-center justify-center rounded-full bg-bg-default/20 transition hover:bg-bg-default/35 disabled:cursor-not-allowed sm:size-10"
        disabled={!isPlaying}
        onClick={onStop}
        transition={{ type: "spring", stiffness: 320, damping: 22 }}
        type="button"
        whileHover={isPlaying ? { scale: 1.04 } : undefined}
        whileTap={isPlaying ? { scale: 0.96 } : undefined}
      >
        <svg
          aria-hidden="true"
          className="size-3.5 transition-transform duration-300 ease-out group-hover:scale-105 sm:size-4"
          viewBox="0 0 24 24"
        >
          <rect fill="currentColor" height="12" rx="2" width="12" x="6" y="6" />
        </svg>
      </motion.button>
      <motion.button
        className="group flex size-9 cursor-pointer items-center justify-center rounded-full bg-bg-default/20 transition hover:bg-bg-default/35 disabled:cursor-not-allowed disabled:opacity-40 sm:size-10"
        disabled={!canNavigate}
        onClick={onForward}
        transition={{ type: "spring", stiffness: 320, damping: 22 }}
        type="button"
        whileHover={canNavigate ? { scale: 1.04 } : undefined}
        whileTap={canNavigate ? { scale: 0.96 } : undefined}
      >
        <ArrowGlyph direction="right" />
      </motion.button>
      <motion.button
        className="group flex size-9 cursor-pointer items-center justify-center rounded-full bg-bg-default/20 transition hover:bg-bg-default/35 sm:size-10"
        onClick={onToggleMute}
        transition={{ type: "spring", stiffness: 320, damping: 22 }}
        type="button"
        whileHover={{ scale: 1.04 }}
        whileTap={{ scale: 0.96 }}
      >
        <VolumeGlyph isMuted={isMuted} />
      </motion.button>
      <motion.button
        className="group relative flex size-9 cursor-pointer items-center justify-center rounded-full bg-bg-default/20 transition hover:bg-bg-default/35 sm:size-10"
        onClick={onToggleSleep}
        transition={{ type: "spring", stiffness: 320, damping: 22 }}
        type="button"
        whileHover={{ scale: 1.04 }}
        whileTap={{ scale: 0.96 }}
      >
        <SleepGlyph isActive={sleepMinutes !== null} />
        {sleepMinutes ? (
          <span className="-top-1 -right-1 absolute inline-flex min-w-[26px] items-center justify-center rounded-full bg-bg-subtle/80 px-1.5 py-0.5 font-semibold text-[9px] text-content-emphasis/80 shadow-[0_0_8px_rgba(0,0,0,0.35)] ring-1 ring-white/10">
            {sleepMinutes}m
          </span>
        ) : null}
      </motion.button>
      <motion.button
        className="group flex size-9 cursor-pointer items-center justify-center rounded-full bg-bg-default/20 transition hover:bg-bg-default/35 sm:size-10"
        onClick={onFocus}
        transition={{ type: "spring", stiffness: 320, damping: 22 }}
        type="button"
        whileHover={{ scale: 1.04 }}
        whileTap={{ scale: 0.96 }}
      >
        <FocusGlyph isActive={isFocusMode} />
      </motion.button>
      <motion.button
        className="group flex size-9 cursor-pointer items-center justify-center rounded-full bg-bg-default/20 transition hover:bg-bg-default/35 sm:size-10"
        onClick={onToggleRandomBackground}
        transition={{ type: "spring", stiffness: 320, damping: 22 }}
        type="button"
        whileHover={{ scale: 1.04 }}
        whileTap={{ scale: 0.96 }}
      >
        <ThemeGlyph isActive={isRandomBackground} />
      </motion.button>
    </div>
  );
}

function ArrowGlyph({ direction }: { direction: "left" | "right" }) {
  return (
    <div
      className={`group flex size-full cursor-pointer items-center justify-center ${
        direction === "left" ? "-scale-x-100" : ""
      }`}
    >
      <div className="relative grid cursor-pointer items-center justify-center">
        <svg
          aria-hidden="true"
          className="size-3.5 transition-all duration-500 ease-out group-hover:translate-x-0.25 sm:size-4"
          fill="none"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
          viewBox="0 0 24 24"
        >
          <path d="M9 6l6 6-6 6" />
        </svg>
        <div className="absolute right-[5px] h-[2px] w-2 origin-right scale-x-0 rounded-[1px] bg-current transition-all duration-300 ease-out group-hover:right-[4px] group-hover:scale-x-100 sm:right-[6px] sm:w-2.5 sm:group-hover:right-[5px]" />
      </div>
    </div>
  );
}

function ThemeGlyph({ isActive }: { isActive: boolean }) {
  return (
    <svg
      aria-hidden="true"
      className="size-3.5 transition-transform duration-300 ease-out group-hover:rotate-12 group-hover:scale-105 sm:size-4"
      viewBox="0 0 24 24"
    >
      <circle cx="12" cy="12" fill="none" r="9" stroke="currentColor" strokeWidth="1.5" />
      <circle
        className="transition-opacity duration-300 ease-out group-hover:opacity-90"
        cx="12"
        cy="12"
        fill="currentColor"
        opacity={isActive ? 0.9 : 0.4}
        r="4"
      />
    </svg>
  );
}

function VolumeGlyph({ isMuted }: { isMuted: boolean }) {
  return (
    <motion.div
      animate={{ rotate: isMuted ? [0, -15, 5, -2, 0] : 0, scale: isMuted ? 0.98 : 1 }}
      className="relative flex size-4 items-center justify-center sm:size-5"
      initial={false}
      transition={{ duration: 0.35, ease: "easeOut" }}
    >
      <svg aria-hidden="true" className="size-3.5 sm:size-4" viewBox="0 0 24 24">
        <path
          d="M12.5 5.5a1 1 0 0 0-1.7-.7L7.6 8H5a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.6l3.2 3.2a1 1 0 0 0 1.7-.7v-13Z"
          fill="currentColor"
        />
        <motion.path
          animate={{ opacity: isMuted ? 0 : 1 }}
          d="M16 9a4 4 0 0 1 0 6"
          fill="none"
          stroke="currentColor"
          strokeLinecap="round"
          strokeWidth="2"
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="-rotate-45 overflow-hidden">
          <motion.div
            animate={{ scaleY: isMuted ? 1 : 0 }}
            className="h-[18px] w-fit rounded-full"
            style={{ transformOrigin: "top" }}
            transition={{
              duration: isMuted ? 0.18 : 0.08,
              ease: "easeInOut",
            }}
          >
            <div className="flex h-full w-[3.5px] items-center justify-center rounded-full bg-bg-default">
              <div className="h-full w-[1.5px] rounded-full bg-content-emphasis" />
            </div>
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
}

function SleepGlyph({ isActive }: { isActive: boolean }) {
  return (
    <svg
      aria-hidden="true"
      className="group-hover:-translate-y-0.5 size-3.5 transition-transform duration-300 ease-out group-hover:rotate-6 sm:size-4"
      viewBox="0 0 24 24"
    >
      <path d="M14.5 3.5a8.5 8.5 0 1 0 6 14.5A7 7 0 0 1 14.5 3.5z" fill="currentColor" opacity={isActive ? 1 : 0.85} />
      <circle
        className="transition-opacity duration-300 ease-out group-hover:opacity-100"
        cx="18.5"
        cy="8"
        fill="currentColor"
        opacity={isActive ? 0.75 : 0.6}
        r="1"
      />
    </svg>
  );
}

function FocusGlyph({ isActive }: { isActive: boolean }) {
  return (
    <svg
      aria-hidden="true"
      className="size-3.5 transition-transform duration-300 ease-out group-hover:scale-105 sm:size-4"
      viewBox="0 0 24 24"
    >
      <rect
        fill="none"
        height="14"
        opacity={isActive ? 1 : 0.85}
        rx="3"
        stroke="currentColor"
        strokeWidth="1.5"
        width="14"
        x="5"
        y="5"
      />
      <circle
        className="transition-opacity duration-300 ease-out group-hover:opacity-90"
        cx="12"
        cy="12"
        fill="currentColor"
        opacity={isActive ? 0.9 : 0.7}
        r="2.5"
      />
    </svg>
  );
}
