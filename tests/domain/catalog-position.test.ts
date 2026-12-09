import { describe, expect, it } from "vitest";
import { pickStartOffset } from "@/domain/catalog-position";

describe("pickStartOffset", () => {
  it("starts each visit somewhere else in the first pages of the catalogue", () => {
    expect(pickStartOffset(() => 0)).toBe(0);
    expect(pickStartOffset(() => 0.5)).toBe(250);
    expect(pickStartOffset(() => 0.999_999)).toBe(499);
  });
});
