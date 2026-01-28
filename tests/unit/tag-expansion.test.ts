import { describe, expect, it } from "vitest";
import { expandTags } from "@/music/ui/tag-expansion";

describe("expandTags", () => {
  it("keeps base tags and appends unique extras", () => {
    const result = expandTags(["lofi", "ambient"], ["ambient", "chill"]);

    expect(result).toEqual(["lofi", "ambient", "chill"]);
  });
});
