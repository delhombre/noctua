import { motion } from "motion/react";

export function PlaybackDock({
  canNavigate,
  isMuted,
  isRandomBackground,
  isPlaying,
  onBack,
  onForward,
  onStop,
  onToggleMute,
  onToggleRandomBackground,
}: {
  canNavigate: boolean;
  isMuted: boolean;
  isRandomBackground: boolean;
  isPlaying: boolean;
  onBack: () => void;
  onForward: () => void;
  onStop: () => void;
  onToggleMute: () => void;
  onToggleRandomBackground: () => void;
}) {
  return (
    <div className="-translate-x-1/2 fixed bottom-[calc(env(safe-area-inset-bottom)+12px)] left-1/2 z-10 flex items-center gap-1.5 rounded-full border border-white/5 bg-bg-subtle/70 px-2.5 py-2 text-content-emphasis shadow-lg backdrop-blur sm:bottom-6 sm:gap-2 sm:px-3">
      <button
        className="group flex size-9 cursor-pointer items-center justify-center rounded-full bg-bg-default/20 transition hover:bg-bg-default/35 disabled:cursor-not-allowed disabled:opacity-40 sm:size-10"
        disabled={!canNavigate}
        onClick={onBack}
        type="button"
      >
        <ArrowGlyph direction="left" />
      </button>
      <button
        className="flex size-9 cursor-pointer items-center justify-center rounded-full bg-bg-default/20 transition hover:bg-bg-default/35 disabled:cursor-not-allowed sm:size-10"
        disabled={!isPlaying}
        onClick={onStop}
        type="button"
      >
        <motion.div transition={{ type: "spring", stiffness: 220, damping: 16 }} whileHover={{ scale: 1.05 }}>
          <svg aria-hidden="true" className="size-3.5 sm:size-4" viewBox="0 0 24 24">
            <rect fill="currentColor" height="12" rx="2" width="12" x="6" y="6" />
          </svg>
        </motion.div>
      </button>
      <button
        className="group flex size-9 cursor-pointer items-center justify-center rounded-full bg-bg-default/20 transition hover:bg-bg-default/35 disabled:cursor-not-allowed disabled:opacity-40 sm:size-10"
        disabled={!canNavigate}
        onClick={onForward}
        type="button"
      >
        <ArrowGlyph direction="right" />
      </button>
      <button
        className="flex size-9 cursor-pointer items-center justify-center rounded-full bg-bg-default/20 transition hover:bg-bg-default/35 sm:size-10"
        onClick={onToggleMute}
        type="button"
      >
        <VolumeGlyph isMuted={isMuted} />
      </button>
      <button
        className="flex size-9 cursor-pointer items-center justify-center rounded-full bg-bg-default/20 transition hover:bg-bg-default/35 sm:size-10"
        onClick={onToggleRandomBackground}
        type="button"
      >
        <ThemeGlyph isActive={isRandomBackground} />
      </button>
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
    <svg aria-hidden="true" className="size-3.5 sm:size-4" viewBox="0 0 24 24">
      <circle cx="12" cy="12" fill="none" r="9" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="12" cy="12" fill="currentColor" opacity={isActive ? 0.9 : 0.4} r="4" />
    </svg>
  );
}

function VolumeGlyph({ isMuted }: { isMuted: boolean }) {
  return (
    <motion.div
      animate={{ rotate: isMuted ? [0, -15, 5, -2, 0] : 0 }}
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
