import { describe, expect, it } from "vitest";
import { parseTags } from "@/music/domain/tagging";

describe("parseTags", () => {
  it("splits and trims tags", () => {
    expect(parseTags(" chill , ambient,lofi ")).toEqual(["chill", "ambient", "lofi"]);
  });

  it("filters empty values", () => {
    expect(parseTags(",,,")).toEqual([]);
  });
});
