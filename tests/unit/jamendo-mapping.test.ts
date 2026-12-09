import { describe, expect, it } from "vitest";
import { mapJamendoTrack } from "@/music/infra/catalogs/jamendo-catalog";

describe("mapJamendoTrack", () => {
  it("maps Jamendo payload to Track", () => {
    const track = mapJamendoTrack({
      artist_name: "Noctua",
      audio: "https://example.com/track.mp3",
      duration: 142,
      id: "123",
      image: "https://example.com/cover.jpg",
      name: "Night Drift",
    });

    expect(track).toEqual({
      artist: "Noctua",
      durationSeconds: 142,
      id: "123",
      imageUrl: "https://example.com/cover.jpg",
      streamUrl: "https://example.com/track.mp3",
      title: "Night Drift",
    });
  });

  it("leaves the credit out when Jamendo sends no links", () => {
    const track = mapJamendoTrack({
      artist_name: "Noctua",
      audio: "https://example.com/track.mp3",
      id: "123",
      license_ccurl: "",
      name: "Night Drift",
      shareurl: "",
    });

    expect(track.credit).toBeUndefined();
  });
});
