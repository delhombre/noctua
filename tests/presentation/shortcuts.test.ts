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

  it("maps the whole set: arrows, letters, and Escape to leave focus mode", () => {
    expect(getShortcutAction({ key: "ArrowRight" })).toBe("next");
    expect(getShortcutAction({ key: "ArrowLeft" })).toBe("prev");
    expect(getShortcutAction({ key: "F" })).toBe("focus");
    expect(getShortcutAction({ key: "t" })).toBe("sleep");
    expect(getShortcutAction({ key: "Escape" })).toBe("exit-focus");
  });

  it("leaves modified keys and typing to the browser", () => {
    expect(getShortcutAction({ key: "f", metaKey: true })).toBeNull();
    expect(getShortcutAction({ key: "m", targetTag: "INPUT" })).toBeNull();
  });
});
