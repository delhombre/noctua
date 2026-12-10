import { motion } from "motion/react";
import { useEffect, useState } from "react";

const barsCount = 5;
const getRandomHeights = () => Array.from({ length: barsCount }, () => Math.random() * 0.8 + 0.2);

/**
 * The play button, from Skiper UI's "Music toggle btn" (skiper25, free licence with attribution):
 * a white pill whose bars dance while music plays and widens under the pointer. Kept as Bruno chose
 * it; made a real button (label, focus ring, Space via the page shortcut).
 */
export function MusicToggleButton({
  isLoading = false,
  isPlaying,
  onPause,
  onPlay,
}: {
  isLoading?: boolean;
  isPlaying: boolean;
  onPause: () => void;
  onPlay: () => void;
}) {
  const [heights, setHeights] = useState(getRandomHeights());

  useEffect(() => {
    if (isPlaying) {
      const waveformIntervalId = setInterval(() => {
        setHeights(getRandomHeights());
      }, 100);

      return () => {
        clearInterval(waveformIntervalId);
      };
    }

    if (isLoading) {
      const waveformIntervalId = setInterval(() => {
        setHeights(Array.from({ length: barsCount }, () => Math.random() * 0.3 + 0.2));
      }, 280);

      return () => {
        clearInterval(waveformIntervalId);
      };
    }

    setHeights(Array.from({ length: barsCount }, () => 0.1));
  }, [isLoading, isPlaying]);

  const handleClick = () => {
    if (isPlaying) {
      onPause();
      return;
    }

    onPlay();
  };

  return (
    <motion.button
      aria-keyshortcuts="Space"
      aria-label={isPlaying ? "Pause" : "Play"}
      className="cursor-pointer rounded-full bg-bg-inverted p-2 outline-none focus-visible:ring-2 focus-visible:ring-white/50 focus-visible:ring-offset-4 focus-visible:ring-offset-bg-default"
      initial={{ padding: "14px 14px" }}
      key="audio"
      onClick={handleClick}
      // A mouse click must not keep focus: Space then stays the page's play and pause.
      onMouseDown={(event) => event.preventDefault()}
      transition={{ bounce: 0.6, duration: 1, type: "spring" }}
      type="button"
      whileHover={{ padding: "18px 22px" }}
      whileTap={{ padding: "18px 22px" }}
    >
      <motion.div
        animate={{
          filter: "blur(0px)",
          opacity: 1,
        }}
        className="flex h-4.5 w-full items-center gap-1 rounded-full"
        exit={{ filter: "blur(4px)", opacity: 0 }}
        initial={{ filter: "blur(4px)", opacity: 0 }}
        transition={{ bounce: 0.35, type: "spring" }}
      >
        {heights.map((height, index) => (
          <motion.div
            animate={{
              height: Math.max(4, height * 14),
            }}
            className="w-px rounded-full bg-bg-default"
            initial={{ height: 1 }}
            key={`bar-${index + 1}`}
            transition={{
              damping: 10,
              stiffness: 300,
              type: "spring",
            }}
          />
        ))}
      </motion.div>
    </motion.button>
  );
}
