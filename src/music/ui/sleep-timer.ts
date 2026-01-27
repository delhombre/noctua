export type SleepTimerMinutes = 15 | 30 | 60;
export type SleepTimerState = SleepTimerMinutes | null;

export const getNextSleepMinutes = (current: SleepTimerState): SleepTimerState => {
  if (current === null) {
    return 15;
  }

  if (current === 15) {
    return 30;
  }

  if (current === 30) {
    return 60;
  }

  return null;
};

export const toSleepTimerMs = (minutes: SleepTimerMinutes): number => minutes * 60_000;

export const getSleepDeadline = (nowMs: number, minutes: SleepTimerMinutes): number => nowMs + toSleepTimerMs(minutes);

export const getSleepRemainingMs = (deadlineMs: number, nowMs: number): number => Math.max(0, deadlineMs - nowMs);
