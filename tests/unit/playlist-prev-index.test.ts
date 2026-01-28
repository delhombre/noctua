import { describe, expect, it } from "vitest";
import { getPreviousIndex, getPreviousIndexOrStay } from "@/music/domain/playlist";

describe("getPreviousIndex", () => {
  it("wraps to last index when moving back from 0", () => {
    expect(getPreviousIndex(0, 3)).toBe(2);
  });
});

describe("getPreviousIndexOrStay", () => {
  it("stays on 0 when moving back from start", () => {
    expect(getPreviousIndexOrStay(0, 3)).toBe(0);
  });

  it("moves back when possible", () => {
    expect(getPreviousIndexOrStay(2, 3)).toBe(1);
  });
});
