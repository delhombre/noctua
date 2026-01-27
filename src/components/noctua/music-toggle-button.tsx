import { motion } from "motion/react";
import { useEffect, useState } from "react";

const barsCount = 5;
const getRandomHeights = () => Array.from({ length: barsCount }, () => Math.random() * 0.8 + 0.2);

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
    <motion.div
      className="cursor-pointer rounded-full bg-bg-inverted p-2"
      initial={{ padding: "14px 14px" }}
      key="audio"
      onClick={handleClick}
      transition={{ duration: 1, bounce: 0.6, type: "spring" }}
      whileHover={{ padding: "18px 22px" }}
      whileTap={{ padding: "18px 22px" }}
    >
      <motion.div
        animate={{
          opacity: 1,
          filter: "blur(0px)",
        }}
        className="flex h-[18px] w-full items-center gap-1 rounded-full"
        exit={{ opacity: 0, filter: "blur(4px)" }}
        initial={{ opacity: 0, filter: "blur(4px)" }}
        transition={{ type: "spring", bounce: 0.35 }}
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
              type: "spring",
              stiffness: 300,
              damping: 10,
            }}
          />
        ))}
      </motion.div>
    </motion.div>
  );
}
