import { describe, expect, it } from "vitest";
import { getNextIndex, getNextIndexOrStay } from "@/music/domain/playlist";

describe("getNextIndex", () => {
  it("wraps to 0 when advancing past the last track", () => {
    expect(getNextIndex(2, 3)).toBe(0);
  });
});

describe("getNextIndexOrStay", () => {
  it("stays on the last index when advancing past the end", () => {
    expect(getNextIndexOrStay(2, 3)).toBe(2);
  });

  it("advances when there is room", () => {
    expect(getNextIndexOrStay(1, 3)).toBe(2);
  });
});
