import { describe, expect, it } from "vitest";
import { pickTrackPalette } from "@/presentation/track-palette";

describe("pickTrackPalette", () => {
  it("gives a track the same colours every time", () => {
    expect(pickTrackPalette("1848357")).toEqual(pickTrackPalette("1848357"));
  });

  it("gives different tracks different colours", () => {
    const palettes = new Set(["1", "2", "3", "4", "5", "6"].map((id) => pickTrackPalette(id).join()));

    expect(palettes.size).toBeGreaterThan(1);
  });
});
