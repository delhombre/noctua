import { describe, expect, it } from "vitest";
import { getPlaybackStatusLabel } from "@/music/ui/playback-status";

describe("getPlaybackStatusLabel", () => {
  it("returns 'Paused' when playback is paused", () => {
    const label = getPlaybackStatusLabel("paused");

    expect(label).toBe("Paused");
  });
});
