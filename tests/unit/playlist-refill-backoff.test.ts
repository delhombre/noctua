import { describe, expect, it } from "vitest";
import { getNextRefillDelay } from "@/music/ui/playlist-refill";

describe("getNextRefillDelay", () => {
  it("increases the delay when backoff is requested", () => {
    const next = getNextRefillDelay({
      baseDelayMs: 4000,
      currentDelayMs: 4000,
      maxDelayMs: 30_000,
      shouldBackoff: true,
    });

    expect(next).toBe(6000);
  });
});
