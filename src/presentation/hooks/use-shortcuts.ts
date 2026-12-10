import { useEffect, useRef } from "react";
import { getShortcutAction, type ShortcutAction } from "@/presentation/shortcuts";

export type ShortcutHandlers = Readonly<Record<NonNullable<ShortcutAction>, () => void>>;

/** Space, arrows and letters drive the player, except while typing in a field. */
export function useShortcuts(handlers: ShortcutHandlers) {
  const handlersRef = useRef(handlers);
  handlersRef.current = handlers;

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const action = getShortcutAction({
        altKey: event.altKey,
        ctrlKey: event.ctrlKey,
        key: event.key,
        metaKey: event.metaKey,
        shiftKey: event.shiftKey,
        targetTag: event.target instanceof HTMLElement ? event.target.tagName : undefined,
      });

      // A held key repeats: one press is one action.
      if (action && !event.repeat) {
        event.preventDefault();
        handlersRef.current[action]();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);
}
