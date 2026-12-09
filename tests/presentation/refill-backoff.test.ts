import { describe, expect, it } from "vitest";
import { nextRefillDelay } from "@/presentation/refill-backoff";

describe("nextRefillDelay", () => {
  it("waits four seconds after a first empty answer", () => {
    expect(nextRefillDelay(undefined)).toBe(4000);
  });

  it("waits half as long again each time, up to thirty seconds", () => {
    expect(nextRefillDelay(4000)).toBe(6000);
    expect(nextRefillDelay(25_000)).toBe(30_000);
  });
});
