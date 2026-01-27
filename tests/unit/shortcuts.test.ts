import { describe, expect, it } from "vitest";
import { getShortcutAction } from "@/music/ui/shortcuts";

describe("getShortcutAction", () => {
  it("returns toggle-play for space key", () => {
    const action = getShortcutAction({ key: " ", targetTag: "body" });

    expect(action).toBe("toggle-play");
  });
});
