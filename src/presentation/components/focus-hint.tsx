import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";

const HINT_VISIBLE_MS = 2400;

/**
 * Says how to leave focus mode, once, then fades away so the screen is empty. A click anywhere
 * also leaves focus mode, for whoever does not reach for the keyboard.
 */
export function FocusHint({ isFocusMode, onExit }: { isFocusMode: boolean; onExit: () => void }) {
  const [isHintShown, setIsHintShown] = useState(false);

  useEffect(() => {
    if (!isFocusMode) {
      setIsHintShown(false);
      return;
    }
    setIsHintShown(true);
    const timeoutId = window.setTimeout(() => setIsHintShown(false), HINT_VISIBLE_MS);
    return () => window.clearTimeout(timeoutId);
  }, [isFocusMode]);

  if (!isFocusMode) {
    return null;
  }

  return (
    <button aria-label="Leave focus mode" className="fixed inset-0 cursor-default" onClick={onExit} type="button">
      <AnimatePresence>
        {isHintShown ? (
          <motion.span
            animate={{ opacity: 1, y: 0 }}
            className="noctua-text-contrast absolute inset-x-0 bottom-10 mx-auto flex w-fit items-center gap-2 text-[11px] text-content-default/50"
            exit={{ opacity: 0, transition: { duration: 0.6 } }}
            initial={{ opacity: 0, y: 4 }}
            transition={{ duration: 0.3, ease: [0.23, 1, 0.32, 1] }}
          >
            <kbd className="rounded-md border border-white/10 bg-white/5 px-1.5 py-0.5 font-sans text-[10px] text-content-default/70">
              Esc
            </kbd>
            to show the controls
          </motion.span>
        ) : null}
      </AnimatePresence>
    </button>
  );
}
