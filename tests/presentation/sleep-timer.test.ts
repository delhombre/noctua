import { describe, expect, it } from "vitest";
import { getNextSleepMinutes, toSleepTimerMs } from "@/presentation/sleep-timer";

describe("getNextSleepMinutes", () => {
  it("starts at 15 minutes when the timer is off", () => {
    expect(getNextSleepMinutes(null)).toBe(15);
  });

  it("cycles through 15, 30, 60 and off", () => {
    expect(getNextSleepMinutes(15)).toBe(30);
    expect(getNextSleepMinutes(30)).toBe(60);
    expect(getNextSleepMinutes(60)).toBeNull();
  });
});

describe("toSleepTimerMs", () => {
  it("converts minutes to milliseconds", () => {
    expect(toSleepTimerMs(15)).toBe(900_000);
  });
});
