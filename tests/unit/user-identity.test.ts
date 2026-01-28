import { describe, expect, it, vi } from "vitest";
import { resolveUserId } from "@/music/ui/user-identity";

describe("resolveUserId", () => {
  it("creates a new id when current is missing", () => {
    const storage = {
      getItem: vi.fn().mockReturnValue(null),
      setItem: vi.fn(),
    };
    const setUserId = vi.fn();

    const result = resolveUserId(storage, null, setUserId, { generate: () => "new-id" });

    expect(result).toBe("new-id");
  });
});
