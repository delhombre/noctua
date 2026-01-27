import { describe, expect, it } from "vitest";
import { getPreviousIndex } from "@/music/domain/playlist";

describe("getPreviousIndex", () => {
  it("wraps to last index when moving back from 0", () => {
    expect(getPreviousIndex(0, 3)).toBe(2);
  });
});
