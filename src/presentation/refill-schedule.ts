const BASE_DELAY_MS = 4000;
const MAX_DELAY_MS = 30_000;

/** When the queue may ask the server for more tracks, and from which catalogue offset. */
export interface RefillSchedule {
  /** The last wait, or undefined when the last request brought new tracks. */
  readonly delayMs: number | undefined;
  readonly offset: number;
  /** Epoch milliseconds before which no request is made. */
  readonly retryAt: number;
}

export type RefillOutcome =
  | { readonly kind: "added"; readonly nextOffset: number }
  | { readonly kind: "nothing-new"; readonly nextOffset: number }
  | { readonly kind: "failed" };

export const startRefillSchedule = (offset: number): RefillSchedule => ({ delayMs: undefined, offset, retryAt: 0 });

export const waitBeforeRefill = (schedule: RefillSchedule, now: number): number => Math.max(0, schedule.retryAt - now);

/** The schedule after a request settled: new tracks reset the wait, anything else backs off. */
export const recordRefill = (schedule: RefillSchedule, outcome: RefillOutcome, now: number): RefillSchedule => {
  switch (outcome.kind) {
    case "added":
      return startRefillSchedule(outcome.nextOffset);
    case "nothing-new":
      return backOff({ ...schedule, offset: outcome.nextOffset }, now);
    case "failed":
      return backOff(schedule, now);
    default: {
      const unhandled: never = outcome;
      return unhandled;
    }
  }
};

const backOff = (schedule: RefillSchedule, now: number): RefillSchedule => {
  const delayMs =
    schedule.delayMs === undefined ? BASE_DELAY_MS : Math.min(Math.ceil(schedule.delayMs * 1.5), MAX_DELAY_MS);
  return { delayMs, offset: schedule.offset, retryAt: now + delayMs };
};
