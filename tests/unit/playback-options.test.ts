import { describe, expect, it } from "vitest";
import { resolvePlaybackOptions } from "@/music/ui/playback-options";

describe("resolvePlaybackOptions", () => {
  it("enables html5 playback for remote audio urls", () => {
    const options = resolvePlaybackOptions("https://example.com/audio.mp3");

    expect(options).toEqual({ html5: true, format: ["mp3"] });
  });
});
