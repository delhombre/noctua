import { describe, expect, it, vi } from "vitest";
import { createAudioPlayer } from "@/music/ui/audio-player";

describe("createAudioPlayer", () => {
  it("stops the previous audio and plays the next when autoplay is enabled", () => {
    const pause = vi.fn();
    const play = vi.fn();
    const load = vi.fn();
    const audio = {
      src: "https://example.com/old.mp3",
      currentTime: 12,
      muted: false,
      pause,
      play,
      load,
    };

    const player = createAudioPlayer(audio);

    player.setSource("https://example.com/next.mp3", { autoplay: true });

    expect(pause).toHaveBeenCalledOnce();
    expect(audio.currentTime).toBe(0);
    expect(audio.src).toBe("https://example.com/next.mp3");
    expect(load).toHaveBeenCalledOnce();
    expect(play).toHaveBeenCalledOnce();
  });
});
