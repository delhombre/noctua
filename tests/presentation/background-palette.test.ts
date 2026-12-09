import { describe, expect, it } from "vitest";
import { pickBackgroundPalette } from "@/presentation/background-palette";

describe("pickBackgroundPalette", () => {
  it("gives the same palette for the same track and shuffle", () => {
    expect(pickBackgroundPalette("1848357", 7)).toEqual(pickBackgroundPalette("1848357", 7));
  });

  it("changes palette from one track to another", () => {
    const palettes = new Set(["1", "2", "3", "4", "5", "6"].map((id) => pickBackgroundPalette(id, 0).join()));

    expect(palettes.size).toBeGreaterThan(1);
  });
});
