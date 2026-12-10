import { describe, expect, it } from "vitest";
import { getShortcutAction } from "@/presentation/shortcuts";

describe("getShortcutAction", () => {
  it("returns toggle-play for space key", () => {
    const action = getShortcutAction({ key: " ", targetTag: "body" });

    expect(action).toBe("toggle-play");
  });

  it("leaves Space to a focused button, so its press is not undone", () => {
    expect(getShortcutAction({ key: " ", targetTag: "BUTTON" })).toBeNull();
    expect(getShortcutAction({ key: "m", targetTag: "BUTTON" })).toBe("mute");
  });
});
