import { describe, expect, it } from "vitest";
import { seekRatioForKey } from "@/presentation/seek-keys";

describe("seekRatioForKey", () => {
  it("moves by a twentieth of the track with the arrows, within its bounds", () => {
    expect(seekRatioForKey("ArrowRight", 0.5)).toBeCloseTo(0.55);
    expect(seekRatioForKey("ArrowLeft", 0.02)).toBe(0);
    expect(seekRatioForKey("ArrowRight", 0.98)).toBe(1);
  });

  it("jumps to the start or the end, and ignores other keys", () => {
    expect(seekRatioForKey("Home", 0.4)).toBe(0);
    expect(seekRatioForKey("End", 0.4)).toBe(1);
    expect(seekRatioForKey("Enter", 0.4)).toBeUndefined();
  });
});
