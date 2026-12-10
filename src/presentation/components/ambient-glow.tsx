import { AnimatePresence, motion } from "motion/react";
import type { Track } from "@/domain/track";
import { pickTrackPalette } from "@/presentation/track-palette";

/**
 * A faint light in the track's own colours behind the player, only while music plays. It replaces
 * the ambient colour toggle: one quiet glow that changes with the track, nothing to switch on.
 */
export function AmbientGlow({ isPlaying, track }: { isPlaying: boolean; track: Track }) {
  const [first, second] = pickTrackPalette(track.id);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <AnimatePresence initial={false}>
        {isPlaying ? (
          <motion.div
            animate={{ opacity: 1 }}
            className="absolute inset-0"
            exit={{ opacity: 0 }}
            initial={{ opacity: 0 }}
            key={track.id}
            style={{
              background: `radial-gradient(circle 70vmin at 50% 50%, ${first}26 0%, ${second}12 45%, transparent 100%)`,
            }}
            transition={{ duration: 1.6, ease: "easeInOut" }}
          />
        ) : null}
      </AnimatePresence>
    </div>
  );
}
