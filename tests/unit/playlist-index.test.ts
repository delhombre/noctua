import { describe, expect, it } from "vitest";
import { getNextIndex } from "@/music/domain/playlist";

describe("getNextIndex", () => {
  it("wraps to 0 when advancing past the last track", () => {
    expect(getNextIndex(2, 3)).toBe(0);
  });
});
