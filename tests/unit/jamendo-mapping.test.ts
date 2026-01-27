import { describe, expect, it } from "vitest";
import { mapJamendoTrack } from "@/music/infra/catalogs/jamendo-catalog";

describe("mapJamendoTrack", () => {
  it("maps Jamendo payload to Track", () => {
    const track = mapJamendoTrack({
      id: "123",
      name: "Night Drift",
      artist_name: "Noctua",
      audio: "https://example.com/track.mp3",
      image: "https://example.com/cover.jpg",
      duration: 142,
    });

    expect(track).toEqual({
      id: "123",
      title: "Night Drift",
      artist: "Noctua",
      streamUrl: "https://example.com/track.mp3",
      imageUrl: "https://example.com/cover.jpg",
      durationSeconds: 142,
    });
  });
});
