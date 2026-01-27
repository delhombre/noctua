import { describe, expect, it } from "vitest";
import { getNextSleepMinutes, getSleepDeadline, getSleepRemainingMs, toSleepTimerMs } from "@/music/ui/sleep-timer";

describe("getNextSleepMinutes", () => {
  it("returns 15 minutes when the timer is off", () => {
    const next = getNextSleepMinutes(null);

    expect(next).toBe(15);
  });

  it("cycles through 15, 30, 60, and off", () => {
    expect(getNextSleepMinutes(15)).toBe(30);
    expect(getNextSleepMinutes(30)).toBe(60);
    expect(getNextSleepMinutes(60)).toBe(null);
  });
});

describe("toSleepTimerMs", () => {
  it("converts minutes to milliseconds", () => {
    expect(toSleepTimerMs(15)).toBe(900_000);
  });
});

describe("getSleepDeadline", () => {
  it("returns the expected deadline from now", () => {
    expect(getSleepDeadline(1_000_000, 15)).toBe(1_900_000);
  });
});

describe("getSleepRemainingMs", () => {
  it("never returns a negative value", () => {
    expect(getSleepRemainingMs(1000, 1500)).toBe(0);
  });
});
