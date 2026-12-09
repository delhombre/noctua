const BASE_DELAY_MS = 4000;
const MAX_DELAY_MS = 30_000;

/** How long to wait before asking for tracks again after a request brought nothing new. */
export const nextRefillDelay = (previousDelayMs: number | undefined): number =>
  previousDelayMs === undefined ? BASE_DELAY_MS : Math.min(Math.ceil(previousDelayMs * 1.5), MAX_DELAY_MS);
