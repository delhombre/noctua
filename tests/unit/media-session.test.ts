import { describe, expect, it } from "vitest";
import type { Track } from "@/music/domain/track";
import { toMediaMetadataInit, toMediaPlaybackState } from "@/music/ui/media-session";

const track: Track = {
  artist: "Fankel",
  id: "1848357",
  imageUrl: "https://usercontent.jamendo.com/cover.jpg",
  streamUrl: "https://example.com/1848357.mp3",
  title: "Mañana será tarde",
};

describe("toMediaMetadataInit", () => {
  it("describes the track for the lock screen and media keys", () => {
    expect(toMediaMetadataInit(track)).toEqual({
      album: "Noctua",
      artist: "Fankel",
      artwork: [{ sizes: "300x300", src: "https://usercontent.jamendo.com/cover.jpg" }],
      title: "Mañana será tarde",
    });
  });

  it("falls back to the app icon when the track has no cover", () => {
    const { imageUrl: _ignored, ...withoutCover } = track;

    expect(toMediaMetadataInit(withoutCover).artwork).toEqual([
      { sizes: "180x180", src: "/apple-touch-icon.png", type: "image/png" },
    ]);
  });
});

describe("toMediaPlaybackState", () => {
  it("hides the OS controls once the player is stopped", () => {
    expect(toMediaPlaybackState("playing")).toBe("playing");
    expect(toMediaPlaybackState("paused")).toBe("paused");
    expect(toMediaPlaybackState("stopped")).toBe("none");
  });
});
