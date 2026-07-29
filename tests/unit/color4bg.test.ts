import { describe, expect, it } from "vitest";
import { createBackgroundSeed, createColor4Palette } from "@/components/color4bg";

describe("createColor4Palette", () => {
  it("returns a deterministic palette for a seed", () => {
    const palette = createColor4Palette(1);

    expect(palette).toEqual(["#80ffc3", "#a6574e", "#00298a", "#0a182e", "#1b0e12"]);
  });

  it("selects presets deterministically from the seed", () => {
    const palette = createColor4Palette(2);

    expect(palette).toEqual(["#f57ff3", "#58426e", "#210c1c", "#3b1f35", "#12070b"]);
  });
});

describe("createBackgroundSeed", () => {
  it("combines index and entropy into a stable seed", () => {
    const seed = createBackgroundSeed({ entropy: 1234, index: 3 });

    expect(seed).toBe(4225);
  });
});
