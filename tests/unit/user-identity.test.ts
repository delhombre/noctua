import { describe, expect, it, vi } from "vitest";
import { getOrCreateUserId } from "@/music/ui/user-identity";

const createStorage = (initial: Record<string, string> = {}) => {
  const store = new Map(Object.entries(initial));

  return {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => {
      store.set(key, value);
    },
  };
};

describe("getOrCreateUserId", () => {
  it("returns an existing id when present", () => {
    const storage = createStorage({ "noctua-user-id": "existing" });
    const generate = vi.fn().mockReturnValue("new-id");

    const value = getOrCreateUserId(storage, generate);

    expect(value).toBe("existing");
    expect(generate).not.toHaveBeenCalled();
  });

  it("generates and stores a new id when missing", () => {
    const storage = createStorage();
    const generate = vi.fn().mockReturnValue("generated");

    const value = getOrCreateUserId(storage, generate);

    expect(value).toBe("generated");
    expect(storage.getItem("noctua-user-id")).toBe("generated");
  });
});
