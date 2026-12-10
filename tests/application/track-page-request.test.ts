import { describe, expect, it } from "vitest";
import { trackPageRequestSchema } from "@/application/track-page-request";

describe("trackPageRequestSchema", () => {
  it("accepts a small page at a position", () => {
    expect(trackPageRequestSchema.parse({ limit: 10, offset: 120 })).toEqual({ limit: 10, offset: 120 });
  });

  it("refuses a page too large or a negative position", () => {
    expect(trackPageRequestSchema.safeParse({ limit: 200, offset: 0 }).success).toBe(false);
    expect(trackPageRequestSchema.safeParse({ limit: 10, offset: -1 }).success).toBe(false);
  });
});
