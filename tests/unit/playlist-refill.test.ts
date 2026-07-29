import { describe, expect, it } from "vitest";
import { shouldRetryRefill } from "@/music/ui/playlist-refill";

describe("shouldRetryRefill", () => {
  it("retries when buffer is below minimum and cooldown elapsed", () => {
    const result = shouldRetryRefill({
      isFetching: false,
      lastAttemptAt: 0,
      min: 2,
      now: 5000,
      retryAfterMs: 1000,
      total: 1,
    });

    expect(result).toBe(true);
  });
});
