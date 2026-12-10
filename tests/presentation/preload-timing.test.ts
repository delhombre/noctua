import { describe, expect, it } from "vitest";
import { isNextTrackDue } from "@/presentation/preload-timing";

describe("isNextTrackDue", () => {
  it("waits for the last thirty seconds of a playing track", () => {
    expect(isNextTrackDue({ currentTime: 100, duration: 200, status: "playing" })).toBe(false);
    expect(isNextTrackDue({ currentTime: 170, duration: 200, status: "playing" })).toBe(true);
  });

  it("downloads nothing before the listener plays, or while the length is unknown", () => {
    expect(isNextTrackDue({ currentTime: 190, duration: 200, status: "paused" })).toBe(false);
    expect(isNextTrackDue({ currentTime: 0, duration: 0, status: "playing" })).toBe(false);
  });
});
