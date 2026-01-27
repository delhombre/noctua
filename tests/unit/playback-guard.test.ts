import { describe, expect, it } from "vitest";
import {
  shouldCleanupSoundOnTrackChange,
  shouldPauseOnNavigation,
  shouldStopPreviousSound,
} from "@/music/ui/playback-guard";

describe("shouldStopPreviousSound", () => {
  it("returns true when playing and the sound instance changes", () => {
    const previousSound = { stop: () => {} };
    const nextSound = { stop: () => {} };

    const shouldStop = shouldStopPreviousSound({
      isPlaying: true,
      previousSound,
      nextSound,
    });

    expect(shouldStop).toBe(true);
  });

  it("returns true when the sound instance changes even if not playing", () => {
    const previousSound = { stop: () => {} };
    const nextSound = { stop: () => {} };

    const shouldStop = shouldStopPreviousSound({
      isPlaying: false,
      previousSound,
      nextSound,
    });

    expect(shouldStop).toBe(true);
  });
});

describe("shouldPauseOnNavigation", () => {
  it("returns true when navigating while playing", () => {
    const shouldPause = shouldPauseOnNavigation({
      canNavigate: true,
      isPlaying: true,
    });

    expect(shouldPause).toBe(true);
  });
});

describe("shouldCleanupSoundOnTrackChange", () => {
  it("returns true when the audio url changes", () => {
    const shouldCleanup = shouldCleanupSoundOnTrackChange({
      previousAudioUrl: "https://example.com/one.mp3",
      nextAudioUrl: "https://example.com/two.mp3",
    });

    expect(shouldCleanup).toBe(true);
  });
});
