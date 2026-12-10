import { describe, expect, it } from "vitest";
import { getShortcutAction } from "@/presentation/shortcuts";

describe("getShortcutAction", () => {
  it("returns toggle-play for space key", () => {
    const action = getShortcutAction({ key: " ", targetTag: "body" });

    expect(action).toBe("toggle-play");
  });
});
