"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { getNextSleepMinutes, type SleepTimerState, toSleepTimerMs } from "@/presentation/sleep-timer";

/** A timer that stops the music after 15, 30 or 60 minutes; each call to `cycle` moves to the next choice. */
export function useSleepTimer(onExpire: () => void) {
  const [minutes, setMinutes] = useState<SleepTimerState>(null);
  const onExpireRef = useRef(onExpire);
  onExpireRef.current = onExpire;

  useEffect(() => {
    if (minutes === null) {
      return;
    }

    const timeoutId = window.setTimeout(() => {
      setMinutes(null);
      onExpireRef.current();
    }, toSleepTimerMs(minutes));

    return () => window.clearTimeout(timeoutId);
  }, [minutes]);

  const cycle = useCallback(() => setMinutes(getNextSleepMinutes), []);

  return { cycle, minutes };
}
