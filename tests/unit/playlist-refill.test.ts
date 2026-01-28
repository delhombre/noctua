import { describe, expect, it } from "vitest";
import { shouldRetryRefill } from "@/music/ui/playlist-refill";

describe("shouldRetryRefill", () => {
  it("retries when buffer is below minimum and cooldown elapsed", () => {
    const result = shouldRetryRefill({
      total: 1,
      min: 2,
      isFetching: false,
      lastAttemptAt: 0,
      now: 5000,
      retryAfterMs: 1000,
    });

    expect(result).toBe(true);
  });
});
