import { describe, expect, it } from "vitest";
import { createColor4Palette } from "@/components/color4bg";

describe("createColor4Palette", () => {
  it("returns a deterministic palette for a seed", () => {
    const palette = createColor4Palette(1);

    expect(palette).toEqual([
      "hsl(210 24% 22%)",
      "hsl(240 20% 16%)",
      "hsl(260 20% 24%)",
      "hsl(200 18% 26%)",
      "hsl(280 22% 18%)",
    ]);
  });
});
