import { describe, expect, it } from "vitest";
import { getFadeInVolume, getFadeOutVolume, getTrackVolume, isInFadeWindow } from "@/presentation/track-fade";

describe("getFadeOutVolume", () => {
  it("keeps full volume until the fade window", () => {
    expect(getFadeOutVolume({ fadeSeconds: 3, remainingSeconds: 10 })).toBe(1);
  });

  it("reaches silence at the end of the track", () => {
    expect(getFadeOutVolume({ fadeSeconds: 3, remainingSeconds: 0 })).toBe(0);
  });

  it("lowers the volume along an equal-power curve", () => {
    const halfway = getFadeOutVolume({ fadeSeconds: 3, remainingSeconds: 1.5 });

    expect(halfway).toBeCloseTo(Math.SQRT1_2, 5);
  });

  it("never fades a track too short to hold the fade", () => {
    expect(getFadeOutVolume({ durationSeconds: 4, fadeSeconds: 3, remainingSeconds: 1 })).toBe(1);
  });
});

describe("getFadeInVolume", () => {
  it("starts silent and reaches full volume after the fade", () => {
    expect(getFadeInVolume({ elapsedMs: 0, fadeMs: 1200 })).toBe(0);
    expect(getFadeInVolume({ elapsedMs: 1200, fadeMs: 1200 })).toBe(1);
    expect(getFadeInVolume({ elapsedMs: 5000, fadeMs: 1200 })).toBe(1);
  });

  it("rises along an equal-power curve", () => {
    expect(getFadeInVolume({ elapsedMs: 600, fadeMs: 1200 })).toBeCloseTo(Math.SQRT1_2, 5);
  });
});

describe("getTrackVolume", () => {
  it("is silent at the very start and very end of a track", () => {
    expect(getTrackVolume({ currentSeconds: 0, durationSeconds: 200 })).toBe(0);
    expect(getTrackVolume({ currentSeconds: 200, durationSeconds: 200 })).toBe(0);
  });

  it("plays the body of the track at full volume", () => {
    expect(getTrackVolume({ currentSeconds: 100, durationSeconds: 200 })).toBe(1);
  });

  it("fades in even before the duration is known", () => {
    expect(getTrackVolume({ currentSeconds: 0.6 })).toBeCloseTo(Math.SQRT1_2, 5);
    expect(getTrackVolume({ currentSeconds: 30 })).toBe(1);
  });
});

describe("isInFadeWindow", () => {
  it("is true only while the volume ramps", () => {
    expect(isInFadeWindow({ currentSeconds: 0, durationSeconds: 200 })).toBe(true);
    expect(isInFadeWindow({ currentSeconds: 0.5, durationSeconds: 200 })).toBe(true);
    expect(isInFadeWindow({ currentSeconds: 100, durationSeconds: 200 })).toBe(false);
    expect(isInFadeWindow({ currentSeconds: 198.5, durationSeconds: 200 })).toBe(true);
  });

  it("treats a position past the reported end as silent", () => {
    expect(getTrackVolume({ currentSeconds: 201, durationSeconds: 200 })).toBe(0);
  });
});
